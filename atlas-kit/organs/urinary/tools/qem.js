// Quadric-error-metric mesh simplification (Garland & Heckbert) for triangle meshes.
// weld(pos, idx, eps) merges coincident vertices; simplify(pos, idx, targetTris) → {pos, idx}.
'use strict';

function weld(pos, idx, eps = 1e-6) {
  const map = new Map(), remap = new Uint32Array(pos.length / 3), out = [];
  const q = v => Math.round(v / eps);
  for (let i = 0; i < pos.length / 3; i++) {
    const k = q(pos[3 * i]) + ',' + q(pos[3 * i + 1]) + ',' + q(pos[3 * i + 2]);
    let j = map.get(k);
    if (j === undefined) { j = out.length / 3; map.set(k, j); out.push(pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]); }
    remap[i] = j;
  }
  const f = [];
  for (let t = 0; t < idx.length; t += 3) {
    const a = remap[idx[t]], b = remap[idx[t + 1]], c = remap[idx[t + 2]];
    if (a !== b && b !== c && a !== c) f.push(a, b, c);
  }
  return { pos: Float64Array.from(out), idx: Uint32Array.from(f) };
}

/* binary min-heap of [cost, edgeId] */
class Heap {
  constructor() { this.c = []; this.e = []; }
  get size() { return this.c.length; }
  push(cost, id) {
    const c = this.c, e = this.e; let i = c.length; c.push(cost); e.push(id);
    while (i > 0) { const p = (i - 1) >> 1; if (c[p] <= cost) break; c[i] = c[p]; e[i] = e[p]; i = p; }
    c[i] = cost; e[i] = id;
  }
  pop() {
    const c = this.c, e = this.e, topC = c[0], topE = e[0], lc = c.pop(), le = e.pop(), n = c.length;
    if (n) {
      let i = 0;
      for (;;) {
        let l = 2 * i + 1; if (l >= n) break;
        if (l + 1 < n && c[l + 1] < c[l]) l++;
        if (c[l] >= lc) break;
        c[i] = c[l]; e[i] = e[l]; i = l;
      }
      c[i] = lc; e[i] = le;
    }
    return [topC, topE];
  }
}

