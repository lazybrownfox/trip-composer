import { ArrowLeft, ArrowRight, BedDouble, Map, Sparkles, TrainFront, X } from "lucide-react";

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
}) {
  const story = stop;
  const profile = stop.profile;
  const ambienceImage = story.pois[1]?.image ?? story.heroImage;
  const cuisineImage = profile?.foodMoments?.[0]?.image ?? story.image;
  const monumentImage = story.pois[2]?.image ?? story.pois.at(-1)?.image ?? story.heroImage;
  const trainImage = story.pois[0]?.image ?? story.heroImage;

  return (
    <aside className="destination-drawer place-drawer" aria-label={`Découvrir ${stop.city}`}>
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
        <div className="place-drawer-topline">
          <span>Étape {String(index + 1).padStart(2, "0")}</span>
          <div className="drawer-nav">
            <button type="button" onClick={onPrevious} disabled={index === 0} aria-label="Destination précédente">
              <ArrowLeft size={14} />
            </button>
            <button type="button" onClick={onNext} disabled={index === count - 1} aria-label="Destination suivante">
              <ArrowRight size={14} />
            </button>
          </div>
        </div>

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
      </div>

      <button type="button" className="drawer-close" onClick={onClose} aria-label="Fermer la fiche">
        <X size={15} />
      </button>
    </aside>
  );
}
