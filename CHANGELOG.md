# Changelog

Format inspiré de [Keep a Changelog](https://keepachangelog.com/fr/). Reflété dans
l'app via `src/data/changelog.js` (lien discret en bas de l'accueil).

## [0.2.1] - 2026-08-03

### Modifié
- Titre de l'app → « Roote, travel planner » (au lieu de « Chine, 14 jours sur les rails »).
- Logo : baseline retirée, wordmark en Necto Mono (Collletttivo, OFL) au lieu d'Ortica Linear.

## [0.2.0] - 2026-08-03

### Ajouté
- Prononciation audio Piper (voix neuronale locale) pour la France, l'Italie et la Géorgie, en plus de la Chine.
- Overlay de prononciation enrichi : syllabes, transcription IPA (français/italien/géorgien) et surbrillance karaoké synchronisée sur l'audio.
- Journal des versions consultable depuis l'accueil (`src/Changelog.jsx`).

### Connu
- La surbrillance karaoké reste bloquée sur la première syllabe pour les clips chinois — correctif en cours.

## [0.1.1] - 2026-08-03

### Retiré
- Anciens dossiers d'images pré-migration et `cityStories.js` orphelin (~86 Mo), remplacés par `src/data/chine.js` + `public/images/generated/chine/`.

## [0.1.0] - 2026-08-03

### Ajouté
- Version de référence : composeur de voyage multi-pays (France, Italie, Géorgie, Chine) avec la Chine migrée vers le pipeline image/audio partagé.
