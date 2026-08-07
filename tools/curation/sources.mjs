// Sources de recherche d'images pour l'outil de curation. Chaque searchXxx()
// renvoie des candidats normalisés au même format :
// { title, thumbUrl, fullUrl, descriptionUrl, author, license }
// — c'est ce format que app.js et /api/pick consomment, quelle que soit la source.

import { politeFetch } from "./download.mjs";

const MIN_WIDTH = 1100;

function stripTags(value) {
  return value.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim().slice(0, 90);
}

export async function searchCommons(query, limit = 12) {
  const url = new URL("https://commons.wikimedia.org/w/api.php");
  url.search = new URLSearchParams({
    action: "query",
    format: "json",
    generator: "search",
    gsrsearch: `filetype:bitmap ${query}`,
    gsrnamespace: "6",
    gsrlimit: String(limit),
    prop: "imageinfo",
    iiprop: "url|size|mime|extmetadata",
    iiurlwidth: "800",
  }).toString();

  const response = await politeFetch(url);
  const payload = await response.json();
  const pages = Object.values(payload.query?.pages ?? {});

  return pages
    .map((page) => ({ page, info: page.imageinfo?.[0] }))
    .filter(({ info }) => info && /jpeg|png/.test(info.mime) && info.width >= MIN_WIDTH)
    .sort((a, b) => (a.page.index ?? 99) - (b.page.index ?? 99))
    .map(({ page, info }) => ({
      title: page.title,
      thumbUrl: info.thumburl ?? info.url,
      fullUrl: info.url,
      descriptionUrl: info.descriptionurl,
      author: stripTags(info.extmetadata?.Artist?.value ?? "Auteur inconnu"),
      license: info.extmetadata?.LicenseShortName?.value ?? "voir Commons",
    }));
}

// api.openverse.org agrège Flickr/musées/etc. sous licences ouvertes — pas de clé requise.
export async function searchOpenverse(query, limit = 20) {
  const url = new URL("https://api.openverse.org/v1/images/");
  url.search = new URLSearchParams({
    q: query,
    page_size: String(limit),
    mature: "false",
  }).toString();

  const response = await politeFetch(url);
  const payload = await response.json();
  const results = payload.results ?? [];

  return results
    .filter((item) => item.url && (!item.width || item.width >= MIN_WIDTH))
    .map((item) => ({
      title: item.title || item.id,
      thumbUrl: item.thumbnail || item.url,
      fullUrl: item.url,
      descriptionUrl: item.foreign_landing_url,
      author: item.creator || "Auteur inconnu",
      license: [item.license, item.license_version].filter(Boolean).join(" ").toUpperCase() || "voir Openverse",
    }));
}

// api.pexels.com — clé gratuite requise (process.env.PEXELS_API_KEY), source
// optionnelle : masquée côté UI si la clé n'est pas configurée.
export async function searchPexels(query, limit = 20) {
  const apiKey = process.env.PEXELS_API_KEY;
  if (!apiKey) return [];

  const url = new URL("https://api.pexels.com/v1/search");
  url.search = new URLSearchParams({ query, per_page: String(limit) }).toString();

  const response = await politeFetch(url, { headers: { Authorization: apiKey } });
  const payload = await response.json();
  const photos = payload.photos ?? [];

  return photos
    .filter((photo) => photo.width >= MIN_WIDTH)
    .map((photo) => ({
      title: photo.alt || `Photo Pexels ${photo.id}`,
      thumbUrl: photo.src.medium,
      fullUrl: photo.src.large2x,
      descriptionUrl: photo.url,
      author: photo.photographer,
      license: "Pexels License (libre)",
    }));
}

export function availableSources() {
  return {
    commons: true,
    openverse: true,
    pexels: Boolean(process.env.PEXELS_API_KEY),
  };
}

const searchers = { commons: searchCommons, openverse: searchOpenverse, pexels: searchPexels };

export async function search(source, query) {
  const fn = searchers[source] ?? searchCommons;
  return fn(query);
}
