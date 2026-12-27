// Une seule flamme : des particules fondues en une forme continue, dessinée en WebGL

const PLEIN = `#version 300 es
in vec2 p; out vec2 uv;
void main(){ uv = p*.5+.5; gl_Position = vec4(p,0.,1.); }`;

// Chaque particule dépose une goutte étirée dans le champ
const GOUTTE_V = `#version 300 es
in vec4 a; in vec4 b;
uniform vec2 taille; uniform float echelle;
out vec4 v; out vec2 tour;
void main(){
  gl_Position = vec4(a.x/taille.x*2.-1., 1.-a.y/taille.y*2., 0., 1.);
  gl_PointSize = max(1., 2.*a.z*b.x*echelle);
  v = b; tour = vec2(cos(a.w), sin(a.w));
}`;
const GOUTTE_F = `#version 300 es
precision mediump float;
in vec4 v; in vec2 tour; out vec4 o;
void main(){
  vec2 q = (gl_PointCoord-.5)*2.*v.x;
  q = vec2(q.x*tour.x+q.y*tour.y, -q.x*tour.y+q.y*tour.x);
  q.x /= v.x;
  float d = dot(q,q);
  if(d>1.) discard;
  float k = (1.-d)*(1.-d)*v.w;
  o = vec4(k, k*v.y, k*v.z, 1.);
}`;

