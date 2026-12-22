// Bake the Respiratory Atlas model from BodyParts3D: airways, larynx, pulmonary vessels, heart, great
// vessels, diaphragm and rib cage, plus lungs grown from the real bronchial tree inside the rib cage.
// usage: node bake.js <bp3d dir> <out.b64>      (bp3d dir holds obj/ and names.tsv: "FJxxxx<TAB>English name")
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const { weld, simplify } = require('./qem.js');
const DIR = process.argv[2], OUT = process.argv[3];
const t00 = Date.now(), log = (...a) => console.log(((Date.now() - t00) / 1000).toFixed(1).padStart(6) + 's', ...a);

/* ---------- element index ---------- */
const pick = re => byRe(re).map(e => elem(e.f));
const NAMES = fs.readFileSync(path.join(DIR, 'names.tsv'), 'utf8').trim().split('\n').map(l => l.split('\t'));
const byRe = re => NAMES.filter(([, n]) => re.test(n)).map(([f, n]) => ({ f, n }));
function readObj(f) {
  const t = fs.readFileSync(path.join(DIR, 'obj', f + '.obj'), 'utf8').split('\n'), P = [], I = [];
  for (const l of t) {
    if (l.startsWith('v ')) { const s = l.split(/\s+/); P.push(+s[1] / 1000, +s[3] / 1000, -s[2] / 1000); }   // mm (x, y back, z up) → m (x, y up, z front)
    else if (l.startsWith('f ')) { const s = l.trim().split(/\s+/).slice(1).map(x => parseInt(x, 10) - 1); for (let k = 1; k + 1 < s.length; k++) I.push(s[0], s[k], s[k + 1]); }
  }
  let vol = 0;
  for (let k = 0; k < I.length; k += 3) { const a = 3 * I[k], b = 3 * I[k + 1], c = 3 * I[k + 2]; vol += P[a] * (P[b + 1] * P[c + 2] - P[b + 2] * P[c + 1]) - P[a + 1] * (P[b] * P[c + 2] - P[b + 2] * P[c]) + P[a + 2] * (P[b] * P[c + 1] - P[b + 1] * P[c]); }
  if (vol < 0) for (let k = 0; k < I.length; k += 3) { const t = I[k + 1]; I[k + 1] = I[k + 2]; I[k + 2] = t; }
  return { P, I };
}
const cache = new Map();
const elem = f => { if (!cache.has(f)) { const m = readObj(f); cache.set(f, weld(Float64Array.from(m.P), Uint32Array.from(m.I), 1e-7)); } return cache.get(f); };
const verts = m => { const r = []; for (let i = 0; i < m.pos.length; i += 3) r.push([m.pos[i], m.pos[i + 1], m.pos[i + 2]]); return r; };
const mean = V => { const c = [0, 0, 0]; for (const v of V) for (let k = 0; k < 3; k++) c[k] += v[k] / V.length; return c; };
const bbox = V => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const v of V) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], v[k]); hi[k] = Math.max(hi[k], v[k]); } return [lo, hi]; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
function merge(list) {
  const P = [], I = []; for (const m of list) { const o = P.length / 3; for (const v of m.pos) P.push(v); for (const i of m.idx) I.push(i + o); }
  return { pos: Float64Array.from(P), idx: Uint32Array.from(I) };
}
/* keep only triangles whose centre passes keep(c) */
function crop(m, keep) {
  const I = [];
  for (let t = 0; t < m.idx.length; t += 3) {
    const c = [0, 1, 2].map(k => (m.pos[3 * m.idx[t] + k] + m.pos[3 * m.idx[t + 1] + k] + m.pos[3 * m.idx[t + 2] + k]) / 3);
    if (keep(c)) I.push(m.idx[t], m.idx[t + 1], m.idx[t + 2]);
  }
  return { pos: m.pos, idx: Uint32Array.from(I) };
}
/* principal axis of points: centre, direction and the two ends of the extent */
function pca(V) {
  const c = mean(V), C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (const v of V) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) C[i][j] += (v[i] - c[i]) * (v[j] - c[j]);
  let a = [1, 0.7, 0.4];
  for (let it = 0; it < 60; it++) { const b = [0, 1, 2].map(i => C[i][0] * a[0] + C[i][1] * a[1] + C[i][2] * a[2]); const l = Math.hypot(...b) || 1; a = b.map(x => x / l); }
  let lo = 1e9, hi = -1e9; for (const v of V) { const s = (v[0] - c[0]) * a[0] + (v[1] - c[1]) * a[1] + (v[2] - c[2]) * a[2]; lo = Math.min(lo, s); hi = Math.max(hi, s); }
  return { c, a, p0: c.map((x, k) => x + a[k] * lo), p1: c.map((x, k) => x + a[k] * hi), len: hi - lo };
}
function area(m) { let A = 0; const p = m.pos, I = m.idx; for (let t = 0; t < I.length; t += 3) { const a = 3 * I[t], b = 3 * I[t + 1], c = 3 * I[t + 2]; const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2]; A += Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / 2; } return A; }
const clampI = (v, a, b) => v < a ? a : v > b ? b : v;

