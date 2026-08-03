// Liste des technologies embarquées, affichée dans l'onglet "Stack" du journal
// des versions. À tenir à jour avec package.json et les choix d'archi notables.
const stack = [
  {
    category: "Socle & build",
    items: [
      { name: "React 19", role: "Composants d'interface, état local" },
      { name: "Vite 6", role: "Serveur de dev + build, HMR quasi instantané" },
      { name: "@vitejs/plugin-react", role: "Support JSX/Fast Refresh pour Vite" },
      { name: "ESLint 9", role: "Lint du code (config flat + hooks React)" },
    ],
  },
  {
    category: "Cartographie",
    items: [
      { name: "d3-geo", role: "Projection Natural Earth, tracé des routes" },
      { name: "topojson-client", role: "Décompression de la topologie monde en GeoJSON" },
      { name: "world-atlas", role: "Données topologiques des pays (110m)" },
    ],
  },
  {
    category: "Interface",
    items: [{ name: "lucide-react", role: "Icônes SVG (flèches, compas, etc.)" }],
  },
  {
    category: "Audio & voix",
    items: [
      {
        name: "Piper",
        role: "Synthèse vocale neuronale locale, hors-ligne — prononciation FR/IT/GE/ZH générée à la préparation des données",
      },
    ],
  },
  {
    category: "Typographie",
    items: [
      { name: "Mattone", role: "Police UI, texte courant (OFL, auto-hébergée)" },
      { name: "Ortica Linear", role: "Police display, titres (OFL, auto-hébergée)" },
      { name: "Necto Mono", role: "Wordmark « Roote » — Collletttivo (OFL, auto-hébergée)" },
    ],
  },
];

export default stack;
