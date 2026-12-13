import { gsap } from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";

gsap.registerPlugin(ScrollToPlugin);

export function animateSectionScroll(target: HTMLElement, delay: number) {
  const tween = gsap.to(window, {
    delay,
    duration: .62,
    ease: "power3.inOut",
    overwrite: "auto",
    scrollTo: {
      y: target,
      offsetY: parseFloat(getComputedStyle(target).scrollMarginTop) || 0,
      autoKill: true,
    },
  });

  return () => { tween.kill(); };
}
