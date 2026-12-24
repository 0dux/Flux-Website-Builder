import api from "@/configs/axios";
import { authClient } from "@/lib/auth-client";
import { SPRING_SNAPPY, revealUp } from "@/lib/motion";
import { ArrowRight, CornerDownLeft, Loader2, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

const STARTER_PROMPTS = [
  "A clean SaaS landing page with pricing and FAQ",
  "A calm portfolio site for a product designer",
  "A neighborhood café site with menu and booking",
];

const CTA = () => {
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { data: session } = authClient.useSession();
  const navigate = useNavigate();

  useEffect(() => {
    const handlePrefill = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail;
      if (typeof detail === "string" && detail.trim()) {
        setInput(detail);
        requestAnimationFrame(() => {
          textareaRef.current?.focus({ preventScroll: true });
        });
      }
    };

    window.addEventListener("flux:prefill-prompt", handlePrefill);
    return () =>
      window.removeEventListener("flux:prefill-prompt", handlePrefill);
  }, []);

  const onSubmitHandler = async (e: React.SyntheticEvent) => {
    e.preventDefault();

    try {
      if (!session?.user) {
        return toast.error("Please sign in to create a project");
      }
      if (!input.trim()) {
        return toast.error("Please enter a message");
      }

      setIsLoading(true);
      const { data } = await api.post("/api/v1/user/project", {
        initial_prompt: input,
      });
      setIsLoading(false);

      navigate(`/projects/${data.projectId}`);
    } catch (error: any) {
      setIsLoading(false);
      toast.error(error?.response?.data?.message || error.message);
      console.error(error.message);
    }
  };

  return (
    <section
      id="CTA"
      className="scroll-mt-24 px-4 py-16 sm:px-6 md:py-24"
    >
      <div className="mx-auto max-w-5xl">
        <motion.div
          {...revealUp(0.04)}
          className="relative overflow-hidden rounded-3xl border border-border bg-card px-5 py-12 shadow-lg sm:px-10 md:px-14 md:py-16"
        >
          {/* Quiet warm sunlit corner glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[520px] -translate-x-1/2 rounded-full opacity-50 blur-3xl"
            style={{
              background:
                "radial-gradient(ellipse at center, color-mix(in oklab, var(--color-accent) 32%, transparent) 0%, transparent 72%)",
            }}
          />

          <div className="relative z-10 flex flex-col items-center text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-border/70 bg-brand-soft px-3.5 py-1 text-xs font-medium text-brand-text">
              <Sparkles size={13} strokeWidth={2} aria-hidden="true" />
              <span>Start building with Flux</span>
            </div>

            <h2 className="mt-5 max-w-2xl text-balance text-3xl font-bold leading-[1.1] tracking-[-0.03em] text-foreground sm:text-5xl">
              Describe the site once. Let Flux build the first draft.
            </h2>

            <p className="mt-4 max-w-xl text-balance text-base leading-relaxed text-muted-foreground">
              Write a clear prompt, generate a live starting point, and refine
              until every section feels right.
            </p>

            {/* Tactile prompt composer */}
            <form
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  onSubmitHandler(e);
                }
              }}
              onSubmit={onSubmitHandler}
              className="mt-10 w-full max-w-2xl rounded-2xl border border-border bg-background p-4 text-left shadow-sm transition-[border-color,box-shadow] duration-200 focus-within:border-foreground/25 focus-within:shadow-md focus-within:ring-4 focus-within:ring-accent/25"
            >
              <label htmlFor="cta-prompt" className="sr-only">
                Describe the website you want to build
              </label>
              <textarea
                id="cta-prompt"
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                rows={4}
                className="min-h-28 w-full resize-none bg-transparent text-[15px] leading-relaxed text-foreground outline-none placeholder:text-muted-foreground/75"
                placeholder="Build me a calm portfolio site for a product designer with case studies and a contact form…"
                required
              />

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-border/80 pt-3">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <kbd className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-1.5 py-0.5 font-mono text-[10px] font-medium text-foreground shadow-2xs">
                    <CornerDownLeft size={10} aria-hidden="true" />
                    Enter
                  </kbd>
                  <span>to generate</span>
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

            {/* Quick starter prompt chips */}
            <div className="mt-5 flex max-w-2xl flex-wrap items-center justify-center gap-2">
              {STARTER_PROMPTS.map((starter) => (
                <button
                  key={starter}
                  type="button"
                  onClick={() => {
                    setInput(starter);
                    textareaRef.current?.focus({ preventScroll: true });
                  }}
                  className="rounded-full border border-border bg-background px-3.5 py-1.5 text-xs font-medium text-muted-foreground transition-[background-color,border-color,color] duration-150 hover:border-border-strong hover:bg-muted/60 hover:text-foreground"
                >
                  {starter}
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default CTA;
