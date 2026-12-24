import { authClient } from "@/lib/auth-client";
import { EASE_OUT, SPRING_SNAPPY, fadeUp } from "@/lib/motion";
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Coffee,
  Globe,
  Play,
  Sparkles,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

interface ShowcaseItem {
  id: string;
  label: string;
  url: string;
  prompt: string;
  icon: typeof Zap;
  preview: React.ReactNode;
}

const SaasPreview = () => (
  <div className="flex h-full flex-col justify-between bg-[#fafaf9] p-5 text-[#111113] sm:p-8">
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <span className="size-2.5 rounded-full bg-[#111113]" />
        <span className="text-xs font-semibold tracking-tight">Kiteflow</span>
      </div>
      <div className="hidden items-center gap-4 text-[11px] text-zinc-500 sm:flex">
        <span>Product</span>
        <span>Pricing</span>
        <span>Changelog</span>
      </div>
      <span className="rounded-full bg-[#111113] px-3 py-1 text-[10px] font-medium text-white">
        Get access
      </span>
    </div>

    <div className="mx-auto my-auto flex max-w-md flex-col items-center py-6 text-center">
      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/80 bg-amber-50 px-2.5 py-0.5 text-[10px] font-medium text-amber-800">
        <span className="size-1.5 rounded-full bg-amber-500" />
        Illustrative draft
      </span>
      <h3 className="mt-3 text-xl font-bold leading-tight tracking-tight text-zinc-900 sm:text-3xl">
        Ship release notes your team actually reads.
      </h3>
      <p className="mt-2.5 max-w-sm text-[11px] leading-relaxed text-zinc-500 sm:text-xs">
        Turn merged pull requests into calm, structured updates automatically.
      </p>
      <div className="mt-4 flex items-center gap-2">
        <span className="rounded-full bg-[#111113] px-4 py-1.5 text-[11px] font-medium text-white">
          Start free
        </span>
        <span className="rounded-full border border-zinc-200 bg-white px-4 py-1.5 text-[11px] font-medium text-zinc-700">
          See layout
        </span>
      </div>
    </div>

    <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
      {[
        { title: "Auto summaries", meta: "Git-synced" },
        { title: "Custom domains", meta: "Zero config" },
        { title: "Clean RSS", meta: "Instant" },
      ].map((item) => (
        <div
          key={item.title}
          className="rounded-xl border border-zinc-200/80 bg-white p-2.5 text-left sm:p-3"
        >
          <div className="mb-1.5 h-1.5 w-8 rounded-full bg-amber-300/90" />
          <p className="truncate text-[11px] font-semibold text-zinc-900">
            {item.title}
          </p>
          <p className="text-[10px] text-zinc-400">{item.meta}</p>
        </div>
      ))}
    </div>
  </div>
);

const PortfolioPreview = () => (
  <div className="flex h-full flex-col justify-between bg-[#141416] p-5 text-zinc-100 sm:p-8">
    <div className="flex items-center justify-between border-b border-white/10 pb-3">
      <span className="text-xs font-semibold tracking-tight text-white">
        Maya Sato — Studio
      </span>
      <span className="font-mono text-[10px] text-zinc-400">
        SELECTED WORK · 2026
      </span>
    </div>

    <div className="grid flex-1 items-end gap-5 py-5 sm:grid-cols-[1.2fr_1fr]">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-widest text-amber-300/90">
          Product Design
        </p>
        <h3 className="mt-2 text-xl font-semibold leading-tight tracking-tight text-white sm:text-3xl">
          Interfaces crafted for quiet clarity.
        </h3>
        <p className="mt-2 max-w-xs text-[11px] leading-relaxed text-zinc-400">
          Independent designer partnering with early-stage software teams on
          design systems and launches.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div className="flex aspect-[4/3] flex-col justify-between rounded-xl border border-white/10 bg-white/[0.04] p-3">
          <div className="size-4 rounded-full bg-amber-300/90" />
          <span className="text-[10px] font-medium text-zinc-200">
            Ledger OS
          </span>
        </div>
        <div className="flex aspect-[4/3] flex-col justify-between rounded-xl border border-white/10 bg-white/[0.08] p-3">
          <div className="size-4 rounded-md bg-emerald-300/80" />
          <span className="text-[10px] font-medium text-zinc-200">
            Fieldnote
          </span>
        </div>
        <div className="col-span-2 flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5">
          <span className="text-[10px] text-zinc-300">
            Available for Q2 collaborations
          </span>
          <ArrowUpRight size={12} className="text-amber-300" aria-hidden="true" />
        </div>
      </div>
    </div>
  </div>
);

