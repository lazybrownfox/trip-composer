import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Volume2 } from "lucide-react";
import { pronunciationAudio, pronunciationIPA } from "./pronunciationAudio";
import { track } from "./analytics";

// Deux façons de dire un nom, dans cet ordre :
//   1. un clip pré-rendu par Piper (moteur neuronal local, cf.
//      scripts/build-pronunciation.mjs) — naturel et identique sur toute machine ;
//   2. à défaut, la synthèse vocale du navigateur, qui sonne mécanique mais
//      couvre ce que Piper ne sait pas dire — à ce jour le cantonais.
// Dans les deux cas : aucune clé d'API, aucun appel réseau à l'exécution.
const synth = typeof window === "undefined" ? null : window.speechSynthesis;

// Le temps de lire le nom avant que la voix ne parte : sans ce répit, la modale
// s'ouvre et l'énoncé est déjà fini, la surbrillance n'a rien eu à suivre.
const START_DELAY = 900;

// Un seul bouton « écouter » à la fois : en démarrer un coupe net celui qui
// jouait déjà, qu'il vienne du clip ou de la synthèse, sur n'importe quelle
// autre instance du composant.
let activeStop = null;

function takeOverPlayback(stop) {
  if (activeStop && activeStop !== stop) activeStop();
  activeStop = stop;
}

function releasePlayback(stop) {
  if (activeStop === stop) activeStop = null;
}

const normalise = (lang) => lang.toLowerCase().replace("_", "-");

// Chrome annonce la voix cantonaise de macOS (Sinji) en `yue-HK` là où Safari
// dit `zh-HK`. Sans cette équivalence, Hong Kong retombe sur une voix mandarine.
const equivalents = { "zh-hk": ["zh-hk", "yue-hk", "yue-hant-hk", "zh-yue"] };
equivalents["yue-hk"] = equivalents["zh-hk"];

// Une voix « améliorée » téléchargée (Réglages → Accessibilité → Contenu énoncé)
// sonne nettement moins robotique que celle livrée d'origine : dès qu'il y en a
// une, elle passe devant.
const rich = /premium|enhanced|amélior|neural|natural|siri|google|增强|优质/i;

// macOS livre en chinois toute une famille de voix de personnage (Eddy, Flo,
// Grandma…). `getVoices()` étant alphabétique, Eddy sortait premier et parlait à
// la place de la voix neutre : on les relègue explicitement.
const novelty = /^(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|bahh|bells|boing|bubbles|jester|organ|superstar|trinoids|whisper|wobble|zarvox)\b/i;

// Voix élues à l'oreille, par langue : un nom listé ici l'emporte sur tout le
// reste. Le préfixe suffit, donc « Tingting » attrape aussi « Tingting (Enhanced) »,
// qui repasse devant grâce au bonus ci-dessus dès que la voix est téléchargée.
const preferred = {
  "zh-cn": ["Tingting"],
  "zh-hk": ["Sinji"],
};

function pickVoice(voices, lang) {
  const wanted = normalise(lang);
  const family = equivalents[wanted] ?? [wanted];
  const base = wanted.split("-")[0];
  const elected = preferred[wanted] ?? [];

  const candidates = voices.filter((voice) => {
    const tag = normalise(voice.lang);
    return family.includes(tag) || tag.split("-")[0] === base;
  });
  if (!candidates.length) return null;

  // La langue exacte prime sur tout : le palier vaut plus que tous les bonus
  // réunis, sinon une voix élue en mandarin viendrait parler à Hong Kong.
  const score = (voice) => {
    let value = family.includes(normalise(voice.lang)) ? 100 : 0;
    if (elected.some((name) => voice.name.startsWith(name))) value += 6;
    if (rich.test(voice.name)) value += 3;
    if (voice.localService === false) value += 2; // voix réseau = souvent neuronale
    if (novelty.test(voice.name)) value -= 5;
    return value;
  };

  return candidates.slice().sort((first, second) => score(second) - score(first))[0];
}

