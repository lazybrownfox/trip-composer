# Changelog

Format inspiré de [Keep a Changelog](https://keepachangelog.com/fr/). Reflété dans
l'app via `src/data/changelog.js` (lien discret en bas de l'accueil).

## [0.14.1] - 2026-08-09

### Corrigé
- Le bandeau fixe du chapitre (« Retour au plan ») recouvrait le texte qui
  défilait juste en dessous, ligne après ligne, sur chaque lieu de chaque
  ville. Un dégradé plein format posé derrière garantit désormais un contraste
  constant, plutôt qu'un fond qui n'existait que sous les boutons.
- Le bouton de fermeture du tiroir recouvrait le dernier mot de la phrase
  d'accroche — sur toutes les destinations, pas seulement certaines.
- Le bloc « Le cadre » (Dormir / Moment signature / Rejoindre l'étape) et la
  liste Atmosphère / À goûter / À voir coupaient leur texte à l'ellipse dès
  qu'il dépassait un mot ou deux — deux des trois ancres de chaque étape
  étaient concrètement illisibles. Les deux passent maintenant sur deux
  lignes plutôt que d'être tronqués.
- Sur le plan de ville, les pins trop proches (gare, marché, chapelle...) se
  chevauchaient au point qu'un lieu sur quatre devenait impossible à cliquer
  individuellement. Ils s'écartent maintenant en éventail quand ils se
  touchent. Même correctif sur la carte du pays, où deux villes proches
  (Milan/Venise, par exemple) pouvaient superposer leurs cartouches.
- La liste « Le plan de la ville » n'était qu'un repère visuel : cliquer un
  lieu n'ouvrait pas son chapitre. Elle sert désormais aussi de raccourci,
  utile quand les pins se chevauchent encore trop pour être cliqués un par
  un.
- La photo manquante de « Pane e panelle » (Palerme) affichait un rectangle
  vide sans explication.
- La transition animée entre deux villes (~3,7 s) ne montrait qu'un cercle
  qui pulse, sans nom de destination.

### Ajouté
- Sur mobile, le CTA du composeur (Suivant / Composer l'itinéraire) reste
  toujours atteignable : il est ancré en bas de la fiche plutôt que de
  dépendre du scroll interne.
- La languette du tiroir mobile se tire maintenant comme un rideau : son
  contenu se découvre au fur et à mesure qu'on la fait glisser, au lieu
  d'apparaître d'un bloc au relâcher. Petit rebond à l'ouverture, poignée à
  deux traits plus reconnaissable qu'une simple barre.

## [0.14.0] - 2026-08-07

### Ajouté
- Départ direct : le composeur n'est plus un péage. Un premier clic sur un pays
  le cadre sur la carte, un second lance le voyage — tout le pays, sept jours,
  rythme équilibré. La légende de la carte annonce le geste quand on survole le
  pays déjà choisi.
- Le même raccourci (« Explorer tout de suite ») est posé en tête de la fiche
  pays, avec le détail de ce qu'on obtient. Il est volontairement plus discret
  que le bouton plein du composeur : le réglage reste le chemin principal, le
  départ direct est une sortie de secours pour qui veut juste voir.

### Notes
- Le raccourci part des réglages courants, pas de constantes en dur : si on a
  déjà choisi une région ou changé la durée avant de le cliquer, ces choix sont
  gardés.

## [0.13.3] - 2026-08-07

### Modifié
- Douze superlatifs qui n'engageaient rien (« sans équivalent ailleurs dans le
  pays », « parmi les plus photographiées du pays ») remplacés par ce qu'ils
  prétendaient dire. Les vingt autres reposent sur un fait vérifiable — le
  maglev de Shanghai, les 1 600 mètres du Baïkal, la pente de 48 % du Pilate —
  et sont gardés : adossé à un chiffre, un superlatif est une information.

## [0.13.2] - 2026-08-07

### Modifié
- Le temps libre se compte en demi-journées partout. Le rail horaire était la
  dernière surface à parler en heures (« 6 h libres ») : il convertit désormais
  avec l'arithmétique du reste du produit — une journée vaut deux demi-journées.
  Trois états seulement : journée pleine, une demi-journée libre, deux
  demi-journées libres.

## [0.13.1] - 2026-08-07

### Modifié
- Seize descriptions de lieux réécrites en Suisse et en Russie, où 37 % et 29 %
  d'entre elles ouvraient sur une date de construction plutôt que sur ce qu'on
  voit. Réordonnées sans ajouter le moindre fait ; aucun pays ne dépasse plus
  15 %. Le défaut était marginal ailleurs — l'Italie était déjà à 0 %.
- Le bouton de fin de chapitre disait « Fin du parcours » quand le précédent
  disait « Continuer le voyage » : un seul mot pour la chose, `voyage`.

### Notes
- L'audit des onze occurrences de termes bannis par le lexique a montré que dix
  étaient des emplois génériques parfaitement corrects (le « parcours en sept
  étapes » d'un spa, le « circuit combiné » train + téléphérique). La règle ne
  vise que le vocabulaire du produit pour ses propres objets ; `TONE.md` le
  précise désormais.

## [0.13.0] - 2026-08-07

### Ajouté
- `TONE.md` : brief éditorial qui fixe la voix du contenu. Trois principes
  (concret plutôt que lyrique, chaleureux sans emprunter, proposer plutôt que
  prescrire), un lexique arbitré, et le relevé de ce que l'audit trouve
  réellement — dont deux non-problèmes : la copy ne contient **aucun**
  impératif (217 infinitifs de conseil, le registre est déjà bon) et seulement
  une vingtaine de clichés.

### Modifié
- Les cartes de portrait de ville affichaient une catégorie plutôt qu'un fait :
  « Rituel local » revenait huit fois, « Urbanisme » quatre. Les 30 étiquettes
  dupliquées sont réécrites en angle propre à la ville — Florence « Quatre
  quartiers », Lausanne « Chaque nuit », Los Angeles « La lumière ». 73 cartes,
  73 étiquettes distinctes.
- Seize adjectifs de brochure remplacés par ce qu'ils prétendaient résumer :
  « les terrasses sont spectaculaires » devient « les terrasses s'éclairent d'un
  coup à la tombée du jour ». Les trois « riche » restants sont littéraux.

### Corrigé
- L'accueil annonçait « Quatre pays sont balisés » alors qu'il y en a dix ; le
  décompte est maintenant calculé. `PRODUCT.md` portait la même erreur.
- L'alerte de durée parlait du « contenu balisé », un terme d'équipe qui n'a de
  sens qu'en interne.

## [0.12.0] - 2026-08-07

### Ajouté
- Back office de curation photo et texte (`tools/curation`, `npm run curate`) :
  revue ville par ville de chaque image à côté de son texte éditorial,
  confirmation/rejet/remplacement, recherche multi-sources (Wikimedia Commons,
  Openverse, Pexels), upload par fichier ou par URL, et un mode focus plein
  écran pour enchaîner au clavier. Toute image entrante est recadrée à 1800 px
  et réencodée avant écriture, pour ne pas regonfler le dépôt.

### Modifié
- Photos revues à la main via l'outil : Moscou (place Rouge, métro, Kremlin,
  blinis, borsch), Chine (Hong Kong, Shenzhen, Chongqing, Guilin) et Syracuse.

## [0.11.1] - 2026-08-07

### Corrigé
- `cote-d-ivoire/abidjan-hero.jpg` avait régressé vers un cadrage plus étroit :
  retour au skyline large du Plateau.
- Sept photos de ville ni bonnes avant ni bonnes après ont été refaites depuis
  Commons : Sighnaghi, Konya, San-Pédro, Florence, Antalya, Marseille, Genève.

### Notes
- L'hypothèse de départ — « l'audit d'iconicité de la 0.8.0 a dégradé les
  photos » — était fausse. Sur neuf fichiers suspects, la comparaison visuelle
  avant/après a montré que l'audit en avait amélioré cinq malgré un ratio
  inhabituel. Un ratio étrange peut être un panorama volontaire : ne jamais
  conclure à une régression sur le seul historique git.

## [0.11.0] - 2026-08-07

### Modifié
- L'horloge de la journée passe d'un composant verbeux à un rail vertical fin
  calé à gauche, en `mix-blend-mode: difference` pour s'inverser proprement sur
  fond clair comme sombre. Ticks aux heures majeures, texte réduit au bloc actif
  et à l'heure courante, masquage 120 ms après la fin du défilement.
- Le composeur perd son étape « Le départ » : l'aperçu de l'itinéraire et le
  bouton de composition rejoignent l'étape « Le rythme ». Les libellés du
  stepper, jusque-là réservés aux lecteurs d'écran, deviennent visibles ; les
  quatre eyebrows redondants qui les répétaient sont supprimés.
- Les durées d'étape s'écrivent « 3 jours » au lieu de « Jours 1–3 ».

### Corrigé
- Photos des gares de Chongqing, Hong Kong et Xi'an : elles montraient un arrêt
  de bus, une salle d'attente et une façade secondaire au lieu de la gare.

## [0.10.0] - 2026-08-06

### Ajouté
- Les cartes polaroïd des points d'intérêt, sur le plan de ville, sont
  désormais cliquables : elles ouvrent le récit directement sur ce lieu au
  lieu de partir systématiquement du premier chapitre.
- Sur mobile, quand aucun pays n'est encore choisi, le globe déborde
  verticalement pour occuper l'écran façon affiche plutôt que de rester
  minuscule, cantonné à la largeur disponible.
- La fiche destination gagne une barre d'étape dédiée (précédent/suivant,
  compteur, « Découvrir la ville ») au lieu d'un en-tête minimal.

