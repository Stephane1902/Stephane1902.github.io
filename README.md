# Portfolio de Stéphane Murça

Site en ligne : https://stephane1902.github.io (français) et https://stephane1902.github.io/en/ (anglais).

Trois onglets : **Data Engineer** (la page d'accueil), **Game Designer** et **Others**. Une page complète par projet. HTML, CSS et JavaScript, sans framework.

## Changer un texte

1. Ouvre le bon fichier dans `contenu/`.
2. Modifie la ligne `fr` et la ligne `en`. Garde la ligne `source` : elle dit d'où vient l'information.
3. Lance `npm run build`, puis `npm test`.
4. Envoie sur GitHub : `git add -A`, `git commit -m "Texte mis à jour"`, `git push`. Le site suit en une minute environ.

| Je veux changer | Fichier |
|---|---|
| Ma recherche (une ligne `recherche` par onglet), mes preuves, les 2 projets mis en avant, mon CV en bref, mes contacts, mes hobbies | `contenu/profil.json` |
| Un projet data | `contenu/projets-data.json` |
| Un projet de jeu | `contenu/projets-jeu.json` |
| Une autre création | `contenu/projets-autres.json` |
| Un poste, une formation, une certification | `contenu/parcours.json` |
| Une compétence | `contenu/competences.json` |
| Un bouton, un titre de section | `contenu/interface.json` |
| La description d'une image ou d'une vidéo | `contenu/medias.json` |

Pour mettre un mot en gras : `**mot**`.

## Ajouter un projet

Copie un projet du bon fichier et change ses textes. L'ordre du fichier est l'ordre du site : le plus récent en premier. La page, les liens précédent et suivant et le plan du site se fabriquent seuls.

- `slug` : l'adresse de la page. `carte` et `banniere` : le nom d'une image de `images/`.
- `fiche` : durée, équipe, outils, rôle. `lignes` : le problème, ce que j'ai fait, le résultat.
- `contenu` : une suite de blocs, dans l'ordre de lecture. Pour tous : `titre`, `texte`, `role`, `video`, `boucle`, `images`, `doc`. Pour la data : `mention`, `etapes`, `code`, `regles`, `tables`, `parts`, `barres`.
- `galerie` : des noms d'images. `liens` : des boutons.

Un projet data sans image a un schéma dessiné : `schema.etapes`, une suite de `dessin` et `nom`. Dessins disponibles : `source`, `bronze`, `silver`, `controle`, `gold`, `requete`, `fichiers`, `conteneur`, `volume`, `console`, `fenetre`, `tableau`.

Une image se nomme `nom-800.webp` et `nom-1600.webp`, et ses dimensions vont dans `images/tailles.json`. Une vidéo se nomme `videos/nom.mp4`, avec une image d'attente `nom-attente`.

Les chiffres du projet YouTube se recalculent avec `outils/youtube-gold.mjs`, sur les données publiques de Kaggle.

## Structure

| Dossier | Rôle |
|---|---|
| `contenu/` | Tous les textes, en français et en anglais, avec leur source |
| `src/` | `style.css`, `page.js` (passages entre pages, médias), `scene.js` (la scène en 3D) |
| `outils/` | `construire.mjs` fabrique les pages, `controler.mjs` les vérifie |
| `images/`, `videos/`, `polices/` | Fichiers allégés |
| `index.html`, `data-engineer/`, `game-designer/`, `others/`, `en/`, `404.html` | Pages fabriquées : ne les modifie pas à la main |

Il faut seulement Node 20 ou plus récent. Aucune installation.

## La scène en 3D

Tout est dans `src/scene.js`, en WebGL, sans bibliothèque. Les mêmes cubes forment un réseau en Data, un niveau de jeu en Game, un renard et ses objets en Others. La scène s'arrête si le visiteur a demandé moins de mouvement, si elle n'est plus à l'écran, ou avec le bouton pause.

## Droits

La police Mona Sans est sous licence SIL Open Font License 1.1 (`polices/LICENCES.txt`). Les images et vidéos de jeu viennent de mes propres projets. Le CV, la photo et les textes sont à moi : merci de ne pas les réutiliser.
