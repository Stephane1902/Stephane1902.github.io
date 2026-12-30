// Ce qui bouge ou s'ouvre. Sans ce fichier, toutes les pages se lisent et se parcourent quand même.
const $ = (s, o = document) => o.querySelector(s), $$ = (s, o = document) => [...o.querySelectorAll(s)];
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches, souris = matchMedia('(hover: hover) and (pointer: fine)').matches, econome = navigator.connection?.saveData;
const muette = (v, u) => { v.muted = true; v.src = u; return v.play().catch(() => {}); };

// En-tête : le fond vient après le défilement. Bouton rond : visible après un écran
const entete = $('.entete'), remonter = $('.remonter');
const defile = () => { if ('nu' in entete.dataset) entete.classList.toggle('nu', scrollY < 24); remonter.classList.toggle('vu', scrollY > innerHeight); };
addEventListener('scroll', defile, { passive: true }); addEventListener('resize', defile); defile();

// Trait rouge : il glisse vers le lien survolé, puis revient au lien actif
const menu = $('.menu'), trait = $('.trait'), actif = $('[aria-current]', menu);
const place = a => { trait.style.opacity = a ? 1 : 0; if (a) trait.style.transform = `translateX(${a.offsetLeft}px) scaleX(${a.offsetWidth})`; };
document.fonts.ready.then(() => { place(actif); menu.classList.add('pose'); requestAnimationFrame(() => menu.classList.add('glisse')); });
for (const e of ['mouseover', 'focusin']) menu.addEventListener(e, v => { const a = v.target.closest('a'); if (a) place(a); });
for (const e of ['mouseleave', 'focusout']) menu.addEventListener(e, () => place(actif));
addEventListener('resize', () => place(actif));

// Menu du téléphone : le lien vers le bas de page devient un panneau
const panneau = $('.panneau'), ouvre = $('.ouvre'); ouvre.setAttribute('role', 'button'); ouvre.setAttribute('aria-haspopup', 'dialog');
ouvre.addEventListener('keydown', e => { if (e.key === ' ') { e.preventDefault(); ouvre.click(); } });
matchMedia('(min-width: 1200px)').addEventListener('change', e => { if (e.matches) panneau.close(); });

// Pause : l'icône et le nom du bouton changent ensemble
const marque = (b, stop) => { if (b.classList.contains('stop') === stop) return; b.classList.toggle('stop', stop); const n = b.getAttribute('aria-label'); b.setAttribute('aria-label', b.dataset.autre); b.dataset.autre = n; };

// Bannière : la vidéo vient après tout le reste, en fondu sur son image fixe
const film = $('.fond video'), pause = $('[data-pause]');
async function lanceFilm() {
  const u = matchMedia('(min-width: 1000px)').matches ? film.dataset.ordi : film.dataset.tel; if (!u) return;
  const av1 = await navigator.mediaCapabilities?.decodingInfo({ type: 'file', video: { contentType: 'video/mp4; codecs="av01.0.08M.08"', width: 1920, height: 1080, bitrate: 2e6, framerate: 30 } }).catch(() => null);
  film.addEventListener('playing', () => { film.classList.add('joue'); pause.hidden = false; }, { once: true });
  await muette(film, av1?.supported && av1.powerEfficient ? u.replace('.mp4', '.av1.mp4') : u);
  new IntersectionObserver(([e]) => { film.dataset.loin = e.isIntersecting ? '' : 1; if (e.isIntersecting && !film.dataset.arret) film.play().catch(() => {}); else film.pause(); }).observe(film);
}
if (film && !calme && !econome) { const f = () => (window.requestIdleCallback ?? setTimeout)(lanceFilm, { timeout: 1500 }); if (document.readyState === 'complete') f(); else addEventListener('load', f, { once: true }); }

// Sections et cartes : elles montent une seule fois. Ce qui est déjà à l'écran ne bouge pas
if (!calme) {
  const voit = new IntersectionObserver(L => { for (const e of L) if (e.isIntersecting) { e.target.classList.remove('attend'); voit.unobserve(e.target); } }, { rootMargin: '0px 0px -6% 0px' });
  for (const e of $$('[data-monte]')) if (e.getBoundingClientRect().top > innerHeight) { e.classList.add('attend'); voit.observe(e); }
}

// Boucles muettes : elles jouent à l'écran seulement
const boucles = new IntersectionObserver(L => { for (const { target: v, isIntersecting: ici } of L) if (ici && !v.dataset.arret) v.play().catch(() => {}); else v.pause(); }, { threshold: .25 });
for (const v of $$('[data-boucle]')) { v.muted = true; if (calme) { v.dataset.arret = 1; marque(v.nextElementSibling, true); } boucles.observe(v); }
const arrete = (v, b) => { if (v.dataset.arret || v.paused) { delete v.dataset.arret; v.play().catch(() => {}); } else { v.dataset.arret = 1; v.pause(); } marque(b, !!v.dataset.arret); };