### Modifié
- Les cartes polaroïd des points d'intérêt n'affichent plus que la photo du
  lieu — le titre et la note, redondants avec le récit qu'elles ouvrent,
  sont retirés.

### Corrigé
- Sur mobile, le lien « Journal des versions » se retrouvait caché derrière
  la fiche destination ancrée en bas.
- Le bloc actif de l'horloge de journée grandissait aussi verticalement pour
  se signaler, ce qui le faisait déborder sur le libellé du bloc voisin
  quand les créneaux sont serrés (durées courtes, bord à bord) : l'échelle
  est maintenant strictement horizontale.

## [0.9.0] - 2026-08-06

### Corrigé
- L'arrivée sur une ville plonge enfin depuis le ciel vers la terre : c'est un vrai
  niveau de zoom cartographique (tuiles) qui descend progressivement vers le
  cadrage final, et non un `transform: scale()` cosmétique — qui laissait voir un
  rectangle plus petit que l'écran quand on essayait de partir d'une vue large.
  Résout le point noté « connu » en 0.4.1.
- Sur mobile, le pays choisi restait parfois masqué par la fiche destination : la
  fiche est maintenant ancrée en bas et plafonnée en hauteur, et le recentrage de
  la carte vise la moitié haute encore dégagée.

### Ajouté
- Transition animée (arc) sur la carte du monde entre deux étapes consécutives,
  avant l'entrée automatique dans la ville suivante.
