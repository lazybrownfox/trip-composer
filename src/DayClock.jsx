import { useEffect, useMemo, useState } from "react";
import { DAY_END, DAY_START, dayPlan, formatHour, positionOf } from "./dayPlan";

const majorHours = [8, 12, 16, 20, 24];
const hours = Array.from({ length: DAY_END - DAY_START + 1 }, (_, index) => DAY_START + index);

// La lecture du chapitre fait avancer la journée : le curseur suit le défilé,
// les libellés éloignés s'effacent.
export default function DayClock({ pois, activeIndex = 0, onSelect, scrollRef, dayLabel }) {
  const { blocks, gaps, freeHours } = useMemo(() => dayPlan(pois), [pois]);
  const [progress, setProgress] = useState(0);
  // Le repère ne s'affiche que pendant le défilement, pour ne jamais s'imposer
  // au lecteur immobile — il s'efface de lui-même un instant après l'arrêt.
  const [isScrolling, setIsScrolling] = useState(false);

  useEffect(() => {
    const root = scrollRef?.current;
    if (!root) return undefined;
    let frame = 0;
    let hideTimer = 0;
    const read = () => {
      frame = 0;
      const travel = root.scrollHeight - root.clientHeight;
      setProgress(travel > 0 ? Math.min(1, Math.max(0, root.scrollTop / travel)) : 0);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
      setIsScrolling(true);
      window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(() => setIsScrolling(false), 900);
    };
    read();
    root.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      root.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
      window.clearTimeout(hideTimer);
    };
  }, [scrollRef]);

  if (!blocks.length) return null;

  const now = DAY_START + progress * (DAY_END - DAY_START);
  const freeLabel = `${Math.round(freeHours)} h laissées libres`;

  return (
    <aside
      className={`day-clock${isScrolling ? " is-scrolling" : ""}`}
      aria-label="L’horloge de la journée"
    >
      <header className="day-clock-head">
        <span>{dayLabel ?? "La journée"}</span>
        <small>{freeLabel}</small>
      </header>

      <div className="day-clock-rail">
        <div className="day-clock-now" style={{ insetBlockStart: `${positionOf(now)}%` }} aria-hidden="true">
          <span>{formatHour(now)}</span>
        </div>

        {hours.map((hour) => (
          <i
            key={hour}
            className={`day-clock-tick ${majorHours.includes(hour) ? "is-major" : ""}`}
            style={{ insetBlockStart: `${positionOf(hour)}%` }}
            aria-hidden="true"
          />
        ))}

        {gaps.map((gap) => (
          <div
            key={`gap-${gap.start}`}
            className="day-clock-gap"
            style={{
              insetBlockStart: `${positionOf(gap.start)}%`,
              blockSize: `${positionOf(gap.end) - positionOf(gap.start)}%`,
            }}
            aria-hidden="true"
          >
            {gap.end - gap.start >= 2 ? <span>libre</span> : null}
          </div>
        ))}

        {blocks.map((block) => {
          const state = block.index === activeIndex ? "is-active" : block.end <= now ? "is-passed" : "";
          // Sous une heure et quart, la bande n'a plus la place d'un nom entier.
          const tight = block.end - block.start < 1.25 ? "is-tight" : "";
          return (
            <button
              type="button"
              key={block.label}
              className={`day-clock-block ${state} ${tight}`}
              style={{
                insetBlockStart: `${positionOf(block.start)}%`,
                blockSize: `${positionOf(block.end) - positionOf(block.start)}%`,
              }}
              onClick={() => onSelect?.(block.index)}
              aria-label={`${block.title}, de ${formatHour(block.start)} à ${formatHour(block.end)}`}
            >
              <span className="day-clock-time">{formatHour(block.start)}</span>
              <span className="day-clock-label">{block.label}</span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
