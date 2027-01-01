import { revealUp } from "@/lib/motion";
import {
  Bot,
  Check,
  CodeXml,
  Globe,
  History,
  Layers3,
  Rocket,
  Sparkles,
} from "lucide-react";
import { motion } from "motion/react";

const PromptVisual = () => (
  <div
    aria-hidden="true"
    className="mt-6 flex flex-col gap-3 rounded-2xl border border-border/80 bg-muted/45 p-4 sm:flex-row sm:items-center"
  >
    <div className="flex-1 rounded-xl border border-border bg-card p-3.5 shadow-2xs">
      <div className="flex items-center gap-1.5 text-[11px] font-medium text-brand-text">
        <Sparkles size={12} strokeWidth={2} />
        <span>Your prompt</span>
      </div>
      <p className="mt-2 text-xs leading-relaxed text-foreground">
        &ldquo;A minimal photography portfolio with calm whitespace, a curated
        grid, and booking inquiry.&rdquo;
      </p>
    </div>

    <div className="hidden h-px w-6 shrink-0 bg-border-strong sm:block" />

    <div className="w-full shrink-0 rounded-xl border border-border bg-card p-3 shadow-2xs sm:w-44">
      <div className="flex items-center justify-between">
        <span className="h-1.5 w-10 rounded-full bg-foreground/80" />
        <span className="h-3 w-8 rounded-full bg-accent/80" />
      </div>
      <div className="mt-3 space-y-1.5">
        <div className="h-2 w-4/5 rounded-full bg-muted-foreground/25" />
        <div className="h-2 w-3/5 rounded-full bg-muted-foreground/15" />
      </div>
      <div className="mt-3 grid grid-cols-3 gap-1.5">
        <div className="h-7 rounded-md bg-muted" />
        <div className="h-7 rounded-md bg-brand-soft ring-1 ring-brand-border/50" />
        <div className="h-7 rounded-md bg-muted" />
      </div>
    </div>
  </div>
);

const CodeVisual = () => (
  <div
    aria-hidden="true"
    className="mt-6 overflow-hidden rounded-2xl border border-border/80 bg-[#141416] p-4 font-mono text-[11px] leading-6 text-zinc-300 shadow-xs"
  >
    <div className="mb-2.5 flex items-center gap-1.5">
      <span className="size-2 rounded-full bg-zinc-700" />
      <span className="size-2 rounded-full bg-zinc-700" />
      <span className="size-2 rounded-full bg-zinc-700" />
      <span className="ml-2 text-[10px] text-zinc-500">index.html</span>
    </div>
    <p>
      <span className="text-zinc-500">&lt;</span>
      <span className="text-amber-300">section</span>{" "}
      <span className="text-zinc-400">class</span>=
      <span className="text-emerald-300">&quot;hero&quot;</span>
      <span className="text-zinc-500">&gt;</span>
    </p>
    <p className="pl-3">
      <span className="text-zinc-500">&lt;</span>
      <span className="text-amber-300">h1</span>
      <span className="text-zinc-500">&gt;</span>
      <span className="text-white">Crafted to ship</span>
      <span className="text-zinc-500">&lt;/</span>
      <span className="text-amber-300">h1</span>
      <span className="text-zinc-500">&gt;</span>
    </p>
    <p>
      <span className="text-zinc-500">&lt;/</span>
      <span className="text-amber-300">section</span>
      <span className="text-zinc-500">&gt;</span>
    </p>
  </div>
);

const RevisionsVisual = () => (
  <div
    aria-hidden="true"
    className="mt-6 flex flex-col gap-2 rounded-2xl border border-border/80 bg-muted/45 p-3.5"
  >
    <div className="ml-auto max-w-[85%] rounded-xl rounded-br-sm bg-primary px-3 py-2 text-[11px] text-primary-foreground shadow-2xs">
      Make the header quieter and add a pricing toggle.
    </div>
    <div className="mr-auto flex max-w-[90%] items-center gap-2 rounded-xl rounded-bl-sm border border-border bg-card px-3 py-2 text-[11px] text-foreground shadow-2xs">
      <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-success-soft text-success">
        <Check size={10} strokeWidth={2.5} />
      </span>
      <span>Updated layout &amp; saved a new snapshot.</span>
    </div>
  </div>
);

