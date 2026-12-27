// Fabrique les pages HTML à partir de contenu/*.json
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ICI = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const lire = n => JSON.parse(fs.readFileSync(path.join(ICI, 'contenu', n + '.json'), 'utf8'));
export const ADRESSE = 'https://stephane1902.github.io';

// Petits outils de texte
const ech = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const riche = s => ech(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(?<![\p{L}-])\p{Lu}\p{L}+-\p{Lu}\p{L}+(?![\p{L}-])/gu, '<span class="tenu">$&</span>');
const brut = s => s.replace(/\*\*/g, '');

// Dessins simples des schémas
const alea = g => () => (g = (g * 16807) % 2147483647) / 2147483647;
const svg = d => `<svg viewBox="0 0 100 80" aria-hidden="true" focusable="false">${d}</svg>`;
const R = '#CC0018', C = '#F05C32', A = '#F5A150', O = '#F8D185', P = '#3D2937', L = '#9F85AA';
const dessins = {
  source: () => svg(`<path d="M10 14h80v52H10z" fill="#fff" stroke="${P}" stroke-width="3"/><path d="M42 27l22 13-22 13z" fill="${R}"/>`),
  bronze: () => { const h = alea(7); return svg(Array.from({ length: 26 }, () => `<circle cx="${(8 + h() * 84).toFixed(1)}" cy="${(6 + h() * 68).toFixed(1)}" r="${(1.8 + h() * 5.5).toFixed(1)}" fill="${h() > .5 ? C : R}"/>`).join('')); },
  silver: () => svg(Array.from({ length: 28 }, (_, i) => `<circle cx="${14 + (i % 7) * 12}" cy="${16 + (i / 7 | 0) * 16}" r="4.4" fill="${L}" stroke="${P}" stroke-width="1.5"/>`).join('')),
  gold: () => svg([[14, 46], [41, 62], [68, 34]].map(([x, h]) => `<rect x="${x}" y="${72 - h}" width="19" height="${h}" fill="${O}" stroke="${R}" stroke-width="2.5"/>`).join('')),
  requete: () => svg(`<circle cx="44" cy="34" r="22" fill="none" stroke="${P}" stroke-width="5"/><path d="M60 51l20 20" stroke="${P}" stroke-width="8" stroke-linecap="round"/><path d="M34 40V30M44 40V22M54 40v-7" stroke="${R}" stroke-width="5"/>`),
  fichiers: () => svg([0, 1, 2].map(i => `<path d="M${10 + i * 26} ${12 + i * 5}h20l8 9v40h-28z" fill="${['#fff', O, A][i]}" stroke="${P}" stroke-width="2.5"/>`).join('')),
  conteneur: () => svg(`<path d="M8 16h84v48H8z" fill="${A}" stroke="${P}" stroke-width="3"/><path d="M22 16v48M36 16v48M50 16v48M64 16v48M78 16v48" stroke="${P}" stroke-width="2.5"/>`),
  volume: () => svg(`<path d="M18 20v40c0 14 64 14 64 0V20" fill="${O}" stroke="${P}" stroke-width="3"/><ellipse cx="50" cy="20" rx="32" ry="10" fill="#fff" stroke="${P}" stroke-width="3"/><path d="M18 40c0 14 64 14 64 0" fill="none" stroke="${P}" stroke-width="2.5"/>`),
  console: () => svg(`<path d="M8 12h84v56H8z" fill="${P}"/><path d="M20 28l12 10-12 10M40 50h22" stroke="${O}" stroke-width="5" fill="none"/>`),
  fenetre: () => svg(`<path d="M8 12h84v56H8z" fill="#fff" stroke="${P}" stroke-width="3"/><path d="M8 26h84" stroke="${P}" stroke-width="3"/><path d="M20 56h9M35 56h9M50 56h9M65 56h9" stroke="${R}" stroke-width="5"/><path d="M36 48l3-9 3 9M37 45h4" stroke="${R}" stroke-width="2" fill="none"/>`),
  tableau: () => svg(`<path d="M12 12h76v56H12z" fill="${O}" stroke="${P}" stroke-width="3"/><path d="M12 27h76M12 41h76M12 55h76M38 12v56M63 12v56" stroke="${P}" stroke-width="2.5"/>`),
};

