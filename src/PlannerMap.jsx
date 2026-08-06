import { useEffect, useMemo, useRef, useState } from "react";
import { geoNaturalEarth1, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import countriesTopology from "world-atlas/countries-110m.json";
import { destinationByCountryId } from "./data";
import { citiesOf } from "./data";

function mainlandOnly(country) {
  if (country.geometry.type !== "MultiPolygon") return country;
  const rings = country.geometry.coordinates;
  const boxOf = (ring) => {
    const outer = ring[0];
    const lons = outer.map((point) => point[0]);
    const lats = outer.map((point) => point[1]);
    return {
      minLon: Math.min(...lons),
      maxLon: Math.max(...lons),
      minLat: Math.min(...lats),
      maxLat: Math.max(...lats),
    };
  };
  const boxes = rings.map(boxOf);
  const areaOf = (box) => (box.maxLon - box.minLon) * (box.maxLat - box.minLat);
  const coreIndex = boxes.reduce((best, box, index) => (areaOf(box) > areaOf(boxes[best]) ? index : best), 0);
  const core = boxes[coreIndex];
  const coreCenter = { lon: (core.minLon + core.maxLon) / 2, lat: (core.minLat + core.maxLat) / 2 };
  const keptRings = rings.filter((ring, index) => {
    if (index === coreIndex) return true;
    const box = boxes[index];
    const center = { lon: (box.minLon + box.maxLon) / 2, lat: (box.minLat + box.maxLat) / 2 };
    return Math.abs(center.lon - coreCenter.lon) < 40 && Math.abs(center.lat - coreCenter.lat) < 40;
  });
  if (keptRings.length === rings.length) return country;
  return { ...country, geometry: { ...country.geometry, coordinates: keptRings } };
}

const countries = feature(countriesTopology, countriesTopology.objects.countries);
countries.features = countries.features.map(mainlandOnly);

const ZOOM_TRANSITION_MS = 650;

export default function PlannerMap({ selectedId, focus, onSelect }) {
  const containerRef = useRef(null);
  const [size, setSize] = useState({ width: 1440, height: 900 });
  const [hovered, setHovered] = useState(null);
  const [citiesReady, setCitiesReady] = useState(false);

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

  useEffect(() => {
    if (!selectedId) {
      setCitiesReady(false);
      return undefined;
    }
    setCitiesReady(false);
    const timer = setTimeout(() => setCitiesReady(true), ZOOM_TRANSITION_MS);
    return () => clearTimeout(timer);
  }, [selectedId]);

  const selectedFeature = useMemo(() => {
    if (!selectedId) return null;
    return countries.features.find((country) => String(country.id) === selectedId) ?? null;
  }, [selectedId]);

  const zoom = useMemo(() => {
    if (!selectedFeature) {
      if (size.width >= 900) return { scale: 1, x: 0, y: 0 };
      // Le monde entier tenu en largeur reste minuscule sur un écran étroit
      // (toute la hauteur disponible n'est jamais utilisée) : en vue libre
      // mobile, on le fait déborder verticalement pour qu'il occupe l'écran
      // façon affiche, quitte à rogner ses bords est/ouest.
      const [[x0, y0], [x1, y1]] = path.bounds({ type: "Sphere" });
      const boxHeight = Math.max(y1 - y0, 1);
      const scale = Math.max(1, Math.min((size.height * 0.5) / boxHeight, 1.6));
      const cx = (x0 + x1) / 2;
      const cy = (y0 + y1) / 2;
      const targetX = size.width / 2;
      const targetY = size.height * 0.42;
      return { scale, x: targetX - scale * cx, y: targetY - scale * cy };
    }
    const bounds = path.bounds(selectedFeature);
    const [[x0, y0], [x1, y1]] = bounds;
    const boxWidth = Math.max(x1 - x0, 1);
    const boxHeight = Math.max(y1 - y0, 1);
    // Sur mobile, la fiche pays est une languette ancrée en bas de l'écran :
    // on centre le pays choisi dans la moitié haute encore dégagée plutôt
    // qu'au milieu de tout l'écran, sous peine de le zoomer sous la fiche.
    const compact = size.width < 900;
    const fillRatio = compact ? 0.62 : 0.5;
    const availableHeight = compact ? size.height * 0.5 : size.height * fillRatio;
    const scale = Math.max(
      1,
      Math.min((size.width * fillRatio) / boxWidth, availableHeight / boxHeight, 3.2),
    );
    const cx = (x0 + x1) / 2;
    const cy = (y0 + y1) / 2;
    const targetX = size.width / 2;
    const targetY = compact ? size.height * 0.32 : size.height / 2;
    return { scale, x: targetX - scale * cx, y: targetY - scale * cy };
  }, [path, selectedFeature, size]);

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
        <path
          className={`planner-sphere${selectedId ? " is-zoomed" : ""}`}
          d={path({ type: "Sphere" }) ?? ""}
          style={{ transform: `translate(${zoom.x}px, ${zoom.y}px) scale(${zoom.scale})` }}
        />
        <g
          className="planner-map-scene"
          style={{ transform: `translate(${zoom.x}px, ${zoom.y}px) scale(${zoom.scale})` }}
        >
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

          <g className={`planner-city-dots${citiesReady ? " is-ready" : ""}`} aria-hidden="true">
            {cityPoints.map((city, index) => (
              <circle
                key={city.id}
                cx={city.x}
                cy={city.y}
                r="1.6"
                style={{ "--dot-delay": `${index * 70}ms` }}
              />
            ))}
          </g>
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
