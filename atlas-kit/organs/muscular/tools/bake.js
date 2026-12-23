// Bake the Muscular Atlas model: BodyParts3D muscles (both sides kept apart), a lighter skeleton, and
// four muscles missing from the data (rectus abdominis, latissimus dorsi, temporalis, masseter) built
// on the real bones and muscles. Ambient occlusion is baked per vertex.
// usage: node bake.js <bp3d dir> <out.b64> [AO rays, 0 = none]
//   bp3d dir: obj/, names.tsv ("FJxxxx<TAB>English name") and files.json (bone → files, from skeletal/tools/inspect.js)
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const { weld, simplify } = require('./qem.js');
const { MUSCLES, NOSIDE } = require('./parts.js');
const DIR = process.argv[2], OUT = process.argv[3], RAYS = +(process.argv[4] ?? 24);
const t00 = Date.now(), log = (...a) => console.log(((Date.now() - t00) / 1000).toFixed(1).padStart(6) + 's', ...a);

/* ---------- reading ---------- */
const NAMES = fs.readFileSync(path.join(DIR, 'names.tsv'), 'utf8').trim().split('\n').map(l => l.split('\t'));
function readObj(f) {
  const t = fs.readFileSync(path.join(DIR, 'obj', f + '.obj'), 'utf8').split('\n'), P = [], I = [];
  for (const l of t) {
    if (l.startsWith('v ')) { const s = l.split(/\s+/); P.push(+s[1] / 1000, +s[3] / 1000, -s[2] / 1000); }
    else if (l.startsWith('f ')) { const s = l.trim().split(/\s+/).slice(1).map(x => parseInt(x, 10) - 1); for (let k = 1; k + 1 < s.length; k++) I.push(s[0], s[k], s[k + 1]); }
  }
  let vol = 0;
  for (let k = 0; k < I.length; k += 3) { const a = 3 * I[k], b = 3 * I[k + 1], c = 3 * I[k + 2]; vol += P[a] * (P[b + 1] * P[c + 2] - P[b + 2] * P[c + 1]) - P[a + 1] * (P[b] * P[c + 2] - P[b + 2] * P[c]) + P[a + 2] * (P[b] * P[c + 1] - P[b + 1] * P[c]); }
  if (vol < 0) for (let k = 0; k < I.length; k += 3) { const t = I[k + 1]; I[k + 1] = I[k + 2]; I[k + 2] = t; }
  return weld(Float64Array.from(P), Uint32Array.from(I), 1e-7);
}
const merge = list => { const P = [], I = []; for (const m of list) { const o = P.length / 3; for (const v of m.pos) P.push(v); for (const i of m.idx) I.push(i + o); } return { pos: Float64Array.from(P), idx: Uint32Array.from(I) }; };
const verts = m => { const r = []; for (let i = 0; i < m.pos.length; i += 3) r.push([m.pos[i], m.pos[i + 1], m.pos[i + 2]]); return r; };
const mean = V => { const c = [0, 0, 0]; for (const v of V) for (let k = 0; k < 3; k++) c[k] += v[k] / V.length; return c; };
const bbox = V => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const v of V) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], v[k]); hi[k] = Math.max(hi[k], v[k]); } return [lo, hi]; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function pca(V) {
  const c = mean(V), C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (const v of V) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) C[i][j] += (v[i] - c[i]) * (v[j] - c[j]);
  let a = [0.3, 1, 0.2];
  for (let it = 0; it < 60; it++) { const b = [0, 1, 2].map(i => C[i][0] * a[0] + C[i][1] * a[1] + C[i][2] * a[2]); const l = Math.hypot(...b) || 1; a = b.map(x => x / l); }
  return { c, a };
}

/* ---------- bones (from the skeletal bone list), grouped by region ---------- */
const BFILES = JSON.parse(fs.readFileSync(path.join(DIR, 'files.json'), 'utf8'));
const boneOf = id => BFILES[id] && BFILES[id].length ? merge(BFILES[id].map(readObj)) : null;
const BONE = {};
for (const id in BFILES) { const m = boneOf(id); if (m) BONE[id] = m; }
let FLOOR = Infinity; for (const id in BONE) for (let i = 1; i < BONE[id].pos.length; i += 3) FLOOR = Math.min(FLOOR, BONE[id].pos[i]);
let ZS = -Infinity; for (let i = 2; i < BONE.sacrum.pos.length; i += 3) ZS = Math.max(ZS, BONE.sacrum.pos[i]);
const shift = m => { for (let i = 0; i < m.pos.length; i += 3) { m.pos[i + 1] -= FLOOR; m.pos[i + 2] -= ZS; } return m; };
for (const id in BONE) shift(BONE[id]);
const BGROUP = {
  skull: id => /^(frontal|parietal|temporal|occipital|sphenoid|ethmoid|lacrimal|nasal|zygomatic|maxilla|teethU|mandible|teethL)$/.test(id),
  spine: id => /^(v[CTL]\d+|sacrum)$/.test(id),
  thorax: id => /^(rib[LR]\d+|cc[LR]\d+|sternum)$/.test(id),
  arms: id => /^(clav|scap|hum|rad|uln|carp|mc|fing)[LR]$/.test(id),
  legs: id => /^(hip|fem|pat|tib|fib|tars|mt|toe)[LR]$/.test(id),
};
log('bones', Object.keys(BONE).length);

