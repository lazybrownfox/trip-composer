# Curation

Back office local pour revoir, confirmer et remplacer les photos du carnet (avec le texte éditorial associé), sans toucher au front public.

```
npm run curate
# → http://localhost:4600
```

- **Confirmer** : marque la photo actuelle comme validée.
- **Alternatives** : recherche une image de remplacement sur plusieurs sources (onglets dans la modale) et remplace en un clic :
  - **Wikimedia Commons** et **Openverse** (Flickr/musées/etc. sous licences ouvertes) : toujours actifs, pas de clé requise.
  - **Pexels** : n'apparaît que si une clé gratuite est fournie via `PEXELS_API_KEY` (voir plus bas).
  - **Google Images** : pas d'API légitime disponible, donc juste un lien « ouvrir dans un nouvel onglet » pour parcourir manuellement — copier l'URL de l'image choisie et la coller dans le champ URL de la modale.
  - **Coller une URL** : en bas de la modale, colle l'URL d'une image trouvée n'importe où (y compris Google Images) pour l'utiliser directement.
- **Remplacer** : upload manuel d'une seule photo.
- **Upload en lot** : dépose plusieurs fichiers nommés comme le slug (`paris-hero.jpg`, `food-paris-jambon-beurre.jpg`…) — matchés et uploadés automatiquement.
- **Rejeter** : supprime le fichier et marque l'entrée à refaire.
- **Mode focus** (bouton en haut à droite) : revue rapide façon Tinder — une photo à la fois en grand, avec le texte associé et de gros boutons d'action. Respecte les filtres statut/type actifs. Raccourcis clavier : `Y` confirmer, `N` rejeter, `A` alternatives, `U` remplacer, `←`/`→` naviguer, `Échap` fermer. Confirmer/rejeter/remplacer fait automatiquement avancer à la photo suivante.

Toute image entrante (Commons, Openverse, Pexels, URL ou upload) est recadrée à 1800px de large max et réencodée en JPEG qualité 82. Les crédits sont écrits dans `src/data/photoCredits.js`, l'état de revue dans `tools/curation/status.json`.

Pour activer Pexels (optionnel, clé gratuite sur pexels.com/api) : mettre `PEXELS_API_KEY=xxxxx` dans `tools/curation/.env` (gitignored, chargé automatiquement par `npm run curate`).
