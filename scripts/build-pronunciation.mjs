// Pré-rend les noms locaux (villes et plats) en fichiers audio avec Piper, un
// moteur neuronal local. Les voix système du navigateur sonnent mécaniques et
// changent d'une machine à l'autre ; ces clips-là sont identiques partout et ne
// coûtent ni clé d'API ni appel réseau à l'exécution.
//
//   node scripts/build-pronunciation.mjs
//
// Le script suit la langue déclarée par chaque ville (`profile.speech.lang`),
// pas un pays en particulier : ajouter une destination dans une nouvelle langue
// ne demande qu'une ligne dans `models` ci-dessous. Une langue absente de cette
// table n'est pas une erreur — elle retombe simplement sur la voix du navigateur.
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { homedir, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const countries = ["france", "italie", "georgie", "chine"];
const destinations = await Promise.all(
  countries.map(async (id) => (await import(join(root, "src/data", `${id}.js`))).default),
);
const outDir = join(root, "public/audio/say");
const manifest = join(root, "src/pronunciationAudio.js");
// Empreintes SHA-256 des modèles Piper, épinglées au premier téléchargement
// réussi (aucune empreinte publiée par le dépôt en amont à vérifier contre) :
// une fois dans ce fichier, une empreinte qui change signale une corruption ou
// une substitution, sur cette machine comme sur toute autre qui le partage.
const lockPath = join(root, "scripts/piper-models.lock.json");

const piper = process.env.PIPER_BIN ?? join(homedir(), ".local/bin/piper");
const modelDir = process.env.PIPER_MODEL_DIR ?? join(homedir(), ".cache/piper");
const repo = "https://huggingface.co/rhasspy/piper-voices/resolve/main";

// Une voix Piper par langue. Le catalogue complet est décrit par
// https://huggingface.co/rhasspy/piper-voices/raw/main/voices.json — y prendre le
// chemin du modèle et le coller ici. Deux absences notables à ce jour : le
// cantonais et le japonais, qui restent servis par la voix du système.
//
// Pour le mandarin on garde `huayan` : les autres voix chinoises (chaowen,
// xiao_ya) exigent le module g2pw, qui tire PyTorch pour rien.
const models = {
  "zh-cn": "zh/zh_CN/huayan/medium/zh_CN-huayan-medium",
  "ko-kr": "ko/ko_KR/kss/medium/ko_KR-kss-medium",
  "vi-vn": "vi/vi_VN/vais1000/medium/vi_VN-vais1000-medium",
  "hi-in": "hi/hi_IN/pratham/medium/hi_IN-pratham-medium",
  "ar-jo": "ar/ar_JO/kareem/medium/ar_JO-kareem-medium",
  "tr-tr": "tr/tr_TR/dfki/medium/tr_TR-dfki-medium",
  "ru-ru": "ru/ru_RU/denis/medium/ru_RU-denis-medium",
  "el-gr": "el/el_GR/joy/medium/el_GR-joy-medium",
  "es-es": "es/es_ES/davefx/medium/es_ES-davefx-medium",
  "it-it": "it/it_IT/paola/medium/it_IT-paola-medium",
  "pt-pt": "pt/pt_PT/tugão/medium/pt_PT-tugão-medium",
  "fr-fr": "fr/fr_FR/siwis/medium/fr_FR-siwis-medium",
  "ka-ge": "ka/ka_GE/natia/medium/ka_GE-natia-medium",
};

// IPA de référence, générée localement par espeak-ng (`brew install espeak-ng`,
// aucune clé ni appel réseau). Seules les langues où espeak-ng sort une
// transcription standard sont couvertes ici : le mandarin et le cantonais y
// encodent le ton en chiffres bruts (« ɕiɑ5ŋkˈɑ2ŋ »), donc on garde pour eux
// la romanisation (`roman`) plutôt qu'une fausse IPA.
const ipaVoices = {
  "fr-fr": "fr-fr",
  "it-it": "it",
  "ka-ge": "ka",
};

const normalise = (lang) => (lang ?? "").toLowerCase().replace("_", "-");

const modelLock = existsSync(lockPath) ? JSON.parse(readFileSync(lockPath, "utf8")) : {};
const sha256File = (path) => createHash("sha256").update(readFileSync(path)).digest("hex");

// Vérifie l'empreinte d'un fichier de modèle contre celle épinglée lors d'un
// téléchargement précédent, ou l'épingle si c'est la première fois qu'on la voit.
function verifyOrPinModel(path, lockKey) {
  const digest = sha256File(path);
  const known = modelLock[lockKey];
  if (known && known !== digest) {
    rmSync(path, { force: true });
    throw new Error(
      `empreinte SHA-256 inattendue pour ${lockKey} (fichier corrompu ou modifié, supprimé)`,
    );
  }
  modelLock[lockKey] = digest;
}

// Le modèle pèse une soixantaine de méga-octets : il vit dans le cache de la
// machine, jamais dans le dépôt.
function modelFor(lang) {
  if (!Object.hasOwn(models, lang)) return null;
  const path = models[lang];
  const file = join(modelDir, `${path.split("/").pop()}.onnx`);
  mkdirSync(modelDir, { recursive: true });
  for (const suffix of ["", ".json"]) {
    const target = file + suffix;
    const lockKey = `${path}.onnx${suffix}`;
    if (!(existsSync(target) && statSync(target).size > 0)) {
      console.log(`↓ ${target}`);
      execFileSync("curl", [
        "-sL",
        "--fail",
        "--proto",
        "=https",
        "--max-time",
        "900",
        "-o",
        target,
        `${repo}/${path}.onnx${suffix}`,
      ]);
    }
    verifyOrPinModel(target, lockKey);
  }
  return file;
}

// `speak: null` = un nom qu'aucun moteur ne sait dire (le caractère « biáng »).
// On l'écarte ici pour que rien ne vienne le massacrer côté navigateur non plus.
const wanted = new Map();
const skipped = [];
for (const destination of destinations) {
  for (const city of destination.cities) {
    const profile = city.profile;
    const lang = normalise(profile?.speech?.lang);
    if (!lang) continue;
    for (const entry of [profile.speech, ...(profile.foodMoments ?? [])]) {
      if (!entry?.hanzi) continue;
      if (entry.speak === null) { skipped.push(entry.hanzi); continue; }
      const text = entry.speak ?? entry.hanzi;
      wanted.set(`${lang}|${text}`, { lang, text, label: entry.hanzi });
    }
  }
}

const key = (value) => createHash("sha1").update(value).digest("hex").slice(0, 10);

// On construit dans un dossier à part et on ne remplace `outDir` qu'une fois
// la génération terminée : sinon, une commande externe qui échoue au milieu
// de la boucle laisse le dossier réel vidé et le manifeste orphelin.
const stagingDir = join(tmpdir(), `piper-say-staging-${process.pid}`);
rmSync(stagingDir, { recursive: true, force: true });
mkdirSync(stagingDir, { recursive: true });
const scratch = join(tmpdir(), `piper-wav-${process.pid}`);
mkdirSync(scratch, { recursive: true });

const clips = {};
const ipa = {};
const missing = new Set();
const failed = [];
for (const [id, { lang, text, label }] of wanted) {
  let model;
  try {
    model = modelFor(lang);
  } catch (error) {
    failed.push(`${lang} ${label} — ${error.message}`);
    continue;
  }
  if (!model) { missing.add(lang); continue; }
  const name = key(id);
  const wav = join(scratch, `${name}.wav`);
  try {
    execFileSync(piper, ["-m", model, "-f", wav], { input: text, stdio: ["pipe", "ignore", "ignore"] });
    // AAC mono : une dizaine de kilo-octets par nom.
    execFileSync("afconvert", ["-f", "m4af", "-d", "aac", "-b", "40000", wav, join(stagingDir, `${name}.m4a`)]);
  } catch (error) {
    failed.push(`${lang} ${label} — ${error.message}`);
    continue;
  }
  clips[id] = `/audio/say/${name}.m4a`;
  console.log(`♪ ${lang}  ${label.padEnd(14)} ${name}.m4a`);

  const ipaVoice = ipaVoices[lang];
  if (ipaVoice) {
    try {
      const transcription = execFileSync("espeak-ng", ["--ipa", "-q", "-v", ipaVoice, text], {
        encoding: "utf8",
      }).trim();
      if (transcription) ipa[id] = transcription;
    } catch {
      // Pas bloquant : sans IPA, l'écrit et la romanisation restent affichés.
    }
  }
}
rmSync(scratch, { recursive: true, force: true });

// Le manifeste ne référence que ce qui est réellement dans `stagingDir` : la
// bascule ci-dessous garde les deux en cohérence, même si `failed` n'est pas vide.
rmSync(outDir, { recursive: true, force: true });
mkdirSync(dirname(outDir), { recursive: true });
renameSync(stagingDir, outDir);
writeFileSync(lockPath, `${JSON.stringify(modelLock, null, 2)}\n`);

const body = Object.entries(clips)
  .map(([id, url]) => `  ${JSON.stringify(id)}: ${JSON.stringify(url)},`)
  .join("\n");

const ipaBody = Object.entries(ipa)
  .map(([id, transcription]) => `  ${JSON.stringify(id)}: ${JSON.stringify(transcription)},`)
  .join("\n");

writeFileSync(
  manifest,
  "// Généré par scripts/build-pronunciation.mjs — ne pas éditer à la main.\n" +
    "// Clé = `langue|texte prononcé` (`speak` sinon `hanzi`). Ce qui manque ici\n" +
    "// retombe sur la voix du système, ou reste muet si `speak` vaut null.\n" +
    `export const pronunciationAudio = {\n${body}\n};\n\n` +
    "// IPA générée localement par espeak-ng, uniquement pour les langues où elle\n" +
    "// est standard (cf. `ipaVoices` ci-dessus). Absente ailleurs, ce n'est pas une\n" +
    "// erreur : la romanisation existante suffit à afficher la prononciation.\n" +
    `export const pronunciationIPA = {\n${ipaBody}\n};\n`,
);

const weight = readdirSync(outDir).reduce((sum, file) => sum + statSync(join(outDir, file)).size, 0);
console.log(`\n${Object.keys(clips).length} clips · ${Math.round(weight / 1024)} ko · ${manifest.replace(`${root}/`, "")}`);
if (missing.size) console.log(`voix système (pas de modèle Piper) : ${[...missing].join(", ")}`);
if (skipped.length) console.log(`imprononçables, laissés muets : ${skipped.join(", ")}`);
if (failed.length) {
  console.log(`\néchecs de génération (voix système en repli pour ceux-là) :`);
  for (const line of failed) console.log(`  ✗ ${line}`);
  process.exitCode = 1;
}
