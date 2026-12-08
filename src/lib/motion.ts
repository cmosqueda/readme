// motion.ts
// Shared framer-motion variants — kept subtle to match the existing minimal aesthetic.
import type { Variants, Transition } from "framer-motion";

const softTransition: Transition = { duration: 0.32, ease: [0.22, 1, 0.36, 1] };

export function scrollBehavior(): ScrollBehavior {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
}

export const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: softTransition },
};

export const fadeScale: Variants = {
  hidden: { opacity: 0, scale: 0.98 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.25, ease: "easeOut" } },
  exit: { opacity: 0, scale: 0.98, transition: { duration: 0.2, ease: "easeIn" } },
};
