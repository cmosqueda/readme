import { useEffect, useId, useRef, useState } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type AnimationPlaybackControls, type PanInfo } from "framer-motion";
import { ArrowUpRight, Image, ImageOff, RotateCw } from "lucide-react";
import { createSearchParams, Link } from "react-router-dom";
import { artStill, categoryLabel, useArtGallery, type ArtItem } from "../lib/art";

export default function ArtGallerySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);
  const gallery = useArtGallery(near);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (typeof IntersectionObserver === "undefined") { setNear(true); return; }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setNear(true);
      observer.disconnect();
    }, { rootMargin: "240px" });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className="editorial-section gallery-showcase" id="gallery" tabIndex={-1} aria-labelledby="gallery-heading">
      <header className="gallery-showcase-header">
        <div>
          <h2 id="gallery-heading">Art gallery</h2>
          <p>Branding, editorial layouts, illustration, and motion.</p>
        </div>
        <Link className="gallery-showcase-all" to="/art-gallery">
          View all artwork <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </header>
      {gallery.status === "loading" ? (
        <div className="gallery-deck">
          <div className="gallery-deck-stage"><div className="gallery-preview-media" aria-hidden="true"><Image size={24} /></div></div>
          {near && <p className="sr-only" role="status">Loading artwork</p>}
        </div>
      ) : gallery.status === "ready" && gallery.data.items.length ? (
        <ArtworkDeck items={gallery.data.items} />
      ) : (
        <p className="gallery-showcase-note" role="status">
          {gallery.status === "error" ? "Artwork previews are temporarily unavailable." : "The gallery is empty for now."}
        </p>
      )}
    </section>
  );
}

function ArtworkDeck({ items }: { items: ArtItem[] }) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const stage = useRef<HTMLDivElement>(null);
  const instructionsId = useId();
  const item = items[index];
  const canBrowse = items.length > 1;

  function step(delta: number) {
    if (!canBrowse) return;
    if (stage.current?.contains(document.activeElement)) stage.current.focus({ preventScroll: true });
    setDirection(delta);
    setIndex((current) => (current + delta + items.length) % items.length);
  }

  return (
    <div className="gallery-deck">
      <div
        ref={stage}
        className="gallery-deck-stage"
        role="group"
        aria-label="Artwork cards"
        aria-describedby={canBrowse ? instructionsId : undefined}
        tabIndex={canBrowse ? 0 : undefined}
        onKeyDown={(event) => {
          if (!canBrowse || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            if (!event.repeat) step(event.key === "ArrowRight" ? 1 : -1);
          }
        }}
      >
        <ArtworkCard key={item.id} item={item} direction={direction} canBrowse={canBrowse} onBrowse={step} />
      </div>
      {canBrowse && <p id={instructionsId} className="sr-only">Use the left and right arrow keys to browse the artwork.</p>}
      <p className="gallery-deck-counter" aria-live="polite" aria-atomic="true">
        {index + 1} of {items.length}<span className="sr-only">, {item.title}</span>
      </p>
    </div>
  );
}

