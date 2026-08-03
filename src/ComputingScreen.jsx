import { useEffect, useMemo, useState } from "react";

const TOTAL_MS = 6000;
const LEAVE_MS = 500;
const LAND_MS = 1500;
const RESOLVE_DELAY_MS = 300;
const SETTLE_BUFFER_MS = 900;
const ROTATIONS = [-6, 4, -3, 5, -4.5];

export default function ComputingScreen({ itinerary, destination, onDone }) {
  const stops = itinerary.stops.slice(0, 4);

  const timeline = useMemo(() => {
    const gaps = Math.max(stops.length - 1, 1);
    const available = TOTAL_MS - LEAVE_MS - LAND_MS - RESOLVE_DELAY_MS - SETTLE_BUFFER_MS;
    const stagger = Math.min(650, Math.max(400, available / gaps));
    return stops.map((_, index) => {
      const landStart = index * stagger;
      return { landStart, resolveAt: landStart + LAND_MS + RESOLVE_DELAY_MS };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stops.length]);

  const [resolved, setResolved] = useState(() => stops.map(() => false));
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const resolveTimers = timeline.map((entry, index) =>
      setTimeout(() => {
        setResolved((current) => {
          const next = [...current];
          next[index] = true;
          return next;
        });
      }, entry.resolveAt),
    );

    const leaveTimer = setTimeout(() => setLeaving(true), TOTAL_MS - LEAVE_MS);
    const doneTimer = setTimeout(onDone, TOTAL_MS);

    return () => {
      resolveTimers.forEach(clearTimeout);
      clearTimeout(leaveTimer);
      clearTimeout(doneTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      className={`computing-screen${leaving ? " is-leaving" : ""}`}
      role="status"
      aria-live="polite"
      aria-label={`Préparation du voyage ${destination.country}`}
    >
      <div className="computing-cards">
        {stops.map((stop, index) => (
          <div
            key={stop.id}
            className={`computing-card${resolved[index] ? " is-resolved" : ""}`}
            style={{
              "--card-delay": `${timeline[index].landStart}ms`,
              "--card-rotate": `${ROTATIONS[index % ROTATIONS.length]}deg`,
              "--card-stack": index,
            }}
          >
            <div className="computing-card-ghost" aria-hidden="true">
              <span className="computing-card-swatch" />
              <span className="computing-card-bar" />
              <span className="computing-card-bar short" />
            </div>
            <div className="computing-card-content">
              <div
                className="computing-card-photo"
                style={{ backgroundImage: `url(${stop.image})` }}
                role="img"
                aria-label={stop.city}
              />
              <strong>{stop.city.split(" · ")[0]}</strong>
              <small>{stop.days}</small>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