// Le champ devient des aplats nets, la fumée et la lumière passent derrière
const RENDU_F = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform sampler2D champ, grain;
uniform vec2 taille, centre;
uniform float t, lum, vif, ech, defil, nuit, contour, chaud;
uniform vec2 moitie;
uniform float ruban[24];
const vec3 NOIR=vec3(.043,.043,.043), CREME=vec3(1.,.965,.925), PECHE=vec3(.976,.859,.741);
const vec3 SANG=vec3(.847,.047,.141), VIF=vec3(.894,.141,0.), COEUR=vec3(.941,.565,0.), OR=vec3(.973,.82,.522), BLANC=vec3(.973,.933,.902);
const vec3 CORAIL=vec3(.941,.361,.196), ABRICOT=vec3(.961,.631,.314), CARMIN=vec3(.8,0.,.094), LAVANDE=vec3(.624,.522,.667);
float bande(float f, float s){ float w = fwidth(f)*.8+1e-5; return smoothstep(s-w, s+w, f); }
float lire(vec2 p){ return texture(grain,p).r; }
float bord(float y){
  float k = clamp(y,0.,.9999)*23.; int i = int(k);
  return mix(ruban[i], ruban[min(i+1,23)], fract(k));
}
void main(){
  vec2 px = vec2(uv.x, 1.-uv.y)*taille;
  float doc = px.y + defil;
  vec2 g = px/1500.;
  float y2 = doc/1500.;
  // Fumée étirée, comme un ciel de nuit
  float fum = lire(vec2(g.x*.55 - t*.004, y2*1.7 + .1*lire(vec2(g.x*.8, y2*.7+t*.004))))*.65
            + lire(vec2(g.x*1.3 + t*.006, y2*4.1))*.35;
  // Volutes de lumière
  vec2 tors = texture(grain, vec2(g.x*.42+t*.003, y2*.36*1.6-t*.002)).rg-.5;
  float vol = lire(vec2(g.x*.5, y2*.5)+tors*.55);
  float fin = texture(grain, vec2(g.x*2.2, y2*2.2 + t*.03)).g;

  // Jour ou nuit : la lumière part toujours de la flamme
  float H = taille.y;
  vec2 q = (px-centre)/H;
  float portee = length(vec2(max(centre.x, taille.x-centre.x), max(centre.y, H-centre.y)))/H;
  float L = lum*(portee+.55) - length(q) - .28 + (vol-.5)*.42 + (fin-.5)*.13;
  float onde = (vol-.5)*.16 + (fin-.5)*.07;
  if(nuit > 0.) L = min(L, (nuit-doc)/H + onde);
  float cote = (px.x - bord(px.y/H)*taille.x)/H + (fin-.5)*.02;
  float hors = max(moitie.x-doc, doc-moitie.y)/H + onde;
  if(moitie.y > 0.) L = min(L, max(cote, hors));
  float jour = bande(L, 0.);

  vec3 sombre = mix(NOIR, vec3(.118,.098,.094), smoothstep(.42,.72,fum));
  vec4 halo = textureLod(champ, uv, 5.5);
  sombre += (SANG*.55+vec3(.12,.03,0.))*min(halo.r,1.2)*.34;
  // À la fin, la nuit reste chaude autour de la flamme
  float R = chaud*1.05 - length(q*vec2(.82,1.)) + onde*1.6;
  sombre = mix(sombre, vec3(.098,.047,.041), bande(R,0.)*step(.01,chaud));
  sombre = mix(sombre, vec3(.153,.055,.040), bande(R,.26)*step(.01,chaud));
  sombre = mix(sombre, vec3(.227,.071,.039), bande(R,.50)*step(.01,chaud));
  vec3 clair = mix(CREME, vec3(1.,.954,.904), bande(vol,.57));
  vec3 c = mix(sombre, clair, jour);
  // Le front brûle entre la nuit et le jour
  float feu = 1.-jour;
  c = mix(c, SANG, feu*bande(L,-.055)*.95);
  c = mix(c, VIF, feu*bande(L,-.038));
  c = mix(c, COEUR, feu*bande(L,-.022));
  c = mix(c, OR, feu*bande(L,-.009));

  // Langues de feu : la lecture du champ ondule vers le haut
  vec2 e = px/(ech*9.);
  vec2 dep = (texture(grain, vec2(e.x, e.y+t*.32)).rg-.5)*vec2(2.1,1.5)
           + (texture(grain, vec2(e.x*2.3+.4, e.y*1.7+t*.55)).gr-.5)*vec2(1.1,.8);
  vec4 f4 = texture(champ, uv + dep*vif*ech*vec2(1.,-1.)/taille);
  float f = f4.r;
  float ch = f4.g/max(f,.001);
  float ar = f4.b/max(f,.001);
  float k = f*mix(.62,1.3,ch)*mix(1.,.68,jour);
  vec3 a4 = mix(OR, vec3(.985,.83,.53), jour), a5 = mix(BLANC, vec3(1.,.93,.72), jour);
  vec3 a1 = mix(SANG, mix(VIF, CORAIL, .45), jour), a2 = mix(VIF, mix(CORAIL, ABRICOT, .55), jour), a3 = mix(COEUR, mix(ABRICOT, OR, .45), jour);
  a1 = mix(a1, vec3(.24,.16,.216), ar*.9); a2 = mix(a2, LAVANDE, ar); a3 = mix(a3, mix(LAVANDE,BLANC,.45), ar);
  c = mix(c, a1, bande(f,.30));
  c = mix(c, a2, bande(k,.46)*(1.-contour));
  c = mix(c, a3, bande(k,.78)*(1.-contour));
  c = mix(c, a4, bande(k,1.2)*(1.-contour));
  c = mix(c, a5, bande(k,mix(2.05,1.78,jour))*(1.-contour));
  o = vec4(c,1.);
}`;

// Outils de calcul
const mel = (a, b, u) => a + (b - a) * u;
const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const doux = x => { x = borne(x); return x * x * (3 - 2 * x); };
const TAU = Math.PI * 2;
function hasard(graine) { return () => ((graine = Math.imul(graine ^ graine >>> 15, graine | 1), graine ^= graine + Math.imul(graine ^ graine >>> 7, graine | 61), (graine ^ graine >>> 14) >>> 0) / 4294967296); }
const bez = (P, u) => {
  const v = 1 - u;
  if (P.length === 2) return [P[0][0] * v + P[1][0] * u, P[0][1] * v + P[1][1] * u];
  if (P.length === 3) return [0, 1].map(i => P[0][i] * v * v + 2 * P[1][i] * u * v + P[2][i] * u * u);
  return [0, 1].map(i => P[0][i] * v * v * v + 3 * P[1][i] * u * v * v + 3 * P[2][i] * u * u * v + P[3][i] * u * u * u);
};

// Dessin original du phénix, trait par trait, plume par plume
function dessinPhenix() {
  const T = [];
  const rad = d => d * Math.PI / 180;
  for (const s of [1, -1]) {
    const os = [[.05 * s, -.03], [.24 * s, -.40], [.60 * s, -.36]];
    const K = 13;
    for (let j = 0; j < K; j++) {
      const u = j / (K - 1);
      const r = bez(os, 1 - u * .9);
      const an = mel(-74, 74, Math.pow(u, .8));
      const lo = mel(.74, .24, Math.pow(u, .62)) * (j % 2 ? .93 : 1);
      const dir = (a, l) => [r[0] + Math.cos(rad(a)) * l * s, r[1] + Math.sin(rad(a)) * l];
      T.push({ P: [r, dir(an + 20, lo * .5), dir(an - 9, lo)], l: mel(.044, .034, u), ch: [.95, .12], aile: s, n: lo });
    }
    // Couvertures, plus courtes et plus chaudes
    for (let j = 0; j < 7; j++) {
      const u = j / 6;
      const r = bez(os, 1 - u * .82);
      const an = mel(-52, 82, u);
      const lo = mel(.30, .15, u);
      T.push({ P: [r, [r[0] + Math.cos(rad(an + 16)) * lo * .5 * s, r[1] + Math.sin(rad(an + 16)) * lo * .5], [r[0] + Math.cos(rad(an)) * lo * s, r[1] + Math.sin(rad(an)) * lo]], l: .034, ch: [1, .75], aile: s, n: lo * .8 });
    }
    T.push({ P: os, l: .046, ch: [1, .9], aile: s, n: .5, droit: 1 });
  }
  T.push({ P: [[.01, .30], [.05, .06], [.0, -.20]], l: .118, fus: 1, ch: [.95, 1], n: .6, droit: 1 });
  T.push({ P: [[.0, -.12], [.085, -.27], [-.005, -.40]], l: .062, l2: .040, ch: [1, 1], n: .3, droit: 1 });
  T.push({ P: [[.004, -.408], [-.045, -.424]], l: .050, l2: .040, ch: [1, 1], n: .12, droit: 1 });
  T.push({ P: [[-.075, -.42], [-.12, -.42], [-.155, -.388]], l: .02, ch: [.2, .1], n: .1 });
  for (const P of [[[-.03, -.44], [.02, -.60], [.20, -.68], [.36, -.57]], [[-.01, -.43], [.05, -.54], [.17, -.58], [.29, -.47]], [[.0, -.42], [.06, -.47], [.13, -.49], [.21, -.39]]]) T.push({ P, l: .023, ch: [1, .3], n: .38 });
  // Traîne : des plumes qui s'élargissent puis s'effilent vers l'extérieur
  for (const [ex, ey, l] of [[-.62, .60, .060], [-.45, .88, .070], [-.23, 1.05, .078], [.01, 1.15, .082], [.26, 1.06, .078], [.48, .90, .070], [.65, .62, .060]]) T.push({ P: [[ex * .10, .16], [ex * .22, .20 + ey * .22], [ex * .42, ey * .74], [ex, ey]], l, ch: [.85, .05], n: .80 * Math.hypot(ex, ey), traine: 1, plume: .30 });
  return T;
}

// Répartit les particules le long des traits
function echantillonPhenix(N) {
  const T = dessinPhenix(), total = T.reduce((s, x) => s + x.n, 0), R = [];
  for (const x of T) {
    const n = Math.max(3, Math.round(N * x.n / total));
    let long = 0, av = bez(x.P, 0);
    for (let k = 1; k <= 12; k++) { const b = bez(x.P, k / 12); long += Math.hypot(b[0] - av[0], b[1] - av[1]); av = b; }
    for (let k = 0; k < n; k++) {
      const u = (k + .5) / n, p = bez(x.P, u), p2 = bez(x.P, Math.min(1, u + .02)), p1 = bez(x.P, Math.max(0, u - .02));
      const prof = x.fus ? Math.pow(Math.sin(Math.PI * (.10 + u * .74)), .8) : x.droit ? mel(1, (x.l2 ?? x.l) / x.l, u) : x.plume ? (u < .80 ? mel(x.plume, 1, doux(u / .80)) : Math.sqrt(Math.max(0, 1 - ((u - .80) / .21) ** 2))) : Math.pow(Math.sin(Math.PI * Math.min(1, .16 + u * .86)), .7);
      const r = Math.max(.007, x.l * prof), et = 1.9, oeil = x.traine ? Math.max(0, 1 - Math.abs(u - .82) / .10) * 1.1 : 0;
      R.push({ x: p[0], y: p[1], an: Math.atan2(p2[1] - p1[1], p2[0] - p1[0]), r, et, ch: mel(x.ch[0], x.ch[1], u) + oeil, po: borne(1.45 * (long / n) / (r * et), .25, 1.6) * (1 + oeil * .5), aile: x.aile || 0, tr: x.traine === 2 ? 1 : x.traine ? u : 0 });
    }
  }
  while (R.length < N) R.push({ ...R[(R.length * 7) % R.length], po: 0 });
  R.length = N;
  return R;
}

// Les formes : où va chaque particule, à chaque instant
const formes = {
  // Flamme, étincelle, braise ou torsade selon les réglages
  flamme(p, t, a, o) {
    const v = (p.a * 7.13 + p.b + t * a.vit * (.75 + p.c * .5)) % 1;
    const env = Math.pow(v, .38) * Math.pow(1 - v, .85) * 1.75;
    const mont = Math.pow(v, 1.12);
    const osc = Math.sin(v * 5.2 - t * 3.1 * a.vit * 2 + a.x * .01) * .42 * Math.pow(v, 1.3);
    const brin = p.i % 2 ? Math.PI : 0;
    const vr = Math.sin(v * 11 - t * 2.6 + brin) * (.35 + v * .9);
    o.x = a.x + a.l * mel((p.c * 2 - 1) * env + osc, vr * (.35 + env * .4) + (p.c - .5) * .3, a.tors) + a.pen * a.h * v * v;
    o.y = a.y - a.h * mont + a.l * .32 * (p.d - .5) * (1 - v);
    o.r = a.l * mel(.5, .13, Math.pow(v, .8)) * mel(1, .72, a.tors);
    o.et = 1 + v * .8; o.an = Math.PI / 2 - osc * .8;
    o.ch = borne(1.12 - v * 1.05 - Math.abs(p.c - .5) * .5) * a.ch;
    o.po = 1.5 * 3 * (a.h * a.l * 1.1) / (p.N * Math.PI * a.l * a.l * .1 * 1.3) * mel(1, .8, v);
    o.ar = 0;
    // Quelques étincelles s'échappent
    if (p.d > .965 && a.l > 9) { const w = (p.c + t * .23 * (.6 + p.b)) % 1; o.x += Math.sin(w * 9 + p.a * 40) * a.l * .8 * w; o.y = a.y - a.h * (.5 + w * 1.3 * (a.etin ?? 1)); o.r = Math.max(2.2, a.l * .07) * (1 - w); o.po = 1.3; o.ch = .35; }
  },
  phenix(p, t, a, o) {
    const f = p.f;
    let x = f.x, y = f.y, an = f.an;
    const s = f.aile;
    if (s) {
      const d = Math.hypot(x, y);
      const rot = s * ((1 - a.ouv) * 1.25 + a.bat * Math.sin(t * 1.9 - d * 1.5 - (s > 0 ? .45 : 0)) * (.35 + d * .55)) + .10;
      const c = Math.cos(rot), n = Math.sin(rot), px = x - .05 * s, py = y + .03;
      const re = mel(.45, 1, a.ouv) * (s > 0 ? .90 : 1.03);
      x = .05 * s + (px * c - py * n) * re; y = -.03 + (px * n + py * c) * re; an += rot;
    }
    if (f.tr) { x += Math.sin(t * 1.5 - f.tr * 3.4) * .055 * f.tr + .10 * f.tr * f.tr; y *= mel(.6, 1, a.ouv); }
    y += Math.sin(t * 1.9 + .6) * .02 * a.bat * 4;
    o.x = a.x + x * a.s * (s ? a.lx || 1 : 1); o.y = a.y + y * a.s;
    o.r = Math.max(1.6, f.r * a.s); o.et = f.et; o.an = an; o.ch = f.ch; o.po = f.po; o.ar = 0;
  },
  // Braises qui deviennent des lignes propres, puis un graphique
  donnees(p, t, a, o) {
    const g = a.g, B = g.barres;
    if (p.a < .5) {
      let c = p.a / .5 * g.somme, k = 0;
      while (k < B.length - 1 && c > B[k].v) { c -= B[k].v; k++; }
      const b = B[k], u = c / b.v, ep = g.vert ? b.h : b.l, lg = g.vert ? b.l : b.h, ne = borne(lg * g.p / (ep * .8), .45, 1), tr = (p.i % 3 - 1) * ep * mel(.30, .22, ne);
      const av = ep * .34 * ne + u * Math.max(0, lg * g.p - ep * .7 * ne) + (1 - g.p) * u * (6 + Math.sin(t * 5 + p.i) * 6);
      o.x = g.vert ? b.x + av : b.x + b.l / 2 + tr; o.y = g.vert ? b.y + b.h / 2 + tr : b.y + b.h - av;
      o.r = ep * mel(.14, .26, ne); o.et = 1.2; o.an = g.vert ? 0 : Math.PI / 2; o.ch = .35 + u * .75; o.ar = 0;
      o.po = 1.7 * 3 * ep * Math.max(ep, lg * g.p) / (p.N * .5 * b.v / g.somme * Math.PI * o.r * o.r * 1.15);
      o.po *= mel(.42, 1, borne((ne - .45) / .55)); o.ch *= mel(.5, 1, borne((ne - .45) / .55));
      // Une fois lues, les barres brûlent et s'envolent en braises
      if (g.br) { const w = (p.b + t * .5) % 1, k = g.br; o.y -= k * w * (g.vert ? 26 : 90); o.x += Math.sin(w * 6 + p.c * 30 + t) * k * w * (g.vert ? 8 : 26); o.r = mel(o.r, (2.5 + p.d * 7) * g.pt * (1 - w * .6), k); o.po = mel(o.po, 1.3, k); o.ch = mel(o.ch, 1.15 - w * 1.1, k); }
      return;
    }
    const v = (p.b + t * .045) % 1, m = g.vert;
    const rang = Math.floor(p.c * g.rangs), b = B[p.i % 2];
    // Position le long du trajet, puis en travers
    const vq = Math.round(v * g.pas) / g.pas;
    const ordre = doux((v - .28) / .14), fin = doux((v - .74) / .22);
    let lo = mel(v, mel(v, vq, .75), ordre) / .8;
    let tr = mel((p.c - .5) * 1.02 + Math.sin(v * 17 + p.d * 30 + t * .7) * .1, (rang + .5) / g.rangs - .5, ordre);
    let x = m ? g.x + tr * g.larg : g.x + lo * g.long, y = m ? g.y + lo * g.long : g.y + tr * g.larg;
    if (!m) { x = mel(x, b.x + b.l / 2, fin); y = mel(y, b.y + b.h * (.25 + p.e * .6), fin); }
    o.r = mel(mel(3, 13, p.d * p.d), 8, ordre) * g.pt; o.et = mel(1 + p.b * .8, 1, ordre); o.an = p.d * 6;
    o.ch = mel(.12 + p.c * .4, .9, fin); o.ar = ordre * (1 - doux((v - .66) / .12)); o.po = 1.25 * Math.min(1, v * 18) * (m ? 1 - doux((v - .70) / .08) : 1 - doux((v - .93) / .06));
    // Donnée suspecte : bloquée avant la couche Gold
    if (p.d > .93 && v > .62) { const w = (v - .62) / .38; x = m ? g.x + tr * g.larg + w * g.larg * .1 : g.x + .775 * g.long; y = m ? g.y + .775 * g.long : mel(y, g.sol, w); o.ar = 0; o.ch = 0; o.po *= 1 - w; o.r *= 1 - w * .5; }
    // Barres finies : plus rien ne passe derrière elles
    if (!m && x > B[0].x + 8) o.po *= 1 - doux((g.p - .8) / .2);
    o.x = x; o.y = y;
  },
  // Éclat : une seule flamme, qui enlace la photo et s'affine en s'éloignant
  eclat(p, t, a, o) {
    if (p.a < .52) { formes.flamme(p, t, a, o); o.po *= 1.9; return; }
    const u = ((p.a - .52) / .48 + t * .012) % 1, C = a.cadre, k = u * (C.length - 1), i = k | 0, f = k - i, A = C[i], B = C[i + 1] || C[0];
    const w = (p.b + t * (.22 + p.c * .2)) % 1, loin = Math.hypot(a.px + A[0] - a.x, a.py + A[1] - a.y) / a.diag, e = a.saut * mel(1.15, .34, doux(loin));
    o.x = a.px + mel(A[0], B[0], f) + mel(A[2], B[2], f) * (e * .12 + w * e * .55) + Math.sin(t * 1.3 + p.d * 30) * w * e * .15; o.y = a.py + mel(A[1], B[1], f) + mel(A[3], B[3], f) * (e * .12 + w * e * .45) - w * w * e * .9;
    o.r = e * mel(.42, .09, w); o.et = 1.5; o.an = Math.PI / 2; o.ch = 1.15 - w * 1.05; o.ar = 0; o.po = 1.15 * (1 - w * .35);
  },
  // Ruban de feu qui suit un chemin
  ruban(p, t, a, o) {
    // a.larg(y) donne l'épaisseur à cette hauteur
    const v = (p.a * 13.7 + p.b - t * .035 * a.vit) % 1, w = v < 0 ? v + 1 : v;
    const k = w * (a.tab.length - 1), i = Math.min(a.tab.length - 2, k | 0), y = mel(a.tab[i], a.tab[i + 1], k - i), e = 3, l = a.larg(y);
    const x = a.chemin(y), dx = (a.chemin(y + e) - a.chemin(y - e)) / (2 * e);
    const puls = .62 + .38 * Math.sin(y * .011 + t * 1.3) * Math.sin(y * .0043 - t * .5), nx = 1 / Math.hypot(1, dx), ec = (p.c - .5) * l * 1.1 * puls + Math.sin(y * .02 + t * 1.8) * l * .35;
    o.x = x + ec * nx; o.y = y - ec * nx * dx + (Math.sin(x * .021 + t * .9) + .5 * Math.sin(x * .047 - t * .6)) * Math.min(6, Math.abs(dx) * 1.4); o.r = l * puls * .8 + .8; o.et = 2; o.an = Math.atan2(1, dx);
    o.ch = .35 + p.d * .75; o.ar = 0;
    o.po = 1.35 * 3 * (a.L * (l * 1.6 + 1)) / (p.N * Math.PI * o.r * o.r * 2);
    if (l < 1) o.po = 0;
    else if (p.d > .80 && p.d < .97) { const w = (p.c + t * .45 + p.b) % 1; o.y -= w * (22 + l * 2.2); o.x = x + Math.sin(p.b * 40 + w * 4 + t) * l * (.5 + w * 1.1); o.r = Math.max(1.2, l * .62 * (1 - w * .85)); o.ch = 1.1 - w * .8; o.po = 1.5; }
    else if (p.d > .97) { o.x += (p.c - .5) * l * 3.4; o.r = Math.min(2.6, l * .4); o.po = 1.2; o.ch = .3; }
  },
};

// Le récit : à quelle hauteur de page la flamme change, et quelle forme elle prend
function etapes({ W, H, mesures: M }) {
  const m = W < 900, { accent: pe, fs, jeu, doute, phenix: phe, offrande: off, data, jeux, autres, parcours: par, temps: tps, contact: con, photo, colle, zone, vh } = M, libre = pe.y - (M.phrase1.bas < pe.y ? M.phrase1.bas : 66);

  // Graphique : les barres de la page servent de moule à la flamme
  const barres = M.barres.map(r => ({ ...r, y: r.y - colle.y }));
  const somme = barres.reduce((s, b) => s + b.v, 0), haut = zone.y - colle.y;
  const g = m
    ? { vert: true, x: W * .66, y: haut + 6, long: M.legende.y - colle.y - haut - 22, larg: W * .50, rangs: 7, pas: 17, pt: .78, barres, somme }
    : { vert: false, x: zone.x, y: haut + zone.h * .50, long: barres[0].x - zone.x - 40, larg: zone.h * .56, rangs: 8, pas: 34, pt: 1, barres, somme, sol: 0 };
  const colleY = s => s < off.y ? off.y - s : s > off.bas - vh ? off.bas - vh - s : 0;

  // Chemin du ruban : marge, partage ombre et lumière, ligne du temps
  const xm = m ? 11 : Math.max(26, (W - 1184) / 2 - 58), xs = W * .44, xt = m ? 11 : tps.x + 240 + 26;
  const xf = m ? photo.x + photo.l + (W - photo.x - photo.l) * .46 : photo.x - W * .055, vide = M.plus.bas + 14, creux = M.phrase7.y - vide - 14;
  const fin = 5, gros = m ? 6 : 17;
  const pts = m
    ? [[data.y, xm, 4], [jeux.y - 60, xm, 4], [jeux.y + 200, xm, gros], [vide, xm, gros], [vide + creux, W - 11, 5], [photo.y - 40, W - 11, 5], [photo.y + 60, xf, 7], [photo.bas - 30, xf, 7], [photo.bas, xf, 0]]
    : [[data.y, xm, fin], [jeux.y - H * .25, xm, fin], [jeux.y + H * .22, xs, gros], [autres.y - H * .28, xs, gros], [autres.y + H * .17, xm, 9], [par.y - H * .10, xm, 9], [par.y + H * .07, xt, 10], [vide, xt, 10], [vide + creux, xf, 9], [photo.bas - 40, xf, 9], [photo.bas, xf, 0]];
  const suivre = (y, c) => { let k = 0; while (k < pts.length - 1 && y >= pts[k + 1][0]) k++; const a = pts[k], b = pts[k + 1]; if (!b || y < a[0]) return a[c]; return a[c] + (b[c] - a[c]) * doux((y - a[0]) / (b[0] - a[0])); };
  const vague = y => m ? 0 : Math.sin(y / 230) * W * .011 * doux((y - jeux.y) / 300) * (1 - doux((y - autres.y + H * .3) / 200));
  const chemin = y => suivre(y, 1) + vague(y);
  // Chaque projet data ravive le feu
  const force = m ? 3 : Math.min(13, xm * .17), foyer = y => M.foyers.reduce((a, f) => a + force * Math.exp(-(((y - f) / 60) ** 2)), 0);

  // Contour de la photo : deux coins vifs, deux coins ronds
  const cadre = []; { const L = photo.l, h = photo.h, r = 80, q = 14; const arc = (cx, cy, d) => { for (let i = 0; i <= q; i++) { const n = d + i / q * Math.PI / 2; cadre.push([cx + Math.cos(n) * r, cy + Math.sin(n) * r, Math.cos(n), Math.sin(n)]); } }; const trait = (x1, y1, x2, y2, nx, ny) => { const n = Math.round(Math.hypot(x2 - x1, y2 - y1) / 9); for (let i = 0; i <= n; i++) cadre.push([mel(x1, x2, i / n), mel(y1, y2, i / n), nx, ny]); }; trait(0, h - r, 0, 0, -1, 0); trait(0, 0, L - r, 0, 0, -1); arc(L - r, r, -Math.PI / 2); trait(L, r, L, h, 1, 0); trait(L, h, r, h, 0, 1); arc(r, h - r, Math.PI / 2); }
  const xp = m ? W * .5 : W * .71, bas = M.dit.bas - phe.y + 14, sp = m ? Math.min(W * .38, Math.max(70, (H - bas) / 2.08)) : Math.min(H * .35, W * .25), yp = m ? bas + sp * .98 : H * .54;
  // Mobile : part de la hauteur libre sous le texte de l'ouverture
  const place = s => borne((s - jeu.y + H * .85) / (H * .17));
  const E = [
    { de: 0, a: H * .04, forme: 'flamme', vif: .8, lum: 0, args: s => ({ x: pe.x + pe.l * .60, y: pe.y - s + pe.h * .262, h: m ? Math.min(fs * .95, libre * .86) : fs * .60, l: fs * (m ? .135 : .10), etin: m ? .32 : 1, vit: .55, tors: 0, pen: .16, ch: 1, ech: fs * (m ? .07 : .055) }) },
    { de: jeu.y - H * (m ? .84 : .80), a: jeu.bas - vh * .95, forme: 'flamme', vif: 1, lum: 0, mince: .99, args: s => m ? { x: W * .56, y: H * .97, h: H * mel(.10, .28, place(s)), l: H * mel(.028, .062, place(s)), etin: mel(.34, .55, place(s)), vit: .36, tors: 0, pen: .04, ch: 1, ech: H * .032 } : { x: W * .75, y: H * .92, h: Math.min(H * .74, Math.max(H * .16, s * .86)), l: Math.min(H * .135, Math.max(H * .036, s * .158)), etin: mel(.34, 1, doux((s / H - .84) / .14)), vit: .34, tors: 0, pen: .05, ch: 1, ech: H * mel(.028, .05, doux(s / H / .8)) } },
    { de: doute.y + H * .05, a: doute.y + H * .16, forme: 'flamme', vif: .8, lum: 0, args: () => ({ x: xp, y: m ? H * .95 : H * .9, h: m ? H * .36 : H * .72, l: m ? 17 : H * .045, etin: m ? .38 : 1, vit: .36, tors: 1, pen: .05, ch: .85, ech: m ? 7 : 13 }) },
    { de: doute.bas - vh * (m ? .50 : .70), a: phe.y + H * .06, forme: 'flamme', vif: .7, lum: 0, args: s => ({ x: xp, y: yp + (m ? 20 + Math.max(0, M.dit.bas - s + 66 - yp - 20) * (1 - doux(((phe.y - s) / H - .18) / .12)) : 40), h: m ? 46 : 58, l: m ? 12 : 15, vit: .4, tors: 0, pen: .05, ch: .7, ech: 6 }) },
    { de: phe.y + vh * .34, a: phe.y + vh * .72, forme: 'phenix', vif: .5, lum: .0, eparp: .07, args: () => ({ x: xp, y: yp, s: sp, lx: 1, ouv: m ? .82 : 1, bat: m ? .10 : .15, ech: m ? 5 : 9 }) },
    { de: phe.y + vh * .90, a: phe.y + vh * .91, forme: 'phenix', vif: .6, lum: .42, eparp: 0, args: () => ({ x: m ? xp : W * .6, y: m ? H * .47 : H * .545, cy: H * .52, s: m ? W * .46 : Math.min(H * .39, W * .34), lx: m ? 1 : 1.25, ouv: m ? 1 : .9, bat: .22, ech: m ? 8 : 13 }) },
    { de: phe.y + vh * 1.12, a: phe.y + vh * 1.26, forme: 'phenix', vif: .6, lum: 1.12, eparp: 0, args: () => ({ x: W * .5, y: m ? H * .46 : H * .55, cy: H * .47, s: m ? W * .46 : Math.min(H * .40, W * .36), lx: m ? 1 : 1.5, ouv: m ? 1 : .84, bat: .28, ech: m ? 7 : 13 }) },
    { de: off.y - vh * .10, a: off.bas - vh * .70, forme: 'donnees', vif: .12, lum: 1.12, eparp: .10, serre: .55, args: s => { const y = colleY(s), p = doux(((s - off.y) / vh + .12) / .34); return { g: { ...g, p, br: doux(((s - off.y) / vh - .575) / .05), y: g.y + y, sol: Math.min(g.y + g.larg * .64, haut + zone.h - 96) + y, barres: y ? barres.map(b => ({ ...b, y: b.y + y })) : barres }, cx: W / 2, cy: H * .4, ech: 5 }; } },
    { de: data.y - H * .16, a: photo.y - H * 1.0, forme: 'ruban', vif: .7, lum: 1.12, eparp: 0, mince: m ? .7 : .4, cote: true, serre: .3, args: s => ({ H, vit: 1, chemin: y => chemin(y + s), larg: y => suivre(y + s, 2) + foyer(y + s), cx: W / 2, cy: H * .4, ech: m ? 5 : 8 }) },
    { de: Math.min(photo.y - H * .62, M.haut - H * 1.05), a: 1e9, forme: 'eclat', vif: .55, lum: 1.12, chaud: 1, eparp: .02, mince: 1, args: s => m ? { cadre, diag: Math.hypot(photo.l, photo.h), px: photo.x, py: photo.y - s, saut: 17, x: xf, y: photo.bas - s - 4, h: photo.h * .9, l: W * .062, etin: .4, vit: .2, tors: 0, pen: 0, ch: 1.05, ech: 11, cx: photo.x + photo.l / 2, cy: photo.y + photo.h / 2 - s } : { cadre, diag: Math.hypot(photo.l, photo.h), px: photo.x, py: photo.y - s, saut: 36, x: xf, y: photo.bas - s - 6, h: photo.h * 1.42, l: W * .046, vit: .2, tors: 0, pen: 0, ch: 1.05, ech: 24, cx: photo.x + photo.l / 2, cy: photo.y + photo.h / 2 - s } },
  ];
  // Table du ruban : des points à distance égale le long du chemin
  const ruban = E.find(e => e.forme === 'ruban'), base = ruban.args;
  ruban.args = s => { const n = 110, Y = [], S = [0]; let L = 0, ax = 0; for (let i = 0; i <= n; i++) { const y = -80 + i * (H + 160) / n, x = chemin(y + s); if (i) { L += Math.hypot(x - ax, (H + 160) / n); S.push(L); } Y.push(y); ax = x; } const tab = []; for (let j = 0, i = 1; j <= n; j++) { const v = L * j / n; while (i < n && S[i] < v) i++; tab.push(mel(Y[i - 1], Y[i], borne((v - S[i - 1]) / (S[i] - S[i - 1] || 1)))); } return { ...base(s), tab, L }; };
  return { etapes: E, nuit: autres.y - 20, moitie: [jeux.y + 10, autres.y + 400], bord: y => m ? W * 1.2 : chemin(y) };
}

const souffler = () => new Promise(f => globalThis.scheduler?.postTask ? scheduler.postTask(f, { priority: 'background' }) : setTimeout(f));

export async function creerFlamme(o0) {
  const { toile, particules, allumee, contour = 0 } = o0;
  let etat = o0, defil = o0.scroll, fixe = !!o0.fixe;
  const gl = toile.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl || !gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) return null;

  const compiler = (v, f) => {
    const g = gl.createProgram();
    for (const [ty, src] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(g, s); g['s' + ty] = s; }
    gl.linkProgram(g);
    return g;
  };
  const P1 = compiler(GOUTTE_V, GOUTTE_F), P2 = compiler(PLEIN, RENDU_F);
  const parallele = gl.getExtension('KHR_parallel_shader_compile');
  const U = {};
  let pret = false;
  const finir = () => {
    for (const P of [P1, P2]) if (!gl.getProgramParameter(P, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(P), gl.getShaderInfoLog(P['s' + gl.FRAGMENT_SHADER])); return false; }
    for (const [P, n] of [[P1, ['taille', 'echelle']], [P2, ['champ', 'grain', 'taille', 'centre', 't', 'lum', 'vif', 'ech', 'defil', 'nuit', 'moitie', 'ruban', 'contour', 'chaud']]]) for (const u of n) U[(P === P1 ? 'g_' : '') + u] = gl.getUniformLocation(P, u);
    return pret = true;
  };

  // Grain : bruit doux qui se répète sans couture
  const G = 128, grain = new Float32Array(G * G * 4), al = hasard(1902);
  for (let c = 0; c < 2; c++) {
    let amp = .5;
    for (let o = 0; o < 4; o++, amp *= .5) {
      await souffler();
      const n = 6 << o, R = Float32Array.from({ length: n * n }, al);
      const X = Array.from({ length: G }, (_, x) => { const f = x / G * n, i = f | 0; return [i, (i + 1) % n, doux(f - i)]; });
      for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
        const [ix, jx, sx] = X[x], [iy, jy, sy] = X[y];
        grain[(y * G + x) * 4 + c] += amp * 1.067 * mel(mel(R[iy * n + ix], R[iy * n + jx], sx), mel(R[jy * n + ix], R[jy * n + jx], sx), sy);
      }
    }
  }
  const texture = (l, h, data, rep, mip) => {
    const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, l, h, 0, gl.RGBA, data ? gl.FLOAT : gl.HALF_FLOAT, data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, rep ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    return x;
  };
  await souffler();
  const texGrain = texture(G, G, grain, true);

  // Tampons
  const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const tampon = gl.createBuffer(), cadre = gl.createFramebuffer();
  const N = particules, donnees = new Float32Array(N * 8), al2 = hasard(77), F = echantillonPhenix(N);
  await souffler();
  const parts = Array.from({ length: N }, (_, i) => ({ i, N, a: i / N, b: al2(), c: al2(), d: al2(), e: al2(), f: F[i], }));

  let W = 0, H = 0, dens = 1, texChamp, cl = 0, ch = 0, vivante = true, demande = 0;
  const souris = { x: -1e4, y: -1e4, vx: 0, vy: 0 };
  let t0 = performance.now(), t = fixe ? 7.3 : 0, sLisse = defil, sAv = defil, elan = 0, lent = 0, qualite = 1;

  function tailler() {
    ({ W, H } = etat);
    dens = Math.min(etat.dpr, W < 768 ? 1.25 : 1.5) * qualite;
    toile.width = Math.round(W * dens); toile.height = Math.round(H * dens);
    const e = W < 768 ? .5 : .42;
    cl = Math.max(64, Math.round(W * e)); ch = Math.max(64, Math.round(H * e));
    if (texChamp) gl.deleteTexture(texChamp);
    texChamp = texture(cl, ch, null, false, true);
    gl.bindFramebuffer(gl.FRAMEBUFFER, cadre);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texChamp, 0);
    commun = etapes(etat); reperes = commun.etapes; reveiller();
  }

  const A = {}, B = {}, rub = new Float32Array(24);
  let reperes = [], commun = {};
  const api = {
    // La page a changé de taille : nouveaux repères
    tailler(e) { etat = e; defil = e.scroll; tailler(); },
    defiler(y) { defil = y; reveiller(); },
    toucher(x, y) { if (fixe) return; souris.vx = borne(x - souris.x, -40, 40); souris.vy = borne(y - souris.y, -40, 40); souris.x = x; souris.y = y; },
    figer(v) { fixe = v; t0 = performance.now(); reveiller(); },
    voir(v) { vivante = v; t0 = performance.now(); if (v) reveiller(); else { cancelAnimationFrame(demande); demande = 0; } },
  };

  function image(maintenant) {
    demande = 0;
    if (!pret) { if (parallele && !gl.getProgramParameter(P2, parallele.COMPLETION_STATUS_KHR)) return reveiller(); if (!finir()) return; allumee(); }
    const dt = Math.min(.05, (maintenant - t0) / 1000); t0 = maintenant;
    if (!fixe) t += dt;
    const s = defil;
    sLisse = fixe ? s : mel(sLisse, s, 1 - Math.exp(-dt * 9));
    elan = mel(elan, borne((s - sAv) / Math.max(dt, .008) / 2600, -1, 1), .12); sAv = s;

    // Étape en cours et avancée vers la suivante
    let k = 0;
    while (k < reperes.length - 1 && sLisse >= reperes[k + 1].de) k++;
    const E = reperes[k], S = reperes[k + 1];
    let w = S ? borne((sLisse - E.a) / Math.max(1, S.de - E.a)) : 0;
    if (fixe) w = w > .5 ? 1 : 0;
    const va = E.args(s, t), vb = S ? S.args(s, t) : va, wd = doux(w);
    const mix = n => mel(E[n] ?? 0, (S || E)[n] ?? 0, wd);
    const vif = mix('vif'), ech = Math.max(2, mel(va.ech, vb.ech, wd));

    const vol = S && E.forme === 'phenix' && S.forme === 'phenix', pose = vol ? Object.fromEntries(Object.keys(va).map(n => [n, mel(va[n], vb[n] ?? va[n], wd)])) : va;
    let j = 0;
    const agit = Math.sin(Math.PI * w);
    for (const p of parts) {
      formes[E.forme](p, t, pose, A);
      let o = A;
      if (w > 0 && S && !vol) {
        formes[S.forme](p, t, vb, B);
        const u = doux(w * 1.55 - p.e * .55), v = 1 - u, tb = Math.sin(Math.PI * u) * agit;
        // Chaque particule prend son propre chemin, en volute
        const an = p.b * TAU + u * 3.2, ra = tb * (S.eparp ?? .12) * H * (.35 + p.c);
        const x0 = A.x, ux = S.cote ? doux(u * 2.2) : u, uy = S.cote ? doux((u - .38) / .62) : u, tenue = S.mince ? 1 - S.mince * borne(Math.abs(B.x - x0) / 60) * borne((S.mince < 1 ? 3.2 : 10) * Math.sin(Math.PI * u)) : 1 - tb * (S.serre || 0);
        A.x = A.x * (1 - ux) + B.x * ux + Math.cos(an) * ra; A.y = A.y * (1 - uy) + B.y * uy + Math.sin(an) * ra * .7 - tb * H * .05;
        A.r = (A.r * v + B.r * u) * tenue; A.et = A.et * v + B.et * u; A.ch = A.ch * v + B.ch * u; A.ar = A.ar * v + B.ar * u; A.po = (A.po * v + B.po * u) * (S.mince ? tenue : 1);
        let da = B.an - A.an; da -= Math.round(da / Math.PI) * Math.PI; A.an += da * u;
      }
      // Réaction au curseur
      const dx = o.x - souris.x, dy = o.y - souris.y, d2 = dx * dx + dy * dy, R = 130;
      if (d2 < R * R && d2 > 1) { const d = Math.sqrt(d2), q = (1 - d / R) ** 2; o.x += dx / d * q * 34 + souris.vx * q * .7; o.y += dy / d * q * 22 + souris.vy * q * .5; o.ch += q * .4; }
      donnees[j++] = o.x; donnees[j++] = o.y + elan * o.r * 1.4 * p.c; donnees[j++] = o.r; donnees[j++] = o.an;
      donnees[j++] = o.et; donnees[j++] = o.ch; donnees[j++] = o.ar; donnees[j++] = o.po;
    }
    souris.vx *= .9; souris.vy *= .9;

    // Passe 1 : le champ
    gl.bindFramebuffer(gl.FRAMEBUFFER, cadre); gl.viewport(0, 0, cl, ch); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(P1); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    gl.uniform2f(U.g_taille, W, H); gl.uniform1f(U.g_echelle, cl / W);
    gl.bindBuffer(gl.ARRAY_BUFFER, tampon); gl.bufferData(gl.ARRAY_BUFFER, donnees, gl.DYNAMIC_DRAW);
    const la = gl.getAttribLocation(P1, 'a'), lb = gl.getAttribLocation(P1, 'b');
    gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 4, gl.FLOAT, false, 32, 0);
    gl.enableVertexAttribArray(lb); gl.vertexAttribPointer(lb, 4, gl.FLOAT, false, 32, 16);
    gl.drawArrays(gl.POINTS, 0, N);
    gl.disableVertexAttribArray(la); gl.disableVertexAttribArray(lb);
    gl.disable(gl.BLEND);

    // Passe 2 : les aplats
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, toile.width, toile.height);
    gl.useProgram(P2);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texChamp); gl.generateMipmap(gl.TEXTURE_2D);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, texGrain); gl.activeTexture(gl.TEXTURE0);
    gl.uniform1i(U.champ, 0); gl.uniform1i(U.grain, 1);
    gl.uniform2f(U.taille, W, H); gl.uniform1f(U.t, t); gl.uniform1f(U.lum, mix('lum')); gl.uniform1f(U.chaud, mix('chaud')); gl.uniform1f(U.vif, vif); gl.uniform1f(U.ech, ech);
    gl.uniform2f(U.centre, mel(va.cx ?? va.x ?? W / 2, vb.cx ?? vb.x ?? W / 2, wd), mel(va.cy ?? va.y ?? H / 2, vb.cy ?? vb.y ?? H / 2, wd));
    gl.uniform1f(U.defil, s); gl.uniform1f(U.nuit, commun.nuit || 0); gl.uniform1f(U.contour, contour);
    gl.uniform2f(U.moitie, ...(commun.moitie || [0, 0]));
    if (commun.bord) for (let i = 0; i < 24; i++) rub[i] = commun.bord(i / 23 * H + s) / W;
    gl.uniform1fv(U.ruban, rub);
    const q = gl.getAttribLocation(P2, 'p');
    gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(q); gl.vertexAttribPointer(q, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disableVertexAttribArray(q);

    // Allège le dessin si l'appareil peine
    lent = mel(lent, dt, .05);
    if (!fixe && t > 3 && lent > .034 && qualite > .5) { qualite *= .75; lent = .016; t0 = performance.now(); tailler(); }
    if (vivante && !fixe) reveiller();
  }
  function reveiller() { if (!demande && vivante) demande = requestAnimationFrame(image); }

  tailler();
  return api;
}

// Dans un fil séparé, la page pilote la flamme par messages
if (typeof WorkerGlobalScope !== 'undefined') {
  let feu = null; const attente = [];
  onmessage = async ({ data: [n, ...x] }) => {
    if (n !== 'naitre') return feu ? feu[n]?.(...x) : attente.push([n, ...x]);
    feu = await creerFlamme({ ...x[0], allumee: () => postMessage('allumee') });
    attente.forEach(([n, ...x]) => feu?.[n]?.(...x));
  };
}
