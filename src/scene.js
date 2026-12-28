// Pièce graphique signature : les mêmes cubes changent de forme selon l'onglet. Tourne dans un Worker.
const N = 1700, TAU = Math.PI * 2;
// Hasard fixe : le dessin est toujours le même
const hasard = g => () => { g |= 0; g = g + 0x6D2B79F5 | 0; let t = Math.imul(g ^ g >>> 15, 1 | g); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// Mon renard volleyeur, tiré de l'image de mon prototype
const RENARD = `.......bbb#bbb........oooooo..|......bbbbbbbbb........oooooo.|.....bbb#bbb#bbb.......oooooo.|.....bb#bbbbbbbb.......ooooo..|.....bbbb#bbb##b.......ooooo..|.....bbbbbb#b#bb.......oooo...|.....bb#bb#bbbbb......ooooo...|......bbbb#bbbb......oooo.....|.......bbbbbbb.....ooooo......|..........b........oooo.......|..................ooo.........|..................oo..........|..................o........##.|.................oo.....###...|.................ooo...##.....|...............oooooo..#......|...............ooooooooo#####.|..............ooooooooo#######|...oo.......ooooooooooo......|...ooo.....ooooooooooo.......|....oooo...oooooooooooo.......|...ooooooooooooooooooo........|...oo#ooooooooooo.............|..ooooooooooooooo.............|..owwwwwwwooooow..............|...w....wwooowww..............|........woowww................`.split('|');

// Data : des lignes en désordre, puis 10 pays, 3 couches et 3 tables
function reseau(al) {
  const L = [], traits = [], couches = [[10, -3.2, 1.24], [6, 1.2, 1.7], [4, 5.4, 2.2], [3, 9.4, 2.7]], noeuds = couches.map(([n, x, e], c) => Array.from({ length: n }, (_, i) => { const a = i - (n - 1) / 2; return [x, a * e, Math.cos(i * 2.1 + c) * 1.5]; }));
  noeuds.forEach((col, c) => col.forEach((p, i) => { const k = c === 0 ? 2 : 3, t = c === 0 ? .3 : [0, .27, .33, .42][c], or = c === 3; for (let x = 0; x < k; x++) for (let y = 0; y < k; y++) for (let z = 0; z < k; z++) L.push({ p: [p[0] + (x - (k - 1) / 2) * t, p[1] + (y - (k - 1) / 2) * t, p[2] + (z - (k - 1) / 2) * t], s: t * .86, c: or || (c === 0 && i === 6) ? 1 : 0 }); }));
  for (let c = 0; c < 3; c++) noeuds[c].forEach((a, i) => { const B = noeuds[c + 1], j = i / (noeuds[c].length - 1) * (B.length - 1); for (const q of new Set([Math.floor(j), Math.ceil(j), Math.round(al() * (B.length - 1))])) { const b = B[q], v = b.map((w, k) => w - a[k]); traits.push(...a, ...b); const n = c === 2 ? 7 : 5; for (let k = 0; k < n; k++) L.push({ p: a, s: .1 + al() * .05, c: k === 1 ? 1 : 3, f: v, r: k / n + al() * .1 }); } });
  // À gauche, le désordre d'où tout part
  while (L.length < N) { const u = al(), a = al() * TAU, r = Math.sqrt(al()) * (3.2 + u * 3.6), x = -4.6 - u * 9.5; L.push({ p: [x, Math.sin(a) * r, Math.cos(a) * r * .8], s: .07 + al() * al() * .3, c: al() < .16 ? 1 : al() < .45 ? 3 : 0, w: -1 }); }
  return { L, traits };
}
// Game : un niveau en volume, du départ à l'arrivée
function niveau(al) {
  const plein = new Map(), cle = (x, y, z) => x + ',' + y + ',' + z, pose = (x, y, z, c = 0, o = {}) => plein.set(cle(x, y, z), { p: [x, y, z], s: .95, c, ...o });
  const chemin = new Set(), trace = (x0, z0, x1, z1) => { let x = x0, z = z0; chemin.add(x + ',' + z); while (x !== x1 || z !== z1) { if (x !== x1) x += Math.sign(x1 - x); else z += Math.sign(z1 - z); chemin.add(x + ',' + z); } };
  trace(-3, 5, -9, 5); trace(-9, 5, -9, 0); trace(-9, 0, -5, 0); trace(-5, 0, -5, -3); trace(-5, -3, 0, -3); trace(6, -3, 9, -3); trace(9, -3, 9, 0);
  const iles = [{ x: -6, z: 0, a: 7.6, b: 6.7, h: (x, z) => x < -6 && z < 3 ? 2 : z < -1 ? 3 : z < 2 && x < -3 ? 2 : 0, fond: 6.5 }, { x: 8.6, z: -1.4, a: 4.4, b: 4.3, h: () => 4, fond: 5 }];
  for (const I of iles) for (let x = -14; x < 14; x++) for (let z = -8; z < 8; z++) { const d = ((x - I.x) / I.a) ** 2 + ((z - I.z) / I.b) ** 2 + Math.sin(x * 1.7 + z * 2.3) * .06; if (d > 1) continue; const h = I.h(x, z), bas = h - Math.round((1 - d) * I.fond) - 1; for (let y = h; y >= bas; y--) pose(x, y, z, y === h ? (chemin.has(x + ',' + z) ? 1 : 0) : y > h - 2 ? 2 : 3); }
  // Les faces cachées ne servent à rien : on ne garde que les cubes visibles
  let L = [...plein.values()].filter(({ p: [x, y, z] }) => !(plein.has(cle(x + 1, y, z)) && plein.has(cle(x, y + 1, z)) && plein.has(cle(x, y, z + 1))));
  const libre = (x, y, z, c, s = .95, w = 0) => L.push({ p: [x, y, z], s, c, w });
  // Marches flottantes entre les deux îles
  [[1.6, 3.2, -3, 11], [3.4, 3.7, -3.6, 13], [5, 4, -2.6, 15]].forEach(([x, y, z, w], i) => { for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) libre(x + a * .8, y, z + b * .8, i === 1 ? 1 : 0, .76, w); });
  // Tour d'arrivée et drapeau
  for (let y = 5; y < 10; y++) for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) libre(9 + a, y, -4 + b, y === 9 ? 0 : 2); for (let y = 10; y < 14; y++) libre(9.5, y, -3.5, 0, .3); for (let a = 0; a < 4; a++) for (let b = 0; b < 3 - (a > 2); b++) libre(9.9 + a * .52, 13.6 - b * .52, -3.5, 1, .5);
  // Arbres et pièces à ramasser
  for (const [x, y, z] of [[-11, 3, -1], [-8, 3, -4], [-3, 4, -5], [-10, 1, 3], [6, 5, 1], [-1, 1, 3]]) { libre(x, y, z, 2, .4); libre(x, y + .7, z, 2, .4); for (const [a, b, c] of [[0, 1.5, 0], [.55, 1.5, 0], [-.55, 1.5, 0], [0, 1.5, .55], [0, 1.5, -.55], [0, 2.05, 0]]) libre(x + a, y + b, z + c, 0, .56); }
  for (const [x, y, z] of [[-5, 1.4, 5], [-7, 1.4, 5], [-9, 3.4, 2], [-7, 3.4, 0], [-5, 4.4, -3], [-3, 4.4, -3], [-1, 4.4, -3], [7, 5.4, -3], [9, 5.4, -1]]) libre(x, y, z, 1, .42, 12 + x);
  while (L.length < N) { const a = al() * TAU, r = 9 + al() * 9; L.push({ p: [Math.cos(a) * r, al() * 20 - 7, Math.sin(a) * r * .8], s: .05 + al() * .13, c: al() < .2 ? 1 : 2, w: -1 }); }
  return { L };
}
// Others : mon renard, une page, un écran de montage, en suspension
function formes(al) {
  const L = [], c = { o: 0, w: 2, b: 0, '#': 1 };
  RENARD.forEach((l, y) => [...l].forEach((k, x) => { if (k !== '.') for (let z = 0; z < 2; z++) { const balle = x < 16 && y < 10; L.push({ p: [(x - 15) * .5 + .5, (13 - y) * .5, (z - .5) * .5], s: .47, c: c[k], w: balle ? 13 : 11 }); } }));
  // Une page d'analyse et une lecture vidéo
  const plaque = (cx, cy, cz, l, h, w, dessin) => { for (let x = 0; x < l; x++) for (let y = 0; y < h; y++) { const k = dessin(x, h - 1 - y); if (k !== null) L.push({ p: [cx + (x - l / 2) * .36, cy + (y - h / 2) * .36, cz + x * .12], s: .33, c: k, w }); } };
  plaque(-8.8, 3.2, -1.5, 11, 15, 14, (x, y) => x === 0 || y === 0 || x === 10 || y === 14 ? 1 : y > 1 && y < 6 && x > 1 && x < 9 ? 1 : y > 7 && y % 2 && x > 1 && x < 9 - y % 3 ? 3 : 0);
  plaque(8.4, -3, 1, 15, 10, 16, (x, y) => x > 4 && x < 11 && Math.abs(y - 4.5) < (11 - x) * .58 ? 1 : 0);
  while (L.length < N) { const a = al() * TAU, r = 7 + al() * 8; L.push({ p: [Math.cos(a) * r, Math.sin(a) * r * .62, al() * 6 - 9], s: .06 + al() * al() * .34, c: al() < .4 ? 1 : al() < .7 ? 3 : 0, w: -1 }); }
  return { L };
}
const hex = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 1);
const ETATS = {
  data: { ...reseau(hasard(7)), pal: ['#101010', '#e3061f', '#8c8c8c', '#a9a9a9'].map(hex), fond: hex('#ffffff'), lacet: -.42, tangage: .16, rayon: 11.5, cible: [.5, 0, 0] },
  jeu: { ...niveau(hasard(11)), pal: ['#ffffff', '#ff1f35', '#6d6d72', '#3a3a3e'].map(hex), fond: hex('#000000'), lacet: -.62, tangage: .56, rayon: 13.2, cible: [.6, 2.2, -1] },
  autres: { ...formes(hasard(23)), pal: ['#ffffff', '#0a0a0a', '#ffc9cd', '#8d0011'].map(hex), fond: hex('#e3061f'), lacet: -.3, tangage: .1, rayon: 10.2, cible: [0, .2, 0] },
};
const VS = `#version 300 es
precision highp float;
in vec3 aV, aN; in vec4 aP0, aF0, aP1, aF1; in vec4 aC;
uniform float uT, uM, uX; uniform vec3 uP0[4], uP1[4], uFond; uniform mat4 uV; uniform vec4 uCam; uniform vec2 uS; uniform float uR;
out vec3 vC;
vec3 place(vec4 p, vec4 f, float r) {
  vec3 q = p.xyz;
  if (dot(f.xyz, f.xyz) > .001) q += f.xyz * fract(uT * .055 + r);
  if (f.w > 5.) q.y += sin(uT * .9 + f.w * 1.7) * .22;
  if (f.w < 0.) q += .45 * sin(vec3(uT * .31 + r * 40., uT * .27 + r * 71., uT * .23 + r * 97.));
  return q;
}
mat3 tourne(vec3 a, float t) { float s = sin(t), c = cos(t), k = 1. - c; return mat3(c + a.x*a.x*k, a.x*a.y*k + a.z*s, a.x*a.z*k - a.y*s, a.y*a.x*k - a.z*s, c + a.y*a.y*k, a.y*a.z*k + a.x*s, a.z*a.x*k + a.y*s, a.z*a.y*k - a.x*s, c + a.z*a.z*k); }
void main() {
  float d = clamp(uM * 1.45 - aC.z * .45, 0., 1.), m = d * d * (3. - 2. * d);
  vec3 a = place(aP0, aF0, aC.w), b = place(aP1, aF1, aC.w), q = mix(a, b, m);
  float bosse = m * (1. - m) * 4.; q += normalize(vec3(sin(aC.z * 91.), cos(aC.z * 57.), sin(aC.z * 33.))) * bosse * 1.6;
  float ech = mix(aP0.w, aP1.w, m), libre = mix(step(aF0.w, -.5), step(aF1.w, -.5), m);
  mat3 R = tourne(normalize(vec3(sin(aC.z * 17.), cos(aC.z * 29.), .4)), bosse * 2.5 + libre * (aC.z * 6.28 + uT * .25));
  vec3 n = R * aN; vec4 p = uV * vec4(q + R * aV * ech, 1.);
  // Les cubes s'écartent doucement de la souris
  vec2 e = p.xy / p.w - uS; e.x *= uR; float f = exp(-dot(e, e) * 26.) * uX; p.xy += normalize(e + 1e-4) * vec2(1. / uR, 1.) * f * .055 * p.w;
  vec3 base = mix(uP0[int(aC.x)], uP1[int(aC.y)], m); float l = n.y * .42 + n.x * -.2 + n.z * .34, clair = dot(base, vec3(.3, .59, .11));
  vec3 c = base * (.68 + l * .62) + (1. - clair) * .09 * max(l + .25, 0.);
  vC = mix(c, uFond, clamp((p.w - uCam.x) * uCam.y, 0., .82)); gl_Position = p;
}`;
const FS = `#version 300 es
precision mediump float; in vec3 vC; out vec4 o; void main() { o = vec4(vC, 1.); }`;
const VT = `#version 300 es
in vec3 aL; uniform mat4 uV; void main() { gl_Position = uV * vec4(aL, 1.); }`;
const FT = `#version 300 es
precision mediump float; uniform vec4 uC; out vec4 o; void main() { o = uC; }`;

