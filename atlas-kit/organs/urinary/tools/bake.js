// Bake BodyParts3D meshes for the Urinary Atlas into one gzipped, base64 blob (same layout as the
// skeletal atlas: header JSON, then per mesh uint16 positions, uint16 indices and uint8 AO).
// usage: node bake.js <bp3d dir> <files.json> <out.b64> [triangle budget]
// Meshes are moved straight into the page's model space: x → patient's left, y → up, z → front,
// 6.6 units per metre, kidneys centred near y = 2.03 (see TO_MODEL).
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const { weld, simplify } = require('./qem.js');
const { MESHES } = require('./parts.js');
const DIR = process.argv[2], FILES = process.argv[3], OUT = process.argv[4], BUDGET = +(process.argv[5] || 150000);
const files = JSON.parse(fs.readFileSync(FILES, 'utf8'));
const S = 6.6;
/* BodyParts3D mm (x = left, y = back, z = up) → model units */
const TO_MODEL = (x, y, z) => [x / 1000 * S, (z / 1000 - 1.028) * S + 2.03, -(y / 1000 + 0.095) * S];

function readObj(f) {
  const t = fs.readFileSync(path.join(DIR, 'obj', f + '.obj'), 'utf8').split('\n'), P = [], I = [];
  for (const l of t) {
    if (l.startsWith('v ')) { const s = l.split(/\s+/); P.push(...TO_MODEL(+s[1], +s[2], +s[3])); }
    else if (l.startsWith('f ')) { const s = l.trim().split(/\s+/).slice(1).map(x => parseInt(x, 10) - 1); for (let k = 1; k + 1 < s.length; k++) I.push(s[0], s[k], s[k + 1]); }
  }
  let vol = 0;   // faces outward: flip when the enclosed volume is negative
  for (let k = 0; k < I.length; k += 3) {
    const a = 3 * I[k], b = 3 * I[k + 1], c = 3 * I[k + 2];
    vol += P[a] * (P[b + 1] * P[c + 2] - P[b + 2] * P[c + 1]) - P[a + 1] * (P[b] * P[c + 2] - P[b + 2] * P[c]) + P[a + 2] * (P[b] * P[c + 1] - P[b + 1] * P[c]);
  }
  if (vol < 0) for (let k = 0; k < I.length; k += 3) { const tmp = I[k + 1]; I[k + 1] = I[k + 2]; I[k + 2] = tmp; }
  return { P, I };
}
const raw = {};
for (const [id] of MESHES) {
  const P = [], I = [];
  for (const f of files[id] || []) { const m = readObj(f), o = P.length / 3; P.push(...m.P); for (const i of m.I) I.push(i + o); }
  if (P.length) raw[id] = weld(Float64Array.from(P), Uint32Array.from(I), 1e-6);
  else console.log('MISSING', id);
}

/* ---------- centre lines of tube-like meshes: rings of equal geodesic distance from one end ---------- */
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = a => Math.hypot(a[0], a[1], a[2]), nrm = a => { const l = len(a) || 1; return a.map(x => x / l); };
function centerline(mesh, startDir, step) {
  const { pos, idx } = mesh, nv = pos.length / 3, V = i => [pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]];
  const adj = Array.from({ length: nv }, () => []);
  for (let f = 0; f < idx.length; f += 3) for (let k = 0; k < 3; k++) { const a = idx[f + k], b = idx[f + (k + 1) % 3], d = len(sub(V(a), V(b))); adj[a].push(b, d); adj[b].push(a, d); }
  const e = nrm(startDir); let s0 = 0; for (let i = 1; i < nv; i++) if (dot(V(i), e) > dot(V(s0), e)) s0 = i;
  // Dijkstra (simple binary heap)
  const D = new Float64Array(nv).fill(Infinity), H = [[0, s0]]; D[s0] = 0;
  const push = it => { H.push(it); let i = H.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (H[p][0] <= it[0]) break; H[i] = H[p]; i = p; } H[i] = it; };
  const pop = () => { const top = H[0], last = H.pop(); if (H.length) { let i = 0; for (;;) { let l = 2 * i + 1; if (l >= H.length) break; if (l + 1 < H.length && H[l + 1][0] < H[l][0]) l++; if (H[l][0] >= last[0]) break; H[i] = H[l]; i = l; } H[i] = last; } return top; };
  while (H.length) { const [d, u] = pop(); if (d > D[u]) continue; const A = adj[u]; for (let k = 0; k < A.length; k += 2) { const w = A[k], nd = d + A[k + 1]; if (nd < D[w]) { D[w] = nd; push([nd, w]); } } }
  let maxD = 0; for (let i = 0; i < nv; i++) if (D[i] < Infinity) maxD = Math.max(maxD, D[i]);
  const nb = Math.max(2, Math.round(maxD / step)), acc = Array.from({ length: nb + 1 }, () => [0, 0, 0, 0]);
  for (let i = 0; i < nv; i++) { if (D[i] === Infinity) continue; const b = Math.min(nb, Math.round(D[i] / maxD * nb)), a = acc[b]; a[0] += pos[3 * i]; a[1] += pos[3 * i + 1]; a[2] += pos[3 * i + 2]; a[3]++; }
  const C = acc.filter(a => a[3]).map(a => [a[0] / a[3], a[1] / a[3], a[2] / a[3]]);
  const R = C.map(() => [0, 0]);
  for (let i = 0; i < nv; i++) { if (D[i] === Infinity) continue; const b = Math.min(C.length - 1, Math.round(D[i] / maxD * (C.length - 1))); R[b][0] += len(sub(V(i), C[b])); R[b][1]++; }
  let out = C.map((c, i) => [...c, R[i][1] ? R[i][0] / R[i][1] : 0]);
  for (let pass = 0; pass < 2; pass++) out = out.map((p, i) => i === 0 || i === out.length - 1 ? p : p.map((x, k) => (out[i - 1][k] + 2 * x + out[i + 1][k]) / 4));
  return out.map(p => p.map(x => Math.round(x * 1e4) / 1e4));
}
const LINES = {
  aorta: [[0, 1, 0], 0.05], ivc: [[0, -1, 0], 0.05],
  ciaL: [[0, 1, 0], 0.035], ciaR: [[0, 1, 0], 0.035], eiaL: [[0, 1, 0], 0.035], eiaR: [[0, 1, 0], 0.035],
  civL: [[0, 1, 0], 0.035], civR: [[0, 1, 0], 0.035], eivL: [[0, 1, 0], 0.035], eivR: [[0, 1, 0], 0.035],
  raL: [[-1, 0, 0], 0.025], raR: [[1, 0, 0], 0.025], rvL: [[-1, 0, 0], 0.025], rvR: [[1, 0, 0], 0.025],
  ureterL: [[0, 1, 0], 0.03], ureterR: [[0, 1, 0], 0.03], urethra: [[0, 1, 0], 0.02],
};
const LM = { lines: {}, S };
for (const [id, [d, step]] of Object.entries(LINES)) if (raw[id]) { LM.lines[id] = centerline(raw[id], d, step); console.log('line', id, LM.lines[id].length, 'points'); }