const CafePreview = () => (
  <div className="grid h-full grid-cols-1 bg-[#f7f4ee] text-[#1f1c17] sm:grid-cols-[1.15fr_0.85fr]">
    <div className="flex flex-col justify-between p-5 sm:p-8">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold tracking-tight">Sora Roasters</span>
        <span className="rounded-full bg-[#1f1c17]/6 px-2.5 py-0.5 text-[10px] font-medium text-[#1f1c17]/70">
          Open 7–4
        </span>
      </div>

      <div className="py-5">
        <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-amber-800">
          Small-batch espresso
        </p>
        <h3 className="mt-2 text-xl font-bold leading-tight tracking-tight sm:text-3xl">
          Morning coffee, baked warm every hour.
        </h3>
        <p className="mt-2 max-w-xs text-[11px] leading-relaxed text-stone-600">
          Seasonal single-origin pours, laminated pastries, and a sunlit corner
          table in the heart of town.
        </p>
        <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#1f1c17] px-3.5 py-1.5 text-[11px] font-medium text-[#f7f4ee]">
          Reserve a table
          <ArrowRight size={11} aria-hidden="true" />
        </div>
      </div>

      <p className="text-[10px] text-stone-500">42 Maple Ave · Takeaway & dine-in</p>
    </div>

    <div className="hidden flex-col justify-between border-l border-stone-200/80 bg-[#efe9dd] p-5 sm:flex sm:p-6">
      <p className="font-mono text-[10px] uppercase tracking-widest text-stone-500">
        Morning Menu
      </p>
      <div className="space-y-3">
        {[
          { name: "Cardamom Flat White", price: "$5.20" },
          { name: "Honey Oat Cortado", price: "$4.80" },
          { name: "Brown Butter Croissant", price: "$4.50" },
          { name: "Matcha Yuzu Tonic", price: "$6.00" },
        ].map((item) => (
          <div
            key={item.name}
            className="flex items-center justify-between border-b border-stone-300/60 pb-2 text-[11px]"
          >
            <span className="font-medium text-stone-800">{item.name}</span>
            <span className="font-mono text-[10px] text-stone-500 tabular-nums">
              {item.price}
            </span>
          </div>
        ))}
      </div>
      <div className="rounded-xl bg-white/75 p-3 text-[10px] text-stone-600">
        Weekend tasting flights every Saturday morning.
      </div>
    </div>
  </div>
);

const SHOWCASES: ShowcaseItem[] = [
  {
    id: "saas",
    label: "SaaS Landing",
    url: "kiteflow.flux.app",
    icon: Zap,
    prompt:
      "Clean SaaS landing page for a release-notes tool with soft warm neutrals, sharp typography, and a 3-card feature row.",
    preview: <SaasPreview />,
  },
  {
    id: "portfolio",
    label: "Design Portfolio",
    url: "mayasato.flux.app",
    icon: Briefcase,
    prompt:
      "Minimal dark portfolio for a product designer featuring asymmetric case study tiles and warm amber accents.",
    preview: <PortfolioPreview />,
  },
  {
    id: "cafe",
    label: "Artisan Café",
    url: "soraroasters.flux.app",
    icon: Coffee,
    prompt:
      "Cozy modern café website with a split hero, live morning menu column, opening hours badge, and table reservation button.",
    preview: <CafePreview />,
  },
];

