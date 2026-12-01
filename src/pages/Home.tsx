// pages/Home.tsx
import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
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
import RocketGame from "../components/RocketGame";
import { setPageSeo } from "../lib/seo";

const sectionComponents: Record<string, React.ReactNode> = {
  profile: <ProfileSection />,
  projects: <ProjectsSection />,
  experience: <ExperienceSection />,
  blogs: <BlogSection />,
  gallery: <ArtGallerySection />,
  contact: <ContactSection />,
};

export default function Home() {
  const [active, setActive] = useState(sections[0].id);
  const scrollRootRef = useRef<HTMLElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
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

  useEffect(() => {
    const id = location.hash.slice(1);
    const scrollRoot = scrollRootRef.current;
    const section = document.getElementById(id);

    if (!scrollRoot || !section || !sections.some((item) => item.id === id)) return;

    const targetTop = section.getBoundingClientRect().top - scrollRoot.getBoundingClientRect().top + scrollRoot.scrollTop;
    scrollRoot.scrollTo({ top: targetTop, behavior: "smooth" });
  }, [location.hash]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive((current) => current === entry.target.id ? current : entry.target.id);
        });
      },
      {
        root: scrollRootRef.current,
        rootMargin: "-40% 0px -50% 0px",
        threshold: 0,
      },
    );

    sections.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  if (persona === "rocket") {
    return (
      <div className="app-shell h-dvh overflow-hidden bg-[color:var(--orb-void)]">
        <RocketGame />
      </div>
    );
  }

  return (
    <div className="app-shell flex h-screen">
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-hidden">
        <NavigationBar
          active={active}
          onNavigate={(id) => navigate({ pathname: "/", hash: `#${id}` })}
        />

        <main ref={scrollRootRef} className="flex-1 overflow-y-auto px-4 pb-0 pt-24 space-y-16 sm:px-6 md:py-10 scrollbar-hide">
          <MobileProfileCard />
          {sections.map(({ id }, index) => (
            <section key={id} id={id} className={index === 0 ? "mt-5" : undefined}>
              {sectionComponents[id]}
            </section>
          ))}
        </main>
      </div>
    </div>
  );
}
