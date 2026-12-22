// Bake BodyParts3D bone meshes into one compact, gzipped, base64 blob for the Skeletal Atlas.
// usage: node bake.js <bp3d dir> <out.b64> [triangle budget]
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const { weld, simplify } = require('./qem.js');
const { MESHES } = require('./parts.js');
const DIR = process.argv[2], OUT = process.argv[3], BUDGET = +(process.argv[4] || 320000);
const files = JSON.parse(fs.readFileSync(path.join(DIR, 'files.json'), 'utf8'));

/* ---------- OBJ → welded mesh in atlas coordinates (metres, y up, z front, x patient's left) ---------- */
function readObj(f) {
  const t = fs.readFileSync(path.join(DIR, 'obj', f + '.obj'), 'utf8').split('\n'), P = [], I = [];
  for (const l of t) {
    if (l.startsWith('v ')) { const s = l.split(/\s+/); P.push(+s[1], +s[2], +s[3]); }
    else if (l.startsWith('f ')) {
      const s = l.trim().split(/\s+/).slice(1).map(x => parseInt(x, 10) - 1);
      for (let k = 1; k + 1 < s.length; k++) I.push(s[0], s[k], s[k + 1]);
    }
  }
  // make the faces point outward: flip when the enclosed (signed) volume is negative
  let vol = 0;
  for (let k = 0; k < I.length; k += 3) {
    const a = 3 * I[k], b = 3 * I[k + 1], c = 3 * I[k + 2];
    vol += P[a] * (P[b + 1] * P[c + 2] - P[b + 2] * P[c + 1]) - P[a + 1] * (P[b] * P[c + 2] - P[b + 2] * P[c]) + P[a + 2] * (P[b] * P[c + 1] - P[b + 1] * P[c]);
  }
  if (vol < 0) { for (let k = 0; k < I.length; k += 3) { const tmp = I[k + 1]; I[k + 1] = I[k + 2]; I[k + 2] = tmp; } FLIPPED.push(f); }
  return { P, I };
}
const FLIPPED = [];
const raw = {};
process.on('exit', () => console.log('flipped', FLIPPED.length, FLIPPED.join(' ')));
let FLOOR = Infinity;
for (const [id] of MESHES) {
  const P = [], I = [];
  for (const f of files[id] || []) { const m = readObj(f), o = P.length / 3; P.push(...m.P); for (const i of m.I) I.push(i + o); }
  if (!P.length) continue;
  // (x, y, z) mm, y = back, z = up  →  (x, z, −y) m
  const Q = new Float64Array(P.length);
  for (let i = 0; i < P.length; i += 3) { Q[i] = P[i] / 1000; Q[i + 1] = P[i + 2] / 1000; Q[i + 2] = -P[i + 1] / 1000; FLOOR = Math.min(FLOOR, Q[i + 1]); }
  raw[id] = weld(Q, Uint32Array.from(I), 1e-7);
}
// floor at y = 0; centre the spine's front-back on z ≈ 0 at the sacral promontory
const sac = raw.sacrum.pos; let zmax = -Infinity; for (let i = 0; i < sac.length; i += 3) zmax = Math.max(zmax, sac[i + 2]);
const SHIFT = [0, -FLOOR, -(zmax - 0.0)];
for (const id in raw) { const p = raw[id].pos; for (let i = 0; i < p.length; i += 3) { p[i + 1] += SHIFT[1]; p[i + 2] += SHIFT[2]; } }

