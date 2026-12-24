import api from "@/configs/axios";
import { authClient } from "@/lib/auth-client";
import { SPRING_SNAPPY, fadeUp } from "@/lib/motion";
import {
  ArrowLeft,
  ArrowRight,
  CornerDownLeft,
  Lightbulb,
  Loader2,
  Sparkles,
  Wand2,
} from "lucide-react";
import { motion } from "motion/react";
import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";

const PROMPT_IDEAS = [
  {
    tag: "SaaS",
    text: "A clean SaaS landing page with pricing, testimonials, and a sticky CTA",
  },
  {
    tag: "Portfolio",
    text: "A bold portfolio site for a product designer with case studies and motion",
  },
  {
    tag: "Hospitality",
    text: "A modern restaurant website with menu highlights, booking, and gallery",
  },
  {
    tag: "Startup",
    text: "A startup homepage for an AI tool with integrations, FAQ, and waitlist",
  },
];

const STYLE_CHIPS = [
  "Minimal & airy",
  "Warm editorial",
  "Dark studio",
  "Playful & crisp",
];

const Prompt = () => {
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { data: session } = authClient.useSession();
  const navigate = useNavigate();

  const onSubmitHandler = async (e: React.SyntheticEvent) => {
    e.preventDefault();

    try {
      if (!session?.user) {
        return toast.error("Please sign in to create a project");
      }
      if (!input.trim()) {
        return toast.error("Please enter a prompt");
      }

      setIsLoading(true);
      const { data } = await api.post("/api/v1/user/project", {
        initial_prompt: input,
      });

      navigate(`/projects/${data.projectId}`);
    } catch (error: any) {
      setIsLoading(false);
      toast.error(error?.response?.data?.message || error.message);
      console.error(error.message);
    }
  };

  const applyIdea = (idea: string) => {
    setInput(idea);
    textareaRef.current?.focus({ preventScroll: true });
  };

  const appendStyle = (style: string) => {
    setInput((prev) => {
      const trimmed = prev.trim();
      if (!trimmed) return `Style direction: ${style}. `;
      if (trimmed.toLowerCase().includes(style.toLowerCase())) return prev;
      const sep = trimmed.endsWith(".") ? " " : ". ";
      return `${trimmed}${sep}Visual tone: ${style}.`;
    });
    textareaRef.current?.focus({ preventScroll: true });
  };

  return (
    <section className="relative min-h-[calc(100dvh-5rem)] overflow-x-clip px-4 py-8 sm:px-6 sm:py-12">
      {/* Delicate dot grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-dot-grid-subtle opacity-80"
        style={{
          maskImage:
            "radial-gradient(ellipse 70% 65% at 50% 25%, black 20%, transparent 78%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 70% 65% at 50% 25%, black 20%, transparent 78%)",
        }}
      />

      {/* Quiet amber wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-64 w-[580px] -translate-x-1/2 rounded-full opacity-45 blur-3xl"
        style={{
          background:
            "radial-gradient(ellipse at center, color-mix(in oklab, var(--color-accent) 26%, transparent) 0%, transparent 72%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-6xl">
        {/* Top bar */}
        <motion.div
          {...fadeUp(0.02, 10)}
          className="mb-8 flex items-center justify-between gap-4"
        >
          <Link
            to="/projects"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-sm font-medium text-muted-foreground shadow-2xs transition-[background-color,border-color,color] duration-150 hover:border-border-strong hover:bg-muted/60 hover:text-foreground"
          >
            <ArrowLeft size={15} strokeWidth={1.9} aria-hidden="true" />
            <span>Back to projects</span>
          </Link>

          <span className="hidden items-center gap-1.5 rounded-full border border-brand-border/70 bg-brand-soft px-3 py-1 text-xs font-medium text-brand-text sm:inline-flex">
            <Sparkles size={12} strokeWidth={2} aria-hidden="true" />
            <span>Prompt studio</span>
          </span>
        </motion.div>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(300px,0.75fr)]">
          {/* Main Composer Card */}
          <motion.div
            {...fadeUp(0.08, 16)}
            className="rounded-3xl border border-border bg-card p-6 shadow-md sm:p-8 md:p-10"
          >
            <h1 className="text-balance text-3xl font-bold leading-[1.1] tracking-[-0.03em] text-foreground sm:text-4xl md:text-5xl">
              Start with an idea.{" "}
              <span className="text-muted-foreground">
                Leave the first draft to Flux.
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
              Describe the site you want in plain language. Include who it&apos;s
              for, the sections you need, and the mood it should carry.
            </p>

            {/* Quick style tone modifiers */}
            <div className="mt-7 flex flex-wrap items-center gap-2">
              <span className="mr-1 text-xs font-medium text-muted-foreground">
                Add tone:
              </span>
              {STYLE_CHIPS.map((style) => (
                <button
                  key={style}
                  type="button"
                  onClick={() => appendStyle(style)}
                  className="rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-muted-foreground transition-[background-color,border-color,color] duration-150 hover:border-brand-border hover:bg-brand-soft hover:text-brand-text"
                >
                  + {style}
                </button>
              ))}
            </div>

            <form
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  onSubmitHandler(e);
                }
              }}
              onSubmit={onSubmitHandler}
              className="mt-4 rounded-2xl border border-border bg-background p-4 shadow-2xs transition-[border-color,box-shadow] duration-200 focus-within:border-foreground/25 focus-within:shadow-sm focus-within:ring-4 focus-within:ring-accent/25"
            >
              <label htmlFor="prompt-input" className="sr-only">
                Website prompt
              </label>
              <textarea
                id="prompt-input"
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                rows={7}
                className="min-h-44 w-full resize-none bg-transparent text-[15px] leading-relaxed text-foreground outline-none placeholder:text-muted-foreground/75"
                placeholder="Build me a calm landing page for a creative studio with a crisp hero, featured work grid, client quotes, and a contact section…"
                required
              />

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border/80 pt-3.5">
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <kbd className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-1.5 py-0.5 font-mono text-[10px] font-medium text-foreground shadow-2xs">
                      <CornerDownLeft size={10} aria-hidden="true" />
                      Enter
                    </kbd>
                    <span>to build</span>
                  </span>
                  {input.length > 0 ? (
                    <span className="font-mono text-[11px] text-muted-foreground/80 tabular-nums">
                      {input.length} chars
                    </span>
                  ) : null}
                </div>

                <motion.button
                  type="submit"
                  disabled={isLoading}
                  whileTap={{ scale: 0.97 }}
                  transition={SPRING_SNAPPY}
                  className="group inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground shadow-xs transition-[background-color,box-shadow] duration-150 hover:bg-primary/90 hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isLoading ? (
                    <>
                      <Loader2
                        className="size-4 animate-spin"
                        aria-hidden="true"
                      />
                      <span>Creating…</span>
                    </>
                  ) : (
                    <>
                      <span>Build now</span>
                      <ArrowRight
                        size={15}
                        strokeWidth={2}
                        aria-hidden="true"
                        className="transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5"
                      />
                    </>
                  )}
                </motion.button>
              </div>
            </form>
          </motion.div>

          {/* Right Rail: Starters & Writing Tip */}
          <motion.aside
            {...fadeUp(0.14, 16)}
            className="flex flex-col gap-4"
          >
            <div className="rounded-3xl border border-border bg-card p-5 shadow-xs sm:p-6">
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="flex size-8 items-center justify-center rounded-xl bg-muted text-foreground"
                >
                  <Wand2 size={15} strokeWidth={1.9} />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-foreground">
                    Prompt ideas
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Click any starter to load it
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-col gap-2.5">
                {PROMPT_IDEAS.map((idea) => (
                  <button
                    key={idea.text}
                    type="button"
                    onClick={() => applyIdea(idea.text)}
                    className="group rounded-2xl border border-border/80 bg-background p-3.5 text-left transition-[background-color,border-color,box-shadow] duration-150 hover:border-border-strong hover:bg-muted/50 hover:shadow-2xs"
                  >
                    <span className="inline-flex rounded-md bg-muted px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground transition-colors group-hover:bg-brand-soft group-hover:text-brand-text">
                      {idea.tag}
                    </span>
                    <p className="mt-2 text-sm leading-relaxed text-foreground">
                      {idea.text}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-brand-border/60 bg-brand-soft/60 p-5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-brand-text">
                <Lightbulb size={14} strokeWidth={2} aria-hidden="true" />
                <span>Writing tip</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-foreground/85">
                Mention the audience, visual tone, and the exact sections you
                need. Clearer prompts usually lead to sharper first drafts.
              </p>
            </div>
          </motion.aside>
        </div>
      </div>
    </section>
  );
};

export default Prompt;
