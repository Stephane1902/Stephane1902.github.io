// Contrôles du dépôt public : contenus, traductions, liens internes, fichiers
import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import { fabriquer } from './construire.mjs';
const ICI = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); let ko = 0;
const dire = (n, l, d) => { if (l.length) ko++; console.log(`${l.length ? 'ECHEC' : 'OK   '} ${n} : ${l.length ? l.slice(0, 8).join(' | ') : d}`); };
const J = fs.readdirSync(path.join(ICI, 'contenu')).map(f => [f, JSON.parse(fs.readFileSync(path.join(ICI, 'contenu', f)))]);

// Chaque texte affiché a une source et deux langues
const sansSource = [], sansLangue = [], interdits = []; let n = 0;
const voir = (o, ou, source) => {
  if (!o || typeof o !== 'object') return;
  const s = o.source || source;
  if ('fr' in o || 'en' in o) { n++; if (!s) sansSource.push(ou); for (const l of ['fr', 'en']) if (typeof o[l] !== 'string' || !o[l].trim()) sansLangue.push(`${ou}.${l}`);
    const original = 'type' in o; if (!original) for (const l of ['fr', 'en']) { if (/[—–]/.test(o[l])) interdits.push(`${ou} : tiret`); if (/débutant|notions?\b|en cours d|beginner|basic knowledge|\bniveau (moyen|avancé)/i.test(o[l])) interdits.push(`${ou} : niveau`); if (/\p{Extended_Pictographic}/u.test(o[l])) interdits.push(`${ou} : émoji`); } }
  for (const [k, v] of Object.entries(o)) if (k !== 'source') voir(v, `${ou}.${k}`, s);
};
J.forEach(([f, o]) => voir(o, f.replace('.json', '')));
dire('Source de chaque information', sansSource, `${n} textes, tous sourcés`);
dire('Textes en deux langues', sansLangue, `${n} textes, 0 traduction manquante`);
dire('Mots et signes interdits', interdits, '0 tiret long, 0 niveau, 0 émoji dans les textes nouveaux');

// Les pages publiées correspondent aux contenus
const P = fabriquer();
dire('Pages à jour', Object.entries(P).filter(([f, c]) => !fs.existsSync(path.join(ICI, f)) || fs.readFileSync(path.join(ICI, f), 'utf8').replace(/\r\n/g, '\n') !== c).map(([f]) => f + ' : lance npm run build'), Object.keys(P).join(', '));

// Liens internes, ancres, identifiants uniques, images avec texte alternatif
const casses = []; let nl = 0;
for (const f of ['index.html', 'en/index.html']) {
  const h = P[f], ids = [...h.matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
  ids.filter((x, k) => ids.indexOf(x) !== k).forEach(x => casses.push(`${f} : id double ${x}`));
  for (const [, u] of h.matchAll(/(?:href|src|srcset)="([^"]+)"/g)) for (const v of u.split(', ').map(x => x.split(' ')[0])) {
    if (/^(https?:|mailto:|tel:)/.test(v)) continue; nl++;
    if (v.startsWith('#')) { if (!ids.includes(v.slice(1))) casses.push(`${f} : ${v}`); continue; }
    let c = path.join(ICI, path.dirname(f), v.split(/[?#]/)[0]); if (fs.existsSync(c) && fs.statSync(c).isDirectory()) c = path.join(c, 'index.html');
    if (!fs.existsSync(c)) casses.push(`${f} : ${v}`);
  }
  for (const [m] of h.matchAll(/<img [^>]+>/g)) if (!/alt="[^"]{10,}"/.test(m)) casses.push(`${f} : image sans texte alternatif`);
}
dire('Liens internes et images', casses, `${nl} liens, 0 cassé, 0 image sans texte alternatif`);

// Mentions obligatoires et projets illustrés
const manque = [];
for (const f of ['index.html', 'en/index.html']) { if (!/class="honnete">[^<]*<b>Darshil Parmar/.test(P[f])) manque.push(`${f} : tutoriel`); if (!P[f].includes('5 268,78') && !P[f].includes('5,268.78')) manque.push(`${f} : résultat`); }
const [data, jeux] = ['projets-data.json', 'projets-jeu.json'].map(x => J.find(([f]) => f === x)[1]);
[...data.projets, ...data.autres].forEach(q => (!q.schema || !q.alt) && manque.push(q.id + ' : schéma')); jeux.projets.forEach(q => !fs.existsSync(path.join(ICI, `images/${q.image.fichier}-1120.webp`)) && manque.push(q.id + ' : image'));
dire('Tutoriel cité et une image par projet', manque, `${data.projets.length + data.autres.length} projets de code, ${jeux.projets.length} projets de jeu`);

// Fichiers autorisés seulement, historique compris
const permis = /^(index\.html|en\/index\.html|404\.html|robots\.txt|sitemap\.xml|\.nojekyll|\.gitignore|\.gitattributes|README\.md|package\.json|CV_Murca_Stephane_DataEngineer\.pdf|contenu\/[a-z-]+\.json|src\/(style\.css|page\.js|flamme\.js)|outils\/(construire|controler|youtube-gold)\.mjs|polices\/[a-z0-9-]+\.woff2|polices\/LICENCES\.txt|images\/[a-z0-9-]+\.(webp|svg|png|json))$/;
const git = c => { try { return execSync(c, { cwd: ICI, encoding: 'utf8' }).split('\n').filter(Boolean); } catch { return []; } };
const tous = [...new Set([...git('git ls-files'), ...git('git ls-files -o --exclude-standard'), ...git('git log --all --name-only --pretty=format:')])];
const secrets = tous.filter(f => fs.existsSync(path.join(ICI, f)) && !/\.(webp|png|pdf|woff2)$/.test(f) && f !== 'outils/controler.mjs' && /gh[pousr]_[A-Za-z0-9]{20,}|github_pat_|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{30}|BEGIN [A-Z ]*PRIVATE KEY/.test(fs.readFileSync(path.join(ICI, f), 'utf8')));
dire('Fichiers autorisés, historique compris', [...tous.filter(f => !permis.test(f)), ...secrets.map(f => 'secret : ' + f)], `${tous.length} fichiers, 0 interdit, 0 secret`);
process.exit(ko ? 1 : 0);
