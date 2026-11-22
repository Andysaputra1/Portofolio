import { useId, useState } from "react";
import type { ExperienceProject } from "../types/portfolio";
import ProjectCarousel from "./ProjectCarousel";
import EmphasizedText from "./EmphasizedText";
import "./ExperienceProjects.css";

export default function ExperienceProjects({ projects, organization }: { projects: ExperienceProject[]; organization: string }) {
  const detailsId = useId();
  const [selectedId, setSelectedId] = useState(projects[0]?.id);
  const index = Math.max(0, projects.findIndex((project) => project.id === selectedId));
  const active = projects[index];

  if (!active) return null;

  return <section className="project-showcase experience-project-showcase" aria-label={`${organization} selected projects`} aria-roledescription="carousel">
    <ProjectCarousel
      cards={projects}
      index={index}
      onSelect={(next) => setSelectedId(projects[next].id)}
      label={`${organization} projects`}
      detailsId={detailsId}
      heading={<><p className="featured-eyebrow">Projects at {organization}</p><span className="experience-project-count">{projects.length} projects</span></>}
    />
    <div className="featured-info experience-project-info" id={detailsId}>
      {/* Layered slides keep the panel height steady while retaining every project's full content. */}
      {projects.map((project, projectIndex) => <article key={project.id} className="experience-project-copy" data-active={projectIndex === index} aria-hidden={projectIndex !== index}>
        <h4>{project.title}</h4>
        <p className="featured-category">{project.subtitle}</p>
        <p className="experience-project-description"><EmphasizedText text={project.description} /></p>
        {project.impact && <p className="exp-impact experience-project-impact"><span>Impact</span><EmphasizedText text={project.impact} /></p>}
        {project.stack.length > 0 && <ul className="featured-technologies" aria-label="Project technologies">{project.stack.map((technology) => <li key={technology}>{technology}</li>)}</ul>}
      </article>)}
    </div>
  </section>;
}