/* ---------- airway elements: lobe and side from the name ---------- */
const AIR = byRe(/^(Trachea|Right main bronchus proper|Left main bronchus|.*(segmental|lingular) bronchial tree.*)$/i);
function lobeOf(n) {
  if (/^Trachea/.test(n)) return 'T';
  if (/main bronchus/.test(n)) return /^Right/.test(n) ? 'RM' : 'LM';
  if (/^Right (apical|posterior|anterior) segmental/.test(n)) return 'R0';
  if (/^(Lateral|Medial) segmental/.test(n)) return 'R1';
  if (/^Right (superior|medial basal|anterior basal|lateral basal|posterior basal)/.test(n)) return 'R2';
  if (/^(Left (apical|posterior|anterior) segmental|Superior lingular|Inferior lingular)/.test(n)) return 'L0';
  if (/^Left (superior|medial basal|anterior basal|lateral basal|posterior basal)/.test(n)) return 'L2';
  return '?';
}
for (const e of AIR) { e.lobe = lobeOf(e.n); e.m = elem(e.f); e.V = verts(e.m); e.ax = pca(e.V); e.r = area(e.m) / (2 * Math.PI * Math.max(0.004, e.ax.len)); }
log('airway elements', AIR.length, 'unknown lobes', AIR.filter(e => e.lobe === '?').map(e => e.n));
const TRACHEA = AIR.find(e => e.lobe === 'T');
const TV = TRACHEA.V, tLo = Math.min(...TV.map(v => v[1]));
const CARINA_M = mean(TV.filter(v => v[1] < tLo + 0.006));
/* model space: carina → (0, 1.3, −0.02), ×5.6 (1 unit ≈ 18 cm) */
const S = 5.6, C0 = [0, 1.3, -0.02];
const toM = v => [(v[0] - CARINA_M[0]) * S + C0[0], (v[1] - CARINA_M[1]) * S + C0[1], (v[2] - CARINA_M[2]) * S + C0[2]];
const r4 = a => a.map(x => Math.round(x * 1e4) / 1e4);

/* ---------- airway graph: each element hangs from the element whose far end is nearest its near end ---------- */
{
  const T = TRACHEA, top = T.ax.p0[1] > T.ax.p1[1] ? T.ax.p0 : T.ax.p1;
  T.prox = top; T.dist = CARINA_M; T.gen = 0;
  const done = [T], rest = AIR.filter(e => e !== T);
  while (rest.length) {
    let best = null;
    for (const e of rest) for (const [pe, de] of [[e.ax.p0, e.ax.p1], [e.ax.p1, e.ax.p0]]) for (const d of done) {
      // main bronchi hang from the trachea; a lobe's branches from its main bronchus or each other
      const mainE = e.lobe === 'RM' || e.lobe === 'LM';
      if (mainE ? d.lobe !== 'T' : !(d.lobe === e.lobe || d.lobe === e.lobe[0] + 'M')) continue;
      const dd = dist(pe, d.dist);
      if (!best || dd < best.dd) best = { e, pe, de, d, dd };
    }
    const { e, pe, de, d } = best;
    e.prox = pe; e.dist = de; e.parentE = d; e.gen = d.gen + 1; done.push(e); rest.splice(rest.indexOf(e), 1);
  }
  AIR.forEach((e, i) => e.i = i);
}
const MAXG = Math.max(...AIR.map(e => e.gen));
log('airway generations', MAXG);

/* ---------- other meshes ---------- */
const PA_ALL = byRe(/(pulmonary artery|pulmonary trunk|segmental artery|lingular artery|basal artery|lobar artery|subsegmental artery)/i).filter(e => !/bronchial/i.test(e.n));
const PV_ALL = byRe(/(pulmonary vein|segmental vein|lingular vein|basal vein|intrapulmonary vein|subsegmental vein|lobar vein)/i).filter(e => !/bronchial/i.test(e.n));
{ // only vessels in the chest (some vein names, e.g. "basal vein", also exist in the brain)
  const ribBox = bbox([...pick(/^(Right|Left) (first|twelfth) rib$/i)].flatMap(verts));
  const inChest = e => { const c = mean(verts(elem(e.f))); return c[1] > ribBox[0][1] - 0.02 && c[1] < ribBox[1][1] + 0.03 && Math.abs(c[0]) < 0.2; };
  for (const L of [PA_ALL, PV_ALL]) { const keep = L.filter(inChest); log('dropped outside chest', L.length - keep.length, L.filter(e => !inChest(e)).map(e => e.n).slice(0, 5)); L.length = 0; L.push(...keep); }
}
log('PA elements', PA_ALL.length, 'PV elements', PV_ALL.length);
const centralPA = e => /^(Pulmonary trunk|Right pulmonary artery|Left pulmonary artery)$/i.test(e.n);
const centralPV = e => /^(Right|Left) (superior|inferior) pulmonary vein$/i.test(e.n);
const sideOf = m => mean(verts(m))[0] > 0 ? 'L' : 'R';

