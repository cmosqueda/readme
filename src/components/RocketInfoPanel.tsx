import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, X } from "lucide-react";
import { contactLinks } from "../data/contact";
import { personas, summaryTags } from "../data/identity";
import { profile, specCards } from "../data/profile";
import { workflowPrinciples } from "../data/workflowApproach";
import { stations, type StationId } from "../game/world";
import { getAllBlogPosts, getAllExperiences, getAllProjects } from "../lib/content";
import { artStill, categoryLabel, useArtGallery } from "../lib/art";

type Props = {
  stationId: StationId;
  onClose: () => void;
};

function GalleryPanel() {
  const state = useArtGallery();

  if (state.status === "loading") return <p className="rp-copy">Calibrating gallery lights...</p>;
  if (state.status === "error") return <p className="rp-copy">The gallery feed is offline right now. Try again in a moment.</p>;

  const { items, categories } = state.data;
  const preview = items.filter((item) => item.kind !== "pdf").slice(0, 6);

  return (
    <div className="rp-panel-stack">
      <p className="rp-lead">{items.length} creative works across {categories.length} collections: branding, layouts, illustration, and motion.</p>
      <div className="rp-chips">
        {categories.map((category) => <span key={category} className="rp-chip">{categoryLabel(category)}</span>)}
      </div>
      <div className="rp-art-grid">
        {preview.map((item) => (
          <img key={item.id} src={artStill(item, 240)} alt={item.title} loading="lazy" referrerPolicy="no-referrer" />
        ))}
      </div>
      <Link className="rp-link" to="/art-gallery">OPEN FULL ART GALLERY <ArrowRight size={11} style={{ display: "inline" }} /></Link>
    </div>
  );
}

