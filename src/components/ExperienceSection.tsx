import { useState } from "react";
import { BriefcaseBusiness, ChevronDown, MapPin } from "lucide-react";
import { getAllExperiences } from "../lib/content";
import { experiences as fallbackExperiences } from "../data/experiences";
import { useMediaQuery } from "../lib/useMediaQuery";

export default function ExperienceSection() {
  const dynamicExperiences = getAllExperiences();
  const experiences = dynamicExperiences.length > 0 ? dynamicExperiences : fallbackExperiences;
  const compact = useMediaQuery("(max-width: 767px)");
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <section className="w-full">
      <div className="mx-auto w-full max-w-5xl">
        <h2 className="github-activity-title">Experience</h2>
        <div className="github-month-divider">
          <strong>Career activity</strong>
          <i />
          <span className="text-[11px] text-[color:var(--orb-muted)]">05 // TIMELINE</span>
        </div>
        <div className="github-activity-timeline">
          <div className="github-activity-event-icon">
            <BriefcaseBusiness size={19} />
          </div>
          <div className="github-experience-list">
            {experiences.map((experience, idx) => {
              const key =
                "slug" in experience && typeof experience.slug === "string"
                  ? experience.slug
                  : "id" in experience && typeof experience.id === "string"
                  ? experience.id
                  : `exp-${idx}`;
              const isCurrent = idx === 0 || experience.period.toLowerCase().includes("present");
              const detailsId = `experience-details-${key}`;
              const hasDetails = !!(experience.description || experience.location || experience.highlights?.length);
              const showDetails = !compact || expanded === key;
              return (
                <article
                  className={`github-experience-item ${isCurrent ? "github-experience-item--current" : ""}`}
                  key={key}
                >
                  {compact && hasDetails ? (
                    <h3>
                      <button
                        type="button"
                        className="github-experience-toggle"
                        aria-expanded={showDetails}
                        aria-controls={detailsId}
                        onClick={() => setExpanded(showDetails ? null : key)}
                      >
                        <span className="min-w-0">
                          <span className="block">{experience.role}</span>
                          <span className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-xs font-normal github-muted">
                            <span>{experience.company}</span>
                            <time>{experience.period}</time>
                          </span>
                        </span>
                        <ChevronDown size={16} aria-hidden="true" />
                      </button>
                    </h3>
                  ) : (
                    <>
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                        <h3>{experience.role}</h3>
                        <time>{experience.period}</time>
                      </div>
                      <p className="flex flex-wrap items-center gap-1.5 font-medium text-[var(--gh-text)]">
                        <span>{experience.company}</span>
                        {experience.location && (
                          <span className="inline-flex items-center gap-1 text-xs font-normal github-muted">
                            · <MapPin size={11} /> {experience.location}
                          </span>
                        )}
                      </p>
                    </>
                  )}
                  {hasDetails && (
                    <div id={detailsId} hidden={!showDetails} className="github-experience-details">
                      {compact && experience.location && (
                        <p className="flex items-center gap-1.5"><MapPin size={12} /> {experience.location}</p>
                      )}
                      {experience.description && <p className="leading-relaxed github-muted">{experience.description}</p>}
                      {!!experience.highlights?.length && (
                        <div className="mt-2 flex flex-wrap gap-1.5 md:mt-3">
                          {experience.highlights.map((tag, i) => (
                            <span key={i} className="github-badge px-2 py-0.5 text-[11px]">{tag}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
