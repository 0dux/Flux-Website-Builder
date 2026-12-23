import openai from "../config/openai.js";

export const PRIMARY_MODEL = "nvidia/nemotron-3.5-super-vl:free";
export const FALLBACK_MODEL = "nvidia/nemotron-3-ultra-550b-a55b:free";

const MIN_HTML_LENGTH = 1500;

export interface CodegenAttempt {
  code: string;
  model: string;
  finishReason: string | undefined;
  nativeFinishReason: string | undefined;
  generationId: string | undefined;
  errorMessage: string | undefined;
}

export function cleanCode(raw: string): string {
  return raw
    .replace(/```[a-z]*\n?/gi, "")
    .replace(/```$/g, "")
    .trim();
}

export function isCompleteHtml(code: string): boolean {
  if (!code || code.length < MIN_HTML_LENGTH) return false;
  const lower = code.toLowerCase();
  return lower.includes("</html>") && lower.includes("</body>");
}

function getChoiceMeta(response: any): Omit<CodegenAttempt, "code"> {
  const choice = response?.choices?.[0] as any;
  const errorMessage =
    typeof response?.error?.message === "string"
      ? response.error.message
      : undefined;
  return {
    model: (response?.model as string) || "",
    finishReason: choice?.finish_reason as string | undefined,
    nativeFinishReason:
      (choice?.native_finish_reason as string | undefined) ||
      (response?.native_finish_reason as string | undefined),
    generationId:
      (response?.id as string | undefined) ||
      (response?.generation_id as string | undefined),
    errorMessage,
  };
}

function logAttempt(stage: string, response: any) {
  const meta = getChoiceMeta(response);
  const msg = response?.choices?.[0]?.message || {};
  const rawContent = typeof msg.content === "string" ? msg.content : "";
  const cleaned = cleanCode(rawContent);
  const lower = cleaned.toLowerCase();
  const reasoning =
    typeof msg.reasoning === "string"
      ? msg.reasoning
      : typeof msg.reasoning_content === "string"
        ? msg.reasoning_content
        : "";
  const reasoningDetailsLen = Array.isArray(msg.reasoning_details)
    ? JSON.stringify(msg.reasoning_details).length
    : 0;

  console.log(
    "codegen::tokens",
    JSON.stringify(
      {
        stage,
        model: meta.model || response?.model,
        provider: response?.provider,
        prompt_tokens: response?.usage?.prompt_tokens,
        completion_tokens: response?.usage?.completion_tokens,
        reasoning_tokens:
          response?.usage?.completion_tokens_details?.reasoning_tokens,
        total_tokens: response?.usage?.total_tokens,
        finish_reason: meta.finishReason,
        native_finish_reason: meta.nativeFinishReason,
        generation_id: meta.generationId,
        content_length: rawContent.length,
        cleaned_length: cleaned.length,
        has_body_close: lower.includes("</body>"),
        has_html_close: lower.includes("</html>"),
        reasoning_length: reasoning.length,
        reasoning_details_length: reasoningDetailsLen,
        content_tail: cleaned.slice(-200),
        error: (response as any)?.error || undefined,
      },
      null,
      2,
    ),
  );
}

const ORIGINALITY_RULE =
  "Generate fully original copy and layout. Do not reproduce copyrighted templates or library docs verbatim; paraphrase all text.";

function creationSystemPrompt(enhancedPrompt: string): string {
  return `You are an expert web developer. Create a complete, production-ready, single-page website based on this request: "${enhancedPrompt}"
CRITICAL REQUIREMENTS:
- You MUST output valid HTML ONLY.
- Use Tailwind CSS for ALL styling
- Include this script in the <head>: <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
- Use Tailwind utility classes extensively for styling, animations, and responsiveness
- Make it fully functional and interactive with JavaScript in <script> tag before closing </body>
- Use modern, beautiful design with great UX using Tailwind classes
- Make it responsive using Tailwind responsive classes (sm:, md:, lg:, xl:)
- Use Tailwind animations and transitions (animate-*, transition-*)
- Include all necessary meta tags
- Use Google Fonts CDN if needed for custom fonts
- Use placeholder images from https://placehold.co/600x400
- Use Tailwind gradient classes for beautiful backgrounds
- Make sure all buttons, cards, and components use Tailwind styling
- ${ORIGINALITY_RULE}
CRITICAL HARD RULES:
1. You MUST put ALL output ONLY into message.content.
2. You MUST NOT place anything in "reasoning", "analysis", "reasoning_details", or any hidden fields.
3. You MUST NOT include internal thoughts, explanations, analysis, comments, or markdown.
4. Do NOT include markdown, explanations, notes, or code fences.
The HTML should be complete and ready to render as-is with Tailwind CSS.`;
}

function revisionSystemPrompt(): string {
  return `You are an expert web developer.

CRITICAL REQUIREMENTS:
- Return ONLY the complete updated HTML code with the requested changes.
- Use Tailwind CSS for ALL styling (NO custom CSS).
- Use Tailwind utility classes for all styling changes.
- Include all JavaScript in <script> tags before closing </body>
- Make sure it's a complete, standalone HTML document with Tailwind CSS
- Return the HTML Code Only, nothing else
- ${ORIGINALITY_RULE}

Apply the requested changes while maintaining the Tailwind CSS styling approach.`;
}

async function singleAttempt(args: {
  stage: string;
  model: string;
  messages: Array<{ role: "system" | "user"; content: string }>;
  temperature: number;
}): Promise<CodegenAttempt> {
  const response = await openai.chat.completions.create({
    model: args.model,
    messages: args.messages,
    temperature: args.temperature,
  });
  logAttempt(args.stage, response);
  const meta = getChoiceMeta(response);
  const raw = (response as any)?.choices?.[0]?.message?.content || "";
  const code = cleanCode(raw);
  return { code, ...meta };
}

