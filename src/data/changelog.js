// Journal des versions affiché dans l'app (lien discret en bas de l'accueil).
// Reflète CHANGELOG.md à la racine du dépôt — les deux sont mis à jour ensemble
// à chaque commit notable.
const changelog = [
  {
    version: "0.14.1",
    date: "2026-08-09",
    items: [
      "Le bandeau fixe du chapitre recouvrait le texte qui défilait dessous, et le bouton de fermeture du tiroir mangeait le dernier mot de l'accroche : les deux ont désormais un fond qui suit le contenu au lieu de le recouvrir à moitié.",
      "« Le cadre » et la liste Atmosphère/À goûter/À voir coupaient leur texte à l'ellipse dès qu'il dépassait un mot ou deux. Ils passent maintenant sur deux lignes plutôt que d'être tronqués.",
      "Les pins trop proches sur le plan de ville, et les cartouches de villes voisines sur la carte du pays, s'écartent désormais en éventail au lieu de se chevaucher.",
      "La liste « Le plan de la ville » ouvre maintenant le chapitre au clic, plutôt que d'être un simple repère visuel.",
      "Sur mobile, le CTA du composeur reste toujours atteignable, et la languette du tiroir se tire comme un rideau plutôt que de basculer d'un bloc.",
    ],
  },
  {
    version: "0.14.0",
    date: "2026-08-07",
    items: [
      "On peut partir sans répondre à une seule question : un premier clic sur un pays le cadre, un second lance le voyage. Sept jours, rythme équilibré, tout le pays.",
      "Le même raccourci est posé en tête de la fiche pays, au-dessus du composeur, qui reste là pour qui veut régler la durée, la région et le rythme.",
    ],
  },
  {
    version: "0.13.3",
    date: "2026-08-07",
    items: [
      "Douze superlatifs qui n'engageaient rien (« sans équivalent ailleurs dans le pays ») remplacés par ce qu'ils prétendaient dire. Ceux qui reposent sur un chiffre vérifiable sont gardés.",
    ],
  },
  {
    version: "0.13.2",
    date: "2026-08-07",
    items: [
      "Le temps libre se compte en demi-journées partout : le rail horaire, dernière surface à parler en heures, s'aligne sur le reste du produit.",
    ],
  },
  {
    version: "0.13.1",
    date: "2026-08-07",
    items: [
      "Les descriptions de lieux en Suisse et en Russie commençaient presque toutes par une date de construction. Elles ouvrent maintenant sur ce qu'on voit, l'histoire venant ensuite.",
      "Le bouton de fin de chapitre disait « Fin du parcours » quand le précédent disait « Continuer le voyage ».",
    ],
  },
  {
    version: "0.13.0",
    date: "2026-08-07",
    items: [
      "Passe de ton sur le contenu : les cartes de portrait de ville n'affichent plus une catégorie (« Rituel local », « Urbanisme ») mais un angle propre à la ville. Trente villes réécrites, plus aucune étiquette en double.",
      "Nettoyage des adjectifs de brochure dans les descriptions de lieux : on décrit ce qu'on voit plutôt que de le qualifier de spectaculaire.",
      "Correction : l'accueil annonçait quatre pays balisés alors qu'il y en a dix. Le décompte se met désormais à jour tout seul.",
    ],
  },
  {
    version: "0.12.0",
    date: "2026-08-07",
    items: [
      "Photos revues à la main pour Moscou, la Chine et la Sicile, via un nouvel outil de curation interne.",
    ],
  },
  {
    version: "0.11.1",
    date: "2026-08-07",
    items: [
      "Correction : la photo d'Abidjan avait régressé vers un cadrage plus étroit. Sept autres photos de ville, mauvaises de longue date, ont été refaites (Florence, Marseille, Genève, Antalya, Konya, Sighnaghi, San-Pédro).",
    ],
  },
  {
    version: "0.11.0",
    date: "2026-08-07",
    items: [
      "L'horloge de la journée devient un rail vertical fin calé au bord de l'écran : elle ne s'affiche que pendant le défilement et n'écrit que l'heure du bloc en cours.",
      "Le composeur perd son étape récapitulative : l'aperçu de l'itinéraire s'affiche directement sous le choix du rythme, et les étapes du composeur sont enfin lisibles.",
      "Les durées d'étape s'écrivent « 3 jours » plutôt que « Jours 1–3 ».",
      "Correction : photos des gares de Chongqing, Hong Kong et Xi'an, qui montraient un arrêt de bus ou une salle d'attente au lieu de la gare.",
    ],
  },
  {
    version: "0.10.0",
    date: "2026-08-06",
    items: [
      "Les cartes polaroïd des points d'intérêt sur le plan de ville sont cliquables : elles ouvrent le récit directement sur ce lieu, et n'affichent plus que sa photo.",
      "Sur mobile, le globe (avant tout choix de pays) occupe désormais tout l'écran façon affiche.",
      "La fiche destination gagne une barre d'étape dédiée avec « Découvrir la ville ».",
      "Correction : le bloc actif de l'horloge de journée pouvait déborder sur le libellé du bloc voisin quand les créneaux sont très courts.",
    ],
  },
  {
    version: "0.9.0",
    date: "2026-08-06",
    items: [
      "L'arrivée sur une ville plonge enfin depuis le ciel vers la terre, en un vrai zoom cartographique progressif.",
      "Une transition animée relie désormais deux étapes consécutives sur la carte du monde.",
      "Sur mobile, la fiche destination se tire comme une feuille et ne masque plus le pays choisi sur la carte.",
      "Six nouveaux visuels pour la Côte d'Ivoire.",
    ],
  },
  {
    version: "0.5.0",
    date: "2026-08-04",
    items: [
      "Les photographies se chargent nettement plus vite : elles ont perdu 40 % de leur poids sans rien perdre de leur taille à l'écran.",
      "Mesure d'audience anonyme et sans cookie — ni bannière, ni suivi d'une visite à l'autre.",
    ],
  },
  {
    version: "0.4.1",
    date: "2026-08-04",
    items: [
      "Roote est en ligne.",
      "Le plan d'une ville s'ouvre maintenant cadré sur l'ensemble de ses points d'intérêt, et chaque étiquette porte la photo du lieu.",
    ],
  },
  {
    version: "0.4.0",
    date: "2026-08-03",
    items: [
      "Les voix qui prononcent les noms de villes et de plats sonnent moins mécaniques : débit plus posé, durées de syllabes moins régulières — c'est ce qui fait entendre un accent plutôt qu'une suite de sons calibrés.",
      "Nouvelle voix française, et un son plus propre pour tous les clips.",
      "Hong Kong se dit enfin en cantonais, et non plus en mandarin approximatif.",
      "Correction : pendant l'écoute, la surbrillance restait bloquée sur la première syllabe au lieu de suivre le mot jusqu'au bout.",
    ],
  },
  {
    version: "0.3.0",
    date: "2026-08-03",
    items: [
      "Le composeur devient un stepper (lieu → cadrage → durée → rythme → départ), une étape à la fois, plutôt qu'un long formulaire.",
      "Sur la carte du monde du planificateur, choisir un pays y zoome désormais (au lieu de rester sur la vue globale) et n'affiche plus que sa masse continentale principale.",
      "Écran de calcul : les cartes des villes arrivent maintenant de très loin, floues, en pile légèrement éventail — un effet façon révélation d'image IA — cadencé sur 6 secondes avec un tempo mieux étalé.",
      "Ces cartes affichent désormais une vraie photo de chaque ville (façon carte polaroïd « à goûter ») plutôt qu'un simple sceau et un nom.",
      "Correction du flash d'écran à la fin du calcul : la carte du voyage est désormais préchargée derrière l'écran de calcul, si bien que le parcours apparaît déjà stabilisé, avec la fiche de la première ville qui glisse en place.",
      "Le fond de l'écran de calcul est simplifié en aplat uni (l'ancien effet de flou laissait transparaître la couleur du pays sélectionné).",
      "« Entrer dans le chapitre » renommé « Découvrir la ville » sur la carte de ville.",
    ],
  },
  {
    version: "0.2.2",
    date: "2026-08-03",
    items: [
      "Correction : le bouton « Changer de voyage » ne réagissait pas au clic (le topbar avait pointer-events désactivé et seul le badge de destination était rouvert).",
      "Les points de ville sur la carte du planificateur apparaissent maintenant en pop asynchrone depuis leur propre centre, au lieu de sembler surgir du coin gauche de la carte.",
      "Le journal des versions gagne un onglet « Stack technique » listant les technologies embarquées.",
    ],
  },
  {
    version: "0.2.1",
    date: "2026-08-03",
    items: [
      "Nouveau titre « Roote, travel planner » et logo débarrassé de sa baseline.",
      "Wordmark en Necto Mono (Collletttivo, licence OFL).",
    ],
  },
  {
    version: "0.2.0",
    date: "2026-08-03",
    items: [
      "Prononciation audio Piper (voix neuronale locale) pour la France, l'Italie et la Géorgie, en plus de la Chine.",
      "Overlay de prononciation enrichi : syllabes, transcription IPA et surbrillance karaoké synchronisée sur l'audio.",
      "Journal des versions consultable depuis l'accueil.",
    ],
  },
  {
    version: "0.1.1",
    date: "2026-08-03",
    items: [
      "Retrait des anciens dossiers d'images pré-migration et de cityStories.js, orphelins depuis la migration de la Chine vers le pipeline partagé.",
    ],
  },
  {
    version: "0.1.0",
    date: "2026-08-03",
    items: [
      "Version de référence : composeur de voyage multi-pays (France, Italie, Géorgie, Chine).",
    ],
  },
];

export default changelog;