function useVoices(needed) {
  const [voices, setVoices] = useState(() => (needed ? synth?.getVoices() ?? [] : []));

  useEffect(() => {
    if (!needed || !synth) return undefined;
    // Chrome renvoie une liste vide au premier appel et la remplit plus tard.
    const read = () => setVoices(synth.getVoices());
    read();
    synth.addEventListener("voiceschanged", read);
    return () => synth.removeEventListener("voiceschanged", read);
  }, [needed]);

  return voices;
}

// Découpe un mot (ou une romanisation) en syllabes affichables : `·` marque une
// coupure à l'intérieur d'un mot (« Pa·ris »), « espace·espace » sépare deux
// mots d'un même nom composé (« Guìlín · Yángshuò », déjà la convention pour
// ces noms-là), et un simple espace sépare deux mots ordinaires. On garde les
// séparateurs tels quels : ça évite d'avoir à deviner lequel des trois cas on
// affiche, l'espacement d'origine fait le travail.
function splitSyllables(text) {
  return text
    .split(/(\s*·\s*|\s+)/)
    .filter((part) => part !== "")
    .map((part) => ({ text: part, isGap: /^[\s·]+$/.test(part) }));
}

// Plein écran, le temps de l'énoncé : le nom se lit syllabe par syllabe pendant
// qu'on l'entend, avec une teinte d'accent qui suit la syllabe en cours quand on
// a un minutage fiable (le clip Piper — pour le repli speechSynthesis, tout
// s'allume d'un bloc plutôt que de faire semblant de suivre). On y montre la
// romanisation quand elle existe (c'est elle qui se prononce), sinon l'écrit tel
// quel (français, italien : déjà en alphabet latin), et l'IPA générée par
// espeak-ng en repère de référence quand elle est disponible.
function PronunciationOverlay({ hanzi, roman, syllables, ipa, lang, label, audioEl, onDismiss }) {
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") onDismiss();
    };
    document.addEventListener("keydown", onKeyDown);
    // Le scroll de la page derrière ne doit pas continuer sous la modale.
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onDismiss]);

  const primary = roman ?? hanzi;
  const parts = useMemo(() => splitSyllables(syllables ?? primary), [syllables, primary]);
  // Poids d'une syllabe : son nombre de caractères. Les séparateurs sont exclus
  // de la suite, pas mis à zéro — c'est sur cette suite-là que le rendu compte
  // (`seen`), donc l'index actif doit s'y référer. Les garder aurait décalé les
  // deux comptages (0, 2, 4… contre 0, 1, 2…) et laissé la surbrillance coincée
  // sur la première syllabe, seule à satisfaire l'égalité.
  const weights = useMemo(
    () => parts.filter((part) => !part.isGap).map((part) => [...part.text].length),
    [parts],
  );
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);

  // Sans clip (repli speechSynthesis), pas de minutage à suivre : -1 signifie
  // "tout est actif d'un coup" plutôt que de faire avancer un curseur fictif.
  const [activeIndex, setActiveIndex] = useState(audioEl ? 0 : -1);

  useEffect(() => {
    if (!audioEl || !totalWeight) return undefined;
    let frame;
    const tick = () => {
      const { currentTime, duration } = audioEl;
      if (Number.isFinite(duration) && duration > 0) {
        const target = (currentTime / duration) * totalWeight;
        let cumulative = 0;
        let found = 0;
        for (let index = 0; index < weights.length; index += 1) {
          cumulative += weights[index];
          found = index;
          if (target < cumulative) break;
        }
        setActiveIndex(found);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [audioEl, weights, totalWeight]);

  let seen = -1;

  return createPortal(
    <div
      className="say-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={`Prononciation de ${primary}`}
      onClick={onDismiss}
    >
      <p className="sr-only">{`Prononciation : ${primary}`}</p>
      {label ? (
        <span className="say-overlay-label" aria-hidden="true">{label}</span>
      ) : null}
      <p
        className="say-overlay-spelling"
        aria-hidden="true"
        lang={roman ? undefined : lang}
      >
        {parts.map((part, index) => {
          if (part.isGap) return <span key={index}>{part.text}</span>;
          seen += 1;
          const state =
            activeIndex === -1 ? "active" : seen === activeIndex ? "active" : seen < activeIndex ? "spoken" : "pending";
          return (
            <span
              key={index}
              className={`say-overlay-syllable say-overlay-syllable--${state}`}
              style={{ animationDelay: `${seen * 0.05}s` }}
            >
              {part.text}
            </span>
          );
        })}
      </p>
      {ipa ? <p className="say-overlay-ipa" aria-hidden="true">{`/${ipa}/`}</p> : null}
      {roman ? (
        <p className="say-overlay-hanzi" aria-hidden="true" lang={lang}>{hanzi}</p>
      ) : null}
    </div>,
    document.body,
  );
}

export default function Pronunciation({ hanzi, roman, syllables, speak, lang = "zh-CN", label, variant = "dish" }) {
  // `speak: null` = un nom qu'aucun moteur ne sait dire : on l'écrit, sans plus.
  const mute = speak === null;
  const spoken = speak ?? hanzi;
  const clip = mute ? undefined : pronunciationAudio[`${normalise(lang)}|${spoken}`];
  const ipa = mute ? undefined : pronunciationIPA[`${normalise(lang)}|${spoken}`];

  // Calculée même quand un clip existe : sert de repli si le clip échoue à jouer.
  const voices = useVoices(!mute);
  const voice = useMemo(
    () => (mute ? null : pickVoice(voices, lang)),
    [mute, lang, voices],
  );

  const [speaking, setSpeaking] = useState(false);
  const audioRef = useRef(null);
  // Sans référence conservée, Chrome et Safari collectent l'énoncé en cours de lecture.
  const utteranceRef = useRef(null);
  const retryRef = useRef(0);
  // Le nom s'affiche d'abord, la voix ne part qu'après ce délai : lancée tout de
  // suite, elle a fini avant que l'œil n'ait rejoint l'oreille, et la surbrillance
  // syllabe par syllabe n'a rien à montrer.
  const startRef = useRef(0);
  // Cette instance est-elle celle qui parle actuellement via speechSynthesis (le
  // singleton partagé) ? Sert à ne pas annuler la lecture d'une autre instance.
  const isSpeakingRef = useRef(false);
  const stopThisInstanceRef = useRef(() => {
    window.clearTimeout(startRef.current);
    audioRef.current?.pause();
    if (isSpeakingRef.current) {
      synth?.cancel();
      isSpeakingRef.current = false;
    }
    // `pause()` ne déclenche pas `ended` : sans ça, une instance coupée par la
    // prise de relais d'une autre resterait "is-speaking" — et sa modale plein
    // écran, ouverte à l'écran, ne se refermerait jamais.
    setSpeaking(false);
  });

  useEffect(
    () => () => {
      window.clearTimeout(retryRef.current);
      stopThisInstanceRef.current();
      releasePlayback(stopThisInstanceRef.current);
    },
    [],
  );

  if (!hanzi) return null;

  const written = (
    <>
      <span className="say-hanzi" lang={lang}>{hanzi}</span>
      {roman ? <span className="say-roman">{roman}</span> : null}
    </>
  );

  // Ni clip, ni voix chinoise installée : on garde l'écrit, on retire l'action.
  if (!clip && (!synth || !voice)) {
    return <p className={`say say-${variant} say-mute`}>{written}</p>;
  }

  const playClip = () => {
    track("prononciation_lancee", {
      type: variant,
      langue: normalise(lang),
      source_audio: "clip",
    });
    takeOverPlayback(stopThisInstanceRef.current);
    let audio = audioRef.current;
    if (!audio) {
      audio = new Audio(clip);
      // Lecture à vitesse réelle : le débit posé qui laisse le temps de suivre la
      // surbrillance est désormais rendu dans le clip lui-même (`--length-scale`,
      // cf. scripts/build-pronunciation.mjs). Le ralenti se faisait ici par
      // étirement temporel, qui ajoutait sa propre couleur métallique à la voix.
      audio.addEventListener("ended", () => {
        setSpeaking(false);
        releasePlayback(stopThisInstanceRef.current);
      });
      audio.addEventListener("error", () => {
        setSpeaking(false);
        releasePlayback(stopThisInstanceRef.current);
        // Le clip n'a pas pu être lu (fichier manquant, réseau…) : on retombe
        // sur la voix système plutôt que de rester silencieux.
        if (voice) synthesise();
      });
      audioRef.current = audio;
    }
    // Le bouton est fait pour être pressé plusieurs fois de suite : on reprend
    // au début plutôt que d'empiler les lectures.
    audio.currentTime = 0;
    setSpeaking(true);
    window.clearTimeout(startRef.current);
    startRef.current = window.setTimeout(() => {
      audio.play().catch(() => {
        setSpeaking(false);
        releasePlayback(stopThisInstanceRef.current);
        if (voice) synthesise();
      });
    }, START_DELAY);
  };

  const synthesise = () => {
    if (!voice) return;
    track("prononciation_lancee", {
      type: variant,
      langue: normalise(lang),
      source_audio: "synthese",
    });
    takeOverPlayback(stopThisInstanceRef.current);
    const utterance = new SpeechSynthesisUtterance(spoken);
    utterance.lang = voice.lang;
    try {
      utterance.voice = voice;
    } catch {
      // Certains moteurs refusent l'affectation directe : la langue suffit à choisir la voix.
    }
    // En dessous de 0,9 les voix compactes traînent et sonnent plus mécaniques
    // encore ; au-dessus de 1 on n'entend plus les syllabes.
    utterance.rate = 0.9;
    utterance.onend = () => {
      setSpeaking(false);
      isSpeakingRef.current = false;
      releasePlayback(stopThisInstanceRef.current);
    };
    utterance.onerror = () => {
      setSpeaking(false);
      isSpeakingRef.current = false;
      releasePlayback(stopThisInstanceRef.current);
    };
    utteranceRef.current = utterance;
    setSpeaking(true);
    isSpeakingRef.current = true;

    window.clearTimeout(retryRef.current);
    window.clearTimeout(startRef.current);
    // Même délai de lecture que pour les clips Piper : voir plus haut.
    startRef.current = window.setTimeout(() => {
      if (synth.speaking || synth.pending) {
        // Chrome avale l'énoncé quand speak() suit cancel() dans le même tick.
        synth.cancel();
        retryRef.current = window.setTimeout(() => synth.speak(utterance), 60);
      } else {
        synth.speak(utterance);
      }
    }, START_DELAY);
  };

  // On n'annonce la langue que si ce qu'on va entendre est bien celle-là : le
  // clip suit toujours la langue demandée, la voix système peut être un repli
  // vers une langue proche (ex. cantonais absent → mandarin).
  const family = equivalents[normalise(lang)] ?? [normalise(lang)];
  const exact = clip ? true : family.includes(normalise(voice.lang));

  const dismissOverlay = () => {
    stopThisInstanceRef.current();
    releasePlayback(stopThisInstanceRef.current);
  };

  return (
    <>
      <button
        type="button"
        className={`say say-${variant} ${speaking ? "is-speaking" : ""}`}
        onClick={clip ? playClip : synthesise}
        // On annonce la romanisation plutôt que les sinogrammes : sans balise
        // `lang` sur un aria-label, un lecteur d'écran lirait le hanzi avec les
        // règles phonétiques du français.
        aria-label={`Écouter « ${roman ?? hanzi} »${exact && label ? ` en ${label}` : ""}`}
      >
        <Volume2 size={12} aria-hidden="true" />
        {written}
      </button>
      {speaking ? (
        <PronunciationOverlay
          hanzi={hanzi}
          roman={roman}
          syllables={syllables}
          ipa={exact ? ipa : null}
          lang={lang}
          label={exact ? label : null}
          audioEl={clip ? audioRef.current : null}
          onDismiss={dismissOverlay}
        />
      ) : null}
    </>
  );
}
