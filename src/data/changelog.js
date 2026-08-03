// Journal des versions affiché dans l'app (lien discret en bas de l'accueil).
// Reflète CHANGELOG.md à la racine du dépôt — les deux sont mis à jour ensemble
// à chaque commit notable.
const changelog = [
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