/* ---------- muscles ---------- */
const MUS = {};   // key = part + side → { part, layer, side, list[] }
let unmatched = 0;
for (const [f, n] of NAMES) {
  let side = '', bare = n;
  const m = n.match(/\b(left|right)\b/i);
  if (m) { side = m[1].toLowerCase() === 'left' ? 'L' : 'R'; bare = n.replace(/\b(left|right) /i, ''); bare = bare[0].toLowerCase() + bare.slice(1); }
  let hit = null;
  if (side) { for (const [part, layer, re] of MUSCLES) if (re.test(bare)) { hit = [part, layer]; break; } }
  else for (const [part, layer, re] of NOSIDE) if (re.test(n)) { hit = [part, layer]; break; }
  if (!hit) continue;
  // one mesh per named muscle: its heads and parts are joined ("Long head of biceps brachii" → "biceps brachii")
  const name = (side ? bare : n.toLowerCase()).replace(/^.*\b(part|head|belly|portion) of (the )?/, '').replace(/ muscle$/, '');
  const key = hit[0] + side + '|' + name;
  (MUS[key] ||= { part: hit[0], layer: hit[1], side, name, files: [] }).files.push(f);
}
for (const [part] of MUSCLES) for (const s of ['L', 'R']) if (!Object.keys(MUS).some(k => k.startsWith(part + s + '|'))) log('MISSING muscle', part + s);
const MESH = {};
for (const key in MUS) { const M = MUS[key]; MESH[key] = { ...M, m: shift(merge(M.files.map(readObj))) }; }
const groupVerts = g => Object.keys(MESH).filter(k => k.startsWith(g + '|')).flatMap(k => verts(MESH[k].m));
log('muscle groups', Object.keys(MESH).length, 'elements', Object.values(MUS).reduce((s, M) => s + M.files.length, 0));