const VersionsVisual = () => (
  <div
    aria-hidden="true"
    className="mt-6 rounded-2xl border border-border/80 bg-muted/45 p-4"
  >
    <div className="grid gap-2 sm:grid-cols-3">
      {[
        { version: "v1", label: "Initial draft", time: "10:12", active: false },
        { version: "v2", label: "Refined palette", time: "10:18", active: false },
        { version: "v3", label: "Tighter hero", time: "10:24", active: true },
      ].map((snap) => (
        <div
          key={snap.version}
          className={`flex flex-col justify-between rounded-xl border p-3 transition-colors duration-200 ${
            snap.active
              ? "border-brand-border bg-card shadow-xs"
              : "border-border/80 bg-card/65"
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-medium ${
                snap.active
                  ? "bg-brand-soft text-brand-text"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {snap.version}
            </span>
            <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
              {snap.time}
            </span>
          </div>
          <p className="mt-3 text-xs font-medium text-foreground">
            {snap.label}
          </p>
          <span className="mt-1 inline-flex items-center gap-1 text-[10px] text-muted-foreground">
            {snap.active ? (
              <>
                <span className="size-1.5 rounded-full bg-success" />
                Current
              </>
            ) : (
              <>
                <History size={10} />
                Rollback ready
              </>
            )}
          </span>
        </div>
      ))}
    </div>
  </div>
);

const PublishVisual = () => (
  <div
    aria-hidden="true"
    className="mt-6 flex flex-col gap-2.5 rounded-2xl border border-border/80 bg-muted/45 p-4"
  >
    <div className="flex items-center justify-between rounded-xl border border-border bg-card px-3 py-2.5 shadow-2xs">
      <span className="truncate font-mono text-[11px] text-foreground">
        flux.app/view/studio
      </span>
      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-success-soft px-2 py-0.5 text-[10px] font-medium text-success">
        <span className="size-1.5 rounded-full bg-success" />
        Live
      </span>
    </div>
    <p className="px-1 text-[11px] text-muted-foreground">
      One toggle from private draft to public showcase.
    </p>
  </div>
);

const MomentumVisual = () => (
  <div
    aria-hidden="true"
    className="mt-6 grid grid-cols-1 gap-2.5 rounded-2xl border border-border/80 bg-muted/45 p-4 sm:grid-cols-3"
  >
    {[
      { step: "01", title: "Prompt", desc: "Capture intent in plain text." },
      { step: "02", title: "Refine", desc: "Click to edit or ask AI." },
      { step: "03", title: "Ship", desc: "Download HTML or publish." },
    ].map((item, idx) => (
      <div
        key={item.step}
        className="relative flex flex-col rounded-xl border border-border bg-card p-3.5 shadow-2xs"
      >
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] font-medium text-brand-text tabular-nums">
            {item.step}
          </span>
          {idx === 2 ? (
            <span className="size-2 rounded-full bg-accent" />
          ) : (
            <span className="size-1.5 rounded-full bg-border-strong" />
          )}
        </div>
        <p className="mt-2.5 text-sm font-semibold text-foreground">
          {item.title}
        </p>
        <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
          {item.desc}
        </p>
      </div>
    ))}
  </div>
);

const Features = () => {
  return (
    <section
      id="features"
      className="scroll-mt-24 px-4 py-20 sm:px-6 md:py-28"
    >
      <div className="mx-auto max-w-6xl">
        {/* Section Header */}
        <motion.div
          {...revealUp(0.02)}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-text">
            Workflow
          </p>
          <h2 className="mt-3 text-balance text-3xl font-bold tracking-[-0.03em] text-foreground sm:text-5xl">
            Everything you need to go from idea to live page.
          </h2>
          <p className="mt-4 text-balance text-base leading-relaxed text-muted-foreground">
            Flux pairs conversational AI generation with real HTML ownership and
            versioned editing—without locking your site inside a black box.
          </p>
        </motion.div>

        {/* Asymmetric 3-column Bento Grid */}
        <div className="mt-14 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {/* 1. Wide */}
          <motion.article
            {...revealUp(0.04)}
            className="group flex flex-col justify-between rounded-3xl border border-border bg-card p-6 shadow-xs transition-[border-color,box-shadow,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-border-strong hover:shadow-md md:col-span-2 sm:p-7"
          >
            <div>
              <div className="inline-flex size-10 items-center justify-center rounded-xl border border-border bg-muted/60 text-foreground transition-colors duration-200 group-hover:border-brand-border group-hover:bg-brand-soft group-hover:text-brand-text">
                <Sparkles size={18} strokeWidth={1.8} aria-hidden="true" />
              </div>
              <h3 className="mt-5 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                Prompt-first creation
              </h3>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
                Describe the site you want in plain English and let Flux shape
                the structure, palette, and content right away.
              </p>
            </div>
            <PromptVisual />
          </motion.article>

          {/* 2. Narrow */}
          <motion.article
            {...revealUp(0.08)}
            className="group flex flex-col justify-between rounded-3xl border border-border bg-card p-6 shadow-xs transition-[border-color,box-shadow,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-border-strong hover:shadow-md sm:p-7"
          >
            <div>
              <div className="inline-flex size-10 items-center justify-center rounded-xl border border-border bg-muted/60 text-foreground transition-colors duration-200 group-hover:border-brand-border group-hover:bg-brand-soft group-hover:text-brand-text">
                <CodeXml size={18} strokeWidth={1.8} aria-hidden="true" />
              </div>
              <h3 className="mt-5 text-xl font-semibold tracking-tight text-foreground">
                Editable production code
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Every draft becomes clean HTML you can inspect, tweak visually,
                and export anytime.
              </p>
            </div>
            <CodeVisual />
          </motion.article>

          {/* 3. Narrow */}
          <motion.article
            {...revealUp(0.1)}
            className="group flex flex-col justify-between rounded-3xl border border-border bg-card p-6 shadow-xs transition-[border-color,box-shadow,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-border-strong hover:shadow-md sm:p-7"
          >
            <div>
              <div className="inline-flex size-10 items-center justify-center rounded-xl border border-border bg-muted/60 text-foreground transition-colors duration-200 group-hover:border-brand-border group-hover:bg-brand-soft group-hover:text-brand-text">
                <Bot size={18} strokeWidth={1.8} aria-hidden="true" />
              </div>
              <h3 className="mt-5 text-xl font-semibold tracking-tight text-foreground">
                AI-powered revisions
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Ask for changes naturally and generate refreshed iterations
                without starting over.
              </p>
            </div>
            <RevisionsVisual />
          </motion.article>

          {/* 4. Wide */}
          <motion.article
            {...revealUp(0.14)}
            className="group flex flex-col justify-between rounded-3xl border border-border bg-card p-6 shadow-xs transition-[border-color,box-shadow,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-border-strong hover:shadow-md lg:col-span-2 sm:p-7"
          >
            <div>
              <div className="inline-flex size-10 items-center justify-center rounded-xl border border-border bg-muted/60 text-foreground transition-colors duration-200 group-hover:border-brand-border group-hover:bg-brand-soft group-hover:text-brand-text">
                <Layers3 size={18} strokeWidth={1.8} aria-hidden="true" />
              </div>
              <h3 className="mt-5 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                Versioned workflow
              </h3>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
                Track progress across snapshots, preview earlier ideas side by
                side, and roll back cleanly whenever a previous direction fits
                better.
              </p>
            </div>
            <VersionsVisual />
          </motion.article>

          {/* 5. Narrow */}
          <motion.article
            {...revealUp(0.16)}
            className="group flex flex-col justify-between rounded-3xl border border-border bg-card p-6 shadow-xs transition-[border-color,box-shadow,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-border-strong hover:shadow-md sm:p-7"
          >
            <div>
              <div className="inline-flex size-10 items-center justify-center rounded-xl border border-border bg-muted/60 text-foreground transition-colors duration-200 group-hover:border-brand-border group-hover:bg-brand-soft group-hover:text-brand-text">
                <Globe size={18} strokeWidth={1.8} aria-hidden="true" />
              </div>
              <h3 className="mt-5 text-xl font-semibold tracking-tight text-foreground">
                Ready to publish
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Share finished sites straight to the community gallery with
                built-in publishing.
              </p>
            </div>
            <PublishVisual />
          </motion.article>

          {/* 6. Wide */}
          <motion.article
            {...revealUp(0.2)}
            className="group flex flex-col justify-between rounded-3xl border border-border bg-card p-6 shadow-xs transition-[border-color,box-shadow,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-border-strong hover:shadow-md md:col-span-2 sm:p-7"
          >
            <div>
              <div className="inline-flex size-10 items-center justify-center rounded-xl border border-border bg-muted/60 text-foreground transition-colors duration-200 group-hover:border-brand-border group-hover:bg-brand-soft group-hover:text-brand-text">
                <Rocket size={18} strokeWidth={1.8} aria-hidden="true" />
              </div>
              <h3 className="mt-5 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                Built for momentum
              </h3>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
                Skip boilerplate setup and move straight to exploring layouts,
                polishing copy, and launching something worth sharing.
              </p>
            </div>
            <MomentumVisual />
          </motion.article>
        </div>
      </div>
    </section>
  );
};

export default Features;
