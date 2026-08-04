# Roote

*Un carnet cartographique, pas un moteur de réservation.*

**En ligne : [trip-composer-eight.vercel.app](https://trip-composer-eight.vercel.app)**

Roote compose un itinéraire à partir de deux réponses — un pays choisi sur la carte, une durée — puis le donne à lire comme un carnet de voyage : des étapes ordonnées, les liaisons entre elles, deux ou trois ancres par ville. Le reste des journées reste délibérément vide.

Quatre destinations tracées à ce jour : France, Italie, Géorgie et Chine — 28 villes en tout, de six à huit par pays.

## Le parcours

1. **Composer** — sur la carte du monde, choisir un pays balisé, un cadrage régional facultatif, une durée et un rythme. Un aperçu se met à jour en direct : nombre d'étapes, tracé, kilomètres, demi-journées laissées libres.
2. **Parcourir** — la carte du pays trace le fil des étapes ; un tiroir donne le cadre de l'étape sélectionnée — où dormir, le moment signature, la liaison suivante — et ouvre le plan de la ville.
3. **Lire** — un chapitre en scrollytelling déroule les lieux, la table repérée et le portrait de la ville.

## Ce que Roote n'est pas

Ni une réservation, ni un comparateur de prix. Roote ne vend ni vol ni hôtel : il vend une structure qui laisse la place à la spontanéité. Le modèle économique n'est pas encore tranché.

## Démarrer

```bash
npm install
npm run dev      # serveur de développement
npm run build    # build de production dans dist/
```

## Contenu

Deux pipelines locaux alimentent le carnet. Aucun des deux ne demande de clé d'API ni de service payant — un parti pris du projet.

### Photos — `scripts/fetch-photos.mjs`

Récupère les visuels manquants sur Wikimedia Commons (API publique) et écrit les crédits — auteur, licence, page source — dans `src/data/photoCredits.js`.

```bash
npm run photos                        # tout ce qui manque
node scripts/fetch-photos.mjs italie  # une seule destination
node scripts/fetch-photos.mjs --force # re-télécharge
```

### Prononciation — `scripts/build-pronunciation.mjs`

Pré-rend les noms de villes et de plats en clips audio avec Piper, un moteur de synthèse vocale neuronal qui tourne en local : les clips sont identiques sur toutes les machines et ne coûtent rien à l'exécution. Prérequis réels : le binaire `piper`, `afconvert` (macOS, conversion vers `.m4a`) et, en option, `espeak-ng` pour la transcription IPA affichée dans l'overlay de prononciation.

```bash
node scripts/build-pronunciation.mjs
```

Le script suit la langue déclarée par chaque ville, pas un pays en particulier : une langue absente de la table de voix retombe simplement sur la voix du navigateur.

## Données

Chaque destination est un fichier `src/data/<pays>.js` (`france.js`, `italie.js`, `georgie.js`, `chine.js`) qui exporte l'identité du pays — code numérique ISO utilisé pour le repérer sur le fond de carte, régions, liaisons ferroviaires entre villes — et son tableau `cities` : plan de repérage, ancres de l'étape, points d'intérêt, cuisine, table recommandée. `src/data/index.js` agrège ces fichiers dans `destinations` et expose quelques accès (`destinationById`, `citiesOf`, `regionsOf`).

Pour ajouter une destination : créer le fichier sur ce modèle, l'ajouter à `destinations` dans `src/data/index.js`, puis lancer les deux pipelines de contenu pour ses photos et — si sa langue n'est pas encore couverte — sa voix.

## Mesure d'audience

Deux outils, tous deux sans cookie — donc sans bannière de consentement, parce qu'il n'y a rien à consentir : la mesure est anonyme et agrégée, personne n'est suivi d'une visite à l'autre.

- **Vercel Analytics** pour le trafic. Rien à configurer côté code ; à activer une fois dans les réglages du projet Vercel.
- **PostHog** pour le produit : la capture automatique, plus trois moments qui disent si Roote fonctionne — `itineraire_compose` (avec pays, cadrage, durée, nombre d'étapes, rythme), `ville_ouverte` et `chapitre_ouvert`.

La clé se passe par variable d'environnement, jamais dans le dépôt : copier `.env.example` en `.env.local` pour un essai local, renseigner les mêmes variables côté Vercel pour la production. Sans clé, la mesure ne démarre pas et l'app tourne normalement — et elle ne démarre jamais en développement, pour ne pas polluer les chiffres.

## Crédits

- **Photographies** — Wikimedia Commons ; auteur, licence et page source de chaque image dans `src/data/photoCredits.js`.
- **Typographie** — paire Collletttivo (Ortica, Mattone, Necto Mono) sous licence SIL Open Font License ; fichiers de licence dans `public/fonts/`.
- **Voix** — synthèse Piper, modèles neuronaux locaux.

La licence du code n'est pas encore choisie.

## Accessibilité

Navigation clavier sur les contrôles et les contenus interactifs — y compris la sélection d'un pays sur la carte (rôle bouton, Entrée/Espace) —, contrastes lisibles, textes alternatifs descriptifs et version sans mouvement pour `prefers-reduced-motion`.