/* ---------- small geometry kit for the made muscles ---------- */
function surfaceNets(f, lo, hi, h) {
  const nx = Math.ceil((hi[0] - lo[0]) / h) + 1, ny = Math.ceil((hi[1] - lo[1]) / h) + 1, nz = Math.ceil((hi[2] - lo[2]) / h) + 1;
  const val = new Float32Array(nx * ny * nz), id = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) val[id(i, j, k)] = f(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h);
  const cid = new Int32Array(nx * ny * nz).fill(-1), P = [], I = [];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const vv = []; let neg = 0;
    for (let c = 0; c < 8; c++) { const x = val[id(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2 & 1))]; vv.push(x); if (x < 0) neg++; }
    if (!neg || neg === 8) continue;
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [a, b] of [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]]) {
      if ((vv[a] < 0) === (vv[b] < 0)) continue; const t = vv[a] / (vv[a] - vv[b]);
      sx += (a & 1) + t * ((b & 1) - (a & 1)); sy += (a >> 1 & 1) + t * ((b >> 1 & 1) - (a >> 1 & 1)); sz += (a >> 2 & 1) + t * ((b >> 2 & 1) - (a >> 2 & 1)); n++;
    }
    cid[id(i, j, k)] = P.length / 3; P.push(lo[0] + (i + sx / n) * h, lo[1] + (j + sy / n) * h, lo[2] + (k + sz / n) * h);
  }
  const cell = (i, j, k) => cid[id(i, j, k)];
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) I.push(a, c, b, a, d, c); else I.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const in0 = val[id(i, j, k)] < 0;
    if ((val[id(i + 1, j, k)] < 0) !== in0) quad(cell(i, j - 1, k - 1), cell(i, j, k - 1), cell(i, j, k), cell(i, j - 1, k), !in0);
    if ((val[id(i, j + 1, k)] < 0) !== in0) quad(cell(i - 1, j, k - 1), cell(i - 1, j, k), cell(i, j, k), cell(i, j, k - 1), !in0);
    if ((val[id(i, j, k + 1)] < 0) !== in0) quad(cell(i - 1, j - 1, k), cell(i, j - 1, k), cell(i, j, k), cell(i - 1, j, k), !in0);
  }
  return { pos: Float64Array.from(P), idx: Uint32Array.from(I) };
}
function normals(m) {
  const n = new Float64Array(m.pos.length), p = m.pos, I = m.idx;
  for (let t = 0; t < I.length; t += 3) {
    const a = 3 * I[t], b = 3 * I[t + 1], c = 3 * I[t + 2];
    const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    for (const w of [a, b, c]) { n[w] += nx; n[w + 1] += ny; n[w + 2] += nz; }
  }
  for (let i = 0; i < n.length; i += 3) { const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1; n[i] /= l; n[i + 1] /= l; n[i + 2] /= l; }
  return n;
}
/* a muscle layer grown off a surface: each vertex pushed out by T·w(v, n); a closed slab (outer + inner + rim) */
function slab(m, wFn, T) {
  const N = normals(m), nv = m.pos.length / 3, w = new Float64Array(nv);
  for (let v = 0; v < nv; v++) w[v] = wFn([m.pos[3 * v], m.pos[3 * v + 1], m.pos[3 * v + 2]], [N[3 * v], N[3 * v + 1], N[3 * v + 2]]);
  const keep = []; for (let t = 0; t < m.idx.length; t += 3) if (w[m.idx[t]] > 0 && w[m.idx[t + 1]] > 0 && w[m.idx[t + 2]] > 0) keep.push(m.idx[t], m.idx[t + 1], m.idx[t + 2]);
  const map = new Map(); for (const i of keep) if (!map.has(i)) map.set(i, map.size);
  const n = map.size, P = new Float64Array(n * 6), I = [];
  for (const [i, j] of map) for (let k = 0; k < 3; k++) { P[3 * j + k] = m.pos[3 * i + k] + N[3 * i + k] * (0.0008 + T * w[i]); P[3 * (n + j) + k] = m.pos[3 * i + k] + N[3 * i + k] * 0.0006; }
  const edges = new Map();
  for (let t = 0; t < keep.length; t += 3) {
    const a = map.get(keep[t]), b = map.get(keep[t + 1]), c = map.get(keep[t + 2]);
    I.push(a, b, c, n + a, n + c, n + b);
    for (const [x, y] of [[a, b], [b, c], [c, a]]) { const k = x < y ? x + ',' + y : y + ',' + x; edges.set(k, edges.has(k) ? null : [x, y]); }
  }
  for (const e of edges.values()) if (e) { const [x, y] = e; I.push(y, x, n + x, y, n + x, n + y); }
  return { pos: P, idx: Uint32Array.from(I) };
}
const toList = m => verts(m);
const boxOf = id => bbox(verts(BONE[id]));

let RECTUS = null;
const crop = (m, keep) => { const I = []; for (let t = 0; t < m.idx.length; t += 3) { const c = [0, 1, 2].map(k => (m.pos[3 * m.idx[t] + k] + m.pos[3 * m.idx[t + 1] + k] + m.pos[3 * m.idx[t + 2] + k]) / 3); if (keep(c)) I.push(m.idx[t], m.idx[t + 1], m.idx[t + 2]); } const map = new Map(), P = []; const J = I.map(i => { if (!map.has(i)) { map.set(i, map.size); P.push(m.pos[3 * i], m.pos[3 * i + 1], m.pos[3 * i + 2]); } return map.get(i); }); return { pos: Float64Array.from(P), idx: Uint32Array.from(J) }; };
/* ---------- rectus abdominis: a segmented strap on each side of the midline, pubis → costal margin ---------- */
{
  const hipV = [...verts(BONE.hipL), ...verts(BONE.hipR)].filter(v => Math.abs(v[0]) < 0.03);
  const pubTop = hipV.reduce((b, v) => v[1] > b[1] ? v : b);
  const st = verts(BONE.sternum), xi = st.reduce((b, v) => v[1] < b[1] ? v : b);
  const y0 = pubTop[1] - 0.005, y1 = xi[1] + 0.06, z0 = pubTop[2] + 0.004, z1 = xi[2] + 0.012;
  const zc = t => lerp(z0, z1, t) + 0.048 * Math.pow(Math.sin(Math.PI * clamp(t, 0, 1)), 0.8) - 0.012 * t * t;
  const W = t => lerp(0.028, 0.068, smooth(0, 0.85, t));
  const f = (x, y, z) => {
    const t = (y - y0) / (y1 - y0), tc = clamp(t, 0, 1), hw = W(tc) / 2, u = Math.abs(x) - 0.003 - hw, v = z - zc(t) + 0.004 * (u / hw) ** 2;   // follows the curve of the belly sideways
    const th = 0.0065 * Math.sqrt(Math.max(0, 1 - (u / hw) ** 2)) + 0.0012;                                          // lens-shaped cross-section
    let d = Math.max(Math.abs(u) - hw, Math.abs(v) - th, Math.abs(t - 0.5) * (y1 - y0) - (y1 - y0) / 2);
    if (v > 0) for (const ti of [0.58, 0.74, 0.88]) d += 0.0022 * Math.exp(-(((t - ti) / 0.014) ** 2));   // tendinous intersections
    return d;
  };
  const m = surfaceNets(f, [-0.1, y0 - 0.01, z0 - 0.03], [0.1, y1 + 0.01, z1 + 0.07], 0.0025);
  for (const s of ['L', 'R']) MESH['rectusAbdominis' + s + '|rectus abdominis'] = { part: 'rectusAbdominis', layer: 'superficial', side: s, name: 'rectus abdominis', m: crop(m, c => (c[0] > 0) === (s === 'L')) };
  RECTUS = m;
  log('rectus abdominis', m.idx.length / 3);
}

