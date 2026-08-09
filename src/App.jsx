import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, TrainFront } from "lucide-react";
import CityMap, { ENTRY_DURATION } from "./CityMap";
import CityStory from "./CityStory";
import ComputingScreen from "./ComputingScreen";
import DestinationDrawer from "./DestinationDrawer";
import Planner from "./Planner";
import WorldMap from "./WorldMap";
import { buildItinerary } from "./itinerary";
import { track } from "./analytics";

// Durée pendant laquelle la carte du monde reste affichée, avec l'arc animé
// entre les deux villes, avant d'entrer automatiquement dans la suivante.
const TRANSIT_DURATION = 3700;

// `entry` identifie le point d'entrée du récit : soit une ambiance nommée
// ("ambience" | "cuisine" | "monument"), soit un POI précis ({ poi: N })
// quand on ouvre le récit depuis sa carte polaroid sur le plan.
const entryKey = (entry) => (typeof entry === "string" ? entry : `poi-${entry?.poi}`);

export default function App() {
  const [brief, setBrief] = useState(null);
  const [pendingBrief, setPendingBrief] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [cityFocused, setCityFocused] = useState(false);
  const [storyEntry, setStoryEntry] = useState(null);
  const [cityOrigin, setCityOrigin] = useState({ x: 720, y: 450 });
  const [transit, setTransit] = useState(null);

  const itinerary = useMemo(
    () => (brief ? buildItinerary(brief.destination, brief) : null),
    [brief],
  );

  const pendingItinerary = useMemo(
    () => (pendingBrief ? buildItinerary(pendingBrief.destination, pendingBrief) : null),
    [pendingBrief],
  );

  // Laisse la carte rejouer la transition (recentrage + arc animé) entre les
  // deux villes avant d'entrer automatiquement dans la suivante. Placé avant
  // le retour anticipé (pas d'itinéraire ⇒ <Planner/>) pour respecter les
  // Rules of Hooks : un hook ne peut pas apparaître après un return
  // conditionnel, sous peine de désynchroniser l'ordre des hooks entre rendus.
  useEffect(() => {
    if (!transit) return undefined;
    const timer = window.setTimeout(() => {
      setCityFocused(true);
      setDrawerOpen(true);
      setTransit(null);
    }, TRANSIT_DURATION);
    return () => window.clearTimeout(timer);
  }, [transit]);

  const compose = (nextBrief) => {
    setPendingBrief(nextBrief);
  };

  const finishCompose = () => {
    setBrief(pendingBrief);
    setSelectedId(pendingItinerary?.stops[0]?.id ?? null);
    setDrawerOpen(true);
    setCityFocused(false);
    setStoryEntry(null);
    setPendingBrief(null);
    track("itineraire_compose", {
      pays: pendingBrief.destination.country,
      cadrage: pendingBrief.focus ?? null,
      jours: pendingItinerary?.days,
      etapes: pendingItinerary?.stops.length,
      rythme: pendingBrief.pace,
    });
  };

  // Preload the destination map behind the computing screen (keyed identically to the
  // final render) so the reveal swaps in an already-laid-out map instead of a fresh,
  // briefly-unsized one.
  const activeBrief = itinerary ? brief : pendingBrief;
  const activeItinerary = itinerary ?? pendingItinerary;

  if (!activeItinerary) {
    return <Planner onCompose={compose} />;
  }

  const { stops, destination } = activeItinerary;
  const selectedStop = stops.find((stop) => stop.id === selectedId) ?? stops[0];
  const selectedIndex = stops.findIndex((stop) => stop.id === selectedStop.id);

  const moveSelection = (direction) => {
    if (transit) return;
    const nextIndex = Math.min(Math.max(selectedIndex + direction, 0), stops.length - 1);
    setSelectedId(stops[nextIndex].id);
    setCityFocused(false);
  };

  const selectMapStop = (id) => {
    if (transit) return;
    const nextStop = stops.find((stop) => stop.id === id);
    setSelectedId(id);
    setDrawerOpen(true);
    setCityFocused(false);
    if (nextStop && nextStop.id !== selectedStop.id) {
      track("etape_selectionnee", {
        pays: destination.country,
        ville: nextStop.city,
        position: stops.findIndex((stop) => stop.id === id) + 1,
      });
    }
  };

  const openCity = () => {
    setCityFocused(true);
    track("ville_ouverte", { pays: destination.country, ville: selectedStop.city });
  };

  const openStory = (entry) => {
    setStoryEntry(entry);
    track("chapitre_ouvert", { ville: selectedStop.city, entree: entryKey(entry) });
  };

  // Raccourci « Découvrir la ville » : on rejoue le même plongeon dans la
  // carte que « Voir le plan de la ville », puis on enchaîne automatiquement
  // sur le récit une fois ce plongeon terminé, plutôt que d'y sauter à cru.
  const discoverCity = () => {
    if (transit) return;
    setCityFocused(true);
    track("ville_ouverte", { pays: destination.country, ville: selectedStop.city, via: "decouvrir" });
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(() => openStory("ambience"), reduceMotion ? 0 : ENTRY_DURATION);
  };

  const continueStory = () => {
    if (transit || selectedIndex >= stops.length - 1) return;
    const fromStop = selectedStop;
    const nextStop = stops[selectedIndex + 1];
    setStoryEntry(null);
    setDrawerOpen(false);
    setCityFocused(false);
    setSelectedId(nextStop.id);
    setTransit({ from: fromStop, to: nextStop });
    track("etape_suivante", {
      pays: destination.country,
      ville_depart: fromStop.city,
      ville_arrivee: nextStop.city,
      position_arrivee: selectedIndex + 2,
    });
  };

  const focusName = activeBrief.focus
    ? destination.regions?.find((region) => region.id === activeBrief.focus)?.name
    : null;

  return (
    <>
      <main className={`map-only-app${itinerary ? "" : " is-preloading"}`}>
        {itinerary ? (
          <header className="topbar">
            <a className="brand" href="#top" aria-label="Retour à la carte">
              <span className="seal" aria-hidden="true">{destination.seal}</span>
              <span>
                <strong>{focusName ?? destination.country}</strong>
                <small>
                  {itinerary.days} jours · {stops.length} étape{stops.length > 1 ? "s" : ""}
                </small>
              </span>
            </a>
            <div className="topbar-actions">
              <button type="button" onClick={() => setBrief(null)}>
                <ArrowLeft size={13} /> Changer de voyage
              </button>
            </div>
          </header>
        ) : null}

        <section
          className={`hero map-hero ${drawerOpen ? "story-open" : ""} ${cityFocused ? "city-focused" : ""}`}
          id="top"
        >
          <WorldMap
            key={`${destination.id}-${activeBrief.focus ?? "all"}-${activeItinerary.days}-${activeBrief.pace}`}
            stops={stops}
            destination={destination}
            selectedStop={selectedStop}
            onSelect={itinerary ? selectMapStop : undefined}
            panelOpen={itinerary ? drawerOpen : false}
            cityFocused={itinerary ? cityFocused : false}
            onOriginChange={setCityOrigin}
          />

          {transit ? (
            <div className="transit-label" aria-live="polite">
              <TrainFront size={13} />
              <span>{transit.from.city.split(" · ")[0]} → {transit.to.city.split(" · ")[0]}</span>
            </div>
          ) : null}

          {itinerary && cityFocused ? (
            <CityMap
              key={selectedStop.id}
              stop={selectedStop}
              index={selectedIndex}
              onExit={() => setCityFocused(false)}
              onOpenStory={openStory}
              origin={cityOrigin}
            />
          ) : null}

          {itinerary ? (
            <>
              <div className="map-selection" aria-live="polite">
                <span>{String(selectedIndex + 1).padStart(2, "0")}</span>
                <div>
                  <small>{selectedStop.days}</small>
                  <strong>{selectedStop.city}</strong>
                  <p>{selectedStop.subtitle}</p>
                </div>
              </div>

              <div className="hero-rail" aria-label="Progression du voyage">
                {stops.map((stop, index) => (
                  <button
                    key={stop.id}
                    type="button"
                    className={stop.id === selectedStop.id ? "active" : ""}
                    onClick={() => selectMapStop(stop.id)}
                    aria-label={`Voir ${stop.city}`}
                  >
                    <span>{index + 1}</span>
                    <small>{stop.city.split(" · ")[0]}</small>
                  </button>
                ))}
              </div>

              {drawerOpen && !cityFocused ? (
                <DestinationDrawer
                  key={selectedStop.id}
                  stop={selectedStop}
                  index={selectedIndex}
                  count={stops.length}
                  onClose={() => setDrawerOpen(false)}
                  onPrevious={() => moveSelection(-1)}
                  onNext={() => moveSelection(1)}
                  onExplore={openCity}
                  onOpenStory={openStory}
                  onDiscover={discoverCity}
                />
              ) : !cityFocused ? (
                <button className="drawer-reopen" type="button" onClick={() => setDrawerOpen(true)}>
                  Découvrir {selectedStop.city}
                </button>
              ) : null}
            </>
          ) : null}
        </section>

        {itinerary && storyEntry ? (
          <CityStory
            key={`${selectedStop.id}-${entryKey(storyEntry)}`}
            stop={selectedStop}
            index={selectedIndex}
            count={stops.length}
            country={focusName ?? destination.country}
            entry={storyEntry}
            onClose={() => setStoryEntry(null)}
            onNext={continueStory}
          />
        ) : null}
      </main>

      {!itinerary ? (
        <>
          <Planner onCompose={compose} />
          {pendingBrief && pendingItinerary ? (
            <ComputingScreen
              itinerary={pendingItinerary}
              destination={pendingBrief.destination}
              onDone={finishCompose}
            />
          ) : null}
        </>
      ) : null}
    </>
  );
}
