# Design System

## Theme

Carnet cartographique monochrome, inspiré du papier imprimé et de la photographie argentique. Les cartes et l’interface utilisent le noir et blanc, tandis que les photographies restent pleinement en couleur. Fond ivoire froid, encre presque noire et gris minéraux.

## Color

- Paper: `#efeee9`
- Paper bright: `#faf9f6`
- Ink: `#191a19`
- Muted ink: `#686965`
- Map land: `#d0d0cb`

## Typography

Paire Collletttivo sous licence SIL Open Font License : Ortica Linear Light pour les titres de ville et les grands moments narratifs, Mattone Regular/Bold pour la carte, les commandes et les légendes.

## Layout

Expérience desktop plein écran. La carte occupe le viewport. Les informations locales apparaissent en couches successives : plan urbain, fiche photographique, chapitre immersif.

Le chapitre réserve une colonne fixe à droite au plan de repérage. La séquence éditoriale occupe le reste de l’écran : photographie couleur plein cadre, titre, récit puis informations pratiques. Chaque lieu constitue une hauteur de viewport complète.

## Composition

L’entrée dans le produit est un écran de composition : la carte du monde occupe tout le fond, les pays balisés sont teintés dans le beige du carnet et virent au rouge une fois choisis. Le panneau de gauche, papier translucide sur la carte, empile les questions dans l’ordre — le lieu, le cadrage régional, la durée, le rythme — chacune séparée par un filet. La durée s’affiche en très grand corps Ortica entre deux boutons ronds : c’est le seul chiffre monumental de l’écran.

L’aperçu se met à jour à chaque réglage sans jamais recharger la carte : nombre d’étapes, tracé écrit en toutes lettres, kilomètres, puis le compte de demi-journées laissées libres. Une durée impossible affiche un avertissement et désactive la composition ; une durée trop longue prévient simplement que des journées resteront vides. Les points des villes retenues apparaissent sur la carte au fur et à mesure, en fondu.

## Le cadre

Dans le tiroir, sous les trois accès au récit, un bandeau « Le cadre » aligne les trois ancres de l’étape — dormir, le moment signature, la liaison suivante — en trois cellules égales bordées, icône à gauche, libellé en petites capitales et intitulé en Ortica. L’en-tête du bandeau porte à droite le décompte des demi-journées libres. Le vide fait partie de la fiche, il n’est pas une absence d’information.

## Disclosure

La destination sélectionnée s’ouvre comme une fiche photographique flottante. Une image dominante donne l’atmosphère, trois lignes donnent accès aux détails, puis une action explicite mène au plan urbain. Les informations ferroviaires restent secondaires dans un billet technique compact.

Le passage pays → ville part physiquement du pin actif : zoom ralenti de la carte générale ancré sur la ville, impulsion circulaire puis révélation du plan local par `clip-path`. Le halo d’entrée éclôt lui aussi depuis le point de la ville — il ne dérive plus depuis un angle — et tous ces mouvements partagent la même origine. La continuité visuelle reste perceptible pendant toute la transition.

## Photography

La photographie est un niveau de contenu principal. Les visuels de chapitre sont en couleur, affichés sans filtre et recadrés avec `object-fit: cover`. L’image d’ouverture est prioritaire ; les suivantes utilisent le chargement différé. Couverture, gare, lieux et cuisine ont chacun leur propre image : aucun visuel n’est répété dans un même parcours.

## Scrollytelling

Le plan urbain reste fixé pendant la lecture. L’observation des sections active le repère correspondant, recentre les tuiles et met à jour la légende. Réciproquement, chaque repère et chaque ligne de légende permettent un scroll doux vers le lieu associé.

Sous l’itinéraire, le module fixe se prolonge par un portrait volontairement bref : population, repère historique et un élément de vie locale ou sportive. Le portrait disparaît sous 900 px ou lorsque la hauteur disponible devient insuffisante.

## Cuisine

La cuisine est un chapitre à part entière et non un calque posé sur les photographies. Après le dernier lieu, une section pleine hauteur rassemble plusieurs plats de la ville sous forme de polaroids légèrement inclinés, posés côte à côte et décalés en hauteur comme des souvenirs étalés sur une table. Chaque carte garde le cadre papier, la rotation propre et le redressement au survol. Un plat encore sans photographie conserve son cadre et affiche un tirage vierge tramé, à la manière d’un emplacement laissé libre dans l’album.

La section se referme sur une table repérée, traitée comme une carte de visite gardée du voyage : un encart papier bordé, l’identité du lieu à gauche en Ortica, les informations pratiques à droite derrière un filet vertical, et une action explicite qui ouvre l’adresse dans Google Maps. Sous 680 px l’encart s’empile et le filet devient horizontal. Les crédits photographiques ferment la section en très petit corps, comme la mention cartographique du plan.

## Motion

Transitions principales avec une courbe `cubic-bezier(.16, 1, .3, 1)`, sans rebond. Le mode `prefers-reduced-motion` supprime les animations non essentielles et le masque de révélation.

## Responsive

La carte reste le fond continu de l’expérience. Sous 900 px, la fiche destination s’élargit puis devient une composition verticale. Le plan de ville passe en module inférieur et le chapitre empile photographie puis récit. La mini-carte reste visible sous une forme compacte, sans légende persistante, afin de ne jamais masquer le texte principal.