/* ---------- latissimus dorsi: a thin sheet over the back, lower spine/iliac crest → humerus ---------- */
for (const s of ['L', 'R']) {
  const sg = s === 'L' ? 1 : -1;
  // back surface: the most posterior point of the ribs, spine and deep back muscles, per 6 mm cell
  const under = [...verts(BONE['rib' + s + '7']), ...Object.keys(BONE).filter(id => /^rib[LR]\d+$|^v[TL]\d+$/.test(id)).flatMap(id => verts(BONE[id])),
    ...['erectorSpinae', 'serratusAnterior', 'teresMajor', 'rhomboids', 'externalOblique'].flatMap(p => groupVerts(p + s))];
  const cs = 0.006, back = new Map(), key = (x, y) => Math.floor(x / cs) + ',' + Math.floor(y / cs);
  for (const v of under) { if (v[0] * sg < -0.01) continue; const k = key(v[0], v[1]); if (!back.has(k) || back.get(k) > v[2]) back.set(k, v[2]); }
  const zAt = (x, y) => { let z = 0, w = 0; for (let di = -5; di <= 5; di++) for (let dj = -5; dj <= 5; dj++) { const b = back.get(key(x + di * cs, y + dj * cs)); if (b !== undefined) { const ww = Math.exp(-(di * di + dj * dj) / 9); z += b * ww; w += ww; } } return w ? z / w : null; };
  const vT7 = boxOf('vT7'), vL5 = boxOf('vL5'), hip = boxOf('hip' + s), hum = boxOf('hum' + s), sc = boxOf('scap' + s);
  const yT7 = (vT7[0][1] + vT7[1][1]) / 2, yCrest = hip[1][1] - 0.02, xLat = (s === 'L' ? Math.max(...verts(BONE.ribL8).map(v => v[0])) : -Math.min(...verts(BONE.ribR8).map(v => v[0])));
  const yAx = sc[0][1] + 0.02, xAx = Math.abs(s === 'L' ? sc[1][0] : sc[0][0]) + 0.01;
  // outline in (|x|, y), back view
  const OUT = [[0.003, yT7 + 0.01], [0.003, vL5[0][1]], [0.05, yCrest - 0.005], [xLat - 0.005, yCrest + 0.03], [xLat + 0.02, yCrest + 0.12], [xLat + 0.012, yAx - 0.08], [xAx, yAx], [xAx - 0.03, yAx + 0.02], [0.07, yT7 + 0.02]];
  const polySD = (px, py) => { let d = 1e9, sgn = 1; for (let i = 0, j = OUT.length - 1; i < OUT.length; j = i++) { const [xi, yi] = OUT[i], [xj, yj] = OUT[j], ex = xj - xi, ey = yj - yi, wx = px - xi, wy = py - yi; const t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey), 0, 1); d = Math.min(d, Math.hypot(wx - ex * t, wy - ey * t)); if ((py >= yi) !== (py >= yj) && px < xi + (py - yi) / (yj - yi) * (xj - xi)) sgn = -sgn; } return sgn * d; };
  const f = (x, y, z) => {
    const ax = x * sg, zb = zAt(x, y); if (zb === null) return 1;
    const inside = polySD(ax, y), th = 0.0028 + 0.0018 * smooth(0, 0.06, -inside);
    return Math.max(inside, Math.abs(z - (zb - 0.0045)) - th);
  };
  const lo = [s === 'L' ? -0.005 : -xAx - 0.03, vL5[0][1] - 0.03, -0.2], hi = [s === 'L' ? xAx + 0.03 : 0.005, yAx + 0.05, 0.05];
  const sheet = surfaceNets(f, lo, hi, 0.003);
  // the tendon: from the sheet's axillary corner forward to the front of the humerus (intertubercular groove)
  const humTop = verts(BONE['hum' + s]).filter(v => v[1] > hum[1][1] - 0.1 && v[1] < hum[1][1] - 0.06), ins = mean(humTop); ins[2] += 0.008; ins[0] -= sg * 0.004;
  const a = [sg * (xAx - 0.01), yAx + 0.005, (zAt(sg * (xAx - 0.01), yAx) ?? ins[2] - 0.05) - 0.004];
  const tend = surfaceNets((x, y, z) => { const d = [ins[0] - a[0], ins[1] - a[1], ins[2] - a[2]], l2 = d[0] ** 2 + d[1] ** 2 + d[2] ** 2, t = clamp(((x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]) / l2, 0, 1); const px = a[0] + d[0] * t - x, py = a[1] + d[1] * t - y, pz = a[2] + d[2] * t - z; return Math.hypot(px, py * 0.6, pz) - lerp(0.016, 0.006, t); },
    [Math.min(a[0], ins[0]) - 0.03, Math.min(a[1], ins[1]) - 0.04, Math.min(a[2], ins[2]) - 0.03], [Math.max(a[0], ins[0]) + 0.03, Math.max(a[1], ins[1]) + 0.04, Math.max(a[2], ins[2]) + 0.03], 0.0025);
  MESH['latissimus' + s + '|latissimus dorsi'] = { part: 'latissimus', layer: 'superficial', side: s, name: 'latissimus dorsi', m: merge([sheet, tend]) };
  log('latissimus', s, sheet.idx.length / 3, tend.idx.length / 3);
}

