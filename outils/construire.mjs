// Fabrique toutes les pages HTML à partir de contenu/*.json : npm run build
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { fileURLToPath } from 'node:url';

const ICI = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), lire = f => fs.readFileSync(path.join(ICI, f), 'utf8'), existe = f => fs.existsSync(path.join(ICI, f)), json = n => JSON.parse(lire(`contenu/${n}.json`));
export const ADRESSE = 'https://stephane1902.github.io', LANGUES = ['fr', 'en'], FICHIERS = { data: 'projets-data', jeu: 'projets-jeu', autres: 'projets-autres' }, DOSSIER = { data: 'data-engineer/', jeu: 'game-designer/', autres: 'others/' };
const MENU = ['data', 'jeu', 'autres', 'cv'];
const manque = m => { throw new Error(m); };

// Texte brut vers HTML : signes protégés, gras, mots à trait d'union jamais coupés
const ech = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const riche = s => ech(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(?<![\p{L}\d-])[\p{L}\d]+(?:-[\p{L}\d]+)+(?![\p{L}\d-])/gu, m => m.length < 24 ? `<span class="tenu">${m}</span>` : m);
const serre = s => s.replace(/(?:[ \u00a0]\u200b*){2,}/g, ' ').replace(/ - /g, '\u00a0- ');
// « Rôle [ Projet ] » : le nom et ses crochets passent à la ligne ensemble
const crochets = s => ech(serre(s)).replace(/\[( ?)([^\]]*?)( ?)\]/g, (_, a, t, b) => `<span class="tenu">[${a && '\u00a0'}${t}${b && '\u00a0'}]</span>`);
// L'intitulé se coupe seulement entre le rôle et le projet
const intitule = s => crochets(s).replace(/^([^<]+?) (?=<span class="tenu">)/, '<span class="tenu">$1</span> ');
const entre = s => s.match(/\[ ?(.*?) ?\]/)?.[1];
const version = f => crypto.createHash('sha1').update(lire(f).replace(/\r\n/g, '\n')).digest('hex').slice(0, 8);

// Dessins des étapes d'un projet data, dans une case de 100 x 100. a : couleur forte, b : couleur douce
const alea = g => () => (g = (g * 16807) % 2147483647) / 2147483647, carre = (x, y, c, f) => `<path d="M${x} ${y}h${c}v${c}h-${c}z" fill="${f}"/>`, trace = (d, c, e) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${e}"/>`;
export const DESSINS = {
  source: (a, b) => trace('M36 14c-16 0-12 14-12 22 0 9-4 14-12 14 8 0 12 5 12 14 0 8-4 22 12 22M64 14c16 0 12 14 12 22 0 9 4 14 12 14-8 0-12 5-12 14 0 8 4 22-12 22', a, 6) + [33, 46, 59].map(x => carre(x, 46, 8, b)).join(''),
  bronze: (a, b) => { const h = alea(11); return Array.from({ length: 30 }, (_, i) => carre((4 + h() * 84).toFixed(1), (4 + h() * 84).toFixed(1), (4 + h() * 9).toFixed(1), i % 3 ? a : b)).join(''); },
  silver: a => Array.from({ length: 25 }, (_, i) => carre(8 + (i % 5) * 18, 8 + (i / 5 | 0) * 18, 12, a)).join(''),
  controle: (a, b) => trace('M10 10h80v80H10z', b, 6) + trace('M28 51l16 17 30-37', a, 10),
  gold: a => [[6, 36], [36, 62], [66, 88]].map(([x, h]) => `<path d="M${x} ${94 - h}h24v${h}h-24z" fill="${a}"/>`).join(''),
  requete: (a, b) => `<circle cx="42" cy="42" r="29" fill="none" stroke="${a}" stroke-width="7"/>` + trace('M63 63l28 28', b, 11),
  fichiers: (a, b) => trace('M10 78V10h40M24 88V22h40', b, 5) + `<path d="M38 34h32l16 16v46H38z" fill="${a}"/>`,
  conteneur: (a, b) => trace('M5 24h90v54H5z', a, 6) + trace('M22 34v34M36 34v34M50 34v34M64 34v34M78 34v34', b, 5),
  volume: (a, b) => `<ellipse cx="50" cy="22" rx="36" ry="13" fill="${a}"/>` + trace('M14 22v56c0 18 72 18 72 0V22', a, 6) + trace('M14 42c0 18 72 18 72 0M14 61c0 18 72 18 72 0', b, 5),
  console: (a, b) => trace('M6 14h88v72H6z', b, 6) + trace('M22 34l17 15-17 15M48 66h28', a, 8),
  fenetre: (a, b) => trace('M6 14h88v72H6zM6 32h88', b, 6) + trace('M22 48h38M20 68h12M38 68h12M56 68h12', a, 7),
  tableau: (a, b) => `<path d="M6 12h88v22H6z" fill="${a}"/><path d="M6 44h40v14H6zM54 44h40v14H54zM6 68h40v14H6zM54 68h40v14H54z" fill="${b}"/>`,
};

