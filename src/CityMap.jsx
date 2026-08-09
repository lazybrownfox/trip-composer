import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, BookOpen, LocateFixed, MapPin, Minus, Plus } from "lucide-react";
import { track } from "./analytics";

const TILE_SIZE = 256;

// L'entrée dans une ville doit se lire comme un zoom réel qui continue de
// plonger depuis la carte du monde (ciel → terre), jamais l'inverse : on
// démarre le vrai niveau de zoom de la carte plus bas (vue large, "vue du
// ciel") puis on remonte vers le cadrage final. Comme il s'agit du niveau de
// zoom réel (et pas d'un `transform: scale` cosmétique), les tuiles couvrent
// toujours tout le cadre — jamais de rectangle qui flotte plus petit que
// l'écran.
const ENTRY_ZOOM_DROP = 2.6;
export const ENTRY_DURATION = 1800;
const easeOutCubic = (t) => 1 - (1 - t) ** 3;

// Distance minimale (px) entre deux centres de pin avant qu'ils ne se
// chevauchent visuellement (32px de diamètre + son halo) : en dessous, un lieu
// devient entièrement caché derrière son voisin et impossible à cliquer
// individuellement. On les écarte en éventail, à la manière d'un clustering
// de carte, plutôt que de les laisser s'empiler.
const MIN_POI_SPACING = 42;

function spreadOverlappingPois(points, minDist = MIN_POI_SPACING) {
  const spread = points.map((point) => ({ ...point }));
  for (let pass = 0; pass < 6; pass += 1) {
    let moved = false;
    for (let i = 0; i < spread.length; i += 1) {
      for (let j = i + 1; j < spread.length; j += 1) {
        const a = spread[i];
        const b = spread[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);
        if (dist >= minDist) continue;
        // Deux lieux à la même coordonnée exacte n'ont pas de direction
        // naturelle pour s'écarter : on en choisit une fixe plutôt que de
        // dépendre d'un axe nul.
        const [ux, uy] = dist > 0.5 ? [dx / dist, dy / dist] : [0.7071, -0.7071];
        const push = (minDist - dist) / 2;
        a.x -= ux * push;
        a.y -= uy * push;
        b.x += ux * push;
        b.y += uy * push;
        moved = true;
      }
    }
    if (!moved) break;
  }
  return spread;
}

// Les points d'intérêt n'apparaissent qu'une fois le zoom d'entrée posé, un
// par un, plutôt que tous en même temps dès le premier rendu.
const POI_REVEAL_STAGGER = 90;

function toWorld([latitude, longitude], zoom) {
  const scale = TILE_SIZE * 2 ** zoom;
  const sine = Math.min(Math.max(Math.sin((latitude * Math.PI) / 180), -0.9999), 0.9999);
  return {
    x: ((longitude + 180) / 360) * scale,
    y: (0.5 - Math.log((1 + sine) / (1 - sine)) / (4 * Math.PI)) * scale,
  };
}

function toCoordinates({ x, y }, zoom) {
  const scale = TILE_SIZE * 2 ** zoom;
  const longitude = (x / scale) * 360 - 180;
  const mercator = Math.PI - (2 * Math.PI * y) / scale;
  const latitude = (180 / Math.PI) * Math.atan(Math.sinh(mercator));
  return [latitude, longitude];
}

// Fits the view to every POI of the chapter, the way Leaflet's fitBounds would,
// instead of relying on the hand-picked center/zoom recorded per city.
function fitPois(pois, size, fallback) {
  if (!pois?.length) return fallback;
  const lats = pois.map((poi) => poi.coordinates[0]);
  const lons = pois.map((poi) => poi.coordinates[1]);
  const north = Math.max(...lats);
  const south = Math.min(...lats);
  const east = Math.max(...lons);
  const west = Math.min(...lons);

  const paddingX = Math.max(size.width * 0.24, 80);
  const paddingY = Math.max(size.height * 0.18, 80);
  const availWidth = Math.max(size.width - paddingX * 2, 160);
  const availHeight = Math.max(size.height - paddingY * 2, 160);

  let zoom = 15;
  for (; zoom > 9; zoom -= 1) {
    const nw = toWorld([north, west], zoom);
    const se = toWorld([south, east], zoom);
    if (se.x - nw.x <= availWidth && se.y - nw.y <= availHeight) break;
  }

  const nw = toWorld([north, west], zoom);
  const se = toWorld([south, east], zoom);
  const center = toCoordinates({ x: (nw.x + se.x) / 2, y: (nw.y + se.y) / 2 }, zoom);
  return { center, zoom };
}

