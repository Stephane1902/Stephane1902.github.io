# Portfolio de Stéphane Murça

Site en ligne : https://stephane1902.github.io (français) et https://stephane1902.github.io/en/ (anglais).

Une page en HTML, CSS et JavaScript, sans framework. Une seule flamme, dessinée en WebGL, suit la lecture du début à la fin.

## Changer un texte

1. Ouvre le bon fichier dans `contenu/`.
2. Modifie la ligne `fr` et la ligne `en`. Garde la ligne `source` : elle dit d'où vient l'information.
3. Lance `npm run build`, puis `npm test`.
4. Envoie sur GitHub : `git add -A`, `git commit -m "Texte mis à jour"`, `git push`. Le site suit en une minute environ.

| Je veux changer | Fichier |
|---|---|
| Ma recherche (une seule ligne : `recherche`), mes contacts | `contenu/profil.json` |
| Un projet data ou un projet de code | `contenu/projets-data.json` |
| Un projet de jeu | `contenu/projets-jeu.json` |
| Un poste, une formation, une certification | `contenu/parcours.json` |
| Une compétence | `contenu/competences.json` |
| Le récit entre les sections | `contenu/recit.json` |
| Un bouton, un titre, un mot du menu | `contenu/interface.json` |

Pour mettre un mot en gras : `**mot**`.

## Le graphique de la flamme

La scène « Bronze, Silver, Gold » se termine en graphique. Ses barres viennent de `contenu/projets-data.json`, bloc `graphique`. Les chiffres du projet YouTube (bloc `reponse`) se recalculent avec `outils/youtube-gold.mjs`, sur les données publiques de Kaggle.

## Ajouter un projet data

Copie un projet de `contenu/projets-data.json` et change ses textes. Son schéma se décrit dans `schema` :
- `etapes` : une suite de dessins (`dessin`, `nom`, `detail`) et de passages entre eux (`passe`, `detail`) ;
- `socle` : les outils communs, affichés en bas du schéma ;
- dessins disponibles : `source`, `bronze`, `silver`, `gold`, `requete`, `fichiers`, `conteneur`, `volume`, `console`, `fenetre`, `tableau`.

`sorties` (tables produites) et `preuves` (règles du code) sont facultatifs.

## Structure

| Dossier | Rôle |
|---|---|
| `contenu/` | Tous les textes, en français et en anglais, avec leur source |
| `src/` | `style.css`, `page.js` (comportements), `flamme.js` (la flamme) |
| `outils/` | `construire.mjs` fabrique les pages, `controler.mjs` les vérifie |
| `images/`, `polices/` | Fichiers allégés |
| `index.html`, `en/`, `404.html` | Pages fabriquées : ne les modifie pas à la main |

Il faut seulement Node 20 ou plus récent. Aucune installation.

## La flamme

Tout est dans `src/flamme.js` : la fonction `etapes` dit à quelle hauteur de page la flamme change et quelle forme elle prend, `formes` dessine chaque forme. `src/page.js` envoie seulement la position des éléments et le défilement. La flamme s'arrête si le visiteur a demandé moins de mouvement, si l'onglet est caché, ou avec le bouton pause.

## Droits

Les polices Alegreya, Alegreya SC et Atkinson Hyperlegible Next sont sous licence SIL Open Font License 1.1 (`polices/LICENCES.txt`). Les images de jeu viennent de mes propres projets. Le CV, la photo et les textes sont à moi : merci de ne pas les réutiliser.
