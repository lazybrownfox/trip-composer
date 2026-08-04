import { useMemo, useState } from "react";
import { ArrowLeft, RefreshCw } from "lucide-react";
import CityMap from "./CityMap";
import CityStory from "./CityStory";
import ComputingScreen from "./ComputingScreen";
import DestinationDrawer from "./DestinationDrawer";
import Planner from "./Planner";
import WorldMap from "./WorldMap";
import { buildItinerary } from "./itinerary";
import { track } from "./analytics";

export default function App() {
  const [brief, setBrief] = useState(null);
  const [pendingBrief, setPendingBrief] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [cityFocused, setCityFocused] = useState(false);
  const [storyEntry, setStoryEntry] = useState(null);
  const [cityOrigin, setCityOrigin] = useState({ x: 720, y: 450 });

  const itinerary = useMemo(
    () => (brief ? buildItinerary(brief.destination, brief) : null),
    [brief],
  );

  const pendingItinerary = useMemo(
    () => (pendingBrief ? buildItinerary(pendingBrief.destination, pendingBrief) : null),
    [pendingBrief],
  );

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
    // Le moment qui compte : deux réponses ont produit un itinéraire. On mesure la
    // forme du voyage demandé, jamais qui l'a demandé.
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
    const nextIndex = Math.min(Math.max(selectedIndex + direction, 0), stops.length - 1);
    setSelectedId(stops[nextIndex].id);
    setCityFocused(false);
  };

  const selectMapStop = (id) => {
    setSelectedId(id);
    setDrawerOpen(true);
    setCityFocused(false);
  };

  const openCity = () => {
    setCityFocused(true);
    track("ville_ouverte", { pays: destination.country, ville: selectedStop.city });
  };

  const openStory = (entry) => {
    setStoryEntry(entry);
    track("chapitre_ouvert", { ville: selectedStop.city, entree: entry });
  };

  const continueStory = () => {
    if (selectedIndex >= stops.length - 1) return;
    setSelectedId(stops[selectedIndex + 1].id);
    setStoryEntry(null);
    setDrawerOpen(true);
    setCityFocused(true);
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
            key={`${selectedStop.id}-${storyEntry}`}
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
