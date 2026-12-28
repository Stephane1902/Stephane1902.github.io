// Fabrique toutes les pages HTML à partir de contenu/*.json : npm run build
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { fileURLToPath } from 'node:url';

const ICI = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), lire = f => fs.readFileSync(path.join(ICI, f), 'utf8'), json = n => JSON.parse(lire(`contenu/${n}.json`));
export const ADRESSE = 'https://stephane1902.github.io', LANGUES = ['fr', 'en'], FICHIERS = { data: 'projets-data', jeu: 'projets-jeu', autres: 'projets-autres' }, DOSSIER = { data: 'data-engineer/', jeu: 'game-designer/', autres: 'others/' };

// Petits outils de texte
const ech = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const riche = s => ech(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(?<![\p{L}-])\p{Lu}\p{L}+-\p{Lu}\p{L}+(?![\p{L}-])/gu, '<span class="tenu">$&</span>');
const serre = s => s.replace(/(?:[ \u00a0]\u200b*){2,}/g, ' ');
const version = f => crypto.createHash('sha1').update(lire(f).replace(/\r\n/g, '\n')).digest('hex').slice(0, 8);

// Dessins des étapes d'un projet data, dans une case de 100 x 100
const alea = g => () => (g = (g * 16807) % 2147483647) / 2147483647, B = '#fff', R = '#e3061f', G = '#8c8c90';
const carre = (x, y, c, f) => `<path d="M${x} ${y}h${c}v${c}h-${c}z" fill="${f}"/>`;
export const DESSINS = {
  source: () => `<path d="M38 14c-16 0-12 14-12 22 0 9-4 14-12 14 8 0 12 5 12 14 0 8-4 22 12 22M62 14c16 0 12 14 12 22 0 9 4 14 12 14-8 0-12 5-12 14 0 8 4 22-12 22" fill="none" stroke="${B}" stroke-width="7"/>${carre(34, 45, 9, R)}${carre(46, 45, 9, R)}${carre(58, 45, 9, R)}`,
  bronze: () => { const h = alea(11); return Array.from({ length: 34 }, (_, i) => carre((4 + h() * 84).toFixed(1), (4 + h() * 84).toFixed(1), (4 + h() * 9).toFixed(1), i % 4 === 0 ? R : i % 3 ? B : G)).join(''); },
  silver: () => Array.from({ length: 25 }, (_, i) => carre(8 + (i % 5) * 18, 8 + (i / 5 | 0) * 18, 12, B)).join(''),
  controle: () => `<path d="M10 10h80v80H10z" fill="none" stroke="${B}" stroke-width="7"/><path d="M28 51l16 17 30-37" fill="none" stroke="${R}" stroke-width="13"/>`,
  gold: () => [[6, 36], [36, 62], [66, 88]].map(([x, h], i) => `<path d="M${x} ${94 - h}h24v${h}h-24z" fill="${i === 2 ? R : B}"/>`).join(''),
  requete: () => `<circle cx="42" cy="42" r="29" fill="none" stroke="${B}" stroke-width="8"/><path d="M63 63l28 28" stroke="${R}" stroke-width="13"/>`,
  fichiers: () => [0, 1, 2].map(i => `<path d="M${6 + i * 22} ${8 + i * 10}h30l12 12v52h-42z" fill="${i === 2 ? B : i ? G : '#55555a'}" stroke="#000" stroke-width="3"/>`).join('') + `<path d="M58 54h26M58 64h26M58 74h16" stroke="${R}" stroke-width="5"/>`,
  conteneur: () => `<path d="M4 22h92v58H4z" fill="${R}"/><path d="M18 32v38M31 32v38M44 32v38M57 32v38M70 32v38M83 32v38" stroke="${B}" stroke-width="5"/>`,
  volume: () => `<path d="M14 22v56c0 18 72 18 72 0V22" fill="none" stroke="${B}" stroke-width="7"/><ellipse cx="50" cy="22" rx="36" ry="13" fill="${B}"/><path d="M14 42c0 18 72 18 72 0M14 61c0 18 72 18 72 0" fill="none" stroke="${R}" stroke-width="6"/>`,
  console: () => `<path d="M6 14h88v72H6z" fill="none" stroke="${B}" stroke-width="7"/><path d="M22 34l17 15-17 15" fill="none" stroke="${R}" stroke-width="9"/><path d="M48 66h28" stroke="${B}" stroke-width="8"/>`,
  fenetre: () => `<path d="M6 14h88v72H6z" fill="none" stroke="${B}" stroke-width="7"/><path d="M6 32h88" stroke="${B}" stroke-width="7"/><path d="M20 70h12M38 70h12M56 70h12M74 70h8" stroke="${R}" stroke-width="9"/><path d="M22 48h38" stroke="${B}" stroke-width="7"/>`,
  tableau: () => `<path d="M6 12h88v22H6z" fill="${R}"/><path d="M6 44h40v14H6zM54 44h40v14H54zM6 68h40v14H6zM54 68h40v14H54z" fill="${B}"/>`,
};