function PanelBody({ stationId }: { stationId: StationId }) {
  if (stationId === "gallery") return <GalleryPanel />;

  if (stationId === "about") {
    const identity = personas.rocket;
    return (
      <div className="rp-panel-stack">
        <p className="rp-lead">{identity.tagline}</p>
        <p className="rp-eyebrow">{identity.eyebrow}</p>
        {identity.bioParagraphs.map((paragraph) => (
          <p key={paragraph.slice(0, 32)} className="rp-copy">{paragraph}</p>
        ))}
        <p className="rp-code">{identity.focusLine}</p>
        <div className="rp-chips">
          {summaryTags.map((tag) => <span key={tag.label} className="rp-chip">{tag.label}</span>)}
        </div>
        <div className="rp-grid">
          {specCards.map((card) => (
            <div key={card.label} className="rp-card rp-compact">
              <h4>{card.label}</h4>
              <p>{card.value}</p>
            </div>
          ))}
        </div>
        <p className="rp-footnote">{profile.titleLine1} {profile.titleAccent}</p>
      </div>
    );
  }

  if (stationId === "research") {
    return (
      <div className="rp-panel-stack">
        <p className="rp-lead">Three checkpoints between a messy question and a shipped system.</p>
        {workflowPrinciples.map((principle) => (
          <article key={principle.id} className="rp-card">
            <div className="rp-card-top">
              <span className="rp-index">{principle.id}</span>
              <span className="rp-tag">{principle.meta}</span>
            </div>
            <h4>{principle.title}</h4>
            <p className="rp-subtitle">{principle.subtitle}</p>
            <p className="rp-copy">{principle.description}</p>
            <p className="rp-code">// {principle.signal}</p>
            <div className="rp-chips">
              {principle.deliverables.map((item) => <span key={item} className="rp-chip">{item}</span>)}
            </div>
          </article>
        ))}
      </div>
    );
  }

  if (stationId === "projects") {
    return (
      <div className="rp-panel-stack">
        <p className="rp-lead">Mission archive — validated problems, mapped systems, clean landings.</p>
        {getAllProjects().map((project) => (
          <article key={project.slug} className="rp-card">
            <div className="rp-card-top">
              <span className="rp-tag">{project.category}</span>
              <span className="rp-status">{project.status}</span>
            </div>
            <h4>{project.title}</h4>
            <p className="rp-subtitle">{project.role}</p>
            <p className="rp-copy">{project.description}</p>
            {Array.isArray(project.details) && project.details.length > 0 && (
              <div className="rp-kv">
                {project.details.map((detail) => (
                  <div key={detail?.label || Math.random()}>
                    <span>{detail?.label}</span>
                    <strong>{detail?.value}</strong>
                  </div>
                ))}
              </div>
            )}
            <div className="rp-chips">
              {(project.tools || []).map((tool) => <span key={tool} className="rp-chip">{tool}</span>)}
            </div>
            <Link className="rp-link" to={`/projects/${project.slug}`}>OPEN MISSION FILE →</Link>
          </article>
        ))}
      </div>
    );
  }

  if (stationId === "experience") {
    return (
      <div className="rp-panel-stack">
        <p className="rp-lead">Flight log — where the research, design, and QA work happens.</p>
        {getAllExperiences().map((experience) => (
          <article key={experience.slug} className="rp-card">
            <div className="rp-card-top">
              <span className="rp-tag">{experience.period}</span>
              <span className="rp-subtitle">{experience.location}</span>
            </div>
            <h4>{experience.role}</h4>
            <p className="rp-subtitle">{experience.company}</p>
            <div className="rp-chips">
              {(experience.highlights || []).map((highlight) => (
                <span key={highlight} className="rp-chip">{highlight}</span>
              ))}
            </div>
          </article>
        ))}
      </div>
    );
  }

  if (stationId === "contact") {
    return (
      <div className="rp-panel-stack">
        <p className="rp-lead">Open orbital comms channels for systems design, research, and product QA.</p>
        {contactLinks.map((item) => {
          const isExternal = !item.link.startsWith("mailto:");
          return (
            <article key={item.id} className="rp-card">
              <div className="rp-card-top">
                <span className="rp-index">{item.id}</span>
                <span className="rp-tag">{item.label}</span>
              </div>
              <h4>{item.platform}</h4>
              <p className="rp-copy">{item.value}</p>
              <a
                className="rp-link"
                href={item.link}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noreferrer" : undefined}
              >
                OPEN {item.platform.toUpperCase()} CHANNEL →
              </a>
            </article>
          );
        })}
      </div>
    );
  }

  return (
    <div className="rp-panel-stack">
      <p className="rp-lead">Field notes — field guides for systems, testing, and building on a phone.</p>
      {getAllBlogPosts().map((post) => (
        <article key={post.slug} className="rp-card">
          <div className="rp-card-top">
            <span className="rp-tag">{post.category}</span>
            <span className="rp-subtitle">{post.date} · {post.readTime}</span>
          </div>
          <h4>{post.title}</h4>
          <p className="rp-copy">{post.summary}</p>
          <div className="rp-chips">
            {(post.tags || []).map((tag) => <span key={tag} className="rp-chip">{tag}</span>)}
          </div>
          <Link className="rp-link" to={`/blogs/${post.slug}`}>READ LOG ENTRY →</Link>
        </article>
      ))}
    </div>
  );
}

export default function RocketInfoPanel({ stationId, onClose }: Props) {
  const station = stations.find((item) => item.id === stationId);
  const panelStyle = {
    "--rp-station-accent": station?.color ?? "#fb923c",
  } as CSSProperties;

  return (
    <div className="rp-panel-backdrop" onPointerDown={onClose}>
      <section
        className="rp-panel"
        style={panelStyle}
        role="dialog"
        aria-modal="true"
        aria-label={station?.label ?? "Mission data"}
        onPointerDown={(event) => event.stopPropagation()}
      >
        <header className="rp-panel-head">
          <div>
            <span className="rp-panel-kicker">
              DECK 0{station?.deck ?? 2} / {stationId.toUpperCase()}
            </span>
            <h3>{station?.label}</h3>
            <p>{station?.hint}</p>
          </div>
          <button type="button" className="rp-close" onClick={onClose} aria-label="Close info panel">
            <X size={18} />
          </button>
        </header>
        <div className="rp-panel-body">
          <PanelBody stationId={stationId} />
        </div>
        <footer className="rp-panel-footer">ESC OR TAP OUTSIDE TO CLOSE</footer>
      </section>
    </div>
  );
}
