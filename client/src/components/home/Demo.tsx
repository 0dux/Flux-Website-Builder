import { revealUp } from "@/lib/motion";
import { Play } from "lucide-react";
import { motion } from "motion/react";

const Demo = () => {
  return (
    <section
      id="demo"
      className="scroll-mt-24 px-4 pb-24 pt-12 sm:px-6 md:pb-32 md:pt-16"
    >
      <div className="mx-auto max-w-5xl">
        <motion.div
          {...revealUp(0.02)}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-text">
            Walkthrough
          </p>
          <h2 className="mt-3 text-balance text-3xl font-bold tracking-[-0.03em] text-foreground sm:text-5xl">
            See Flux in action.
          </h2>
          <p className="mt-4 text-balance text-base leading-relaxed text-muted-foreground">
            Watch a full prompt turn into a live, editable website in minutes.
          </p>
        </motion.div>

        <motion.div
          {...revealUp(0.08)}
          className="mt-12 overflow-hidden rounded-2xl border border-border bg-card shadow-xl sm:rounded-3xl"
        >
          {/* Minimal window bar */}
          <div className="flex items-center justify-between gap-3 border-b border-border bg-muted/50 px-4 py-3 sm:px-5">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="size-2.5 rounded-full bg-border-strong/80" />
              <span className="size-2.5 rounded-full bg-border-strong/80" />
              <span className="size-2.5 rounded-full bg-border-strong/80" />
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-border/80 bg-card px-3 py-1 text-[11px] font-medium text-muted-foreground shadow-2xs">
              <Play size={11} aria-hidden="true" className="text-brand-text" />
              <span>Flux demo walkthrough</span>
            </div>
            <div className="w-10" aria-hidden="true" />
          </div>

          {/* Embedded video */}
          <div className="relative aspect-video w-full overflow-hidden rounded-b-2xl bg-muted sm:rounded-b-3xl">
            <iframe
              className="absolute inset-0 h-full w-full border-0"
              src="https://www.youtube.com/embed/HOjH3C0DaaQ?si=nKbxM7P9YE9Us2n4"
              title="Flux Demo Video"
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Demo;