export function donnees() {
  const D = Object.fromEntries(['profil', 'parcours', 'competences', 'interface', 'medias'].map(n => [n, json(n)])); D.projets = Object.fromEntries(Object.entries(FICHIERS).map(([k, f]) => [k, json(f)])); D.tailles = JSON.parse(lire('images/tailles.json')); return D;
}

// Outils liés à une langue
function atelier(D, lang) {
  const date = D.profil.disponible[lang].replace(/ /g, '\u00a0'), fr = lang === 'fr', racine = fr ? '/' : '/en/', deux = fr ? '\u00a0: ' : ': ';
  const T = o => { const v = o && typeof o === 'object' ? o[lang] : o; if (v === undefined || v === '') manque(`Texte manquant en ${lang} : ${JSON.stringify(o)?.slice(0, 90)}`); const t = String(v).replaceAll('{date}', date); return fr ? t.replace(/ ([:;!?»€%])/g, '\u00a0$1').replace(/« /g, '«\u00a0') : t; };
  const x = o => riche(T(o)), i = k => ech(T(D.interface.textes[k] ?? manque('Libellé absent : ' + k)));
  const alt = n => ech(T(D.medias.alt[n] ?? manque('Description absente : ' + n))), taille = n => D.tailles[n] ?? manque('Image absente : ' + n), src = (n, w) => `/images/${n}-${w}.webp`, grand = n => src(n, taille(n)[2].at(-1));
  const jeu = (n, W = taille(n)[2]) => W.map(w => `${src(n, w)} ${w}w`).join(', ');
  const image = (n, { sizes = '100vw', prio, muet, W } = {}) => { const [l, h, w0] = taille(n), w = W ?? w0; return `<img src="${src(n, w[0])}"${w[1] ? ` srcset="${jeu(n, w)}" sizes="${sizes}"` : ''} width="${l}" height="${h}" alt="${muet ? '' : alt(n)}" ${prio ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}>`; };
  const fleche = sens => `<svg class="fleche ${sens}" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 8h11M9 3.5 13.5 8 9 12.5"/></svg>`;
  // Un lien vers un autre site : une flèche, un nouvel onglet
  const dehors = (u, t, plus = '') => `<a href="${ech(u)}" target="_blank" rel="noopener"${plus}><span class="tenu">${t}\u00a0${fleche('dehors')}</span><span class="cache"> (${i('nouvel_onglet')})</span></a>`;
  const euros = n => fr ? n.toLocaleString('fr-FR', { minimumFractionDigits: 2 }) + '\u00a0€' : '€' + n.toLocaleString('en-GB', { minimumFractionDigits: 2 }), pct = n => n.toLocaleString(fr ? 'fr-FR' : 'en-GB', { minimumFractionDigits: 1 }) + (fr ? '\u00a0%' : '%');
  return { T, x, i, fr, racine, deux, alt, taille, src, grand, jeu, image, fleche, dehors, euros, pct, page: (k, q) => racine + DOSSIER[k] + q.slug + '/' };
}

// Élément 1 : l'en-tête, le même partout. Le panneau du téléphone porte les mêmes liens
function entete(D, A, { actif, projet, chemin, nu }) {
  const { x, i, racine } = A, O = D.profil.onglets, nom = ech(`${D.profil.nom.prenom} ${D.profil.nom.famille}`), autre = A.fr ? 'en' : 'fr', url = (A.fr ? '/en/' : '/') + chemin;
  const liens = MENU.map(k => `<a href="${racine + O[k].adresse}"${k === actif ? ` aria-current="${projet ? 'true' : 'page'}"` : ''}>${x(O[k].nom)}</a>`).join(''), marque = `<a class="nom" href="${racine}">${nom}<span class="cache">, ${i('accueil')}</span></a>`, langue = t => `<a class="langue" href="${url}" hreflang="${autre}" lang="${autre}">${t}<span class="cache">, ${i('langue_aide')}</span></a>`;
  return `<header class="entete${nu ? ' nu' : ''}" id="haut"${nu ? ' data-nu' : ''}><div class="colonne"><nav class="menu" aria-label="${i('menu')}">${liens}<span class="trait" aria-hidden="true"></span></nav>${marque}${langue(i('langue'))}<a class="ouvre" href="#pied">${i('menu')}</a></div></header>
<dialog class="panneau" aria-label="${i('menu')}"><div class="colonne"><div class="rang">${marque}<button type="button" data-ferme>${i('fermer')}</button></div><nav aria-label="${i('menu')}">${liens}</nav>${langue(i('langue_nom'))}</div></dialog>`;
}

