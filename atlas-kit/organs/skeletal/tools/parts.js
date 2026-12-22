// Which BodyParts3D concepts make up each mesh of the Skeletal Atlas.
// Each entry: [meshId, partKey, layer, side ('L' | 'R' | ''), [concept names or /regex/]]
'use strict';
const ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];
const SIDES = [['L', 'left'], ['R', 'right']];
const M = [];

// skull
M.push(['frontal', 'frontal', 'skull', '', ['frontal bone']]);
M.push(['parietal', 'parietal', 'skull', '', ['left parietal bone', 'right parietal bone']]);
M.push(['temporal', 'temporal', 'skull', '', ['left temporal bone', 'right temporal bone']]);
M.push(['occipital', 'occipital', 'skull', '', ['occipital bone']]);
M.push(['sphenoid', 'sphenoid', 'skull', '', ['sphenoid bone']]);
M.push(['ethmoid', 'ethmoid', 'skull', '', ['ethmoid', 'vomer']]);
M.push(['lacrimal', 'lacrimal', 'skull', '', ['left lacrimal bone', 'right lacrimal bone']]);
M.push(['nasal', 'nasal', 'skull', '', ['left nasal bone', 'right nasal bone']]);
M.push(['zygomatic', 'zygomatic', 'skull', '', ['left zygomatic bone', 'right zygomatic bone']]);
M.push(['maxilla', 'maxilla', 'skull', '', ['left maxilla', 'right maxilla', 'left palatine bone', 'right palatine bone', 'left inferior nasal concha', 'right inferior nasal concha']]);
M.push(['teethU', 'maxilla', 'skull', '', [/^(left|right) upper .*tooth$/]]);
M.push(['mandible', 'mandible', 'skull', '', ['mandible']]);
M.push(['teethL', 'mandible', 'skull', '', [/^(left|right) lower .*tooth$/]]);

// spine
const VN = { C: ['atlas', 'axis', ...ORD.slice(2, 7).map(o => o + ' cervical vertebra')], T: ORD.map(o => o + ' thoracic vertebra'), L: ORD.slice(0, 5).map(o => o + ' lumbar vertebra') };
for (const t of ['C', 'T', 'L']) VN[t].forEach((n, i) => {
  const lv = t + (i + 1), part = { C: 'cervical', T: 'thoracic', L: 'lumbar' }[t];
  M.push(['v' + lv, part, 'trunk', '', [n]]);
  // the T12/L1 disc is only filed under the generic name, as element FJ3211
  M.push(['d' + lv, 'vertebralColumn', 'cartilage', '', [lv === 'T12' ? 'FJ:FJ3211' : 'intervertebral disk of ' + n]]);
});
M.push(['sacrum', 'sacrum', 'trunk', '', ['sacrum']]);
M.push(['coccyx', 'coccyx', 'trunk', '', ['coccyx', /coccygeal vertebra/]]);

// chest
M.push(['sternum', 'sternum', 'trunk', '', ['manubrium', 'body of sternum', 'xiphoid process']]);
for (const [S, s] of SIDES) {
  ORD.forEach((o, i) => M.push([`rib${S}${i + 1}`, 'rib', 'trunk', S, [`${s} ${o} rib`]]));
  ORD.slice(0, 10).forEach((o, i) => M.push([`cc${S}${i + 1}`, 'cartilage', 'cartilage', S, [`${s} ${o} costal cartilage`]]));
}

// limbs
for (const [S, s] of SIDES) {
  M.push(['clav' + S, 'clavicle', 'arms', S, [`${s} clavicle`]]);
  M.push(['scap' + S, 'scapula', 'arms', S, [`${s} scapula`]]);
  M.push(['hum' + S, 'humerus', 'arms', S, [`${s} humerus`]]);
  M.push(['rad' + S, 'radius', 'arms', S, [`${s} radius`]]);
  M.push(['uln' + S, 'ulna', 'arms', S, [`${s} ulna`]]);
  M.push(['carp' + S, 'carpals', 'arms', S, ['scaphoid', 'lunate', 'triquetral', 'pisiform', 'trapezium', 'trapezoid', 'capitate', 'hamate'].map(b => `${s} ${b}`)]);
  M.push(['mc' + S, 'metacarpals', 'arms', S, ORD.slice(0, 5).map(o => `${s} ${o} metacarpal bone`)]);
  M.push(['fing' + S, 'handPhalanges', 'arms', S, [new RegExp(`^(proximal|middle|distal) phalanx of ${s} (thumb|index finger|middle finger|ring finger|little finger)$`)]]);
  M.push(['hip' + S, 'hipBone', 'legs', S, [`${s} hip bone`]]);
  M.push(['fem' + S, 'femur', 'legs', S, [`${s} femur`]]);
  M.push(['pat' + S, 'patella', 'legs', S, [`${s} patella`]]);
  M.push(['tib' + S, 'tibia', 'legs', S, [`${s} tibia`]]);
  M.push(['fib' + S, 'fibula', 'legs', S, [`${s} fibula`]]);
  M.push(['tars' + S, 'tarsals', 'legs', S, [...['talus', 'calcaneus', 'cuboid bone', 'medial cuneiform bone', 'intermediate cuneiform bone', 'lateral cuneiform bone'].map(b => `${s} ${b}`), `navicular bone of ${s} foot`]]);
  M.push(['mt' + S, 'metatarsals', 'legs', S, ORD.slice(0, 5).map(o => `${s} ${o} metatarsal bone`)]);
  M.push(['toe' + S, 'footPhalanges', 'legs', S, [new RegExp(`^(proximal|middle|distal) phalanx of ${s} (big toe|second toe|third toe|fourth toe|little toe)$`)]]);
}
module.exports = { MESHES: M };