export default function CityMap({ stop, index, onExit, onOpenStory, origin }) {
  const canvasRef = useRef(null);
  const dragRef = useRef(null);
  const layerRef = useRef(null);
  const story = stop;
  const [size, setSize] = useState({ width: 1440, height: 900 });
  const initialView = useMemo(
    () => fitPois(story.pois, size, { center: story.center, zoom: story.cityZoom }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [story],
  );
  const [center, setCenter] = useState(initialView.center);
  const [zoom, setZoom] = useState(() => {
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    return reduceMotion ? initialView.zoom : Math.max(initialView.zoom - ENTRY_ZOOM_DROP, 4);
  });
  const [dragging, setDragging] = useState(false);
  const [poisRevealed, setPoisRevealed] = useState(false);

  useEffect(() => {
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      setPoisRevealed(true);
      return undefined;
    }
    const targetZoom = initialView.zoom;
    const startZoom = Math.max(targetZoom - ENTRY_ZOOM_DROP, 4);
    const start = performance.now();
    let frame;
    const tick = (now) => {
      const progress = Math.min((now - start) / ENTRY_DURATION, 1);
      setZoom(startZoom + (targetZoom - startZoom) * easeOutCubic(progress));
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        setPoisRevealed(true);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const element = canvasRef.current;
    if (!element) return undefined;
    const observer = new ResizeObserver(([entry]) => {
      setSize({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const section = layerRef.current;
    if (!section) return undefined;
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        track("ville_ouverte_scrolled");
        observer.disconnect(); // ne déclencher qu'une fois
      }
    });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  // Le zoom lui-même est continu (cf. `changeZoom`) pour un ressenti fin et
  // doux, mais les tuiles ne sont chargées qu'aux niveaux entiers du serveur.
  // L'écart entre le zoom réel et ce niveau entier est comblé par un simple
  // transform CSS (scaleFactor), animé en douceur — technique standard des
  // cartes à tuiles (Leaflet, Google Maps) pour un zoom fluide.
  const tileZoom = Math.round(zoom);
  const scaleFactor = 2 ** (zoom - tileZoom);

  const { tiles, poiPoints } = useMemo(() => {
    const centerWorld = toWorld(center, zoom);
    const tileCenterWorld = toWorld(center, tileZoom);
    const left = tileCenterWorld.x - size.width / 2;
    const top = tileCenterWorld.y - size.height / 2;
    const tileCount = 2 ** tileZoom;
    // Marge élargie : à mi-chemin entre deux niveaux, la mise à l'échelle
    // visuelle peut découvrir un peu plus que le cadre initial.
    const margin = 2;
    const minX = Math.floor(left / TILE_SIZE) - margin;
    const maxX = Math.floor((left + size.width) / TILE_SIZE) + margin;
    const minY = Math.max(0, Math.floor(top / TILE_SIZE) - margin);
    const maxY = Math.min(tileCount - 1, Math.floor((top + size.height) / TILE_SIZE) + margin);
    const nextTiles = [];

    for (let tileY = minY; tileY <= maxY; tileY += 1) {
      for (let tileX = minX; tileX <= maxX; tileX += 1) {
        const wrappedX = ((tileX % tileCount) + tileCount) % tileCount;
        nextTiles.push({
          key: `${tileZoom}-${tileX}-${tileY}`,
          url: `https://a.basemaps.cartocdn.com/light_nolabels/${tileZoom}/${wrappedX}/${tileY}.png`,
          left: tileX * TILE_SIZE - left,
          top: tileY * TILE_SIZE - top,
        });
      }
    }

    const rawPoiPoints = story.pois.map((poi) => {
      const world = toWorld(poi.coordinates, zoom);
      return {
        ...poi,
        x: world.x - centerWorld.x + size.width / 2,
        y: world.y - centerWorld.y + size.height / 2,
      };
    });

    return {
      tiles: nextTiles,
      poiPoints: spreadOverlappingPois(rawPoiPoints),
    };
  }, [center, size, story, zoom, tileZoom]);

  const startDrag = (event) => {
    if (event.button !== 0) return;
    dragRef.current = {
      x: event.clientX,
      y: event.clientY,
      centerWorld: toWorld(center, zoom),
    };
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const moveDrag = (event) => {
    if (!dragRef.current) return;
    const world = {
      x: dragRef.current.centerWorld.x - (event.clientX - dragRef.current.x),
      y: dragRef.current.centerWorld.y - (event.clientY - dragRef.current.y),
    };
    setCenter(toCoordinates(world, zoom));
  };

  const stopDrag = (event) => {
    if (!dragRef.current) return;
    dragRef.current = null;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const changeZoom = (delta) => {
    setZoom((current) => {
      const next = Math.min(Math.max(current + delta, 4), 18);
      return Math.round(next * 100) / 100;
    });
  };

  const resetView = () => {
    const fit = fitPois(story.pois, size, { center: story.center, zoom: story.cityZoom });
    setCenter([...fit.center]);
    setZoom(fit.zoom);
  };

  return (
    <section
      ref={layerRef}
      className={`city-map-layer atmosphere-${story.atmosphere}`}
      aria-label={`Plan de ${stop.city}`}
      style={{
        "--city-entry-x": `${origin?.x ?? size.width / 2}px`,
        "--city-entry-y": `${origin?.y ?? size.height / 2}px`,
      }}
    >
      <div
        className={`city-map-canvas ${dragging ? "is-dragging" : ""}`}
        ref={canvasRef}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={stopDrag}
        onPointerCancel={stopDrag}
        onWheel={(event) => {
          event.preventDefault();
          // Pas fin proportionnel au geste (molette ou trackpad) plutôt qu'un
          // saut d'un niveau de tuile entier à chaque cran.
          const step = Math.min(Math.abs(event.deltaY) / 320, 0.6);
          changeZoom(event.deltaY < 0 ? step : -step);
        }}
      >
        <div
          className="city-map-tiles"
          aria-hidden="true"
          style={{ transform: `scale(${scaleFactor})` }}
        >
          {tiles.map((tile) => (
            <img
              key={tile.key}
              src={tile.url}
              alt=""
              draggable="false"
              style={{ left: tile.left, top: tile.top }}
            />
          ))}
        </div>
        <div className={`city-map-pois ${poisRevealed ? "is-ready" : ""}`}>
          {poiPoints.map((poi, poiIndex) => (
            <div
              className={`city-map-poi poi-${poiIndex + 1}`}
              key={poi.name}
              style={{ left: poi.x, top: poi.y, "--poi-delay": `${poiIndex * POI_REVEAL_STAGGER}ms` }}
            >
              <span>{String(poiIndex + 1).padStart(2, "0")}</span>
              <button
                type="button"
                className="city-map-poi-card"
                onClick={() => onOpenStory({ poi: poiIndex })}
                aria-label={`Ouvrir le chapitre : ${poi.title ?? poi.name}`}
              >
                <span
                  className="city-map-poi-photo"
                  style={{ backgroundImage: `url(${poi.image ?? story.heroImage})` }}
                  role="img"
                  aria-label={poi.title ?? poi.name}
                />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="city-map-vignette" aria-hidden="true" />
      <div className="city-map-fog" aria-hidden="true" />

      <div className="city-map-zoom" aria-label="Zoom du plan">
        <button type="button" onClick={() => changeZoom(1)} aria-label="Zoomer"><Plus size={15} /></button>
        <span>{Math.round(zoom)}</span>
        <button type="button" onClick={() => changeZoom(-1)} aria-label="Dézoomer"><Minus size={15} /></button>
        <button className="city-map-reset" type="button" onClick={resetView}>
          <LocateFixed size={14} /> Recentrer
        </button>
      </div>

      <header className="city-map-heading">
        <button type="button" onClick={onExit} className="city-map-back">
          <ArrowLeft size={15} /> Itinéraire
        </button>
        <span>Étape {String(index + 1).padStart(2, "0")}</span>
        <h1>{stop.city}</h1>
        <p>{story.intro}</p>
      </header>

      <aside className="city-map-index" aria-label="Lieux du chapitre">
        <div className="city-map-index-title">
          <MapPin size={14} />
          <span>Le plan de la ville</span>
        </div>
        <ol>
          {story.pois.map((poi, poiIndex) => (
            <li key={poi.name}>
              <button
                type="button"
                onClick={() => onOpenStory({ poi: poiIndex })}
                aria-label={`Ouvrir le chapitre : ${poi.title ?? poi.name}`}
              >
                <span>{String(poiIndex + 1).padStart(2, "0")}</span>
                <div>
                  <strong>{poi.name}</strong>
                  <small>{poi.note}</small>
                </div>
              </button>
            </li>
          ))}
        </ol>
        <button type="button" className="city-story-cta" onClick={() => onOpenStory("ambience")}>
          <BookOpen size={15} /> Découvrir la ville
        </button>
        <small className="city-map-credit">© OpenStreetMap · CARTO</small>
      </aside>
    </section>
  );
}