const M = {};
const put = (id, m, part, layer, extra = {}) => { if (m && m.idx.length) M[id] = { m, part, layer, ...extra }; else log('EMPTY', id); };
function airMesh(list) {
  const m = merge(list.map(e => e.m)), n = m.pos.length / 3, aT = new Float32Array(n), aR = new Float32Array(n); let o = 0;
  for (const e of list) { const k = e.m.pos.length / 3; aT.fill(e.gen / MAXG, o, o + k); aR.fill(e.r * S, o, o + k); o += k; }
  m.aT = aT; m.aR = aR; return m;
}
put('trachea', airMesh([TRACHEA]), 'trachea', '');
put('bronchusR', airMesh(AIR.filter(e => e.lobe === 'RM')), 'bronchi', '');
put('bronchusL', airMesh(AIR.filter(e => e.lobe === 'LM')), 'bronchi', '');
for (const sd of ['R', 'L']) {
  put('lobar' + sd, airMesh(AIR.filter(e => e.lobe[0] === sd && e.lobe.length === 2 && e.gen <= 2)), 'bronchi', '', { tree: sd });
  put('tree' + sd, airMesh(AIR.filter(e => e.lobe[0] === sd && e.lobe.length === 2 && e.gen > 2)), 'bronchioles', '', { tree: sd });
}
put('paC', merge(PA_ALL.filter(centralPA).map(e => elem(e.f))), 'pulmArtery', 'heart');
put('pvC', merge(PV_ALL.filter(centralPV).map(e => elem(e.f))), 'pulmVein', 'heart');
for (const sd of ['R', 'L']) {
  put('pa' + sd, merge(PA_ALL.filter(e => !centralPA(e)).map(e => elem(e.f)).filter(m => sideOf(m) === sd)), 'pulmArtery', 'vessels', { tree: sd });
  put('pv' + sd, merge(PV_ALL.filter(e => !centralPV(e)).map(e => elem(e.f)).filter(m => sideOf(m) === sd)), 'pulmVein', 'vessels', { tree: sd });
}
const H = {};
for (const [id, re, part] of [['RA', /^Wall of right atrium$/i, 'rightAtrium'], ['RV', /^Wall of right ventricle$/i, 'rightVentricle'], ['LA', /^Wall of left atrium$/i, 'leftAtrium'], ['LV', /^Wall of left ventricle$/i, 'leftVentricle']]) {
  const list = pick(re); if (!list.length) { log('MISSING heart', id); continue; }
  H[id] = merge(list); put(id, H[id], part, 'heart');
}
{ // the ventricles share one wall: give each triangle to the ventricle whose cavity is nearer
  const W = merge(pick(/^Wall of ventricle$/i)), cav = { RV: verts(merge(pick(/^Cavity of right ventricle$/i))), LV: verts(merge(pick(/^Cavity of left ventricle$/i))) };
  const grid = {}, cs = 0.006, key = (x, y, z) => Math.floor(x / cs) + ',' + Math.floor(y / cs) + ',' + Math.floor(z / cs);
  for (const k in cav) { grid[k] = new Map(); for (const v of cav[k]) { const q = key(...v); if (!grid[k].has(q)) grid[k].set(q, []); grid[k].get(q).push(v); } }
  const near = (k, c) => { let d = 1e9; for (let r = 1; r <= 6 && d > 1e8; r++) for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) for (let dz = -r; dz <= r; dz++) for (const v of grid[k].get(key(c[0] + dx * cs, c[1] + dy * cs, c[2] + dz * cs)) || []) d = Math.min(d, dist(v, c)); return d; };
  for (const k of ['RV', 'LV']) { H[k] = crop(W, c => (near('RV', c) < near('LV', c)) === (k === 'RV')); put(k, H[k], k === 'RV' ? 'rightVentricle' : 'leftVentricle', 'heart'); }
}
put('coronary', merge(pick(/coronary artery|interventricular (branch|artery)|ventricular branch of right coronary|septal branch|conus branch/i)), 'heart', 'heart');
put('cardiacV', merge(pick(/cardiac vein|interventricular vein|vein of left ventricle/i)), 'heart', 'heart');
const heartV = Object.values(H).flatMap(verts), [hLo] = bbox(heartV);
const AO = merge(pick(/^(Ascending aorta|Arch of aorta|Descending aorta|Descending thoracic aorta|Thoracic aorta)$/i));
put('aorta', crop(AO, c => c[1] > hLo[1] - 0.02), 'heart', 'heart');
const SVC = merge(pick(/^Superior vena cava$/i));
put('svc', SVC, 'heart', 'heart');
put('ivc', crop(merge(pick(/^Inferior vena cava$/i)), c => c[1] > hLo[1] - 0.05), 'heart', 'heart');
put('thyroidC', merge(pick(/^Thyroid cartilage$/i)), 'larynx', '');
put('cricoidC', merge(pick(/^Cricoid cartilage$/i)), 'larynx', '');
put('arytenoid', merge(pick(/^(Right|Left) arytenoid cartilage$/i)), 'larynx', '');
put('epiglottis', merge(pick(/^Epiglottis$/i)), 'epiglottis', '');
const VOCAL = pick(/^(Right|Left) vocal ligament$/i);
const DIA = merge(pick(/^Diaphragm$/i)); put('diaphragm', DIA, 'diaphragm', 'body');
const ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];
const RIBS = pick(new RegExp(`^(Right|Left) (${ORD.join('|')}) rib$`, 'i'));
const CC = pick(new RegExp(`^(Right|Left) (${ORD.join('|')}) costal cartilage$`, 'i'));
const STERN = pick(/^(Manubrium|Body of sternum|Xiphoid process)$/i);
const TVERT = pick(new RegExp(`^(${ORD.join('|')}) thoracic vertebra$`, 'i'));
put('ribs', merge(RIBS), 'ribs', 'body'); put('costal', merge(CC), 'ribs', 'body'); put('sternum', merge(STERN), 'ribs', 'body'); put('spine', merge(TVERT), 'ribs', 'body');
log('ribs', RIBS.length, 'cartilages', CC.length, 'sternum', STERN.length, 'vertebrae', TVERT.length, 'vocal', VOCAL.length);
const ESO = merge(pick(/^Esophagus$/i));

