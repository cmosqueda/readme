import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, FileText, Palette, Pause, Play } from "lucide-react";
import { Link } from "react-router-dom";
import { artSrc, artStill, categoryLabel, shuffleIndexes, useArtGallery, type ArtItem } from "../lib/art";
import { fadeInUp } from "../lib/motion";

const INTERVAL_MS = 5000;
const UPCOMING = 4;

type Queue = { order: number[]; pos: number };

export default function ArtGallerySection() {
  const state = useArtGallery();
  const items = useMemo<ArtItem[]>(() => (state.status === "ready" ? state.data.items : []), [state]);
  const reduceMotion = useReducedMotion();

  const [queue, setQueue] = useState<Queue>({ order: [], pos: 0 });
  const [hovering, setHovering] = useState(false);
  const [userPaused, setUserPaused] = useState(false);

  useEffect(() => {
    if (items.length) setQueue({ order: shuffleIndexes(items.length), pos: 0 });
  }, [items]);

  const step = useCallback((delta: 1 | -1) => {
    setQueue((current) => {
      const length = current.order.length;
      if (length < 2) return current;
      const next = current.pos + delta;
      if (next >= length) return { order: shuffleIndexes(length, current.order[length - 1]), pos: 0 };
      if (next < 0) return { ...current, pos: length - 1 };
      return { ...current, pos: next };
    });
  }, []);

  const autoplay = !hovering && !userPaused && !reduceMotion && queue.order.length > 1;

  useEffect(() => {
    if (!autoplay) return;
    const timer = window.setTimeout(() => step(1), INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [autoplay, queue, step]);

  const current = items[queue.order[queue.pos]];
  const upcoming = queue.order.slice(queue.pos + 1, queue.pos + 1 + UPCOMING).map((index) => ({ index, item: items[index] }));
  const nextItem = items[queue.order[(queue.pos + 1) % Math.max(queue.order.length, 1)]];

  useEffect(() => {
    if (!nextItem) return;
    const image = new Image();
    image.src = artSrc(nextItem, 1400);
  }, [nextItem]);

  return (
    <section className="w-full px-4 py-12">
      <div className="mx-auto w-full max-w-5xl">
        <div className="github-section-heading">
          <div className="github-section-icon"><Palette size={18} /></div>
          <div>
            <h2>Art gallery</h2>
            <p>Branding, layouts, illustrations, and motion pieces from outside the codebase.</p>
          </div>
          <span className="orbital-section-tag">04 // ART_GALLERY</span>
        </div>

        {state.status === "loading" && <div className="art-stage art-skeleton" aria-busy="true" aria-label="Loading gallery" />}

        {state.status === "error" && (
          <div className="art-note">The gallery couldn't be loaded right now. Please try again in a moment.</div>
        )}

        {state.status === "ready" && items.length === 0 && <div className="art-note">New works are on the way.</div>}

        {current && (
          <motion.div
            className="art-showcase"
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
          >
            <div
              className="art-stage"
              onMouseEnter={() => setHovering(true)}
              onMouseLeave={() => setHovering(false)}
              onFocus={() => setHovering(true)}
              onBlur={() => setHovering(false)}
            >
              <AnimatePresence initial={false}>
                <motion.img
                  key={current.id}
                  src={artSrc(current, 1400)}
                  alt={current.title}
                  className="art-stage-img"
                  initial={{ opacity: 0, scale: 1.02 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduceMotion ? 0 : 0.7, ease: "easeOut" }}
                  referrerPolicy="no-referrer"
                  draggable={false}
                />
              </AnimatePresence>

              {current.kind === "pdf" && <span className="art-kind"><FileText size={12} /> PDF</span>}
              {current.kind === "gif" && <span className="art-kind">GIF</span>}

              <div className="art-caption">
                <div className="min-w-0">
                  <span className="github-badge">{categoryLabel(current.category)}</span>
                  <p className="art-caption-title">{current.title}</p>
                </div>
                <div className="art-controls">
                  <span className="art-counter">{String(queue.pos + 1).padStart(2, "0")}/{String(items.length).padStart(2, "0")}</span>
                  <button type="button" aria-label="Previous artwork" onClick={() => step(-1)}><ChevronLeft size={16} /></button>
                  {!reduceMotion && (
                    <button
                      type="button"
                      aria-label={userPaused ? "Resume slideshow" : "Pause slideshow"}
                      onClick={() => setUserPaused((paused) => !paused)}
                    >
                      {userPaused ? <Play size={14} /> : <Pause size={14} />}
                    </button>
                  )}
                  <button type="button" aria-label="Next artwork" onClick={() => step(1)}><ChevronRight size={16} /></button>
                </div>
              </div>

              {autoplay && <span key={`${queue.pos}-${current.id}`} className="art-progress" style={{ animationDuration: `${INTERVAL_MS}ms` }} />}
            </div>

            <div className="art-side">
              <p className="art-side-label">Up next</p>
              <div className="art-upnext">
                {upcoming.map(({ index, item }) => (
                  <button
                    key={item.id}
                    type="button"
                    className="art-thumb"
                    aria-label={`Show ${item.title}`}
                    onClick={() => setQueue((currentQueue) => ({ ...currentQueue, pos: currentQueue.order.indexOf(index) }))}
                  >
                    <img src={artStill(item, 240)} alt="" loading="lazy" referrerPolicy="no-referrer" />
                  </button>
                ))}
              </div>
              <Link to="/art-gallery" className="art-more">
                View more <ArrowRight size={15} />
              </Link>
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}
