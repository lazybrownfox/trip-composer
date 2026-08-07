// Rejoue la même logique de traversée que scripts/fetch-photos.mjs (manifestOf),
// mais garde le texte éditorial associé à chaque image au lieu d'une requête
// de recherche — c'est ce texte que l'outil de curation affiche à côté de la photo.

import { readdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const dataDir = join(root, "src/data");

// Le slug "nu", tel que passé à asset("...") dans les fichiers src/data — c'est
// aussi le nom de fichier attendu pour un upload en lot (ex. "paris-hero.jpg").
function pathToSlug(path) {
  return path.split("/").pop().replace(/\.jpg$/, "");
}

function entryFor(path, { country, cityId, cityLabel, kind, title, subtitle, text, tip, query }) {
  if (!path?.startsWith("/images/generated/")) return null;
  return { path, slug: pathToSlug(path), country, cityId, cityLabel, kind, title, subtitle, text, tip, query };
}

function manifestOfCity(destination, city) {
  const entries = [];
  const place = city.city.split(" · ")[0];
  const seen = new Set();

  const push = (entry) => {
    if (!entry || seen.has(entry.path)) return;
    seen.add(entry.path);
    entries.push(entry);
  };

  push(
    entryFor(city.heroImage ?? city.image, {
      country: destination.id,
      cityId: city.id,
      cityLabel: city.city,
      kind: "hero",
      title: city.city,
      subtitle: city.subtitle,
      text: city.description ?? city.intro,
      query: `${place} ${destination.country}`,
    }),
  );

  city.pois?.forEach((poi) =>
    push(
      entryFor(poi.image, {
        country: destination.id,
        cityId: city.id,
        cityLabel: city.city,
        kind: "poi",
        title: poi.title ?? poi.name,
        subtitle: poi.eyebrow ?? poi.note,
        text: poi.description,
        tip: poi.tip,
        query: `${poi.name} ${place}`,
      }),
    ),
  );

  city.profile?.foodMoments?.forEach((moment) =>
    push(
      entryFor(moment.image, {
        country: destination.id,
        cityId: city.id,
        cityLabel: city.city,
        kind: "food",
        title: moment.title,
        subtitle: moment.note,
        text: null,
        query: moment.title,
      }),
    ),
  );

  return entries;
}

const nonDestinationFiles = new Set(["index.js", "photoCredits.js", "changelog.js", "stack.js"]);

export async function listDestinationIds() {
  const files = await readdir(dataDir);
  return files
    .filter((file) => file.endsWith(".js") && !nonDestinationFiles.has(file))
    .map((file) => file.replace(/\.js$/, ""));
}

async function loadDestinations() {
  const ids = await listDestinationIds();
  const destinations = [];
  for (const id of ids) {
    const destination = (await import(join(dataDir, `${id}.js`) + `?t=${Date.now()}`)).default;
    if (destination?.cities) destinations.push(destination);
  }
  return destinations;
}

export async function buildManifest() {
  const destinations = await loadDestinations();
  const entries = [];
  destinations.forEach((destination) => {
    destination.cities.forEach((city) => {
      entries.push(...manifestOfCity(destination, city));
    });
  });
  return entries;
}

export async function listCountries() {
  const destinations = await loadDestinations();
  return destinations.map((destination) => ({
    id: destination.id,
    country: destination.country,
    cities: destination.cities.map((city) => ({ id: city.id, label: city.city })),
  }));
}