export function page(lang) {
  const D = Object.fromEntries(['profil', 'recit', 'projets-data', 'projets-jeu', 'parcours', 'competences', 'interface'].map(n => [n, lire(n)]));
  const tailles = JSON.parse(fs.readFileSync(path.join(ICI, 'images/tailles.json')));
  const T = o => { const v = typeof o === 'object' ? o[lang] : o; if (v === undefined || v === '') throw new Error('Texte manquant en ' + lang + ' : ' + JSON.stringify(o).slice(0, 90)); return lang === 'fr' ? v.replace(/ ([:;!?»€%])/g, '\u00a0$1').replace(/« /g, '«\u00a0') : v; };
  const i = k => ech(T(D.interface.textes[k] ?? (() => { throw new Error('Libellé absent : ' + k); })()));
  const x = o => riche(T(o));
  const base = lang === 'fr' ? './' : '../', autre = lang === 'fr' ? 'en' : 'fr';
  const p = D.profil, re = D.recit.etapes, pd = D['projets-data'];
  const version = f => crypto.createHash('sha1').update(fs.readFileSync(path.join(ICI, f))).digest('hex').slice(0, 8);
  const eur = n => lang === 'fr' ? n.toLocaleString('fr-FR', { minimumFractionDigits: 2 }) + ' €' : '€' + n.toLocaleString('en-GB', { minimumFractionDigits: 2 });
  const nb = n => n.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-GB'), pct = n => n.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-GB', { minimumFractionDigits: 1 }) + (lang === 'fr' ? '\u00a0%' : '%');
  const image = (f, alt, att = '') => { const t = tailles[f]; if (!t) throw new Error('Image absente : ' + f); return `<img src="${base}images/${f}-560.webp" srcset="${base}images/${f}-560.webp 560w, ${base}images/${f}-1120.webp 1120w" width="${t[0]}" height="${t[1]}" alt="${ech(T(alt))}" ${att}>`; };
  const phrase = k => `<p class="phrase">${x(re[k].phrase)}</p>`;
  const paras = k => re[k].texte.map(t => `<p>${x(t)}</p>`).join('');

  // Schémas en HTML : ils passent à la verticale sur mobile
  const noeud = (d, n, s) => `<li class="noeud">${(dessins[d] || (() => { throw new Error('Dessin inconnu : ' + d + '. Au choix : ' + Object.keys(dessins).join(', ')); }))()}<b>${n}</b><span>${s}</span></li>`;
  const passe = (o, s) => `<li class="passe"><em>${o}</em>${s}</li>`;
  const flux = q => `<figure class="flux" role="img" aria-label="${ech(T(q.alt))}"><ol>${q.schema.etapes.map(e => e.passe ? passe(x(e.passe), e.detail ? x(e.detail) : '') : noeud(e.dessin, x(e.nom), x(e.detail))).join('')}</ol><div class="socle">${q.schema.socle.map(o => `<span>${x(o)}</span>`).join('')}</div></figure>`;

  // Démonstration : les vraies lignes de ventes.db
  const demo = () => {
    const d = pd.demo, o = d.donnees, date = s => new Date(s + 'T12:00').toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'short' });
    const ligne = (c, k) => `<tr style="--k:${k}">${c.map(v => `<td${typeof v === 'number' || /€/.test(v) ? ' class="n"' : ''}>${v}</td>`).join('')}</tr>`;
    const table = (n, h, l, reste) => `<table><caption>${n}</caption><thead><tr>${h.map((v, c) => `<th scope="col"${typeof l[0][c] === 'number' || /€/.test(l[0][c]) ? ' class="n"' : ''}>${v}</th>`).join('')}</tr></thead><tbody>${l.map(ligne).join('')}${reste ? `<tr style="--k:${l.length}"><td colspan="${h.length}">${reste}</td></tr>` : ''}</tbody></table>`;
    const v = o.ventes.find(q => q.id_produit === 'REF004'), pr = o.catalogue.find(q => q.id_produit === v.id_produit), ma = o.magasins.find(q => q.id_magasin === v.id_magasin);
    const max = o.villes[0].ca;
    const vues = {
      csv: `<div class="tables">${table('ventes.csv', [i('t_date'), i('t_produit'), i('t_magasin'), i('t_quantite')], o.ventes.map(q => [date(q.date_vente), q.id_produit, q.id_magasin, q.quantite]), i('et_autres').replace('{n}', o.nombre - o.ventes.length))}${table('produits.csv', [i('t_produit'), i('t_prix')], o.catalogue.map(q => [q.id_produit, eur(q.prix)]))}${table('magasins.csv', [i('t_magasin'), i('t_ville')], o.magasins.map(q => [q.id_magasin, q.ville]))}</div>`,
      base: `<div class="lien-vente"><div><small>${i('t_date')}</small><b>${date(v.date_vente)}</b></div><div><small>${i('t_produit')}</small><b>${v.id_produit}</b></div><div><small>${i('t_magasin')}</small><b>${v.id_magasin}</b></div><div><small>${i('t_quantite')}</small><b>${v.quantite}</b></div><div class="trait rien"></div><div class="trait"></div><div class="trait"></div><div class="trait rien"></div><div class="trait rien"></div><div class="joint"><small>${ech(lang === 'fr' ? pr.nom : pr.nom.replace('Produit', 'Product'))}</small><b>${eur(pr.prix)}</b></div><div class="joint"><small>${i('t_ville')}</small><b>${ma.ville}</b></div><div class="trait rien"></div><p class="somme">${v.quantite} × ${eur(pr.prix)} = ${eur(Math.round(v.quantite * pr.prix * 100) / 100)}, ${ma.ville}</p></div>`,
      relance: `<div><div class="points" aria-hidden="true">${Array.from({ length: o.nombre }, (_, k) => `<i style="--k:${k}"></i>`).join('')}</div><p class="compte"><span><b>${o.nombre}</b>${i('lues')}</span><span><b>0</b>${i('ajoutees')}</span><span><b data-ignorees="${o.nombre}">${o.nombre}</b>${i('ignorees')}</span></p><button type="button" class="bt plein" data-relance>${i('relancer')}</button></div>`,
      resultat: `<div><ol class="graph">${o.villes.map((q, k) => `<li style="--h:${(q.ca / max * 100).toFixed(1)};--k:${k}">${q.nom}<span>${eur(q.ca)}</span></li>`).join('')}</ol><pre tabindex="0" aria-label="SQL">SELECT m.ville, SUM(v.quantite * p.prix) AS ca_ville\nFROM ventes v JOIN magasins m … JOIN produits p …\nGROUP BY m.ville ORDER BY ca_ville DESC;</pre></div>`,
    };
    return `<div class="demo"><header><h4>${x(d.titre)}</h4><p>${x(d.intro)}</p></header><div class="pas" role="tablist" aria-label="${ech(T(d.titre))}">${d.etapes.map((e, k) => `<button type="button" role="tab" id="pas-${e.id}" aria-controls="volet-${e.id}" aria-selected="${!k}"><b>${x(e.nom)}</b>${ech(e.outil)}</button>`).join('')}</div>${d.etapes.map(e => `<div class="volet" role="tabpanel" id="volet-${e.id}" aria-labelledby="pas-${e.id}"><div><h5>${x(e.titre)}</h5><p>${x(e.texte)}</p></div>${vues[e.id]}</div>`).join('')}</div>`;
  };

  // Réponse d'un projet : un chiffre, un tableau, la méthode et sa limite
  const reponse = r => `<div class="reponse"><div><h4>${x(r.titre)}</h4><p class="gros">${x(r.phrase)}</p><ul>${r.chiffres.map(c => `<li><b>${nb(c.v)}</b> ${x(c.n)}</li>`).join('')}</ul></div>
<table><caption>${x(r.tableau.nom)}</caption><thead><tr>${r.tableau.colonnes.map(c => `<th scope="col">${x(c)}</th>`).join('')}</tr></thead><tbody>${r.tableau.lignes.map(l => `<tr><th scope="row">${x(l.nom)}</th>${l.v.map(v => `<td${v === Math.max(...l.v) ? ' class="tete1"' : ''} style="--v:${v}"><span>${pct(v)}</span></td>`).join('')}</tr>`).join('')}</tbody></table>
<div class="methode"><p>${x(r.methode)}</p><p>${x(r.limite)} <a href="${r.lien}">${x(r.lien_nom)}</a></p></div></div>`;

  const projetData = q => `<article class="pd ${q.id}" id="${q.id}"><h3>${x(q.nom)} <small>${q.annee}</small></h3><p class="resume">${x(q.resume)}</p>
<p class="honnete">${x(q.honnete)}${q.honnete.lien ? ` <a href="${q.honnete.lien}">${x(q.honnete.lien_nom)}</a>` : ''}</p>
${q.resultats ? `<ul class="resultats">${q.resultats.map(r => `<li><b>${x(r.v)}</b>${x(r.n)}</li>`).join('')}</ul>` : ''}${pd.demo.projet === q.id ? demo() : ''}${q.reponse ? reponse(q.reponse) : ''}${flux(q)}
<dl class="recit">${q.recit.map(r => `<div><dt>${x(r.t)}</dt><dd>${x(r.x)}</dd></div>`).join('')}</dl>
${q.sorties ? `<details class="sorties" open><summary><h4>${x(q.sorties.titre)}</h4></summary><ul>${q.sorties.liste.map(l => `<li><b>${x(l.question)}</b><code>${ech(l.table)}</code><span>${l.colonnes.map(c => `<code>${ech(c)}</code>`).join(' ')}</span></li>`).join('')}</ul></details>` : ''}
${q.preuves ? `<details class="preuve" open><summary><h4>${x(q.preuves.titre)}</h4></summary><p>${x(q.preuves.aide)}</p><dl>${q.preuves.liste.map(l => `<div><dt><code>${ech(l.code)}</code></dt><dd>${x(l)}</dd></div>`).join('')}</dl><a href="${q.preuves.lien}">${x(q.preuves.lien_nom)}</a></details>` : ''}
<div class="fin-pd"><p><b>${i('outils')}</b>${lang === 'fr' ? ' ' : ''}: ${q.outils.map(ech).join(', ')}</p><a class="bt plein" href="${q.lien}">${i('code')}</a></div></article>`;

  // Projets de jeu : le texte d'origine garde son ordre exact
  const fiche = q => `<p class="intit" data-o>${ech(T(q.intitule))}</p><p data-o>${ech(T(q.fiche))}</p>`;
  // Espaces doublés d'origine : resserrés à l'affichage, les mots ne changent pas
  const serre = s => s.replace(/(?:[ \u00a0]\u200b*){2,}/g, ' ');
  const bloc = b => `<p${{ titre: ' class="t"', role: ' class="r"', texte: '' }[b.type]} data-o${lang === 'en' && b.original ? ` lang="${b.original}"` : ''}>${b.lien ? `<a href="${ech(b.lien)}">${ech(serre(T(b)))}</a>` : ech(serre(T(b)))}</p>${lang === 'en' && b.traduction_en ? `<p class="traduit">${i('traduction')}: ${ech(b.traduction_en)}</p>` : ''}`;
  const texte = (q, coupe) => { const b = q.blocs.map(bloc); return `<div class="texte">${coupe && b.length > coupe + 2 ? b.slice(0, coupe).join('') + `<details><summary>${i('lire_tout')}</summary><div class="suite">${b.slice(coupe).join('')}</div></details>` : b.join('')}</div>`; };
  const garde = q => q.garde ? `<aside class="garde"><b>${i('garde')}</b>${x(q.garde)}</aside>` : '';
  const voir = q => q.liens.length ? `<p class="voir">${q.liens.map(l => `<a class="bt vide" href="${ech(l.url)}">${i('jouer')} ${ech(l.nom)}</a>`).join(' ')}</p>` : '';
  const jeux = D['projets-jeu'].projets, grands = jeux.filter(j => j.grand), petits = jeux.filter(j => !j.grand);
  const coupes = { shadowaxe: 3, 'wacky-battles': 3, 'clean-history': 3 };
  const grandJeu = q => `<article class="duo gj" id="${q.id}" data-projet="${q.id}"><div class="ombre">${image(q.image.fichier, q.image.alt, 'loading="lazy" sizes="(max-width:899px) 88vw, 36vw"')}${q.image2 ? image(q.image2.fichier, q.image2.alt, 'loading="lazy" sizes="(max-width:899px) 88vw, 36vw"') : ''}</div><div class="clair jour"><h3>${x(q.nom)}</h3>${fiche(q)}${garde(q)}${texte(q, coupes[q.id] || 4)}${voir(q)}</div></article>`;
  const fenetre = q => `<dialog id="jeu-${q.id}" class="jour" data-projet="${q.id}" aria-labelledby="t-${q.id}"><div class="haut"><h3 id="t-${q.id}">${x(q.nom)}</h3><button type="button" data-ferme>${i('fermer')}</button></div><div class="corps">${image(q.image.fichier, q.image.alt, 'loading="lazy" sizes="(max-width:899px) 88vw, 56rem"')}${fiche(q)}${garde(q)}${texte(q)}${voir(q)}</div></dialog>`;

  // Compétences
  const K = D.competences;
  const lieu = l => { if (!K.lieux[l]) throw new Error('Lieu inconnu : ' + l); return K.ancres[l] ? `<a href="#${K.ancres[l]}">${x(K.lieux[l])}</a>` : x(K.lieux[l]); };
  // Dans les groupes data, ce qui se lit dans mon code public passe devant
  const publique = c => c.ou.some(l => l === 'youtube' || l === 'pme');
  const rang = c => !publique(c) ? 'ailleurs' : c.ou.includes('youtube') && c.ou.includes('pme') ? 'dans_code' : c.ou.includes('youtube') ? 'dans_youtube' : 'dans_pme';
  const rangs = g => g.ouvert ? ['dans_code', 'dans_youtube', 'dans_pme', 'ailleurs'].map(r => [r, g.liste.filter(c => rang(c) === r)]).filter(r => r[1].length) : [['', g.liste]];
  const groupe = g => `<details class="groupe" id="c-${g.id}"${g.ouvert ? ' open' : ''}><summary>${x(g.nom)}</summary><div class="dedans">${rangs(g).map(([t, l]) => `${t ? `<p class="rang">${i(t)}</p>` : ''}<div class="puces">${l.map(c => `<button type="button" aria-pressed="false">${x(c.nom)}</button><template>${c.explication ? x(c.explication) + ' ' : ''}${i('utilise')} ${c.ou.map(lieu).join(', ')}</template>`).join('')}</div>`).join('')}<p class="ou" aria-live="polite"></p></div></details>`;

  const chemin = l => l === 'fr' ? '/' : '/en/';
  const liensNav = `<a href="#data">${i('nav_data')}</a><a href="#competences">${i('nav_competences')}</a><a href="#jeux">${i('nav_jeux')}</a><a href="#parcours">${i('nav_parcours')}</a><a href="#contact">${i('nav_contact')}</a>`;
  const css = fs.readFileSync(path.join(ICI, 'src/style.css'), 'utf8').replace(/\/\*[^]*?\*\//g, '').replace(/@\//g, base).replace(/\s*\n\s*/g, '').trim();
  const jsonld = { '@context': 'https://schema.org', '@type': 'Person', name: `${p.nom.prenom} ${p.nom.famille}`, jobTitle: T(p.metier), url: ADRESSE + '/', email: 'mailto:' + p.contact.mail, sameAs: [p.contact.linkedin, p.contact.github] };
  const G = pd.graphique, maxG = Math.max(...G.liste.map(v => v.v));
  const h1 = p.nom.prenom.replace('é', '<span class="e">é</span>');

  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${i('titre_page')}</title>
<meta name="description" content="${i('description')}">
<link rel="canonical" href="${ADRESSE}${chemin(lang)}">
<link rel="alternate" hreflang="fr" href="${ADRESSE}/"><link rel="alternate" hreflang="en" href="${ADRESSE}/en/"><link rel="alternate" hreflang="x-default" href="${ADRESSE}/">
<meta property="og:type" content="website"><meta property="og:title" content="${i('titre_page')}"><meta property="og:description" content="${ech(brut(T(p.recherche)))}"><meta property="og:url" content="${ADRESSE}${chemin(lang)}"><meta property="og:image" content="${ADRESSE}/images/partage-${lang}.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:locale" content="${lang === 'fr' ? 'fr_FR' : 'en_GB'}"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0B0B0B">
<link rel="icon" href="${base}images/icone.svg" type="image/svg+xml">
<link rel="preload" href="${base}polices/alegreya-800.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="${base}polices/atkinson-400.woff2" as="font" type="font/woff2" crossorigin>
<style>${css}</style>
<script type="application/ld+json">${JSON.stringify(jsonld)}</script>
<script type="module" src="${base}src/page.js?v=${version('src/page.js')}${version('src/flamme.js')}"></script>
</head>
<body>
<a class="saut" href="#data">${i('aller_contenu')}</a>
<header class="barre"><a class="qui" href="#ouverture"><b>${ech(p.nom.prenom)} ${ech(p.nom.famille)}</b><span>${x(p.recherche_courte)}</span></a>
<nav class="liens" aria-label="${i('nav')}">${liensNav}</nav>
<button type="button" class="pause" aria-pressed="false" aria-label="${i('pause')}" title="${i('pause')}" data-couper="${i('pause')}" data-reprendre="${i('reprendre')}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 1h4v14H2zM10 1h4v14h-4z"/></svg></button>
<a class="langue" href="${lang === 'fr' ? './en/' : '../'}" hreflang="${autre}" lang="${autre}" title="${i('langue_aide')}" aria-label="${autre.toUpperCase()}, ${i('langue')}">${autre.toUpperCase()}</a>
<a class="cvb" href="${base}${p.cv.fichier}" download>${i('cv_court')}</a>
<details class="menu"><summary>${i('menu')}</summary><nav class="liens" aria-label="${i('nav')}">${liensNav}<button type="button" class="pause" aria-pressed="false" aria-label="${i('pause')}" data-couper="${i('pause')}" data-reprendre="${i('reprendre')}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 1h4v14H2zM10 1h4v14h-4z"/></svg><span>${i('pause')}</span></button></nav></details></header>
<main><canvas id="flamme" aria-hidden="true"></canvas>
<section class="ouverture" id="ouverture"><div class="incipit">${phrase('etincelle')}<p>${x(D.recit.note)}</p></div>
<h1><span class="pre">${h1}</span> <span class="fam">${ech(p.nom.famille)}</span></h1>
<div class="role"><p class="metier">${x(p.metier)}</p><p class="second">${x(p.second)}</p><p class="recherche">${x(p.recherche)}</p><p class="aussi">${x(p.situation)}.</p>
<p class="actions"><a class="bt plein" href="#data">${i('voir_data')}</a><a class="bt vide" href="${base}${p.cv.fichier}" download>${i('cv').replace(/^(\S+ )/, '<span class="long">$1</span>')}</a></p></div>
<nav class="preuves" aria-label="${i('preuves')}">${pd.projets.slice(0, 2).map(q => `<a href="#${q.id}"><b>${x(q.nom)}</b><span>${q.outils.slice(0, 4).map(ech).join(', ')}</span></a>`).join('')}</nav></section>

<section class="scene s-jeu" id="jeu"><div class="colle"><div class="dit">${phrase('jeu')}<h2>${x(re.jeu.titre)}</h2>${paras('jeu')}</div></div></section>
<section class="scene s-doute" id="doute"><div class="colle"><div class="dit">${phrase('doute')}<h2>${x(re.doute.titre)}</h2>${paras('doute')}</div></div></section>
<section class="scene s-phenix" id="phenix"><div class="colle"><div class="dit">${phrase('phenix')}<h2>${x(re.phenix.titre)}</h2>${paras('phenix')}<div class="ponts"><h3>${x(re.phenix.ponts.titre)}</h3><ul>${re.phenix.ponts.liste.map(o => `<li><span>${x(o.avant)}</span><b>${x(o.apres)}</b></li>`).join('')}</ul></div></div></div></section>
<section class="scene s-offrande jour" id="offrande"><div class="fond" aria-hidden="true"></div><div class="colle"><div class="dit">${phrase('offrande')}<div>${paras('offrande')}</div></div>
<div class="scenedata"><p class="couche">${i('bronze')}<small>${i('bronze_t')}</small></p><p class="couche">${i('silver')}<small>${i('silver_t')}</small></p><p class="porte">${i('porte')}<small>${i('porte_t')}</small></p><p class="couche legende">${i('gold')}<small>${x(G.titre)}<span>, ${x(G.sous)}</span></small></p>
<ol class="barres" style="--nb:${G.liste.length}">${G.liste.map((v, k) => `<li style="--h:${(v.v / maxG).toFixed(4)};--k:${k}"><span class="nom">${x(v.nom)}</span><span class="piste" data-v="${v.v}" data-h="${(v.v / maxG).toFixed(4)}"><i class="fut"></i><b>${pct(v.v)}</b></span></li>`).join('')}</ol></div></div></section>

<section class="projets bloc jour" id="data"><div class="fond" aria-hidden="true"></div><h2>${x(re.offrande.titre)}</h2><p class="chapo">${x(re.offrande.intro)}</p>${pd.projets.map(projetData).join('\n')}
${pd.autres.map(q => `<article class="autre" id="${q.id}"><div><p class="rang">${i('autres_code')}</p><h3>${x(q.nom)}</h3><p>${x(q.texte)}</p></div>${flux(q)}</article>`).join('')}</section>

<section class="competences bloc jour" id="competences"><div class="fond" aria-hidden="true"></div><h2>${i('competences')}</h2><p>${i('competences_aide')}</p><div class="groupes">${K.groupes.map(groupe).join('')}</div></section>

<section class="moitie" id="jeux"><div class="fond" aria-hidden="true"></div><div class="duo tete"><div class="ombre">${phrase('union')}</div><div class="clair jour"><h2>${x(re.union.titre)}</h2>${paras('union')}</div></div>${grands.map(grandJeu).join('\n')}</section>
<section class="autres bloc" id="autres"><h2>${i('autres_jeux')}</h2><p>${i('autres_jeux_aide')}</p><ul class="mur">${petits.map(q => `<li><button type="button" data-ouvre="jeu-${q.id}" aria-haspopup="dialog">${image(q.image.fichier, q.image.alt, 'loading="lazy" sizes="(max-width:899px) 44vw, 24rem"')}<b>${x(q.nom)}</b><span>${q.annee}</span></button></li>`).join('')}</ul></section>

<section class="parcours bloc" id="parcours"><h2>${i('parcours')}</h2><ol class="temps">${D.parcours.postes.map(q => `<li><p class="quand">${x(q.quand)}</p><div><h3>${x(q.quoi)}</h3><p class="ouv">${q.ou ? (q.lien ? `<a href="#${q.lien}">${ech(q.ou)}</a>` : ech(q.ou)) + ', ' : ''}${q.ou ? x(q.nature).replace(/^./, c => c.toLowerCase()) : x(q.nature)}</p>${q.detail ? `<p class="detail">${x(q.detail)}</p>` : ''}</div></li>`).join('')}</ol>
<div class="plus"><div><p class="chiffres">${x(D.parcours.courtes)}</p></div><div><h3>${x(D.parcours.certifications.titre)}</h3><ul>${D.parcours.certifications.liste.map(c => `<li>${x(c)}</li>`).join('')}</ul></div></div></section>

<section class="contact bloc" id="contact">${phrase('eclat')}<h2>${x(re.eclat.titre)}</h2>
<div class="deux"><div>${paras('eclat')}<p class="recherche">${x(p.recherche)}</p><p class="aussi">${x(p.domaines)}. ${x(p.lieu)}. ${x(p.aussi)}.</p><p class="dispo">${x(p.disponibilite)}</p>
<div class="moyens"><a href="mailto:${p.contact.mail}"><span>${i('mail')}</span><b>${p.contact.mail}</b></a><a href="tel:${p.contact.telephone_lien}"><span>${i('telephone')}</span><b>${x(p.contact.telephone)}</b></a><a href="${p.contact.linkedin}"><span>LinkedIn</span><b>in/mstephane</b></a><a href="${p.contact.github}"><span>GitHub</span><b>Stephane1902</b></a><a href="${base}${p.cv.fichier}" download><span>${i('cv_court')}</span><b>${i('cv')} <small>${i('cv_note')}</small></b></a></div></div>
<div class="portrait">${image(p.photo.fichier, p.photo.alt, 'loading="lazy" sizes="24rem"').replaceAll('-560', '-360').replaceAll('-1120', '-720').replace('560w', '360w').replace('1120w', '720w')}</div></div>
<div class="vie"><div><h3>${i('langues')}</h3><ul>${p.langues.liste.map(([a, b]) => `<li>${x(a)}, ${typeof b === 'string' ? b : x(b)}</li>`).join('')}</ul></div><div><h3>${i('loisirs')}</h3><ul>${p.loisirs.liste.map(l => `<li>${x(l)}</li>`).join('')}</ul></div></div></section>
</main>
<footer><p>${i('credits')}</p><a href="#ouverture">${i('haut')}</a></footer>
${petits.map(fenetre).join('\n')}
</body>
</html>
`;
}

// Page 404, dans les deux langues
function perdue() {
  const t = lire('interface').textes, b = l => `<div lang="${l}"><h1>${ech(t.introuvable[l])}</h1><p>${ech(t.introuvable_t[l])}</p><p><a href="/${l === 'en' ? 'en/' : ''}">${ech(t.accueil[l])}</a></p></div>`;
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${ech(t.introuvable.fr)}</title><meta name="robots" content="noindex"><link rel="icon" href="/images/icone.svg"><style>@font-face{font-family:Alegreya;font-weight:800;src:url(/polices/alegreya-800.woff2)}body{margin:0;min-height:100vh;display:grid;align-content:center;gap:3rem;padding:2rem 8vw;background:#0B0B0B;color:#F8EEE6;font:1.125rem/1.6 system-ui,sans-serif}h1{font:800 clamp(2.4rem,7vw,5rem)/1 Alegreya,Georgia,serif;margin:0}a{color:#F8D185}</style></head><body>${b('fr')}${b('en')}</body></html>\n`;
}

export function fabriquer() {
  return {
    'index.html': page('fr'), 'en/index.html': page('en'), '404.html': perdue(),
    'robots.txt': `User-agent: *\nAllow: /\nSitemap: ${ADRESSE}/sitemap.xml\n`,
    'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['/', '/en/'].map(u => `<url><loc>${ADRESSE}${u}</loc></url>`).join('')}</urlset>\n`,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  for (const [f, c] of Object.entries(fabriquer())) { fs.mkdirSync(path.dirname(path.join(ICI, f)), { recursive: true }); fs.writeFileSync(path.join(ICI, f), c); console.log(f, (c.length / 1024).toFixed(1) + ' Ko'); }
}
