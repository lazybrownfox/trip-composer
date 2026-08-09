import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, BedDouble, Expand, Map, Sparkles, TrainFront, X } from "lucide-react";

// Distance de tirage (px) au-delà de laquelle on bascule d'état plutôt que de
// revenir à la position de départ — pertinent uniquement sur mobile, où la
// fiche démarre en languette au bas de l'écran.
const SHEET_DRAG_THRESHOLD = 46;

// Distance de tirage (px) balayant tout l'aperçu : au-delà, la fiche est
// visuellement pleine avant même que le doigt ne relâche.
const PEEK_DRAG_RANGE = 220;
const SHEET_COLLAPSED_HEIGHT = 58;
const SHEET_PEEK_MAX_VH = 62;

const anchorIcons = {
  sleep: BedDouble,
  signature: Sparkles,
  transport: TrainFront,
};

function AnchorList({ anchors, freeSlots }) {
  if (!anchors?.length) return null;
  return (
    <section className="place-frame" aria-label="Le cadre de l’étape">
      <header>
        <span>Le cadre</span>
        <small>
          {freeSlots} demi-journée{freeSlots > 1 ? "s" : ""} laissée{freeSlots > 1 ? "s" : ""} libre
          {freeSlots > 1 ? "s" : ""}
        </small>
      </header>
      <ul>
        {anchors.map((anchor) => {
          const Icon = anchorIcons[anchor.type] ?? Sparkles;
          return (
            <li key={anchor.type} title={anchor.note ?? undefined}>
              <Icon size={12} />
              <div>
                <small>{anchor.label}</small>
                <strong>{anchor.title}</strong>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function PlaceDetail({ image, quadrant, meta, onOpen }) {
  return (
    <button
      type="button"
      className="place-detail"
      onClick={() => onOpen(quadrant)}
      aria-label={`Ouvrir le chapitre : ${meta[1]}`}
    >
      <span
        className={`place-detail-photo quadrant-${quadrant}`}
        style={{ backgroundImage: `url(${image})`, backgroundPosition: "center", backgroundSize: "cover" }}
        role="img"
        aria-label={meta[1]}
      />
      <span>
        <small>{meta[0]}</small>
        <strong>{meta[1]}</strong>
      </span>
      <ArrowRight size={13} />
    </button>
  );
}

export default function DestinationDrawer({
  stop,
  index,
  count,
  onClose,
  onPrevious,
  onNext,
  onExplore,
  onOpenStory,
  onDiscover,
}) {
  const story = stop;
  const profile = stop.profile;
  const ambienceImage = story.pois[1]?.image ?? story.heroImage;
  const cuisineImage = profile?.foodMoments?.[0]?.image ?? story.image;
  const monumentImage = story.pois[2]?.image ?? story.pois.at(-1)?.image ?? story.heroImage;
  const trainImage = story.pois[0]?.image ?? story.heroImage;

  // Sur mobile la fiche démarre en languette au bas de l'écran (carte visible
  // au-dessus) ; on la tire vers le haut pour l'ouvrir en grand. Sans effet
  // sur desktop, où la fiche reste toujours affichée en entier.
  const [expanded, setExpanded] = useState(false);
  const [isSheetDragging, setIsSheetDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const dragRef = useRef(null);

  const handlePointerDown = (event) => {
    dragRef.current = { startY: event.clientY, moved: false };
    setIsSheetDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event) => {
    if (!dragRef.current) return;
    const delta = event.clientY - dragRef.current.startY;
    if (Math.abs(delta) > 4) dragRef.current.moved = true;
    // Ne laisse tirer que dans le sens utile : vers le haut pour ouvrir,
    // vers le bas pour réduire.
    setDragOffset(expanded ? Math.max(0, delta) : Math.min(0, delta));
  };

  const endDrag = (event) => {
    if (!dragRef.current) return;
    const { moved } = dragRef.current;
    dragRef.current = null;
    setIsSheetDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (!moved) {
      setExpanded((value) => !value);
    } else if (Math.abs(dragOffset) > SHEET_DRAG_THRESHOLD) {
      setExpanded(dragOffset < 0);
    }
    setDragOffset(0);
  };

  // Tirer la languette ne la fait pas glisser en bloc : elle grandit depuis
  // le bas et découvre son contenu au fur et à mesure, comme si on soulevait
  // un rideau, plutôt que de révéler la fiche pleine d'un coup au relâcher.
  const isPeeking = isSheetDragging && dragOffset !== 0;
  const dragProgress = isPeeking
    ? expanded
      ? Math.max(0, 1 - dragOffset / PEEK_DRAG_RANGE)
      : Math.min(1, Math.abs(dragOffset) / PEEK_DRAG_RANGE)
    : null;

  return (
    <aside
      className={`destination-drawer place-drawer${expanded ? " is-expanded" : ""}${isSheetDragging ? " is-sheet-dragging" : ""}${isPeeking ? " is-peeking" : ""}`}
      aria-label={`Découvrir ${stop.city}`}
      style={
        dragProgress !== null
          ? {
              blockSize: `calc(${SHEET_COLLAPSED_HEIGHT}px + (${SHEET_PEEK_MAX_VH}vh - ${SHEET_COLLAPSED_HEIGHT}px) * ${dragProgress})`,
              "--drag-progress": dragProgress,
            }
          : undefined
      }
    >
      <button
        type="button"
        className="drawer-handle"
        aria-expanded={expanded}
        aria-label={expanded ? "Réduire la fiche" : "Tirer pour ouvrir la fiche"}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <span className="drawer-handle-grip" aria-hidden="true" />
        <span className="drawer-handle-label">
          <strong>{stop.city}</strong>
          <small>{stop.days}</small>
        </span>
      </button>

      <div className="place-cover" style={{ backgroundImage: `url(${story.heroImage})` }}>
        <div className="place-cover-shade" aria-hidden="true" />
        <div className="place-cover-copy">
          <span>{String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}</span>
          <small>{stop.days}</small>
          <h2>{stop.city}</h2>
          <p>{stop.subtitle}</p>
        </div>
        <button className="place-explore" type="button" onClick={onExplore}>
          <Map size={14} /> Voir le plan de la ville
        </button>
      </div>

      <div className="place-drawer-content">
        <p className="place-summary">{stop.description}</p>

        <div className="place-detail-list" aria-label={`Détails ${stop.city}`}>
          <PlaceDetail image={ambienceImage} quadrant="ambience" meta={story.ambience} onOpen={onOpenStory} />
          <PlaceDetail image={cuisineImage} quadrant="cuisine" meta={story.cuisine} onOpen={onOpenStory} />
          <PlaceDetail image={monumentImage} quadrant="monument" meta={story.monument} onOpen={onOpenStory} />
        </div>

        <AnchorList anchors={stop.anchors} freeSlots={stop.freeSlots} />

        <article className="train-ticket-compact train-photo-ticket" aria-label={`Train ${story.train[0]}`}>
          <div
            className="train-ticket-photo"
            style={{ backgroundImage: `url(${trainImage})` }}
            role="img"
            aria-label={`${story.trainModel}, prochain train vers ${story.train[0]}`}
          />
          <div className="train-ticket-copy">
            <small>Prochain train</small>
            <strong>{story.trainModel}</strong>
            <p>{story.train[0]} · {story.train[1]}</p>
          </div>
          <span className="train-ticket-speed">
            <strong>{story.trainSpeed}</strong>
            <small>vitesse max.</small>
          </span>
        </article>

        <div className="drawer-stepbar">
          <button type="button" onClick={onPrevious} disabled={index === 0} aria-label="Destination précédente">
            <ArrowLeft size={13} />
          </button>
          <span>Étape {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}</span>
          <button type="button" onClick={onNext} disabled={index === count - 1} aria-label="Destination suivante">
            <ArrowRight size={13} />
          </button>
          <button type="button" className="drawer-stepbar-discover" onClick={onDiscover}>
            <Expand size={12} /> Découvrir la ville
          </button>
        </div>
      </div>

      <button type="button" className="drawer-close" onClick={onClose} aria-label="Fermer la fiche">
        <X size={15} />
      </button>
    </aside>
  );
}
