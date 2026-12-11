import { ChevronDown } from "lucide-react";
import { useId, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { getAllExperiences, type ExperienceData } from "../lib/content";
import { experiences as fallbackExperiences } from "../data/experiences";

export default function ExperienceSection() {
  const published = getAllExperiences();
  const experiences = published.length ? published : fallbackExperiences;

  return (
    <section className="editorial-section" id="experience" tabIndex={-1} aria-labelledby="experience-heading">
      <h2 id="experience-heading">Experience</h2>
      <ul className="editorial-list editorial-roles">
        {experiences.map((experience) => (
          <ExperienceRow key={experience.id} experience={experience} />
        ))}
      </ul>
    </section>
  );
}

function ExperienceRow({ experience }: { experience: Pick<ExperienceData, "role" | "company" | "period" | "description" | "highlights"> }) {
  const [open, setOpen] = useState(false);
  const reducedMotion = useReducedMotion();
  const id = useId();

  return (
    <li>
      <button className="editorial-role-toggle" type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        <span>
          <strong>{experience.role}</strong>
          <span className="editorial-meta">{experience.company} · {experience.period}</span>
        </span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 430, damping: 24 }}>
          <ChevronDown aria-hidden="true" size={18} />
        </motion.span>
      </button>
      <motion.div
        id={id}
        inert={!open}
        className="editorial-role-body"
        initial={false}
        animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
        transition={reducedMotion ? { duration: 0 } : {
          height: { type: "spring", stiffness: 340, damping: open ? 24 : 34 },
          opacity: { duration: open ? .22 : .14 },
        }}
      >
        <p>{experience.description}</p>
        {!!experience.highlights?.length && <p className="editorial-meta">{experience.highlights.join(" · ")}</p>}
      </motion.div>
    </li>
  );
}
