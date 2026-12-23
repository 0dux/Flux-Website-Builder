import { Request, Response } from "express";
import openai from "../config/openai.js";
import { generateCreationHtml, generateRevisionHtml } from "../lib/codegen.js";
import { prisma } from "../lib/prisma.js";

const INTERNAL_ERROR_MESSAGE = "Something went wrong. Please try again.";
const REVISION_FAILURE_MESSAGE =
  "We couldn't process your request right now. Please try again.";

export const makeRevisions = async (req: Request, res: Response) => {
  const userId = req.userId;
  let creditsDeducted = false;
  const refundCreditsOnce = async () => {
    if (!userId || !creditsDeducted) return;
    creditsDeducted = false;
    await prisma.user.update({
      where: { id: userId },
      data: { credits: { increment: 5 } },
    });
  };
  try {
    const { projectId } = req.params;
    const { message } = req.body;

    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized user.",
      });
    }

    if (!projectId || typeof projectId !== "string") {
      return res.status(400).json({
        message: "Invalid project ID.",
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

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        message: "Enter a valid prompt.",
      });
    }

    const currentProject = await prisma.websiteProject.findUnique({
      where: { id: projectId, userId },
      include: {
        versions: true,
      },
    });

    if (!currentProject) {
      return res.status(404).json({
        message: "Project not found.",
      });
    }

    const creditUpdate = await prisma.user.updateMany({
      where: { id: userId, credits: { gte: 5 } },
      data: { credits: { decrement: 5 } },
    });

    if (creditUpdate.count === 0) {
      return res.status(403).json({
        message: "Not enough credits",
      });
    }
    creditsDeducted = true;

    const trimmedMessage = message.trim();

    await prisma.conversation.create({
      data: {
        role: "user",
        content: trimmedMessage,
        projectId,
      },
    });

    const promptEnhanceResponse = await openai.chat.completions.create({
      model: "nvidia/nemotron-3-super-120b-a12b:free",
      messages: [
        {
          role: "system",
          content: `You are a prompt enhancement specialist. The user wants to make changes to their website. Enhance their request to be more specific and actionable for a web developer.

    Enhance this by:
    1. Being specific about what elements to change
    2. Mentioning design details (colors, spacing, sizes)
    3. Clarifying the desired outcome
    4. Using clear technical terms

Return ONLY the enhanced request, nothing else. Keep it concise (1-2 sentences).`,
        },
        {
          role: "user",
          content: `User request :: "${trimmedMessage}"`,
        },
      ],
      max_tokens: 1500,
    });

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
          content:
            "Prompt enhancement failed. Your deducted credits have been refunded. Please try again.",
          projectId,
        },
      });
      return res.status(500).json({
        message: REVISION_FAILURE_MESSAGE,
      });
    }

    await prisma.conversation.create({
      data: {
        role: "assistant",
        content: `I've enhanced your prompt to :: ${enhancedPrompt}`,
        projectId,
      },
    });

    await prisma.conversation.create({
      data: {
        role: "assistant",
        content: `Now making changes to your website...`,
        projectId,
      },
    });

    const hasExistingCode = Boolean(currentProject.current_code?.trim());
    const onRetryNotice = async (reason: string) => {
      await prisma.conversation.create({
        data: {
          role: "assistant",
          content:
            reason === "RECITATION"
              ? "The first attempt was blocked by the originality filter, retrying with a fallback..."
              : "The first attempt didn't produce a complete website, retrying with a fallback...",
          projectId,
        },
      });
    };

    let code: string;
    try {
      const result = hasExistingCode
        ? await generateRevisionHtml(
            currentProject.current_code!,
            enhancedPrompt,
            onRetryNotice,
          )
        : await generateCreationHtml(enhancedPrompt, onRetryNotice);
      code = result.code;
    } catch (codegenError: any) {
      console.error(
        "error:: Revision code generation failed after all attempts:",
        codegenError.message,
      );
      await refundCreditsOnce();
      await prisma.conversation.create({
        data: {
          role: "assistant",
          content: `Code generation failed after all attempts (${codegenError.discardReason || codegenError.message || "unknown reason"}). Your deducted credits have been refunded. Please try a more specific, original prompt.`,
          projectId,
        },
      });
      return res.status(500).json({
        message: REVISION_FAILURE_MESSAGE,
      });
    }

    const version = await prisma.version.create({
      data: {
        code,
        description: hasExistingCode ? "Changes made" : "Initial version",
        projectId,
      },
    });

    await prisma.conversation.create({
      data: {
        role: "assistant",
        content: "I've made changes to your website! You can now preview it.",
        projectId,
      },
    });

    await prisma.websiteProject.update({
      where: { id: projectId },
      data: {
        current_code: code,
        current_version_index: version.id,
      },
    });
    return res.json({
      message: "Changes made succesfully",
    });
  } catch (error: any) {
    try {
      await refundCreditsOnce();
    } catch (refundError: any) {
      console.error("Failed to refund credits:: ", refundError.message);
    }
    console.error(
      "makeRevisions error:: ",
      error.message,
      "\nFull error:",
      error,
    );
    return res.status(500).json({
      message: INTERNAL_ERROR_MESSAGE,
    });
  }
};

