import { useId, useState } from "react";
import { FiGithub } from "react-icons/fi";
import type { Project } from "../types/portfolio";
import ProjectCarousel, { type ProjectCarouselCard } from "./ProjectCarousel";

type Props = { projects: Project[]; onOpen: (project: Project) => void; onViewAll: () => void };

export default function ProjectShowcase({ projects, onOpen, onViewAll }: Props) {
  const detailsId = useId();
  // Follow the same order as the collection, including changes made in the portfolio manager.
  const featured = projects.slice(0, 5);
  // null selects the final collection card, independently of the project IDs.
  const [selectedId, setSelectedId] = useState<string | null | undefined>(featured[0]?.id);
  const index = selectedId === null ? featured.length : Math.max(0, featured.findIndex((project) => project.id === selectedId));
  const active = featured[index];

  if (!featured.length) return null;

  const cards: ProjectCarouselCard[] = [
    ...featured.map((project) => ({ id: project.id, title: project.title, subtitle: project.tag, image: project.image })),
    { id: `${detailsId}-collection`, title: "View more projects", subtitle: "Browse the full collection", collection: { count: projects.length, href: "#all-projects", onClick: onViewAll } },
  ];
  const technologies = active?.stack.split(/\s*[\u00b7\u2022]\s*/).filter(Boolean) ?? [];
  const isRepository = active?.link.startsWith("https://github.com/");

  return (
    <div className="project-showcase" role="region" aria-label="Featured projects" aria-roledescription="carousel">
      <ProjectCarousel cards={cards} index={index} onSelect={(next) => setSelectedId(featured[next]?.id ?? null)} label="Featured projects" detailsId={detailsId} heading={<>
        <p className="featured-eyebrow">A few highlights</p>
        <a className="featured-all-link" href="#all-projects" onClick={onViewAll}>See all {projects.length} projects</a>
      </>} />

      <div className="featured-info" id={detailsId}>
        {active ? <>
          <div key={active.id} className="featured-info-copy">
            <p className="featured-meta"><span className="featured-badge">Featured</span>{active.status && <span>{active.status}</span>}</p>
            <h3>{active.title}</h3>
            <p className="featured-category">{active.tag}</p>
            <p className="featured-description">{active.description.split(/\n\s*\n/)[0]}</p>
            <ul className="featured-technologies" aria-label="Selected technologies">
              {technologies.slice(0, 3).map((technology) => <li key={technology}>{technology}</li>)}
              {technologies.length > 3 && <li title={technologies.slice(3).join(", ")} aria-label={`Also uses ${technologies.slice(3).join(", ")}`}>+{technologies.length - 3}</li>}
            </ul>
          </div>
          <div className="featured-actions">
            <button type="button" className="btn btn-primary" aria-haspopup="dialog" aria-controls="project-modal" onClick={() => onOpen(active)}>View details<span className="sr-only">: {active.title}</span></button>
            <a className="featured-project-link" href={active.link} target="_blank" rel="noreferrer" aria-label={`${isRepository ? "Source code" : "Live website"}: ${active.title} (opens in a new tab)`}>{isRepository && <FiGithub aria-hidden="true" />}{isRepository ? "GitHub" : "Live site"}</a>
          </div>
        </> : <>
          <div className="featured-info-copy">
            <p className="featured-meta"><span className="featured-badge">Full collection</span></p>
            <h3>More to explore.</h3>
            <p className="featured-description">Browse all {projects.length} projects, filter by category, and open any card for the details.</p>
          </div>
          <div className="featured-actions">
            <a className="btn btn-primary" href="#all-projects" onClick={onViewAll}>View all projects</a>
          </div>
        </>}
      </div>
    </div>
  );
}
