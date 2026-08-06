import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Clock3, ExternalLink, MapPin, Navigation, TrainFront, X } from "lucide-react";
import StoryMiniMap from "./StoryMiniMap";
import DayClock from "./DayClock";
import Pronunciation from "./Pronunciation";
import photoCredits from "./data/photoCredits";

const quadrantFor = {
  ambience: "ambience",
  cuisine: "cuisine",
  monument: "monument",
};

function FoodPolaroid({ moment, speech }) {
  return (
    <figure
      className={`food-polaroid ${moment.image ? "" : "food-polaroid-blank"}`}
      style={{ "--polaroid-rotation": moment.rotation }}
    >
      {moment.image ? (
        <div
          className="food-polaroid-photo"
          style={{
            backgroundImage: `url(${moment.image})`,
            backgroundPosition: moment.crop ?? "center",
            backgroundSize: moment.crop ? "200% 200%" : "cover",
          }}
          role="img"
          aria-label={moment.title}
        />
      ) : (
        <div className="food-polaroid-photo" aria-hidden="true" />
      )}
      <figcaption>
        <span>À goûter</span>
        <strong>{moment.title}</strong>
        <small>{moment.note}</small>
        <Pronunciation
          hanzi={moment.hanzi}
          roman={moment.roman}
          syllables={moment.syllables}
          speak={moment.speak}
          lang={speech?.lang}
          label={speech?.label}
          variant="dish"
        />
      </figcaption>
    </figure>
  );
}

function creditFor(moment) {
  if (moment.credit) return moment.credit;
  const found = moment.image && photoCredits[moment.image];
  return found ? `${found.author} · ${found.license}` : null;
}

function FoodSection({ city, moments, profile, restaurant }) {
  if (!moments?.length) return null;
  const credits = [...new Set(moments.map(creditFor).filter(Boolean))];
  return (
    <section className="city-story-food" aria-label={`À table à ${city}`}>
      <header className="city-story-food-head">
        <span className="story-chapter-eyebrow">À table</span>
        <h2>Ce qu’on mange à {city}</h2>
        {profile?.food ? <p>{profile.food.text}</p> : null}
      </header>

      <div className="food-shelf">
        {moments.map((moment) => (
          <FoodPolaroid key={moment.title} moment={moment} speech={profile?.speech} />
        ))}
      </div>

      {restaurant ? <FoodTable restaurant={restaurant} city={city} /> : null}

      {credits.length ? (
        <p className="food-credits">Photographies : {credits.join(" · ")}</p>
      ) : null}
    </section>
  );
}

