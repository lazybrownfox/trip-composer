// Back office de curation photo/texte pour trip-composer — app à part, dev-only.
// Lancement : npm run curate (voir README.md dans ce dossier).

import { createReadStream } from "node:fs";
import { mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

import { buildManifest, listCountries } from "./manifest.mjs";
import { downloadBuffer } from "./download.mjs";
import { availableSources, search } from "./sources.mjs";
import { loadCredits, saveCredits } from "./credits.mjs";
import { loadStatus, setStatus } from "./status.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..", "..");
const projectPublicDir = join(root, "public");
const toolPublicDir = join(here, "public");
const PORT = process.env.CURATION_PORT ?? 4600;
const MAX_WIDTH = 1800;

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
};

function send(res, status, body, headers = {}) {
  res.writeHead(status, headers);
  res.end(body);
}

function sendJson(res, status, data) {
  send(res, status, JSON.stringify(data), { "Content-Type": "application/json; charset=utf-8" });
}

async function readJsonBody(req, maxBytes = 30 * 1024 * 1024) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > maxBytes) throw new Error("Corps de requête trop volumineux");
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString("utf8");
  return raw ? JSON.parse(raw) : {};
}

async function serveStatic(res, dir, urlPath) {
  const safePath = normalize(urlPath).replace(/^(\.\.[/\\])+/, "");
  const target = join(dir, safePath);
  if (!target.startsWith(dir)) return send(res, 403, "Forbidden");
  try {
    const info = await stat(target);
    if (!info.isFile()) throw new Error("not a file");
    const type = mimeTypes[extname(target)] ?? "application/octet-stream";
    res.writeHead(200, { "Content-Type": type, "Content-Length": info.size });
    createReadStream(target).pipe(res);
  } catch {
    send(res, 404, "Not found");
  }
}

// Recadre/recompresse toute image entrante (Commons ou upload perso) au même
// gabarit que scripts/fetch-photos.mjs, pour ne jamais regonfler le dépôt.
async function optimizeAndWrite(buffer, targetPath) {
  const target = join(projectPublicDir, targetPath);
  await mkdir(dirname(target), { recursive: true });
  const optimized = await sharp(buffer)
    .rotate()
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();
  await writeFile(target, optimized);
  return optimized.length;
}

async function handleApi(req, res, url) {
  if (req.method === "GET" && url.pathname === "/api/manifest") {
    const [entries, countries, status] = await Promise.all([buildManifest(), listCountries(), loadStatus()]);
    const withStatus = entries.map((entry) => ({
      ...entry,
      status: status[entry.path]?.status ?? "pending",
      updatedAt: status[entry.path]?.updatedAt ?? null,
    }));
    return sendJson(res, 200, { entries: withStatus, countries });
  }

  if (req.method === "POST" && url.pathname === "/api/status") {
    const { path, status } = await readJsonBody(req);
    if (!path || !status) return sendJson(res, 400, { error: "path et status requis" });
    const saved = await setStatus(path, { status });
    return sendJson(res, 200, saved);
  }

  if (req.method === "GET" && url.pathname === "/api/sources") {
    return sendJson(res, 200, availableSources());
  }

  if (req.method === "POST" && url.pathname === "/api/search") {
    const { query, source } = await readJsonBody(req);
    if (!query) return sendJson(res, 400, { error: "query requis" });
    try {
      const results = await search(source, query);
      return sendJson(res, 200, { results });
    } catch (error) {
      return sendJson(res, 502, { error: error.message });
    }
  }

  if (req.method === "POST" && url.pathname === "/api/pick") {
    const { path, kind, candidate, source } = await readJsonBody(req);
    if (!path || !candidate?.fullUrl) return sendJson(res, 400, { error: "path et candidate requis" });
    try {
      const buffer = await downloadBuffer(candidate.fullUrl);
      const bytes = await optimizeAndWrite(buffer, path);
      const credits = await loadCredits();
      credits[path] = {
        author: candidate.author,
        license: candidate.license,
        source: candidate.descriptionUrl,
        file: candidate.title,
        kind,
      };
      await saveCredits(credits);
      const saved = await setStatus(path, { status: "replaced", origin: source ?? "commons", file: candidate.title });
      return sendJson(res, 200, { ...saved, bytes });
    } catch (error) {
      return sendJson(res, 502, { error: error.message });
    }
  }

  if (req.method === "POST" && url.pathname === "/api/upload") {
    const { path, kind, filename, dataBase64 } = await readJsonBody(req);
    if (!path || !dataBase64) return sendJson(res, 400, { error: "path et dataBase64 requis" });
    try {
      const base64 = dataBase64.includes(",") ? dataBase64.slice(dataBase64.indexOf(",") + 1) : dataBase64;
      const buffer = Buffer.from(base64, "base64");
      const bytes = await optimizeAndWrite(buffer, path);
      const credits = await loadCredits();
      credits[path] = {
        author: "Photo personnelle",
        license: "usage perso",
        source: null,
        file: filename ?? null,
        kind,
      };
      await saveCredits(credits);
      const saved = await setStatus(path, { status: "replaced", origin: "upload", file: filename ?? null });
      return sendJson(res, 200, { ...saved, bytes });
    } catch (error) {
      return sendJson(res, 502, { error: error.message });
    }
  }

  if (req.method === "POST" && url.pathname === "/api/upload-url") {
    const { path, kind, imageUrl } = await readJsonBody(req);
    if (!path || !imageUrl) return sendJson(res, 400, { error: "path et imageUrl requis" });
    let parsed;
    try {
      parsed = new URL(imageUrl);
    } catch {
      return sendJson(res, 400, { error: "URL invalide" });
    }
    if (!["http:", "https:"].includes(parsed.protocol)) {
      return sendJson(res, 400, { error: "seuls http/https sont acceptés" });
    }
    try {
      const buffer = await downloadBuffer(imageUrl);
      const bytes = await optimizeAndWrite(buffer, path);
      const credits = await loadCredits();
      credits[path] = {
        author: "Import URL",
        license: "à vérifier",
        source: imageUrl,
        file: null,
        kind,
      };
      await saveCredits(credits);
      const saved = await setStatus(path, { status: "replaced", origin: "url", file: imageUrl });
      return sendJson(res, 200, { ...saved, bytes });
    } catch (error) {
      return sendJson(res, 502, { error: error.message });
    }
  }

  if (req.method === "POST" && url.pathname === "/api/reject") {
    const { path } = await readJsonBody(req);
    if (!path) return sendJson(res, 400, { error: "path requis" });
    try {
      await rm(join(projectPublicDir, path), { force: true });
    } catch {}
    const saved = await setStatus(path, { status: "rejected" });
    return sendJson(res, 200, saved);
  }

  return sendJson(res, 404, { error: "Route inconnue" });
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  try {
    if (url.pathname.startsWith("/api/")) return await handleApi(req, res, url);
    if (url.pathname.startsWith("/images/")) return await serveStatic(res, projectPublicDir, url.pathname);
    if (url.pathname === "/") return await serveStatic(res, toolPublicDir, "/index.html");
    return await serveStatic(res, toolPublicDir, url.pathname);
  } catch (error) {
    console.error(error);
    sendJson(res, 500, { error: error.message });
  }
});

server.listen(PORT, () => {
  console.log(`\nCuration trip-composer → http://localhost:${PORT}\n`);
});