function simplify(posIn, idxIn, target) {
  const nv = posIn.length / 3;
  let nf = idxIn.length / 3;
  if (nf <= target) return { pos: posIn, idx: idxIn };
  const P = Float64Array.from(posIn), F = Int32Array.from(idxIn);
  const alive = new Uint8Array(nf).fill(1);
  const Q = new Float64Array(nv * 10);
  const vf = Array.from({ length: nv }, () => []);
  for (let f = 0; f < nf; f++) for (let k = 0; k < 3; k++) vf[F[3 * f + k]].push(f);

  const addQ = (v, a, b, c, d, w) => {
    const o = v * 10;
    Q[o] += w * a * a; Q[o + 1] += w * a * b; Q[o + 2] += w * a * c; Q[o + 3] += w * a * d;
    Q[o + 4] += w * b * b; Q[o + 5] += w * b * c; Q[o + 6] += w * b * d;
    Q[o + 7] += w * c * c; Q[o + 8] += w * c * d; Q[o + 9] += w * d * d;
  };
  const faceN = f => {
    const a = F[3 * f], b = F[3 * f + 1], c = F[3 * f + 2];
    const ux = P[3 * b] - P[3 * a], uy = P[3 * b + 1] - P[3 * a + 1], uz = P[3 * b + 2] - P[3 * a + 2];
    const vx = P[3 * c] - P[3 * a], vy = P[3 * c + 1] - P[3 * a + 1], vz = P[3 * c + 2] - P[3 * a + 2];
    return [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
  };
  for (let f = 0; f < nf; f++) {
    const n = faceN(f), l = Math.hypot(n[0], n[1], n[2]); if (l < 1e-20) continue;
    const a = n[0] / l, b = n[1] / l, c = n[2] / l, v0 = F[3 * f];
    const d = -(a * P[3 * v0] + b * P[3 * v0 + 1] + c * P[3 * v0 + 2]), w = l / 2;
    for (let k = 0; k < 3; k++) addQ(F[3 * f + k], a, b, c, d, w);
  }
  const ekey = (a, b) => a < b ? a * nv + b : b * nv + a;
  const edgeCount = new Map();
  for (let f = 0; f < nf; f++) for (let k = 0; k < 3; k++) {
    const a = F[3 * f + k], b = F[3 * f + (k + 1) % 3], key = ekey(a, b);
    edgeCount.set(key, (edgeCount.get(key) || 0) + 1);
  }
  for (let f = 0; f < nf; f++) for (let k = 0; k < 3; k++) {
    const a = F[3 * f + k], b = F[3 * f + (k + 1) % 3];
    if (edgeCount.get(ekey(a, b)) !== 1) continue;
    const n = faceN(f), ex = P[3 * b] - P[3 * a], ey = P[3 * b + 1] - P[3 * a + 1], ez = P[3 * b + 2] - P[3 * a + 2];
    let px = ey * n[2] - ez * n[1], py = ez * n[0] - ex * n[2], pz = ex * n[1] - ey * n[0];
    const l = Math.hypot(px, py, pz); if (l < 1e-20) continue; px /= l; py /= l; pz /= l;
    const d = -(px * P[3 * a] + py * P[3 * a + 1] + pz * P[3 * a + 2]), w = (ex * ex + ey * ey + ez * ez) * 10;
    addQ(a, px, py, pz, d, w); addQ(b, px, py, pz, d, w);
  }
  const boundary = new Uint8Array(nv);
  for (const [key, c] of edgeCount) if (c === 1) { boundary[Math.floor(key / nv)] = 1; boundary[key % nv] = 1; }

  const ver = new Uint32Array(nv), vAlive = new Uint8Array(nv).fill(1);
  const EA = [], EB = [], EV = [], EX = [];
  const q = new Float64Array(10);
  const opt = (a, b) => {
    for (let i = 0; i < 10; i++) q[i] = Q[a * 10 + i] + Q[b * 10 + i];
    const err = (x, y, z) => q[0] * x * x + 2 * q[1] * x * y + 2 * q[2] * x * z + 2 * q[3] * x + q[4] * y * y + 2 * q[5] * y * z + 2 * q[6] * y + q[7] * z * z + 2 * q[8] * z + q[9];
    if (boundary[a] && !boundary[b]) return [Math.max(0, err(P[3 * a], P[3 * a + 1], P[3 * a + 2])), [P[3 * a], P[3 * a + 1], P[3 * a + 2]]];
    if (boundary[b] && !boundary[a]) return [Math.max(0, err(P[3 * b], P[3 * b + 1], P[3 * b + 2])), [P[3 * b], P[3 * b + 1], P[3 * b + 2]]];
    const A = q[0], B = q[1], C = q[2], D = q[4], E = q[5], Fq = q[7];
    const det = A * (D * Fq - E * E) - B * (B * Fq - E * C) + C * (B * E - D * C);
    let best = null, bc = Infinity;
    if (Math.abs(det) > 1e-12) {
      const r0 = -q[3], r1 = -q[6], r2 = -q[8];
      const x = (r0 * (D * Fq - E * E) - B * (r1 * Fq - E * r2) + C * (r1 * E - D * r2)) / det;
      const y = (A * (r1 * Fq - E * r2) - r0 * (B * Fq - E * C) + C * (B * r2 - r1 * C)) / det;
      const z = (A * (D * r2 - r1 * E) - B * (B * r2 - r1 * C) + r0 * (B * E - D * C)) / det;
      const mx = (P[3 * a] + P[3 * b]) / 2, my = (P[3 * a + 1] + P[3 * b + 1]) / 2, mz = (P[3 * a + 2] + P[3 * b + 2]) / 2;
      const el = Math.hypot(P[3 * a] - P[3 * b], P[3 * a + 1] - P[3 * b + 1], P[3 * a + 2] - P[3 * b + 2]);
      if (Math.hypot(x - mx, y - my, z - mz) < el) { best = [x, y, z]; bc = err(x, y, z); }
    }
    for (const t of [0, 0.5, 1]) {
      const x = P[3 * a] + (P[3 * b] - P[3 * a]) * t, y = P[3 * a + 1] + (P[3 * b + 1] - P[3 * a + 1]) * t, z = P[3 * a + 2] + (P[3 * b + 2] - P[3 * a + 2]) * t;
      const e = err(x, y, z); if (e < bc) { bc = e; best = [x, y, z]; }
    }
    return [Math.max(0, bc), best];
  };
  const heap = new Heap();
  const pushEdge = (a, b) => {
    const [c, p] = opt(a, b), id = EA.length;
    EA.push(a); EB.push(b); EV.push(ver[a] + ver[b] * 65536); EX.push(p); heap.push(c, id);
  };
  for (const key of edgeCount.keys()) pushEdge(Math.floor(key / nv), key % nv);
  edgeCount.clear();

  const neighbors = v => { const s = new Set(); for (const f of vf[v]) if (alive[f]) for (let k = 0; k < 3; k++) { const w = F[3 * f + k]; if (w !== v) s.add(w); } return s; };
  const flips = (v, other, p) => {
    const sx = P[3 * v], sy = P[3 * v + 1], sz = P[3 * v + 2];
    let bad = false;
    for (const f of vf[v]) {
      if (!alive[f]) continue;
      const a = F[3 * f], b = F[3 * f + 1], c = F[3 * f + 2];
      if (a === other || b === other || c === other) continue;
      const n0 = faceN(f);
      P[3 * v] = p[0]; P[3 * v + 1] = p[1]; P[3 * v + 2] = p[2];
      const n1 = faceN(f);
      P[3 * v] = sx; P[3 * v + 1] = sy; P[3 * v + 2] = sz;
      const l0 = Math.hypot(n0[0], n0[1], n0[2]), l1 = Math.hypot(n1[0], n1[1], n1[2]);
      if (l1 < 1e-18 || (n0[0] * n1[0] + n0[1] * n1[1] + n0[2] * n1[2]) / (l0 * l1 + 1e-30) < 0.2) { bad = true; break; }
    }
    return bad;
  };

  while (nf > target && heap.size) {
    const [, id] = heap.pop();
    const a = EA[id], b = EB[id];
    if (!vAlive[a] || !vAlive[b] || EV[id] !== ver[a] + ver[b] * 65536) continue;
    const p = EX[id];
    const na = neighbors(a), nb = neighbors(b);
    let shared = 0; for (const w of na) if (nb.has(w)) shared++;
    let edgeFaces = 0;
    for (const f of vf[a]) if (alive[f] && (F[3 * f] === b || F[3 * f + 1] === b || F[3 * f + 2] === b)) edgeFaces++;
    if (shared !== edgeFaces || edgeFaces === 0) continue;
    if (flips(a, b, p) || flips(b, a, p)) continue;
    for (const f of vf[b]) {
      if (!alive[f]) continue;
      const t = 3 * f;
      if (F[t] === a || F[t + 1] === a || F[t + 2] === a) { alive[f] = 0; nf--; continue; }
      for (let k = 0; k < 3; k++) if (F[t + k] === b) F[t + k] = a;
      vf[a].push(f);
    }
    vf[a] = vf[a].filter(f => alive[f]);
    vf[b] = []; vAlive[b] = 0;
    P[3 * a] = p[0]; P[3 * a + 1] = p[1]; P[3 * a + 2] = p[2];
    for (let i = 0; i < 10; i++) Q[a * 10 + i] += Q[b * 10 + i];
    if (boundary[b]) boundary[a] = 1;
    ver[a] = (ver[a] + 1) % 65536;
    for (const w of neighbors(a)) pushEdge(a, w);
  }
  const remap = new Int32Array(nv).fill(-1), outP = [], outI = [];
  for (let f = 0; f < F.length / 3; f++) {
    if (!alive[f]) continue;
    for (let k = 0; k < 3; k++) {
      const v = F[3 * f + k];
      if (remap[v] < 0) { remap[v] = outP.length / 3; outP.push(P[3 * v], P[3 * v + 1], P[3 * v + 2]); }
      outI.push(remap[v]);
    }
  }
  return { pos: Float64Array.from(outP), idx: Uint32Array.from(outI) };
}

module.exports = { weld, simplify };
