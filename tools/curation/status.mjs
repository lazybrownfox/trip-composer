// État de curation par image (confirmé / remplacé / rejeté), tenu à part des
// données éditoriales pour que la revue survive aux futures modifications de contenu.

import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const statusFile = join(dirname(fileURLToPath(import.meta.url)), "status.json");

export async function loadStatus() {
  try {
    return JSON.parse(await readFile(statusFile, "utf8"));
  } catch {
    return {};
  }
}

export async function saveStatus(status) {
  await writeFile(statusFile, JSON.stringify(status, null, 2) + "\n");
}

export async function setStatus(path, patch) {
  const status = await loadStatus();
  status[path] = { ...status[path], ...patch, updatedAt: new Date().toISOString() };
  await saveStatus(status);
  return status[path];
}