const Hero = () => {
  const { data: session } = authClient.useSession();
  const navigate = useNavigate();
  const [activeId, setActiveId] = useState<string>(SHOWCASES[0].id);

  const activeShowcase =
    SHOWCASES.find((item) => item.id === activeId) ?? SHOWCASES[0];

  const scrollToCTA = (prefillPrompt?: string) => {
    if (prefillPrompt) {
      window.dispatchEvent(
        new CustomEvent("flux:prefill-prompt", { detail: prefillPrompt }),
      );
    }
    document
      .getElementById("CTA")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handlePrimaryCTA = () => {
    if (session?.user) {
      scrollToCTA();
    } else {
      navigate("/auth/signin");
    }
  };

  const handleWatchDemo = () => {
    document
      .getElementById("demo")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section className="relative overflow-x-clip px-4 pb-16 pt-12 sm:px-6 sm:pt-16 md:pb-24 md:pt-20">
      {/* Subtle architectural dot backdrop fading gracefully at edges */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-20 h-[640px] bg-dot-grid-subtle opacity-90"
        style={{
          maskImage:
            "radial-gradient(ellipse 72% 65% at 50% 28%, black 18%, transparent 75%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 72% 65% at 50% 28%, black 18%, transparent 75%)",
        }}
      />

      {/* Delicate sunlit amber aura matching the FLUX mark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-4 h-[380px] w-[680px] -translate-x-1/2 rounded-full opacity-55 blur-3xl"
        style={{
          background:
            "radial-gradient(ellipse at center, color-mix(in oklab, var(--color-accent) 30%, transparent) 0%, color-mix(in oklab, var(--color-accent) 8%, transparent) 48%, transparent 76%)",
        }}
      />

      <div className="relative z-10 mx-auto flex max-w-6xl flex-col items-center text-center">
        {/* Eyebrow pill */}
        <motion.div {...fadeUp(0.02, 10)}>
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/90 px-3.5 py-1.5 text-xs font-medium text-muted-foreground shadow-2xs backdrop-blur-sm">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full rounded-full bg-accent opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
            </span>
            <span>Prompt-to-site AI website builder</span>
          </div>
        </motion.div>

        {/* Headline */}
        <motion.h1
          {...fadeUp(0.08, 16)}
          className="mt-7 max-w-4xl text-balance text-[42px] font-bold leading-[1.06] tracking-[-0.04em] text-foreground sm:text-6xl md:text-[72px]"
        >
          From one prompt to a website people{" "}
          <span className="relative inline-block whitespace-nowrap">
            <span className="relative z-10">remember.</span>
            <svg
              aria-hidden="true"
              viewBox="0 0 280 18"
              fill="none"
              preserveAspectRatio="none"
              className="pointer-events-none absolute -bottom-1 left-0 h-3 w-full text-accent sm:-bottom-1.5 sm:h-4"
            >
              <motion.path
                d="M3 13.5C68 5.5 162 2.5 277 10.5"
                stroke="currentColor"
                strokeWidth="7"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0.4 }}
                animate={{ pathLength: 1, opacity: 0.92 }}
                transition={{
                  duration: 0.7,
                  delay: 0.35,
                  ease: EASE_OUT,
                }}
              />
            </svg>
          </span>
        </motion.h1>

        {/* Subheadline */}
        <motion.p
          {...fadeUp(0.14, 14)}
          className="mt-6 max-w-xl text-balance text-base leading-[1.68] text-muted-foreground sm:text-[17px]"
        >
          Flux turns plain-English ideas into clean, editable websites. Draft
          fast, refine through conversation, and publish when it feels right.
        </motion.p>

        {/* CTA row */}
        <motion.div
          {...fadeUp(0.2, 12)}
          className="mt-9 flex w-full max-w-sm flex-col items-stretch justify-center gap-3 sm:max-w-none sm:w-auto sm:flex-row sm:items-center"
        >
          <motion.button
            type="button"
            onClick={handlePrimaryCTA}
            whileTap={{ scale: 0.97 }}
            transition={SPRING_SNAPPY}
            className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-7 text-sm font-medium text-primary-foreground shadow-md transition-[background-color,box-shadow] duration-150 hover:bg-primary/90 hover:shadow-lg"
          >
            <span>{session?.user ? "Start building" : "Start for free"}</span>
            <ArrowRight
              size={15}
              strokeWidth={2}
              aria-hidden="true"
              className="transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5"
            />
          </motion.button>

          <motion.button
            type="button"
            onClick={handleWatchDemo}
            whileTap={{ scale: 0.97 }}
            transition={SPRING_SNAPPY}
            className="group inline-flex h-12 items-center justify-center gap-2 rounded-full border border-border bg-card px-7 text-sm font-medium text-foreground shadow-xs transition-[background-color,border-color,box-shadow] duration-150 hover:border-border-strong hover:bg-muted/60"
          >
            <Play
              size={14}
              strokeWidth={2}
              aria-hidden="true"
              className="text-brand-text transition-transform duration-150 group-hover:scale-110"
            />
            <span>Watch a demo</span>
          </motion.button>
        </motion.div>

        {/* Interactive showcase window */}
        <motion.div
          {...fadeUp(0.28, 22)}
          className="mt-14 w-full max-w-4xl sm:mt-16"
        >
          {/* Switcher tabs */}
          <div
            role="tablist"
            aria-label="Example website drafts"
            className="mb-4 inline-flex flex-wrap items-center justify-center gap-1 rounded-2xl border border-border bg-muted/70 p-1 shadow-2xs"
          >
            {SHOWCASES.map(({ id, label, icon: Icon }) => {
              const selected = id === activeId;
              return (
                <button
                  key={id}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  onClick={() => setActiveId(id)}
                  className={`relative inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium transition-colors duration-150 sm:text-sm ${
                    selected
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {selected ? (
                    <motion.span
                      layoutId="hero-preview-tab"
                      transition={SPRING_SNAPPY}
                      aria-hidden="true"
                      className="absolute inset-0 -z-0 rounded-xl border border-border/80 bg-card shadow-xs"
                    />
                  ) : null}
                  <Icon
                    size={13}
                    strokeWidth={1.9}
                    aria-hidden="true"
                    className={`relative z-10 ${selected ? "text-brand-text" : ""}`}
                  />
                  <span className="relative z-10">{label}</span>
                </button>
              );
            })}
          </div>

          {/* Browser frame */}
          <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-xl">
            {/* Window chrome */}
            <div className="flex items-center justify-between gap-3 border-b border-border bg-muted/50 px-4 py-3 sm:px-5">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="size-2.5 rounded-full bg-border-strong/80" />
                <span className="size-2.5 rounded-full bg-border-strong/80" />
                <span className="size-2.5 rounded-full bg-border-strong/80" />
              </div>

              <div className="flex min-w-0 items-center gap-1.5 rounded-lg border border-border/80 bg-card px-3 py-1 text-xs text-muted-foreground shadow-2xs">
                <Globe size={12} aria-hidden="true" className="shrink-0" />
                <span className="truncate font-mono text-[11px]">
                  {activeShowcase.url}
                </span>
              </div>

              <span className="hidden rounded-full bg-brand-soft px-2.5 py-0.5 text-[10px] font-medium text-brand-text ring-1 ring-brand-border/60 sm:inline-flex">
                Sample preview
              </span>
            </div>

            {/* Live animated preview viewport */}
            <div className="relative h-[340px] w-full overflow-hidden sm:h-[380px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeShowcase.id}
                  initial={{ opacity: 0, y: 8, scale: 0.99 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.99 }}
                  transition={{ duration: 0.24, ease: EASE_OUT }}
                  className="h-full w-full"
                >
                  {activeShowcase.preview}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Prompt bar footer */}
            <div className="flex flex-col items-start justify-between gap-3 border-t border-border bg-card px-4 py-3.5 text-left sm:flex-row sm:items-center sm:px-5">
              <div className="flex min-w-0 flex-1 items-start gap-2.5 sm:items-center">
                <span
                  aria-hidden="true"
                  className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand-text ring-1 ring-brand-border/60 sm:mt-0"
                >
                  <Sparkles size={12} strokeWidth={2} />
                </span>
                <p className="min-w-0 line-clamp-2 text-xs leading-relaxed text-muted-foreground sm:line-clamp-1 sm:text-[13px]">
                  <span className="font-medium text-foreground">Prompt: </span>
                  {activeShowcase.prompt}
                </p>
              </div>

              <button
                type="button"
                onClick={() => scrollToCTA(activeShowcase.prompt)}
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-[background-color,border-color] hover:border-border-strong hover:bg-muted"
              >
                <span>Try this prompt</span>
                <ArrowUpRight size={13} aria-hidden="true" />
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;