export class Scene {
  constructor(toile, { reduit = false, etat = 'data', densite = 1 } = {}) {
    const gl = this.gl = toile.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power' }); if (!gl) throw new Error('WebGL2 absent');
    Object.assign(this, { toile, reduit, densite, de: 'depart', vers: etat, m: reduit ? 1 : 0, souris: [9, 9], but: [9, 9], force: 0, cadre: [.5, .5, .4], t0: 0, visible: true });
    const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.linkProgram(p); return p; };
    this.p = prog(VS, FS); this.q = prog(VT, FT); this.u = new Proxy({}, { get: (c, k) => c[k] ??= gl.getUniformLocation(this.p, k) }); this.a = k => gl.getAttribLocation(this.p, k);
    // Un cube : 36 sommets, 6 normales
    const V = [], faces = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]]]; for (const [n, u, v] of faces) for (const s of [1, -1]) for (const [a, b] of s > 0 ? [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]] : [[-1, -1], [1, 1], [1, -1], [-1, -1], [-1, 1], [1, 1]]) { for (let k = 0; k < 3; k++) V.push((n[k] * s + u[k] * a + v[k] * b) / 2); V.push(...n.map(x => x * s)); }
    this.cube = this.tampon(new Float32Array(V)); this.b = {}; const al = hasard(99);
    // Les cubes gardent leur rang d'une forme à l'autre, de gauche à droite
    for (const [k, e] of Object.entries(ETATS)) { const L = e.L.slice(0, N).map(o => [o, o.p[0] + al() * 5]).sort((a, b) => a[1] - b[1]).map(o => o[0]), f = new Float32Array(N * 9); L.forEach((o, i) => { f.set([...o.p, o.s, ...(o.f || [0, 0, 0]), o.w || 0, o.c], i * 9); }); this.b[k] = { f, t: this.tampon(f), r: L.map(o => o.r) }; }
    const f = new Float32Array(this.b[etat].f); for (let i = 0; i < N; i++) f.set([al() * 34 - 17, al() * 20 - 10, al() * 14 - 7, .08 + al() * .2, 0, 0, 0, -1, f[i * 9 + 8]], i * 9); this.b.depart = { f, t: this.tampon(f) }; ETATS.depart = { ...ETATS[etat] };
    this.traits = this.tampon(new Float32Array(ETATS.data.traits)); this.nt = ETATS.data.traits.length / 3; this.c = gl.createBuffer(); this.couleurs(); this.camera = this.cam(etat); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
  }
  tampon(d) { const g = this.gl, b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, d, g.STATIC_DRAW); return b; }
  cam(k) { const e = ETATS[k]; return [e.lacet, e.tangage, e.rayon, ...e.cible, ...e.fond]; }
  couleurs() { const al = hasard(5), A = this.b[this.de], B = this.b[this.vers], d = new Float32Array(N * 4); for (let i = 0; i < N; i++) d.set([A.f[i * 9 + 8], B.f[i * 9 + 8], al(), B.r?.[i] ?? A.r?.[i] ?? al()], i * 4); const g = this.gl; g.bindBuffer(g.ARRAY_BUFFER, this.c); g.bufferData(g.ARRAY_BUFFER, d, g.DYNAMIC_DRAW); }
  taille(l, h, dpr) { this.l = l; this.h = h; this.toile.width = Math.round(l * dpr); this.toile.height = Math.round(h * dpr); }
  va(k) { if (k === this.vers) return; this.de = this.vers; this.vers = k; this.m = this.reduit ? 1 : 0; this.couleurs(); }
  dessine(ms) {
    const g = this.gl, dt = Math.min(.05, (ms - this.t0) / 1000 || 0); this.t0 = ms; const T = this.reduit ? 12 : ms / 1000; this.m = Math.min(1, this.m + dt / .8);
    const v = 1 - Math.exp(-dt * 4), C = this.cam(this.vers); this.camera = this.reduit ? C : this.camera.map((x, i) => x + (C[i] - x) * (1 - Math.exp(-dt * 6))); this.souris = this.souris.map((x, i) => x + (this.but[i] - x) * v); this.force += ((this.but[0] < 5 ? 1 : 0) - this.force) * v; if (this.but[0] > 5 && this.force < .01) this.souris = [9, 9]; else if (this.souris[0] > 5) this.souris = [...this.but];
    const [la, ta, ra, cx, cy, cz, ...fond] = this.camera, sx = this.force * Math.max(-1, Math.min(1, this.souris[0])), sy = this.force * Math.max(-1, Math.min(1, this.souris[1])), ya = la + sx * .16 + (this.reduit ? 0 : Math.sin(T * .16) * .06), pi = ta - sy * .1;
    // La scène se cale dans le cadre que la page lui donne
    const W = this.l, H = this.h, [fx, fy, fr] = this.cadre, foc = 2.6, dist = ra * foc / (fr * 2), D = Math.max(dist, 1), ca = Math.cos(ya), sa = Math.sin(ya), cp = Math.cos(pi), sp = Math.sin(pi), R = [[ca, 0, sa], [sa * sp, cp, -ca * sp], [-sa * cp, sp, ca * cp]], asp = W / H, near = .1, far = D * 4, ox = fx * 2 - 1, oy = 1 - fy * 2;
    const M = new Float32Array(16), t = R.map((r, i) => -(r[0] * cx + r[1] * cy + r[2] * cz) - (i === 2 ? D : 0)), P = (i, j) => j < 3 ? R[i][j] : t[i];
    for (let j = 0; j < 4; j++) { M[j * 4] = foc / asp * P(0, j) - ox * P(2, j); M[j * 4 + 1] = foc * P(1, j) - oy * P(2, j); M[j * 4 + 2] = -(far + near) / (far - near) * P(2, j) - (j === 3 ? 2 * far * near / (far - near) : 0); M[j * 4 + 3] = -P(2, j); }
    g.viewport(0, 0, this.toile.width, this.toile.height); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
    const part = this.vers === 'data' ? this.m : this.de === 'data' ? 1 - this.m : 0;
    if (part > .02) { g.useProgram(this.q); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); const o = .34 * part ** 3; g.uniformMatrix4fv(g.getUniformLocation(this.q, 'uV'), false, M); g.uniform4f(g.getUniformLocation(this.q, 'uC'), 0, 0, 0, o); const i = g.getAttribLocation(this.q, 'aL'); g.bindBuffer(g.ARRAY_BUFFER, this.traits); g.enableVertexAttribArray(i); g.vertexAttribPointer(i, 3, g.FLOAT, false, 0, 0); g.vertexAttribDivisor(i, 0); g.drawArrays(g.LINES, 0, this.nt); g.disableVertexAttribArray(i); g.disable(g.BLEND); }
    g.useProgram(this.p); const u = this.u, lie = (n, b, k, pas, dec, div) => { const i = this.a(n); if (i < 0) return; g.bindBuffer(g.ARRAY_BUFFER, b); g.enableVertexAttribArray(i); g.vertexAttribPointer(i, k, g.FLOAT, false, pas * 4, dec * 4); g.vertexAttribDivisor(i, div); };
    lie('aV', this.cube, 3, 6, 0, 0); lie('aN', this.cube, 3, 6, 3, 0); lie('aP0', this.b[this.de].t, 4, 9, 0, 1); lie('aF0', this.b[this.de].t, 4, 9, 4, 1); lie('aP1', this.b[this.vers].t, 4, 9, 0, 1); lie('aF1', this.b[this.vers].t, 4, 9, 4, 1); lie('aC', this.c, 4, 4, 0, 1);
    g.uniform1f(u.uT, T); g.uniform1f(u.uM, this.m); g.uniform1f(u.uX, this.force); g.uniform1f(u.uR, asp); g.uniform2f(u.uS, this.souris[0], this.souris[1]); g.uniform3fv(u.uFond, fond); g.uniform4f(u.uCam, D + ra * .1, .5 / ra, 0, 0); g.uniformMatrix4fv(u.uV, false, M); g.uniform3fv(u['uP0[0]'], ETATS[this.de].pal.flat()); g.uniform3fv(u['uP1[0]'], ETATS[this.vers].pal.flat());
    g.drawArraysInstanced(g.TRIANGLES, 0, 36, N);
  }
}
// Le Worker reçoit la toile, puis de simples messages
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) {
  let s, actif = true, attente = 0; const image = t => { attente = 0; if (!s?.l) return; s.dessine(t); if (actif && !s.reduit) suite(); }, suite = () => { attente ||= requestAnimationFrame(image); };
  self.onmessage = ({ data: d }) => {
    if (d.toile) { try { s = new Scene(d.toile, d); } catch (e) { self.postMessage({ echec: String(e.message) }); return; } self.postMessage({ pret: true }); }
    if (!s) return; if (d.taille) s.taille(...d.taille); if (d.cadre) s.cadre = d.cadre; if (d.etat) s.va(d.etat); if (d.souris) s.but = d.souris; if ('actif' in d) actif = d.actif; if (actif || d.taille || d.etat) suite();
  };
}