/* ---------- temporalis and masseter: layers on the real skull and jaw ---------- */
{
  const sk = bbox(['frontal', 'parietal', 'temporal', 'occipital'].flatMap(id => verts(BONE[id]))), skc = mean(sk), zyg = boxOf('zygomatic');
  const yArch = (zyg[0][1] + zyg[1][1]) / 2, tb = boxOf('temporal');
  const temp = merge(['frontal', 'parietal', 'temporal', 'sphenoid'].map(id => BONE[id]));
  const tw = (v, n) => {
    const ax = Math.abs(v[0] - skc[0]), dy = v[1] - yArch, dz = v[2] - (skc[2] + 0.012);
    const facing = smooth(0.2, 0.5, n[0] * Math.sign(v[0] - skc[0])); if (!facing) return 0;
    const fan = 1 - smooth(0.055, 0.075, Math.hypot(dz / 1.25, Math.max(0, dy - 0.01)));   // the temporal line, as a half oval
    return Math.max(0, fan) * smooth(-0.005, 0.01, dy) * smooth(0.045, 0.06, ax) * facing;
  };
  const mand = BONE.mandible, mb = boxOf('mandible');
  const mw = (v, n) => {
    const side = Math.sign(v[0] - skc[0]), facing = smooth(0.3, 0.6, n[0] * side); if (!facing) return 0;
    const yb = mb[0][1], up = smooth(yb + 0.004, yb + 0.018, v[1]) * (1 - smooth(yArch - 0.012, yArch - 0.002, v[1]));
    const back = smooth(mb[0][2] + 0.002, mb[0][2] + 0.012, v[2]) * (1 - smooth(mb[0][2] + 0.04, mb[0][2] + 0.05, v[2]));
    return up * back * facing;
  };
  for (const s of ['L', 'R']) {
    const sg = s === 'L' ? 1 : -1;
    const T = slab(temp, (v, n) => (v[0] - skc[0]) * sg > 0 ? tw(v, n) : 0, 0.0055);
    const Mm = slab(mand, (v, n) => (v[0] - skc[0]) * sg > 0 ? mw(v, n) : 0, 0.009);
    MESH['jawMuscles' + s + '|temporalis'] = { part: 'jawMuscles', layer: 'superficial', side: s, name: 'temporalis', m: T };
    MESH['jawMuscles' + s + '|masseter'] = { part: 'jawMuscles', layer: 'superficial', side: s, name: 'masseter', m: Mm };
    log('jaw muscles', s, T.idx.length / 3, Mm.idx.length / 3);
  }
}

/* ---------- internal oblique and transversus abdominis: sheets laid under the external oblique ----------
   Around a vertical axis through the abdomen, the external oblique's inner surface is measured per (angle, height);
   each deeper muscle is a sheet a little further in, from the edge of the rectus round to the back of the flank. */
