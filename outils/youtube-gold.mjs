// Rejoue hors d'AWS les règles Silver et Gold du projet YouTube : node outils/youtube-gold.mjs <dossier des CSV>
import fs from 'node:fs'; import path from 'node:path';
const D = process.argv[2], PAYS = ['ca', 'gb', 'us', 'in'];
// Lecteur CSV : guillemets doublés et retours à la ligne compris
function* lignes(t) { let c = '', l = [], q = false; for (let i = 0; i < t.length; i++) { const x = t[i]; if (q) { if (x === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += x; } else if (x === '"') q = true; else if (x === ',') { l.push(c); c = ''; } else if (x === '\n') { l.push(c.replace(/\r$/, '')); yield l; l = []; c = ''; } else c += x; } if (c || l.length) { l.push(c); yield l; } }
const R = { pays: {}, categories: {}, categories_video_unique: {}, chaines: {} }; let brut = 0, propre = 0, jours = new Set(), groupes = { channel: 0, category: new Set(), trending: new Set() };
// Même règle que le job Gold : une seule table de catégories, tous pays confondus
const noms = {}; for (const f of fs.readdirSync(D).filter(f => f.endsWith('_category_id.json'))) for (const i of JSON.parse(fs.readFileSync(path.join(D, f), 'utf8')).items) noms[i.id] ??= i.snippet.title;
for (const r of PAYS) {
  const it = lignes(fs.readFileSync(path.join(D, r.toUpperCase() + 'videos.csv'), 'utf8')), tete = it.next().value, k = n => tete.indexOf(n), S = new Map(); let n = 0;
  for (const l of it) { if (l.length !== tete.length) continue; n++; const id = l[k('video_id')]; if (!id) continue; S.set(id + '|' + l[k('trending_date')], l); }
  const cat = {}, ch = {}; let tot = 0; const jr = new Set();
  for (const l of S.values()) { const v = +l[k('views')] || 0, j = l[k('trending_date')], c = noms[l[k('category_id')]] || 'Unknown', t = l[k('channel_title')]; tot += v; jr.add(j); jours.add(j); (cat[c] ??= { v: 0, n: 0 }).v += v; cat[c].n++; (ch[t] ??= { v: 0, n: 0, d: new Set() }).v += v; ch[t].n++; ch[t].d.add(l[k('video_id')]); groupes.category.add(r + j + c); groupes.trending.add(r + j); }
  brut += n; propre += S.size; groupes.channel += Object.keys(ch).length;
  // Contre-épreuve : chaque vidéo comptée une seule fois, à son maximum de vues
  const max = new Map(), uni = {}; let tu = 0; for (const l of S.values()) { const v = +l[k('views')] || 0, id = l[k('video_id')], o = max.get(id); if (!o || v > o.v) max.set(id, { v, c: noms[l[k('category_id')]] || 'Unknown' }); }
  for (const o of max.values()) { uni[o.c] = (uni[o.c] || 0) + o.v; tu += o.v; }
  R.categories_video_unique[r] = Object.entries(uni).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([c, v]) => [c, +(v / tu * 100).toFixed(1)]);
  R.pays[r] = { brut: n, propre: S.size, jours: jr.size, vues: tot };
  R.categories[r] = Object.entries(cat).sort((a, b) => b[1].v - a[1].v).slice(0, 4).map(([c, x]) => [c, +(x.v / tot * 100).toFixed(1), x.n]);
  R.chaines[r] = Object.entries(ch).sort((a, b) => b[1].v - a[1].v).slice(0, 3).map(([c, x]) => [c, x.v, x.n, x.d.size]);
}
const iso = [...jours].map(j => { const [a, d, m] = j.split('.'); return `20${a}-${m}-${d}`; }).sort();
console.log(JSON.stringify({ brut, propre, doublons: brut - propre, du: iso[0], au: iso.at(-1), jours: jours.size, lignes_gold: { channel_analytics: groupes.channel, category_analytics: groupes.category.size, trending_analytics: groupes.trending.size }, ...R }, null, 1));