export function donnees() {
  const D = Object.fromEntries(['profil', 'parcours', 'competences', 'interface', 'medias'].map(n => [n, json(n)])); D.projets = Object.fromEntries(Object.entries(FICHIERS).map(([k, f]) => [k, json(f)])); D.tailles = JSON.parse(lire('images/tailles.json')); return D;
}

// Outils liés à une langue
function atelier(D, lang) {
  const T = o => { const v = o && typeof o === 'object' ? o[lang] : o; if (v === undefined || v === '') throw new Error(`Texte manquant en ${lang} : ${JSON.stringify(o)?.slice(0, 90)}`); return lang === 'fr' ? String(v).replace(/ ([:;!?»€%])/g, '\u00a0$1').replace(/« /g, '«\u00a0') : String(v); };
  const x = o => riche(T(o)), i = k => ech(T(D.interface.textes[k] ?? (() => { throw new Error('Libellé absent : ' + k); })())), racine = lang === 'fr' ? '/' : '/en/';
  const alt = n => ech(T(D.medias.alt[n] ?? (() => { throw new Error('Description absente : ' + n); })())), taille = n => D.tailles[n] ?? (() => { throw new Error('Image absente : ' + n); })();
  const src = (n, w) => `/images/${n}-${w}.webp`, grand = n => src(n, taille(n)[2].at(-1));
  const image = (n, { sizes = '100vw', att = 'loading="lazy" decoding="async"', deco } = {}) => { const [l, h, w] = taille(n); return `<img src="${src(n, w[0])}"${w[1] ? ` srcset="${w.map(q => `${src(n, q)} ${q}w`).join(', ')}" sizes="${sizes}"` : ''} width="${l}" height="${h}" alt="${deco ? '' : alt(n)}" ${att}>`; };
  const eur = n => lang === 'fr' ? n.toLocaleString('fr-FR', { minimumFractionDigits: 2 }) + '\u00a0€' : '€' + n.toLocaleString('en-GB', { minimumFractionDigits: 2 }), pct = n => n.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-GB', { minimumFractionDigits: 1 }) + (lang === 'fr' ? '\u00a0%' : '%');
  // Schéma d'un projet data : une étape, un trait, l'étape suivante
  const flux = q => { const E = q.schema.etapes, l = E.length * 150 - 30; return `<svg class="flux" viewBox="-18 0 ${l + 36} 150" role="img" aria-label="${ech(T(q.schema.alt))}">${E.map((e, k) => { if (!DESSINS[e.dessin]) throw new Error(`Dessin inconnu : ${e.dessin}. Au choix : ${Object.keys(DESSINS).join(', ')}`); return `${k ? `<path d="M${k * 150 - 38} 50h26" stroke="#8c8c90" stroke-width="4"/>` : ''}<g transform="translate(${k * 150 + 10} 0)">${DESSINS[e.dessin]()}<text x="50" y="136">${ech(T(e.nom))}</text></g>`; }).join('')}</svg>`; };
  const visuel = (q, o) => q.carte ? image(q.carte, o) : flux(q), page = (k, q) => racine + DOSSIER[k] + q.slug + '/';
  const fleche = '<svg class="fl" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3"/></svg>';
  return { T, x, i, racine, alt, taille, src, grand, image, eur, pct, flux, visuel, page, fleche };
}

