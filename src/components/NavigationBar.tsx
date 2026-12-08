import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { sections } from "../data/navigation";
import { usePersona } from "../context/persona";
import { useMediaQuery } from "../lib/useMediaQuery";
import BrandMark from "./BrandMark";
import IdentitySwitch from "./IdentitySwitch";
import ThemeToggle from "./ThemeToggle";

const navSections = sections.filter((section) => section.showInNav !== false);

export default function NavigationBar({ active }: { active: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const restoreMenuFocus = useRef(true);
  const drawerAnimations = useRef<Animation[]>([]);
  const closing = useRef(false);
  const [isOpen, setIsOpen] = useState(false);
  const desktop = useMediaQuery("(min-width: 72rem)");
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const { identity } = usePersona();
  const activeLabel = sections.find((section) => section.id === active)?.label ?? "profile";

  useEffect(() => {
    if (desktop) dialogRef.current?.close();
  }, [desktop]);

  const openMenu = () => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    drawerAnimations.current.forEach((animation) => animation.cancel());
    drawerAnimations.current = [];
    closing.current = false;
    restoreMenuFocus.current = true;
    dialog.showModal();
    setIsOpen(true);
    const panel = dialog.querySelector(".github-mobile-panel");
    if (!reducedMotion && panel && dialog.animate) {
      const timing = { duration: 180, easing: "cubic-bezier(0.22, 1, 0.36, 1)" };
      drawerAnimations.current = [
        dialog.animate({ opacity: [0, 1] }, timing),
        panel.animate({ transform: ["translateX(14px)", "none"] }, timing),
      ];
    }
  };

  const closeMenu = () => {
    const dialog = dialogRef.current;
    if (!dialog?.open || closing.current) return;
    const panel = dialog.querySelector(".github-mobile-panel");
    if (reducedMotion || !panel || !dialog.animate) {
      dialog.close();
      return;
    }
    closing.current = true;
    const opacity = Number(getComputedStyle(dialog).opacity);
    const transform = getComputedStyle(panel).transform;
    drawerAnimations.current.forEach((animation) => animation.cancel());
    const timing = { duration: 150, easing: "ease-in", fill: "forwards" } as const;
    const fade = dialog.animate({ opacity: [opacity, 0] }, timing);
    drawerAnimations.current = [fade, panel.animate({ transform: [transform, "translateX(14px)"] }, timing)];
    fade.onfinish = () => dialog.close();
  };

  return (
    <header className="github-topbar portfolio-topbar">
      <div className="github-topbar-inner portfolio-desktop-nav">
        <div className="github-wordmark">
          <Link to="/#profile" className="github-wordmark-brand" aria-label="Go to profile overview" preventScrollReset>
            <BrandMark size={20} />
          </Link>
          <IdentitySwitch className="github-wordmark-identity" showHint={false} />
        </div>

        <nav className="github-tabs" aria-label="Portfolio sections">
          {navSections.map(({ id, label }, index) => (
            <Link
              key={id}
              to={'/#' + id}
              preventScrollReset
              className={'github-tab relative flex shrink-0 items-center gap-1.5 px-3 py-4 text-sm capitalize ' + (active === id ? "github-tab-active" : "")}
              aria-current={active === id ? "location" : undefined}
            >
              <span className="orbital-tab-idx font-mono text-[11px]" aria-hidden="true">0{index + 1}</span>
              {label}
            </Link>
          ))}
        </nav>
        <ThemeToggle className="github-theme-toggle shrink-0" />
      </div>

      <div className="portfolio-compact-nav">
        <Link to="/#profile" className="github-mobile-brand" aria-label="Go to profile overview" preventScrollReset>
          <BrandMark size={16} /> <span>{identity.filePath}</span>
        </Link>
        <button
          ref={menuButtonRef}
          type="button"
          onClick={openMenu}
          className="github-mobile-menu flex h-11 w-11 items-center justify-center"
          aria-label="Open site navigation"
          aria-controls="portfolio-menu"
          aria-haspopup="dialog"
          aria-expanded={isOpen}
        >
          <Menu size={20} />
        </button>
      </div>

      <dialog
        ref={dialogRef}
        id="portfolio-menu"
        className="github-mobile-dialog"
        aria-label="Site navigation"
        onClose={(event) => {
          if (event.currentTarget.open) return;
          drawerAnimations.current.forEach((animation) => animation.cancel());
          drawerAnimations.current = [];
          closing.current = false;
          setIsOpen(false);
          if (restoreMenuFocus.current) menuButtonRef.current?.focus({ preventScroll: true });
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeMenu();
        }}
        onCancel={(event) => {
          event.preventDefault();
          closeMenu();
        }}
      >
        <div className="github-mobile-panel">
          <div className="github-mobile-panel-header">
            <div>
              <p className="section-kicker">Currently viewing</p>
              <p className="font-mono text-base font-bold capitalize">{activeLabel}</p>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle className="github-theme-toggle" />
              <button
                type="button"
                onClick={closeMenu}
                className="github-icon-button flex h-11 w-11 items-center justify-center"
                aria-label="Close site navigation"
                autoFocus
              >
                <X size={18} />
              </button>
            </div>
          </div>

          <nav className="github-mobile-nav" aria-label="Portfolio sections">
            {navSections.map(({ id, label }, index) => (
              <Link
                key={id}
                to={'/#' + id}
                preventScrollReset
                onClick={(event) => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                  restoreMenuFocus.current = false;
                  dialogRef.current?.close();
                }}
                className={'github-mobile-nav-item flex min-h-11 items-center justify-between px-3 py-2 ' + (active === id ? "github-mobile-nav-item-active" : "")}
                aria-current={active === id ? "location" : undefined}
              >
                <span className="text-[15px] font-semibold capitalize">{label}</span>
                <span className="font-mono text-[10px]" aria-hidden="true">0{index + 1}</span>
              </Link>
            ))}
          </nav>
        </div>
      </dialog>
    </header>
  );
}
