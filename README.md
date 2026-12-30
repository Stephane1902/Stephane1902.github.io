# Portfolio de Stéphane Murça

Site en ligne : https://stephane1902.github.io (français) et https://stephane1902.github.io/en/ (anglais).

Quatre pages de menu : **Data Engineer** (la page d'accueil), **Game Designer**, **Others** et **CV**. Une page complète par projet. HTML, CSS et JavaScript, sans framework ni bibliothèque.

## Changer un texte

1. Ouvre le bon fichier dans `contenu/`.
2. Modifie la ligne `fr` et la ligne `en`. Garde la ligne `source` : elle dit d'où vient l'information.
3. Lance `npm run build`, puis `npm test`.
4. Envoie sur GitHub : `git add -A`, `git commit -m "Texte mis à jour"`, `git push`. Le site suit en une minute environ.

| Je veux changer | Fichier |
|---|---|
| **La date de disponibilité** (une seule ligne, `disponible`), ma recherche, ma phrase, mes CV, mes contacts, mes hobbies | `contenu/profil.json` |
| Un projet data | `contenu/projets-data.json` |
| Un projet de jeu | `contenu/projets-jeu.json` |
| Une autre création | `contenu/projets-autres.json` |
| Un poste, une formation, une certification | `contenu/parcours.json` |
| Une compétence | `contenu/competences.json` |
| Un bouton, un titre de section | `contenu/interface.json` |
| La description d'une image ou d'une vidéo | `contenu/medias.json` |

Pour mettre un mot en gras : `**mot**`. `{date}` reprend la date de disponibilité.

## Ajouter un projet

Copie un projet du bon fichier et change ses textes. L'ordre du fichier est l'ordre du site : le plus récent en premier. La carte, la page, « À voir aussi » et le plan du site se fabriquent seuls.

- `slug` : l'adresse de la page.
- `intitule`, `fiche`, `annee` : les 3 lignes de la carte. L'intitulé s'écrit `Rôle [ Projet ]`.
- La couverture montre toujours le nom du projet. Au choix :
  - `couverture` : une image de `images/` qui porte déjà le titre ;
  - `couverture` et `"voile": true` : une capture, le nom s'écrit dessus ;
  - `schema.etapes` : un schéma dessiné, une suite de `dessin` et `nom`. Dessins disponibles : `source`, `bronze`, `silver`, `controle`, `gold`, `requete`, `fichiers`, `conteneur`, `volume`, `console`, `fenetre`, `tableau`.
- `extrait` : une vidéo muette, lancée au survol de la carte.
- `lignes` : le problème, ce que j'ai fait, le résultat.
- `contenu` : une suite de blocs, dans l'ordre de lecture. Pour tous : `titre`, `texte`, `role`, `video`, `boucle`, `images`, `doc`. Pour la data : `mention`, `etapes`, `code`, `regles`, `tables`, `parts`, `barres`.
- `galerie` : des noms d'images. `liens` : des liens vers d'autres sites.

Une image se nomme `nom-800.webp` et `nom-1600.webp`, et ses dimensions vont dans `images/tailles.json`. Une vidéo se nomme `videos/nom.mp4`, avec une image d'attente `nom-attente`.

Les chiffres du projet YouTube se recalculent avec `outils/youtube-gold.mjs`, sur les données publiques de Kaggle.

## Un seul style

Tout est dans `src/style.css` : 7 couleurs, 7 tailles de texte, 3 graisses, un seul espace entre les sections. Aucune règle ne dépend de l'onglet. Chaque page est faite des mêmes 5 éléments : l'en-tête, la bannière, la carte projet, la section et la page projet.

## Structure

| Dossier | Rôle |
|---|---|
| `contenu/` | Tous les textes, en français et en anglais, avec leur source |
| `src/` | `style.css` (le style commun), `page.js` (menu, vidéos, documents, images agrandies) |
| `outils/` | `construire.mjs` fabrique les pages, `controler.mjs` les vérifie |
| `images/`, `videos/`, `polices/` | Fichiers allégés |
| `index.html`, `cv/`, `data-engineer/`, `game-designer/`, `others/`, `en/`, `404.html` | Pages fabriquées : ne les modifie pas à la main |

Il faut seulement Node 20 ou plus récent. Aucune installation.

## Droits

La police Mona Sans est sous licence SIL Open Font License 1.1 (`polices/LICENCES.txt`). Les images et vidéos de jeu viennent de mes propres projets. Les CV, la photo et les textes sont à moi : merci de ne pas les réutiliser.
