import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, BriefcaseBusiness, FolderGit2, Mail, Menu, Palette, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { personas } from "../data/identity";
import { useMediaQuery } from "../lib/useMediaQuery";
import BrandMark from "./BrandMark";
import ThemeToggle from "./ThemeToggle";

const links = [
  { id: "projects", label: "Work", Icon: FolderGit2 },
  { id: "blogs", label: "Writing", Icon: BookOpen },
  { id: "experience", label: "Experience", Icon: BriefcaseBusiness },
  { id: "gallery", label: "Art gallery", Icon: Palette },
  { id: "contact", label: "Contact", Icon: Mail },
];

export default function PortfolioNavigation() {
  const [active, setActive] = useState("profile");
  const [expanded, setExpanded] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const landscape = useMediaQuery("(min-width: 35rem) and (orientation: landscape)");
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const targets = [...links].reverse()
      .map(({ id }) => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null);
    let frame: number | undefined;

    const update = () => {
      frame = undefined;
      const marker = Math.min(180, window.innerHeight * .28);
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      const target = atEnd && window.scrollY > 0
        ? targets[0]
        : targets.find((section) => section.getBoundingClientRect().top <= marker);
      setActive(target?.id ?? "profile");
    };

    const schedule = () => { frame ??= requestAnimationFrame(update); };
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame !== undefined) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <header
      className="portfolio-rail"
      data-collapsed={collapsed}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !expanded || !menuButton.current?.getClientRects().length) return;
        setExpanded(false);
        menuButton.current.focus();
      }}
    >
      <div className="portfolio-rail-top">
        <Link to="/#profile" state={{ scroll: true }} className="portfolio-brand" aria-label="Portfolio home" aria-current={active === "profile" ? "location" : undefined} onClick={() => setExpanded(false)}>
          <BrandMark size={24} />
          <span>{personas.christine.filePath}</span>
        </Link>
        <div className="portfolio-rail-actions">
          <ThemeToggle className="editorial-theme" />
          <button
            type="button"
            className="portfolio-rail-toggle"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
            aria-controls="portfolio-section-links"
            onClick={() => setCollapsed((value) => !value)}
          >
            {collapsed ? <PanelLeftOpen size={19} aria-hidden="true" /> : <PanelLeftClose size={19} aria-hidden="true" />}
          </button>
          <button
            type="button"
            ref={menuButton}
            className="portfolio-menu-toggle"
            aria-label={expanded ? "Close navigation" : "Open navigation"}
            aria-controls="portfolio-section-links"
            aria-expanded={expanded}
            onClick={() => setExpanded((value) => !value)}
          >
            {expanded ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </div>

      <nav id="portfolio-section-links" className="portfolio-rail-nav" aria-label="Portfolio sections" data-expanded={expanded} inert={!landscape && !expanded}>
        <div className="portfolio-nav-links">
          {links.map(({ id, label, Icon }) => (
            <Link key={id} to={`/#${id}`} state={{ scroll: true }} aria-label={label} title={landscape && collapsed ? label : undefined} aria-current={id === active ? "location" : undefined} onClick={() => setExpanded(false)}>
              <Icon size={17} aria-hidden="true" />
              <span>{label}</span>
            </Link>
          ))}
        </div>
      </nav>

      <div className="portfolio-rail-profile">
        <img src={personas.christine.avatar} alt="Christine’s grinning goat avatar" width={40} height={40} />
        <p><span>Systems by day.</span>{" "}<span>Rockets after hours.</span></p>
      </div>
    </header>
  );
}
