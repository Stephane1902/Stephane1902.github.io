// Tout ce qui bouge : passage d'une page à l'autre, scène 3D, médias, agrandissement. Sans ce fichier, le site reste complet.
const d = document, racine = d.documentElement, $ = (s, o = d) => o.querySelector(s), $$ = (s, o = d) => [...o.querySelectorAll(s)];
const reduit = matchMedia('(prefers-reduced-motion:reduce)'), survol = matchMedia('(hover:hover) and (pointer:fine)'), econome = navigator.connection?.saveData, script = $('script[data-scene]');
const calme = f => (window.requestIdleCallback || (g => setTimeout(g, 200)))(f, { timeout: 1500 });

// Scène 3D : elle vit dans un Worker et suit le cadre que la page lui donne
const scene = { toile: null, w: null, pause: false, vue: true, repos: false,
  async lance() {
    if (this.w || !$('.toile') || !window.Worker || !HTMLCanvasElement.prototype.transferControlToOffscreen) return;
    const c = this.toile = d.createElement('canvas'); $('.toile').append(c);
    try { this.w = new Worker(script.dataset.scene, { type: 'module' }); const o = c.transferControlToOffscreen(); this.w.onmessage = ({ data: m }) => { if (m.pret) { this.reveil(); this.cale(); c.classList.add('pret'); $$('[data-pause]').forEach(b => b.hidden = reduit.matches); } else this.w = null; }; this.w.postMessage({ toile: o, etat: d.body.dataset.onglet, reduit: reduit.matches }, [o]); } catch { c.remove(); this.w = null; }
  },
  cale() {
    const t = $('.toile'), k = $('.cadre'); if (!this.w || !t || !k) return; const a = t.getBoundingClientRect(), b = k.getBoundingClientRect(); if (!a.height) return;
    this.w.postMessage({ taille: [a.width, a.height, Math.min(devicePixelRatio || 1, a.width < 761 ? 1.6 : 2)], cadre: [(b.left + b.width / 2 - a.left) / a.width, (b.top + b.height / 2 - a.top) / a.height, Math.min(b.width / a.height * .78, b.height / a.height) / 2 * 1.2], etat: d.body.dataset.onglet, actif: this.actif });
  },
  get actif() { return this.vue && !this.pause && !this.repos && !d.hidden; },
  // Sur téléphone, la scène se forme puis s'arrête
  reveil() { this.repos = false; clearTimeout(this.sommeil); if (innerWidth < 761) this.sommeil = setTimeout(() => { this.repos = true; this.etat(); }, 6000); },
  etat() { this.w?.postMessage({ actif: this.actif }); const v = $('[data-banderole]'); if (v?.src) this.vue && !this.pause && !d.hidden && !reduit.matches ? v.play().catch(() => {}) : v.pause(); },
};
addEventListener('pointermove', e => { const t = scene.w && scene.vue && $('.toile'); if (!t || !survol.matches) return; const r = t.getBoundingClientRect(); scene.w.postMessage({ souris: e.clientY > r.bottom ? [9, 9] : [(e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2] }); }, { passive: true });
d.addEventListener('visibilitychange', () => scene.etat());

// Banderole de l'onglet Game : une image d'abord, la vidéo muette quand la page est prête
const banderole = () => { const v = $('[data-banderole]'); if (!v || v.src || reduit.matches || econome) return; v.addEventListener('playing', () => v.classList.add('joue'), { once: true }); v.muted = true; v.src = innerWidth < 761 ? v.dataset.banderole.replace('.mp4', '-petit.mp4') : v.dataset.banderole; scene.etat(); };

// Observateurs : apparitions et boucles muettes
const apparait = new IntersectionObserver(L => L.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vu'); apparait.unobserve(e.target); } }), { rootMargin: '0px 0px -7% 0px' });
const joue = new IntersectionObserver(L => L.forEach(({ target: v, isIntersecting: o }) => { if (o && !v.dataset.arret && !reduit.matches) v.play().catch(() => {}); else v.pause(); }), { threshold: .25 });
const ecran = new IntersectionObserver(([e]) => { scene.vue = e.isIntersecting; scene.etat(); });
const bouton = (b, stop) => { if (b.classList.contains('stop') === stop) return; b.classList.toggle('stop', stop); const a = b.getAttribute('aria-label'); b.setAttribute('aria-label', b.dataset.autre); b.dataset.autre = a; };

function monte() {
  $$('[data-vu]').forEach(e => apparait.observe(e)); $$('[data-boucle]').forEach(v => { v.muted = true; joue.observe(v); if (reduit.matches) { v.dataset.arret = 1; bouton(v.nextElementSibling, true); } });
  const o = $('.ouverture'); if (o) { ecran.disconnect(); ecran.observe(o); if (scene.toile) { if (scene.toile.parentNode !== $('.toile')) $('.toile').append(scene.toile); scene.reveil(); scene.cale(); const b = $('[data-pause]'); b.hidden = reduit.matches; bouton(b, scene.pause); } else if (d.readyState === 'complete') calme(() => scene.lance()); if (d.readyState === 'complete') calme(banderole); } else { scene.vue = false; scene.etat(); }
}

// Passage d'une page à l'autre, sans rechargement
const visites = new Map(), prendre = u => { u = u.split('#')[0]; if (!visites.has(u)) visites.set(u, fetch(u).then(r => { if (!r.ok) throw 0; return r.text(); }).catch(e => { visites.delete(u); throw e; })); return visites.get(u); };
const interne = a => a && a.origin === location.origin && !a.hasAttribute('download') && !a.target && /\/$/.test(a.pathname) ? a : null;
let tour = 0, chemin = location.pathname;
async function aller(u, { retour, depuis } = {}) {
  const n = ++tour; let page; try { page = new DOMParser().parseFromString(await prendre(u), 'text/html'); } catch { location.href = u; return; } if (n !== tour) return;
  const neuf = $('main', page), ancien = $('main'), ici = d.body.dataset.onglet, la = page.body.dataset.onglet, bord = $('[data-banniere]', neuf), avant = $('.projet')?.dataset.projet, hache = new URL(u, location).hash;
  if (!retour) { history.replaceState({ y: scrollY }, ''); history.pushState({ y: 0 }, '', u); }
  // L'image de la carte porte le même nom que le bandeau : le navigateur l'agrandit
  const vue = bord && depuis?.querySelector('.vue'); if (vue) { $$('[data-banniere]').forEach(b => b.style.viewTransitionName = 'none'); vue.style.viewTransitionName = 'banniere'; }
  const img = bord && $('img', bord); if (img) { const i = new Image(); i.sizes = img.sizes; i.srcset = img.srcset; i.src = img.src; await Promise.race([i.decode().catch(() => {}), new Promise(r => setTimeout(r, 200))]); }
  let carte; const change = () => {
    neuf.querySelectorAll('script').forEach(s => s.remove()); range(); ancien.replaceWith(d.adoptNode(neuf)); $$('video', ancien).forEach(libere); chemin = new URL(u, location).pathname; d.title = page.title; racine.lang = page.documentElement.lang; d.body.dataset.onglet = la; d.body.className = page.body.className;
    const A = $$('.barre a'), B = $$('.barre a', page); A.forEach((a, k) => { for (const t of ['href', 'aria-current', 'hreflang', 'lang', 'aria-label']) B[k].hasAttribute(t) ? a.setAttribute(t, B[k].getAttribute(t)) : a.removeAttribute(t); if (a.className === 'langue') a.textContent = B[k].textContent; else a.firstElementChild.textContent = B[k].textContent; });
    $('.loupe').replaceWith(d.adoptNode($('.loupe', page))); $('.saut').textContent = $('.saut', page).textContent; const c = $('link[rel=canonical]'), c2 = $('link[rel=canonical]', page); if (c && c2) c.href = c2.href;
    const cible = hache && d.getElementById(decodeURIComponent(hache.slice(1))); if (retour) scrollTo({ top: history.state?.y || 0, behavior: 'instant' }); else if (cible) cible.scrollIntoView({ behavior: 'instant' }); else scrollTo({ top: 0, behavior: 'instant' });
    if (avant && !bord) { carte = $$(`.carte[data-projet="${avant}"] .vue`).find(v => { const r = v.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }); if (carte) carte.style.viewTransitionName = 'banniere'; }
    monte(); $$('[data-vu]').forEach(e => { if (e.getBoundingClientRect().top < innerHeight) e.classList.add('vu'); }); neuf.focus({ preventScroll: true });
  };
  if (!d.startViewTransition || reduit.matches || d.hidden) { change(); if (carte) carte.style.viewTransitionName = ''; return; }
  const onglet = $(`.o-${la}`).getBoundingClientRect(); racine.style.setProperty('--vg', onglet.left + 'px'); racine.style.setProperty('--vd', racine.clientWidth - onglet.right + 'px'); racine.classList.add('passe'); racine.classList.toggle('change', ici !== la);
  const t = d.startViewTransition(change); t.ready.catch(() => {}); try { await t.finished; } catch {} if (carte) carte.style.viewTransitionName = ''; if (n === tour) racine.classList.remove('passe', 'change');
}
history.scrollRestoration = 'manual'; addEventListener('popstate', () => { if (location.pathname !== chemin) aller(location.href, { retour: true }); else if (history.state) scrollTo({ top: history.state.y, behavior: 'instant' }); });
let attente; addEventListener('scroll', () => { clearTimeout(attente); attente = setTimeout(() => history.replaceState({ y: scrollY }, ''), 160); }, { passive: true });
for (const e of ['pointerover', 'focusin', 'touchstart']) d.addEventListener(e, v => { const a = interne(v.target.closest?.('a[href]')); if (a && a.pathname !== location.pathname) prendre(a.href).catch(() => {}); }, { passive: true });

// Un seul lecteur ouvert : le précédent redevient son image et libère sa connexion
let lecteur; const libere = v => { v.pause(); v.removeAttribute('src'); v.load(); };
const range = () => { if (!lecteur) return; const { v, a } = lecteur; lecteur = null; a.dataset.reprise = v.ended ? 0 : v.currentTime; v.replaceWith(a); libere(v); };

// Un seul écouteur pour tous les clics
d.addEventListener('click', e => {
  const a = e.target.closest('a[href],button'); if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; const D = a.dataset;
  if ('video' in D) { e.preventDefault(); range(); const v = d.createElement('video'); Object.assign(v, { controls: true, playsInline: true, autoplay: true, src: D.av1 && v.canPlayType('video/mp4; codecs="av01.0.08M.08"') === 'probably' ? D.av1 : a.href, poster: $('img', a).currentSrc }); v.setAttribute('aria-label', a.getAttribute('aria-label').split(':').slice(1).join(':').trim()); if (+D.reprise) v.currentTime = +D.reprise; a.replaceWith(v); lecteur = { v, a }; v.focus({ preventScroll: true }); return; }
  if ('doc' in D) { e.preventDefault(); const f = d.createElement('iframe'); Object.assign(f, { src: a.href, title: a.closest('figure').querySelector('figcaption').textContent, allowFullscreen: true }); f.style.backgroundImage = `url(${$('img', a).currentSrc})`; if ('tableur' in D) f.className = 'tab'; a.replaceWith(f); f.focus(); return; }
  if ('zoom' in D) { e.preventDefault(); loupe.ouvre(a); return; }
  if ('pause' in D) { scene.pause = !scene.pause; bouton(a, scene.pause); scene.etat(); return; }
  if ('pauseVideo' in D) { const v = a.previousElementSibling; if (v.paused) { delete v.dataset.arret; v.play(); } else { v.dataset.arret = 1; v.pause(); } bouton(a, !!v.dataset.arret); return; }
  if (a.closest('.loupe')) { D.sens ? loupe.montre(loupe.k + +D.sens) : loupe.ferme(); return; }
  const l = interne(a); if (l && l.pathname !== location.pathname) { e.preventDefault(); aller(l.href, { depuis: a }); }
});

// Agrandissement : flèches, Échap, glissement du doigt
const loupe = { L: [], k: 0, ouvre(a) { this.L = $$('[data-zoom]'); this.de = a; $('.loupe').showModal(); this.montre(this.L.indexOf(a)); }, ferme() { $('.loupe').close(); }, montre(k) { const n = this.L.length; this.k = (k + n) % n; const a = this.L[this.k], i = $('img', a), b = $('.loupe'), g = $('img', b); g.src = i.currentSrc || i.src; g.src = a.href; g.alt = i.alt; $('p', b).textContent = i.alt; $('.compte', b).textContent = `${this.k + 1} / ${n}`; this.de = a; $$('[data-sens]', b).forEach(q => q.hidden = n < 2); } };
d.addEventListener('keydown', e => { if ($('.loupe').open && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); loupe.montre(loupe.k + (e.key === 'ArrowLeft' ? -1 : 1)); } });
d.addEventListener('close', e => { if (e.target.classList?.contains('loupe')) { loupe.de?.focus({ preventScroll: true }); loupe.de?.scrollIntoView({ block: 'nearest', behavior: 'instant' }); } }, true);
let doigt; d.addEventListener('touchstart', e => { doigt = e.target.closest?.('.loupe') ? e.touches[0].clientX : null; }, { passive: true }); d.addEventListener('touchend', e => { if (doigt == null) return; const x = e.changedTouches[0].clientX - doigt; if (Math.abs(x) > 50) loupe.montre(loupe.k - Math.sign(x)); doigt = null; }, { passive: true });

// Cartes : léger relief sous la souris, extrait vidéo muet
let carte; const lache = () => { if (!carte) return; carte.style.removeProperty('--rx'); carte.style.removeProperty('--ry'); $$('.vue video', carte).forEach(v => v.remove()); carte = null; };
d.addEventListener('pointerover', e => {
  if (!survol.matches || reduit.matches) return; const c = e.target.closest?.('.carte'); if (c === carte) return; lache(); if (!c) return; carte = c; if (!c.dataset.extrait || econome) return;
  setTimeout(() => { if (carte !== c || $('.vue video', c)) return; const v = d.createElement('video'); Object.assign(v, { muted: true, loop: true, playsInline: true, src: c.dataset.extrait, tabIndex: -1 }); v.setAttribute('aria-hidden', 'true'); v.addEventListener('playing', () => v.classList.add('joue'), { once: true }); $('.vue', c).append(v); v.play().catch(() => {}); }, 120);
});
d.addEventListener('pointermove', e => { if (!carte || reduit.matches) return; const r = carte.getBoundingClientRect(), f = r.width > 700 ? 2.4 : 5; carte.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * f + 'deg'); carte.style.setProperty('--rx', (.5 - (e.clientY - r.top) / r.height) * f + 'deg'); }, { passive: true });
racine.addEventListener('pointerleave', lache);

monte(); let cale; new ResizeObserver(() => { cancelAnimationFrame(cale); cale = requestAnimationFrame(() => scene.cale()); }).observe(racine);
const pret = () => calme(() => { scene.lance(); banderole(); $$('.onglet:not([aria-current])').forEach(a => prendre(a.href).catch(() => {})); });
d.readyState === 'complete' ? pret() : addEventListener('load', pret);
