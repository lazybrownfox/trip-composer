# Tone of voice

Complément éditorial à `PRODUCT.md`. Ce document ne décrit pas la marque en
général : il fixe la voix du **contenu**, c'est-à-dire les milliers de lignes de
`src/data/<pays>.js` — descriptions de villes, notices de lieux, conseils,
cartes de portrait — et la microcopy d'interface qui les entoure.

## Les trois principes

**1. Concret plutôt que lyrique.** Une gare ne fait pas rêver, et prétendre le
contraire s'entend. On décrit ce qui est là, pas l'émotion qu'on aimerait
provoquer. Un détail de texture réel vaut mieux que trois adjectifs.

**2. Chaleureux sans emprunter.** Le ton est celui d'un ami qui y est allé, pas
d'une mission statement. On prend la *structure* des voix qu'on admire — le
pourquoi avant le quoi, l'autorité douce plutôt que policière, l'empathie pour
le vrai stress du voyageur — jamais leur *lexique*. Un vocabulaire importé
s'entend encore plus qu'un cliché.

**3. Proposer, pas prescrire.** Roote propose *un* itinéraire, pas *l'*
itinéraire. Le texte laisse la place de dévier, et le dit. Ce n'est pas une
nuance de rédaction : c'est la posture produit, elle vaut aussi pour l'UX.

## Ce que l'audit trouve réellement (07/08)

Deux mesures sur l'ensemble de `src/data/` corrigent le diagnostic initial. La
copy est en bien meilleur état que « CV d'IA » ne le laissait craindre, et les
deux chantiers évidents n'en sont pas :

- **0 impératif, 217 infinitifs de conseil.** (« Prendre le téléphérique… »,
  « Marcher au coucher du soleil… ») Le principe 3 est déjà tenu au niveau de la
  phrase, et il l'est avec une régularité rare. **Ne pas lancer de passe
  anti-impératifs : il n'y a rien à corriger.** Le déficit de « proposition »
  est ailleurs — dans le fait que l'itinéraire se présente comme complet, pas
  dans le mode des verbes.
- **~20 clichés sur 10 pays.** (`spectaculaire` ×8, `véritable` ×3, `riche` ×3,
  `unique en son genre` ×2, `incontournable` ×2, `emblématique`,
  `authentique`.) Un nettoyage d'une demi-heure, pas un chantier.

Les vrais problèmes sont plus étroits et plus profonds.

### Problème 1 — la taxonomie a fui dans l'interface

Les cartes de portrait (`profile.local`) portent un `label` qui devait nommer la
chose et qui nomme sa catégorie :

| Occurrences | Label |
|---|---|
| 8 | Rituel local |
| 4 | Urbanisme |
| 3 | Institution, Scène locale |
| 2 | Économie, Identité, Industrie, Tourisme, Tradition, Transport |

« Rituel local » n'apprend rien : c'est le nom du tiroir, pas de ce qu'il y a
dedans. Sept villes différentes affichent la même étiquette, ce qui produit
exactement la répétition que le remplacement des « Club de la ville » cherchait
à supprimer.

Sur **73 cartes**, **30 portent une étiquette déjà vue ailleurs** — dix noms de
catégorie qui se partagent ces 30 cartes. C'est le périmètre exact du
chantier 1.

> Corrigé le 07/08 : les 30 labels dupliqués ont été réécrits, un angle par
> ville. 73 cartes, 73 labels uniques.

Les bons exemples existent déjà dans le même fichier — `Les traboules`,
`Eau publique`, `Un savoir-faire protégé` — mais ils suivent deux structures
opposées :

- `Eau publique` / **Les nasoni** → label = catégorie, titre = la chose
- `Les traboules` / **Un réseau secret à travers les immeubles** → label = la
  chose, titre = la glose

**Règle** : le `label` est un angle, pas une catégorie. Il doit être vrai pour
cette ville et faux pour les 72 autres. Le `title` nomme la chose.

```
✗  Rituel local        / Calcio storico
✓  Chaque juin         / Calcio storico

✗  Transport           / Le métro qui ne ferme jamais
✓  Depuis 1904         / Le métro qui ne ferme jamais

✗  Urbanisme           / Aucun immeuble moderne
✓  Rien ne dépasse     / Aucun immeuble moderne
```

### Problème 2 — le registre encyclopédique

Les textes de portrait sont exacts et sourcés, mais écrits du point de vue de
personne. Ils résument une notice au lieu de raconter ce qu'on remarque.

```
✗  Conçues sous Staline pour incarner la grandeur du pouvoir soviétique, les
   stations les plus anciennes rivalisent en marbre et en mosaïques avec bien
   des musées de la ville.

✓  Marbre, lustres et plafonds à mosaïques dans les stations de la ligne
   circulaire. On descend pour changer de train et on remonte vingt minutes
   plus tard.
```