/* ---------- Loop subdivision (for coarse meshes) ---------- */
function loop(pos, idx) {
  const nv = pos.length / 3, nf = idx.length / 3, emap = new Map(), key = (a, b) => a < b ? a * nv + b : b * nv + a;
  const opp = new Map(); // edge → opposite vertices
  for (let f = 0; f < nf; f++) for (let k = 0; k < 3; k++) {
    const a = idx[3 * f + k], b = idx[3 * f + (k + 1) % 3], c = idx[3 * f + (k + 2) % 3], kk = key(a, b);
    if (!opp.has(kk)) opp.set(kk, []); opp.get(kk).push(c);
  }
  const nb = Array.from({ length: nv }, () => new Set()), bnb = Array.from({ length: nv }, () => []);
  for (const [kk, o] of opp) { const a = Math.floor(kk / nv), b = kk % nv; nb[a].add(b); nb[b].add(a); if (o.length === 1) { bnb[a].push(b); bnb[b].push(a); } }
  const out = [];
  for (let v = 0; v < nv; v++) {
    const x = pos[3 * v], y = pos[3 * v + 1], z = pos[3 * v + 2];
    if (bnb[v].length === 2) { const [a, b] = bnb[v]; out.push(0.75 * x + 0.125 * (pos[3 * a] + pos[3 * b]), 0.75 * y + 0.125 * (pos[3 * a + 1] + pos[3 * b + 1]), 0.75 * z + 0.125 * (pos[3 * a + 2] + pos[3 * b + 2])); continue; }
    const n = nb[v].size, beta = n > 3 ? 3 / (8 * n) : 3 / 16; let sx = 0, sy = 0, sz = 0;
    for (const w of nb[v]) { sx += pos[3 * w]; sy += pos[3 * w + 1]; sz += pos[3 * w + 2]; }
    out.push((1 - n * beta) * x + beta * sx, (1 - n * beta) * y + beta * sy, (1 - n * beta) * z + beta * sz);
  }
  for (const [kk, o] of opp) {
    const a = Math.floor(kk / nv), b = kk % nv; emap.set(kk, out.length / 3);
    if (o.length === 2) out.push(0.375 * (pos[3 * a] + pos[3 * b]) + 0.125 * (pos[3 * o[0]] + pos[3 * o[1]]), 0.375 * (pos[3 * a + 1] + pos[3 * b + 1]) + 0.125 * (pos[3 * o[0] + 1] + pos[3 * o[1] + 1]), 0.375 * (pos[3 * a + 2] + pos[3 * b + 2]) + 0.125 * (pos[3 * o[0] + 2] + pos[3 * o[1] + 2]));
    else out.push((pos[3 * a] + pos[3 * b]) / 2, (pos[3 * a + 1] + pos[3 * b + 1]) / 2, (pos[3 * a + 2] + pos[3 * b + 2]) / 2);
  }
  const I = [];
  for (let f = 0; f < nf; f++) {
    const a = idx[3 * f], b = idx[3 * f + 1], c = idx[3 * f + 2], ab = emap.get(key(a, b)), bc = emap.get(key(b, c)), ca = emap.get(key(c, a));
    I.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca);
  }
  return { pos: Float64Array.from(out), idx: Uint32Array.from(I) };
}
const stats = (m) => {
  let A = 0, E = 0; const p = m.pos, I = m.idx;
  for (let t = 0; t < I.length; t += 3) {
    const a = 3 * I[t], b = 3 * I[t + 1], c = 3 * I[t + 2];
    const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2];
    A += Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / 2; E += Math.hypot(ux, uy, uz);
  }
  return { area: A, edge: E / (I.length / 3) };
};

/* ---------- subdivide coarse meshes, then simplify to a uniform density ---------- */
const proc = {};
let totalArea = 0;
for (const id in raw) {
  let m = raw[id], s = stats(m), lv = 0;
  while (s.edge > 0.0021 && lv < 2) { m = loop(m.pos, m.idx); s = stats(m); lv++; }
  proc[id] = { m, s, lv }; totalArea += s.area;
}
const perTri = totalArea / BUDGET;
let total = 0;
for (const id in proc) {
  const P = proc[id], boost = Math.min(2.6, Math.max(1, Math.pow(0.004 / P.s.area, 0.4)));   // small bones keep relatively more detail
  const want = Math.max(300, Math.round(P.s.area / perTri * boost));
  const t0 = Date.now();
  P.out = simplify(P.m.pos, P.m.idx, want);
  total += P.out.idx.length / 3;
  console.log(id.padEnd(9), 'sub', P.lv, String(P.m.idx.length / 3).padStart(7), '→', String(P.out.idx.length / 3).padStart(6), ((Date.now() - t0) / 1000).toFixed(1) + 's');
}
console.log('total triangles', total);

