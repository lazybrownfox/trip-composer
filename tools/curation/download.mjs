// Fetch générique, réutilisé par toutes les sources de recherche et par l'upload
// via URL — retry poli sur 429, User-Agent identifié.

const UA = "trip-composer-curation/0.1 (outil interne; contact via github)";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function politeFetch(url, options = {}, attempt = 0) {
  const response = await fetch(url, {
    ...options,
    headers: { "User-Agent": UA, "Accept-Encoding": "gzip", ...options.headers },
  });
  if (response.status === 429 && attempt < 5) {
    await sleep(2000 * 2 ** attempt);
    return politeFetch(url, options, attempt + 1);
  }
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response;
}

export async function downloadBuffer(url) {
  const response = await politeFetch(url);
  return Buffer.from(await response.arrayBuffer());
}
