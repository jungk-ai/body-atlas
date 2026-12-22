// Which BodyParts3D concepts make up each mesh of the Urinary Atlas.
// Each entry: [meshId, partKey, layer, side, [concept names | /regex/ | 'FJ:<element id>'], use]
// use: 'mesh' (shipped and drawn), 'line' (only its centre line is shipped), 'shape' (both)
'use strict';
const ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];
const SIDES = [['L', 'left'], ['R', 'right']];
const M = [];
for (const [S, s] of SIDES) {
  M.push(['kid' + S, S === 'L' ? 'leftKidney' : 'rightKidney', 'kidneys', S, [`${s} kidney`], 'mesh']);
  M.push(['adr' + S, 'adrenal', 'kidneys', S, [`${s} adrenal gland`], 'mesh']);
  M.push(['ureter' + S, 'ureters', 'tract', S, [`${s} ureter`], 'line']);
  M.push(['cia' + S, 'aorta', 'vessels', S, [`${s} common iliac artery`], 'shape']);
  M.push(['eia' + S, 'aorta', 'vessels', S, [`${s} external iliac artery`], 'shape']);
  M.push(['iia' + S, 'aorta', 'vessels', S, [`${s} internal iliac artery`], 'mesh']);
  M.push(['civ' + S, 'aorta', 'vessels', S, [`${s} common iliac vein`], 'shape']);
  M.push(['eiv' + S, 'aorta', 'vessels', S, [`${s} external iliac vein`], 'shape']);
  M.push(['ra' + S, 'renalArtery', 'vessels', S, [`${s} renal artery`], 'line']);
  M.push(['rib' + S + '11', 'skeleton', 'body', S, [`${s} eleventh rib`], 'mesh']);
  M.push(['rib' + S + '12', 'skeleton', 'body', S, [`${s} twelfth rib`], 'mesh']);
  M.push(['rib' + S + '10', 'skeleton', 'body', S, [`${s} tenth rib`], 'mesh']);
  M.push(['rib' + S + '9', 'skeleton', 'body', S, [`${s} ninth rib`], 'mesh']);
  M.push(['hip' + S, 'skeleton', 'body', S, [`${s} hip bone`], 'mesh']);
}
M.push(['rvL', 'renalVein', 'vessels', 'L', ['FJ:FJ3477'], 'line']);     // trunk only (the other file is its branches in the kidney)
M.push(['rvR', 'renalVein', 'vessels', 'R', ['FJ:FJ3577'], 'line']);
M.push(['aorta', 'aorta', 'vessels', '', ['abdominal aorta'], 'shape']);
M.push(['ivc', 'aorta', 'vessels', '', ['FJ:FJ3659'], 'shape']);        // the abdominal part of the vena cava
M.push(['bladder', 'bladder', 'tract', '', ['urinary bladder'], 'mesh']);
M.push(['urethra', 'urethra', 'tract', '', ['urethra'], 'line']);
M.push(['prostate', 'prostate', 'tract', '', ['prostate'], 'mesh']);
for (const [lv, n] of [['T9', 'ninth thoracic'], ['T10', 'tenth thoracic'], ['T11', 'eleventh thoracic'], ['T12', 'twelfth thoracic'], ...ORD.slice(0, 5).map((o, i) => ['L' + (i + 1), o + ' lumbar'])])
  M.push(['v' + lv, 'skeleton', 'body', '', [n + ' vertebra'], 'mesh']);
M.push(['sacrum', 'skeleton', 'body', '', ['sacrum'], 'mesh']);
module.exports = { MESHES: M };
