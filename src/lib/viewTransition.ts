import { flushSync } from "react-dom";

export function runViewTransition(update: () => void) {
  if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    update();
    return;
  }

  void document.startViewTransition(() => flushSync(update)).ready.catch(() => {});
}
