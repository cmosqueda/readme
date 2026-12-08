import { Link, useLoaderData, useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import { ArrowLeft, BookOpen, ChevronLeft, ChevronRight, ShieldCheck } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useMemo } from "react";
import type { ReactNode } from "react";
import { getProjectBySlug, getProjectPosition } from "../lib/content";
import { fadeInUp } from "../lib/motion";
import { setPageSeo } from "../lib/seo";
import { usePersona } from "../context/persona";
import IdentitySwitch from "./IdentitySwitch";
import { MarkdownPre } from "./MermaidDiagram";
import ThemeToggle from "./ThemeToggle";
import ReadingProgress from "./ReadingProgress";

export default function ProjectPage() {
  const reducedMotion = useReducedMotion();
  const { slug } = useParams<{ slug: string }>();
  const { identity } = usePersona();
  const body = useLoaderData<string | null>();
  const project = getProjectBySlug(slug);
  const { previousSlug, nextSlug } = useMemo(() => getProjectPosition(slug), [slug]);

  useEffect(() => {
    if (project) setPageSeo({ title: `${project.title} Case Study | Christine Mosqueda`, description: project.description, path: `/projects/${project.slug}`, type: "article" });
  }, [project]);

  if (!project) return <main className="app-shell flex min-h-screen items-center justify-center p-8"><Link to="/" className="github-link">Return to portfolio</Link></main>;

  const isLive = project.status.toLowerCase() === "live";

  return (
    <main className="app-shell github-detail relative min-h-screen px-4 py-8 md:py-12">
      <motion.div key={slug} variants={fadeInUp} initial={reducedMotion ? false : "hidden"} animate="visible" className="mx-auto w-full max-w-6xl">
        <div className="mb-6 flex items-center justify-between gap-4">
          <Link to="/#projects" className="github-detail-back group inline-flex items-center gap-2">
            <ArrowLeft size={15} className="transition-transform group-hover:-translate-x-0.5" /> Back to projects
          </Link>
          <ThemeToggle className="github-theme-toggle" />
        </div>
        <div className="github-repository-header">
          <div className="github-file-bar">
            <BookOpen size={16} />
            <span>{identity.filePath.split(" / ")[0]} / {project.slug}</span>
            <span className={`orbital-status-pill ${isLive ? "orbital-status-pill--live" : "orbital-status-pill--stable"}`}>
              {isLive && <span className="orbital-live-dot" aria-hidden="true" />}
              {project.status}
            </span>
          </div>
          <h1 className="github-detail-title mt-5">{project.title}</h1>
          <p className="github-detail-description">{project.description}</p>
          <p className="github-muted mt-3 font-mono text-xs">Case study by <IdentitySwitch showHint={false} /> · {project.role}</p>
          <div className="mt-5 flex flex-wrap gap-2">{(project.tools || []).map((tool) => <span className="github-topic" key={tool}>{tool}</span>)}</div>
        </div>
        {project.coverImage && <img src={project.coverImage} alt="" className="mt-6 aspect-[2/1] w-full rounded-xl border border-[color:var(--gh-border)] object-cover" />}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_270px]">
          <article className="github-markdown github-file-content">
            <div className="github-file-bar"><span>▤</span><span>CASE_STUDY.md</span></div>
            <div className="p-5 md:p-8"><ReactMarkdown components={markdownComponents}>{body}</ReactMarkdown></div>
          </article>
          <aside className="space-y-4">
            <div className="github-detail-aside">
              <h2>About this project</h2>
              <p className="github-muted mt-3 text-sm leading-relaxed">{project.role}</p>
              <div className="mt-4 flex items-center gap-2 font-mono text-xs github-link"><ShieldCheck size={15} /> Product role</div>
            </div>
            {!!project.workflow.length && (
              <div className="github-detail-aside">
                <h2>Workflow</h2>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {project.workflow.map((step) => <li className="github-topic" key={step}>{step}</li>)}
                </ul>
              </div>
            )}
            <div className="github-detail-aside">
              <h2>Project details</h2>
              <dl className="mt-4 space-y-4">
                {(project.details || []).map((detail) => (
                  <div key={detail?.label || Math.random()}>
                    <dt>{detail?.label}</dt>
                    <dd>{detail?.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </aside>
        </div>
        <ProjectPagination previousSlug={previousSlug} nextSlug={nextSlug} />
      </motion.div>
      <ReadingProgress contentKey={project.slug} showAfter={{ pixels: 240 }} />
    </main>
  );
}

const markdownComponents = {
  h1: ({ children }: { children?: ReactNode }) => <h1>{children}</h1>,
  h2: ({ children }: { children?: ReactNode }) => <h2>{children}</h2>,
  h3: ({ children }: { children?: ReactNode }) => <h3>{children}</h3>,
  p: ({ children }: { children?: ReactNode }) => <p>{children}</p>,
  ul: ({ children }: { children?: ReactNode }) => <ul>{children}</ul>,
  ol: ({ children }: { children?: ReactNode }) => <ol>{children}</ol>,
  li: ({ children }: { children?: ReactNode }) => <li>{children}</li>,
  blockquote: ({ children }: { children?: ReactNode }) => <blockquote>{children}</blockquote>,
  strong: ({ children }: { children?: ReactNode }) => <strong>{children}</strong>,
  pre: MarkdownPre,
};

function ProjectPagination({ previousSlug, nextSlug }: { previousSlug: string | null; nextSlug: string | null }) {
  if (!previousSlug && !nextSlug) return null;

  return (
    <nav aria-label="Project navigation" className="mt-8 grid grid-cols-1 gap-4 border-t border-[color:var(--gh-border)] pb-24 pt-8 md:grid-cols-2">
      {previousSlug ? <ProjectPaginationCard direction="previous" slug={previousSlug} /> : <div className="hidden md:block" aria-hidden="true" />}
      {nextSlug ? <ProjectPaginationCard direction="next" slug={nextSlug} /> : <div className="hidden md:block" aria-hidden="true" />}
    </nav>
  );
}

function ProjectPaginationCard({ direction, slug }: { direction: "previous" | "next"; slug: string }) {
  const project = getProjectBySlug(slug);
  const isPrevious = direction === "previous";

  return (
    <Link to={`/projects/${slug}`} className={`github-pagination-card group p-5 ${isPrevious ? "text-left" : "text-left md:text-right"}`}>
      <div className={`flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] github-muted ${isPrevious ? "justify-start" : "justify-start md:justify-end"}`}>
        {isPrevious && <ChevronLeft size={13} className="transition-transform group-hover:-translate-x-0.5" />}
        <span>{isPrevious ? "Previous project" : "Next project"}</span>
        {!isPrevious && <ChevronRight size={13} className="transition-transform group-hover:translate-x-0.5" />}
      </div>
      <h2 className="github-pagination-title mt-3 font-sans text-base font-bold">{project?.title || formatSlugTitle(slug)}</h2>
      <p className="github-muted mt-2 text-xs leading-relaxed line-clamp-2">{project?.description || "Open the next featured project."}</p>
    </Link>
  );
}

function formatSlugTitle(slug: string) {
  return slug.split("-").filter(Boolean).map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
}