/* ---------- landmarks ---------- */
const LM = {};
const verts = id => { const p = proc[id].out.pos, r = []; for (let i = 0; i < p.length; i += 3) r.push([p[i], p[i + 1], p[i + 2]]); return r; };
const bbox = V => { const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]; for (const v of V) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], v[k]); hi[k] = Math.max(hi[k], v[k]); } return [lo, hi]; };
const mean = V => { const c = [0, 0, 0]; for (const v of V) for (let k = 0; k < 3; k++) c[k] += v[k] / V.length; return c; };
const r4 = a => a.map(x => Math.round(x * 1e4) / 1e4);
/* least-squares sphere through points */
function sphereFit(V) {
  // solve [2x 2y 2z 1]·[a b c d] = x²+y²+z²
  const A = Array.from({ length: 4 }, () => new Array(5).fill(0));
  for (const [x, y, z] of V) { const r = [2 * x, 2 * y, 2 * z, 1], b = x * x + y * y + z * z; for (let i = 0; i < 4; i++) { for (let j = 0; j < 4; j++) A[i][j] += r[i] * r[j]; A[i][4] += r[i] * b; } }
  for (let i = 0; i < 4; i++) { let p = i; for (let j = i + 1; j < 4; j++) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j; [A[i], A[p]] = [A[p], A[i]]; for (let j = 0; j < 4; j++) if (j !== i) { const f = A[j][i] / A[i][i]; for (let k = i; k < 5; k++) A[j][k] -= f * A[i][k]; } }
  const c = [A[0][4] / A[0][0], A[1][4] / A[1][1], A[2][4] / A[2][2]], d = A[3][4] / A[3][3];
  return { c, r: Math.sqrt(d + c[0] ** 2 + c[1] ** 2 + c[2] ** 2) };
}
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/* spine: disc centroids are the pivots */
const LVN = ['L5', 'L4', 'L3', 'L2', 'L1', ...Array.from({ length: 12 }, (_, i) => 'T' + (12 - i)), ...Array.from({ length: 7 }, (_, i) => 'C' + (7 - i))];
LM.disc = {};
for (const n of LVN) if (proc['d' + n]) LM.disc[n] = r4(mean(verts('d' + n)));
LM.vbox = {};
for (const n of LVN) { const [lo, hi] = bbox(verts('v' + n)); LM.vbox[n] = [r4(lo), r4(hi)]; }
/* vertebral body centre: midline vertices in the front part of the bone */
LM.body = {};
for (const n of LVN) {
  const V = verts('v' + n), [lo, hi] = bbox(V), dep = n[0] === 'C' ? 0.016 : n[0] === 'T' ? 0.026 : 0.032;
  const B = V.filter(v => v[2] > hi[2] - dep && Math.abs(v[0]) < dep * 0.6);
  LM.body[n] = r4(mean(B.length ? B : V));
}
/* femur, tibia, humerus: head sphere, shaft slices */
for (const S of ['L', 'R']) {
  const sg = S === 'L' ? 1 : -1;
  const F = verts('fem' + S), [flo, fhi] = bbox(F);
  // head: the most medial upper part
  const top = F.filter(v => v[1] > fhi[1] - 0.05);
  const medX = sg > 0 ? Math.min(...top.map(v => v[0])) : Math.max(...top.map(v => v[0]));
  let head = top.filter(v => Math.abs(v[0] - medX) < 0.045);
  let sp = sphereFit(head);
  for (let it = 0; it < 3; it++) { head = F.filter(v => Math.abs(dist(v, sp.c) - sp.r) < 0.004 && dist(v, sp.c) < sp.r * 1.2); sp = sphereFit(head); }
  LM['femHead' + S] = { c: r4(sp.c), r: Math.round(sp.r * 1e4) / 1e4 };
  { // femoral neck: vertices just beyond the head, below and lateral to its centre
    const ring = F.filter(v => { const d = dist(v, sp.c); return d > sp.r + 0.008 && d < sp.r + 0.02 && (v[0] - sp.c[0]) * sg > 0 && v[1] < sp.c[1] + 0.01; });
    const m = mean(ring), d = [m[0] - sp.c[0], m[1] - sp.c[1], m[2] - sp.c[2]], l = Math.hypot(...d), n = d.map(x => x / l);
    const P0 = sp.c.map((x, k) => x + n[k] * (sp.r + 0.011));
    const near = F.filter(v => Math.abs((v[0] - P0[0]) * n[0] + (v[1] - P0[1]) * n[1] + (v[2] - P0[2]) * n[2]) < 0.002);
    const rr = near.reduce((s, v) => { const w = [v[0] - P0[0], v[1] - P0[1], v[2] - P0[2]], t = w[0] * n[0] + w[1] * n[1] + w[2] * n[2]; return s + Math.hypot(w[0] - t * n[0], w[1] - t * n[1], w[2] - t * n[2]); }, 0) / near.length;
    LM['femNeck' + S] = { p: r4(P0), n: r4(n), r: Math.round(rr * 1e4) / 1e4 };
  }
  const slices = (V, y0, y1, n) => Array.from({ length: n }, (_, i) => {
    const y = y0 + (y1 - y0) * i / (n - 1), sl = V.filter(v => Math.abs(v[1] - y) < 0.004);
    const c = mean(sl), r = sl.reduce((s, v) => s + Math.hypot(v[0] - c[0], v[2] - c[2]), 0) / sl.length;
    return [...r4(c), Math.round(r * 1e4) / 1e4];
  });
  LM['femShaft' + S] = slices(F, flo[1] + 0.09, fhi[1] - 0.11, 7);
  LM['femBox' + S] = [r4(flo), r4(fhi)];
  // distal femur condyles: lowest points medial / lateral
  const low = F.filter(v => v[1] < flo[1] + 0.012), cx = mean(low)[0];
  const med = low.filter(v => (v[0] - cx) * sg < 0), lat = low.filter(v => (v[0] - cx) * sg >= 0);
  LM['femCond' + S] = [r4(mean(med)), r4(mean(lat))];
  const T = verts('tib' + S), [tlo, thi] = bbox(T);
  LM['tibBox' + S] = [r4(tlo), r4(thi)];
  const plat = T.filter(v => v[1] > thi[1] - 0.012), tc = mean(plat)[0];
  LM['tibPlat' + S] = [r4(mean(plat.filter(v => (v[0] - tc) * sg < 0))), r4(mean(plat.filter(v => (v[0] - tc) * sg >= 0)))];
  LM['tibShaft' + S] = slices(T, tlo[1] + 0.07, thi[1] - 0.08, 6);
  const H = verts('hum' + S), [hlo, hhi] = bbox(H);
  LM['humBox' + S] = [r4(hlo), r4(hhi)];
  let hh = H.filter(v => v[1] > hhi[1] - 0.045 && (v[0] - (hlo[0] + hhi[0]) / 2) * sg < 0.01), hs = sphereFit(hh);
  for (let it = 0; it < 3; it++) { hh = H.filter(v => Math.abs(dist(v, hs.c) - hs.r) < 0.004 && v[1] > hhi[1] - 0.06); hs = sphereFit(hh); }
  LM['humHead' + S] = { c: r4(hs.c), r: Math.round(hs.r * 1e4) / 1e4 };
  LM['humShaft' + S] = slices(H, hlo[1] + 0.06, hhi[1] - 0.07, 6);
  LM['patBox' + S] = bbox(verts('pat' + S)).map(r4);
  for (const k of ['rad', 'uln', 'carp', 'mc', 'fing', 'hip', 'fib', 'tars', 'mt', 'toe', 'clav', 'scap']) LM[k + 'Box' + S] = bbox(verts(k + S)).map(r4);
  // rib tips (front ends) and heads (at the spine)
  for (let i = 1; i <= 12; i++) {
    const R = verts(`rib${S}${i}`), headV = R.reduce((b, v) => Math.abs(v[0]) < Math.abs(b[0]) ? v : b);
    const tip = R.reduce((b, v) => dist(v, headV) > dist(b, headV) ? v : b);
    const near = R.filter(v => dist(v, tip) < 0.018), nc = mean(near);
    LM[`ribTip${S}${i}`] = [r4(tip), r4(nc)];
    LM[`ribHead${S}${i}`] = r4(headV);
  }
  // costal cartilage ends: nearest to the rib and to the sternum
  const St = verts('sternum');
  for (let i = 1; i <= 7; i++) {
    const C = verts(`cc${S}${i}`), R = verts(`rib${S}${i}`);
    const dR = v => { let d = Infinity; for (const w of R) d = Math.min(d, dist(v, w)); return d; };
    const dS = v => { let d = Infinity; for (const w of St) d = Math.min(d, dist(v, w)); return d; };
    const a = C.reduce((b, v) => dR(v) < dR(b) ? v : b), b = C.reduce((bb, v) => dS(v) < dS(bb) ? v : bb);
    LM[`cc${S}${i}`] = [r4(a), r4(b)];
  }
}
LM.sternum = bbox(verts('sternum')).map(r4);
{ const St = verts('sternum'), [lo, hi] = bbox(St); LM.stTop = r4(mean(St.filter(v => v[1] > hi[1] - 0.006))); LM.stBot = r4(mean(St.filter(v => v[1] < lo[1] + 0.006))); }
LM.sacrum = bbox(verts('sacrum')).map(r4);
{ const V = verts('sacrum'), [lo] = bbox(V); LM.sacTip = r4(mean(V.filter(v => v[1] < lo[1] + 0.005))); }
LM.skull = bbox(['frontal', 'parietal', 'occipital', 'temporal'].flatMap(verts)).map(r4);
LM.mandible = bbox(verts('mandible')).map(r4);
for (const k of ['frontal', 'parietal', 'temporal', 'occipital', 'sphenoid', 'ethmoid', 'lacrimal', 'nasal', 'zygomatic', 'maxilla']) LM[k + 'Box'] = bbox(verts(k)).map(r4);
LM.top = Math.max(...verts('parietal').map(v => v[1]));