for (const s of ['L', 'R']) {
  const sg = s === 'L' ? 1 : -1, EO = groupVerts('externalOblique' + s);
  const zc = mean(EO)[2] - 0.03, TB = 2 * Math.PI / 180, YB = 0.006;
  const th = (x, z) => Math.atan2(x * sg, z - zc);   // 0 = straight ahead, π/2 = the side, π = behind
  const [eolo, eohi] = bbox(EO), ny = Math.ceil((eohi[1] - eolo[1]) / YB) + 1, nt = Math.ceil(Math.PI / TB) + 1;
  const inner = new Float32Array(nt * ny).fill(1e9), yLo = new Float32Array(nt).fill(1e9), yHi = new Float32Array(nt).fill(-1e9);
  for (const v of EO) {
    const a = th(v[0], v[2]); if (a < 0) continue;
    const ti = Math.round(a / TB), yi = Math.round((v[1] - eolo[1]) / YB), r = Math.hypot(v[0], v[2] - zc);
    if (ti < nt && yi >= 0 && yi < ny) inner[ti * ny + yi] = Math.min(inner[ti * ny + yi], r);
    if (ti < nt) { yLo[ti] = Math.min(yLo[ti], v[1]); yHi[ti] = Math.max(yHi[ti], v[1]); }
  }
  // fill and smooth: missing cells take their neighbours' value
  for (let pass = 0; pass < 6; pass++) {
    const nx = inner.slice();
    for (let ti = 0; ti < nt; ti++) for (let yi = 0; yi < ny; yi++) {
      let sum = 0, w = 0;
      for (let dt = -2; dt <= 2; dt++) for (let dy = -2; dy <= 2; dy++) { const a = ti + dt, b = yi + dy; if (a < 0 || b < 0 || a >= nt || b >= ny) continue; const v = inner[a * ny + b]; if (v < 1e8) { const ww = Math.exp(-(dt * dt + dy * dy) / 3); sum += v * ww; w += ww; } }
      if (w) nx[ti * ny + yi] = sum / w;
    }
    inner.set(nx);
  }
  const sm = a => { const o = a.slice(); for (let i = 0; i < a.length; i++) { let s2 = 0, w = 0; for (let d = -4; d <= 4; d++) { const v = a[i + d]; if (v !== undefined && Math.abs(v) < 1e8) { s2 += v; w++; } } if (w) o[i] = s2 / w; } return o; };
  const yL = sm(yLo), yH = sm(yHi);
  const at = (a, y) => { const ti = clamp(Math.round(a / TB), 0, nt - 1), yi = clamp(Math.round((y - eolo[1]) / YB), 0, ny - 1); return { r: inner[ti * ny + yi], lo: yL[ti], hi: yH[ti] }; };
  const RX = Math.max(...verts(RECTUS).filter(v => v[0] * sg > 0).map(v => Math.abs(v[0])));
  const zR = mean(verts(RECTUS))[2], a0 = Math.atan2(RX - 0.012, zR - zc);
  const sheet = (depth, half, aEnd, top, bot) => surfaceNets((x, y, z) => {
    const a = th(x, z); if (a < -0.2) return 1;
    const L = at(Math.max(0, a), y); if (L.r > 1e8 || L.lo > 1e8) return 1;
    const r = Math.hypot(x, z - zc), reg = Math.max((a0 - a) * r, (a - aEnd) * r, (L.lo + bot) - y, y - (L.hi - top));
    const hh = half * (0.65 + 0.35 * smooth(0, 0.025, -reg));
    return Math.max(Math.abs(r - (L.r - depth - half)) - hh, reg);
  }, [sg > 0 ? -0.02 : eolo[0] - 0.02, eolo[1] - 0.01, eolo[2] - 0.03], [sg > 0 ? eohi[0] + 0.02 : 0.02, eohi[1] + 0.01, eohi[2] + 0.02], 0.0022);
  const IO = sheet(0.0015, 0.0042, 1.95, 0.035, 0.034), TA = sheet(0.0015 + 0.0084 + 0.0015, 0.0036, 2.25, 0.02, 0.04);
  MESH['internalOblique' + s + '|internal oblique'] = { part: 'internalOblique', layer: 'deep', side: s, name: 'internal oblique', m: IO, axis: [-sg * 0.55, 0.8, 0.25] };
  MESH['transversusAbdominis' + s + '|transversus abdominis'] = { part: 'transversusAbdominis', layer: 'deep', side: s, name: 'transversus abdominis', m: TA, axis: [sg * 0.45, 0.05, 0.9] };
  log('internal oblique / transversus', s, IO.idx.length / 3, TA.idx.length / 3);
}

