// L'horloge de la journée : les lieux d'un chapitre portent déjà un moment
// (« Fin d'après-midi », « dès l'ouverture ») et une durée (« 2 h 30 · avec le
// musée »). On en tire une journée posée à l'heure, et surtout ses trous.

export const DAY_START = 7;
export const DAY_END = 24;

// Comparaison sans accents ni apostrophes typographiques : les libellés du
// carnet en sont pleins, les motifs seraient illisibles autrement.
function plain(value) {
  return (value ?? "")
    .replace(/[’']/g, "'")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

// L'ordre compte : « fin d'après-midi » doit être lu avant « après-midi ».
const momentRules = [
  [/petit matin|au lever|aube/, 7.5],
  [/des l'ouverture|avant midi|le matin|du matin|matinee/, 9],
  [/la journee|journee entiere|toute la journee/, 8],
  [/fin d'apres-midi|fin de journee|coucher du soleil|crepuscule/, 17.5],
  [/apres-midi/, 14.5],
  [/dejeuner|a midi|midi/, 12.5],
  [/la nuit|nuit tombee|le soir|soiree|diner/, 20],
  [/arrivee|jour 1|en route|depart/, 8],
];

// « à partir de 20 h », « dès 7 h » : une heure écrite prime sur un moment.
function explicitHour(text) {
  const match = plain(text).match(/(?:a partir de|des|vers)\s+(\d{1,2})\s*(?:h|heures)/);
  if (!match) return null;
  const hour = Number(match[1]);
  return hour >= DAY_START && hour < DAY_END ? hour : null;
}

function momentOf(text) {
  const source = plain(text);
  const rule = momentRules.find(([pattern]) => pattern.test(source));
  return rule ? rule[1] : null;
}

// « 2 h 30 · avec le musée » → 2,5 ; « 45 min » → 0,75.
export function parseDuration(timing) {
  const source = plain(timing);
  const hours = source.match(/(\d+)\s*h(?:\s*(\d{2}))?/);
  if (hours) return Number(hours[1]) + (hours[2] ? Number(hours[2]) / 60 : 0);
  const minutes = source.match(/(\d+)\s*min/);
  if (minutes) return Number(minutes[1]) / 60;
  return 1.5;
}

export function formatHour(value) {
  const hour = Math.floor(value);
  const minutes = Math.round((value - hour) * 60);
  return minutes ? `${hour} h ${String(minutes).padStart(2, "0")}` : `${hour} h`;
}

// Chaque lieu prend sa place dans la journée ; ceux qui se chevauchent glissent
// vers l'aval plutôt que de se superposer.
export function dayPlan(pois = []) {
  const raw = pois.map((poi, index) => {
    const source = `${poi.eyebrow ?? ""} ${poi.timing ?? ""} ${poi.title ?? poi.name ?? ""}`;
    return {
      index,
      moment: explicitHour(source) ?? momentOf(source),
      duration: Math.min(parseDuration(poi.timing), 8),
      label: poi.name,
      title: poi.title ?? poi.name,
      timing: poi.timing,
    };
  });

  // D'abord les lieux qui annoncent leur heure — un coucher de soleil ne se
  // déplace pas. Les autres viendront se loger dans ce qui reste.
  const blocks = [];
  raw
    .filter((block) => block.moment !== null)
    .sort((a, b) => a.moment - b.moment)
    .forEach((block) => {
      const previous = blocks[blocks.length - 1];
      const start = previous ? Math.max(block.moment, previous.end + 0.25) : block.moment;
      if (start >= DAY_END) return;
      blocks.push({ ...block, start, end: Math.min(start + block.duration, DAY_END) });
    });

  raw
    .filter((block) => block.moment === null)
    .forEach((block) => {
      const start = firstFreeStart(blocks, block.duration);
      if (start === null) return;
      blocks.push({ ...block, start, end: Math.min(start + block.duration, DAY_END) });
      blocks.sort((a, b) => a.start - b.start);
    });

  // Les trous ne sont pas un défaut d'affichage : ils sont le produit.
  const gaps = [];
  let cursor = DAY_START;
  blocks.forEach((block) => {
    if (block.start - cursor >= 1) gaps.push({ start: cursor, end: block.start });
    cursor = Math.max(cursor, block.end);
  });
  if (DAY_END - cursor >= 1) gaps.push({ start: cursor, end: DAY_END });

  const freeHours = gaps.reduce((sum, gap) => sum + (gap.end - gap.start), 0);
  return { blocks, gaps, freeHours };
}

// Le premier interstice assez large, sinon la fin de journée.
function firstFreeStart(blocks, duration) {
  let cursor = DAY_START + 1;
  for (const block of blocks) {
    if (block.start - cursor >= duration + 0.5) return cursor;
    cursor = Math.max(cursor, block.end + 0.25);
  }
  return cursor + duration <= DAY_END ? cursor : null;
}

export function positionOf(hour) {
  return ((hour - DAY_START) / (DAY_END - DAY_START)) * 100;
}