/* ---------- ambient occlusion per vertex (rays against the whole skeleton through a BVH) ---------- */
{
  const ids = Object.keys(proc), tri = [];
  for (const id of ids) { const { pos, idx } = proc[id].out; for (let i = 0; i < idx.length; i += 3) tri.push([pos[3 * idx[i]], pos[3 * idx[i] + 1], pos[3 * idx[i] + 2], pos[3 * idx[i + 1]], pos[3 * idx[i + 1] + 1], pos[3 * idx[i + 1] + 2], pos[3 * idx[i + 2]], pos[3 * idx[i + 2] + 1], pos[3 * idx[i + 2] + 2]]); }
  const N = tri.length, T = new Float64Array(N * 9); tri.forEach((t, i) => T.set(t, i * 9));
  const cen = new Float64Array(N * 3); for (let i = 0; i < N; i++) for (let k = 0; k < 3; k++) cen[3 * i + k] = (T[9 * i + k] + T[9 * i + 3 + k] + T[9 * i + 6 + k]) / 3;
  const order = new Uint32Array(N).map((_, i) => i), nodes = [];   // node: [minx,miny,minz,maxx,maxy,maxz,left,right,start,count]
  function build(s, e) {
    const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    for (let i = s; i < e; i++) { const t = order[i]; for (let v = 0; v < 3; v++) for (let k = 0; k < 3; k++) { const x = T[9 * t + 3 * v + k]; if (x < lo[k]) lo[k] = x; if (x > hi[k]) hi[k] = x; } }
    const id = nodes.length; nodes.push([...lo, ...hi, -1, -1, s, e - s]);
    if (e - s <= 6) return id;
    const ax = [0, 1, 2].reduce((a, k) => hi[k] - lo[k] > hi[a] - lo[a] ? k : a, 0), mid = (lo[ax] + hi[ax]) / 2;
    let i = s, j = e - 1;
    while (i <= j) { if (cen[3 * order[i] + ax] < mid) i++; else { const tmp = order[i]; order[i] = order[j]; order[j] = tmp; j--; } }
    if (i === s || i === e) i = (s + e) >> 1;
    const sub = order.subarray(s, e); if (i === ((s + e) >> 1)) { const arr = Array.from(sub).sort((a, b) => cen[3 * a + ax] - cen[3 * b + ax]); sub.set(arr); }
    nodes[id][6] = build(s, i); nodes[id][7] = build(i, e); return id;
  }
  build(0, N);
  const NB = new Float64Array(nodes.length * 10); nodes.forEach((n, i) => NB.set(n, i * 10));
  const stack = new Int32Array(128);
  function hit(ox, oy, oz, dx, dy, dz, tmax) {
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
          const e1x = T[o + 3] - T[o], e1y = T[o + 4] - T[o + 1], e1z = T[o + 5] - T[o + 2], e2x = T[o + 6] - T[o], e2y = T[o + 7] - T[o + 1], e2z = T[o + 8] - T[o + 2];
          const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz;
          if (Math.abs(det) < 1e-14) continue;
          const inv = 1 / det, sx = ox - T[o], sy = oy - T[o + 1], sz = oz - T[o + 2], u = (sx * px + sy * py + sz * pz) * inv;
          if (u < 0 || u > 1) continue;
          const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, v = (dx * qx + dy * qy + dz * qz) * inv;
          if (v < 0 || u + v > 1) continue;
          const t = (e2x * qx + e2y * qy + e2z * qz) * inv;
          if (t > 1e-5 && t < tmax) return t;
        }
      } else { stack[sp++] = NB[n + 6]; stack[sp++] = NB[n + 7]; }
    }
    return -1;
  }
  const RAYS = 32, RMAX = 0.07, t0 = Date.now();
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const id of ids) {
    const { pos, idx } = proc[id].out, nv = pos.length / 3, nor = new Float64Array(nv * 3);
    for (let i = 0; i < idx.length; i += 3) {
      const a = 3 * idx[i], b = 3 * idx[i + 1], c = 3 * idx[i + 2];
      const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      for (const w of [a, b, c]) { nor[w] += nx; nor[w + 1] += ny; nor[w + 2] += nz; }
    }
    const ao = new Uint8Array(nv);
    for (let i = 0; i < nv; i++) {
      let nx = nor[3 * i], ny = nor[3 * i + 1], nz = nor[3 * i + 2]; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      // tangent frame
      const ax = Math.abs(nx) < 0.9 ? [1, 0, 0] : [0, 1, 0];
      let tx = ny * ax[2] - nz * ax[1], ty = nz * ax[0] - nx * ax[2], tz = nx * ax[1] - ny * ax[0]; const tl = Math.hypot(tx, ty, tz); tx /= tl; ty /= tl; tz /= tl;
      const bx = ny * tz - nz * ty, by = nz * tx - nx * tz, bz = nx * ty - ny * tx;
      const ox = pos[3 * i] + nx * 4e-4, oy = pos[3 * i + 1] + ny * 4e-4, oz = pos[3 * i + 2] + nz * 4e-4;
      let occ = 0;
      for (let r = 0; r < RAYS; r++) {
        const u1 = (r + rnd()) / RAYS, u2 = rnd(), rr = Math.sqrt(u1), ph = 2 * Math.PI * u2;   // cosine-weighted
        const lx = rr * Math.cos(ph), ly = rr * Math.sin(ph), lz = Math.sqrt(Math.max(0, 1 - u1));
        const dx = tx * lx + bx * ly + nx * lz, dy = ty * lx + by * ly + ny * lz, dz = tz * lx + bz * ly + nz * lz;
        const t = hit(ox, oy, oz, dx, dy, dz, RMAX);
        if (t > 0) occ += 1 - Math.pow(t / RMAX, 0.6) * 0.6;
      }
      ao[i] = Math.round(Math.max(0, 1 - occ / RAYS) * 255);
    }
    proc[id].ao = ao;
  }
  console.log('AO', ((Date.now() - t0) / 1000).toFixed(1) + 's');
}

