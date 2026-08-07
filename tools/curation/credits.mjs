// Lit/écrit src/data/photoCredits.js — même format que scripts/fetch-photos.mjs,
// pour rester compatible avec la ligne de crédit affichée dans CityStory.jsx.

import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const creditsFile = join(root, "src/data/photoCredits.js");

export async function loadCredits() {
  try {
    const source = await readFile(creditsFile, "utf8");
    const json = source.slice(source.indexOf("{"), source.lastIndexOf("}") + 1);
    return JSON.parse(json);
  } catch {
    return {};
  }
}

export async function saveCredits(credits) {
  const sorted = Object.fromEntries(Object.entries(credits).sort(([a], [b]) => a.localeCompare(b)));
  const body = [
    "// Généré par scripts/fetch-photos.mjs et tools/curation — visuels Wikimedia Commons ou photos perso.",
    "// Chaque entrée porte l'auteur, la licence et la page source de l'image.",
    `const photoCredits = ${JSON.stringify(sorted, null, 2)};`,
    "",
    "export default photoCredits;",
    "",
  ].join("\n");
  await writeFile(creditsFile, body);
}
