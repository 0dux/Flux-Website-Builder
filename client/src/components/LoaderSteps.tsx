import { EASE_OUT } from "@/lib/motion";
import { CheckCircle2, Layers, LayoutGrid, ScanLine, Sparkles } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";

const STEPS = [
  { icon: ScanLine, label: "Analyzing your request…" },
  { icon: LayoutGrid, label: "Generating layout structure…" },
  { icon: Layers, label: "Assembling UI components…" },
  { icon: CheckCircle2, label: "Finalizing your website…" },
];

const STEP_DURATION = 45000;

const LoaderSteps = () => {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((s) => (s + 1) % STEPS.length);
    }, STEP_DURATION);
    return () => clearInterval(interval);
  }, []);

  const ActiveIcon = STEPS[current].icon;

  return (
    <div
      role="status"
      aria-live="polite"
      className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-background px-6 text-center text-foreground"
    >
      {/* Subtle sunlit halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-72 w-72 rounded-full opacity-55 blur-3xl"
        style={{
          background:
            "radial-gradient(circle at center, color-mix(in oklab, var(--color-accent) 28%, transparent) 0%, transparent 72%)",
        }}
      />

      {/* Refined orbital ring */}
      <div className="relative z-10 flex size-24 items-center justify-center">
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full border border-border"
        />
        <motion.span
          aria-hidden="true"
          animate={{ rotate: 360 }}
          transition={{ duration: 4.5, ease: "linear", repeat: Infinity }}
          className="absolute inset-0 rounded-full border-2 border-transparent border-t-accent border-r-accent/40"
        />
        <div className="flex size-16 items-center justify-center rounded-2xl border border-border bg-card shadow-sm">
          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ opacity: 0, scale: 0.88 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.88 }}
              transition={{ duration: 0.22, ease: EASE_OUT }}
            >
              <ActiveIcon
                size={24}
                strokeWidth={1.75}
                className="text-foreground"
                aria-hidden="true"
              />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Step copy */}
      <div className="relative z-10 mt-7 h-7">
        <AnimatePresence mode="wait">
          <motion.p
            key={current}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: EASE_OUT }}
            className="text-base font-medium tracking-tight text-foreground sm:text-lg"
          >
            {STEPS[current].label}
          </motion.p>
        </AnimatePresence>
      </div>

      <p className="relative z-10 mt-1.5 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
        <Sparkles size={12} className="text-brand-text" aria-hidden="true" />
        <span>This usually takes around 2–3 minutes.</span>
      </p>

      {/* Progress pills */}
      <div
        aria-hidden="true"
        className="relative z-10 mt-6 flex items-center gap-2"
      >
        {STEPS.map((_, index) => (
          <span
            key={index}
            className={`h-1.5 w-6 origin-center rounded-full transition-[background-color,transform,opacity] duration-300 ${
              index === current
                ? "scale-x-100 bg-foreground opacity-100"
                : index < current
                  ? "scale-x-50 bg-accent opacity-90"
                  : "scale-x-40 bg-border-strong/70 opacity-60"
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default LoaderSteps;
