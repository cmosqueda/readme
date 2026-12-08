import { BookMarked, ChevronRight, ExternalLink, Star } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { getAllProjects, type ProjectData } from "../lib/content";
import { fadeInUp } from "../lib/motion";

const projects = getAllProjects();

export default function ProjectsSection() {
  const reducedMotion = useReducedMotion();
  return (
    <section className="relative flex w-full justify-center">
      <div className="w-full max-w-5xl">
        <div className="github-section-heading">
          <div className="github-section-icon"><BookMarked size={18} /></div>
          <div>
            <h2>Projects</h2>
            <p>Pinboard of systems I researched, mapped, validated, and built.</p>
          </div>
          <span className="orbital-section-tag">02 // PINNED_SYSTEMS</span>
        </div>
        <div className="grid grid-cols-1 gap-2 md:gap-4 min-[72rem]:grid-cols-2">
          {projects.map((project) => <ProjectCard key={project.slug} project={project} reducedMotion={!!reducedMotion} />)}
        </div>
      </div>
    </section>
  );
}

function ProjectCard({ project, reducedMotion }: { project: ProjectData; reducedMotion: boolean }) {
  const isLive = project.status.toLowerCase() === "live";

  return (
    <motion.div variants={fadeInUp} initial={reducedMotion ? false : "hidden"} whileInView="visible" viewport={{ once: true }}>
      <Link to={`/projects/${project.slug}`} className="github-repo-card group relative block h-full p-3.5 text-left outline-none md:p-5">
        <div className="flex h-full flex-col">
          <div className="min-w-0 flex-1 space-y-1.5 md:space-y-4">
            {project.coverImage && (
              <img
                src={project.coverImage}
                alt=""
                loading="lazy"
                className="hidden aspect-[2/1] w-full rounded-lg border border-[color:var(--gh-border)] object-cover md:block"
              />
            )}
            <div className="flex items-start justify-between gap-2 md:flex-wrap">
              <span className="github-repo-name min-w-0"><span className="hidden md:inline" aria-hidden="true">⌘ </span>{project.title}</span>
              <ChevronRight size={16} className="mt-0.5 shrink-0 github-muted md:hidden" aria-hidden="true" />
              <span className="hidden md:inline-flex">
                <span className={`orbital-status-pill ${isLive ? "orbital-status-pill--live" : "orbital-status-pill--stable"}`}>
                  {isLive && <span className="orbital-live-dot" aria-hidden="true" />}
                  {project.status}
                </span>
              </span>
            </div>
            <p className="font-mono text-[11px] github-muted md:hidden">{project.category}{project.status && ` · ${project.status}`}</p>
            <p className="line-clamp-2 text-[13px] leading-snug github-muted md:line-clamp-none md:text-sm md:leading-relaxed">{project.description}</p>
            <div className="hidden flex-wrap gap-2 md:flex">
              {(project.workflow || []).slice(0, 3).map((step) => <span key={step} className="github-topic">{step}</span>)}
            </div>
            {Array.isArray(project.details) && project.details.length > 0 && (
              <div className="hidden md:block">
                <div className="orbital-metric-grid">
                  {project.details.slice(0, 2).map((detail) => (
                    <div key={detail.label} className="orbital-metric-cell">
                      <span className="orbital-metric-label">{detail.label}</span>
                      <span className="orbital-metric-value">{detail.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div className="mt-5 hidden flex-wrap items-center gap-x-4 gap-y-2 border-t border-[color:var(--gh-border)] pt-3.5 text-xs github-muted md:flex">
            <span className="flex items-center gap-1.5"><span className="github-language-dot" /> {project.category}</span>
            <span className="flex items-center gap-1"><Star size={13} /> case study</span>
            <span className="ml-auto flex items-center gap-1 font-mono font-semibold github-link">Open <ExternalLink size={13} /></span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