/* ---------- bones, lighter: one mesh per region ---------- */
for (const g in BGROUP) MESH['bone_' + g] = { part: 'skeleton', layer: 'skeleton', side: '', name: g, m: merge(Object.keys(BONE).filter(BGROUP[g]).map(id => BONE[id])) };

/* ---------- simplify to budgets ---------- */
const AREA = m => { let A = 0; const p = m.pos, I = m.idx; for (let t = 0; t < I.length; t += 3) { const a = 3 * I[t], b = 3 * I[t + 1], c = 3 * I[t + 2]; const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2]; A += Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / 2; } return A; };
let totA = 0; for (const k in MESH) if (MESH[k].layer !== 'skeleton') totA += (MESH[k].A = AREA(MESH[k].m));
const MUSCLE_TRIS = 290000, BONE_TRIS = { skull: 16000, spine: 16000, thorax: 14000, arms: 16000, legs: 18000 };
for (const k in MESH) {
  const E = MESH[k], want = E.layer === 'skeleton' ? BONE_TRIS[k.slice(5)] : Math.max(260, Math.round(MUSCLE_TRIS * E.A / totA * Math.min(2.2, Math.max(1, Math.pow(0.004 / E.A, 0.3)))));
  if (E.m.idx.length / 3 > want) E.m = simplify(E.m.pos, E.m.idx, want);
}
log('simplified', Object.values(MESH).reduce((s, E) => s + E.m.idx.length / 3, 0), 'triangles');

/* ---------- ambient occlusion through a BVH over everything ---------- */
const keys = Object.keys(MESH);
if (RAYS > 0) {
  const T = []; for (const k of keys) { const { pos, idx } = MESH[k].m; for (let i = 0; i < idx.length; i += 3) for (const j of [idx[i], idx[i + 1], idx[i + 2]]) T.push(pos[3 * j], pos[3 * j + 1], pos[3 * j + 2]); }
  const TA = Float64Array.from(T), N = TA.length / 9, order = new Uint32Array(N).map((_, i) => i), cen = new Float64Array(N * 3), nodes = [];
  for (let i = 0; i < N; i++) for (let k = 0; k < 3; k++) cen[3 * i + k] = (TA[9 * i + k] + TA[9 * i + 3 + k] + TA[9 * i + 6 + k]) / 3;
  function build(s, e) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = s; i < e; i++) { const t = order[i]; for (let v = 0; v < 3; v++) for (let k = 0; k < 3; k++) { const x = TA[9 * t + 3 * v + k]; if (x < lo[k]) lo[k] = x; if (x > hi[k]) hi[k] = x; } }
    const id = nodes.length; nodes.push([...lo, ...hi, -1, -1, s, e - s]);
    if (e - s <= 6) return id;
    const ax = [0, 1, 2].reduce((a, k) => hi[k] - lo[k] > hi[a] - lo[a] ? k : a, 0);
    const sub = Array.from(order.subarray(s, e)).sort((a, b) => cen[3 * a + ax] - cen[3 * b + ax]); order.set(sub, s);
    const m = (s + e) >> 1; nodes[id][6] = build(s, m); nodes[id][7] = build(m, e); return id;
  }
  build(0, N);
  const NB = new Float64Array(nodes.length * 10); nodes.forEach((n, i) => NB.set(n, i * 10));
  const stack = new Int32Array(256);
  const hit = (ox, oy, oz, dx, dy, dz, tmax) => {
    const ix = 1 / dx, iy = 1 / dy, iz = 1 / dz; let sp = 0; stack[sp++] = 0;
    while (sp) {
      const n = stack[--sp] * 10;
      let t1 = (NB[n] - ox) * ix, t2 = (NB[n + 3] - ox) * ix, tn = Math.min(t1, t2), tf = Math.max(t1, t2);
      t1 = (NB[n + 1] - oy) * iy; t2 = (NB[n + 4] - oy) * iy; tn = Math.max(tn, Math.min(t1, t2)); tf = Math.min(tf, Math.max(t1, t2));
      t1 = (NB[n + 2] - oz) * iz; t2 = (NB[n + 5] - oz) * iz; tn = Math.max(tn, Math.min(t1, t2)); tf = Math.min(tf, Math.max(t1, t2));
      if (tf < Math.max(tn, 0) || tn > tmax) continue;
      if (NB[n + 6] < 0) {
        for (let q = NB[n + 8], qe = q + NB[n + 9]; q < qe; q++) {
          const o = 9 * order[q];
          const e1x = TA[o + 3] - TA[o], e1y = TA[o + 4] - TA[o + 1], e1z = TA[o + 5] - TA[o + 2], e2x = TA[o + 6] - TA[o], e2y = TA[o + 7] - TA[o + 1], e2z = TA[o + 8] - TA[o + 2];
          const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz;
          if (Math.abs(det) < 1e-14) continue;
          const inv = 1 / det, sx = ox - TA[o], sy = oy - TA[o + 1], sz = oz - TA[o + 2], u = (sx * px + sy * py + sz * pz) * inv; if (u < 0 || u > 1) continue;
          const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, v = (dx * qx + dy * qy + dz * qz) * inv; if (v < 0 || u + v > 1) continue;
          const t = (e2x * qx + e2y * qy + e2z * qz) * inv; if (t > 1e-5 && t < tmax) return t;
        }
      } else { stack[sp++] = NB[n + 6]; stack[sp++] = NB[n + 7]; }
    }
    return -1;
  };
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const k of keys) {
    const { pos } = MESH[k].m, nv = pos.length / 3, nor = normals(MESH[k].m), ao = new Uint8Array(nv);
    for (let i = 0; i < nv; i++) {
      const nx = nor[3 * i], ny = nor[3 * i + 1], nz = nor[3 * i + 2], a = Math.abs(nx) < 0.9 ? [1, 0, 0] : [0, 1, 0];
      let tx = ny * a[2] - nz * a[1], ty = nz * a[0] - nx * a[2], tz = nx * a[1] - ny * a[0]; const tl = Math.hypot(tx, ty, tz); tx /= tl; ty /= tl; tz /= tl;
      const bx = ny * tz - nz * ty, by = nz * tx - nx * tz, bz = nx * ty - ny * tx, ox = pos[3 * i] + nx * 4e-4, oy = pos[3 * i + 1] + ny * 4e-4, oz = pos[3 * i + 2] + nz * 4e-4;
      let occ = 0;
      for (let r = 0; r < RAYS; r++) {
        const u1 = (r + rnd()) / RAYS, ph = 2 * Math.PI * rnd(), rr = Math.sqrt(u1), lx = rr * Math.cos(ph), ly = rr * Math.sin(ph), lz = Math.sqrt(Math.max(0, 1 - u1));
        const t = hit(ox, oy, oz, tx * lx + bx * ly + nx * lz, ty * lx + by * ly + ny * lz, tz * lx + bz * ly + nz * lz, 0.06);
        if (t > 0) occ += 1 - Math.pow(t / 0.06, 0.6) * 0.6;
      }
      ao[i] = Math.round(Math.max(0, 1 - occ / RAYS) * 255);
    }
    MESH[k].ao = ao;
  }
  log('AO done');
}