function ArtworkCard({ item, direction, canBrowse, onBrowse }: {
  item: ArtItem; direction: number; canBrowse: boolean;
  onBrowse: (delta: number) => void;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const reducedMotion = useReducedMotion();
  const dragged = useRef(false);
  const throwing = useRef(false);
  const playback = useRef<AnimationPlaybackControls>(null);
  const front = useRef<HTMLButtonElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const focusFlippedFace = useRef(false);
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-320, 0, 320], [-17, 0, 17]);
  const y = useTransform(x, [-320, 0, 320], [-24, 0, -24]);

  useEffect(() => () => playback.current?.stop(), []);
  useEffect(() => {
    if (!focusFlippedFace.current) return;
    focusFlippedFace.current = false;
    (flipped ? back : front).current?.focus({ preventScroll: true });
  }, [flipped]);

  function flip(keyboard: boolean) {
    if (throwing.current || (dragged.current && !keyboard)) return;
    focusFlippedFace.current = keyboard;
    setFlipped((value) => !value);
  }

  function settle(velocity = 0) {
    if (reducedMotion) x.set(0);
    else playback.current = animate(x, 0, {
      type: "spring", stiffness: 350, damping: 27,
      velocity: Math.max(-700, Math.min(700, velocity)),
    });
  }

  function release(event: MouseEvent | TouchEvent | PointerEvent, { offset, velocity }: PanInfo) {
    const width = front.current?.offsetWidth ?? 320;
    const threshold = Math.min(110, width * .24);
    const projected = offset.x + velocity.x * .16;
    const distance = Math.abs(offset.x);
    const passesThreshold = distance >= threshold ||
      (distance >= 18 && Math.sign(projected) === Math.sign(offset.x) && Math.abs(projected) >= threshold);

    if (event.type === "pointercancel" || event.type === "touchcancel" || !passesThreshold) {
      settle(velocity.x);
      return;
    }

    const side = Math.sign(offset.x);
    if (reducedMotion) {
      onBrowse(-side);
      return;
    }

    throwing.current = true;
    const target = side * Math.max(width + 65, Math.abs(x.get()) + 65);
    const speed = Math.max(width * 3, side * velocity.x);
    playback.current = animate(x, target, {
      duration: Math.max(.12, Math.min(.32, Math.abs(target - x.get()) / speed)),
      ease: [.2, .7, .55, 1],
      onComplete: () => onBrowse(-side),
    });
  }

  return (
    <motion.div
      className="gallery-deck-entry"
      initial={reducedMotion ? false : { opacity: .55, x: direction * 32 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ type: "spring", stiffness: 290, damping: 24 }}
    >
      <motion.div
        className="gallery-deck-card"
        data-draggable={canBrowse}
        style={{ x, y: reducedMotion ? 0 : y, rotate: reducedMotion ? 0 : rotate }}
        drag={canBrowse ? "x" : false}
        dragMomentum={false}
        onPointerDownCapture={(event) => {
          if (throwing.current) {
            event.stopPropagation();
            return;
          }
          playback.current?.stop();
          dragged.current = false;
        }}
        onPointerUpCapture={() => {
          if (!throwing.current && !dragged.current && x.get() !== 0) settle();
        }}
        onDragStart={() => { dragged.current = true; }}
        onDragEnd={release}
      >
        <div className="gallery-deck-flipper" data-flipped={flipped}>
          <button
            type="button"
            ref={front}
            className="gallery-card-face gallery-card-front"
            inert={flipped}
            aria-label={`Flip card for ${item.title}`}
            onClick={(event) => flip(event.detail === 0)}
          >
            <span className="gallery-preview-media">
              {imageFailed ? (
                <span className="gallery-preview-missing"><ImageOff size={22} aria-hidden="true" /> Preview unavailable</span>
              ) : (
                <img
                  src={artStill(item, 640)}
                  alt=""
                  draggable={false}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                />
              )}
            </span>
            <span className="gallery-card-caption">
              <span><span>{categoryLabel(item.category)}</span><strong>{item.title}</strong></span>
              <RotateCw size={17} aria-hidden="true" />
            </span>
          </button>
          <div className="gallery-card-face gallery-card-back" inert={!flipped}>
            <button
              type="button"
              ref={back}
              className="gallery-card-return"
              aria-label={`Show artwork preview for ${item.title}`}
              onClick={(event) => flip(event.detail === 0)}
            >
              <RotateCw size={17} aria-hidden="true" />
            </button>
            <span>{categoryLabel(item.category)}</span>
            <h3>{item.title}</h3>
            {item.description && <p>{item.description}</p>}
            <Link
              to={{ pathname: "/art-gallery", search: createSearchParams({ art: item.id }).toString() }}
              onClick={(event) => { if (throwing.current || (dragged.current && event.detail !== 0)) event.preventDefault(); }}
            >
              Open artwork <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
