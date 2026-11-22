import { useId, useRef, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { FiChevronLeft, FiChevronRight, FiGrid } from "react-icons/fi";
import "./ProjectShowcase.css";

export type ProjectCarouselCard = {
  id: string;
  title: string;
  subtitle: string;
  image?: string;
  collection?: { count: number; href: string; onClick: () => void };
};

type Props = {
  cards: ProjectCarouselCard[];
  index: number;
  onSelect: (index: number) => void;
  label: string;
  detailsId: string;
  heading: ReactNode;
};

export default function ProjectCarousel({ cards, index, onSelect, label, detailsId, heading }: Props) {
  const instructionsId = useId();
  const stageRef = useRef<HTMLDivElement>(null);
  const gesture = useRef<{ id: number; x: number; y: number } | null>(null);
  const suppressClickUntil = useRef(0);

  if (!cards.length) return null;

  const select = (target: number) => {
    const next = Math.min(Math.max(target, 0), cards.length - 1);
    onSelect(next);
    return next;
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const target = event.key === "ArrowRight" ? index + 1
      : event.key === "ArrowLeft" ? index - 1
      : event.key === "Home" ? 0
      : event.key === "End" ? cards.length - 1 : null;
    if (target === null) return;
    event.preventDefault();
    const next = select(target);
    stageRef.current?.querySelectorAll<HTMLElement>(".featured-card")[next]?.focus({ preventScroll: true });
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary || event.button !== 0 || cards.length < 2) return;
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

  return <div className="featured-gallery">
    <div className="featured-gallery-heading">{heading}</div>
    <p id={instructionsId} className="sr-only">Use the left and right arrow keys to choose a project, or swipe across the cards.</p>
    <div
      className="featured-stage"
      ref={stageRef}
      role="group"
      aria-label={`Choose a project: ${label}`}
      aria-describedby={instructionsId}
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={() => { gesture.current = null; }}
      onLostPointerCapture={(event) => {
        // Touch capture transfers from a card to the stage without cancelling the swipe.
        if (event.target === event.currentTarget) gesture.current = null;
      }}
      onClickCapture={(event) => {
        if (event.detail > 0 && performance.now() < suppressClickUntil.current) {
          event.preventDefault();
          event.stopPropagation();
        }
      }}
    >
      {cards.map((card, cardIndex) => {
        const offset = cardIndex - index;
        const position = {
          "data-position": Math.min(Math.max(offset, -3), 3),
          "aria-hidden": Math.abs(offset) > 2,
          style: { "--card-order": cards.length - Math.abs(offset) } as CSSProperties,
          tabIndex: cardIndex === index ? 0 : -1,
        };
        const caption = <span className="featured-card-caption"><span>{card.title}</span><span className="featured-card-category">{card.subtitle}</span></span>;

        return card.collection ? (
          <a key={card.id} className="featured-card featured-more-card" {...position} href={card.collection.href} onClick={card.collection.onClick} draggable={false}>
            <span className="featured-card-image featured-more-visual"><FiGrid aria-hidden="true" /><span>{card.collection.count} projects to explore</span></span>
            {caption}
          </a>
        ) : (
          <button key={card.id} type="button" className="featured-card" {...position} aria-label={`Feature ${card.title}`} aria-pressed={cardIndex === index} aria-controls={detailsId} onClick={() => select(cardIndex)}>
            <span className="featured-card-image">
              {card.image ? <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
                : <span className="featured-image-placeholder">{card.title}</span>}
            </span>
            {caption}
          </button>
        );
      })}
    </div>
    {cards.length > 1 && <div className="featured-navigation">
      <div className="featured-controls">
        <button type="button" onClick={() => select(index - 1)} disabled={index === 0} aria-label={`Previous showcase card: ${label}`}><FiChevronLeft aria-hidden="true" /></button>
        <span className="featured-count" aria-hidden="true">{String(index + 1).padStart(2, "0")} <span>/ {String(cards.length).padStart(2, "0")}</span></span>
        <button type="button" onClick={() => select(index + 1)} disabled={index === cards.length - 1} aria-label={`Next showcase card: ${label}`}><FiChevronRight aria-hidden="true" /></button>
      </div>
      <div className="featured-pagination" role="group" aria-label={`Choose a highlight: ${label}`}>
        {cards.map((card, cardIndex) => <button key={card.id} type="button" aria-label={`Show ${card.title}`} aria-pressed={cardIndex === index} onClick={() => select(cardIndex)}><span /></button>)}
      </div>
      <span className="featured-gesture-hint">Drag or swipe to explore</span>
    </div>}
    <p className="sr-only" role="status" aria-atomic="true">{label}. Card {index + 1} of {cards.length}: {cards[index].title}</p>
  </div>;
}
