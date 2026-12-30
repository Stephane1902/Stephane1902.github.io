// Contrôles du dépôt public : contenus, traductions, liens internes, médias, fichiers. npm test
import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import { fabriquer, FICHIERS, DOSSIER } from './construire.mjs';
const ICI = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), la = f => path.join(ICI, f), ici = 'outils/controler.mjs'; let ko = 0;
const dire = (n, l, d) => { if (l.length) ko++; console.log(`${l.length ? 'ECHEC' : 'OK   '} ${n} : ${l.length ? l.length + ' cas. ' + l.slice(0, 8).join(' | ') : d}`); };
const J = fs.readdirSync(la('contenu')).map(f => [f, JSON.parse(fs.readFileSync(la('contenu/' + f)))]), lu = n => J.find(([f]) => f === n + '.json')[1];

// Chaque texte affiché a une source et deux langues
const sansSource = [], sansLangue = [], interdits = []; let n = 0;
const voir = (o, ou, source, jeu) => {
  if (!o || typeof o !== 'object') return;
  const s = o.source || source;
  if ('fr' in o || 'en' in o) { n++; if (!s) sansSource.push(ou); for (const l of ['fr', 'en']) if (typeof o[l] !== 'string' || !o[l].trim()) sansLangue.push(`${ou}.${l}`);
    // Les textes d'origine de mes projets de jeu gardent leurs signes
    const original = jeu && ('type' in o || 'cle' in o || /\.intitule$/.test(ou)) && !o.neuf; if (!original) for (const l of ['fr', 'en']) { if (/[—–]/.test(o[l])) interdits.push(`${ou} : tiret`); if (/débutant|notions?\b|en cours d|beginner|basic knowledge|\bniveau (moyen|avancé)/i.test(o[l])) interdits.push(`${ou} : niveau`); if (/\p{Extended_Pictographic}/u.test(o[l])) interdits.push(`${ou} : émoji`); } }
  for (const [k, v] of Object.entries(o)) if (k !== 'source') voir(v, `${ou}.${k}`, s, jeu);
};
J.forEach(([f, o]) => voir(o, f.replace('.json', ''), null, /projets-(jeu|autres)/.test(f)));
dire('Source de chaque information', sansSource, `${n} textes, tous sourcés`);
dire('Textes en deux langues', sansLangue, `${n} textes, 0 traduction manquante`);
dire('Mots et signes interdits', interdits, '0 tiret long, 0 niveau, 0 émoji dans les textes nouveaux');

// Les pages publiées correspondent aux contenus
const P = fabriquer(), H = Object.keys(P).filter(f => f.endsWith('.html'));
dire('Pages à jour', Object.entries(P).filter(([f, c]) => !fs.existsSync(la(f)) || fs.readFileSync(la(f), 'utf8').replace(/\r\n/g, '\n') !== c).map(([f]) => f + ' : lance npm run build'), `${H.length} pages`);