/* ---------- encode: header JSON + per mesh uint16 positions (quantised to its box) + uint16 indices ---------- */
const meta = [], bufs = [];
for (const [id, part, layer, side] of MESHES) {
  if (!proc[id]) continue;
  const { pos, idx } = proc[id].out, nv = pos.length / 3;
  if (nv > 65535) throw new Error(id + ' has too many vertices');
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < nv; i++) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], pos[3 * i + k]); hi[k] = Math.max(hi[k], pos[3 * i + k]); }
  const q = new Uint16Array(nv * 3);
  for (let i = 0; i < nv; i++) for (let k = 0; k < 3; k++) q[3 * i + k] = Math.round((pos[3 * i + k] - lo[k]) / ((hi[k] - lo[k]) || 1) * 65535);
  // positions stored planar and delta-coded; indices delta-coded — both compress far better
  const qp = new Uint16Array(nv * 3);
  for (let k = 0; k < 3; k++) { let prev = 0; for (let i = 0; i < nv; i++) { const v = q[3 * i + k]; qp[k * nv + i] = (v - prev) & 0xffff; prev = v; } }
  const qi = new Uint16Array(idx.length); { let prev = 0; for (let i = 0; i < idx.length; i++) { qi[i] = (idx[i] - prev) & 0xffff; prev = idx[i]; } }
  meta.push({ id, part, layer, side, nv, ni: idx.length, lo: lo.map(x => +x.toFixed(6)), hi: hi.map(x => +x.toFixed(6)) });
  bufs.push(Buffer.from(qp.buffer), Buffer.from(qi.buffer), Buffer.from(proc[id].ao.buffer));
}
const head = Buffer.from(JSON.stringify({ meshes: meta, lm: LM }), 'utf8');
const len = Buffer.alloc(4); len.writeUInt32LE(head.length);
let body = Buffer.concat([len, head, ...bufs]);
const pad = (4 - (body.length % 4)) % 4; if (pad) body = Buffer.concat([body, Buffer.alloc(pad)]);
const gz = zlib.gzipSync(body, { level: 9 });
fs.writeFileSync(OUT, gz.toString('base64'));
fs.writeFileSync(OUT.replace(/\.b64$/, '.lm.json'), JSON.stringify(LM, null, 1));
console.log('raw', (body.length / 1e6).toFixed(2), 'MB  gz', (gz.length / 1e6).toFixed(2), 'MB  b64', (gz.length * 4 / 3 / 1e6).toFixed(2), 'MB');
