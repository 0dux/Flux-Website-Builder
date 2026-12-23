import { Request, Response } from "express";
import openai from "../config/openai.js";
import { generateCreationHtml } from "../lib/codegen.js";
import { prisma } from "../lib/prisma.js";

const INTERNAL_ERROR_MESSAGE = "Something went wrong. Please try again.";

// fetch user credits
export const getUserCredits = async (req: Request, res: Response) => {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized user.",
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    return res.json({
      credits: user?.credits,
    });
  } catch (error: any) {
    console.error("error:: ", error.message);
    return res.status(500).json({
      message: INTERNAL_ERROR_MESSAGE,
    });
  }
};

// Create a new project
export const createNewProject = async (req: Request, res: Response) => {
  const userId = req.userId;
  let creditsDeducted = false;

  try {
    const { initial_prompt } = req.body;

    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized user.",
      });
    }

    if (typeof initial_prompt !== "string" || !initial_prompt.trim()) {
      return res.status(400).json({
        message: "Enter a valid prompt.",
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return res.status(401).json({
        message: "Unauthorized user.",
      });
    }

    const creditUpdate = await prisma.user.updateMany({
      where: { id: userId, credits: { gte: 5 } },
      data: { credits: { decrement: 5 } },
    });

    if (creditUpdate.count === 0) {
      return res.status(403).json({
        message: "Insufficient credits to create a project",
      });
    }
    creditsDeducted = true;

    const trimmedPrompt = initial_prompt.trim();

    // project creation initiated
    const project = await prisma.websiteProject.create({
      data: {
        name:
          trimmedPrompt.length > 50
            ? trimmedPrompt.substring(0, 47) + "..."
            : trimmedPrompt,
        initial_prompt: trimmedPrompt,
        userId,
      },
    });

    await prisma.user.update({
      where: { id: userId },
      data: {
        totalCreation: { increment: 1 },
      },
    });

    await prisma.conversation.create({
      data: {
        role: "user",
        content: trimmedPrompt,
        projectId: project.id,
      },
    });

    // Send response immediately so the client gets the projectId
    res.json({
      projectId: project.id,
    });

    const refundCreditsOnce = async () => {
      if (!creditsDeducted) return;
      creditsDeducted = false;
      await prisma.user.update({
        where: { id: userId },
        data: { credits: { increment: 5 } },
      });
    };

    // Everything below runs AFTER the response is sent.
    // Wrap in its own try-catch so errors here don't hit the outer catch
    // (which would try to send a second response → ERR_HTTP_HEADERS_SENT).
    try {
      const promptEnhanceResponse = await openai.chat.completions.create({
        model: "nvidia/nemotron-3-super-120b-a12b:free",
        messages: [
          {
            role: "system",
            content: `You are a prompt enhancement specialist. Take the user's website request and expand it into a detailed, comprehensive prompt that will help create the best possible website.

    Enhance this prompt by:
    1. Adding specific design details (layout, color scheme, typography)
    2. Specifying key sections and features
    3. Describing the user experience and interactions
    4. Including modern web design best practices
    5. Mentioning responsive design requirements
    6. Adding any missing but important elements

Return ONLY the enhanced prompt, nothing else. Make it detailed but concise (2-3 paragraphs max).`,
          },
          {
            role: "user",
            content: trimmedPrompt,
          },
        ],
        max_tokens: 1500,
      });

      // Safely access choices to prevent "Cannot read properties of undefined (reading '0')"
      const enhancedPrompt =
        promptEnhanceResponse?.choices?.[0]?.message?.content?.trim();

      if (!enhancedPrompt) {
        console.error(
          "error:: Prompt enhancement returned no content. Full API response:",
          JSON.stringify(promptEnhanceResponse, null, 2),
        );
        await refundCreditsOnce();
        await prisma.conversation.create({
          data: {
            role: "assistant",
            content: `Prompt enhancement failed. API returned empty response. Details: ${JSON.stringify((promptEnhanceResponse as any)?.error || promptEnhanceResponse?.choices || "No response data")}. Your deducted credits have been refunded.`,
            projectId: project.id,
          },
        });
        return; // Response already sent, just return
      }

      await prisma.conversation.create({
        data: {
          role: "assistant",
          content: `I've enhanced your prompt to: ${enhancedPrompt}`,
          projectId: project.id,
        },
      });

      await prisma.conversation.create({
        data: {
          role: "assistant",
          content: "Now generating your website...",
          projectId: project.id,
        },
      });

      let code: string;
      try {
        const result = await generateCreationHtml(
          enhancedPrompt,
          async (reason) => {
            await prisma.conversation.create({
              data: {
                role: "assistant",
                content:
                  reason === "RECITATION"
                    ? "The first attempt was blocked by the originality filter, retrying with a fallback..."
                    : "The first attempt didn't produce a complete website, retrying with a fallback...",
                projectId: project.id,
              },
            });
          },
        );
        code = result.code;
      } catch (codegenError: any) {
        console.error(
          "error:: Code generation failed after all attempts:",
          codegenError.message,
        );
        await refundCreditsOnce();
        await prisma.conversation.create({
          data: {
            role: "assistant",
            content: `Code generation failed after all attempts (${codegenError.discardReason || codegenError.message || "unknown reason"}). Your deducted credits have been refunded. Please try a more specific, original prompt.`,
            projectId: project.id,
          },
        });
        // Response already sent, do NOT call res.json/res.status again
        return;
      }

      const version = await prisma.version.create({
        data: {
          code,
          description: "Initial version",
          projectId: project.id,
        },
      });

      await prisma.conversation.create({
        data: {
          role: "assistant",
          content:
            "I've created your website!, You can now preview it and request any changes.",
          projectId: project.id,
        },
      });

      await prisma.websiteProject.update({
        where: { id: project.id },
        data: {
          current_code: code,
          current_version_index: version.id,
        },
      });
    } catch (bgError: any) {
      // This catch handles errors that occur AFTER the response was already sent.
      // We only log and refund credits — we do NOT try to send another HTTP response.
      console.error(
        "Background processing error:: ",
        bgError.message,
        "\nFull error:",
        bgError,
      );
      try {
        const didRefund = creditsDeducted;
        await refundCreditsOnce();
        if (didRefund) {
          await prisma.conversation.create({
            data: {
              role: "assistant",
              content: `Error during website generation: ${bgError.message || "Unknown error"}. Your credits have been refunded.`,
              projectId: project.id,
            },
          });
        }
      } catch (refundError: any) {
        console.error("Failed to refund credits:: ", refundError.message);
      }
    }
  } catch (error: any) {
    // This catch only handles errors that occur BEFORE res.json() is called
    // (e.g., project creation fails, credit check fails, etc.)
    // Only refund if we actually deducted credits to avoid inflating balance.
    if (userId && creditsDeducted) {
      await prisma.user.update({
        where: { id: userId },
        data: { credits: { increment: 5 } },
      });
    }
    console.error("error:: ", error.message);
    return res.status(500).json({
      message: INTERNAL_ERROR_MESSAGE,
    });
  }
};

