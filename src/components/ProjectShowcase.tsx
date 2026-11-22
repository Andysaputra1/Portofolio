import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { FiChevronLeft, FiChevronRight, FiGithub, FiGrid } from "react-icons/fi";
import type { Project } from "../types/portfolio";
import "./ProjectShowcase.css";

type Props = { projects: Project[]; onOpen: (project: Project) => void; onViewAll: () => void };
type Gesture = { id: number; x: number; y: number };

export default function ProjectShowcase({ projects, onOpen, onViewAll }: Props) {
  // Follow the same order as the collection, including changes made in the portfolio manager.
  const featured = projects.slice(0, 5);
  // null selects the final collection card, independently of the project IDs.
  const [selectedId, setSelectedId] = useState<string | null | undefined>(featured[0]?.id);
  const stageRef = useRef<HTMLDivElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const suppressClickUntil = useRef(0);
  const index = selectedId === null ? featured.length : Math.max(0, featured.findIndex((project) => project.id === selectedId));
  const cardCount = featured.length + 1;
  const active = featured[index];

  if (!featured.length) return null;

  const select = (target: number) => {
    const next = Math.min(Math.max(target, 0), cardCount - 1);
    setSelectedId(featured[next]?.id ?? null);
    return next;
  };

  const cardPosition = (cardIndex: number) => {
    const offset = cardIndex - index;
    return {
      "data-position": Math.min(Math.max(offset, -3), 3),
      "aria-hidden": Math.abs(offset) > 2,
      style: { "--card-order": cardCount - Math.abs(offset) } as CSSProperties,
      tabIndex: cardIndex === index ? 0 : -1,
    };
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const target = event.key === "ArrowRight" ? index + 1
      : event.key === "ArrowLeft" ? index - 1
      : event.key === "Home" ? 0
      : event.key === "End" ? cardCount - 1 : null;
    if (target === null) return;
    event.preventDefault();
    const next = select(target);
    stageRef.current?.querySelectorAll<HTMLElement>(".featured-card")[next]?.focus({ preventScroll: true });
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary || event.button !== 0) return;
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const start = gesture.current;
    if (!start || start.id !== event.pointerId) return;
    const dx = Math.abs(event.clientX - start.x);
    const dy = Math.abs(event.clientY - start.y);
    if (dx > 12 && dx > dy * 1.3) event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const start = gesture.current;
    gesture.current = null;
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      select(index + (dx < 0 ? 1 : -1));
      suppressClickUntil.current = performance.now() + 350;
    }
  };

  const technologies = active?.stack.split(/\s*[·•]\s*/).filter(Boolean) ?? [];
  const isRepository = active?.link.startsWith("https://github.com/");

  return (
    <div className="project-showcase" role="region" aria-label="Featured projects" aria-roledescription="carousel">
      <div className="featured-gallery">
        <div className="featured-gallery-heading">
          <p className="featured-eyebrow">A few highlights</p>
          <a className="featured-all-link" href="#all-projects" onClick={onViewAll}>See all {projects.length} projects</a>
        </div>

        <p id="featured-instructions" className="sr-only">Use the left and right arrow keys to choose a project, or swipe across the cards.</p>
        <div
          className="featured-stage"
          ref={stageRef}
          role="group"
          aria-label="Choose a featured project"
          aria-describedby="featured-instructions"
          onKeyDown={onKeyDown}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={() => { gesture.current = null; }}
          onLostPointerCapture={(event) => {
            // Touch starts with capture on the card. Transferring it to the stage must not cancel the swipe.
            if (event.target === event.currentTarget) gesture.current = null;
          }}
          onClickCapture={(event) => {
            if (event.detail > 0 && performance.now() < suppressClickUntil.current) {
              event.preventDefault();
              event.stopPropagation();
            }
          }}
        >
          {featured.map((project, projectIndex) => (
              <button
                key={project.id}
                type="button"
                className="featured-card"
                {...cardPosition(projectIndex)}
                aria-label={`Feature ${project.title}`}
                aria-pressed={projectIndex === index}
                aria-controls="featured-project-info"
                onClick={() => select(projectIndex)}
              >
                <span className="featured-card-image">
                  {project.image ? <img src={project.image} alt="" loading="lazy" decoding="async" draggable={false} />
                    : <span className="featured-image-placeholder">{project.title}</span>}
                </span>
                <span className="featured-card-caption">
                  <span>{project.title}</span>
                  <span className="featured-card-category">{project.tag}</span>
                </span>
              </button>
          ))}
          <a className="featured-card featured-more-card" {...cardPosition(featured.length)} href="#all-projects" onClick={onViewAll} draggable={false}>
            <span className="featured-card-image featured-more-visual">
              <FiGrid aria-hidden="true" />
              <span>{projects.length} projects to explore</span>
            </span>
            <span className="featured-card-caption">
              <span>View more projects</span>
              <span className="featured-card-category">Browse the full collection</span>
            </span>
          </a>
        </div>

        <div className="featured-navigation">
          <div className="featured-controls">
            <button type="button" onClick={() => select(index - 1)} disabled={index === 0} aria-label="Previous showcase card"><FiChevronLeft aria-hidden="true" /></button>
            <span className="featured-count" aria-hidden="true">{String(index + 1).padStart(2, "0")} <span>/ {String(cardCount).padStart(2, "0")}</span></span>
            <button type="button" onClick={() => select(index + 1)} disabled={index === cardCount - 1} aria-label="Next showcase card"><FiChevronRight aria-hidden="true" /></button>
          </div>
          <div className="featured-pagination" role="group" aria-label="Choose a highlight">
            {featured.map((project, projectIndex) => <button key={project.id} type="button" aria-label={`Show ${project.title}`} aria-pressed={projectIndex === index} onClick={() => select(projectIndex)}><span /></button>)}
            <button type="button" aria-label="Show View more projects card" aria-pressed={index === featured.length} onClick={() => select(featured.length)}><span /></button>
          </div>
          <span className="featured-gesture-hint">Drag or swipe to explore</span>
        </div>
      </div>

      <div className="featured-info" id="featured-project-info">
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
      <p className="sr-only" role="status" aria-atomic="true">Card {index + 1} of {cardCount}: {active?.title ?? "View more projects"}</p>
    </div>
  );
}
