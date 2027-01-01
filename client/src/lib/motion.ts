import type { Transition, ViewportOptions } from "motion/react";

/** Shared deceleration curve for entrances, hovers, and press feedback. */
export const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/** Shared move curve for sliding drawers, panels, and positional transitions. */
export const EASE_MOVE = [0.25, 1, 0.5, 1] as const;

/** Crisp Apple-style spring for segmented tabs, active pills, and layoutId indicators. */
export const SPRING_SNAPPY: Transition = {
  type: "spring",
  stiffness: 500,
  damping: 38,
  mass: 0.9,
};

/** Slightly softer playful spring for hover lifts, primary CTAs, and logo interactions. */
export const SPRING_PLAYFUL: Transition = {
  type: "spring",
  stiffness: 380,
  damping: 26,
};

export const VIEWPORT_ONCE: ViewportOptions = {
  once: true,
  amount: "some",
};

export const fadeUp = (delay = 0, distance = 14) => ({
  initial: { opacity: 0, y: distance },
  animate: { opacity: 1, y: 0 },
  transition: {
    duration: 0.42,
    ease: EASE_OUT,
    delay,
  },
});

export const revealUp = (delay = 0, distance = 12) => ({
  initial: { opacity: 0, y: distance },
  whileInView: { opacity: 1, y: 0 },
  viewport: VIEWPORT_ONCE,
  transition: {
    duration: 0.36,
    ease: EASE_OUT,
    delay: Math.min(delay, 0.12),
  },
});