/* ---------- encode ---------- */
const meta = [], bufs = [];
for (const k of keys) {
  const E = MESH[k], { pos, idx } = E.m, nv = pos.length / 3;
  if (nv > 65535) throw new Error(k + ' too many vertices ' + nv);
  const V = verts(E.m), [lo, hi] = bbox(V), ax = pca(V);
  const qp = new Uint16Array(nv * 3);
  for (let c = 0; c < 3; c++) { let prev = 0; for (let v = 0; v < nv; v++) { const q = Math.round((pos[3 * v + c] - lo[c]) / ((hi[c] - lo[c]) || 1) * 65535); qp[c * nv + v] = (q - prev) & 0xffff; prev = q; } }
  const qi = new Uint16Array(idx.length); { let prev = 0; for (let i = 0; i < idx.length; i++) { qi[i] = (idx[i] - prev) & 0xffff; prev = idx[i]; } }
  bufs.push(Buffer.from(qp.buffer), Buffer.from(qi.buffer), Buffer.from((E.ao || new Uint8Array(nv).fill(255)).buffer));
  meta.push({ id: k, part: E.part, layer: E.layer, side: E.side, name: E.name, nv, ni: idx.length, lo: lo.map(x => +x.toFixed(6)), hi: hi.map(x => +x.toFixed(6)), c: ax.c.map(x => +x.toFixed(4)), axis: (E.axis ? (l => E.axis.map(x => x / l))(Math.hypot(...E.axis)) : ax.a).map(x => +x.toFixed(4)) });
}
const head = Buffer.from(JSON.stringify({ meshes: meta }), 'utf8'), len = Buffer.alloc(4); len.writeUInt32LE(head.length);
const gz = zlib.gzipSync(Buffer.concat([len, head, ...bufs]), { level: 9 });
fs.writeFileSync(OUT, gz.toString('base64'));
log('meshes', meta.length, 'triangles', meta.reduce((s, m) => s + m.ni / 3, 0), 'gz', (gz.length / 1e6).toFixed(2), 'MB');
