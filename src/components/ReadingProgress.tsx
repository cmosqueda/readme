import { useEffect, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";
import { scrollBehavior } from "../lib/motion";

type Props = {
  contentKey: string;
  showAfter: { pixels: number } | { fraction: number };
  buttonLabel?: string;
};

export default function ReadingProgress({ contentKey, showAfter, buttonLabel = "Back to top" }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const pixels = "pixels" in showAfter ? showAfter.pixels : null;
  const fraction = "fraction" in showAfter ? showAfter.fraction : null;

  useEffect(() => {
    const track = trackRef.current;
    const fill = fillRef.current;
    if (!track || !fill) return;

    let frame: number | undefined;
    let scrollableHeight = 0;
    let needsMeasurement = true;
    let visible = false;
    let lastPercent = -1;

    const update = () => {
      frame = undefined;
      if (needsMeasurement) {
        scrollableHeight = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        needsMeasurement = false;
      }
      const scrollTop = window.scrollY;
      const progress = scrollableHeight ? Math.min(1, Math.max(0, scrollTop / scrollableHeight)) : 0;
      fill.style.transform = `scaleX(${progress})`;
      const percent = Math.round(progress * 100);
      if (percent !== lastPercent) {
        track.setAttribute("aria-valuenow", String(percent));
        lastPercent = percent;
      }

      const show = pixels === null ? progress > (fraction ?? 0) : scrollTop > pixels;
      if (show !== visible) {
        visible = show;
        setShowBackToTop(show);
      }
    };

    const schedule = () => { frame ??= requestAnimationFrame(update); };
    const onResize = () => {
      needsMeasurement = true;
      schedule();
    };

    window.scrollTo({ top: 0, behavior: "auto" });
    setShowBackToTop(false);
    update();
    const observer = new ResizeObserver(onResize);
    observer.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      if (frame !== undefined) cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", onResize);
    };
  }, [contentKey, fraction, pixels]);

  return (
    <>
      <div ref={trackRef} className="orbital-progress-track fixed top-0 left-0 right-0 z-[80] h-1"
        role="progressbar" aria-label="Reading progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}>
        <div ref={fillRef} className="orbital-progress-fill h-full w-full origin-left" style={{ transform: "scaleX(0)" }} />
      </div>
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: scrollBehavior() })}
        aria-label={buttonLabel}
        tabIndex={showBackToTop ? undefined : -1}
        className={`github-back-to-top fixed bottom-6 right-6 z-[70] flex items-center gap-2 px-3.5 py-2 font-mono text-xs font-medium transition-[opacity,translate] duration-300 ${showBackToTop ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"}`}
      >
        <ArrowUp size={14} />
        <span className="hidden sm:inline">Back to top</span>
      </button>
    </>
  );
}