/* ---------- Loop subdivision for coarse meshes ---------- */
function loop(pos, idx) {
  const nv = pos.length / 3, nf = idx.length / 3, emap = new Map(), key = (a, b) => a < b ? a * nv + b : b * nv + a, opp = new Map();
  for (let f = 0; f < nf; f++) for (let k = 0; k < 3; k++) { const a = idx[3 * f + k], b = idx[3 * f + (k + 1) % 3], c = idx[3 * f + (k + 2) % 3], kk = key(a, b); if (!opp.has(kk)) opp.set(kk, []); opp.get(kk).push(c); }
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
  for (let f = 0; f < nf; f++) { const a = idx[3 * f], b = idx[3 * f + 1], c = idx[3 * f + 2], ab = emap.get(key(a, b)), bc = emap.get(key(b, c)), ca = emap.get(key(c, a)); I.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca); }
  return { pos: Float64Array.from(out), idx: Uint32Array.from(I) };
}
const stats = m => {
  let A = 0, E = 0; const p = m.pos, I = m.idx;
  for (let t = 0; t < I.length; t += 3) {
    const a = 3 * I[t], b = 3 * I[t + 1], c = 3 * I[t + 2];
    const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2];
    A += Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / 2; E += Math.hypot(ux, uy, uz);
  }
  return { area: A, edge: E / (I.length / 3) };
};
const drawn = MESHES.filter(m => m[5] !== 'line' && raw[m[0]]);
const proc = {};
let totalW = 0;
for (const [id, , layer] of drawn) {
  let m = raw[id], s = stats(m), lv = 0;
  while (s.edge > 0.0021 * S && lv < 2) { m = loop(m.pos, m.idx); s = stats(m); lv++; }
  const w = (layer === 'body' ? 0.45 : 1) * Math.min(2.5, Math.max(1, Math.pow(0.004 * S * S / s.area, 0.4)));
  proc[id] = { m, s, lv, w }; totalW += s.area * w;
}
let total = 0;
for (const id in proc) {
  const P = proc[id], want = Math.max(400, Math.round(P.s.area * P.w / totalW * BUDGET));
  P.out = simplify(P.m.pos, P.m.idx, want); total += P.out.idx.length / 3;
  console.log(id.padEnd(9), 'sub', P.lv, String(P.m.idx.length / 3).padStart(7), '→', String(P.out.idx.length / 3).padStart(6));
}
console.log('total triangles', total);

const meta = [], bufs = [];
for (const [id, part, layer, side] of drawn) {
  const { pos, idx } = proc[id].out, nv = pos.length / 3;
  if (nv > 65535) throw new Error(id + ' has too many vertices');
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < nv; i++) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], pos[3 * i + k]); hi[k] = Math.max(hi[k], pos[3 * i + k]); }
  const qp = new Uint16Array(nv * 3);
  for (let k = 0; k < 3; k++) { let prev = 0; for (let i = 0; i < nv; i++) { const v = Math.round((pos[3 * i + k] - lo[k]) / ((hi[k] - lo[k]) || 1) * 65535); qp[k * nv + i] = (v - prev) & 0xffff; prev = v; } }
  const qi = new Uint16Array(idx.length); { let prev = 0; for (let i = 0; i < idx.length; i++) { qi[i] = (idx[i] - prev) & 0xffff; prev = idx[i]; } }
  meta.push({ id, part, layer, side, nv, ni: idx.length, lo: lo.map(x => +x.toFixed(6)), hi: hi.map(x => +x.toFixed(6)) });
  bufs.push(Buffer.from(qp.buffer), Buffer.from(qi.buffer), Buffer.alloc(nv, 255));   // no baked occlusion: AO = 1
}
const head = Buffer.from(JSON.stringify({ meshes: meta, lm: LM }), 'utf8');
const lenB = Buffer.alloc(4); lenB.writeUInt32LE(head.length);
const gz = zlib.gzipSync(Buffer.concat([lenB, head, ...bufs]), { level: 9 });
fs.writeFileSync(OUT, gz.toString('base64'));
fs.writeFileSync(OUT.replace(/\.b64$/, '.lm.json'), JSON.stringify(LM, null, 1));
console.log('gz', (gz.length / 1e6).toFixed(2), 'MB  b64', (gz.length * 4 / 3 / 1e6).toFixed(2), 'MB');