function FoodTable({ restaurant, city }) {
  const parts = [restaurant.name, restaurant.address];
  if (!restaurant.address.toLowerCase().includes(city.toLowerCase())) parts.push(city);
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(parts.join(", "))}`;

  return (
    <aside className="food-table" aria-label="Une table repérée">
      <div className="food-table-identity">
        <span className="food-table-eyebrow">Une table</span>
        <strong>{restaurant.name}</strong>
        <p>{restaurant.specialty}</p>
      </div>

      <div className="food-table-practical">
        <dl>
          <dt><MapPin size={13} /> Adresse</dt>
          <dd>{restaurant.address}</dd>
        </dl>
        <a
          className="food-table-link"
          href={mapsUrl}
          target="_blank"
          rel="noreferrer noopener"
        >
          Ouvrir dans Google Maps
          <ExternalLink size={14} />
        </a>
      </div>
    </aside>
  );
}

export default function CityStory({ stop, index, count, country, entry = "ambience", onClose, onNext }) {
  const story = stop;
  const profile = stop.profile;
  const entryPoi = typeof entry === "object" && entry !== null ? entry.poi : null;
  const heroQuadrant = typeof entry === "string" ? quadrantFor[entry] ?? "ambience" : "ambience";
  const storyRef = useRef(null);
  const placeRefs = useRef([]);
  const [activePoi, setActivePoi] = useState(entryPoi ?? 0);

  useLayoutEffect(() => {
    if (entryPoi == null) return;
    placeRefs.current[entryPoi]?.scrollIntoView({ block: "start" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    const root = storyRef.current;
    if (!root) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((item) => item.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActivePoi(Number(visible.target.dataset.poiIndex));
      },
      { root, rootMargin: "-24% 0px -46% 0px", threshold: [0.12, 0.3, 0.55] },
    );
    placeRefs.current.forEach((section) => section && observer.observe(section));
    return () => observer.disconnect();
  }, [story]);

  const goToPoi = (poiIndex) => {
    setActivePoi(poiIndex);
    placeRefs.current[poiIndex]?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <article ref={storyRef} className={`city-story atmosphere-${story.atmosphere}`} aria-label={`Chapitre ${stop.city}`}>
      <nav className="city-story-nav" aria-label="Navigation du chapitre">
        <button type="button" onClick={onClose}>
          <ArrowLeft size={15} /> Retour au plan
        </button>
        <span>{String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}</span>
        <button type="button" className="city-story-close" onClick={onClose} aria-label="Fermer le chapitre">
          <X size={16} />
        </button>
      </nav>

      <section className="city-story-cover">
        <img
          className={`city-story-cover-photo entry-${heroQuadrant}`}
          src={story.heroImage}
          alt={story[heroQuadrant][1]}
          fetchPriority="high"
          decoding="async"
        />
        <div className="city-story-cover-wash" aria-hidden="true" />
        <div className="city-story-title">
          <span>{stop.days}{country ? ` · ${country}` : ""}</span>
          <h1>{stop.city}</h1>
          <p>{stop.subtitle}</p>
          <Pronunciation
            hanzi={profile?.speech?.hanzi}
            roman={profile?.speech?.roman}
            syllables={profile?.speech?.syllables}
            speak={profile?.speech?.speak}
            lang={profile?.speech?.lang}
            label={profile?.speech?.label}
            variant="city"
          />
        </div>
        <span className="city-story-scroll">Défiler pour entrer dans la ville</span>
      </section>

      <section className="city-story-intro">
        <span className="story-chapter-number">{String(index + 1).padStart(2, "0")}</span>
        <div>
          <p className="story-lead">{story.intro}</p>
          <p>{stop.description}</p>
        </div>
      </section>

      <DayClock
        pois={story.pois}
        activeIndex={activePoi}
        onSelect={goToPoi}
        scrollRef={storyRef}
        dayLabel={stop.days}
      />

      <StoryMiniMap
        city={stop.city}
        story={story}
        profile={profile}
        activeIndex={activePoi}
        onSelect={goToPoi}
      />

      <div className="city-story-places">
        {story.pois.map((poi, poiIndex) => (
          <section
            className={`city-story-place ${poiIndex % 2 ? "place-reverse" : ""}`}
            data-poi-index={poiIndex}
            key={poi.name}
            ref={(element) => { placeRefs.current[poiIndex] = element; }}
          >
            <figure className="city-story-place-visual">
              <img src={poi.image ?? story.heroImage} alt={poi.name} loading={poiIndex > 0 ? "lazy" : "eager"} decoding="async" />
            </figure>
            <div className="city-story-place-copy">
              <span className="place-sequence">{String(poiIndex + 1).padStart(2, "0")} · {poi.eyebrow}</span>
              <h2
                className={[
                  (poi.title ?? poi.name).length > 24 ? "is-long-title" : "",
                  Math.max(...(poi.title ?? poi.name).split(/\s+/).map((word) => word.length)) > 12 ? "has-long-word" : "",
                ].filter(Boolean).join(" ") || undefined}
                lang="fr"
              >
                {poi.title ?? poi.name}
              </h2>
              <p className="place-description">{poi.description ?? poi.note}</p>
              <dl className="place-practical">
                <div>
                  <dt><MapPin size={13} /> Adresse</dt>
                  <dd>{poi.address}</dd>
                </div>
                <div>
                  <dt><Clock3 size={13} /> Rythme</dt>
                  <dd>{poi.timing}</dd>
                </div>
                <div>
                  <dt><Navigation size={13} /> Conseil</dt>
                  <dd>{poi.tip}</dd>
                </div>
              </dl>
            </div>
          </section>
        ))}
      </div>

      <FoodSection
        city={stop.city.split(" · ")[0]}
        moments={profile?.foodMoments}
        profile={profile}
        restaurant={story.restaurant}
      />

      <footer
        className={`city-story-next${index >= count - 1 ? " is-disabled" : ""}`}
        role={index >= count - 1 ? undefined : "button"}
        tabIndex={index >= count - 1 ? undefined : 0}
        aria-disabled={index >= count - 1 || undefined}
        onClick={index >= count - 1 ? undefined : onNext}
        onKeyDown={
          index >= count - 1
            ? undefined
            : (event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onNext();
                }
              }
        }
      >
        <span><TrainFront size={16} /> Prochain mouvement</span>
        <h2>{story.train[0]}</h2>
        <p>{story.train[2]} · {story.train[1]}</p>
        <span className="city-story-next-cta">
          {index >= count - 1 ? "Fin du parcours" : "Continuer le voyage"}
          {index < count - 1 ? <ArrowRight size={16} /> : null}
        </span>
      </footer>
    </article>
  );
}
