import { useEffect, useLayoutEffect } from "react";
import { Link, useLocation, useNavigationType } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { gsap } from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import ProjectsSection from "../components/ProjectsSection";
import BlogSection from "../components/BlogSection";
import ExperienceSection from "../components/ExperienceSection";
import ArtGallerySection from "../components/ArtGallerySection";
import ContactSection from "../components/ContactSection";
import PixelSpace from "../components/PixelSpace";
import StatusBadge from "../components/StatusBadge";
import PortfolioNavigation from "../components/PortfolioNavigation";
import { personas } from "../data/identity";
import { setPageSeo } from "../lib/seo";

gsap.registerPlugin(ScrollToPlugin);

export default function Home() {
  const { hash, key, state } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    setPageSeo({
      title: "Christine Mosqueda | System Analyst",
      description: "Selected projects and writing by Christine Mosqueda, a System Analyst working across user research, workflow design, requirements, and QA.",
      path: "/",
    });
  }, []);

  useLayoutEffect(() => {
    const target = document.getElementById(hash.slice(1));
    if (target) {
      if (navigationType !== "POP" && state?.scroll && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        target.focus({ preventScroll: true });
        const menu = document.querySelector(".portfolio-rail-nav");
        const closing = menu instanceof HTMLElement && menu.inert && menu.offsetHeight > 0;
        const tween = gsap.to(window, {
          delay: closing ? .32 : 0,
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
      target.scrollIntoView({ behavior: "instant" });
      if (navigationType !== "POP") target.focus({ preventScroll: true });
    } else if (navigationType !== "POP") {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [hash, key, navigationType, state]);

  return (
    <div className="editorial editorial-home">
      <a className="editorial-skip" href="#profile">Skip to content</a>
      <PortfolioNavigation />

      <div className="portfolio-content">
        <main>
          <section className="editorial-intro" id="profile" tabIndex={-1}>
            <div className="editorial-intro-space"><PixelSpace scene="intro" /></div>
            <div className="editorial-container">
              <StatusBadge />
              <h1>Christine Mosqueda</h1>
              <p className="editorial-role">System Analyst</p>
              <p className="editorial-intro-copy">I map how people actually work, turn what I learn into product requirements, and test what gets built.</p>
              <Link to="/rocket-puncher" className="portfolio-rocket-link">
                <img src={personas.rocket.avatar} alt="" width={28} height={28} />
                <span>Play Rocket Puncher</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </section>
          <div className="editorial-container">
            <ProjectsSection />
            <BlogSection />
            <ExperienceSection />
            <ArtGallerySection />
          </div>
        </main>

        <ContactSection />
      </div>
    </div>
  );
}
