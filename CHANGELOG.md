# Changelog

Format inspiré de [Keep a Changelog](https://keepachangelog.com/fr/). Reflété dans
l'app via `src/data/changelog.js` (lien discret en bas de l'accueil).

## [0.3.0] - 2026-08-03

### Ajouté
- Le composeur (`Planner.jsx`) devient un stepper à 5 étapes (lieu, cadrage, durée, rythme, départ) au lieu d'un long formulaire à une seule vue.
- Carte du monde du planificateur : choisir un pays y zoome désormais (`PlannerMap.jsx`, calcul de `zoom` via `path.bounds()`), et chaque pays n'affiche plus que sa masse continentale principale (`mainlandOnly`, filtre les enclaves/îles éloignées d'un `MultiPolygon`).

### Modifié
- Écran de calcul : nouvelle animation d'entrée des cartes (pile en éventail, arrivée de loin très floue puis mise au point par paliers façon révélation d'image IA), cadencée sur 6 secondes avec un tempo mieux étalé (`ComputingScreen.jsx`, `.computing-card` / `@keyframes computing-card-in`).
- Les cartes de l'écran de calcul affichent la photo réelle de chaque ville (réutilise `stop.image`, déjà présent sur chaque étape) au lieu du sceau et du nom seuls, dans un cadre façon polaroïd « à goûter » sans transcription audio.
- Fond de l'écran de calcul simplifié en aplat `--raya-paper` (l'ancien voile flouté/saturé laissait transparaître la couleur du pays sélectionné en arrière-plan).
- « Entrer dans le chapitre » renommé « Découvrir la ville » (`CityMap.jsx`).

### Corrigé
- Flash d'écran à la fin du calcul : `App.jsx` précharge désormais la carte du voyage (même `WorldMap`, même clé) derrière l'écran de calcul avant la révélation, au lieu de la démonter/remonter au moment de basculer — la fiche de la première ville apparaît en glissade sur une carte déjà stabilisée.

## [0.2.2] - 2026-08-03

### Corrigé
- Le bouton « Changer de voyage » ne répondait pas au clic : `.map-only-app .topbar` a `pointer-events: none` mais seul `.brand` récupérait `pointer-events: auto`, pas `.topbar-actions` — les clics traversaient jusqu'à la carte SVG en dessous.

### Modifié
- Points de ville (carte du planificateur) : pop asynchrone échelonné (70 ms/point) depuis leur propre centre (`transform-box: fill-box`) au lieu d'un scale global depuis le coin de la carte.
- Journal des versions : ajout d'un onglet « Stack technique » (`src/data/stack.js`).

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