// Ma recherche : la date vient d'un seul endroit et arrive partout où elle doit être lue
const date = lu('profil').disponible, dates = [];
for (const l of ['fr', 'en']) { const ou = J.flatMap(([f, o]) => JSON.stringify(o).split(date[l]).length > 1 ? Array(JSON.stringify(o).split(date[l]).length - 1).fill(f) : []); if (ou.join() !== 'profil.json') dates.push(`« ${date[l]} » écrit dans ${ou.join(', ') || 'aucun fichier'}`); }
for (const f of H) { const en = f.startsWith('en/'), d = date[en ? 'en' : 'fr'], t = P[f].replace(/\u00a0/g, ' '), m = f.replace('en/', ''), menu = ['index.html', 'game-designer/index.html', 'others/index.html'].includes(m); if (!t.split('id="contact"')[1]?.includes(d)) dates.push(f + ' : contact'); if (menu) { if (!t.split('class="recherche"')[1].split('</p>')[0].includes(d)) dates.push(f + ' : bannière'); if (!t.match(/<title>(.*?)</)[1].includes(d) && !t.match(/name="description" content="([^"]*)"/)[1].includes(d)) dates.push(f + ' : titre et description'); } }
dire('Ma recherche et sa date', dates, `« ${date.fr} » et « ${date.en} » écrits une seule fois, repris sur les 3 bannières et les ${H.length} contacts`);

// Liens internes, ancres, identifiants uniques, textes alternatifs, titres
const casses = [], servis = new Set(); let nl = 0; const idsDe = f => [...P[f].matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
for (const f of H) {
  const h = P[f], ids = idsDe(f); ids.filter((x, k) => ids.indexOf(x) !== k).forEach(x => casses.push(`${f} : id double ${x}`));
  for (const [, a, u] of h.matchAll(/ (href|src|srcset|imagesrcset|poster|content|data-[a-z0-9]+)="((?:https:\/\/stephane1902\.github\.io)?[/#][^"]*)"/g)) if (!/^#[0-9a-f]{6}$/.test(u)) for (const v of u.split(', ').map(x => x.split(' ')[0].replace('https://stephane1902.github.io', ''))) {
    nl++; const [c, id] = v.split('#'); let q = c ? decodeURIComponent(c.split('?')[0]).slice(1) : f; if (c && c.endsWith('/')) q += 'index.html'; if (c && !fs.existsSync(la(q))) { casses.push(`${f} : ${v}`); continue; } if (id && P[q] && !idsDe(q).includes(id)) casses.push(`${f} : ${v}`); servis.add(q);
    // Une bannière existe aussi en AV1, choisi par le navigateur
    if (/^data-(ordi|tel)$/.test(a)) { const w = q.replace('.mp4', '.av1.mp4'); if (!fs.existsSync(la(w))) casses.push(`${f} : ${w}`); servis.add(w); }
  }
  for (const [, u] of h.matchAll(/"image":"https:\/\/stephane1902\.github\.io\/([^"]+)"/g)) { if (!fs.existsSync(la(u))) casses.push(`${f} : ${u}`); servis.add(u); }
  // Sans description : le décor de la bannière, les petites cartes (le nom est écrit dessous) et l'image agrandie avant ouverture
  const nu = h.replace(/<div class="fond" aria-hidden="true">[^]*?<\/div>/, '').replace(/<ul class="grille petites">[^]*?<\/ul>/, '').replace('<img alt="">', '');
  for (const [m] of nu.matchAll(/<img [^>]+>/g)) if (!/alt="[^"]{10,}"/.test(m)) casses.push(`${f} : image sans texte alternatif ${m.slice(0, 60)}`);
  if (h.match(/<h1[ >]/g)?.length !== 1) casses.push(`${f} : titre principal`); if (/undefined|\[object|NaN/.test(h)) casses.push(`${f} : valeur vide`);
}
dire('Liens internes, images et titres', casses, `${nl} liens, 0 cassé, 0 image sans texte alternatif`);
const titres = H.filter(f => f !== '404.html').map(f => P[f].match(/<title>(.*?)</)[1] + f.startsWith('en/')); dire('Un titre par page', titres.filter((t, k) => titres.indexOf(t) !== k), `${titres.length} titres différents`);

// Les pages du menu et leurs sections, une carte et une page complète par projet
const manque = [], metier = ['titre', 'projets', 'parcours', 'competences', 'contact'], ordre = { 'index.html': metier, 'game-designer/index.html': metier, 'others/index.html': ['titre', 'projets', 'contact'], 'cv/index.html': ['cv-data', 'cv-jeu', 'contact'] }; let np = 0;
for (const [f, L] of Object.entries(ordre)) for (const pre of ['', 'en/']) { const vu = [...P[pre + f].matchAll(/<section [^>]*aria-labelledby="([^"]+)"/g)].map(m => m[1]); if (vu.join() !== L.join()) manque.push(`${pre + f} : ${vu}`); }
for (const [k, f] of Object.entries(FICHIERS)) for (const pre of ['', 'en/']) {
  const L = lu(f).projets, liste = P[pre + (k === 'data' ? '' : DOSSIER[k]) + 'index.html'], cartes = [...liste.matchAll(/<li class="carte" id="([^"]+)"[^]*?<\/li>/g)]; if (cartes.map(c => c[1]).join() !== L.map(q => q.slug).join()) manque.push(`${pre}${k} : cartes ${cartes.map(c => c[1])}`);
  for (const [c, slug] of cartes) if (!/class="couverture/.test(c) || (c.match(/<h3>|<\/h3><p>|<\/p><p>/g) || []).length !== 3) manque.push(`${pre}${slug} : carte sans ses 3 lignes`);
  for (const q of L) { if (!pre) np++; const h = P[pre + DOSSIER[k] + q.slug + '/index.html']; if (!h) { manque.push(q.id + ' : page'); continue; } for (const c of ['<article class="projet colonne">', '<header class="tete">', '<dl class="trois">', 'id="contact"', `#${q.slug}">`, ...(L.length > 1 ? ['id="aussi"'] : [])]) if (!h.includes(c)) manque.push(`${pre}${q.id} : ${c}`); }
}
for (const f of ['data-engineer/youtube-trending/index.html', 'en/data-engineer/youtube-trending/index.html']) if (!/class="texte mention">[^<]*<b>Darshil Parmar/.test(P[f])) manque.push(`${f} : tutoriel non cité`);
dire('4 pages de menu, une carte et une page par projet, tutoriel cité', manque, `${np} projets, chacun avec sa carte et sa page en 2 langues`);

// Médias : poids, formats, rien d'inutile. Bannière : 8 Mo sur ordinateur, 2 Mo sur téléphone
const lourds = [], images = fs.readdirSync(la('images')), videos = fs.readdirSync(la('videos')), poids = f => fs.statSync(la(f)).size; let total = 0;
for (const f of images) if (poids('images/' + f) > 300 * 1024) lourds.push(`${f} ${Math.round(poids('images/' + f) / 1024)} Ko`);
for (const f of videos) { const max = /^banniere-.*-tel/.test(f) ? 2 : /^banniere-/.test(f) ? 8 : 20; if (poids('videos/' + f) > max * 1e6) lourds.push(`${f} ${(poids('videos/' + f) / 1e6).toFixed(1)} Mo`); }
const inutiles = [...images.filter(f => f !== 'tailles.json').map(f => 'images/' + f), ...videos.map(f => 'videos/' + f)].filter(f => !servis.has(f)); inutiles.forEach(f => lourds.push('inutile : ' + f));
(function suivre(d) { for (const e of fs.readdirSync(la(d), { withFileTypes: true })) if (e.name !== '.git') e.isDirectory() ? suivre(path.join(d, e.name)) : total += poids(path.join(d, e.name)); })('.'); if (total > 500e6) lourds.push(`site ${(total / 1e6).toFixed(0)} Mo`);
dire('Médias légers et tous utilisés', lourds, `${images.length - 1} images sous 300 Ko, ${videos.length} vidéos sous 20 Mo, bannières sous 8 et 2 Mo, site de ${(total / 1e6).toFixed(0)} Mo`);

// Fichiers autorisés seulement, historique compris
const permis = /^((en\/)?((data-engineer|game-designer|others)\/([a-z0-9-]+\/)?|cv\/)?index\.html|404\.html|robots\.txt|sitemap\.xml|\.nojekyll|\.gitignore|\.gitattributes|README\.md|package\.json|CV_Murca_Stephane_(DataEngineer|GameDesigner)\.pdf|contenu\/[a-z-]+\.json|src\/(style\.css|page\.js)|outils\/(construire|controler|youtube-gold)\.mjs|polices\/[a-z0-9-]+\.woff2|polices\/LICENCES\.txt|images\/[a-z0-9-]+\.(webp|svg|png|json)|videos\/[a-z0-9-]+(\.av1)?\.mp4)$/, anciens = ['src/flamme.js', 'src/scene.js'];
const git = c => { try { return execSync(c, { cwd: ICI, encoding: 'utf8', maxBuffer: 1e8 }).split('\n').filter(Boolean); } catch { return []; } };
const actuels = [...new Set([...git('git ls-files'), ...git('git ls-files -o --exclude-standard')])].filter(f => fs.existsSync(la(f))), passes = git('git log --all --name-only --pretty=format:'), tous = [...new Set([...actuels, ...passes])], textes = actuels.filter(f => !/\.(webp|png|pdf|woff2|mp4)$/.test(f) && f !== ici).map(f => [f, fs.readFileSync(la(f), 'utf8')]);
const secrets = textes.filter(([, t]) => /gh[pousr]_[A-Za-z0-9]{20,}|github_pat_|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{30}|BEGIN [A-Z ]*PRIVATE KEY/.test(t)).map(([f]) => 'secret : ' + f);
dire('Fichiers autorisés, historique compris', [...actuels.filter(f => !permis.test(f)), ...tous.filter(f => !permis.test(f) && !anciens.includes(f)), ...secrets], `${actuels.length} fichiers, 0 interdit, 0 secret`);

// Aucun lien vers l'ancien portfolio, aucune trace de la première version
const traces = []; for (const [f, t] of textes) { if (/myportfolio\.com/.test(t.replace(/"source": ?"[^"]*"/g, ''))) traces.push(f + ' : ancien portfolio'); const m = t.match(/flamm|braise|fumée|ph[ée]nix|phoenix|\bember|\bflame/i); if (m) traces.push(`${f} : ${m[0]}`); }
dire("0 lien vers l'ancien portfolio, 0 trace de la V1", traces, `${textes.length} fichiers lus`);
process.exit(ko ? 1 : 0);