- Sur mobile, la fiche destination devient une feuille tirable (bottom sheet) :
  poignée à glisser pour l'ouvrir/fermer plutôt qu'un simple bouton.
- Six nouveaux visuels pour la Côte d'Ivoire (Abidjan, Assinie, Korhogo, plats
  locaux), crédités Wikimedia Commons.

### Modifié
- Molette de zoom du plan de ville plus fine et proportionnelle au geste, au lieu
  de sauts par palier entier.

## [0.5.0] - 2026-08-04

### Ajouté
- Mesure d'audience : Vercel Analytics pour le trafic, PostHog pour le produit —
  capture automatique plus trois événements délibérés (`itineraire_compose` avec pays,
  cadrage, durée, étapes et rythme ; `ville_ouverte` ; `chapitre_ouvert`).
- `.env.example` et une section du README : la clé passe par variable
  d'environnement, jamais par le dépôt. Sans clé, la mesure ne démarre pas et l'app
  tourne normalement ; elle ne démarre jamais en développement.

### Modifié
- Visuels allégés à la main : 148 Mo → 89 Mo à dimensions égales. Neuf images
  dépassent encore 1 Mo, dont `chine/chongqing-hero.jpg` à 3,4 Mo.

### Notes
- PostHog est configuré sans cookie ni stockage local (`persistence: "memory"`), sans
  profil et sans enregistrement de session : la mesure est anonyme et agrégée, donc
  aucune bannière de consentement à poser sur un site qui n'a ni compte ni panier.