/* ---------- lungs grown from the bronchial tree ---------- */
const LUNGS = {};
{
  const h = 0.0025;
  const ribV = [...RIBS, ...CC, ...STERN, ...TVERT].flatMap(verts), [rlo, rhi] = bbox(ribV);
  const lo = [rlo[0] - 0.01, verts(DIA).reduce((m, v) => Math.min(m, v[1]), 1e9) - 0.01, rlo[2] - 0.01], hi = [rhi[0] + 0.01, rhi[1] + 0.04, rhi[2] + 0.01];
  const nx = Math.ceil((hi[0] - lo[0]) / h) + 1, ny = Math.ceil((hi[1] - lo[1]) / h) + 1, nz = Math.ceil((hi[2] - lo[2]) / h) + 1, N = nx * ny * nz;
  const id = (i, j, k) => i + nx * (j + ny * k), vox = v => [Math.round((v[0] - lo[0]) / h), Math.round((v[1] - lo[1]) / h), Math.round((v[2] - lo[2]) / h)];
  const inG = (i, j, k) => i >= 0 && j >= 0 && k >= 0 && i < nx && j < ny && k < nz;
  log('lung grid', nx, ny, nz);
  const blocked = new Uint8Array(N), why = new Uint8Array(N); let WHY = 1;
  function blockAround(V, r) {
    const R = Math.ceil(r / h), R2 = (r / h) ** 2;
    for (const v of V) { const [ci, cj, ck] = vox(v); for (let dk = -R; dk <= R; dk++) for (let dj = -R; dj <= R; dj++) for (let di = -R; di <= R; di++) { if (di * di + dj * dj + dk * dk > R2) continue; const i = ci + di, j = cj + dj, k = ck + dk; if (inG(i, j, k)) { blocked[id(i, j, k)] = 1; why[id(i, j, k)] = WHY; } } }
  }
  /* points spread over a mesh's triangles, no further apart than step */
  const dense = (m, step) => { const V = verts(m), out = []; for (let t = 0; t < m.idx.length; t += 3) { const a = V[m.idx[t]], b = V[m.idx[t + 1]], c = V[m.idx[t + 2]]; const n = Math.max(1, Math.ceil(Math.max(dist(a, b), dist(b, c), dist(a, c)) / step)); for (let u = 0; u <= n; u++) for (let w = 0; w <= n - u; w++) { const s = u / n, q = w / n; out.push([0, 1, 2].map(k => a[k] * (1 - s - q) + b[k] * s + c[k] * q)); } } return out; };
  const mediast = [...Object.values(H), AO, SVC, ESO, TRACHEA.m, ...AIR.filter(e => e.lobe === 'RM' || e.lobe === 'LM').map(e => e.m), ...PA_ALL.filter(centralPA).map(e => elem(e.f)), ...PV_ALL.filter(centralPV).map(e => elem(e.f))];
  for (const m of mediast) blockAround(dense(m, h), 0.004);
  WHY = 2;
  for (const m of [...RIBS, ...CC, ...STERN, ...TVERT]) blockAround(dense(m, h), 0.003);
  log('blocked surfaces');
  const dmap = new Float32Array(nx * nz).fill(-1e9);
  for (const v of dense(DIA, h)) { const [i, , k] = vox(v); for (let dk = -1; dk <= 1; dk++) for (let di = -1; di <= 1; di++) { const ii = i + di, kk = k + dk; if (ii >= 0 && kk >= 0 && ii < nx && kk < nz) dmap[ii + nx * kk] = Math.max(dmap[ii + nx * kk], v[1]); } }
  // inside the rib cage: per 1 cm slab, the convex hull (in x, z) of the ribs, cartilages, sternum and spine there
  const SL = Math.ceil((rhi[1] - rlo[1]) / 0.01) + 1, hulls = [];
  const slabPts = Array.from({ length: SL }, () => []);
  for (const v of ribV) { const s0 = Math.floor((v[1] - rlo[1]) / 0.01); for (let s = s0 - 1; s <= s0 + 1; s++) if (s >= 0 && s < SL) slabPts[s].push([v[0], v[2]]); }
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  for (let s = 0; s < SL; s++) {
    const P = slabPts[s].sort((a, b) => a[0] - b[0] || a[1] - b[1]); if (P.length < 3) { hulls.push(null); continue; }
    const lower = [], upper = [];
    for (const p of P) { while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop(); lower.push(p); }
    for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop(); upper.push(p); }
    hulls.push(lower.slice(0, -1).concat(upper.slice(0, -1)));
  }
  /* signed distance inside a convex polygon (counter-clockwise): positive inside */
  const inside = (H, x, z) => { let d = 1e9; for (let i = 0; i < H.length; i++) { const a = H[i], b = H[(i + 1) % H.length], ex = b[0] - a[0], ez = b[1] - a[1], l = Math.hypot(ex, ez) || 1; d = Math.min(d, (ex * (z - a[1]) - ez * (x - a[0])) / l); } return d; };
  const topS = Math.floor((rhi[1] - 0.02 - rlo[1]) / 0.01);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const x = lo[0] + i * h, y = lo[1] + j * h, z = lo[2] + k * h, q = id(i, j, k);
    if (y < dmap[i + nx * k] - 0.035) { blocked[q] = 1; why[q] = 3; continue; }          // the lung bases may push the (expiratory) diaphragm down a little
    const s = clampI(Math.floor((y - rlo[1]) / 0.01), 0, Math.min(SL - 1, topS)), H = hulls[s];
    const shrink = y > rhi[1] - 0.02 ? (y - (rhi[1] - 0.02)) * 1.2 : 0;                   // above the first ribs the apex narrows
    if (!H || inside(H, x, z) < 0.004 + shrink) { blocked[q] = 1; why[q] = why[q] || 4; }
  }
  log('blocked cage and diaphragm');
  const LOBES = ['R0', 'R1', 'R2', 'L0', 'L2'], lab = new Int8Array(N).fill(-1), dst = new Uint16Array(N).fill(65535);
  const NB6 = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  let front = [];
  for (const e of AIR) { const L = LOBES.indexOf(e.lobe); if (L < 0) continue; for (const v of dense(e.m, h)) { const [i, j, k] = vox(v); if (!inG(i, j, k)) continue; const q = id(i, j, k); if (lab[q] < 0) { lab[q] = L; dst[q] = 0; blocked[q] = 0; front.push(q); } } }
  const MAXD = Math.round(0.07 / h);
  for (let d = 0; front.length && d < MAXD; d++) {
    const next = [];
    for (const q of front) {
      const i = q % nx, j = Math.floor(q / nx) % ny, k = Math.floor(q / (nx * ny));
      for (const [di, dj, dk] of NB6) { const ii = i + di, jj = j + dj, kk = k + dk; if (!inG(ii, jj, kk)) continue; const r = id(ii, jj, kk); if (blocked[r] || lab[r] >= 0) continue; lab[r] = lab[q]; dst[r] = d + 1; next.push(r); }
    }
    front = next;
  }
  log('grown');
  if (process.env.DEBUG) {
    for (const L of ['R0', 'L0', 'R2']) {
      const seeds = AIR.filter(e => e.lobe === L).flatMap(e => e.V), top = L.endsWith('2') ? seeds.reduce((b, v) => v[1] < b[1] ? v : b) : seeds.reduce((b, v) => v[1] > b[1] ? v : b), [ci, cj, ck] = vox(top), cnt = [0, 0, 0, 0, 0], R = 8;
      let free = 0, lb = 0;
      for (let dk = -R; dk <= R; dk++) for (let dj = -R; dj <= R; dj++) for (let di = -R; di <= R; di++) { const i = ci + di, j = cj + dj, k = ck + dk; if (!inG(i, j, k)) continue; const q = id(i, j, k); if (blocked[q]) cnt[why[q]]++; else free++; if (lab[q] >= 0) lb++; }
      log('DEBUG', L, 'tip', top.map(x => x.toFixed(3)), 'blocked by [-, mediastinum, bone, diaphragm, ring]', cnt, 'free', free, 'labelled', lb);
    }
    process.exit(0);
  }
  { // move the diaphragm down under the lung bases where the lungs reach below it
    const low = new Float32Array(nx * nz).fill(1e9);
    for (let q = 0; q < N; q++) if (lab[q] >= 0) { const i = q % nx, j = Math.floor(q / nx) % ny, k = Math.floor(q / (nx * ny)); low[i + nx * k] = Math.min(low[i + nx * k], lo[1] + j * h); }
    const sm = new Float32Array(nx * nz).fill(1e9);   // spread the lowest lung height to neighbouring columns
    for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) { let m = 1e9; for (let dk = -6; dk <= 6; dk++) for (let di = -6; di <= 6; di++) { const ii = i + di, kk = k + dk; if (ii >= 0 && kk >= 0 && ii < nx && kk < nz) m = Math.min(m, low[ii + nx * kk] + 0.0012 * Math.hypot(di, dk) * h / h * 2.5); } sm[i + nx * k] = m; }
    let moved = 0;
    for (let v = 0; v < DIA.pos.length / 3; v++) {
      const [i, , k] = vox([DIA.pos[3 * v], DIA.pos[3 * v + 1], DIA.pos[3 * v + 2]]); if (i < 0 || k < 0 || i >= nx || k >= nz) continue;
      const lim = sm[i + nx * k] - 0.006; if (DIA.pos[3 * v + 1] > lim) { DIA.pos[3 * v + 1] = lim; moved++; }
    }
    log('diaphragm vertices lowered', moved);
  }
  const fis = new Uint16Array(N).fill(65535); front = [];
  for (let q = 0; q < N; q++) {
    if (lab[q] < 0) continue; const i = q % nx, j = Math.floor(q / nx) % ny, k = Math.floor(q / (nx * ny));
    for (const [di, dj, dk] of NB6) { const ii = i + di, jj = j + dj, kk = k + dk; if (!inG(ii, jj, kk)) continue; const r = id(ii, jj, kk); if (lab[r] >= 0 && lab[r] !== lab[q] && LOBES[lab[r]][0] === LOBES[lab[q]][0]) { fis[q] = 0; front.push(q); break; } }
  }
  for (let d = 0; front.length && d < 30; d++) {
    const next = [];
    for (const q of front) { const i = q % nx, j = Math.floor(q / nx) % ny, k = Math.floor(q / (nx * ny));
      for (const [di, dj, dk] of NB6) { const ii = i + di, jj = j + dj, kk = k + dk; if (!inG(ii, jj, kk)) continue; const r = id(ii, jj, kk); if (lab[r] < 0 || fis[r] <= d + 1) continue; fis[r] = d + 1; next.push(r); } }
    front = next;
  }
  for (const sd of ['R', 'L']) {
    let f = new Float32Array(N);
    for (let q = 0; q < N; q++) if (lab[q] >= 0 && LOBES[lab[q]][0] === sd) f[q] = 1;
    for (let pass = 0; pass < 3; pass++) for (const st of [1, nx, nx * ny]) {
      const g = new Float32Array(N);
      for (let q = 0; q < N; q++) g[q] = (f[q] * 2 + (q - st >= 0 ? f[q - st] : 0) + (q + st < N ? f[q + st] : 0)) / 4;
      f = g;
    }
    const P = [], cid = new Int32Array(N).fill(-1), Iarr = [], val = q => 0.5 - f[q];
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      let neg = 0; const vv = [];
      for (let c = 0; c < 8; c++) { const x = val(id(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2 & 1))); vv.push(x); if (x < 0) neg++; }
      if (!neg || neg === 8) continue;
      let sx = 0, sy = 0, sz = 0, n = 0;
      for (const [a, b] of [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]]) {
        if ((vv[a] < 0) === (vv[b] < 0)) continue; const t = vv[a] / (vv[a] - vv[b]);
        sx += (a & 1) + t * ((b & 1) - (a & 1)); sy += (a >> 1 & 1) + t * ((b >> 1 & 1) - (a >> 1 & 1)); sz += (a >> 2 & 1) + t * ((b >> 2 & 1) - (a >> 2 & 1)); n++;
      }
      cid[id(i, j, k)] = P.length / 3; P.push(lo[0] + (i + sx / n) * h, lo[1] + (j + sy / n) * h, lo[2] + (k + sz / n) * h);
    }
    const cell = (i, j, k) => cid[id(i, j, k)];
    const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) Iarr.push(a, c, b, a, d, c); else Iarr.push(a, b, c, a, c, d); };
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
      const in0 = val(id(i, j, k)) < 0;
      if ((val(id(i + 1, j, k)) < 0) !== in0) quad(cell(i, j - 1, k - 1), cell(i, j, k - 1), cell(i, j, k), cell(i, j - 1, k), !in0);
      if ((val(id(i, j + 1, k)) < 0) !== in0) quad(cell(i - 1, j, k - 1), cell(i - 1, j, k), cell(i, j, k), cell(i, j, k - 1), !in0);
      if ((val(id(i, j, k + 1)) < 0) !== in0) quad(cell(i - 1, j - 1, k), cell(i, j - 1, k), cell(i, j, k), cell(i - 1, j, k), !in0);
    }
    let m = { pos: Float64Array.from(P), idx: Uint32Array.from(Iarr) };
    { // keep the largest connected piece
      const nv = m.pos.length / 3, par = new Int32Array(nv).map((_, i) => i), fnd = x => { while (par[x] !== x) x = par[x] = par[par[x]]; return x; };
      for (let t = 0; t < m.idx.length; t += 3) { const a = fnd(m.idx[t]); par[fnd(m.idx[t + 1])] = a; par[fnd(m.idx[t + 2])] = a; }
      const cnt = new Map(); for (let v = 0; v < nv; v++) { const r = fnd(v); cnt.set(r, (cnt.get(r) || 0) + 1); }
      const big = [...cnt].sort((a, b) => b[1] - a[1])[0][0], keep = [];
      for (let t = 0; t < m.idx.length; t += 3) if (fnd(m.idx[t]) === big) keep.push(m.idx[t], m.idx[t + 1], m.idx[t + 2]);
      m.idx = Uint32Array.from(keep);
    }
    { // Taubin smoothing
      const nv = m.pos.length / 3, nb = Array.from({ length: nv }, () => new Set());
      for (let t = 0; t < m.idx.length; t += 3) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) if (a !== b) nb[m.idx[t + a]].add(m.idx[t + b]);
      for (let it = 0; it < 24; it++) for (const lam of [0.5, -0.53]) {
        const np = Float64Array.from(m.pos);
        for (let v = 0; v < nv; v++) { if (!nb[v].size) continue; const c = [0, 0, 0]; for (const w of nb[v]) for (let k = 0; k < 3; k++) c[k] += m.pos[3 * w + k] / nb[v].size; for (let k = 0; k < 3; k++) np[3 * v + k] = m.pos[3 * v + k] + lam * (c[k] - m.pos[3 * v + k]); }
        m.pos = np;
      }
    }
    m = simplify(m.pos, m.idx, 16000);
    const nv = m.pos.length / 3, aLobe = new Float32Array(nv), aFis = new Float32Array(nv);
    for (let v = 0; v < nv; v++) {
      const [ci, cj, ck] = vox([m.pos[3 * v], m.pos[3 * v + 1], m.pos[3 * v + 2]]);
      let bestL = -1, bestD = 1e9, bestF = 65535;
      for (let dk = -3; dk <= 3; dk++) for (let dj = -3; dj <= 3; dj++) for (let di = -3; di <= 3; di++) {
        const i = ci + di, j = cj + dj, k = ck + dk; if (!inG(i, j, k)) continue;
        const q = id(i, j, k); if (lab[q] < 0 || LOBES[lab[q]][0] !== sd) continue;
        const dd = di * di + dj * dj + dk * dk; if (dd < bestD) { bestD = dd; bestL = lab[q]; } if (fis[q] + Math.sqrt(dd) < bestF) bestF = fis[q] + Math.sqrt(dd);
      }
      aLobe[v] = bestL < 0 ? 0 : +LOBES[bestL][1];
      aFis[v] = Math.min(0.06, bestF * h * S);
    }
    m.aLobe = aLobe; m.aFis = aFis;
    LUNGS[sd] = m;
    put('lung' + sd, m, sd === 'R' ? 'rightLung' : 'leftLung', 'lungs');
    log('lung', sd, m.idx.length / 3, 'tris');
  }
  const pts = L => { const out = []; for (let q = 0; q < N; q += 37) if (lab[q] === L && dst[q] > 3) { const i = q % nx, j = Math.floor(q / nx) % ny, k = Math.floor(q / (nx * ny)); out.push(r4(toM([lo[0] + i * h, lo[1] + j * h, lo[2] + k * h]))); } return out; };
  const shuffle = a => { let s = 9; for (let i = a.length - 1; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  LUNGS.samples = { R0: shuffle(pts(0)).slice(0, 80), R1: shuffle(pts(1)).slice(0, 40), R2: shuffle(pts(2)).slice(0, 80), L0: shuffle(pts(3)).slice(0, 80), L2: shuffle(pts(4)).slice(0, 80) };
}

/* ---------- simplify, transform to model space, encode ---------- */
const BUDGET = { trachea: 5000, bronchusR: 2500, bronchusL: 2500, lobarR: 6000, lobarL: 6000, treeR: 16000, treeL: 14000, paC: 6000, pvC: 4000, paR: 14000, paL: 12000, pvR: 12000, pvL: 10000,
  RA: 7000, RV: 8000, LA: 6000, LV: 9000, coronary: 5000, cardiacV: 3000, aorta: 7000, svc: 2000, ivc: 2000, thyroidC: 4000, cricoidC: 2500, arytenoid: 1500, epiglottis: 2500, diaphragm: 9000,
  ribs: 22000, costal: 5000, sternum: 2500, spine: 12000 };
const meta = [], bufs = [];
for (const key in M) {
  const E = M[key]; let m = E.m;
  const attrs = ['aT', 'aR', 'aLobe', 'aFis'].filter(a => m[a]);
  if (BUDGET[key] && m.idx.length / 3 > BUDGET[key]) {
    const src = m, out = simplify(src.pos, src.idx, BUDGET[key]);
    if (attrs.length) {   // carry per-vertex attributes over from the nearest original vertex
      const grid = new Map(), cs = 0.004, kk = (x, y, z) => Math.floor(x / cs) + ',' + Math.floor(y / cs) + ',' + Math.floor(z / cs);
      for (let v = 0; v < src.pos.length / 3; v++) { const k = kk(src.pos[3 * v], src.pos[3 * v + 1], src.pos[3 * v + 2]); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(v); }
      const nv = out.pos.length / 3; for (const a of attrs) out[a] = new Float32Array(nv);
      for (let v = 0; v < nv; v++) {
        const x = out.pos[3 * v], y = out.pos[3 * v + 1], z = out.pos[3 * v + 2]; let best = 0, bd = 1e9;
        for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) for (const w of grid.get(kk(x + dx * cs, y + dy * cs, z + dz * cs)) || []) { const d = (src.pos[3 * w] - x) ** 2 + (src.pos[3 * w + 1] - y) ** 2 + (src.pos[3 * w + 2] - z) ** 2; if (d < bd) { bd = d; best = w; } }
        for (const a of attrs) out[a][v] = src[a][best];
      }
    }
    m = out;
  }
  const nv = m.pos.length / 3; if (nv > 65535) throw new Error(key + ' too many vertices ' + nv);
  const P = new Float64Array(nv * 3); for (let v = 0; v < nv; v++) P.set(toM([m.pos[3 * v], m.pos[3 * v + 1], m.pos[3 * v + 2]]), 3 * v);
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let v = 0; v < nv; v++) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], P[3 * v + k]); hi[k] = Math.max(hi[k], P[3 * v + k]); }
  const qp = new Uint16Array(nv * 3);
  for (let k = 0; k < 3; k++) { let prev = 0; for (let v = 0; v < nv; v++) { const q = Math.round((P[3 * v + k] - lo[k]) / ((hi[k] - lo[k]) || 1) * 65535); qp[k * nv + v] = (q - prev) & 0xffff; prev = q; } }
  const qi = new Uint16Array(m.idx.length); { let prev = 0; for (let i = 0; i < m.idx.length; i++) { qi[i] = (m.idx[i] - prev) & 0xffff; prev = m.idx[i]; } }
  const am = {};
  bufs.push(Buffer.from(qp.buffer), Buffer.from(qi.buffer));
  for (const a of attrs) { let mn = 1e9, mx = -1e9; for (const x of m[a]) { mn = Math.min(mn, x); mx = Math.max(mx, x); } const u = new Uint8Array(nv); for (let v = 0; v < nv; v++) u[v] = Math.round((m[a][v] - mn) / ((mx - mn) || 1) * 255); am[a] = [+mn.toFixed(5), +mx.toFixed(5)]; bufs.push(Buffer.from(u.buffer)); }
  meta.push({ id: key, part: E.part, layer: E.layer, tree: E.tree || '', nv, ni: m.idx.length, lo: lo.map(x => +x.toFixed(6)), hi: hi.map(x => +x.toFixed(6)), attrs: am });
  log(key.padEnd(10), String(m.idx.length / 3).padStart(6), 'tris');
}

