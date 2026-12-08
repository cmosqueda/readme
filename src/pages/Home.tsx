// pages/Home.tsx
import { lazy, Suspense, useState, useEffect, useLayoutEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import MobileProfileCard from "../components/MobileProfileCard";
import NavigationBar from "../components/NavigationBar";
import ProfileSection from "../components/ProfileSection";
import ProjectsSection from "../components/ProjectsSection";
import ExperienceSection from "../components/ExperienceSection";
import ContactSection from "../components/ContactSection";
import BlogSection from "../components/BlogSection";
import ArtGallerySection from "../components/ArtGallerySection";
import { sections } from "../data/navigation";
import { usePersona } from "../context/persona";
import { setPageSeo } from "../lib/seo";
import { scrollBehavior } from "../lib/motion";

const RocketGame = lazy(() => import("../components/RocketGame"));
const scrollPositions = new Map<string, number>();

const sectionComponents: Record<string, React.ReactNode> = {
  profile: <ProfileSection />,
  projects: <ProjectsSection />,
  experience: <ExperienceSection />,
  blogs: <BlogSection />,
  gallery: <ArtGallerySection />,
  contact: <ContactSection />,
};

function scrollToSection(target: HTMLElement, behavior: ScrollBehavior) {
  const main = target.parentElement;
  if (main) main.dataset.aligningSection = "";
  target.scrollIntoView({ behavior });

  // Lazy sections above the anchor can resize while the browser is scrolling to it.
  let frame = 0;
  let settled = behavior === "instant";
  const controller = new AbortController();

  const correct = () => {
    frame = 0;
    const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
    const top = target.getBoundingClientRect().top + window.scrollY - margin;
    const max = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const clamped = Math.max(0, Math.min(top, max));
    if (Math.abs(window.scrollY - clamped) > 2) target.scrollIntoView({ behavior: "instant" });
  };
  const scheduleCorrection = () => {
    if (settled && !frame) frame = requestAnimationFrame(correct);
  };
  const observer = new ResizeObserver(scheduleCorrection);
  if (main) observer.observe(main);

  const onScrollEnd = () => {
    settled = true;
    scheduleCorrection();
  };
  const fallback = window.setTimeout(onScrollEnd, 750);
  const timeout = window.setTimeout(stop, 1800);
  function stop() {
    controller.abort();
    observer.disconnect();
    if (frame) cancelAnimationFrame(frame);
    if (main) delete main.dataset.aligningSection;
    window.clearTimeout(fallback);
    window.clearTimeout(timeout);
  }

  window.addEventListener("scrollend", onScrollEnd, { signal: controller.signal });
  for (const event of ["wheel", "pointerdown", "touchmove", "keydown"]) {
    window.addEventListener(event, stop, { passive: true, signal: controller.signal });
  }
  return stop;
}

export default function Home() {
  const [active, setActive] = useState(sections[0].id);
  const location = useLocation();
  const navigationType = useNavigationType();
  const { persona } = usePersona();

  useEffect(() => {
    setPageSeo({
      title:
        persona === "rocket"
          ? "Rocket Puncher | Flight Mode Portfolio Game"
          : "Christine Mosqueda | Product Systems Analyst Portfolio",
      description:
        "Christine Mosqueda, known as Tine Mosqueda and Rocket Puncher — Product Systems Analyst portfolio featuring user research, workflow design, system requirements, QA validation, and product delivery.",
      path: "/",
    });
  }, [persona]);

  useLayoutEffect(() => {
    const previous = history.scrollRestoration;
    history.scrollRestoration = "manual";
    return () => { history.scrollRestoration = previous; };
  }, []);

  useLayoutEffect(() => {
    history.scrollRestoration = "manual";
    if (persona === "rocket") {
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }

    const id = location.hash.slice(1);
    const target = sections.some((section) => section.id === id) ? document.getElementById(id) : null;
    if (target) {
      if (navigationType !== "POP") target.focus({ preventScroll: true });
      return scrollToSection(target, navigationType === "POP" ? "instant" : scrollBehavior());
    }

    const stored = scrollPositions.get(location.key);
    if (navigationType === "POP" && stored !== undefined) {
      window.scrollTo({ top: stored, behavior: "instant" });
    }
    const save = () => scrollPositions.set(location.key, window.scrollY);
    save();
    window.addEventListener("scroll", save, { passive: true });
    return () => window.removeEventListener("scroll", save);
  }, [location.hash, location.key, navigationType, persona]);

  useEffect(() => {
    if (persona === "rocket") return;
    let observer: IntersectionObserver;
    const observeSections = () => {
      observer?.disconnect();
      const height = document.documentElement.clientHeight;
      observer = new IntersectionObserver((entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible) setActive(visible.target.id);
      }, { rootMargin: `-${Math.round(height * 0.26)}px 0px -${Math.round(height * 0.64)}px 0px` });

      for (const section of sections) {
        const element = document.getElementById(section.id);
        if (element && section.showInNav !== false) observer.observe(element);
      }
    };
    observeSections();
    window.addEventListener("resize", observeSections);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", observeSections);
    };
  }, [persona]);

  if (persona === "rocket") {
    return (
      <div className="app-shell portfolio-flight overflow-hidden bg-[color:var(--orb-void)]">
        <Suspense fallback={<p className="p-6 font-mono text-sm github-muted" role="status">Loading flight mode…</p>}>
          <RocketGame />
        </Suspense>
      </div>
    );
  }

  return (
    <div className="app-shell portfolio-home">
      <Sidebar />

      <div className="min-w-0">
        <NavigationBar active={active} />

        <main className="portfolio-main">
          {sections.map(({ id }) => (
            <section key={id} id={id} tabIndex={-1} className="portfolio-section">
              {id === "profile" && <MobileProfileCard />}
              {sectionComponents[id]}
            </section>
          ))}
        </main>
      </div>
    </div>
  );
}
