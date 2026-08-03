import { useMemo, useState } from "react";
import { ArrowRight, Compass, Minus, Plus, Shuffle } from "lucide-react";
import PlannerMap from "./PlannerMap";
import Changelog from "./Changelog";
import changelog from "./data/changelog";
import { destinations, regionsOf } from "./data";
import { buildItinerary, paces } from "./itinerary";

const presets = [
  { label: "Un week-end", days: 3 },
  { label: "Cinq jours", days: 5 },
  { label: "Une semaine", days: 7 },
  { label: "Dix jours", days: 10 },
  { label: "Deux semaines", days: 14 },
];

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

export default function Planner({ onCompose }) {
  const [destination, setDestination] = useState(null);
  const [focus, setFocus] = useState(null);
  const [days, setDays] = useState(7);
  const [pace, setPace] = useState("equilibre");
  const [changelogOpen, setChangelogOpen] = useState(false);

  const regions = destination ? regionsOf(destination) : [];

  const preview = useMemo(() => {
    if (!destination) return null;
    return buildItinerary(destination, { days, pace, focus });
  }, [days, destination, focus, pace]);

  const chooseDestination = (next) => {
    setDestination(next);
    setFocus(null);
  };

  const surpriseMe = () => {
    const next = pickRandom(destinations);
    const regionList = regionsOf(next);
    const nextFocus = Math.random() > 0.55 && regionList.length ? pickRandom(regionList).id : null;
    setDestination(next);
    setFocus(nextFocus);
    setDays(pickRandom(presets).days);
    setPace(pickRandom(paces).id);
  };

  const focusName = focus ? regions.find((region) => region.id === focus)?.name : null;

  return (
    <main className="planner" id="top">
      <PlannerMap
        selectedId={destination?.countryId ?? null}
        focus={focus}
        onSelect={chooseDestination}
      />

      <header className="planner-brand">
        <span className="seal" aria-hidden="true">
          <Compass size={17} />
        </span>
        <span>
          <strong>Roote</strong>
          <small>Le cadre du voyage, pas le programme</small>
        </span>
      </header>

      <section className="planner-panel" aria-label="Composer un itinéraire">
        <div className="planner-panel-head">
          <span className="planner-step">01 · Le lieu</span>
          <h1>Où voulez-vous vous perdre&nbsp;?</h1>
          <p>
            Choisissez un pays sur la carte, donnez une durée. Roote pose les étapes, les
            liaisons et deux ou trois ancres par ville — le reste vous appartient.
          </p>
        </div>

        <div className="planner-countries-list" role="group" aria-label="Pays disponibles">
          {destinations.map((item) => (
            <button
              key={item.id}
              type="button"
              className={item.id === destination?.id ? "active" : ""}
              onClick={() => chooseDestination(item)}
            >
              <span aria-hidden="true">{item.seal}</span>
              {item.country}
            </button>
          ))}
          <button type="button" className="planner-shuffle" onClick={surpriseMe}>
            <Shuffle size={13} /> Au hasard
          </button>
        </div>

        {destination ? (
          <>
            {regions.length ? (
              <div className="planner-field">
                <span className="planner-step">02 · Le cadrage</span>
                <div className="planner-chips" role="group" aria-label="Région">
                  <button
                    type="button"
                    className={focus ? "" : "active"}
                    onClick={() => setFocus(null)}
                  >
                    Tout le pays
                  </button>
                  {regions.map((region) => (
                    <button
                      key={region.id}
                      type="button"
                      className={focus === region.id ? "active" : ""}
                      onClick={() => setFocus(region.id)}
                    >
                      {region.name}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="planner-field">
              <span className="planner-step">{regions.length ? "03" : "02"} · La durée</span>
              <div className="planner-duration">
                <button
                  type="button"
                  onClick={() => setDays((value) => Math.max(1, value - 1))}
                  aria-label="Un jour de moins"
                >
                  <Minus size={14} />
                </button>
                <strong>
                  {days}
                  <small>jour{days > 1 ? "s" : ""}</small>
                </strong>
                <button
                  type="button"
                  onClick={() => setDays((value) => Math.min(28, value + 1))}
                  aria-label="Un jour de plus"
                >
                  <Plus size={14} />
                </button>
              </div>
              <div className="planner-chips" role="group" aria-label="Durées courantes">
                {presets.map((preset) => (
                  <button
                    key={preset.days}
                    type="button"
                    className={days === preset.days ? "active" : ""}
                    onClick={() => setDays(preset.days)}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="planner-field">
              <span className="planner-step">{regions.length ? "04" : "03"} · Le rythme</span>
              <div className="planner-chips" role="group" aria-label="Rythme du voyage">
                {paces.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={pace === item.id ? "active" : ""}
                    onClick={() => setPace(item.id)}
                    title={item.note}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {preview ? (
              <div className="planner-preview" aria-live="polite">
                <p className="planner-preview-line">
                  <strong>{focusName ?? destination.country}</strong> · {days} jours ·{" "}
                  {preview.stops.length} étape{preview.stops.length > 1 ? "s" : ""}
                  {preview.totalDistance ? ` · ${preview.totalDistance.toLocaleString("fr-FR")} km` : ""}
                </p>
                <p className="planner-preview-route">
                  {preview.stops.map((stop) => stop.city.split(" · ")[0]).join(" → ")}
                </p>
                <p className="planner-preview-free">
                  {preview.freeSlots} demi-journée{preview.freeSlots > 1 ? "s" : ""} laissée
                  {preview.freeSlots > 1 ? "s" : ""} volontairement libre
                  {preview.freeSlots > 1 ? "s" : ""}.
                </p>
                {preview.assessment.level !== "ok" ? (
                  <p className={`planner-warning level-${preview.assessment.level}`}>
                    {preview.assessment.message}
                  </p>
                ) : null}
              </div>
            ) : null}

            <button
              type="button"
              className="planner-submit"
              onClick={() => onCompose({ destination, days, pace, focus })}
              disabled={preview?.assessment.level === "irrealiste"}
            >
              Composer l’itinéraire <ArrowRight size={16} />
            </button>
          </>
        ) : (
          <p className="planner-empty">
            Quatre pays sont balisés pour l’instant. Cliquez-en un sur la carte, ou laissez
            le hasard décider.
          </p>
        )}
      </section>

      <button type="button" className="planner-changelog-link" onClick={() => setChangelogOpen(true)}>
        Journal des versions · v{changelog[0].version}
      </button>
      {changelogOpen ? <Changelog onClose={() => setChangelogOpen(false)} /> : null}
    </main>
  );
}