// get the current project
export const getUserProject = async (req: Request, res: Response) => {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized user.",
      });
    }

    const { projectId } = req.params;
    const project = await prisma.websiteProject.findUnique({
      where: { id: projectId as string, userId },
      include: {
        conversation: {
          orderBy: {
            timestamp: "asc",
          },
        },
        versions: {
          orderBy: {
            timestamp: "asc",
          },
        },
      },
    });

    return res.json({
      project,
    });
  } catch (error: any) {
    console.error("error:: ", error.message);
    return res.status(500).json({
      message: INTERNAL_ERROR_MESSAGE,
    });
  }
};

// get all the projects made by the user
export const getUserAllProjects = async (req: Request, res: Response) => {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized user.",
      });
    }

    const projects = await prisma.websiteProject.findMany({
      where: { userId },
      orderBy: {
        updatedAt: "desc",
      },
    });

    return res.json({
      projects,
    });
  } catch (error: any) {
    console.error("error:: ", error.message);
    return res.status(500).json({
      message: INTERNAL_ERROR_MESSAGE,
    });
  }
};

// publish website
export const togglePublish = async (req: Request, res: Response) => {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized user.",
      });
    }

    const { projectId } = req.params;

    const project = await prisma.websiteProject.findUnique({
      where: { id: projectId as string, userId },
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found!",
      });
    }

    await prisma.websiteProject.update({
      where: { id: projectId as string },
      data: {
        isPublished: !project.isPublished,
      },
    });

    return res.json({
      message: !project.isPublished
        ? "Project is now Published"
        : "Project is now Unpublished",
    });
  } catch (error: any) {
    console.error("error:: ", error.message);
    return res.status(500).json({
      message: INTERNAL_ERROR_MESSAGE,
    });
  }
};
