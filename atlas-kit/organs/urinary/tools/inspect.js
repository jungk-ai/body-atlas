// usage: node inspect.js <bp3d dir> [out files.json]
// Resolve every mesh's concepts to element files and report what is found / missing.
'use strict';
const fs = require('fs'), path = require('path');
const { MESHES } = require('./parts.js');
const DIR = process.argv[2], OUTF = process.argv[3] || path.join(DIR, 'files.json');
const rows = fs.readFileSync(path.join(DIR, 'isa_element_parts.txt'), 'utf8').trim().split('\n').slice(1).map(l => l.split('\t'));
const byName = new Map();
for (const [, name, fj] of rows) { if (!byName.has(name)) byName.set(name, new Set()); byName.get(name).add(fj); }
const objDir = path.join(DIR, 'obj');
const out = {};
for (const [id, part, layer, side, concepts] of MESHES) {
  const files = new Set(), miss = [];
  for (const c of concepts) {
    if (typeof c === 'string' && c.startsWith('FJ:')) files.add(c.slice(3));
    else if (c instanceof RegExp) { let n = 0; for (const [name, s] of byName) if (c.test(name)) { s.forEach(f => files.add(f)); n++; } if (!n) miss.push(String(c)); }
    else if (byName.has(c)) byName.get(c).forEach(f => files.add(f)); else miss.push(c);
  }
  out[id] = [...files];
  const sz = [...files].reduce((s, f) => { try { return s + fs.statSync(path.join(objDir, f + '.obj')).size; } catch { return s; } }, 0);
  console.log(id.padEnd(10), String(files.size).padStart(3), 'files', (sz / 1e6).toFixed(1).padStart(6), 'MB', miss.length ? 'MISSING ' + miss.join(' | ') : '');
}
fs.writeFileSync(OUTF, JSON.stringify(out));
