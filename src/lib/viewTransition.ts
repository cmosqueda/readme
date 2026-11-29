type ViewTransition = {
  ready: Promise<void>;
  finished: Promise<void>;
  updateCallbackDone: Promise<void>;
  skipTransition: () => void;
};

type ViewTransitionDocument = Document & {
  startViewTransition?: (updateCallback: () => void) => ViewTransition;
};

const M3_EMPHASIZED_DECELERATE = "cubic-bezier(0.05, 0.7, 0.1, 1)";
const M3_DURATION_REVEAL = 600;

export function runViewTransition(
  update: () => void,
  anchor: HTMLElement | null | undefined,
  enabled: boolean,
) {
  const viewTransitionDocument = document as ViewTransitionDocument;

  if (!enabled || !viewTransitionDocument.startViewTransition || !anchor) {
    update();
    return;
  }

  const { left, top, width, height } = anchor.getBoundingClientRect();
  const x = left + width / 2;
  const y = top + height / 2;
  const endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y),
  );

  const transition = viewTransitionDocument.startViewTransition(update);

  transition.ready
    .then(() => {
      document.documentElement.animate(
        {
          clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endRadius}px at ${x}px ${y}px)`],
        },
        {
          duration: M3_DURATION_REVEAL,
          easing: M3_EMPHASIZED_DECELERATE,
          pseudoElement: "::view-transition-new(root)",
        },
      );
    })
    .catch(() => {});
}
