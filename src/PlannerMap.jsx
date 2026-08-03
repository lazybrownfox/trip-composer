import { useEffect, useMemo, useRef, useState } from "react";
import { geoNaturalEarth1, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import countriesTopology from "world-atlas/countries-110m.json";
import { destinationByCountryId } from "./data";
import { citiesOf } from "./data";

const countries = feature(countriesTopology, countriesTopology.objects.countries);

export default function PlannerMap({ selectedId, focus, onSelect }) {
  const containerRef = useRef(null);
  const [size, setSize] = useState({ width: 1440, height: 900 });
  const [hovered, setHovered] = useState(null);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return undefined;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ width, height });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const { path, projection } = useMemo(() => {
    const nextProjection = geoNaturalEarth1().fitExtent(
      [
        [24, 72],
        [size.width - 24, size.height - 96],
      ],
      { type: "Sphere" },
    );
    return { path: geoPath(nextProjection), projection: nextProjection };
  }, [size]);

  const selected = selectedId ? destinationByCountryId[selectedId] : null;

  const cityPoints = useMemo(() => {
    if (!selected) return [];
    return citiesOf(selected, focus)
      .map((city) => {
        const point = projection([city.coordinates[1], city.coordinates[0]]);
        return point ? { id: city.id, name: city.city, x: point[0], y: point[1] } : null;
      })
      .filter(Boolean);
  }, [focus, projection, selected]);

  const hoveredDestination = hovered ? destinationByCountryId[hovered] : null;

  return (
    <div className="planner-map" ref={containerRef}>
      <svg
        viewBox={`0 0 ${size.width} ${size.height}`}
        role="group"
        aria-label="Carte du monde, sélection du pays"
      >
        <path className="planner-sphere" d={path({ type: "Sphere" }) ?? ""} />
        <g className="planner-countries">
          {countries.features.map((country, index) => {
            const destination = destinationByCountryId[String(country.id)];
            const isSelected = String(country.id) === selectedId;
            return (
              <path
                key={country.id ?? `unnamed-${index}`}
                className={[
                  destination ? "is-available" : "",
                  isSelected ? "is-selected" : "",
                  hovered === String(country.id) ? "is-hovered" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                d={path(country) ?? ""}
                role={destination ? "button" : undefined}
                tabIndex={destination ? 0 : undefined}
                aria-label={destination ? `Choisir : ${destination.country}` : undefined}
                aria-pressed={destination ? isSelected : undefined}
                onClick={destination ? () => onSelect(destination) : undefined}
                onKeyDown={
                  destination
                    ? (event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          onSelect(destination);
                        }
                      }
                    : undefined
                }
                onPointerEnter={() => setHovered(String(country.id))}
                onPointerLeave={() => setHovered((current) => (current === String(country.id) ? null : current))}
              />
            );
          })}
        </g>

        <g className="planner-city-dots" aria-hidden="true">
          {cityPoints.map((city, index) => (
            <circle
              key={city.id}
              cx={city.x}
              cy={city.y}
              r="3.2"
              style={{ "--dot-delay": `${index * 70}ms` }}
            />
          ))}
        </g>
      </svg>

      <div className="planner-map-legend" aria-hidden="true">
        <span className="planner-legend-key" />
        {hoveredDestination
          ? hoveredDestination.country
          : selected
            ? selected.country
            : "Pays disponibles"}
      </div>
    </div>
  );
}
