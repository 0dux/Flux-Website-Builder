import openai from "../config/openai.js";

export const PRIMARY_MODEL = "google/gemini-3-flas  h-preview";
export const FALLBACK_MODEL = "nvidia/nemotron-3-super-120b-a12b:free";

const AI_STUDIO_PROVIDER = {
  order: ["Google AI Studio"],
  allow_fallbacks: false,
} as const;

const MAX_TOKENS = 8000;
const MIN_HTML_LENGTH = 1500;

export interface CodegenAttempt {
  code: string;
  model: string;
  finishReason: string | undefined;
  nativeFinishReason: string | undefined;
  generationId: string | undefined;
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
  return {
    model: (response?.model as string) || "",
    finishReason: choice?.finish_reason as string | undefined,
    nativeFinishReason: (choice?.native_finish_reason as string | undefined) || (response?.native_finish_reason as string | undefined),
    generationId: (response?.id as string | undefined) || (response?.generation_id as string | undefined),
  };
}

function logAttempt(stage: string, response: any, maxTokens: number) {
  const meta = getChoiceMeta(response);
  console.log(
    "codegen::tokens",
    JSON.stringify(
      {
        stage,
        model: meta.model || response?.model,
        max_tokens: maxTokens,
        prompt_tokens: response?.usage?.prompt_tokens,
        completion_tokens: response?.usage?.completion_tokens,
        total_tokens: response?.usage?.total_tokens,
        finish_reason: meta.finishReason,
        native_finish_reason: meta.nativeFinishReason,
        generation_id: meta.generationId,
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
  useAiStudioPin: boolean;
}): Promise<CodegenAttempt> {
  const body: any = {
    model: args.model,
    messages: args.messages,
    max_tokens: MAX_TOKENS,
    temperature: args.temperature,
  };
  if (args.useAiStudioPin) {
    body.provider = AI_STUDIO_PROVIDER;
  }
  const response = await openai.chat.completions.create(body);
  logAttempt(args.stage, response, MAX_TOKENS);
  const meta = getChoiceMeta(response);
  const raw = (response as any)?.choices?.[0]?.message?.content || "";
  const code = cleanCode(raw);
  return { code, ...meta };
}

function shouldDiscard(attempt: CodegenAttempt): string | null {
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

export async function generateCreationHtml(
  enhancedPrompt: string,
  onRetryNotice?: () => Promise<void> | void,
): Promise<CodegenAttempt> {
  let lastReason = "unknown";
  let notified = false;
  const notify = async () => {
    if (!notified && onRetryNotice) {
      notified = true;
      await onRetryNotice();
    }
  };

  // Attempt 1: AI Studio, temp 0.9
  const a1 = await singleAttempt({
    stage: "creation-primary",
    model: PRIMARY_MODEL,
    messages: [
      { role: "system", content: creationSystemPrompt(enhancedPrompt) },
      { role: "user", content: enhancedPrompt || "" },
    ],
    temperature: 0.9,
    useAiStudioPin: true,
  });
  if (!shouldDiscard(a1)) return a1;
  lastReason = shouldDiscard(a1) || lastReason;
  console.error(
    "codegen::discarded creation-primary. Reason:",
    lastReason,
    "finish:",
    a1.finishReason,
    "native:",
    a1.nativeFinishReason,
  );
  await notify();

  // Attempt 2: AI Studio retry, temp 1.0 + originality nudge
  const a2 = await singleAttempt({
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
    useAiStudioPin: true,
  });
  if (!shouldDiscard(a2)) return a2;
  lastReason = shouldDiscard(a2) || lastReason;
  console.error(
    "codegen::discarded creation-retry. Reason:",
    lastReason,
    "finish:",
    a2.finishReason,
    "native:",
    a2.nativeFinishReason,
  );

  // Attempt 3: free fallback (Nemotron) — no Vertex, no cost
  const a3 = await singleAttempt({
    stage: "creation-fallback-nemotron",
    model: FALLBACK_MODEL,
    messages: [
      { role: "system", content: creationSystemPrompt(enhancedPrompt) },
      { role: "user", content: enhancedPrompt || "" },
    ],
    temperature: 0.9,
    useAiStudioPin: false,
  });
  if (!shouldDiscard(a3)) return a3;
  lastReason = shouldDiscard(a3) || lastReason;
  console.error(
    "codegen::discarded creation-fallback. Reason:",
    lastReason,
    "finish:",
    a3.finishReason,
    "native:",
    a3.nativeFinishReason,
  );

  const err: any = new Error(`Code generation failed (${lastReason}).`);
  err.discardReason = lastReason;
  throw err;
}

export async function generateRevisionHtml(
  currentCode: string,
  enhancedPrompt: string,
  onRetryNotice?: () => Promise<void> | void,
): Promise<CodegenAttempt> {
  let lastReason = "unknown";
  let notified = false;
  const notify = async () => {
    if (!notified && onRetryNotice) {
      notified = true;
      await onRetryNotice();
    }
  };

  const userContent = `Here is the current website code:"${currentCode}" The user wants this change:"${enhancedPrompt}"`;

  const a1 = await singleAttempt({
    stage: "revision-primary",
    model: PRIMARY_MODEL,
    messages: [
      { role: "system", content: revisionSystemPrompt() },
      { role: "user", content: userContent },
    ],
    temperature: 0.9,
    useAiStudioPin: true,
  });
  if (!shouldDiscard(a1)) return a1;
  lastReason = shouldDiscard(a1) || lastReason;
  console.error(
    "codegen::discarded revision-primary. Reason:",
    lastReason,
    "finish:",
    a1.finishReason,
    "native:",
    a1.nativeFinishReason,
  );
  await notify();

  const a2 = await singleAttempt({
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
    useAiStudioPin: true,
  });
  if (!shouldDiscard(a2)) return a2;
  lastReason = shouldDiscard(a2) || lastReason;
  console.error(
    "codegen::discarded revision-retry. Reason:",
    lastReason,
    "finish:",
    a2.finishReason,
    "native:",
    a2.nativeFinishReason,
  );

  const a3 = await singleAttempt({
    stage: "revision-fallback-nemotron",
    model: FALLBACK_MODEL,
    messages: [
      { role: "system", content: revisionSystemPrompt() },
      { role: "user", content: userContent },
    ],
    temperature: 0.9,
    useAiStudioPin: false,
  });
  if (!shouldDiscard(a3)) return a3;
  lastReason = shouldDiscard(a3) || lastReason;
  console.error(
    "codegen::discarded revision-fallback. Reason:",
    lastReason,
    "finish:",
    a3.finishReason,
    "native:",
    a3.nativeFinishReason,
  );

  const err: any = new Error(`Code generation failed (${lastReason}).`);
  err.discardReason = lastReason;
  throw err;
}