/* ---------- landmarks (model space) ---------- */
const LM = {};
const usedV = m => { const s = new Set(m.idx); return [...s].map(i => [m.pos[3 * i], m.pos[3 * i + 1], m.pos[3 * i + 2]]); };
const mV = m => usedV(m).map(toM);
LM.carina = r4(toM(CARINA_M));
LM.graph = AIR.map(e => ({ p: r4(toM(e.prox)), q: r4(toM(e.dist)), parent: e.parentE ? e.parentE.i : -1, gen: e.gen, lobe: e.lobe, r: +(e.r * S).toFixed(4) }));
LM.maxg = MAXG;
{
  const V = mV(TRACHEA.m), [lo, hi] = bbox(V); LM.trachea = [];
  for (let i = 0; i <= 10; i++) { const y = hi[1] - 0.02 - (hi[1] - lo[1] - 0.04) * i / 10, sl = V.filter(v => Math.abs(v[1] - y) < 0.01); const c = mean(sl); LM.trachea.push([...r4(c), +(sl.reduce((s, v) => s + Math.hypot(v[0] - c[0], v[2] - c[2]), 0) / sl.length).toFixed(4)]); }
}
const boxOf = m => bbox(mV(m)).map(r4), cen = m => r4(mean(mV(m)));
for (const k of ['thyroidC', 'cricoidC', 'arytenoid', 'epiglottis', 'diaphragm', 'RA', 'RV', 'LA', 'LV', 'aorta', 'svc', 'ivc', 'paC', 'pvC', 'sternum', 'ribs', 'lungR', 'lungL']) if (M[k]) { LM[k + 'Box'] = boxOf(M[k].m); LM[k + 'C'] = cen(M[k].m); }
LM.vocal = VOCAL.map(m => { const a = pca(verts(m)); return [r4(toM(a.p0)), r4(toM(a.p1))]; });
LM.hilum = { R: r4(toM(AIR.find(e => e.lobe === 'RM').dist)), L: r4(toM(AIR.find(e => e.lobe === 'LM').dist)) };
LM.samples = LUNGS.samples;
for (const e of PA_ALL.filter(centralPA)) { const a = pca(verts(elem(e.f))); LM['pa:' + e.n] = [r4(toM(a.p0)), r4(toM(a.c)), r4(toM(a.p1))]; }
for (const e of PV_ALL.filter(centralPV)) { const a = pca(verts(elem(e.f))); LM['pv:' + e.n] = [r4(toM(a.p0)), r4(toM(a.c)), r4(toM(a.p1))]; }
for (const nm of ['Ascending aorta', 'Arch of aorta', 'Descending aorta', 'Superior vena cava', 'Inferior vena cava']) { const l = byRe(new RegExp('^' + nm + '$', 'i')); if (l.length) { const V = l.flatMap(e => verts(elem(e.f))).map(toM); const a = pca(V); LM['v:' + nm] = [r4(a.p0), r4(a.c), r4(a.p1), r4(bbox(V)[0]), r4(bbox(V)[1])]; } }
LM.scale = S;

const head = Buffer.from(JSON.stringify({ meshes: meta, lm: LM }), 'utf8'), len = Buffer.alloc(4); len.writeUInt32LE(head.length);
const gz = zlib.gzipSync(Buffer.concat([len, head, ...bufs]), { level: 9 });
fs.writeFileSync(OUT, gz.toString('base64'));
fs.writeFileSync(OUT.replace(/\.b64$/, '.lm.json'), JSON.stringify(LM, null, 1));
log('meshes', meta.length, 'triangles', meta.reduce((s, m) => s + m.ni / 3, 0), 'gz', (gz.length / 1e6).toFixed(2), 'MB');