export const rollBackToVersion = async (req: Request, res: Response) => {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    const { projectId, versionId } = req.params;

    if (!projectId || typeof projectId !== "string") {
      return res.status(400).json({
        message: "Invalid details passed",
      });
    }

    if (!versionId || typeof versionId !== "string") {
      return res.status(400).json({
        message: "Invalid details passed",
      });
    }

    const project = await prisma.websiteProject.findUnique({
      where: { id: projectId, userId },
      include: { versions: true },
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found",
      });
    }

    const version = project.versions.find(
      (version: { id: string }) => version.id === versionId,
    );
    if (!version) {
      return res.status(404).json({
        message: "Version not found",
      });
    }

    await prisma.websiteProject.update({
      where: { id: projectId, userId },
      data: {
        current_code: version.code,
        current_version_index: version.id,
      },
    });

    await prisma.conversation.create({
      data: {
        role: "assistant",
        content:
          "I've rolled back your website to selected version. You can now preview it.",
        projectId,
      },
    });

    return res.json({
      message: "Version rolled back",
    });
  } catch (error: any) {
    console.error(error.message || error.code);
    return res.status(500).json({
      message: INTERNAL_ERROR_MESSAGE,
    });
  }
};

export const deleteProject = async (req: Request, res: Response) => {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized user",
      });
    }

    const { projectId } = req.params;

    if (!projectId || typeof projectId !== "string") {
      return res.status(400).json({
        message: "Invalid details passed",
      });
    }

    await prisma.websiteProject.delete({
      where: { id: projectId, userId },
    });

    return res.json({
      message: "Project deleted",
    });
  } catch (error: any) {
    console.error(error.message || error.code);
    return res.status(500).json({
      message: INTERNAL_ERROR_MESSAGE,
    });
  }
};

export const getProjectPreview = async (req: Request, res: Response) => {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized user",
      });
    }

    const { projectId } = req.params;

    if (!projectId || typeof projectId !== "string") {
      return res.status(400).json({
        message: "Invalid details passed",
      });
    }

    const project = await prisma.websiteProject.findUnique({
      where: { id: projectId, userId },
      include: { versions: true },
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found",
      });
    }

    return res.json({
      project,
    });
  } catch (error: any) {
    console.error(error.message || error.code);
    res.status(500).json({
      message: INTERNAL_ERROR_MESSAGE,
    });
  }
};

export const getPublishedProjects = async (req: Request, res: Response) => {
  try {
    const projects = await prisma.websiteProject.findMany({
      where: { isPublished: true },
      orderBy: { createdAt: "desc" },
      include: { user: true },
    });

    return res.json({
      projects,
    });
  } catch (error: any) {
    console.error(error.message || error.code);
    res.status(500).json({
      message: INTERNAL_ERROR_MESSAGE,
    });
  }
};

export const getProjectById = async (req: Request, res: Response) => {
  try {
    const { projectId } = req.params;
    if (!projectId || typeof projectId !== "string") {
      return res.status(400).json({
        message: "Invalid project",
      });
    }

    const project = await prisma.websiteProject.findUnique({
      where: { id: projectId },
    });

    if (!project || project.isPublished === false || !project.current_code) {
      return res.status(404).json({
        message: "Project not found",
      });
    }
    return res.json({
      code: project.current_code,
    });
  } catch (error: any) {
    console.error(error.message || error.code);
    res.status(500).json({
      message: INTERNAL_ERROR_MESSAGE,
    });
  }
};

export const saveProjectCode = async (req: Request, res: Response) => {
  try {
    const userId = req.userId;

    if (!userId || typeof userId !== "string") {
      return res.status(401).json({
        message: "Unauthorized user",
      });
    }

    const { projectId } = req.params;
    if (!projectId || typeof projectId !== "string") {
      return res.status(400).json({
        message: "Invalid project",
      });
    }

    const { code } = req.body;
    if (typeof code !== "string" || !code.trim()) {
      return res.status(400).json({ message: "Code is required" });
    }

    const project = await prisma.websiteProject.findUnique({
      where: { id: projectId, userId },
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found",
      });
    }

    await prisma.websiteProject.update({
      where: { id: projectId, userId },
      data: {
        current_code: code,
        current_version_index: "",
      },
    });

    return res.json({
      message: "Project saved successfully",
    });
  } catch (error: any) {
    console.error(error.message || error.code);
    res.status(500).json({
      message: INTERNAL_ERROR_MESSAGE,
    });
  }
};
