import { assets } from "@/assets/assets";
import { fadeUp } from "@/lib/motion";
import { AuthView } from "@daveyplate/better-auth-ui";
import { Check, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import { Link, useParams } from "react-router-dom";

const HIGHLIGHTS = [
  "Turn plain-English prompts into clean HTML drafts",
  "Refine layouts visually or through AI chat revisions",
  "Version snapshots with instant rollback and publishing",
];

export default function AuthPage() {
  const { pathname } = useParams();

  return (
    <section className="relative flex min-h-[calc(100dvh-5rem)] items-center justify-center overflow-x-clip px-4 py-10 sm:px-6 sm:py-16">
      {/* Subtle dot grid backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-dot-grid-subtle opacity-80"
        style={{
          maskImage:
            "radial-gradient(ellipse 68% 68% at 50% 45%, black 20%, transparent 78%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 68% 68% at 50% 45%, black 20%, transparent 78%)",
        }}
      />

      {/* Quiet sunlit amber halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/3 h-80 w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-45 blur-3xl"
        style={{
          background:
            "radial-gradient(ellipse at center, color-mix(in oklab, var(--color-accent) 26%, transparent) 0%, transparent 72%)",
        }}
      />

      <div className="relative z-10 grid w-full max-w-5xl items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(380px,440px)] lg:gap-16">
        {/* Left editorial welcome column (visible on desktop) */}
        <motion.div
          {...fadeUp(0.04, 14)}
          className="hidden flex-col items-start lg:flex"
        >
          <Link
            to="/"
            aria-label="FLUX home"
            className="inline-flex items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
          >
            <img
              src={assets.logo}
              alt="FLUX"
              width={150}
              height={42}
              className="h-9 w-auto object-contain mix-blend-multiply"
            />
          </Link>

          <div className="mt-8 inline-flex items-center gap-1.5 rounded-full border border-brand-border/70 bg-brand-soft px-3 py-1 text-xs font-medium text-brand-text">
            <Sparkles size={12} strokeWidth={2} aria-hidden="true" />
            <span>Your creative web studio</span>
          </div>

          <h1 className="mt-5 max-w-md text-balance text-4xl font-bold leading-[1.1] tracking-[-0.035em] text-foreground">
            Build websites as fast as you describe them.
          </h1>

          <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
            Sign in to save drafts, manage versions, and publish finished sites
            straight from one calm workspace.
          </p>

          <ul className="mt-8 space-y-3">
            {HIGHLIGHTS.map((item) => (
              <li
                key={item}
                className="flex items-center gap-3 text-sm text-foreground/85"
              >
                <span
                  aria-hidden="true"
                  className="flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand-text ring-1 ring-brand-border/60"
                >
                  <Check size={12} strokeWidth={2.5} />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </motion.div>

        {/* Auth Form Card */}
        <motion.div
          {...fadeUp(0.1, 16)}
          className="auth-shell mx-auto w-full max-w-md"
        >
          <div className="mb-6 flex justify-center lg:hidden">
            <img
              src={assets.logo}
              alt="FLUX"
              width={136}
              height={38}
              className="h-8 w-auto object-contain mix-blend-multiply"
            />
          </div>
          <div className="rounded-3xl border border-border bg-card/95 p-7 shadow-xl backdrop-blur-sm sm:p-8">
            <AuthView
              pathname={pathname}
              redirectTo="/"
              classNames={{
                base: "w-full max-w-none border-0 bg-transparent p-0 shadow-none",
                header: "px-0",
                content: "px-0",
                footer: "px-0",
              }}
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