- `posthog-js` pèse plus de 200 ko, un tiers du bundle : il est importé à la demande,
  dans son propre morceau, et seulement quand une clé existe. Le bundle principal
  reste à 573 ko.

## [0.4.1] - 2026-08-04

### Ajouté
- Première mise en ligne : <https://trip-composer-eight.vercel.app>.
- `.vercelignore` — sans lui, le CLI envoie aussi `dist/`, plus lourd que les sources
  puisqu'il embarque une copie des images, et le dossier d'orchestration `.claude-flow/`.

### Connu
- Les visuels pèsent 148 Mo, jusqu'à 4,3 Mo l'unité pour des images affichées en pleine
  page : c'est le prochain sujet côté performance. Cinq images de POI et quatorze de plats
  manquent encore ; les plats dégradent en cadre vide comme prévu, les POI donnent une
  image cassée.
- L'arrivée sur une ville n'a pas encore sa descente progressive depuis le ciel.

## [0.4.0] - 2026-08-03

### Ajouté
- Hong Kong a enfin sa prononciation : faute de modèle Piper cantonais, le clip est rendu
  par la voix `Sinji` du système (`systemVoices` dans `scripts/build-pronunciation.mjs`) —
  une vraie voix zh-HK, là où le mandarin aurait simplement dit le nom de travers.
- `README.md` : présentation du produit, démarrage, les deux pipelines de contenu et leurs
  prérequis réels, structure des données, crédits et licences.
- `vercel.json` : en-têtes de cache pour `/images`, `/audio` et `/fonts`. Pas de
  `immutable` : ces noms de fichiers ne portent pas d'empreinte de contenu, une image
  re-téléchargée resterait figée un an chez les visiteurs.

### Modifié
- Les voix sonnent moins mécaniques. Piper tournait sur ses réglages par défaut, qui
  laissent un mot isolé parfaitement plat : le débit est posé (`length-scale 1.2`) et
  surtout la durée des phonèmes varie davantage (`noise-w-scale 1.05`) — c'est cette
  irrégularité qui fait entendre un accent plutôt qu'une suite de syllabes calibrées.
- Voix française : `upmc` (locuteur 0) remplace `siwis`.
- Clips en AAC 64 kb/s au lieu de 40 : à 40, les sifflantes grésillaient et ajoutaient
  leur propre couleur métallique.
- L'app ne ralentit plus la lecture à 0,85× (`Pronunciation.jsx`) : le débit posé est
  désormais rendu dans le clip, et l'étirement temporel métallisait la voix.
- `PRODUCT.md` : le périmètre annonçait trois destinations et ignorait la Géorgie,
  pourtant complète et branchée.

### Corrigé
- **La surbrillance karaoké restait bloquée sur la première syllabe** (bug connu depuis
  0.2.0, et général — pas seulement sur les clips chinois). L'index actif calculé par le
  minutage portait sur le tableau des morceaux *séparateurs compris* (0, 2, 4…), tandis
  que le rendu le comparait à un compteur qui les saute (0, 1, 2…) : seule la première
  syllabe pouvait satisfaire l'égalité, toutes les autres passaient directement en
  « déjà dite ». Les poids sont maintenant calculés sur la seule suite des syllabes.
- Description de la page (`index.html`) : elle annonçait encore « un itinéraire de 14 jours
  en Chine », vestige d'avant le passage en multi-pays.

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
