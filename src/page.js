// Comportements de la page : récit de la flamme, démonstration, fenêtres
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const racine = document.documentElement;
const calme = matchMedia('(prefers-reduced-motion:reduce)');
const doux = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };

// Phrases : chaque lettre sort du flou, le vrai texte reste pour les lecteurs d'écran
if (!calme.matches) {
  racine.classList.add('anime');
  for (const p of $$('.phrase')) {
    const texte = p.textContent; let n = 0;
    p.innerHTML = '<span class="sr"></span><span aria-hidden="true"></span>';
    p.firstChild.textContent = texte;
    for (const mot of texte.split(' ')) {
      const m = document.createElement('span'); m.className = 'mot';
      for (const l of mot) { const i = document.createElement('i'); i.textContent = l; i.style.setProperty('--n', n++); m.append(i); }
      p.lastChild.append(m, ' ');
    }
    p.style.setProperty('--pas', Math.min(22, 850 / n) + 'ms');
  }
}
const vues = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('vue', e.isIntersecting)), { rootMargin: '-8% 0px' });
$$('.phrase,.flux').forEach(e => vues.observe(e));

// Lien du menu en cours
const liens = $$('.liens a[href^="#"]');
const sections = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) liens.forEach(a => a.getAttribute('href') === '#' + e.target.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }), { rootMargin: '-45% 0px -50%' });
[...new Set(liens.map(a => a.hash))].forEach(h => { const s = $(h); if (s) sections.observe(s); });
const menu = $('.menu');
menu?.addEventListener('click', e => { if (e.target.closest('a')) menu.open = false; });
addEventListener('keydown', e => { if (e.key === 'Escape' && menu?.open) { menu.open = false; $('summary', menu).focus(); } });

// Fenêtres des autres projets
document.addEventListener('click', e => {
  const o = e.target.closest('[data-ouvre]'); if (o) { $('#' + o.dataset.ouvre).showModal(); return; }
  const d = e.target.closest('dialog'); if (d && (e.target === d || e.target.closest('[data-ferme]'))) d.close();
});

// Compétences : montre où chacune a servi
$$('.dedans').forEach(z => z.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const ou = $('.ou', z), actif = b.getAttribute('aria-pressed') === 'true';
  $$('button', z).forEach(x => x.setAttribute('aria-pressed', 'false'));
  ou.textContent = '';
  if (!actif) { b.setAttribute('aria-pressed', 'true'); ou.append(b.nextElementSibling.content.cloneNode(true)); }
}));

// Sur mobile, les preuves détaillées attendent un geste
if (innerWidth < 900) $$('.preuve,.sorties').forEach(d => d.open = false);

// Démonstration : onglets au clic et au clavier
const onglets = $$('.pas button');
function montrer(k, focus) {
  onglets.forEach((b, i) => { b.setAttribute('aria-selected', i === k); b.tabIndex = i === k ? 0 : -1; $('#' + b.getAttribute('aria-controls')).hidden = i !== k; });
  if (focus) onglets[k].focus();
}
onglets.forEach((b, i) => {
  b.addEventListener('click', () => montrer(i));
  b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); montrer((i + d + onglets.length) % onglets.length, true); } });
});
if (onglets.length) montrer(0);
$('[data-relance]')?.addEventListener('click', () => {
  const p = $('.points'); p.classList.remove('passe2'); void p.offsetWidth; p.classList.add('passe2');
  let n = 0; const c = $('[data-ignorees]'), fin = +c.dataset.ignorees;
  if (calme.matches || racine.classList.contains('fige')) return;
  const pas = setInterval(() => { c.textContent = ++n; if (n >= fin) clearInterval(pas); }, 26);
});

// Position des éléments de la page : tout ce que la flamme a besoin de savoir
function mesurer() {
  const s0 = scrollY, pos = e => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top + s0, l: r.width, h: r.height, bas: r.bottom + s0 }; }, M = {};
  for (const n of ['jeu', 'doute', 'phenix', 'offrande', 'data', 'jeux', 'autres', 'parcours', 'contact']) M[n] = pos($('#' + n));
  const e = $('h1 .e'); M.accent = pos(e); M.fs = parseFloat(getComputedStyle(e).fontSize);
  for (const [n, s] of Object.entries({ temps: '.temps', photo: '.portrait', phrase1: '.ouverture .phrase', phrase7: '.contact .phrase', plus: '.parcours .plus', dit: '#phenix .dit', zone: '.scenedata', legende: '.legende', colle: '#offrande .colle' })) M[n] = pos($(s));
  M.barres = $$('.piste').map(b => { const r = pos(b), k = +b.dataset.h; return innerWidth < 900 ? { ...r, y: r.y + 3, h: r.h - 6, l: (r.l - 78) * k, v: k } : { x: r.x + r.l * .12, l: r.l * .76, h: (r.h - 34) * k, y: r.bas - 2 - (r.h - 34) * k, v: k }; });
  M.foyers = $$('.pd,.autre').map(e => pos($('h3', e) || e).y + 24);
  M.vh = $('#jeu .colle').offsetHeight; M.haut = racine.scrollHeight;
  return M;
}

