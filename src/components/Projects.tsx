// src/components/Projects.tsx
import { useState } from "react";
import { FiGithub } from "react-icons/fi";
import { listText, projectCategories, type Project } from "../types/portfolio";
import { usePortfolioData } from "../context/PortfolioDataContext";
import DinoBuilder from "./DinoBuilder";
import ProjectModal from "./ProjectModal";
import ProjectShowcase from "./ProjectShowcase";
import ArrowIcon from "./ArrowIcon";
import SectionHead from "./SectionHead";
import EmphasizedText from "./EmphasizedText";
import { parallax, reveal } from "../utils/scrollMotion";

const ALL = "All";
const PREVIEW_COUNT = 3;

export default function Projects() {
  const { projects } = usePortfolioData();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<Project | null>(null);
  const [filter, setFilter] = useState(ALL);
  const [showAll, setShowAll] = useState(false);
  const filters = [ALL, ...new Set(projects.flatMap(projectCategories))];
  const visibleProjects = projects.filter((p) => filter === ALL || projectCategories(p).includes(filter));

  const openModal = (p: Project) => { setActive(p); setOpen(true); };
  const closeModal = () => { setOpen(false); setActive(null); };

  return (
    <section id="projects" className="section projects" aria-labelledby="projects-title">
      <div className="wrap">
        <SectionHead title="Selected projects" titleId="projects-title" aside={<DinoBuilder />}>
          From deep-learning experiments to web apps people use. Explore a few highlights, or scroll down for the full collection.
        </SectionHead>

        <ProjectShowcase projects={projects} onOpen={openModal} onViewAll={() => { setFilter(ALL); setShowAll(true); }} />

        <header id="all-projects" className="project-collection-heading">
          <h3 id="all-projects-title">All projects</h3>
          <p>{projects.length} projects. Find something that interests you.</p>
        </header>

        <div ref={reveal} data-reveal="up" className="project-filters" role="group" aria-label="Filter projects by category">
          {filters.map((tag) => {
            const count = tag === ALL ? projects.length : projects.filter((p) => projectCategories(p).includes(tag)).length;
            return <button key={tag} type="button" aria-pressed={filter === tag} onClick={() => { setFilter(tag); setShowAll(false); }}>{tag}<span>{count}</span></button>;
          })}
        </div>

        <div id="project-grid" className="proj-grid" data-expanded={showAll}>
          {visibleProjects.map((p, index) => {
            const isRepository = p.link.startsWith("https://github.com/");
            return (
              <article key={p.id} ref={reveal} data-reveal="up" data-overflow={index >= PREVIEW_COUNT} className="proj-card">
                <div className="proj-media">
                  {p.image ? (
                    <img ref={parallax} data-parallax className="proj-img" src={p.image} alt="" loading="lazy" decoding="async" />
                  ) : <div className="proj-img-placeholder"><i className="fa-regular fa-image" aria-hidden="true" /></div>}
                  {p.status && <span className="proj-status">{p.status}</span>}
                </div>

                <div className="proj-body">
                  <p className="proj-categories">{projectCategories(p).join(", ")}</p>
                  <h3 className="proj-title">{p.title}</h3>
                  <p className="proj-summary"><EmphasizedText text={p.description} /></p>
                  <p className="proj-method"><span>{p.ai ? "Method" : "Stack"}</span>{listText(p.ai?.models ?? p.stack)}</p>
                </div>

                <div className="proj-actions">
                  {/* The details button stretches over the whole card, so any click on it opens the dialog. */}
                  <button
                    type="button"
                    className="proj-open"
                    onClick={() => openModal(p)}
                    aria-haspopup="dialog"
                    aria-controls="project-modal"
                  >
                    Details<span className="sr-only">: {p.title}</span>
                  </button>
                  <div className="proj-links">
                    {p.repo && p.repo !== p.link && (
                      <a
                        className="proj-link proj-link-repo"
                        href={p.repo}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Source code on GitHub: ${p.title} (opens in a new tab)`}
                      >
                        <FiGithub aria-hidden="true" focusable="false" /> GitHub
                      </a>
                    )}
                    <a
                      className="proj-link"
                      href={p.link}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`${isRepository ? "Source code" : "Live website"}: ${p.title} (opens in a new tab)`}
                    >
                      {isRepository ? <><FiGithub aria-hidden="true" focusable="false" /> Code</> : <>Live site <ArrowIcon /></>}
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        {visibleProjects.length > PREVIEW_COUNT && <div className="project-grid-footer" data-expanded={showAll}>
          {!showAll && <div className="project-grid-peek" aria-hidden="true">
            {visibleProjects.slice(PREVIEW_COUNT, PREVIEW_COUNT + 3).map((project) => <div key={project.id} className="project-grid-peek-card">
              {project.image && <img src={project.image} alt="" loading="lazy" decoding="async" />}
            </div>)}
          </div>}
          <button type="button" className="btn btn-ghost" aria-expanded={showAll} aria-controls="project-grid" onClick={() => setShowAll((value) => !value)}>
            {showAll ? "Show fewer projects" : `View ${visibleProjects.length - PREVIEW_COUNT} more projects`}
            <ArrowIcon direction={showAll ? "up" : "down"} />
          </button>
        </div>}
      </div>
      <ProjectModal open={open} onClose={closeModal} project={active} />
    </section>
  );
}