// Cadre commun à toutes les pages
function gabarit(D, lang, { onglet, chemin, titre, description, corps, partage, jsonld, projet, sansIndex }) {
  const A = atelier(D, lang), { T, x, i, racine } = A, O = D.profil.onglets, autre = lang === 'fr' ? 'en' : 'fr', url = l => (l === 'fr' ? '/' : '/en/') + chemin;
  const css = lire('src/style.css').replace(/\r\n/g, '\n').replace(/\/\*[^]*?\*\//g, '').replace(/\s*\n\s*/g, '').trim(), abs = u => ADRESSE + u;
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${ech(titre)}</title>
<meta name="description" content="${ech(description)}">
${sansIndex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${abs(url(lang))}">
<link rel="alternate" hreflang="fr" href="${abs(url('fr'))}"><link rel="alternate" hreflang="en" href="${abs(url('en'))}"><link rel="alternate" hreflang="x-default" href="${abs(url('fr'))}">`}
<meta property="og:type" content="${projet ? 'article' : 'profile'}"><meta property="og:title" content="${ech(titre)}"><meta property="og:description" content="${ech(description)}"><meta property="og:url" content="${abs(url(lang))}"><meta property="og:image" content="${abs(partage)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:locale" content="${lang === 'fr' ? 'fr_FR' : 'en_GB'}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/images/icone.svg" type="image/svg+xml">
<link rel="preload" href="/polices/mona-sans.woff2" as="font" type="font/woff2" crossorigin>
<style>${css}</style>
<script>document.documentElement.classList.add('js')</script>
<script type="module" src="/src/page.js?v=${version('src/page.js')}" data-scene="/src/scene.js?v=${version('src/scene.js')}"></script>
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, '\\u003c')}</script>\n` : ''}</head>
<body data-onglet="${onglet}"${projet ? ' class="page-projet"' : ''}>
<a class="saut" href="#contenu">${i('aller_contenu')}</a>
<header class="barre"><nav aria-label="${i('onglets')}">${Object.entries(O).map(([k, o]) => `<a class="onglet o-${k}" href="${racine + o.adresse}"${k === onglet ? ` aria-current="${projet ? 'true' : 'page'}"` : ''}><span>${x(o.nom)}</span></a>`).join('')}</nav><a class="langue" href="${url(autre)}" hreflang="${autre}" lang="${autre}" aria-label="${i('langue')}, ${i('langue_aide')}">${i('langue')}</a></header>
<main id="contenu" tabindex="-1">
${corps}
</main>
<dialog class="loupe" aria-label="${i('agrandir')}"><div class="haut-l"><span class="compte"></span><button type="button">${i('fermer')}</button></div><img alt=""><div class="bas"><button type="button" data-sens="-1" aria-label="${i('image_prec')}">${A.fleche}</button><p></p><button type="button" data-sens="1" aria-label="${i('image_suiv')}">${A.fleche}</button></div></dialog>
</body>
</html>
`;
}

// Contact, présent au bas de chaque onglet et de chaque projet
function contact(D, lang, onglet) {
  const { x, T, i } = atelier(D, lang), p = D.profil, c = p.contact, o = p.onglets[onglet], l = (u, n, v) => `<li><a href="${u}"><small>${n}</small><b>${v}</b></a></li>`, court = u => ech(u.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, ''));
  return `<section class="contact" id="contact" aria-labelledby="t-contact"><div class="cote"><h2 id="t-contact">${i('contact')}</h2><p class="rech">${x(o.recherche)}</p><p>${x(p.lieu)}</p></div><ul>${l('mailto:' + c.mail, i('mail'), ech(c.mail))}${l('tel:' + c.telephone_lien, i('telephone'), x(c.telephone))}${l(c.linkedin, 'LinkedIn', court(c.linkedin))}${l(c.github, 'GitHub', court(c.github))}${onglet === 'jeu' ? l(c.itch, 'itch.io', court(c.itch)) : ''}</ul></section>`;
}

// Page d'un onglet
function pageOnglet(D, lang, k) {
  const A = atelier(D, lang), { T, x, i, image, visuel, page, fleche, racine } = A, p = D.profil, o = p.onglets[k], P = D.projets[k].projets, nom = `${p.nom.prenom} ${p.nom.famille}`;
  const genre = q => { const g = k === 'jeu' && q.fiche.find(f => ['genre', 'jeu'].includes(f.cle)); return g?.cle === 'jeu' ? T(q.intitule).match(/\[ ?(.*?) ?\]/)[1].replace(/^S/, 's') : g && !T(q.nom).includes(T(g)) && T(g); };
  const carte = (q, n, classe = '') => { const l = page(k, q); return `<a class="carte ${classe}" href="${l}" data-projet="${q.id}"${q.extrait ? ` data-extrait="/videos/${q.extrait}.mp4"` : ''}><span class="vue">${visuel(q, classe === 'apercu' ? { sizes: '(max-width:760px) 100vw, 30vw', att: n ? '' : 'fetchpriority="high"' } : { sizes: n < 2 ? '(max-width:760px) 100vw, 50vw' : '(max-width:760px) 100vw, 33vw' })}</span><span class="mots"><b>${x(q.nom)}</b><small>${ech([serre(T(q.intitule)).replace(/ ?\[.*\]$/, ''), genre(q), T(q.annee)].filter(Boolean).join(', '))}</small>${k === 'data' && !classe ? `<em>${x(q.lignes.fait)}</em>` : ''}<i>${i('voir_projet')} ${fleche}</i></span></a>`; };
  const cv = o.cv, pdf = '/' + p.cv.fichier, versCv = cv ? '#cv' : pdf;
  const ouverture = `<section class="ouverture" aria-label="${ech(nom)}">
${o.banderole ? `<div class="bande">${image(o.banderole + '-attente', { sizes: '40vw', att: 'decoding="async"', deco: true })}<video muted loop playsinline preload="none" data-banderole="/videos/${o.banderole}.mp4" tabindex="-1" aria-hidden="true"></video><p>${x(o.legende)}</p></div>` : ''}<div class="toile" aria-hidden="true"></div><div class="cadre"></div>
<div class="txt"><div class="qui"><span class="photo"><img src="/images/portrait-545.webp" srcset="/images/portrait-545.webp 545w, /images/portrait-1090.webp 1090w" sizes="230px" width="1090" height="1020" alt="${ech(T(p.photo.alt))}" fetchpriority="high"></span><p class="nom">${ech(p.nom.prenom)} <span>${ech(p.nom.famille)}</span></p></div>
<h1>${o.grand.map(m => `<span class="l"><span>${x(m)}</span></span>`).join(' ')}</h1>
<p class="rech">${x(o.recherche)}</p><p class="phrase">${x(o.phrase)}</p><p class="boutons"><a class="bt plein" href="${versCv}">${i('cv')}</a><a class="bt" href="#contact">${i('contacter')}</a></p></div>
<ul class="preuves">${o.preuves.map(q => `<li><b>${x(q.mot)}</b><span>${x(q)}</span></li>`).join('')}</ul>
<div class="apercus">${o.vedettes.map((id, n) => carte(P.find(q => q.id === id) ?? (() => { throw new Error('Projet vedette absent : ' + id); })(), n, 'apercu')).join('')}</div>
<button type="button" class="pause" data-pause aria-label="${i('pause')}" data-autre="${i('reprendre')}" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path class="p1" d="M7 5h4v14H7zM13 5h4v14h-4z"/><path class="p2" d="M8 5l11 7-11 7z"/></svg></button></section>`;
  const lignes = cv && `<section class="cv" id="cv" aria-labelledby="t-cv"><div><h2 id="t-cv">${x(cv.titre)}</h2><dl>${cv.lignes.map(l => `<div data-vu><dt>${x(l.t)}</dt><dd>${x(l.x)}</dd></div>`).join('')}</dl>${k === 'data' ? `<p class="boutons"><a class="bt plein" href="${pdf}" download>${i('telecharger')}</a><a class="bt" href="${pdf}">${i('voir_cv')}</a> <small>${i('cv_note')}</small></p>` : ''}</div>${k === 'data' ? `<a class="papier" href="${pdf}" data-vu>${image('cv-data-engineer', { sizes: '(max-width:760px) 80vw, 420px' })}</a>` : `<div class="papier laval" data-vu>${['clean-history-affiche', 'emergence'].map(n => image(n, { sizes: '(max-width:760px) 90vw, 40vw' })).join('')}</div>`}</section>`;
  const projets = `<section class="projets n${Math.min(P.length, 6)}" id="projets" aria-labelledby="t-projets"><h2 id="t-projets">${i('projets_' + k)}</h2><div class="grille">${P.map((q, n) => `<div data-vu style="--k:${n % 4}">${carte(q, n)}</div>`).join('')}</div>${D.projets[k].lignes ? `<div class="simple" data-vu><h3>${x(D.projets[k].lignes.titre)}</h3>${D.projets[k].lignes.liste.map(l => `<p><b>${x(l.quand)}</b> ${x(l)}</p>`).join('')}</div>` : ''}</section>`;
  const mur = k === 'autres' ? `<section class="mur" aria-labelledby="t-mur"><h2 id="t-mur">${i('galerie')}</h2>${galerie(A, P.flatMap(q => q.contenu.filter(b => b.type === 'images').flatMap(b => b.noms)).filter((_, n) => n % 2 === 0))}</section>` : '';
  const poste = q => { const fort = q.detaille.includes(k), li = q.lien && D.projets.jeu.projets.find(g => g.id === q.lien); return `<li class="${fort ? 'fort' : 'court'}" data-vu><span class="quand">${x(q.quand)}</span><div><h3>${x(q.quoi)}${q.ou ? `<span>${ech(q.ou)}${fort ? ', ' + ech(T(q.nature)[0].toLowerCase() + T(q.nature).slice(1)) : ''}</span>` : ''}</h3>${fort ? `${q.detail ? `<p>${x(q.detail)}</p>` : ''}${li ? `<p><a class="lien" href="${page('jeu', li)}">${i('voir_projet')} ${ech(T(li.nom))}</a></p>` : ''}` : ''}</div></li>`; };
  const parcours = k !== 'autres' && `<section class="parcours" id="parcours" aria-labelledby="t-parcours"><h2 id="t-parcours">${i('parcours')}</h2><ol>${D.parcours.postes.map(poste).join('')}</ol><div class="plus" data-vu><p>${x(D.parcours.courtes)}</p><p><b>${i('certifications')}${lang === 'fr' ? '\u00a0' : ''}:</b> ${D.parcours.certifications.liste.map(x).join(' ; ')}.</p></div></section>`;
  const K = D.competences, groupe = (id, n) => { const g = K.groupes.find(q => q.id === id) ?? (() => { throw new Error('Groupe inconnu : ' + id); })(); return `<div class="groupe${n < K.fort ? ' fort' : ''}" data-vu><h3>${x(g.nom)}</h3><ul>${g.liste.map(c => `<li>${x(c.nom)}</li>`).join('')}</ul></div>`; };
  const savoir = k !== 'autres' && `<section class="savoir" id="competences" aria-labelledby="t-savoir"><h2 id="t-savoir">${i('competences')}</h2><div class="groupes">${K.ordre[k].map(groupe).join('')}</div><h2 class="h">${i('hobbies')}</h2><ul class="hobbies">${p.hobbies.liste.filter(h => !h.seul || h.seul === k).map(h => `<li data-vu><b>${x(h.nom)}</b>${x(h)}</li>`).join('')}</ul></section>`;
  const jsonld = { '@context': 'https://schema.org', '@type': 'ProfilePage', mainEntity: { '@type': 'Person', name: nom, jobTitle: T(p.onglets[k === 'jeu' ? 'jeu' : 'data'].nom), url: ADRESSE + racine + o.adresse, image: ADRESSE + `/images/partage-${k}-${lang}.png`, email: 'mailto:' + p.contact.mail, sameAs: [p.contact.linkedin, p.contact.github, p.contact.itch] } };
  return gabarit(D, lang, { onglet: k, chemin: o.adresse, titre: T(o.titre), description: T(o.description), partage: `/images/partage-${k}-${lang}.png`, jsonld, corps: [ouverture, lignes, projets, mur, parcours, savoir, contact(D, lang, k), pied(D, lang)].filter(Boolean).join('\n') });
}
const pied = (D, lang) => { const { i } = atelier(D, lang); return `<footer class="pied"><p>${ech(D.profil.nom.prenom)} ${ech(D.profil.nom.famille)}</p><a href="${D.profil.contact.github}/Stephane1902.github.io">${i('depuis_code')}</a></footer>`; };

// Images en rangées égales : la place de chacune suit sa forme
const zoom = ({ alt, taille, grand, image, i }, n, sizes) => { const [l, h] = taille(n); return `<a class="zoom" href="${grand(n)}" data-zoom data-l="${l}" data-h="${h}" style="--f:${(l / h).toFixed(3)}">${image(n, { sizes })}</a>`; };
const galerie = (A, noms) => `<div class="galerie${noms.every(n => A.taille(n)[1] > A.taille(n)[0]) ? ' hautes' : ''}">${noms.map(n => zoom(A, n, '(max-width:760px) 50vw, 33vw')).join('')}</div>`;

// Page d'un projet
function pageProjet(D, lang, k, q) {
  const A = atelier(D, lang), { T, x, i, image, taille, alt, flux, page, fleche, eur, pct, grand } = A, P = D.projets[k].projets, n = P.indexOf(q), voisin = d => P[(n + d + P.length) % P.length];
  const large = '(max-width:760px) 100vw, 62vw', media = {
    video: b => { const f = b.nom + '-attente', av1 = fs.existsSync(path.join(ICI, `videos/${b.nom}.av1.mp4`)), [l, h] = taille(f); return `<figure class="film${h > l ? ' haut' : ''}" style="--f:${(l / h).toFixed(3)}"><a href="/videos/${b.nom}.mp4" data-video${av1 ? ` data-av1="/videos/${b.nom}.av1.mp4"` : ''} aria-label="${i('lire')}${lang === 'fr' ? '\u00a0' : ''}: ${alt(f)}">${image(f, { sizes: large })}<span class="lire"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l14 8-14 8z"/></svg>${i('lire')}</span></a><figcaption>${alt(f)}</figcaption></figure>`; },
    boucle: b => { const f = b.nom + '-attente', [l, h] = taille(f); return `<figure class="boucle" style="--f:${(l / h).toFixed(3)};--l:${l}px"><video src="/videos/${b.nom}.mp4" poster="${grand(f)}" width="${l}" height="${h}" muted loop playsinline preload="none" data-boucle aria-label="${alt(f)}"></video><button type="button" class="pause" data-pause-video aria-label="${i('pause')}" data-autre="${i('reprendre')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="p1" d="M7 5h4v14H7zM13 5h4v14h-4z"/><path class="p2" d="M8 5l11 7-11 7z"/></svg></button><figcaption>${alt(f)}</figcaption></figure>`; },
    images: b => b.noms.length > 2 ? galerie(A, b.noms) : b.noms.map(m => { const [l, h] = taille(m); return `<figure class="image${h > l ? ' haut' : ''}" style="--f:${(l / h).toFixed(3)};--l:${l}px">${zoom(A, m, large)}</figure>`; }).join(''),
    doc: b => `<figure class="doc"><a href="${ech(b.url)}" data-doc${/spreadsheets/.test(b.url) ? ' data-tableur' : ''} aria-label="${i('ouvrir_doc')}${lang === 'fr' ? '\u00a0' : ''}: ${x(b.titre)}">${image(b.nom, { sizes: large })}<span class="lire">${i('ouvrir_doc')} ${fleche}</span></a><figcaption>${x(b.titre)}</figcaption></figure>`,
  };
  const orig = b => b.neuf ? '' : ' data-o', langue = b => lang === 'en' && b.original ? ` lang="${b.original}"` : '';
  const textes = {
    titre: b => `<h2${orig(b)}${langue(b)}>${b.lien ? `<a class="lien" href="${ech(b.lien)}">${ech(serre(T(b)))}</a>` : ech(serre(T(b)))}</h2>`,
    texte: b => `<p${orig(b)}${langue(b)}>${b.neuf || k === 'data' ? x(b) : ech(serre(T(b)))}</p>${lang === 'en' && b.traduction_en ? `<p class="traduit"><b>${i('traduction')}:</b> ${ech(b.traduction_en)}</p>` : ''}`,
    mention: b => `<p class="mention">${x(b)} <a class="lien" href="${b.lien}">${x(b.lien_nom)}</a></p>`,
    etapes: b => `<ol class="etapes">${b.liste.map(e => `<li><b>${x(e.nom)}</b>${x(e)}</li>`).join('')}</ol>`,
    code: b => `<figure class="code"><figcaption><b>${ech(b.fichier)}</b><a class="lien" href="${b.lien}">${i('outil_code')}</a></figcaption><pre tabindex="0" role="region" aria-label="${ech(b.fichier)}, ${ech(b.langage)}"><code>${ech(b.texte)}</code></pre><p>${x(b)}</p></figure>`,
    regles: b => `<dl class="regles">${b.liste.map(l => `<div><dt><code>${ech(l.code)}</code></dt><dd>${x(l)}</dd></div>`).join('')}</dl>`,
    tables: b => `<ul class="tables">${b.liste.map(l => `<li><b>${x(l.question)}</b><code>${ech(l.table)}</code><span>${l.colonnes.map(c => `<code>${ech(c)}</code>`).join(' ')}</span></li>`).join('')}</ul>`,
    parts: b => `<table class="parts"><caption>${x(b.nom)}</caption><thead><tr>${b.colonnes.map(c => `<th scope="col">${x(c)}</th>`).join('')}</tr></thead><tbody>${b.lignes.map(l => `<tr><th scope="row">${x(l.nom)}</th>${l.v.map(v => `<td${v === Math.max(...l.v) ? ' class="premier"' : ''} style="--v:${v}"><span>${pct(v)}</span></td>`).join('')}</tr>`).join('')}</tbody></table><p class="petit">${x(b.note)} <a class="lien" href="${b.lien}">${x(b.lien_nom)}</a></p>`,
    barres: b => { const m = Math.max(...b.liste.map(q => q.v)); return `<figure class="barres"><figcaption>${x(b.nom)}</figcaption><ol>${b.liste.map(q => `<li style="--v:${(q.v / m * 100).toFixed(1)}"><b>${x(q.nom)}</b><span>${eur(q.v)}</span></li>`).join('')}</ol></figure>`; },
  };
  // Un chapitre : un titre à gauche, ses textes et médias à droite, dans l'ordre d'origine
  const chapitres = []; for (const b of q.contenu) { const d = chapitres.at(-1); if (b.type === 'coupe') chapitres.push({ avant: [], titres: [], reste: [] }); else if (b.type === 'titre' && d?.avant && !d.titres.length) d.titres.push(b); else if (b.type === 'titre') chapitres.push({ titres: [b], reste: [] }); else if (d?.avant && !d.titres.length) d.avant.push(b); else (d || (chapitres.push({ titres: [], reste: [] }), chapitres.at(-1))).reste.push(b); }
  const suite = L => { let h = ''; for (let n = 0; n < L.length;) { const b = L[n]; if (b.type === 'role') { h += '<div class="roles">'; while (L[n]?.type === 'role') { h += `<div><p class="r" data-o>${ech(serre(T(L[n++])))}</p>`; while (L[n]?.type === 'texte') h += textes.texte(L[n++]); h += '</div>'; } h += '</div>'; } else if (media[b.type]) { const M = []; while (media[L[n]?.type]) M.push(L[n++]); const seul = M.length === 1 && (M[0].noms?.length || 1) !== 2; h += seul ? media[M[0].type](M[0]) : `<div class="paire">${M.map(m => media[m.type](m)).join('')}</div>`; } else { if (!textes[b.type]) throw new Error('Bloc inconnu : ' + b.type); h += textes[b.type](b); n++; } } return h; };
  const corps = chapitres.map(c => c.titres.length ? `<section class="chap${c.reste.length ? '' : ' nu'}" data-vu>${c.avant ? `<div class="avant">${suite(c.avant)}</div>` : ''}${c.titres.map(textes.titre).join('')}<div>${suite(c.reste)}</div></section>` : `<section class="chap plein">${suite(c.reste)}</section>`).join('\n');
  const boucles = (q.boucles || []).map(nom => media.boucle({ nom })).join(''), bord = q.banniere;
  const v = (q2, d) => `<a class="${d}" href="${page(k, q2)}" data-projet="${q2.id}"><span class="vue">${A.visuel(q2, { sizes: '50vw' })}</span><span class="mots"><small>${i(d)}</small><b>${x(q2.nom)}</b></span></a>`;
  const html = `<article class="projet" data-projet="${q.id}">
<div class="bandeau${bord ? '' : ' trace'}" data-banniere>${bord ? image(bord, { sizes: '100vw', att: 'fetchpriority="high"' }) : flux(q)}</div>
<header class="tete"><h1>${x(q.nom)}</h1><p class="intitule"${k === 'data' || q.contenu.some(b => b.neuf) ? '' : ' data-o'}>${ech(T(q.intitule))}</p></header>
<dl class="fiche"><div><dt>${i('annee')}</dt><dd>${ech(T(q.annee))}</dd></div>${q.fiche.map(f => `<div><dt>${i(f.cle)}</dt><dd${k === 'data' || q.contenu.some(b => b.neuf) ? '' : ' data-o'}>${ech(T(f))}</dd></div>`).join('')}</dl>
<dl class="trois">${['probleme', 'fait', 'resultat'].map((c, m) => `<div data-vu style="--k:${m}"><dt>${i(c)}</dt><dd>${x(q.lignes[c])}</dd></div>`).join('')}</dl>
<div class="contenu">${corps}</div>
${q.galerie.length || boucles ? `<section class="gal" aria-labelledby="t-gal"><h2 id="t-gal">${i('galerie')}</h2>${galerie(A, q.galerie)}${boucles ? `<div class="paire">${boucles}</div>` : ''}</section>` : ''}
${q.liens.length ? `<section class="liens" aria-labelledby="t-liens"><h2 id="t-liens">${i('liens')}</h2><p class="boutons">${q.liens.map((l, m) => `<a class="bt${m ? '' : ' plein'}" href="${ech(l.url)}">${x(l.nom)}</a>`).join('')}</p></section>` : ''}
</article>
<nav class="voisins" aria-label="${i('retour_data')}">${v(voisin(-1), 'precedent')}${v(voisin(1), 'suivant')}</nav>
${contact(D, lang, k)}
${pied(D, lang)}`;
  return gabarit(D, lang, { onglet: k, chemin: DOSSIER[k] + q.slug + '/', titre: `${T(q.nom)}, ${D.profil.nom.prenom} ${D.profil.nom.famille}`, description: T(q.lignes.probleme) + ' ' + T(q.lignes.fait), partage: `/images/partage-${k}-${lang}.png`, projet: true, corps: html });
}