// Le texte s'efface avant la lumière, puis laisse passer les plumes
const dits = [['#phenix .dit', .58, .74, 1], ['#jeu .dit', -.20, 0, 0, 1], ['#doute .dit', -.22, -.06, 0, 1], ['#phenix .dit', -.20, -.03, 0, 1], ['#offrande .dit', -.24, -.04, 0], ['#offrande .scenedata', -.13, .02, 0], ['#offrande .scenedata', .60, .645, 1]];
function effacer() {
  const m = innerWidth < 900;
  for (const [s, a, b, sens, mob] of dits) { if (mob && !m) continue; const e = $(s), p = e.closest('.scene'), u = doux(((scrollY - p.offsetTop) / innerHeight - a) / (b - a)); if (dits.some(d => d[0] === s && d[3] !== sens && (!d[4] || m)) && sens === (scrollY < p.offsetTop + innerHeight * .4 ? 1 : 0)) continue; e.style.opacity = sens ? 1 - u : u; }
  // Les barres montent quand les données arrivent
  const o = $('#offrande'); $('.barres').style.setProperty('--p', doux(((scrollY - o.offsetTop) / innerHeight + .12) / .34).toFixed(3));
}

// Allume la flamme après l'affichage du texte, dans un fil séparé quand le navigateur le permet
let feu = null;
async function allumer() {
  await document.fonts.ready;
  const toile = $('#flamme'), src = new URL('./flamme.js' + new URL(import.meta.url).search, import.meta.url);
  const etat = () => ({ W: innerWidth, H: toile.clientHeight || innerHeight, dpr: devicePixelRatio || 1, scroll: scrollY, mesures: mesurer() });
  const allumee = () => { toile.classList.add('allumee'); racine.classList.add('feu'); effacer(); addEventListener('scroll', effacer, { passive: true }); };
  const depart = { ...etat(), particules: innerWidth < 900 ? 430 : 860, fixe: calme.matches };
  if (toile.transferControlToOffscreen && 'Worker' in window) {
    const w = new Worker(src, { type: 'module' }), hors = toile.transferControlToOffscreen();
    w.onmessage = e => e.data === 'allumee' && allumee();
    w.postMessage(['naitre', { ...depart, toile: hors }], [hors]);
    feu = {}; for (const n of ['tailler', 'defiler', 'toucher', 'figer', 'voir']) feu[n] = (...x) => w.postMessage([n, ...x]);
  } else feu = await (await import(src)).creerFlamme({ ...depart, toile, allumee });
  if (!feu) return;
  let h = racine.scrollHeight;
  const tailler = () => { h = racine.scrollHeight; feu.tailler(etat()); };
  new ResizeObserver(() => { if (racine.scrollHeight !== h) tailler(); }).observe(document.body);
  addEventListener('resize', tailler);
  addEventListener('scroll', () => feu.defiler(scrollY), { passive: true });
  addEventListener('pointermove', e => feu.toucher(e.clientX, e.clientY), { passive: true });
  document.addEventListener('visibilitychange', () => feu.voir(!document.hidden));
  calme.addEventListener('change', () => feu.figer(calme.matches));
}
const plusTard = f => 'requestIdleCallback' in window ? requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 200);
document.readyState === 'complete' ? plusTard(allumer) : addEventListener('load', () => plusTard(allumer));

// Bouton pour couper le mouvement
$$('.pause').forEach(b => b.addEventListener('click', () => {
  const fige = racine.classList.toggle('fige');
  $$('.pause').forEach(x => { x.setAttribute('aria-pressed', fige); x.setAttribute('aria-label', fige ? x.dataset.reprendre : x.dataset.couper); x.title = x.getAttribute('aria-label'); const n = $('span', x); if (n) n.textContent = x.title; $('path', x).setAttribute('d', fige ? 'M3 1l12 7-12 7z' : 'M2 1h4v14H2zM10 1h4v14h-4z'); });
  feu?.figer(fige);
}));
// Garde la position dans la page quand on change de langue
$$('.langue').forEach(a => a.addEventListener('click', () => { const s = liens.find(l => l.getAttribute('aria-current')); if (s) a.hash = s.hash; }));