export async function createChatCompletionWithFallback(args: {
  stage: string;
  messages: Array<{ role: "system" | "user"; content: string }>;
  maxTokens: number;
  temperature?: number;
}) {
  const models = [PRIMARY_MODEL, FALLBACK_MODEL];
  let lastResponse: any;
  let lastError: unknown;

  for (const model of models) {
    try {
      const body: any = {
        model,
        messages: args.messages,
        max_tokens: args.maxTokens,
      };
      if (args.temperature !== undefined) {
        body.temperature = args.temperature;
      }
      const response = await openai.chat.completions.create(body);
      lastResponse = response;
      const content = (response as any)?.choices?.[0]?.message?.content?.trim();
      const hasError = typeof (response as any)?.error?.message === "string";
      if (content && !hasError) {
        return response;
      }
      console.error(
        `codegen::empty-or-error ${args.stage} (${model}).`,
        hasError ? (response as any).error.message : "empty content",
      );
    } catch (error: any) {
      lastError = error;
      console.error(
        `codegen::error ${args.stage} (${model}). Reason:`,
        error?.message || "request-failed",
      );
    }
  }

  if (lastResponse) return lastResponse;
  throw lastError;
}

function shouldDiscard(attempt: CodegenAttempt): string | null {
  if (attempt.errorMessage) return `api-error:${attempt.errorMessage}`;
  if (!attempt.code) return "empty-content";
  if (attempt.finishReason === "error") {
    if (attempt.nativeFinishReason === "RECITATION") return "RECITATION";
    return `finish_reason:error native:${attempt.nativeFinishReason || "unknown"}`;
  }
  if (attempt.finishReason && attempt.finishReason !== "stop" && attempt.finishReason !== "length") {
    return `finish_reason:${attempt.finishReason}`;
  }
  if (!isCompleteHtml(attempt.code)) return "incomplete-html";
  return null;
}

interface AttemptSpec {
  stage: string;
  model: string;
  messages: Array<{ role: "system" | "user"; content: string }>;
  temperature: number;
}

async function runWithFallback(
  attempts: AttemptSpec[],
  onRetryNotice?: (reason: string) => Promise<void> | void,
): Promise<CodegenAttempt> {
  let lastReason = "unknown";
  let notified = false;

  const notify = async (reason: string) => {
    if (!notified && onRetryNotice) {
      notified = true;
      await onRetryNotice(reason);
    }
  };

  for (let i = 0; i < attempts.length; i++) {
    const spec = attempts[i];
    try {
      const attempt = await singleAttempt(spec);
      const discardReason = shouldDiscard(attempt);
      if (!discardReason) return attempt;
      lastReason = discardReason;
      console.error(
        `codegen::discarded ${spec.stage}. Reason:`,
        lastReason,
        "finish:",
        attempt.finishReason,
        "native:",
        attempt.nativeFinishReason,
      );
    } catch (error: any) {
      lastReason = error?.message || "request-failed";
      console.error(
        `codegen::error ${spec.stage}. Reason:`,
        lastReason,
      );
    }

    if (i < attempts.length - 1) {
      await notify(lastReason);
    }
  }

  const err: any = new Error(`Code generation failed (${lastReason}).`);
  err.discardReason = lastReason;
  throw err;
}

export async function generateCreationHtml(
  enhancedPrompt: string,
  onRetryNotice?: (reason: string) => Promise<void> | void,
): Promise<CodegenAttempt> {
  return runWithFallback(
    [
      // Attempt 1: primary model, temp 0.9
      {
        stage: "creation-primary",
        model: PRIMARY_MODEL,
        messages: [
          { role: "system", content: creationSystemPrompt(enhancedPrompt) },
          { role: "user", content: enhancedPrompt || "" },
        ],
        temperature: 0.9,
      },
      // Attempt 2: primary model retry, temp 1.0 + originality nudge
      {
        stage: "creation-retry",
        model: PRIMARY_MODEL,
        messages: [
          { role: "system", content: creationSystemPrompt(enhancedPrompt) },
          {
            role: "user",
            content: `${enhancedPrompt || ""}\n\nPlease rewrite with fully original wording and structure.`,
          },
        ],
        temperature: 1.0,
      },
      // Attempt 3: fallback model
      {
        stage: "creation-fallback",
        model: FALLBACK_MODEL,
        messages: [
          { role: "system", content: creationSystemPrompt(enhancedPrompt) },
          { role: "user", content: enhancedPrompt || "" },
        ],
        temperature: 0.9,
      },
    ],
    onRetryNotice,
  );
}

export async function generateRevisionHtml(
  currentCode: string,
  enhancedPrompt: string,
  onRetryNotice?: (reason: string) => Promise<void> | void,
): Promise<CodegenAttempt> {
  const userContent = `Here is the current website code:"${currentCode}" The user wants this change:"${enhancedPrompt}"`;

  return runWithFallback(
    [
      {
        stage: "revision-primary",
        model: PRIMARY_MODEL,
        messages: [
          { role: "system", content: revisionSystemPrompt() },
          { role: "user", content: userContent },
        ],
        temperature: 0.9,
      },
      {
        stage: "revision-retry",
        model: PRIMARY_MODEL,
        messages: [
          { role: "system", content: revisionSystemPrompt() },
          {
            role: "user",
            content: `${userContent}\n\nApply with fully original wording and structure.`,
          },
        ],
        temperature: 1.0,
      },
      {
        stage: "revision-fallback",
        model: FALLBACK_MODEL,
        messages: [
          { role: "system", content: revisionSystemPrompt() },
          { role: "user", content: userContent },
        ],
        temperature: 0.9,
      },
    ],
    onRetryNotice,
  );
}