// Cadre commun à toutes les pages
function gabarit(D, A, { actif, projet, chemin, titre, description, corps, partage, jsonld, sansIndex, nu, avance = '' }) {
  const { i, x, racine } = A, lang = A.fr ? 'fr' : 'en', url = l => ADRESSE + (l === 'fr' ? '/' : '/en/') + chemin, O = D.profil.onglets;
  const css = lire('src/style.css').replace(/\r\n/g, '\n').replace(/\/\*[^]*?\*\//g, '').replace(/\s*\n\s*/g, '').trim();
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${ech(titre)}</title>
<meta name="description" content="${ech(description)}">
<meta name="theme-color" content="#191919">
${avance}<link rel="preload" href="/polices/mona-sans.woff2" as="font" type="font/woff2" crossorigin>
${sansIndex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url(lang)}">
<link rel="alternate" hreflang="fr" href="${url('fr')}"><link rel="alternate" hreflang="en" href="${url('en')}"><link rel="alternate" hreflang="x-default" href="${url('fr')}">`}
<meta property="og:type" content="${projet ? 'article' : 'profile'}"><meta property="og:title" content="${ech(titre)}"><meta property="og:description" content="${ech(description)}"><meta property="og:url" content="${url(lang)}"><meta property="og:image" content="${ADRESSE + partage}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:locale" content="${A.fr ? 'fr_FR' : 'en_GB'}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/images/icone.svg" type="image/svg+xml">
<style>${css}</style>${nu ? '\n<noscript><style>.entete.nu{border-color:var(--trait);background:var(--bloc)}</style></noscript>' : ''}
<script type="module" src="/src/page.js?v=${version('src/page.js')}"></script>
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, '\\u003c')}</script>\n` : ''}</head>
<body>
<a class="saut" href="#contenu">${i('aller_contenu')}</a>
${entete(D, A, { actif, projet, chemin, nu })}
<main id="contenu" tabindex="-1">
${corps}
${contact(D, A)}
</main>
<footer class="pied colonne" id="pied"><p>© ${ech(D.profil.nom.prenom)} ${ech(D.profil.nom.famille)}</p><nav aria-label="${i('pied')}">${MENU.map(k => `<a href="${racine + O[k].adresse}">${x(O[k].nom)}</a>`).join('')}</nav></footer>
<a class="remonter" href="#haut" aria-label="${i('remonter')}">${A.fleche('haut')}</a>
<dialog class="loupe" aria-label="${i('agrandir')}"><div class="rang"><span data-compte></span><button type="button" data-ferme>${i('fermer')}</button></div><div class="vue"><img alt=""></div><div class="rang"><button type="button" data-sens="-1" aria-label="${i('image_prec')}">${A.fleche('gauche')}</button><p></p><button type="button" data-sens="1" aria-label="${i('image_suiv')}">${A.fleche('droite')}</button></div></dialog>
</body>
</html>
`;
}

// Élément 2 : la bannière et mon CV, les mêmes 7 éléments aux mêmes places
const PDF = (D, k) => '/' + D.profil.cv[k].fichier, TAILLE_CV = '(max-width:999px) min(100vw - 40px,520px), min(48svh,448px)';
// Chrome réutilise une image plus grande déjà vue : la bannière et la page CV ont chacune leurs largeurs
const CV_BANNIERE = [560, 1120], CV_PAGE = [840, 1600];
const RIEN = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
function banniere(D, A, k) {
  const { x, i } = A, o = D.profil.onglets[k], cv = D.profil.cv[o.cv], f = 'banniere-' + k, tel = existe(`images/${f}-tel.webp`), nouveau = `target="_blank" rel="noopener"`, note = `<span class="cache"> (PDF, ${i('nouvel_onglet')})</span>`;
  return `<section class="banniere" aria-labelledby="titre">
<div class="fond" aria-hidden="true"><picture><source media="(max-width:999px)" srcset="${tel ? `/images/${f}-tel.webp` : RIEN}"><img src="/images/${f}.webp" width="1920" height="1080" alt="" fetchpriority="high"></picture><video muted loop playsinline preload="none" tabindex="-1" data-ordi="/videos/${f}.mp4"${tel ? ` data-tel="/videos/${f}-tel.mp4"` : ''}></video></div>
<div class="colonne"><div class="mots"><h1 id="titre">${o.grand.map(m => `<span>${x(m)}</span>`).join(' ')}</h1><p class="recherche">${x(o.recherche).replace(/\. ([^.]+\.)$/, '. <span class="date">$1</span>')}</p><p class="phrase">${x(o.phrase)}</p><p class="boutons"><a class="bouton" href="${PDF(D, o.cv)}" ${nouveau}>${i('cv')}${note}</a><a class="bouton clair" href="#contact">${i('contacter')}</a></p></div>
${o.sans_cv ? '<div class="cv" aria-hidden="true"></div>' : `<a class="cv" href="${PDF(D, o.cv)}" ${nouveau}>${A.image(cv.image, { sizes: TAILLE_CV, prio: true, W: CV_BANNIERE })}${note}</a>`}
<p class="legende"><a href="#projets">${i('projets_' + k)} ${A.fleche('bas')}</a><button type="button" class="pause" data-pause aria-label="${i('pause')}" data-autre="${i('reprendre')}" hidden>${PAUSE}</button></p></div></section>`;
}
const PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="p1" d="M8 6v12M16 6v12"/><path class="p2" d="M8 5.5v13l10-6.5z"/></svg>';
// À charger avant tout le reste : l'image de la bannière et celle du CV
function avanceBanniere(D, A, k) {
  const o = D.profil.onglets[k], f = 'banniere-' + k, n = D.profil.cv[o.cv].image, l = (u, m) => `<link rel="preload" as="image" href="/images/${u}.webp" media="${m}" fetchpriority="high">\n`;
  return (o.sans_cv ? '' : `<link rel="preload" as="image" imagesrcset="${A.jeu(n, CV_BANNIERE)}" imagesizes="${TAILLE_CV}" fetchpriority="high">\n`) + l(f, '(min-width:1000px)') + (existe(`images/${f}-tel.webp`) ? l(f + '-tel', '(max-width:999px)') : '');
}

// Élément 3 : la carte projet, un seul format
const nomCourt = (A, q) => ech(entre(A.T(q.intitule)) ?? A.T(q.nom));
const fiche = (A, q, o = '') => q.fiche.map((f, n, L) => `<span class="tenu"><span${o}>${crochets(A.T(f))}</span>${n < L.length - 1 ? '\u00a0|' : ''}</span>`).join(' ');
function schema(A, q) {
  const E = q.schema.etapes; return `<div class="schema" role="img" aria-label="${ech(A.T(q.schema.alt))}">${E.map((e, n) => { const d = DESSINS[e.dessin] ?? manque(`Dessin inconnu : ${e.dessin}. Au choix : ${Object.keys(DESSINS).join(', ')}`), fin = n === E.length - 1; return `${n ? '<span class="fil"></span>' : ''}<span class="etape"><svg viewBox="0 0 100 100">${fin ? d('var(--rouge)', 'var(--rouge)') : d('var(--texte)', 'var(--doux)')}</svg><i>${ech(A.T(e.nom)).replace(/(\d) /g, '$1\u00a0')}</i></span>`; }).join('')}</div>`;
}
function carte(A, k, q, n, petite) {
  const nom = `<span class="titre" aria-hidden="true">${nomCourt(A, q)}</span>`, sizes = petite ? '(max-width:899px) 45vw, 279px' : '(max-width:639px) 100vw, (max-width:1328px) 46vw, 586px';
  return `<li class="carte"${petite ? '' : ` id="${q.slug}"`} data-monte style="--k:${n % (petite ? 4 : 2)}"><a href="${A.page(k, q)}"${q.extrait ? ` data-extrait="/videos/${q.extrait}.mp4"` : ''}><div class="couverture${q.schema ? ' dessin' : q.voile ? ' voile' : ''}">${q.schema ? nom + schema(A, q) : A.image(q.couverture, { sizes, muet: petite }) + (q.voile ? nom : '')}</div><div class="lignes"><h3>${intitule(A.T(q.intitule))}</h3>${petite ? '' : `<p>${fiche(A, q)}</p>`}<p>${ech(A.T(q.annee))}</p></div></a></li>`;
}

// Élément 4 : la section, un titre à gauche et son contenu
const section = (id, titre, corps) => `<section class="section colonne" aria-labelledby="${id}"><h2 id="${id}">${titre}</h2>
${corps}</section>`;
const trois = (L, dedans) => `<dl class="trois"${dedans ? ` style="--n:${L.length}"` : ''}>${L.map(([t, d]) => `<div${dedans ? '' : ' data-monte'}><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>`;
const ligne = (quand, quoi, detail) => `<li data-monte><p class="quand">${quand}</p><div><h3>${quoi}</h3>${detail ? `<p>${detail}</p>` : ''}</div></li>`;

function contact(D, A) {
  const { i, x, dehors } = A, c = D.profil.contact, court = u => ech(u.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, '')), l = (n, v) => `<li><span>${n}</span>${v}</li>`;
  return section('contact', i('contact'), `<div data-monte><p class="appel">${x(c.phrase)}</p><p class="mail"><a href="mailto:${ech(c.mail)}">${ech(c.mail)}</a></p>
<ul class="infos">${l(i('telephone'), `<a href="tel:${ech(c.telephone_lien)}">${x(c.telephone)}</a>`)}${l('LinkedIn', dehors(c.linkedin, court(c.linkedin)))}${l('GitHub', dehors(c.github, court(c.github)))}${l('itch.io', dehors(c.itch, court(c.itch)))}</ul></div>`);
}

// Page d'un métier, ou de mes autres créations
function pageOnglet(D, lang, k) {
  const A = atelier(D, lang), { T, x, i } = A, p = D.profil, o = p.onglets[k], P = D.projets[k].projets, L = D.projets[k].lignes;
  const projets = section('projets', i('projets_' + k), `<ul class="grille">${P.map((q, n) => carte(A, k, q, n)).join('\n')}</ul>${L ? `\n<ul class="liste">${L.liste.map(l => ligne(x(l.quand), x(L.titre), x(l))).join('')}</ul>` : ''}`);
  const voir = q => { const g = q.lien && D.projets.jeu.projets.find(y => y.id === q.lien); return g ? ` <a class="tenu" href="${A.page('jeu', g)}">${i('voir_projet')} ${ech(T(g.nom))}</a>` : ''; };
  const C = D.parcours, parcours = section('parcours', i('parcours'), `<ol class="liste">${C.postes.map(q => ligne(x(q.quand), x(q.quoi) + (q.ou ? ', ' + riche(q.ou) : ''), x(q.nature) + '.' + (q.detail ? ' ' + x(q.detail) : '') + voir(q))).join('\n')}
${ligne(x(C.courtes.titre), x(C.courtes))}
${ligne(i('certifications'), C.certifications.liste.map(x).join('<br>'))}</ol>`);
  // Un nom court ne se coupe pas, un nom long passe à la ligne comme du texte
  const court = (c, t) => T(c.nom).length < 15 ? `<span class="tenu">${t}</span>` : t, K = D.competences, groupes = K.ordre[k]?.map(id => { const g = K.groupes.find(q => q.id === id) ?? manque('Groupe inconnu : ' + id); return [x(g.nom), g.liste.map((c, n, L) => court(c, x(c.nom) + (n < L.length - 1 ? ',' : ''))).join(' ')]; });
  const savoir = groupes && section('competences', i('competences_hobbies'), trois(groupes) + trois(p.hobbies.liste.filter(h => !h.seul || h.seul === k).map(h => [x(h.nom), x(h)])));
  const jsonld = { '@context': 'https://schema.org', '@type': 'ProfilePage', mainEntity: { '@type': 'Person', name: `${p.nom.prenom} ${p.nom.famille}`, jobTitle: T(p.cv[o.cv].nom), url: ADRESSE + A.racine + o.adresse, image: `${ADRESSE}/images/${p.photo.fichier}-1090.webp`, email: 'mailto:' + p.contact.mail, sameAs: [p.contact.linkedin, p.contact.github, p.contact.itch] } };
  return gabarit(D, A, { actif: k, chemin: o.adresse, titre: T(o.titre), description: T(o.description), partage: `/images/partage-${k}-${lang}.png`, jsonld, nu: true, avance: avanceBanniere(D, A, k), corps: [banniere(D, A, k), projets, k !== 'autres' && parcours, savoir].filter(Boolean).join('\n') });
}

// Page de mes 2 CV : bannière illustrée, bouton, CV en grand
function pageCV(D, lang) {
  const A = atelier(D, lang), { T, i, x } = A, o = D.profil.onglets.cv, nouveau = 'target="_blank" rel="noopener"', note = `<span class="cache"> (PDF, ${i('nouvel_onglet')})</span>`;
  const un = ([k, c], n) => `<section class="grand-cv colonne" aria-labelledby="cv-${k}"><h2 class="cache" id="cv-${k}">${x(c.nom)}</h2>${A.image(c.banniere, { sizes: '(max-width:840px) 100vw, 800px', prio: !n })}<p class="boutons"><a class="bouton" href="${PDF(D, k)}" download>${i('telecharger')}</a></p><a class="feuille" href="${PDF(D, k)}" ${nouveau}>${A.image(c.image, { sizes: '(max-width:840px) 100vw, 800px', W: CV_PAGE })}${note}</a></section>`;
  return gabarit(D, A, { actif: 'cv', chemin: o.adresse, titre: T(o.titre), description: T(o.description), partage: `/images/partage-data-${lang}.png`, corps: `<div class="tete colonne"><h1>${i('mes_cv')}</h1><p>${x(o.recherche)}</p></div>\n${Object.entries(D.profil.cv).map(un).join('\n')}` });
}

// Élément 5 : la page projet. Range les blocs : textes voisins, médias voisins, rôles et leurs tâches
const MEDIAS = ['video', 'boucle', 'images', 'doc'];
function morceaux(blocs) {
  const R = [], range = (b, numero) => { const L = b.type === 'images' ? b.noms.map(nom => ({ type: 'image', nom })) : [{ ...b }], d = R.at(-1); if (numero) L[0].numero = numero; if (d?.type === 'medias' && d.numeros === !!numero) d.liste.push(...L); else R.push({ type: 'medias', numeros: !!numero, liste: L }); };
  for (let n = 0; n < blocs.length; n++) {
    const b = blocs[n], d = R.at(-1), s = blocs[n + 1];
    // Un numéro seul devient la légende de l'image suivante
    if (b.type === 'texte' && b.fr.trim().length < 3 && MEDIAS.includes(s?.type)) { range(s, b); n++; }
    else if (MEDIAS.includes(b.type)) range(b);
    else if (b.type === 'role') { const r = { nom: b, taches: [] }; while (blocs[n + 1]?.type === 'texte') r.taches.push(blocs[++n]); if (d?.type === 'roles') d.liste.push(r); else R.push({ type: 'roles', liste: [r] }); }
    else if (b.type === 'texte') { if (d?.type === 'texte') d.liste.push(b); else R.push({ type: 'texte', liste: [b] }); }
    else R.push({ type: 'autre', bloc: b });
  }
  return R;
}
// Une partie commence à chaque titre. Deux titres qui se suivent : une partie et son sous-titre
function parties(contenu) {
  const R = []; for (const b of contenu) { const d = R.at(-1); if (b.type === 'coupe') R.push({ titres: [], blocs: [] }); else if (b.type !== 'titre') (d ?? (R.push({ titres: [], blocs: [] }), R.at(-1))).blocs.push(b); else if (d?.titres.length === 1 && !d.blocs.length && !d.titres[0].lien && !d.titres[0].seul) d.titres.push(b); else R.push({ titres: [b], blocs: [] }); } return R.filter(p => p.titres.length || p.blocs.length);
}

function pageProjet(D, lang, k, q) {
  const A = atelier(D, lang), { T, x, i, image, taille, alt, grand, dehors, euros, pct, deux } = A, P = D.projets[k].projets, n0 = P.indexOf(q);
  const neuve = k === 'data' || q.contenu.some(b => b.neuf), o0 = neuve ? '' : ' data-o', orig = b => (b.neuf ? '' : ' data-o') + (lang === 'en' && b.original ? ` lang="${b.original}"` : ''), brut = b => ech(serre(T(b)));
  const large = (l, h, t = .04) => Math.abs(l * 9 / h / 16 - 1) < t ? ' plein' : '', cadre = (l, h, plus = 1) => ` style="--r:${(l / h).toFixed(4)};--l:${Math.round(l * plus)}px"`, sizes = '(max-width:899px) 100vw, 1020px';
  // Un média : image, vidéo, boucle muette ou document. La première image dit qu'elle s'agrandit, sur téléphone
  let aide = `<figcaption class="aide">${i('toucher')}</figcaption>`; const pose1 = () => { const v = aide; aide = ''; return v; };
  const figure = m => {
    if (m.type === 'image') { const [l, h] = taille(m.nom); return `<figure class="media${large(l, h)}"${cadre(l, h, 1.25)}>${m.numero ? `<p class="numero"${orig(m.numero)}>${brut(m.numero)}</p>` : ''}<a href="${grand(m.nom)}" data-zoom aria-label="${i('agrandir')}${deux}${alt(m.nom)}">${image(m.nom, { sizes })}</a>${pose1()}</figure>`; }
    const f = m.type === 'doc' ? m.nom : m.nom + '-attente', [l, h] = taille(f);
    if (m.type === 'video') { const av1 = existe(`videos/${m.nom}.av1.mp4`); return `<figure class="media${large(l, h, .085)}"${cadre(l, h, 2)}><a href="/videos/${m.nom}.mp4" data-video${av1 ? ` data-av1="/videos/${m.nom}.av1.mp4"` : ''} aria-label="${i('lire')}${deux}${alt(f)}">${image(f, { sizes })}<span class="lire"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></span></a><figcaption>${alt(f)}</figcaption></figure>`; }
    if (m.type === 'boucle') return `<figure class="media${large(l, h, .085)}"${cadre(l, h, 1.25)}><video src="/videos/${m.nom}.mp4" poster="${grand(f)}" width="${l}" height="${h}" muted loop playsinline preload="none" data-boucle aria-label="${alt(f)}"></video><button type="button" class="pause" data-pause-video aria-label="${i('pause')}" data-autre="${i('reprendre')}">${PAUSE}</button><figcaption>${alt(f)}</figcaption></figure>`;
    return `<figure class="media${large(l, h)}"${cadre(l, h, 2)}><a href="${ech(m.url)}" data-doc${/spreadsheets/.test(m.url) ? ' data-tableur' : ''} aria-label="${i('ouvrir_doc')}${deux}${x(m.titre)}">${image(m.nom, { sizes })}<span class="ouvrir">${i('ouvrir_doc')}</span></a><figcaption>${x(m.titre)}</figcaption></figure>`;
  };
  const paragraphe = b => `<p${orig(b)}>${b.neuf || k === 'data' ? x(b) : brut(b)}</p>${lang === 'en' && b.traduction_en ? `<p class="traduit">${i('traduction')}: ${ech(b.traduction_en)}</p>` : ''}`;
  const suite = L => { const G = []; for (const b of L) { const d = G.at(-1)?.at(-1); if (d && /[\p{L}\d]\s*$/u.test(d.en) && /^[\p{Ll}\d]/u.test(b.en)) G.at(-1).push(b); else G.push([b]); } return G.map(g => g.length > 1 ? `<p>${g.map(b => `<span${orig(b)}>${brut(b)}</span>`).join(' ')}</p>` : paragraphe(g[0])).join(''); };
  const role = r => `<div><h3${orig(r.nom)}>${brut(r.nom)}</h3>${r.taches.map(paragraphe).join('')}</div>`;
  // Blocs des projets data : fond sombre, gris, une seule valeur en rouge
  const autres = {
    mention: b => `<p class="texte mention">${x(b)} ${dehors(b.lien, x(b.lien_nom))}</p>`,
    etapes: b => `<ol class="bloc etapes">${b.liste.map(e => `<li><b>${x(e.nom)}</b><span>${x(e)}</span></li>`).join('')}</ol>`,
    code: b => `<figure class="bloc code"><figcaption><b>${ech(b.fichier)}</b>${dehors(b.lien, i('outil_code'))}</figcaption><pre tabindex="0" role="region" aria-label="${ech(b.fichier)}, ${ech(b.langage)}"><code>${ech(b.texte).replace(/\)\./g, ')<wbr>.')}</code></pre><p>${x(b)}</p></figure>`,
    regles: b => `<dl class="bloc regles">${b.liste.map(l => `<div><dt><code>${ech(l.code)}</code></dt><dd>${x(l)}</dd></div>`).join('')}</dl>`,
    tables: b => `<ul class="bloc tables">${b.liste.map(l => `<li><b>${x(l.question)}</b><span><code>${ech(l.table)}</code> ${l.colonnes.map(c => `<code>${ech(c)}</code>`).join(' ')}</span></li>`).join('')}</ul>`,
    parts: b => { const m = Math.max(...b.lignes.flatMap(l => l.v)); return `<div class="bloc"><table class="parts"><caption>${x(b.nom)}</caption><thead><tr>${b.colonnes.map(c => `<th scope="col">${x(c)}</th>`).join('')}</tr></thead><tbody>${b.lignes.map(l => `<tr><th scope="row">${x(l.nom)}</th>${l.v.map(v => `<td${v === m ? ' class="max"' : ''} style="--v:${v}">${pct(v)}</td>`).join('')}</tr>`).join('')}</tbody></table><p>${x(b.note)} ${dehors(b.lien, x(b.lien_nom))}</p></div>`; },
    barres: b => { const m = Math.max(...b.liste.map(l => l.v)); return `<figure class="bloc barres"><figcaption>${x(b.nom)}</figcaption><ol>${b.liste.map(l => `<li${l.v === m ? ' class="max"' : ''} style="--v:${(l.v / m * 100).toFixed(1)}%"><b>${x(l.nom)}</b><span>${euros(l.v)}</span></li>`).join('')}</ol></figure>`; },
  };
  const forme = m => { const [l, h] = taille(m.type === 'image' || m.type === 'doc' ? m.nom : m.nom + '-attente'); return l / h; };
  // Grille : la même case pour tous. 16:9, 4:5 pour un petit groupe en hauteur, ou le format commun
  const cases = L => { const f = L.map(forme), a = Math.min(...f), z = Math.max(...f); return z < .91 && L.length < 5 ? ' style="--case:4/5"' : z / a < 1.02 && z < 1.7 && a > 1.2 ? ` style="--case:${a.toFixed(3)}"` : ''; };
  const medias = L => L.length === 1 && !L[0].numero ? `<div class="seul">${figure(L[0])}</div>` : `<div class="images"${cases(L)}>${L.map(figure).join('')}</div>`;
  // Outils, rôle et cadre : juste après le premier média de la page
  let detail = q.details?.length ? trois(q.details.map(d => [i(d.cle), x(d)]), true) : ''; const pose = () => { const v = detail; detail = ''; return v; };
  let cote = 0; const textuel = m => m && (m.type === 'texte' || (m.type === 'roles' && m.liste.length === 1)), unique = m => m?.type === 'medias' && m.liste.length === 1 && !m.numeros, dedans = m => m.type === 'texte' ? suite(m.liste) : role(m.liste[0]);
  const partie = ({ titres: [t, s], blocs }) => {
    let sous = s ? `<h3 class="sous"${orig(s)}>${brut(s)}</h3>` : '', h = ''; const M = morceaux(blocs), prend = () => { const v = sous; sous = ''; return v; };
    const paire = (m, f) => `<div class="paire${cote++ % 2 ? ' inverse' : ''}"><div class="texte">${prend()}${dedans(m)}</div>${figure(f)}</div>${pose()}`;
    for (let n = 0; n < M.length; n++) {
      const m = M[n], v = M[n + 1];
      if (textuel(m) && unique(v)) { h += paire(m, v.liste[0]); n++; } else if (unique(m) && textuel(v) && !unique(M[n + 2])) { h += paire(v, m.liste[0]); n++; }
      else if (m.type === 'texte') h += `<div class="texte">${prend()}${dedans(m)}</div>`; else if (m.type === 'roles') h += `<div class="roles" style="--n:${m.liste.length}">${m.liste.map(role).join('')}</div>`; else if (m.type === 'medias') h += prend() + medias(m.liste) + pose(); else h += (autres[m.bloc.type] ?? manque('Bloc inconnu : ' + m.bloc.type))(m.bloc);
    }
    const titre = !t ? '' : t.lien ? `<p class="boutons"${orig(t)}>${dehors(t.lien, brut(t), ' class="bouton clair"')}</p>` : t.seul ? `<p class="seule"${orig(t)}>${brut(t)}</p>` : `<h2${orig(t)}>${brut(t)}</h2>`;
    return `<section class="partie" data-monte>${titre}${h}${sous}</section>`;
  };
  const galerie = [...q.galerie.map(nom => ({ type: 'image', nom })), ...(q.boucles || []).map(nom => ({ type: 'boucle', nom }))], resume = ['probleme', 'fait', 'resultat'].map(c => [i(c), x(q.lignes[c])]);
  // La mention du tutoriel reste en tête, sous le résumé
  const mention = q.contenu[0]?.type === 'mention' ? q.contenu[0] : null, contenu = mention ? q.contenu.slice(1) : q.contenu, suitePage = parties(contenu).map(partie).join('\n') + (detail ? manque('Détails sans média : ' + q.id) : '');
  const suivants = Array.from({ length: Math.min(4, P.length - 1) }, (_, n) => P[(n0 + n + 1) % P.length]), o = D.profil.onglets[k];
  const corps = `<article class="projet colonne">
<header class="tete"><p class="retour"><a href="${A.racine + o.adresse}#${q.slug}">${A.fleche('gauche')} ${i('retour_' + k)}</a></p><h1><span${o0}>${intitule(T(q.intitule))}</span></h1><p>${fiche(A, q, o0)}</p><p>${ech(T(q.annee))}</p></header>
${trois(resume)}${mention ? '\n' + autres.mention(mention) : ''}
${suitePage}
${galerie.length ? `<section class="partie" data-monte><h2>${i('galerie')}</h2>${medias(galerie)}</section>` : ''}
${q.liens.length ? `<section class="partie" data-monte><h2>${i('liens')}</h2><p class="boutons">${q.liens.map((l, m) => dehors(l.url, x(l.nom), ` class="bouton${m ? ' clair' : ''}"`)).join('')}</p></section>` : ''}
</article>
${suivants.length ? section('aussi', i('voir_aussi'), `<ul class="grille petites">${suivants.map((v, n) => carte(A, k, v, n, true)).join('')}</ul>`) : ''}`;
  return gabarit(D, A, { actif: k, projet: true, chemin: DOSSIER[k] + q.slug + '/', titre: `${T(q.nom)}, ${D.profil.nom.prenom} ${D.profil.nom.famille}`, description: T(q.lignes.probleme) + ' ' + T(q.lignes.fait), partage: `/images/partage-${k}-${lang}.png`, corps });
}

// Page introuvable : une phrase, et le menu
function perdue(D, lang) {
  const A = atelier(D, lang), { i, T } = A; return gabarit(D, A, { chemin: '', titre: `404, ${D.profil.nom.prenom} ${D.profil.nom.famille}`, description: T(D.interface.textes.perdu), partage: `/images/partage-data-${lang}.png`, sansIndex: true, corps: `<div class="tete colonne"><h1>404</h1><p>${i('perdu')}</p><p>${i('perdu_aide')}</p></div>` });
}

export function fabriquer() {
  const D = donnees(), F = {}, adresses = [], ajoute = (lang, chemin, page) => { F[(lang === 'fr' ? '' : 'en/') + chemin + 'index.html'] = page; adresses.push([lang, chemin]); };
  for (const lang of LANGUES) {
    for (const k of Object.keys(FICHIERS)) { ajoute(lang, D.profil.onglets[k].adresse, pageOnglet(D, lang, k)); for (const q of D.projets[k].projets) ajoute(lang, DOSSIER[k] + q.slug + '/', pageProjet(D, lang, k, q)); }
    ajoute(lang, D.profil.onglets.cv.adresse, pageCV(D, lang));
  }
  F['404.html'] = perdue(D, 'fr');
  const u = (l, c) => ADRESSE + (l === 'fr' ? '/' : '/en/') + c;
  F['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${adresses.map(([l, c]) => `<url><loc>${u(l, c)}</loc>${LANGUES.map(m => `<xhtml:link rel="alternate" hreflang="${m}" href="${u(m, c)}"/>`).join('')}</url>`).join('\n')}\n</urlset>\n`;
  F['robots.txt'] = `User-agent: *\nAllow: /\nSitemap: ${ADRESSE}/sitemap.xml\n`;
  return F;
}

// Windows verrouille parfois un fichier un court instant : on réessaie pendant 3 secondes
const essaie = f => { for (let k = 0; ; k++) try { return f(); } catch (e) { if (k > 30) throw e; Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 100); } };

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const F = fabriquer(); for (const [f, c] of Object.entries(F)) { const d = path.join(ICI, f); fs.mkdirSync(path.dirname(d), { recursive: true }); essaie(() => { if (!fs.existsSync(d) || fs.readFileSync(d, 'utf8') !== c) fs.writeFileSync(d, c); }); }
  // Retire les pages d'un projet qui n'existe plus
  for (const r of ['', 'en/']) for (const d of Object.values(DOSSIER)) { const b = path.join(ICI, r + d); if (fs.existsSync(b)) for (const s of fs.readdirSync(b, { withFileTypes: true })) if (s.isDirectory() && !F[r + d + s.name + '/index.html']) essaie(() => { const p = path.join(b, s.name); if (fs.existsSync(path.join(p, 'index.html'))) fs.unlinkSync(path.join(p, 'index.html')); fs.rmdirSync(p); }); }
  console.log(`${Object.keys(F).length} fichiers fabriqués, ${Object.keys(F).filter(f => f.endsWith('.html')).length} pages`);
}
