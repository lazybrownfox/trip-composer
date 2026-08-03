import { useEffect, useMemo, useRef, useState } from "react";

const TILE_SIZE = 256;

function toWorld([latitude, longitude], zoom) {
  const scale = TILE_SIZE * 2 ** zoom;
  const sine = Math.min(Math.max(Math.sin((latitude * Math.PI) / 180), -0.9999), 0.9999);
  return {
    x: ((longitude + 180) / 360) * scale,
    y: (0.5 - Math.log((1 + sine) / (1 - sine)) / (4 * Math.PI)) * scale,
  };
}

export default function StoryMiniMap({ city, story, profile, activeIndex = 0, onSelect }) {
  const mapRef = useRef(null);
  const [size, setSize] = useState({ width: 310, height: 176 });

  useEffect(() => {
    const element = mapRef.current;
    if (!element) return undefined;
    const observer = new ResizeObserver(([entry]) => {
      setSize({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const { tiles, points, zoom } = useMemo(() => {
    const nextZoom = Math.min(Math.max(story.cityZoom + 2, 11), 15);
    const projected = story.pois.map((poi) => ({ ...poi, ...toWorld(poi.coordinates, nextZoom) }));
    const activePoint = projected[activeIndex] ?? projected[0];
    const centerWorld = { x: activePoint.x, y: activePoint.y };
    const left = centerWorld.x - size.width / 2;
    const top = centerWorld.y - size.height / 2;
    const tileCount = 2 ** nextZoom;
    const minX = Math.floor(left / TILE_SIZE) - 1;
    const maxX = Math.floor((left + size.width) / TILE_SIZE) + 1;
    const minY = Math.max(0, Math.floor(top / TILE_SIZE) - 1);
    const maxY = Math.min(tileCount - 1, Math.floor((top + size.height) / TILE_SIZE) + 1);
    const nextTiles = [];

    for (let tileY = minY; tileY <= maxY; tileY += 1) {
      for (let tileX = minX; tileX <= maxX; tileX += 1) {
        const wrappedX = ((tileX % tileCount) + tileCount) % tileCount;
        nextTiles.push({
          key: `${nextZoom}-${tileX}-${tileY}`,
          url: `https://a.basemaps.cartocdn.com/light_nolabels/${nextZoom}/${wrappedX}/${tileY}.png`,
          left: tileX * TILE_SIZE - left,
          top: tileY * TILE_SIZE - top,
        });
      }
    }

    return {
      tiles: nextTiles,
      points: projected.map((point) => ({
        ...point,
        left: point.x - centerWorld.x + size.width / 2,
        top: point.y - centerWorld.y + size.height / 2,
      })),
      zoom: nextZoom,
    };
  }, [activeIndex, size, story]);

  return (
    <aside className="story-map-dock" aria-label={`Plan fixe de ${city}`}>
      <header>
        <span>Plan de {city}</span>
        <small>Repère {String(activeIndex + 1).padStart(2, "0")} · z{zoom}</small>
      </header>
      <div className="story-mini-map" ref={mapRef} aria-label={`Points d'intérêt de ${city}`}>
        <div className="story-mini-map-tiles" key={`${activeIndex}-${zoom}`} aria-hidden="true">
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
        {points.map((point, pointIndex) => (
          <button
            type="button"
            key={point.name}
            className={`story-mini-map-point ${pointIndex === activeIndex ? "active" : ""}`}
            style={{ left: point.left, top: point.top }}
            title={point.name}
            onClick={() => onSelect?.(pointIndex)}
            aria-label={`Aller à ${point.name}`}
          >
            {String(pointIndex + 1).padStart(2, "0")}
          </button>
        ))}
        <small>© OpenStreetMap · CARTO</small>
      </div>
      <ol className="story-map-dock-legend">
        {story.pois.map((poi, poiIndex) => (
          <li key={poi.name} className={poiIndex === activeIndex ? "active" : ""}>
            <button type="button" onClick={() => onSelect?.(poiIndex)} aria-current={poiIndex === activeIndex ? "location" : undefined}>
              <span>{String(poiIndex + 1).padStart(2, "0")}</span>
              <strong>{poi.name}</strong>
            </button>
          </li>
        ))}
      </ol>
      {profile ? (
        <section className="story-city-profile" aria-label={`Portrait de ${city}`}>
          <header>
            <span>Portrait de la ville</span>
          </header>
            <div className="story-city-population">
              <strong>{profile.population}</strong>
              <span>habitants</span>
          </div>
          <article className="story-city-history">
            <span>{profile.history.year}</span>
            <p>{profile.history.text}</p>
          </article>
            <article className="story-city-local">
              <small>{profile.local.label}</small>
              <strong>{profile.local.title}</strong>
            </article>
        </section>
      ) : null}
    </aside>
  );
}