// Carte survolée ou choisie au clavier : son extrait muet démarre s'il existe
let carte; const quitte = () => { $$('.couverture video', carte).forEach(v => v.remove()); carte = null; };
function survole(a) {
  if (a === carte) return; if (carte) quitte(); if (!a) return; carte = a; if (!a.dataset.extrait) return;
  setTimeout(() => { if (carte !== a || $('.couverture video', a)) return; const v = document.createElement('video'); Object.assign(v, { loop: true, playsInline: true, tabIndex: -1 }); v.setAttribute('aria-hidden', 'true'); v.addEventListener('playing', () => v.classList.add('joue'), { once: true }); $('.couverture img', a).after(v); muette(v, a.dataset.extrait); }, 120);
}
if (!calme && !econome) { if (souris) { document.addEventListener('pointerover', e => survole(e.target.closest?.('.carte a'))); document.documentElement.addEventListener('pointerleave', () => survole(null)); } document.addEventListener('focusin', e => survole(e.target.closest?.('.carte a:focus-visible'))); }

// Une seule vidéo ouverte : la précédente redevient son image et libère sa connexion
let lecteur; const range = () => { if (!lecteur) return; const { v, a } = lecteur; lecteur = null; a.dataset.reprise = v.ended ? 0 : v.currentTime; v.replaceWith(a); v.pause(); v.removeAttribute('src'); v.load(); };
function joue(a) {
  range(); const v = document.createElement('video'), av1 = a.dataset.av1 && v.canPlayType('video/mp4; codecs="av01.0.08M.08"') === 'probably';
  Object.assign(v, { controls: true, playsInline: true, autoplay: true, src: av1 ? a.dataset.av1 : a.href, poster: $('img', a).currentSrc }); v.setAttribute('aria-label', $('img', a).alt);
  if (+a.dataset.reprise) v.currentTime = +a.dataset.reprise; a.replaceWith(v); lecteur = { v, a }; v.focus({ preventScroll: true });
}

// Document : il s'ouvre à la place de son aperçu, en grand
function lis(a) {
  const f = document.createElement('iframe'), g = a.closest('figure'); Object.assign(f, { src: a.href, title: $('figcaption', g).textContent, allowFullscreen: true }); f.style.backgroundImage = `url(${$('img', a).currentSrc})`;
  if ('tableur' in a.dataset) f.className = 'tableur'; g.classList.add('ouvert'); a.replaceWith(f); f.focus({ preventScroll: true }); g.scrollIntoView({ block: 'nearest' });
}

// Image agrandie : flèches, Échap, glissement du doigt. Sur un écran en hauteur, elle dépasse et on la parcourt
const loupe = $('.loupe'), vue = $('.vue', loupe), images = $$('[data-zoom]'), debout = () => innerHeight > innerWidth && innerWidth < 900; let rang = 0;
const agrandit = oui => { vue.classList.toggle('large', oui); vue.tabIndex = oui ? 0 : -1; vue.scrollTo(0, 0); };
function montre(k) {
  rang = (k + images.length) % images.length; const a = images[rang], i = $('img', a), g = $('img', loupe); g.width = i.getAttribute('width'); g.height = i.getAttribute('height'); g.src = i.currentSrc || i.src; g.src = a.href; g.alt = i.alt;
  agrandit(debout() && i.width / i.height > 1.25 * vue.clientWidth / vue.clientHeight);
  $('p', loupe).textContent = i.alt; $('[data-compte]', loupe).textContent = `${rang + 1} / ${images.length}`; for (const b of $$('[data-sens]', loupe)) b.hidden = images.length < 2;
}
loupe.addEventListener('close', () => { const a = images[rang]; a.focus({ preventScroll: true }); a.scrollIntoView({ block: 'nearest' }); });
loupe.addEventListener('keydown', e => { const s = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (s) { e.preventDefault(); montre(rang + s); } });
let doigt; loupe.addEventListener('touchstart', e => { doigt = e.touches.length > 1 || visualViewport.scale > 1.05 || vue.classList.contains('large') ? null : e.touches[0].clientX; }, { passive: true });
loupe.addEventListener('touchend', e => { const x = doigt == null ? 0 : e.changedTouches[0].clientX - doigt; if (Math.abs(x) > 50) montre(rang - Math.sign(x)); }, { passive: true });
vue.addEventListener('click', () => { if (debout()) agrandit(!vue.classList.contains('large')); });

// Un seul écouteur pour tous les clics
document.addEventListener('click', e => {
  const a = e.target.closest('a[href], button'); if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; const D = a.dataset, prend = f => { e.preventDefault(); f(a); };
  if (a === ouvre) prend(() => panneau.showModal());
  else if ('ferme' in D) a.closest('dialog').close();
  else if (a.closest('.panneau')) panneau.close();
  else if ('video' in D) prend(joue);
  else if ('doc' in D) prend(lis);
  else if ('zoom' in D) prend(() => { loupe.showModal(); montre(images.indexOf(a)); });
  else if ('sens' in D) montre(rang + +D.sens);
  else if ('pause' in D) arrete(film, a);
  else if ('pauseVideo' in D) arrete(a.previousElementSibling, a);
});