> Mesuré le 07/08 : sur 252 descriptions de lieux, seules 13 % ouvraient sur
> l'histoire — et le défaut était concentré sur deux pays, la Suisse (37 %) et
> la Russie (29 %), les plus vite écrits. Ailleurs il était marginal. Seize
> descriptions réécrites en réordonnant (l'observable d'abord, l'origine
> ensuite), sans ajouter le moindre fait. Aucun pays ne dépasse plus 15 %.

Trois marqueurs à traquer :

- **Le passif d'origine** — « Conçues sous… », « Façonnées par… », « Bâti à
  partir de… ». L'histoire d'abord, le voyageur jamais.
- **La revendication superlative** — « sans équivalent ailleurs dans le pays »,
  « l'un des rares au monde à… ». Invérifiable, et ça sonne brochure. Garder le
  fait, couper la comparaison.
- **L'adjectif à la place de l'observation** — « la restauration de 2012 est
  spectaculaire ». Dire ce qu'on voit, le lecteur jugera.

### Problème 3 — l'itinéraire se présente comme complet

C'est là qu'est le vrai déficit du principe 3, et il est structurel, pas verbal.
Le composeur annonce des demi-journées libres (bon), mais rien dans le texte ne
donne la permission de casser l'ordre des étapes, d'en sauter une, ou de rester
deux jours de plus. À instruire avec l'UX, pas seulement avec les mots.

## Le lexique fixé

Un seul mot par chose. Le vocabulaire du contenant flottait entre quatre termes
(`itinéraire`, `voyage`, `parcours`, `étape`) — dont deux sur le même bouton
selon son état (`Fin du parcours` / `Continuer le voyage`, corrigé le 07/08).

**Portée** : ce tableau régit le vocabulaire du produit **pour ses propres
objets**, pas les mots dans l'absolu. « Le parcours en sept étapes » d'un spa
islandais, « le circuit combiné » train + téléphérique, « à mi-parcours » dans
un musée sont des emplois génériques corrects — les toucher appauvrirait le
texte sans rien clarifier. Ne renommer que là où le mot désigne l'itinéraire
composé par Roote.

| Chose | Mot retenu | Bannis |
|---|---|---|
| L'ensemble composé | **itinéraire** | parcours, circuit, roadtrip |
| L'acte de le vivre | **voyage** | périple, aventure, escapade |
| Une ville de l'itinéraire | **étape** | destination, spot, stop |
| Un lieu dans une ville | **lieu** | point d'intérêt, POI, attraction |
| Le temps non planifié | **demi-journée libre** | temps libre, marge, respiration |

Note d'unité : **tranché le 07/08 — on parle en demi-journées, partout.** Le
rail horaire comptait en heures (« 6 h libres »), une seconde unité que le
lecteur ne pouvait pas rapprocher des demi-journées du composeur. Il convertit
désormais avec l'arithmétique déjà posée dans `itinerary.js` (« chaque jour vaut
deux demi-journées ») : le rail couvre une journée, donc sa moitié vaut une
demi-journée. Trois états — `Journée pleine`, `1 demi-journée libre`,
`2 demi-journées libres`.

## Ce qui est hors périmètre

Le rail horaire (`DayClock`), le stepper du composeur et les libellés
`Le cadrage` / `La durée` / `Le rythme` ont été retravaillés le 06/08 et
validés. **Ne pas y retoucher** dans le cadre d'une passe de ton.

## Le chantier, par ordre

1. ~~**Les 30 labels `profile.local` dupliqués**~~ — fait le 07/08.
2. **Le nettoyage des ~20 clichés** — une demi-heure.
3. ~~**Le registre des descriptions**~~ — fait le 07/08. Ouvertures : Suisse et
   Russie, où le défaut était concentré. Superlatifs : 32 relevés, **20 gardés**
   parce qu'ils reposent sur un fait vérifiable (le maglev de Shanghai, les
   1 600 m du Baïkal, la pente de 48 % du Pilate, le plus ancien parlement
   encore existant), **12 corrigés** parce qu'ils n'engageaient rien
   (« sans équivalent ailleurs dans le pays », « parmi les plus
   photographiées »). Un superlatif adossé à un chiffre est une information ;
   sans chiffre, c'est de la brochure.
4. ~~**Le lexique**~~ — fait le 07/08. Audit des 11 occurrences de termes
   bannis : 10 étaient des emplois génériques légitimes, une seule visait
   l'objet du produit (`Fin du parcours` → `Fin du voyage`).
5. **La permission de dévier** — à instruire avec l'UX, pas en solo.
