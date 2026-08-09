import { useEffect, useMemo, useRef, useState } from "react";
import { geoNaturalEarth1, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import countriesTopology from "world-atlas/countries-110m.json";
import { LocateFixed, Maximize2, Minus, ZoomIn, ZoomOut } from "lucide-react";

const countries = feature(
  countriesTopology,
  countriesTopology.objects.countries,
);

// Les étapes trop proches se marchent dessus : on décale le pastillage. Le
// seuil couvre aussi l'empreinte du cartouche de la ville voisine (cf.
// labelOffsetFor) — deux points peuvent être assez loin l'un de l'autre pour
// ne pas se toucher, tout en laissant leurs étiquettes se chevaucher.
function spreadMarkers(points) {
  const placed = [];
  return points.map((entry) => {
    if (!entry.point) return { ...entry, markerPoint: null };
    let [x, y] = entry.point;
    let attempt = 0;
    while (placed.some((other) => Math.hypot(other[0] - x, other[1] - y) < 56) && attempt < 8) {
      const angle = (attempt * Math.PI) / 3;
      x = entry.point[0] + Math.cos(angle) * 30;
      y = entry.point[1] + Math.sin(angle) * 30;
      attempt += 1;
    }
    placed.push([x, y]);
    return { ...entry, markerPoint: [x, y], leader: attempt > 0 };
  });
}

// Placement des cartouches : côté opposé au centre de l'itinéraire, étagé pour
// éviter les collisions verticales.
function labelOffsetFor(index, markerPoint, centroid, compact) {
  const toLeft = markerPoint[0] > centroid[0];
  const lane = index % 3;
  const x = compact
    ? toLeft
      ? -118
      : 18
    : toLeft
      ? -186
      : 26;
  const y = (compact ? -66 : -74) + lane * (compact ? 40 : 46);
  return [x, y];
}

// Au-delà, un itinéraire d'une seule ville ferait exploser le zoom.
const MAX_ROUTE_SCALE = 2400;

function createArc([startX, startY], [endX, endY], mode) {
  const distance = Math.hypot(endX - startX, endY - startY);
  const lift = mode === "world" ? Math.max(16, distance * 0.52) : Math.max(34, distance * 0.34);
  const middleX = (startX + endX) / 2;
  const middleY = (startY + endY) / 2 - lift;
  return `M${startX},${startY} Q${middleX},${middleY} ${endX},${endY}`;
}

export default function WorldMap({
  stops,
  destination,
  selectedStop,
  onSelect,
  panelOpen,
  cityFocused = false,
  onOriginChange,
}) {
  const containerRef = useRef(null);
  const dragOriginRef = useRef(null);
  const [size, setSize] = useState({ width: 1440, height: 900 });
  const [mode, setMode] = useState("route");
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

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

  const { projection, path } = useMemo(() => {
    const nextProjection = geoNaturalEarth1();
    if (mode === "world") {
      nextProjection.fitExtent(
        [
          [28, 100],
          [size.width - 28, size.height - 76],
        ],
        { type: "Sphere" },
      );
      nextProjection.scale(nextProjection.scale() * zoom);
      const [translateX, translateY] = nextProjection.translate();
      nextProjection.translate([translateX + pan.x, translateY + pan.y]);
    } else {
      // Cadrage déduit des étapes : l'itinéraire dicte l'échelle, pas le pays.
      const compact = size.width < 700;
      const left = compact ? 78 : 232;
      const right = compact ? 78 : panelOpen ? 452 : 232;
      const top = compact ? 176 : 158;
      const bottom = compact ? size.height * 0.46 : 206;
      const extent = [
        [left, top],
        [Math.max(left + 140, size.width - right), Math.max(top + 140, size.height - bottom)],
      ];
      const centerX = (extent[0][0] + extent[1][0]) / 2;
      const centerY = (extent[0][1] + extent[1][1]) / 2;

      nextProjection.fitExtent(extent, {
        type: "MultiPoint",
        coordinates: stops.map((stop) => [stop.coordinates[1], stop.coordinates[0]]),
      });

      // Une étape unique — ou deux villes voisines — rend l'échelle inexploitable.
      const fitted = nextProjection.scale();
      const target =
        Math.min(Number.isFinite(fitted) ? fitted : MAX_ROUTE_SCALE, MAX_ROUTE_SCALE) * zoom;

      if (Number.isFinite(fitted)) {
        const ratio = target / fitted;
        const [translateX, translateY] = nextProjection.translate();
        nextProjection.scale(target).translate([
          centerX + (translateX - centerX) * ratio + pan.x,
          centerY + (translateY - centerY) * ratio + pan.y,
        ]);
      } else {
        nextProjection
          .center(destination?.center ?? [stops[0].coordinates[1], stops[0].coordinates[0]])
          .scale(target)
          .translate([centerX + pan.x, centerY + pan.y]);
      }
    }
    return { projection: nextProjection, path: geoPath(nextProjection) };
  }, [destination, mode, pan, panelOpen, size, stops, zoom]);

  const points = useMemo(
    () =>
      spreadMarkers(
        stops.map((stop) => ({
          ...stop,
          point: projection([stop.coordinates[1], stop.coordinates[0]]),
        })),
      ),
    [projection, stops],
  );

  const centroid = useMemo(() => {
    const placed = points.filter((stop) => stop.markerPoint);
    if (!placed.length) return [size.width / 2, size.height / 2];
    return [
      placed.reduce((sum, stop) => sum + stop.markerPoint[0], 0) / placed.length,
      placed.reduce((sum, stop) => sum + stop.markerPoint[1], 0) / placed.length,
    ];
  }, [points, size]);

  const selectedIndex = selectedStop
    ? stops.findIndex((stop) => stop.id === selectedStop.id)
    : -1;
  const selectedPoint = selectedIndex >= 0 ? points[selectedIndex]?.point : null;

  useEffect(() => {
    if (selectedPoint) onOriginChange?.({ x: selectedPoint[0], y: selectedPoint[1] });
  }, [onOriginChange, selectedPoint]);
  const activeArcIndex = selectedIndex > 0 ? selectedIndex - 1 : -1;

  // Point d'écran où doit venir se poser l'étape choisie : au centre quand la
  // carte est seule, décalé à gauche quand la fiche destination occupe la droite.
  const focusPoint = useMemo(() => {
    if (size.width < 700) return [size.width * 0.5, size.height * (panelOpen ? 0.32 : 0.5)];
    return [size.width * (panelOpen ? 0.34 : 0.5), size.height * 0.5];
  }, [panelOpen, size]);

  // Le recentrage se joue sur le pan : la projection reste identique, on glisse
  // simplement la carte pour amener le pin de la ville sur le point de mire.
  const projectionRef = useRef(projection);
  projectionRef.current = projection;
  const panRef = useRef(pan);
  panRef.current = pan;
  const recenterRef = useRef(0);
  const selectedCoordinates = selectedStop?.coordinates;

  useEffect(() => {
    // Le cadrage « Monde » doit garder la sphère entière : on n'y recentre pas.
    if (!selectedCoordinates || mode !== "route") return undefined;
    const current = projectionRef.current([selectedCoordinates[1], selectedCoordinates[0]]);
    if (!current) return undefined;

    const from = { ...panRef.current };
    const to = {
      x: from.x + focusPoint[0] - current[0],
      y: from.y + focusPoint[1] - current[1],
    };
    if (Math.hypot(to.x - from.x, to.y - from.y) < 1) return undefined;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPan(to);
      return undefined;
    }

    const start = performance.now();
    const duration = 820;
    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - (1 - progress) ** 4;
      setPan({
        x: from.x + (to.x - from.x) * eased,
        y: from.y + (to.y - from.y) * eased,
      });
      if (progress < 1) recenterRef.current = requestAnimationFrame(step);
    };
    recenterRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(recenterRef.current);
    // `zoom` est volontairement absent : zoomer ou déplacer la carte à la main
    // ne doit pas la ramener de force sur l'étape sélectionnée.
  }, [focusPoint, mode, selectedCoordinates]);

  const updateZoom = (direction) => {
    setZoom((current) => {
      const next = direction > 0 ? current * 1.16 : current / 1.16;
      return Math.min(Math.max(next, 0.64), 2.1);
    });
  };
  const changeMode = (nextMode) => {
    setMode(nextMode);
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const startDrag = (event) => {
    if (event.button !== 0 || event.target.closest("button")) return;
    dragOriginRef.current = {
      pointerX: event.clientX,
      pointerY: event.clientY,
      panX: pan.x,
      panY: pan.y,
    };
    setIsDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const moveDrag = (event) => {
    const origin = dragOriginRef.current;
    if (!origin) return;
    const limitX = size.width * 0.55;
    const limitY = size.height * 0.55;
    setPan({
      x: Math.min(
        Math.max(origin.panX + event.clientX - origin.pointerX, -limitX),
        limitX,
      ),
      y: Math.min(
        Math.max(origin.panY + event.clientY - origin.pointerY, -limitY),
        limitY,
      ),
    });
  };

  const stopDrag = (event) => {
    if (!dragOriginRef.current) return;
    dragOriginRef.current = null;
    setIsDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  return (
    <div
      className={`world-map mode-${mode}${isDragging ? " is-dragging" : ""}${cityFocused ? " city-zooming" : ""}`}
      ref={containerRef}
      style={
        selectedPoint
          ? {
              "--city-origin-x": `${selectedPoint[0]}px`,
              "--city-origin-y": `${selectedPoint[1]}px`,
            }
          : undefined
      }
      onPointerDown={startDrag}
      onPointerMove={moveDrag}
      onPointerUp={stopDrag}
      onPointerCancel={stopDrag}
      onWheel={(event) => {
        event.preventDefault();
        updateZoom(event.deltaY < 0 ? 1 : -1);
      }}
      onDoubleClick={() => updateZoom(1)}
    >
      <svg
        className="world-map-svg"
        viewBox={`0 0 ${size.width} ${size.height}`}
        role="img"
        aria-label={`Carte des étapes du voyage${destination?.country ? ` en ${destination.country}` : ""}`}
      >
        <path className="map-sphere" d={path({ type: "Sphere" }) ?? ""} />
        <g className="map-countries">
          {countries.features.map((country, index) => (
            <path
              key={country.id ?? `unnamed-${index}`}
              className={String(country.id) === destination?.countryId ? "is-host" : ""}
              d={path(country) ?? ""}
            />
          ))}
        </g>

        <g className="map-arcs" aria-hidden="true">
          {points.slice(1).map((stop, index) => {
            const previous = points[index];
            if (!previous.point || !stop.point) return null;
            const arcPath = createArc(previous.point, stop.point, mode);
            const isActive = index === activeArcIndex;
            return (
              <g key={`${previous.id}-${stop.id}`}>
                <path
                  className={
                    isActive
                      ? "arc-current"
                      : index < activeArcIndex
                        ? "arc-complete"
                        : "arc-upcoming"
                  }
                  d={arcPath}
                />
                <path
                  className="arc-hit"
                  d={arcPath}
                  role="button"
                  tabIndex="0"
                  aria-label={`Voir le trajet ${previous.city} vers ${stop.city}`}
                  onClick={() => onSelect(stop.id)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") onSelect(stop.id);
                  }}
                />
                {isActive ? (
                  <circle className="arc-traveler" r="3">
                    <animateMotion
                      dur={mode === "world" ? "2.4s" : "1.8s"}
                      repeatCount="indefinite"
                      path={arcPath}
                    />
                  </circle>
                ) : null}
              </g>
            );
          })}
        </g>

        <g className="map-pin-leaders" aria-hidden="true">
          {points.map((stop) =>
            stop.point && stop.markerPoint && stop.leader ? (
              <line
                key={stop.id}
                x1={stop.point[0]}
                y1={stop.point[1]}
                x2={stop.markerPoint[0]}
                y2={stop.markerPoint[1]}
              />
            ) : null,
          )}
        </g>

        <g className="map-dots" aria-hidden="true">
          {points.map((stop, index) =>
            stop.markerPoint ? (
              <g
                key={stop.id}
                className={stop.id === selectedStop?.id ? "map-dot active" : "map-dot"}
                transform={`translate(${stop.markerPoint.join(",")})`}
              >
                <circle
                  className={stop.id === selectedStop?.id ? "dot-halo active" : "dot-halo"}
                  r={stop.id === selectedStop?.id ? 17 : 14}
                />
                <text y="0.5" textAnchor="middle" dominantBaseline="middle">
                  {String(index + 1).padStart(2, "0")}
                </text>
              </g>
            ) : null,
          )}
        </g>
      </svg>

      {selectedPoint ? (
        <span
          className="city-zoom-portal"
          style={{ left: selectedPoint[0], top: selectedPoint[1] }}
          aria-hidden="true"
        />
      ) : null}

      <div className="map-view-controls" aria-label="Cadrage de la carte">
        <button
          type="button"
          className={mode === "route" ? "active" : ""}
          onClick={() => changeMode("route")}
        >
          <LocateFixed size={13} /> Itinéraire
        </button>
        <button
          type="button"
          className={mode === "world" ? "active" : ""}
          onClick={() => changeMode("world")}
        >
          <Maximize2 size={13} /> Monde
        </button>
        <span className="map-view-divider" aria-hidden="true" />
        <button
          className="map-zoom-button"
          type="button"
          onClick={() => updateZoom(-1)}
          aria-label="Dézoomer la carte"
        >
          <ZoomOut size={14} />
        </button>
        <span className="map-zoom-value" aria-live="polite">{Math.round(zoom * 100)}%</span>
        <button
          className="map-zoom-button"
          type="button"
          onClick={() => updateZoom(1)}
          aria-label="Zoomer sur la carte"
        >
          <ZoomIn size={14} />
        </button>
      </div>

      <span className="map-scale" aria-hidden="true">
        <Minus size={16} /> 1 000 km
      </span>

      <div className="map-city-labels">
        {points.map((stop, index) => {
          if (!stop.markerPoint) return null;
          const [offsetX, offsetY] =
            stop.labelOffset ?? labelOffsetFor(index, stop.markerPoint, centroid, size.width < 700);
          const showInWorld = mode === "route" || stop.id === selectedStop?.id;
          return (
            <button
              key={stop.id}
              type="button"
              className={`map-city-label ${stop.id === selectedStop?.id ? "active" : ""} ${showInWorld ? "" : "world-hidden"}`}
              style={{
                left: stop.markerPoint[0],
                top: stop.markerPoint[1],
                transform: `translate(${showInWorld ? offsetX : 12}px, ${showInWorld ? offsetY : -28}px)`,
              }}
              onClick={() => onSelect(stop.id)}
              aria-label={`Étape ${index + 1}, ${stop.city}`}
            >
              <span>{String(index + 1).padStart(2, "0")}</span>
              <span>
                <strong>{stop.city}</strong>
                <small>{stop.days}</small>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