// Page introuvable : trois onglets, une phrase
const perdue = (D, lang) => { const { i } = atelier(D, lang); return gabarit(D, lang, { onglet: 'data', chemin: '', titre: '404, Stéphane Murça', description: T404(D, lang), partage: `/images/partage-data-${lang}.png`, projet: true, sansIndex: true, corps: `<section class="perdu"><h1>404</h1><p class="rech">${i('perdu')}</p><p>${i('perdu_aide')}</p></section>` }); };
const T404 = (D, lang) => D.interface.textes.perdu[lang];

export function fabriquer() {
  const D = donnees(), F = {}, adresses = [];
  for (const lang of LANGUES) for (const k of Object.keys(FICHIERS)) {
    const pre = lang === 'fr' ? '' : 'en/', o = D.profil.onglets[k]; F[pre + o.adresse + 'index.html'] = pageOnglet(D, lang, k); adresses.push([lang, o.adresse]);
    for (const q of D.projets[k].projets) { F[pre + DOSSIER[k] + q.slug + '/index.html'] = pageProjet(D, lang, k, q); adresses.push([lang, DOSSIER[k] + q.slug + '/']); }
  }
  F['404.html'] = perdue(D, 'fr');
  const u = (l, c) => ADRESSE + (l === 'fr' ? '/' : '/en/') + c;
  F['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${adresses.map(([l, c]) => `<url><loc>${u(l, c)}</loc>${LANGUES.map(m => `<xhtml:link rel="alternate" hreflang="${m}" href="${u(m, c)}"/>`).join('')}</url>`).join('\n')}\n</urlset>\n`;
  F['robots.txt'] = `User-agent: *\nAllow: /\nSitemap: ${ADRESSE}/sitemap.xml\n`;
  return F;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const F = fabriquer(); for (const [f, c] of Object.entries(F)) { const d = path.join(ICI, f); fs.mkdirSync(path.dirname(d), { recursive: true }); fs.writeFileSync(d, c); }
  // Retire les pages d'un projet qui n'existe plus
  for (const r of ['', 'en/']) for (const d of Object.values(DOSSIER)) { const b = path.join(ICI, r + d); if (fs.existsSync(b)) for (const s of fs.readdirSync(b, { withFileTypes: true })) if (s.isDirectory() && !F[r + d + s.name + '/index.html']) { fs.unlinkSync(path.join(b, s.name, 'index.html')); fs.rmdirSync(path.join(b, s.name)); } }
  console.log(`${Object.keys(F).length} fichiers fabriqués, ${Object.keys(F).filter(f => f.endsWith('.html')).length} pages`);
}
