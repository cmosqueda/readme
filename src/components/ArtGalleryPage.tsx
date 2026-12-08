import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useSearchParams } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowUp, ChevronLeft, ChevronRight, ExternalLink, FileText, X } from "lucide-react";
import {
  artEmbedUrl,
  artOriginalUrl,
  artSrc,
  artStill,
  categoryLabel,
  useArtGallery,
  type ArtItem,
} from "../lib/art";
import { fadeInUp, scrollBehavior } from "../lib/motion";
import { setPageSeo } from "../lib/seo";
import ThemeToggle from "./ThemeToggle";

const ALL = "all";

export default function ArtGalleryPage() {
  const reducedMotion = useReducedMotion();
  const state = useArtGallery();
  const [params, setParams] = useSearchParams();
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop((window.scrollY || document.documentElement.scrollTop) > 320);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
    setPageSeo({
      title: "Art Gallery | Christine Mosqueda",
      description:
        "Art gallery by Christine Mosqueda (Rocket Puncher): branding, layout edits, illustrations, and animations.",
      path: "/art-gallery",
    });
  }, []);

  const data = state.status === "ready" ? state.data : null;
  const requested = params.get("c") ?? ALL;
  const active = data && data.categories.includes(requested) ? requested : ALL;

  const visible = useMemo(
    () => (data ? data.items.filter((item) => active === ALL || item.category === active) : []),
    [data, active],
  );

  const counts = useMemo(() => {
    const map: Record<string, number> = {};
    data?.items.forEach((item) => {
      map[item.category] = (map[item.category] ?? 0) + 1;
    });
    return map;
  }, [data]);

  const select = (category: string) => {
    setOpenIndex(null);
    setParams(category === ALL ? {} : { c: category }, { replace: true });
  };

  return (
    <main className="app-shell github-detail relative min-h-screen w-full px-4 py-8 md:py-12">
      <motion.div variants={fadeInUp} initial={reducedMotion ? false : "hidden"} animate="visible" className="mx-auto w-full max-w-6xl">
        <div className="mb-6 flex items-center justify-between gap-4">
          <Link to="/#gallery" className="github-detail-back group inline-flex items-center gap-2">
            <ArrowLeft size={14} className="transition-transform group-hover:-translate-x-0.5" />
            Back to portfolio
          </Link>
          <ThemeToggle className="github-theme-toggle" />
        </div>

        <header className="mb-6">
          <h1 className="art-page-title">Art gallery</h1>
          <p className="art-page-sub">
            Branding, layout edits, illustrations, and animations{data ? ` · ${data.items.length} works` : ""}.
          </p>
        </header>

        {data && data.categories.length > 1 && (
          <div className="art-chips" role="group" aria-label="Filter by category">
            <button type="button" className="art-chip" aria-pressed={active === ALL} onClick={() => select(ALL)}>
              All <span>{data.items.length}</span>
            </button>
            {data.categories.map((category) => (
              <button
                key={category}
                type="button"
                className="art-chip"
                aria-pressed={active === category}
                onClick={() => select(category)}
              >
                {categoryLabel(category)} <span>{counts[category] ?? 0}</span>
              </button>
            ))}
          </div>
        )}

        {state.status === "loading" && <div className="art-note">Loading gallery…</div>}
        {state.status === "error" && (
          <div className="art-note">The gallery couldn't be loaded right now. Please try again in a moment.</div>
        )}
        {data && visible.length === 0 && <div className="art-note">Nothing here yet.</div>}

        <div className="art-masonry">
          {visible.map((item, index) => (
            <GridCard key={item.id} item={item} onOpen={() => setOpenIndex(index)} />
          ))}
        </div>
      </motion.div>

      {openIndex !== null && visible[openIndex] && (
        <Lightbox items={visible} index={openIndex} onIndex={setOpenIndex} onClose={() => setOpenIndex(null)} />
      )}

      {/* FLOATING BACK TO TOP BUTTON */}
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: scrollBehavior() })}
        aria-label="Back to top"
        tabIndex={showTop ? 0 : -1}
        className={`github-back-to-top fixed bottom-6 right-6 z-[70] flex items-center gap-2 px-3.5 py-2 font-mono text-xs font-medium transition-all duration-300 ${showTop ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"}`}
      >
        <ArrowUp size={14} />
        <span className="hidden sm:inline">Back to top</span>
      </button>
    </main>
  );
}

function GridCard({ item, onOpen }: { item: ArtItem; onOpen: () => void }) {
  const [hover, setHover] = useState(false);
  const src = item.kind === "gif" && hover ? artSrc(item, 900) : artStill(item, 900);

  return (
    <button
      type="button"
      className="art-card"
      onClick={onOpen}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
      aria-label={`Open ${item.title}`}
    >
      <img src={src} alt={item.title} loading="lazy" referrerPolicy="no-referrer" />
      {item.kind === "pdf" && <span className="art-kind"><FileText size={12} /> PDF</span>}
      {item.kind === "gif" && <span className="art-kind">GIF</span>}
      <span className="art-card-label">{item.title}</span>
    </button>
  );
}

function Lightbox({
  items,
  index,
  onIndex,
  onClose,
}: {
  items: ArtItem[];
  index: number;
  onIndex: (index: number) => void;
  onClose: () => void;
}) {
  const item = items[index];
  const closeRef = useRef<HTMLButtonElement>(null);
  const touchX = useRef<number | null>(null);

  const go = useCallback(
    (delta: number) => onIndex((index + delta + items.length) % items.length),
    [index, items.length, onIndex],
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      else if (event.key === "ArrowRight") go(1);
      else if (event.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, onClose]);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  return createPortal(
    <div
      className="art-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      onClick={onClose}
      onTouchStart={(event) => {
        touchX.current = event.touches[0].clientX;
      }}
      onTouchEnd={(event) => {
        if (touchX.current === null) return;
        const delta = event.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(delta) > 60) go(delta < 0 ? 1 : -1);
      }}
    >
      <button ref={closeRef} type="button" className="art-lb-btn art-lb-close" aria-label="Close" onClick={onClose}>
        <X size={20} />
      </button>
      {items.length > 1 && (
        <>
          <button
            type="button"
            className="art-lb-btn art-lb-prev"
            aria-label="Previous"
            onClick={(event) => {
              event.stopPropagation();
              go(-1);
            }}
          >
            <ChevronLeft size={22} />
          </button>
          <button
            type="button"
            className="art-lb-btn art-lb-next"
            aria-label="Next"
            onClick={(event) => {
              event.stopPropagation();
              go(1);
            }}
          >
            <ChevronRight size={22} />
          </button>
        </>
      )}

      <figure className="art-lb-figure" onClick={(event) => event.stopPropagation()}>
        {item.kind === "pdf" ? (
          <iframe key={item.id} src={artEmbedUrl(item)} title={item.title} className="art-lb-pdf" />
        ) : (
          <img key={item.id} src={artSrc(item, 2000)} alt={item.title} referrerPolicy="no-referrer" />
        )}
        <figcaption>
          <div className="min-w-0">
            <strong>{item.title}</strong>
            <span>
              {categoryLabel(item.category)} · {index + 1}/{items.length}
            </span>
            {item.description && <p>{item.description}</p>}
          </div>
          <a href={artOriginalUrl(item)} target="_blank" rel="noopener noreferrer">
            Open original <ExternalLink size={13} />
          </a>
        </figcaption>
      </figure>
    </div>,
    document.body,
  );
}
