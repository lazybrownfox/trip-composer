import { useEffect, useMemo, useState } from "react";
import { DAY_END, DAY_START, dayPlan, formatHour, positionOf } from "./dayPlan";

const majorHours = [8, 12, 16, 20, 24];

// Un simple repère de marge : la journée en trait fin, calée à gauche, qui ne
// se montre que le temps du geste — son rôle est de situer, pas d'occuper.
export default function DayClock({ pois, activeIndex = 0, onSelect, scrollRef, dayLabel }) {
  const { blocks, freeHours } = useMemo(() => dayPlan(pois), [pois]);
  const [progress, setProgress] = useState(0);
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
      hideTimer = window.setTimeout(() => setIsScrolling(false), 120);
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
  // Le temps libre se compte en demi-journées partout dans le produit (cf.
  // itinerary.js : « chaque jour vaut deux demi-journées »). Le rail couvre une
  // journée, donc sa moitié vaut une demi-journée — on convertit plutôt que
  // d'exposer une seconde unité que le lecteur ne peut pas rapprocher.
  const freeSlots = Math.round(freeHours / ((DAY_END - DAY_START) / 2));
  const freeLabel = freeSlots
    ? `${freeSlots} demi-journée${freeSlots > 1 ? "s" : ""} libre${freeSlots > 1 ? "s" : ""}`
    : "Journée pleine";

  return (
    <aside className={`day-clock${isScrolling ? " is-scrolling" : ""}`} aria-label="La journée">
      <p className="day-clock-caption">
        <span>{dayLabel ?? "La journée"}</span>
        <small>{freeLabel}</small>
      </p>

      <div className="day-clock-rail">
        <span className="day-clock-track" aria-hidden="true" />

        {majorHours
          .filter((hour) => hour >= DAY_START && hour <= DAY_END)
          .map((hour) => (
            <span
              key={hour}
              className="day-clock-tick"
              aria-hidden="true"
              style={{ insetBlockStart: `${positionOf(hour)}%` }}
            />
          ))}

        {blocks.map((block) => {
          const state = block.index === activeIndex ? "is-active" : block.end <= now ? "is-passed" : "";
          const top = positionOf(block.start);
          const height = Math.max(positionOf(block.end) - top, 1.4);
          return (
            <button
              key={block.label}
              type="button"
              className={`day-clock-block ${state}`}
              style={{ insetBlockStart: `${top}%`, blockSize: `${height}%` }}
              onClick={() => onSelect?.(block.index)}
              aria-label={`${block.title}, de ${formatHour(block.start)} à ${formatHour(block.end)}`}
              title={block.title}
            >
              {state === "is-active" ? (
                <span className="day-clock-block-copy">
                  <em>{formatHour(block.start)}</em>
                  <b>{block.label}</b>
                </span>
              ) : null}
            </button>
          );
        })}

        <span
          className="day-clock-now"
          style={{ insetBlockStart: `${positionOf(now)}%` }}
          aria-hidden="true"
        >
          <i>{formatHour(now)}</i>
        </span>
      </div>
    </aside>
  );
}
