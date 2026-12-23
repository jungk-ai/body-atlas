/* =====================================================================
   Joints & Movement Atlas — organ module for the Atlas kit (see atlas-kit/README.md)
   The Skeletal Atlas bones (BodyParts3D, CC BY 4.0, organ.data copied from
   organs/skeletal) rigged as a chain of joints: each joint is a group at its
   real centre that turns about anatomical axes. The left limbs, jaw, neck and
   spine move; the right limbs stay still for comparison.
   Model space: metres, feet at y = 0, x → patient's left, z → front; `sk` is scaled ×2.
   ===================================================================== */
const CONFIG = {
  id: 'joints', heroView: 'hero', introCut: 'none', resetCut: 'none', quizCut: 'none',
  defaultDisease: 'frozenShoulder', glass: [], minorDist: 4.2,
  quizPool: ['shoulder', 'elbow', 'radioulnar', 'wrist', 'thumb', 'fingers', 'hip', 'knee', 'ankle', 'subtalar', 'toes', 'tmj', 'atlantoaxial', 'neck', 'spine'],
  quizLayers: ['bones'],
  conditionGroups: [['Shoulder', ['frozenShoulder', 'dislocation']], ['Knee & ankle', ['aclTear', 'ankleSprain']]],
  state: { tour: null },
};
const CUTS = { none: {}, inside: {} };

/* ---------------------------------------------------------------------
   Content: one entry per joint
   --------------------------------------------------------------------- */
const J_ = (name, group, c, tag, about, fn, clin, facts, view) => ({ name, group, c, tag, about, fn, clin, facts, view, cut: null });
const PARTS = {
  shoulder: J_('Shoulder Joint', 'Ball-and-socket', '#64d2ff', 'The most mobile joint of the body',
    `The <b>glenohumeral joint</b>: the round head of the <b>humerus</b> sits in the shallow <b>glenoid</b> of the scapula, deepened by a rim of cartilage (the labrum). A loose capsule and the rotator cuff muscles hold it together.`,
    `Moves in every direction: flexion 0–180°, extension 0–60°, abduction 0–180° (with the shoulder blade turning), adduction, and medial (70°) and lateral (90°) rotation, plus circumduction.`,
    `Its shallow socket trades stability for movement — it is the joint that dislocates most often. Frozen shoulder stiffens its capsule.`,
    [['Ball & socket', 'Joint type'], ['3', 'Axes of movement'], ['180°', 'Flexion / abduction'], ['Most', 'Dislocated joint']], 'shoulder'),
  elbow: J_('Elbow Joint', 'Hinge', '#30d158', 'A hinge between the arm and forearm',
    `The trochlea of the <b>humerus</b> fits the trochlear notch of the <b>ulna</b>, and the capitulum meets the head of the radius, inside one capsule with collateral ligaments at each side.`,
    `Flexion 0–145° and extension back to 0° (a few degrees of hyperextension in some people). Biceps, brachialis and brachioradialis flex it; triceps extends it.`,
    `A fall on an outstretched hand can break the bones around it; children's elbows are prone to "pulled elbow" when lifted by the hand.`,
    [['Hinge', 'Joint type'], ['1', 'Axis'], ['145°', 'Flexion'], ['Ulnar nerve', 'Funny bone']], 'elbow'),
  radioulnar: J_('Radioulnar Joints', 'Pivot', '#ffd60a', 'Turn the palm up and down',
    `At the elbow the head of the <b>radius</b> spins inside a ring-shaped ligament (annular ligament) against the <b>ulna</b>; at the wrist the end of the radius swings around the head of the ulna.`,
    `Pronation (palm down, about 80°) and supination (palm up, about 85°) — the radius crosses over the ulna, which stays still.`,
    `"Pulled elbow" in toddlers is the radial head slipping out of its annular ligament; it pops back with a gentle twist.`,
    [['Pivot', 'Joint type'], ['80° / 85°', 'Pronation / supination'], ['Radius', 'The bone that turns'], ['2', 'Joints (top and bottom)']], 'forearm'),
  wrist: J_('Wrist Joint', 'Condyloid', '#bf5af2', 'An oval joint between the forearm and hand',
    `The <b>radiocarpal joint</b>: the oval end of the <b>radius</b> (and a disc of cartilage over the ulna) cups the first row of <b>carpal bones</b> — scaphoid, lunate and triquetrum.`,
    `Flexion (about 80°), extension (about 70°), radial deviation (20°) and ulnar deviation (35°), and circumduction — but no rotation.`,
    `A fall on the outstretched hand breaks the end of the radius (Colles fracture) or the scaphoid; carpal tunnel syndrome affects the nerve in front of the wrist.`,
    [['Condyloid', 'Joint type'], ['2', 'Axes'], ['80° / 70°', 'Flexion / extension'], ['No', 'Rotation']], 'hand'),
  thumb: J_('Thumb Saddle Joint', 'Saddle', '#ff9f0a', 'The saddle that lets the thumb oppose',
    `The first <b>carpometacarpal joint</b>: the base of the <b>first metacarpal</b> sits on the <b>trapezium</b>; both surfaces are saddle-shaped, curved one way and hollowed the other.`,
    `Flexion and extension, abduction and adduction, and — combining them with a little rotation — <b>opposition</b>, touching the thumb to each fingertip.`,
    `The commonest site of hand osteoarthritis, causing pain at the base of the thumb when pinching or opening jars.`,
    [['Saddle', 'Joint type'], ['2', 'Axes'], ['Opposition', 'Special movement'], ['Arthritis', 'Common here']], 'hand'),
  fingers: J_('Knuckle Joints', 'Condyloid', '#ff6b9a', 'The knuckle joints of the fingers',
    `The <b>metacarpophalangeal (MCP) joints</b>: the rounded heads of the <b>metacarpals</b> meet the bases of the <b>proximal phalanges</b>. (The joints further along the fingers are hinges.)`,
    `Flexion (about 90°), a little extension, and abduction / adduction to spread and close the fingers.`,
    `Rheumatoid arthritis typically swells these joints and can drift the fingers toward the little finger.`,
    [['Condyloid', 'Joint type'], ['90°', 'Flexion'], ['Spread', 'And close the fingers'], ['RA', 'Often affected']], 'hand'),
  hip: J_('Hip Joint', 'Ball-and-socket', '#5e9cff', 'A deep, stable ball and socket',
    `The head of the <b>femur</b> fits deep into the cup-shaped <b>acetabulum</b> of the hip bone, deepened by the labrum and held by the strongest ligaments of the body.`,
    `Flexion (about 120° with the knee bent), extension (20°), abduction (45°), adduction (25°), medial and lateral rotation (35–45°), and circumduction — swinging the leg around in a cone.`,
    `Much more stable than the shoulder; worn hips are replaced with an artificial ball and socket (hip replacement).`,
    [['Ball & socket', 'Joint type'], ['3', 'Axes'], ['120°', 'Flexion'], ['Deep', 'Stable socket']], 'hip'),
  knee: J_('Knee Joint', 'Hinge', '#30d1a8', 'The largest joint of the body',
    `The condyles of the <b>femur</b> roll and glide on the <b>tibia</b>, cushioned by the menisci, with the <b>patella</b> in front. Four main ligaments hold it: the anterior and posterior cruciates inside, and the medial and lateral collaterals at the sides.`,
    `Flexion 0–140° and extension to 0°; when bent it can rotate slightly, and it "locks" with a small turn as it straightens.`,
    `ACL and meniscus tears are common sports injuries; osteoarthritis of the knee is very common with age.`,
    [['Hinge', 'Modified'], ['140°', 'Flexion'], ['4', 'Main ligaments'], ['Largest', 'Joint']], 'knee'),
  ankle: J_('Ankle Joint', 'Hinge', '#ff453a', 'A hinge between the leg and foot',
    `The <b>talocrural joint</b>: the <b>talus</b> sits in a slot (the mortise) formed by the ends of the <b>tibia</b> and <b>fibula</b> — the bumps you feel at either side are the malleoli.`,
    `Dorsiflexion (lifting the foot, about 20°) and plantarflexion (pointing the foot, about 50°).`,
    `Sprains usually tear the lateral ligaments when the foot rolls inward; ankle fractures break the malleoli.`,
    [['Hinge', 'Joint type'], ['20° / 50°', 'Dorsi / plantarflexion'], ['Mortise', 'Its slot'], ['Sprains', 'Very common']], 'foot'),
  subtalar: J_('Subtalar Joint', 'Plane (gliding)', '#ff8a80', 'Tilts the sole in and out',
    `The <b>talus</b> glides on the <b>calcaneus</b> below it (with the joints just in front, toward the navicular and cuboid).`,
    `Inversion (sole turned inward, about 35°) and eversion (sole turned outward, about 15°) — adapting the foot to uneven ground.`,
    `Rolling into inversion is how most ankle sprains happen.`,
    [['Plane', 'Joint type'], ['35° / 15°', 'Inversion / eversion'], ['Talus', 'On the calcaneus'], ['Uneven ground', 'Its job']], 'foot'),
  toes: J_('Toe Joints', 'Condyloid', '#a4e06a', 'The joints at the ball of the foot',
    `The <b>metatarsophalangeal (MTP) joints</b>: the heads of the <b>metatarsals</b> meet the bases of the toes' <b>proximal phalanges</b>.`,
    `Extension (about 70°) — essential for push-off when walking — and flexion (about 40°), with a little spreading.`,
    `The big-toe joint is the classic site of gout, and of bunions (hallux valgus).`,
    [['Condyloid', 'Joint type'], ['70°', 'Extension'], ['Push-off', 'In walking'], ['Gout', 'Big toe']], 'foot'),
  tmj: J_('Jaw Joint (TMJ)', 'Hinge & gliding', '#ffb86b', 'Raises, lowers and slides the jaw',
    `The <b>temporomandibular joint</b>: the condyle of the <b>mandible</b> sits in a hollow of the <b>temporal bone</b>, with a disc of cartilage between them that divides the joint in two.`,
    `<b>Depression</b> (lowering the jaw to open the mouth) and <b>elevation</b> (raising it to close), like a hinge; <b>protraction</b> (sliding the jaw forward, about 8 mm) and <b>retraction</b> (sliding it back), plus side-to-side movement for grinding. When the mouth opens wide the condyle also glides forward onto a ridge (the articular eminence).`,
    `Jaw-joint disorders cause clicking, pain and headaches; a jaw can dislocate when yawning very wide.`,
    [['Hinge + glide', 'Joint type'], ['≈ 45 mm', 'Mouth opening'], ['Disc', 'Inside'], ['Clicking', 'Common']], 'head'),
  atlantoaxial: J_('Atlantoaxial Joint', 'Pivot', '#7ae0ff', 'Turns the head "no"',
    `The ring of the first neck vertebra (<b>atlas</b>, C1) turns around the peg (dens) of the second (<b>axis</b>, C2), held by the transverse ligament.`,
    `Rotation of the head to each side — about half of all neck rotation happens here (≈ 45° each way).`,
    `Rheumatoid arthritis or injury can loosen the transverse ligament, endangering the spinal cord.`,
    [['Pivot', 'Joint type'], ['≈ 45°', 'Each way'], ['Dens', 'The peg'], ['C1–C2', 'Level']], 'neck'),
  neck: J_('Neck', 'Cartilaginous & plane', '#9be27a', 'Many small joints that move the head',
    `Seven <b>cervical vertebrae</b> joined by intervertebral discs (cartilaginous joints) and pairs of small gliding facet joints. Nodding "yes" happens mostly between the skull and the atlas.`,
    `Flexion (chin to chest, about 60°), extension (about 70°), side bending (45°) and rotation (with the atlantoaxial joint, about 80°).`,
    `Whiplash strains the neck's soft tissues; worn discs and facet joints (spondylosis) can press on nerves.`,
    [['Discs + facets', 'Joints'], ['7', 'Vertebrae'], ['60° / 70°', 'Flexion / extension'], ['Whiplash', 'Injury']], 'neck'),
  spine: J_('Trunk (Spine)', 'Cartilaginous & plane', '#c6e86b', 'Small movements that add up',
    `Seventeen vertebrae joined by <b>intervertebral discs</b> (cartilaginous joints) and gliding <b>facet joints</b>. Each joint moves only a few degrees, but together they bend the trunk a long way.`,
    `Flexion (about 80°), extension (about 30°), side bending (about 35°) and rotation (about 40°, mostly in the thoracic spine).`,
    `A slipped (herniated) disc in the lower back can press on a nerve root, causing sciatica.`,
    [['Discs + facets', 'Joints'], ['17', 'Vertebrae (T + L)'], ['80°', 'Flexion'], ['Sciatica', 'Disc problem']], 'spine'),
  cartilage: J_('Articular Cartilage', 'Inside a joint', '#64b5ff', 'The smooth, slippery covering of joint surfaces',
    `A layer of glassy hyaline cartilage, 2–4 mm thick, covers the ends of the bones inside synovial joints (shown blue with <b>Inside</b>).`,
    `Makes the surfaces almost frictionless and spreads the load; it has no blood vessels and is fed by the joint fluid.`,
    `It heals poorly; wear of the cartilage is osteoarthritis.`,
    [['Hyaline', 'Type'], ['2–4 mm', 'Thick'], ['No blood vessels', 'Heals poorly'], ['Osteoarthritis', 'Wear']], 'knee'),
  capsule: J_('Joint Capsule & Synovium', 'Inside a joint', '#e7a0ff', 'The sleeve that seals each joint',
    `A tough fibrous sleeve joins the two bones; its inner lining, the <b>synovial membrane</b>, makes the slippery synovial fluid. (Shown with <b>Inside</b>, or when a joint is opened.)`,
    `Holds the joint together, keeps the fluid in, and its nerve endings sense the joint's position.`,
    `An inflamed synovium swells and aches (synovitis); a stiff, shrunken capsule is frozen shoulder.`,
    [['Fibrous', 'Outer layer'], ['Synovium', 'Inner lining'], ['Synovial fluid', 'Lubricant'], ['Synovitis', 'Inflammation']], 'shoulder'),
  ligaments: J_('Ligaments', 'Inside a joint', '#ffe07a', 'Strong bands joining bone to bone',
    `Bands of dense connective tissue between bones. Shown here: the knee's anterior and posterior cruciate and collateral ligaments, and the ankle's anterior talofibular and calcaneofibular ligaments.`,
    `Guide movement and stop the bones moving too far — watch them stretch as you move the knee and ankle.`,
    `Torn ligaments ("sprains") heal slowly; the ACL often needs rebuilding with a tendon graft.`,
    [['Bone to bone', 'Join'], ['Collagen', 'Made of'], ['Sprain', 'A tear'], ['ACL', 'Often torn']], 'knee'),
};
const JOINT_KEYS = ['shoulder', 'elbow', 'radioulnar', 'wrist', 'thumb', 'fingers', 'hip', 'knee', 'ankle', 'subtalar', 'toes', 'tmj', 'atlantoaxial', 'neck', 'spine'];

const DISEASES = {
  frozenShoulder: { name: 'Frozen Shoulder', short: 'Frozen shoulder', c: '#64d2ff', part: 'shoulder', joint: 'shoulder', where: 'Left shoulder capsule', tag: 'The capsule thickens, tightens and stiffens',
    stages: ['Freezing', 'Frozen', 'Thawing'],
    overview: `In frozen shoulder (adhesive capsulitis) the shoulder's capsule becomes inflamed, then thick, scarred and tight. Movement in every direction is lost — especially lateral rotation and abduction — whether the patient moves the arm or someone else moves it for them. It passes through painful "freezing", stiff "frozen" and slowly improving "thawing" stages over one to three years.`,
    model: ['The capsule is inflamed (red) and movement starts to hurt', 'The capsule is thick and tight — every movement stops early (watch Play)', 'Movement slowly returns as the capsule loosens'],
    symptoms: ['Aching shoulder, worse at night', 'Stiffness in every direction', 'Can\u2019t reach behind the back or overhead', 'Pain at the end of movement'],
    risks: ['Age 40–60', 'Diabetes', 'Thyroid disease', 'After immobilising the arm (injury, surgery)', 'Female sex'],
    treatment: `Pain relief, gentle stretching and physiotherapy; a steroid injection can ease the painful stage. If it doesn't improve, a hydrodilatation injection or keyhole release of the capsule can help. Most people recover, slowly.`,
    facts: [['1–3 years', 'Usual course'], ['≈ 2–5%', 'Of people'], ['Diabetes', 'Main risk'], ['Lateral rotation', 'Lost first']],
    limit: { shoulder: 0.72 }, pain: [1, 7], test: ['Passive lateral rotation', '°', 90, 20, 0],
    find: 'Painful, equally reduced active and passive movement, especially lateral rotation; X-rays are normal.',
    view: 'shoulder', cut: 'none' },
  dislocation: { name: 'Shoulder Dislocation', short: 'Dislocation', c: '#ff6b6b', part: 'shoulder', joint: 'shoulder', where: 'Left shoulder', tag: 'The ball comes out of the socket',
    stages: ['Subluxation', 'Dislocated', 'With labrum tear'],
    overview: `Most shoulder dislocations are <b>anterior</b>: a fall or tackle with the arm out to the side and turned outward levers the head of the humerus forward and down out of the shallow glenoid. The capsule and labrum tear, and after one dislocation it often happens again.`,
    model: ['The humeral head slips partly out (subluxation)', 'The head lies in front of and below the socket — the shoulder loses its round outline', 'The torn capsule and labrum leave the joint unstable'],
    symptoms: ['Severe pain after the injury', 'The shoulder looks squared off', 'The arm is held out and turned outward', 'Can\u2019t move the arm', 'Numbness over the outer shoulder (nerve stretch)'],
    risks: ['Contact sports', 'Falls', 'Age under 25 (recurrence)', 'Loose joints', 'Previous dislocation'],
    treatment: `The joint is put back (reduced) after pain relief or sedation, then rested in a sling and rehabilitated. Repeated dislocations are treated by surgically repairing the labrum and capsule.`,
    facts: [['≈ 95%', 'Are anterior'], ['Axillary nerve', 'At risk'], ['Up to 1 in 2', 'Recur if young'], ['Apprehension', 'Test']],
    limit: { shoulder: 0.92 }, pain: [2, 9], test: ['Apprehension test', '', 0, 1, 0], disloc: true,
    find: 'A squared-off shoulder with an empty socket; X-rays show the head of the humerus in front of and below the glenoid.',
    view: 'shoulder', cut: 'none' },
  aclTear: { name: 'ACL Tear', short: 'ACL tear', c: '#ffd60a', part: 'knee', joint: 'knee', where: 'Left knee', tag: 'The cruciate ligament that stops the tibia sliding forward tears',
    stages: ['Sprain', 'Partial tear', 'Complete rupture'],
    overview: `The anterior cruciate ligament (ACL) runs inside the knee from the back of the femur to the front of the tibia and stops the tibia sliding forward or twisting. It usually tears in a non-contact twist or landing — a "pop" and rapid swelling as the joint fills with blood. Without it the knee can give way on turning.`,
    model: ['The ACL is stretched and the knee swells', 'Part of the ACL tears', 'The ACL ruptures — the tibia can be pulled forward (anterior drawer)'],
    symptoms: ['A pop at injury', 'Rapid swelling', 'Knee feels unstable or gives way', 'Pain and reduced movement at first'],
    risks: ['Pivoting sports (football, basketball, skiing)', 'Female athletes', 'Poor landing technique', 'Previous ACL injury'],
    treatment: `Physiotherapy to strengthen the muscles around the knee; active people who want to return to pivoting sports usually have the ACL rebuilt with a tendon graft (often hamstring or patellar tendon), followed by about 9–12 months of rehabilitation.`,
    facts: [['Non-contact', 'Usual injury'], ['Lachman', 'Best test'], ['9–12 months', 'Rehab after surgery'], ['Graft', 'Reconstruction']],
    limit: { knee: 0.3 }, pain: [1, 6], test: ['Anterior drawer', 'mm', 0, 12, 0], acl: true,
    find: 'A positive Lachman and anterior drawer test (the tibia slides forward on the femur); an MRI confirms the tear.',
    view: 'knee', cut: 'inside' },
  ankleSprain: { name: 'Ankle Sprain', short: 'Ankle sprain', c: '#ff9f0a', part: 'ankle', joint: 'ankle', where: 'Left lateral ankle ligaments', tag: 'The foot rolls inward and the outer ligaments tear',
    stages: ['Grade 1 · stretch', 'Grade 2 · partial tear', 'Grade 3 · complete tear'],
    overview: `When the foot rolls inward (inversion) the ligaments on the outside of the ankle are stretched or torn — first the anterior talofibular ligament (ATFL), then the calcaneofibular ligament. The ankle swells and bruises; in a bad sprain the joint becomes loose.`,
    model: ['The ATFL is stretched and the outer ankle swells', 'The ATFL partly tears; the foot rolls in further', 'The ATFL and calcaneofibular ligament tear and the ankle is loose'],
    symptoms: ['Pain and swelling on the outer ankle', 'Bruising', 'Pain on walking', 'The ankle feels unstable (severe)'],
    risks: ['Sports with jumping and turning', 'Uneven ground', 'Previous sprain', 'Weak or slow peroneal muscles', 'High heels'],
    treatment: `Protection, rest, ice, compression and elevation at first, then early walking and balance exercises. A brace helps severe sprains; surgery is rarely needed. Balance training prevents repeat sprains.`,
    facts: [['ATFL', 'Torn first'], ['Inversion', 'Mechanism'], ['Most', 'Common sports injury'], ['Balance training', 'Prevents recurrence']],
    limit: { ankle: 0.35, subtalar: 0.25 }, pain: [1, 7], test: ['Anterior drawer (ankle)', 'mm', 0, 10, 0], sprain: true,
    find: 'Tenderness over the ATFL in front of the outer ankle bone; the ankle anterior drawer test shows laxity. X-ray (Ottawa rules) only if a fracture is possible.',
    view: 'ankle', cut: 'inside' },
};
const GROUPS = [
  ['Ball-and-socket', ['shoulder', 'hip']], ['Hinge', ['elbow', 'knee', 'ankle', 'tmj']], ['Pivot', ['radioulnar', 'atlantoaxial']],
  ['Condyloid', ['wrist', 'fingers', 'toes']], ['Saddle', ['thumb']], ['Plane & cartilaginous', ['subtalar', 'neck', 'spine']],
  ['Inside a joint', ['cartilage', 'capsule', 'ligaments']],
];
const LAYERS = [['bones', 'Bones', '#e9dcbc', true], ['joint', 'Capsules, cartilage & ligaments', '#64b5ff', true], ['axes', 'Axis of movement', '#ffd60a', true]];
Object.assign(ICONS.d, {
  frozenShoulder: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="9" r="4"/><path d="M12 13v8M8 4l1 1M16 4l-1 1M12 2v2"/></svg>',
  dislocation: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6c3 0 5 2 5 5" /><circle cx="15" cy="14" r="3.5"/><path d="M15 17.5V22"/></svg>',
  aclTear: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M8 3v7c0 1.5 1.8 2.5 4 2.5s4-1 4-2.5V3M8 21v-6c0-1.2 1.8-2 4-2s4 .8 4 2v6"/><path d="M10 10.5 11.5 12M14 13l-1.2-1.2"/></svg>',
  ankleSprain: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3v10l-4 4c-1 1-.5 3 1 3h11"/><path d="M14 13l2 2" opacity=".7"/></svg>',
});

/* ---------------------------------------------------------------------
   Bones (the Skeletal Atlas data) and a light bone material with baked occlusion
   --------------------------------------------------------------------- */
const BONE = {};
const LMK = await (async () => {
  const bin = Uint8Array.from(atob(ORGAN_DATA), c => c.charCodeAt(0));
  let buf;
  try { buf = await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }
  catch (e) { $('#ldMsg').textContent = 'Sorry — this browser is too old to unpack the 3D model. Please update it.'; throw e; }
  const hl = new DataView(buf).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl)));
  let off = 4 + hl;
  const take = (n, T) => { const a = new T(buf.slice(off, off + n * T.BYTES_PER_ELEMENT)); off += n * T.BYTES_PER_ELEMENT; return a; };
  for (const m of H.meshes) {
    const qp = take(m.nv * 3, Uint16Array), qi = take(m.ni, Uint16Array), ao = take(m.nv, Uint8Array);
    const pos = new Float32Array(m.nv * 3), idx = new Uint32Array(m.ni), aof = new Float32Array(m.nv);
    for (let k = 0; k < 3; k++) { let v = 0; const s = (m.hi[k] - m.lo[k]) / 65535; for (let i = 0; i < m.nv; i++) { v = (v + qp[k * m.nv + i]) & 0xffff; pos[3 * i + k] = m.lo[k] + v * s; } }
    { let v = 0; for (let i = 0; i < m.ni; i++) { v = (v + qi[i]) & 0xffff; idx[i] = v; } }
    for (let i = 0; i < m.nv; i++) aof[i] = ao[i] / 255;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.setAttribute('aAO', new THREE.BufferAttribute(aof, 1)); g.computeVertexNormals();
    BONE[m.id] = g;
  }
  return H.lm;
})();
const LP = a => V3(a[0], a[1], a[2]);
const meanOf = (g, keep) => { const P = g.attributes.position, v = V3(), c = V3(); let n = 0; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); if (!keep || keep(v)) { c.add(v); n++; } } return n ? c.multiplyScalar(1 / n) : c; };
const supportPt = (g, d, keep) => { const P = g.attributes.position, v = V3(), dn = d.clone().normalize(); let best = null, bd = -Infinity; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); if (keep && !keep(v)) continue; const s = v.dot(dn); if (s > bd) { bd = s; best = v.clone(); } } return best || V3(); };
function boneMaterial(color) {
  const m = mat({ color, roughness: 0.6, clearcoat: 0.1, clearcoatRoughness: 0.55 }, NO_CLIP);
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aAO;\nvarying float vAO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAO = aAO;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vAO;').replace('#include <aomap_fragment>', `#include <aomap_fragment>
  float occ = max(0.3, pow(clamp(vAO, 0.0, 1.0), 1.8));
  reflectedLight.indirectDiffuse *= occ; reflectedLight.directDiffuse *= mix(1.0, occ, 0.75);`);
  };
  m.customProgramCacheKey = () => 'jbone';
  return m;
}
const boneMat = boneMaterial('#d8c9a8'), movingMat = boneMaterial('#e3d6b6');
/* split a merged mesh (e.g. all five metacarpals) into its separate bones */
function pieces(geo) {
  const I = geo.index.array, n = geo.attributes.position.count, par = new Int32Array(n).map((_, i) => i), f = x => { while (par[x] !== x) x = par[x] = par[par[x]]; return x; };
  for (let t = 0; t < I.length; t += 3) { const a = f(I[t]); par[f(I[t + 1])] = a; par[f(I[t + 2])] = a; }
  const tri = new Map(); for (let t = 0; t < I.length; t += 3) { const r = f(I[t]); if (!tri.has(r)) tri.set(r, []); tri.get(r).push(I[t], I[t + 1], I[t + 2]); }
  return [...tri.values()].filter(l => l.length > 60).map(list => {
    const map = new Map(), idx = list.map(i => { if (!map.has(i)) map.set(i, map.size); return map.get(i); }), g = new THREE.BufferGeometry();
    for (const name of ['position', 'normal', 'aAO']) { const A = geo.attributes[name], k = A.itemSize, arr = new Float32Array(map.size * k); for (const [i, j] of map) for (let c = 0; c < k; c++) arr[j * k + c] = A.array[i * k + c]; g.setAttribute(name, new THREE.BufferAttribute(arr, k)); }
    g.setIndex(idx); g.userData.c = meanOf(g); return g;
  });
}
const mergeG = list => { if (list.length === 1) return list[0]; const pos = [], nor = [], ao = [], idx = []; let o = 0; for (const g of list) { pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); ao.push(...g.attributes.aAO.array); for (const i of g.index.array) idx.push(i + o); o += g.attributes.position.count; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('aAO', new THREE.Float32BufferAttribute(ao, 1)); g.setIndex(idx); return g; };

/* ---------------------------------------------------------------------
   The rig: groups at the real joint centres
   --------------------------------------------------------------------- */
const sk = new THREE.Group(); sk.scale.setScalar(2); model.add(sk);
const U2 = p => (p.isVector3 ? p.toArray() : p).map(v => v * 2);
const PIVOT = {};      // joint → rest centre (sk space)
const GROUP_OF = {};   // joint → the group that turns
function jointGroup(parent, pivot) {
  const g = new THREE.Group(); parent.add(g); sk.updateMatrixWorld(true);
  g.position.copy(parent.worldToLocal(pivot.clone().applyMatrix4(sk.matrixWorld))); return g;
}
const BONE_MESHES = [];
function bone(geo, parent, moving) {
  const m = new THREE.Mesh(geo, moving ? movingMat : boneMat); sk.add(m); sk.updateMatrixWorld(true); parent.attach(m);
  addPickable(m, 'bones'); m.userData.partAt = p => nearestJoint(p); BONE_MESHES.push(m); return m;
}
/* spine: a chain L5 → C1, each level pivoting on the disc below it */
const LVN = ['L5', 'L4', 'L3', 'L2', 'L1', ...Array.from({ length: 12 }, (_, i) => 'T' + (12 - i)), ...Array.from({ length: 7 }, (_, i) => 'C' + (7 - i))];
const LV = {};
{
  let parent = sk;
  for (const n of LVN) {
    const pivot = LMK.disc[n] ? LP(LMK.disc[n]) : n === 'T12' ? LP(LMK.body.T12).lerp(LP(LMK.body.L1), 0.5) : LP(LMK.body.C1).lerp(LP(LMK.body.C2), 0.5);
    const g = jointGroup(parent, pivot); LV[n] = { g, pivot, type: n[0] }; parent = g;
  }
  for (const n of LVN) { bone(BONE['v' + n], LV[n].g, n[0] === 'C' || n[0] === 'L'); if (BONE['d' + n]) bone(BONE['d' + n], LV[n].g); }
}
bone(BONE.sacrum, sk); for (const s of ['L', 'R']) bone(BONE['hip' + s], sk);
for (let i = 1; i <= 12; i++) for (const s of ['L', 'R']) bone(BONE[`rib${s}${i}`], LV['T' + i].g);
bone(BONE.sternum, LV.T4.g); for (let i = 1; i <= 7; i++) for (const s of ['L', 'R']) bone(BONE[`cc${s}${i}`], LV.T4.g);
/* head: atlantoaxial pivot about the dens; jaw hinge at the condyles */
const C2box = LMK.vbox.C2, DENS = V3(0, C2box[1][1] - 0.004, LMK.body.C2[2] - 0.004);
PIVOT.atlantoaxial = DENS; GROUP_OF.atlantoaxial = jointGroup(LV.C1.g, DENS);
for (const k of ['frontal', 'parietal', 'temporal', 'occipital', 'sphenoid', 'ethmoid', 'lacrimal', 'nasal', 'zygomatic', 'maxilla', 'teethU']) bone(BONE[k], GROUP_OF.atlantoaxial);
const MB = LMK.mandible, CONDYLE = meanOf(BONE.mandible, v => v.y > MB[1][1] - 0.008 && Math.abs(v.x) > 0.035);
PIVOT.tmj = CONDYLE; GROUP_OF.tmj = jointGroup(GROUP_OF.atlantoaxial, CONDYLE);
bone(BONE.mandible, GROUP_OF.tmj, true); bone(BONE.teethL, GROUP_OF.tmj, true);
PIVOT.neck = LV.C7.pivot; PIVOT.spine = LV.L3.pivot;
/* shoulder girdle on T2; the right arm stays still */
const gird = jointGroup(LV.T2.g, V3(0, 1.3, 0));
for (const k of ['clavL', 'clavR', 'scapL', 'scapR', 'humR', 'radR', 'ulnR', 'carpR', 'mcR', 'fingR']) bone(BONE[k], gird);
/* left arm: shoulder → elbow → forearm (radius turns) → wrist → thumb / fingers */
PIVOT.shoulder = LP(LMK.humHeadL.c); GROUP_OF.shoulder = jointGroup(gird, PIVOT.shoulder);
bone(BONE.humL, GROUP_OF.shoulder, true);
const HB = LMK.humBoxL; PIVOT.elbow = meanOf(BONE.humL, v => v.y < HB[0][1] + 0.016);
GROUP_OF.elbow = jointGroup(GROUP_OF.shoulder, PIVOT.elbow); bone(BONE.ulnL, GROUP_OF.elbow, true);
const RB = LMK.radBoxL, UB = LMK.ulnBoxL;
const RAD_HEAD = meanOf(BONE.radL, v => v.y > RB[1][1] - 0.008), ULN_HEAD = meanOf(BONE.ulnL, v => v.y < UB[0][1] + 0.012);
PIVOT.radioulnar = RAD_HEAD.clone().lerp(ULN_HEAD, 0.5); const PRON_AXIS = ULN_HEAD.clone().sub(RAD_HEAD).normalize();
GROUP_OF.radioulnar = jointGroup(GROUP_OF.elbow, RAD_HEAD); bone(BONE.radL, GROUP_OF.radioulnar, true);
const CB = LMK.carpBoxL; PIVOT.wrist = meanOf(BONE.carpL, v => v.y > CB[1][1] - 0.01);
GROUP_OF.wrist = jointGroup(GROUP_OF.radioulnar, PIVOT.wrist); bone(BONE.carpL, GROUP_OF.wrist, true);
{
  const CC = meanOf(BONE.carpL), mcs = pieces(BONE.mcL), fps = pieces(BONE.fingL);
  const thumbMC = mcs.reduce((b, g) => g.userData.c.x > b.userData.c.x ? g : b);
  const distal = g => supportPt(g, g.userData.c.clone().sub(CC)), proximal = g => supportPt(g, CC.clone().sub(g.userData.c));
  PIVOT.thumb = proximal(thumbMC).lerp(CC, 0.15);
  const thumbTip = distal(thumbMC), thumbPh = fps.filter(g => g.userData.c.x > thumbMC.userData.c.x - 0.004 && g.userData.c.distanceTo(thumbTip) < 0.07);
  const others = mcs.filter(g => g !== thumbMC);
  PIVOT.fingers = others.map(distal).reduce((a, b) => a.add(b), V3()).multiplyScalar(1 / others.length);
  bone(mergeG(others), GROUP_OF.wrist, true);
  GROUP_OF.thumb = jointGroup(GROUP_OF.wrist, PIVOT.thumb); bone(thumbMC, GROUP_OF.thumb, true); if (thumbPh.length) bone(mergeG(thumbPh), GROUP_OF.thumb, true);
  GROUP_OF.fingers = jointGroup(GROUP_OF.wrist, PIVOT.fingers); bone(mergeG(fps.filter(g => !thumbPh.includes(g))), GROUP_OF.fingers, true);
}
/* legs: the right leg stays still; left hip → knee → ankle → subtalar → toes */
for (const k of ['femR', 'patR', 'tibR', 'fibR', 'tarsR', 'mtR', 'toeR']) bone(BONE[k], sk);
PIVOT.hip = LP(LMK.femHeadL.c); GROUP_OF.hip = jointGroup(sk, PIVOT.hip); bone(BONE.femL, GROUP_OF.hip, true);
const FC = LMK.femCondL, TP = LMK.tibPlatL;
PIVOT.knee = LP(FC[0]).add(LP(FC[1])).add(LP(TP[0])).add(LP(TP[1])).multiplyScalar(0.25).add(V3(0, 0.004, -0.004));
GROUP_OF.knee = jointGroup(GROUP_OF.hip, PIVOT.knee); bone(BONE.tibL, GROUP_OF.knee, true); bone(BONE.fibL, GROUP_OF.knee, true);
const patG = jointGroup(GROUP_OF.hip, PIVOT.knee); const patMesh = bone(BONE.patL, patG, true);   // the patella follows half the knee's bend
const MED_MAL = supportPt(BONE.tibL, V3(0, -1, 0)), LAT_MAL = supportPt(BONE.fibL, V3(0, -1, 0));
PIVOT.ankle = MED_MAL.clone().lerp(LAT_MAL, 0.5).add(V3(0, 0.012, 0)); const ANKLE_AXIS = LAT_MAL.clone().sub(MED_MAL).setY(0).normalize();
GROUP_OF.ankle = jointGroup(GROUP_OF.knee, PIVOT.ankle);
PIVOT.subtalar = PIVOT.ankle.clone().add(V3(0, -0.022, -0.008)); GROUP_OF.subtalar = jointGroup(GROUP_OF.ankle, PIVOT.subtalar);
bone(BONE.tarsL, GROUP_OF.subtalar, true); bone(BONE.mtL, GROUP_OF.subtalar, true);
{ const heads = pieces(BONE.mtL).map(g => supportPt(g, V3(0, 0, 1))); PIVOT.toes = heads.reduce((a, b) => a.add(b), V3()).multiplyScalar(1 / heads.length); }
GROUP_OF.toes = jointGroup(GROUP_OF.subtalar, PIVOT.toes); bone(BONE.toeL, GROUP_OF.toes, true);
for (const k of JOINT_KEYS) if (!GROUP_OF[k]) GROUP_OF[k] = null;
function nearestJoint(p) { const q = V3(Math.abs(p.x), p.y, p.z); let best = 'spine', bd = 1e9; for (const k of JOINT_KEYS) { const d = PIVOT[k].distanceTo(Math.abs(PIVOT[k].x) > 0.04 ? q : p); if (d < bd) { bd = d; best = k; } } return best; }
contactShadow(1.9, 1.3, 0.004);

/* ---------------------------------------------------------------------
   Movements: per joint, each motion turns its group about an axis
   value > 0 is the first-named movement
   --------------------------------------------------------------------- */
const X = V3(1, 0, 0), Y = V3(0, 1, 0), Z = V3(0, 0, 1);
const MOVES = {
  shoulder: [['flex', 'Flexion', 'Extension', X.clone().negate(), -60, 180], ['abd', 'Abduction', 'Adduction', Z, -30, 180], ['rot', 'Lateral rotation', 'Medial rotation', Y, -70, 90]],
  elbow: [['flex', 'Flexion', 'Extension', X.clone().negate(), 0, 145]],
  radioulnar: [['pro', 'Pronation', 'Supination', PRON_AXIS, -85, 80, -85]],
  wrist: [['flex', 'Flexion', 'Extension', X.clone().negate(), -70, 80], ['dev', 'Radial deviation', 'Ulnar deviation', Z, -35, 20]],
  thumb: [['abd', 'Abduction', 'Adduction', X.clone().negate(), 0, 70], ['flex', 'Flexion (across the palm)', 'Extension', Z.clone().negate(), -15, 50]],
  fingers: [['flex', 'Flexion', 'Extension', X.clone().negate(), -20, 90]],
  hip: [['flex', 'Flexion', 'Extension', X.clone().negate(), -20, 120], ['abd', 'Abduction', 'Adduction', Z, -25, 45], ['rot', 'Lateral rotation', 'Medial rotation', Y, -35, 45]],
  knee: [['flex', 'Flexion', 'Extension', X, 0, 140]],
  ankle: [['pf', 'Plantarflexion', 'Dorsiflexion', ANKLE_AXIS, -20, 50]],
  subtalar: [['inv', 'Inversion', 'Eversion', Z.clone().negate(), -15, 35]],
  toes: [['ext', 'Extension', 'Flexion', X.clone().negate(), -40, 70]],
  tmj: [['dep', 'Depression', 'Elevation', X, 0, 30, 0, '', 'Elevation (closed)'], ['pro', 'Protraction', 'Retraction', Z, -3, 8, 0, 'mm']],   // protraction and retraction slide the jaw (mm), not turn it
  atlantoaxial: [['rot', 'Rotation to the left', 'Rotation to the right', Y, -45, 45]],
  neck: [['flex', 'Flexion', 'Extension', X, -70, 60], ['side', 'Side bend left', 'Side bend right', Z.clone().negate(), -45, 45]],
  spine: [['flex', 'Flexion', 'Extension', X, -30, 80], ['side', 'Side bend left', 'Side bend right', Z.clone().negate(), -35, 35], ['rot', 'Rotation to the left', 'Rotation to the right', Y, -40, 40]],
};
const MUSCLES = {
  shoulder: 'Flexion: <b>deltoid (front)</b>, pectoralis major · Extension: latissimus dorsi, deltoid (back) · Abduction: <b>supraspinatus</b> then <b>deltoid</b>, with trapezius and serratus anterior turning the scapula · Rotation: infraspinatus and teres minor (lateral), subscapularis (medial).',
  elbow: 'Flexion: <b>brachialis</b>, <b>biceps brachii</b>, brachioradialis · Extension: <b>triceps brachii</b>, anconeus. Biceps and triceps are an antagonist pair.',
  radioulnar: 'Pronation: <b>pronator quadratus</b>, pronator teres · Supination: <b>supinator</b>, <b>biceps brachii</b> (strongest with the elbow bent).',
  wrist: 'Flexion: flexor carpi radialis and ulnaris · Extension: extensor carpi radialis longus and brevis, extensor carpi ulnaris · Radial deviation: radial flexor + extensors · Ulnar deviation: both ulnar muscles.',
  thumb: 'Abduction: abductor pollicis longus and brevis · Flexion: flexor pollicis brevis and longus · Opposition: <b>opponens pollicis</b> · Adduction: adductor pollicis.',
  fingers: 'Flexion: <b>flexor digitorum superficialis</b> and <b>profundus</b>, lumbricals, interossei · Extension: <b>extensor digitorum</b>.',
  hip: 'Flexion: <b>iliopsoas</b>, rectus femoris · Extension: <b>gluteus maximus</b>, hamstrings · Abduction: <b>gluteus medius</b> and minimus · Adduction: adductors · Lateral rotation: piriformis and the deep rotators.',
  knee: 'Flexion: <b>hamstrings</b>, gastrocnemius · Extension: <b>quadriceps femoris</b>. Popliteus unlocks the straightened knee.',
  ankle: 'Plantarflexion: <b>gastrocnemius</b>, <b>soleus</b> (via the Achilles tendon) · Dorsiflexion: <b>tibialis anterior</b>, toe extensors.',
  subtalar: 'Inversion: <b>tibialis posterior</b>, tibialis anterior · Eversion: <b>fibularis longus</b> and brevis.',
  toes: 'Extension: extensor digitorum longus and brevis, extensor hallucis longus · Flexion: flexor digitorum longus and brevis, flexor hallucis longus.',
  tmj: 'Elevation: <b>masseter</b>, <b>temporalis</b>, medial pterygoid · Depression: <b>lateral pterygoid</b>, digastric and the other suprahyoid muscles (helped by gravity) · Protraction: <b>lateral</b> and medial <b>pterygoids</b> · Retraction: posterior fibres of <b>temporalis</b>, digastric.',
  atlantoaxial: 'Rotation: <b>sternocleidomastoid</b> of the opposite side, splenius capitis and the small suboccipital muscles of the same side.',
  neck: 'Flexion: <b>sternocleidomastoid</b>, longus colli · Extension: <b>trapezius</b>, splenius, semispinalis · Side bending: scalenes, sternocleidomastoid.',
  spine: 'Flexion: <b>rectus abdominis</b>, obliques · Extension: <b>erector spinae</b> · Side bending: obliques, quadratus lumborum · Rotation: <b>external oblique</b> of one side with the internal oblique of the other.',
};
/* circumduction: the limb sweeps a cone (flexion and abduction combined); its end draws a circle */
const CIRC = { shoulder: { f: 70, a: 45, r: 60, end: () => GROUP_OF.wrist }, hip: { f: 35, a: 10, r: 33, end: () => GROUP_OF.ankle } };
const ANG = {}; for (const k in MOVES) ANG[k] = Object.fromEntries(MOVES[k].map(m => [m[0], m[6] ?? 0]));
/* the spine and neck spread their movement over several vertebrae */
const CHAIN_W = { spine: { L5: 0.12, L4: 0.13, L3: 0.13, L2: 0.12, L1: 0.1, T12: 0.07, T11: 0.06, T10: 0.05, T9: 0.04, T8: 0.04, T7: 0.04 }, neck: { C7: 0.12, C6: 0.15, C5: 0.17, C4: 0.17, C3: 0.15, C2: 0.1, C1: 0.14 } };
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion();
const LIMIT = {}, OFFSET = {};   // set by conditions: range factor and extra pose per joint
function applyPose() {
  for (const n of LVN) LV[n].g.quaternion.identity();
  for (const k in MOVES) {
    const lim = LIMIT[k] ?? 1, ext = OFFSET[k] || {};
    if (CHAIN_W[k]) {
      for (const [lv, w] of Object.entries(CHAIN_W[k])) {
        _q.identity();
        for (const [id, , , axis, lo, hi] of MOVES[k]) { let a = clamp(ANG[k][id], lo * lim, hi * lim); _q2.setFromAxisAngle(axis, a * w * DEG); _q.multiply(_q2); }
        LV[lv].g.quaternion.multiply(_q);
      }
      continue;
    }
    const g = GROUP_OF[k]; if (!g) continue;
    g.quaternion.identity();
    for (const [id, , , axis, lo, hi, rest, unit] of MOVES[k]) {
      if (unit === 'mm') continue;   // slides are applied as a shift below
      const r = rest ?? 0, a = clamp(ANG[k][id], r + (lo - r) * lim, r + (hi - r) * lim) + (ext[id] || 0);
      _q2.setFromAxisAngle(axis, (a - r) * DEG); g.quaternion.multiply(_q2);
    }
  }
  if (play && play.circ && play.q && GROUP_OF[ACTIVE]) GROUP_OF[ACTIVE].quaternion.copy(play.q);   // circumduction drives the joint directly
  patG.quaternion.setFromAxisAngle(X, 0.5 * ANG.knee.flex * DEG);
  GROUP_OF.tmj.position.copy(restPos.tmj).add(V3(0, -0.003, 0.009).multiplyScalar(ANG.tmj.dep / 30)).add(V3(0, 0, clamp(ANG.tmj.pro, -3, 8) / 1000));   // the condyle glides forward as the jaw lowers; protraction/retraction in mm
  for (const k of ['shoulder', 'knee', 'ankle']) GROUP_OF[k].position.copy(restPos[k]).add(SHIFT[k] || V3());
}
const restPos = Object.fromEntries(['tmj', 'shoulder', 'knee', 'ankle'].map(k => [k, GROUP_OF[k].position.clone()]));
const SHIFT = {};

/* ---------------------------------------------------------------------
   Inside the joints: cartilage, capsules, ligaments; the axis guide
   --------------------------------------------------------------------- */
const cartMat = mat({ color: '#8cc8f0', roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.2, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }, NO_CLIP);
function cap(geo, wFn, T, parent) {   // a cartilage layer grown off a bone surface
  const P = geo.attributes.position, N = geo.attributes.normal, I = geo.index.array, v = V3(), n = V3(), w = new Float32Array(P.count);
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); n.fromBufferAttribute(N, i); w[i] = wFn(v, n); }
  const keep = []; for (let t = 0; t < I.length; t += 3) if (w[I[t]] > 0 && w[I[t + 1]] > 0 && w[I[t + 2]] > 0) keep.push(I[t], I[t + 1], I[t + 2]);
  const map = new Map(), idx = keep.map(i => { if (!map.has(i)) map.set(i, map.size); return map.get(i); }), pos = new Float32Array(map.size * 3);
  for (const [i, j] of map) { const t = 0.0004 + T * w[i]; pos[3 * j] = P.getX(i) + N.getX(i) * t; pos[3 * j + 1] = P.getY(i) + N.getY(i) * t; pos[3 * j + 2] = P.getZ(i) + N.getZ(i) * t; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, cartMat); sk.add(m); sk.updateMatrixWorld(true); parent.attach(m); addPart('cartilage', m, 'joint'); return m;
}
const CART = [];
{
  const fh = LMK.femHeadL, hh = LMK.humHeadL, fc = LP(fh.c), hc = LP(hh.c);
  CART.push(cap(BONE.femL, (v, n) => v.distanceTo(fc) < fh.r * 1.12 && n.dot(v.clone().sub(fc).normalize()) > 0.6 ? 1 - smooth(fh.r * 0.98, fh.r * 1.12, v.distanceTo(fc)) * 0.6 : 0, 0.0025, GROUP_OF.hip));
  CART.push(cap(BONE.humL, (v, n) => v.distanceTo(hc) < hh.r * 1.1 && n.dot(v.clone().sub(hc).normalize()) > 0.65 && (v.x - hc.x) < 0.006 ? 1 : 0, 0.0022, GROUP_OF.shoulder));
  const fLow = LMK.femBoxL[0][1], tTop = LMK.tibBoxL[1][1];
  CART.push(cap(BONE.femL, (v, n) => v.y < fLow + 0.03 && Math.abs(n.x) < 0.6 ? 1 - smooth(fLow + 0.022, fLow + 0.03, v.y) : 0, 0.0025, GROUP_OF.hip));
  CART.push(cap(BONE.tibL, (v, n) => n.y > 0.55 && v.y > tTop - 0.014 ? smooth(0.55, 0.8, n.y) : 0, 0.0022, GROUP_OF.knee));
}
/* capsules: a glassy sleeve around each joint, shown when the joint is open or with Inside */
const CAPSULE = {}, capMats = {};
const CAP_SIZE = { shoulder: [0.034, 0.04, 0.034], elbow: [0.04, 0.03, 0.03], radioulnar: [0.018, 0.02, 0.018], wrist: [0.03, 0.016, 0.022], thumb: [0.014, 0.016, 0.014], fingers: [0.04, 0.012, 0.016],
  hip: [0.036, 0.04, 0.04], knee: [0.05, 0.045, 0.045], ankle: [0.04, 0.025, 0.035], subtalar: [0.03, 0.016, 0.03], toes: [0.05, 0.012, 0.016], tmj: [0.01, 0.01, 0.012], atlantoaxial: [0.022, 0.012, 0.02], neck: [0.03, 0.06, 0.03], spine: [0.04, 0.12, 0.04] };
for (const k of JOINT_KEYS) {
  const m = mat({ color: '#d4a0ff', roughness: 0.3, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide, emissive: new THREE.Color('#000000') }, NO_CLIP); capMats[k] = m;
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), m); mesh.scale.set(...CAP_SIZE[k]); mesh.renderOrder = 12;
  const parent = k === 'neck' ? LV.C4.g : k === 'spine' ? LV.L3.g : (GROUP_OF[k] ? GROUP_OF[k].parent : sk);
  mesh.position.copy(k === 'neck' ? LV.C4.pivot : k === 'spine' ? LV.L3.pivot.clone().add(V3(0, 0.05, 0)) : PIVOT[k]); sk.add(mesh); sk.updateMatrixWorld(true); parent.attach(mesh);
  mesh.visible = false; addPart(k, mesh, 'joint'); CAPSULE[k] = mesh;
}
/* ligaments: cords from a point on one bone to a point on the other; they stretch as the joint moves */
const ligMat = mat({ color: '#ffe9a8', roughness: 0.45, clearcoat: 0.3, emissive: new THREE.Color('#3a2e08') }, NO_CLIP), ligTorn = mat({ color: '#ff5a4a', roughness: 0.5, emissive: new THREE.Color('#7a140c') }, NO_CLIP);
const LIGS = [];
function ligament(name, aGroup, aPt, bGroup, bPt, r) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 12), ligMat); m.renderOrder = 20; sk.add(m); addPart('ligaments', m, 'joint');
  sk.updateMatrixWorld(true);
  const L = { name, m, aG: aGroup, bG: bGroup, a: aGroup.worldToLocal(aPt.clone().applyMatrix4(sk.matrixWorld)), b: bGroup.worldToLocal(bPt.clone().applyMatrix4(sk.matrixWorld)), r, tear: 0 };
  LIGS.push(L); return L;
}
const K = PIVOT.knee, FEM = GROUP_OF.hip, TIB = GROUP_OF.knee;
const LIG = {
  acl: ligament('ACL', FEM, K.clone().add(V3(0.009, 0.012, -0.012)), TIB, K.clone().add(V3(0.002, -0.01, 0.012)), 0.0055),
  pcl: ligament('PCL', FEM, K.clone().add(V3(-0.008, 0.013, 0.006)), TIB, K.clone().add(V3(0, -0.016, -0.02)), 0.006),
  mcl: ligament('MCL', FEM, supportPt(BONE.femL, V3(-1, 0, 0), v => Math.abs(v.y - K.y - 0.025) < 0.008), TIB, supportPt(BONE.tibL, V3(-1, 0, 0), v => Math.abs(v.y - K.y + 0.06) < 0.008), 0.004),
  lcl: ligament('LCL', FEM, supportPt(BONE.femL, V3(1, 0, 0), v => Math.abs(v.y - K.y - 0.025) < 0.008), TIB, supportPt(BONE.fibL, V3(0, 1, 0)), 0.003),
  atfl: ligament('ATFL', GROUP_OF.knee, LAT_MAL.clone().add(V3(0, 0.006, 0.008)), GROUP_OF.subtalar, LAT_MAL.clone().add(V3(-0.008, 0.002, 0.026)), 0.003),
  cfl: ligament('CFL', GROUP_OF.knee, LAT_MAL.clone().add(V3(0, 0.004, 0)), GROUP_OF.subtalar, LAT_MAL.clone().add(V3(-0.004, -0.028, -0.012)), 0.0028),
};
const _a = V3(), _b = V3(), _skInv = new THREE.Matrix4();
function updateLigaments() {
  sk.updateMatrixWorld(true); _skInv.copy(sk.matrixWorld).invert();
  for (const L of LIGS) {
    _a.copy(L.a).applyMatrix4(L.aG.matrixWorld).applyMatrix4(_skInv); _b.copy(L.b).applyMatrix4(L.bG.matrixWorld).applyMatrix4(_skInv);
    const len = _a.distanceTo(_b), keep = 1 - 0.9 * L.tear;   // a torn ligament shrinks back to two stumps
    L.m.position.copy(_a).lerp(_b, L.tear > 0.5 ? 0.25 : 0.5); L.m.scale.set(L.r, len * (L.tear > 0.5 ? 0.42 : keep), L.r);
    L.m.quaternion.setFromUnitVectors(Y, _b.clone().sub(_a).normalize()); L.m.material = L.tear > 0.05 ? ligTorn : ligMat;
  }
}
/* the axis of the movement being shown */
const axisLine = new THREE.Mesh(new THREE.CylinderGeometry(0.0015, 0.0015, 1, 8), mat({ color: '#ffd60a', emissive: new THREE.Color('#ffb300'), emissiveIntensity: 0.8, transparent: true, opacity: 0.9 }, NO_CLIP));
axisLine.visible = false; sk.add(axisLine); addLayer('axes', axisLine);
const TRAIL_N = 160, trailPos = new Float32Array(TRAIL_N * 3), trailCol = new Float32Array(TRAIL_N * 3);
const trailGeo = new THREE.BufferGeometry(); trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3)); trailGeo.setAttribute('color', new THREE.BufferAttribute(trailCol, 3)); trailGeo.setDrawRange(0, 0);
const trail = new THREE.Line(trailGeo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, depthTest: false })); trail.renderOrder = 25; trail.frustumCulled = false; sk.add(trail); addLayer('axes', trail);
let trailN = 0, trailAt = 0;
function clearTrail() { trailN = 0; trailGeo.setDrawRange(0, 0); }
const _tc = new THREE.Color('#ffd60a');
function pushTrail(p) {
  if (trailN === TRAIL_N) { trailPos.copyWithin(0, 3); trailN--; }
  trailPos.set([p.x, p.y, p.z], trailN * 3); trailN++;
  for (let i = 0; i < trailN; i++) { const f = 0.15 + 0.85 * i / (trailN - 1 || 1); trailCol.set([_tc.r * f, _tc.g * f, _tc.b * f], i * 3); }
  trailGeo.attributes.position.needsUpdate = trailGeo.attributes.color.needsUpdate = true; trailGeo.setDrawRange(0, trailN);
}

/* ---------------------------------------------------------------------
   Views and labels
   --------------------------------------------------------------------- */
const around = (k, d) => ({ p: U2(PIVOT[k].clone().add(V3(...d))), t: U2(PIVOT[k]) });
const VIEWS = {
  hero: { p: [2.6, 2.4, 7.0], t: [0.2, 1.75, 0] },
  shoulder: around('shoulder', [0.4, 0.12, 0.55]), elbow: around('elbow', [0.4, 0.06, 0.5]), forearm: around('radioulnar', [0.38, 0.05, 0.5]),
  hand: around('wrist', [0.28, 0.0, 0.36]), hip: around('hip', [0.5, 0.1, 0.65]), knee: around('knee', [0.42, 0.08, 0.55]),
  foot: around('ankle', [0.36, 0.12, 0.42]), head: around('tmj', [0.4, 0.05, 0.35]), neck: around('atlantoaxial', [0.45, 0.02, 0.6]),
  spine: around('spine', [1.0, 0.25, 0.3]),
};
VIEWS.ankle = VIEWS.foot;
const LABEL_DEFS = JOINT_KEYS.map(k => ({ k, p: U2(PIVOT[k]), layer: 'bones', minor: !['shoulder', 'elbow', 'hip', 'knee', 'ankle', 'spine', 'neck'].includes(k), left: ['spine', 'neck', 'atlantoaxial', 'tmj'].includes(k), live: k }));
for (const l of LABEL_DEFS) l.pW = V3(...l.p);
const _lp = V3();
const LIVE_G = k => GROUP_OF[k] || (k === 'neck' ? LV.C4.g : k === 'spine' ? LV.L3.g : null);
function labelHidden(l) {   // labels ride along with their moving joint
  const g = l.live && LIVE_G(l.live); if (!g) return false;
  g.getWorldPosition(_lp); model.worldToLocal(_lp); l.pos.copy(_lp); return false;
}

/* ---------------------------------------------------------------------
   The movement panel
   --------------------------------------------------------------------- */
let ACTIVE = null, play = null;
const TYPE_OF = k => (GROUPS.find(g => g[1].includes(k)) || [''])[0];
function openPanel(k) {
  ACTIVE = k; play = null; clearTrail();
  const P = $('#movePanel'); if (!k) { P.hidden = true; return; }
  P.hidden = false; $('#mpName').textContent = PARTS[k].name; $('#mpType').textContent = TYPE_OF(k) + ' joint · left side';
  $('#mpRows').innerHTML = MOVES[k].map(([id, pos, neg, , lo, hi, rest, unit, loText]) => `<div class="mp-row" data-id="${id}"><div class="mp-lab"><span>${pos} / ${neg.toLowerCase()}</span><b>–</b></div><input type="range" min="${lo}" max="${hi}" step="1" value="${ANG[k][id]}"><div class="mp-ends"><span>${loText || `${neg} ${Math.abs(lo - (rest ?? 0))}${unit === 'mm' ? ' mm' : '°'}`}</span><span>${pos} ${hi - (rest ?? 0)}${unit === 'mm' ? ' mm' : '°'}</span></div></div>`).join('');
  $$('#mpRows .mp-row').forEach(row => { const inp = $('input', row); inp.addEventListener('input', () => { play = null; ANG[k][row.dataset.id] = +inp.value; syncPanel(); }); });
  $('#mpMuscles').innerHTML = '<b>Muscles that move it.</b> ' + MUSCLES[k];
  syncPanel();
}
function syncPanel() {
  if (!ACTIVE) return;
  const lim = LIMIT[ACTIVE] ?? 1;
  $$('#mpRows .mp-row').forEach(row => {
    const m = MOVES[ACTIVE].find(x => x[0] === row.dataset.id), [, pos, neg, , lo, hi, rest] = m, r = rest ?? 0;
    const v = clamp(ANG[ACTIVE][m[0]], r + (lo - r) * lim, r + (hi - r) * lim), a = v - r;
    $('b', row).textContent = a === 0 ? (m[8] || 'Neutral') : `${a > 0 ? pos : neg} ${Math.abs(Math.round(a))}${m[7] === 'mm' ? ' mm' : '°'}`;
    $('input', row).value = ANG[ACTIVE][m[0]]; row.classList.toggle('limited', lim < 0.99);
  });
  $('#mpPlay').classList.toggle('on', !!play && !play.circ); $('#mpPlay').textContent = play && !play.circ ? '❚❚ Pause' : '▶ Play';
  const cb = $('#mpCirc'); cb.hidden = !CIRC[ACTIVE]; cb.classList.toggle('on', !!(play && play.circ)); cb.textContent = play && play.circ ? '❚❚ Stop circumduction' : '↻ Circumduction';
  $('#mpCircNote').hidden = !(play && play.circ);
}
const _cDir = V3(), _cAx = V3(), _down = V3(0, -1, 0), _cq1 = new THREE.Quaternion(), _cq2 = new THREE.Quaternion();
function stepPlay(dt) {
  if (!play || !ACTIVE) return;
  if (play.circ) {
    const C = CIRC[ACTIVE]; play.t += dt / 5;
    const ramp = smooth(0, 0.25, play.t), th = play.t * Math.PI * 2;   // ease out from neutral, then go round and round
    const lim = LIMIT[ACTIVE] ?? 1;
    // a true cone: point the limb along the cone's centre line, then tilt it a fixed angle away and swing that tilt all the way round
    _cDir.set(0, -1, 0).applyQuaternion(_cq1.setFromAxisAngle(MOVES[ACTIVE][0][3], C.f * lim * ramp * DEG)
      .multiply(_cq2.setFromAxisAngle(MOVES[ACTIVE][1][3], C.a * lim * ramp * DEG)));
    _cq1.setFromUnitVectors(_down, _cDir);
    _cq2.setFromAxisAngle(_cAx.set(Math.cos(th), 0, Math.sin(th)), C.r * lim * ramp * DEG);
    play.q = (play.q || new THREE.Quaternion()).copy(_cq1).multiply(_cq2);
    // the sliders follow the limb's direction
    _cDir.set(0, -1, 0).applyQuaternion(play.q);
    ANG[ACTIVE].flex = Math.round(Math.atan2(_cDir.z, -_cDir.y) / DEG); ANG[ACTIVE].abd = Math.round(Math.atan2(_cDir.x, Math.hypot(_cDir.y, _cDir.z)) / DEG);
    if (ANG[ACTIVE].rot !== undefined) ANG[ACTIVE].rot = 0;
    if (!play.ready && play.t > 0.25) { play.ready = true; clearTrail(); }   // trail only the full circle, not the ease-in
    syncPanel(); return;
  }
  const M = MOVES[ACTIVE], m = M[play.i % M.length], [id, , , axis, lo, hi, rest] = m, r = rest ?? 0, lim = LIMIT[ACTIVE] ?? 1;
  play.t += dt / 3.2;
  const s = play.t, a = s < 0.25 ? lerp(0, hi - r, smooth(0, 0.25, s)) : s < 0.75 ? lerp(hi - r, lo - r, smooth(0.25, 0.75, s)) : lerp(lo - r, 0, smooth(0.75, 1, s));
  ANG[ACTIVE][id] = r + a * lim;
  axisLine.visible = state.layers.axes !== false; play.axis = m[7] === 'mm' ? null : axis;
  if (s >= 1) { play.t = 0; play.i++; }
  syncPanel();
}

/* ---------------------------------------------------------------------
   Conditions
   --------------------------------------------------------------------- */
const sevVal = () => Object.fromEntries(Object.keys(DISEASES).map(k => [k, sev[k] || 0]));
function updateConditions(time) {
  const S = sevVal();
  for (const k in LIMIT) delete LIMIT[k];
  for (const k in OFFSET) delete OFFSET[k];
  for (const k of ['shoulder', 'knee', 'ankle']) SHIFT[k] = V3();
  for (const dk in DISEASES) { const D = DISEASES[dk], s = S[dk]; if (s < 0.001) continue; for (const j in D.limit) LIMIT[j] = Math.min(LIMIT[j] ?? 1, 1 - D.limit[j] * smooth(0.05, 1, s)); }
  // dislocation: the humeral head slips forward and down; the arm is held out and turned outward
  const dl = smooth(0.1, 0.8, S.dislocation);
  SHIFT.shoulder = V3(-0.004, -0.024, 0.026).multiplyScalar(dl); OFFSET.shoulder = { abd: 18 * dl, rot: 25 * dl };
  // ACL tear: the tibia slides forward (anterior drawer)
  LIG.acl.tear = smooth(0.4, 0.95, S.aclTear); SHIFT.knee = V3(0, 0, 0.008 * smooth(0.5, 1, S.aclTear));
  // ankle sprain: the lateral ligaments stretch and tear; the foot rolls further in
  LIG.atfl.tear = smooth(0.35, 0.8, S.ankleSprain); LIG.cfl.tear = smooth(0.75, 1, S.ankleSprain); OFFSET.subtalar = { inv: 12 * smooth(0.4, 1, S.ankleSprain) };
  // inflamed capsules
  const hot = { shoulder: Math.max(S.frozenShoulder, S.dislocation), knee: S.aclTear, ankle: S.ankleSprain };
  for (const k of JOINT_KEYS) {
    const h = hot[k] || 0, m = capMats[k];
    m.color.set('#d4a0ff').lerp(new THREE.Color('#ff4a3a'), smooth(0, 0.6, h)); m.emissive.set('#000000').lerp(new THREE.Color('#5a0a08'), h * (0.6 + 0.4 * Math.sin(time * 3)));
    m.opacity = (state.cut === 'inside' ? 0.1 : 0.18) + 0.12 * h;
    CAPSULE[k].userData.thick = 1 + (k === 'shoulder' ? 0.12 * S.frozenShoulder : 0.18 * h);
  }
}

/* ---------------------------------------------------------------------
   Condition panel: range of motion left, pain, a clinical test
   --------------------------------------------------------------------- */
let panelOn = false, panelAt = 0;
const testOf = (D, s) => { const [lab, unit, a, b, dp] = D.test; const v = lerp(a, b, smooth(0.05, 1, s)); return unit ? `${v.toFixed(dp)}<small>${unit}</small>` : (v > 0.5 ? 'Positive' : 'Negative'); };
function diseaseExtras(D) {
  return `
      <div class="sec"><h3>Tests · Range of motion</h3><div class="box">
        <div class="vitals"><div><b id="vR">–</b><span>Range of motion</span></div><div><b id="vP">–</b><span>Pain (0–10)</span></div><div><b id="vX">–</b><span>${D.test[0]}</span></div></div>
        <div class="abil" id="abil">${Object.keys(D.limit).flatMap(j => MOVES[j].map(m => `<div class="abil-row"><span>${PARTS[j].name.replace(' Joint', '')} · ${m[1].toLowerCase()}</span><div class="abil-bar"><i style="--c:${D.c};width:100%"></i></div><em>100%</em></div>`)).join('')}</div>
        <div class="abil-legend"><span><i style="--lc:${D.c}"></i>${esc(D.short)} — share of normal range</span></div>
        <div class="callout">${ICONS.info}<span><b>What the doctor finds:</b> ${D.find}</span></div>
      </div></div>`;
}
function updatePanel() {
  if (!panelOn) return;
  const D = DISEASES[state.disease], s = state.mode === 'disease' ? state.severity : 0, a = $('#vR'); if (!a) return;
  const left = Math.round((1 - Object.values(D.limit)[0] * smooth(0.05, 1, s)) * 100);
  a.innerHTML = `${left}<small>%</small>`; a.className = left < 40 ? 'bad' : left < 80 ? 'warn' : '';
  const pain = Math.round(lerp(D.pain[0], D.pain[1], smooth(0.05, 1, s))), p = $('#vP'); p.textContent = pain; p.className = pain >= 7 ? 'bad' : pain >= 4 ? 'warn' : '';
  const x = $('#vX'); x.innerHTML = testOf(D, s); x.className = s > 0.4 ? 'bad' : s > 0.1 ? 'warn' : '';
  $$('#abil .abil-row').forEach(r => { $('i', r).style.width = left + '%'; $('em', r).textContent = left + '%'; });
}
function diseaseMount(D) { panelOn = true; updatePanel(); openPanel(D.joint); }
function diseaseSync() { updatePanel(); }
function diseaseLeave() { panelOn = false; }
function hudMetric(D) {
  const s = state.mode === 'disease' ? state.severity : 0, left = Math.round((1 - Object.values(D.limit)[0] * smooth(0.05, 1, s)) * 100);
  return `<span class="iop ${left < 40 ? 'high' : left < 80 ? 'warn' : ''}">Range ${left}%</span>`;
}

/* ---------------------------------------------------------------------
   Tour and kit hooks
   --------------------------------------------------------------------- */
const TOUR = {
  shoulder: { j: 'shoulder', note: '<b>Ball and socket</b> · The shoulder moves about three axes — the most freedom of any joint.' },
  elbow: { j: 'elbow', note: '<b>Hinge</b> · The elbow bends and straightens about one axis, like a door hinge.' },
  radioulnar: { j: 'radioulnar', note: '<b>Pivot</b> · The radius spins around the ulna to turn the palm down and up.' },
  wrist: { j: 'wrist', note: '<b>Condyloid</b> · An oval joint: bending and side-to-side movement, but no rotation.' },
  thumb: { j: 'thumb', note: '<b>Saddle</b> · Two saddle-shaped surfaces let the thumb move across the palm to oppose the fingers.' },
  spine: { j: 'spine', note: '<b>Cartilaginous</b> · Each disc allows only a little movement, but together they bend the whole trunk.' },
};
const TOUR_DEFAULT = 'Each joint type allows different movements. Tap a stop to fly there and watch its movements.';
function setTour(k) {
  state.tour = k;
  $$('#tourChips button').forEach(b => b.classList.toggle('on', b.dataset.t === k));
  $('#tourNote').innerHTML = k ? TOUR[k].note : TOUR_DEFAULT;
  if (!k) return;
  openPart(TOUR[k].j); openPanel(TOUR[k].j); play = { i: 0, t: 0 }; syncPanel();
}
function onLayer() {}
function organHighlight() {}
let selWas = null;
function organInit() {
  $$('#tourChips button').forEach(b => b.addEventListener('click', () => setTour(state.tour === b.dataset.t ? null : b.dataset.t)));
  $('#mpClose').addEventListener('click', () => openPanel(null));
  $('#mpPlay').addEventListener('click', () => { play = play && !play.circ ? null : { i: 0, t: 0 }; clearTrail(); syncPanel(); });
  $('#mpCirc').addEventListener('click', () => { play = play && play.circ ? null : { circ: true, t: 0 }; clearTrail(); if (!play) for (const m of MOVES[ACTIVE]) ANG[ACTIVE][m[0]] = 0; syncPanel(); });
  $('#mpReset').addEventListener('click', () => { play = null; clearTrail(); for (const m of MOVES[ACTIVE]) ANG[ACTIVE][m[0]] = m[6] ?? 0; syncPanel(); });
}
const _ax = V3(), _p0 = V3();
function organFrame(dt, time) {
  const sel = state.sel && state.sel.type === 'part' && MOVES[state.sel.key] ? state.sel.key : null;
  if (sel !== selWas) { selWas = sel; if (sel && sel !== ACTIVE) openPanel(sel); }
  stepPlay(Math.min(dt, 0.1));
  updateConditions(time);
  applyPose();
  updateLigaments();
  const inside = state.cut === 'inside';
  for (const k of JOINT_KEYS) { const c = CAPSULE[k], show = (inside || k === ACTIVE || (state.mode === 'disease' && DISEASES[state.disease].joint === k)) && state.layers.joint !== false; c.visible = show; if (show) c.scale.set(...CAP_SIZE[k].map(v => v * (c.userData.thick || 1))); }
  for (const c of CART) c.visible = inside && state.layers.joint !== false;
  patMesh.visible = !inside;   // the kneecap lifts away with Inside, to show the cruciate ligaments
  for (const mm of [ligMat, ligTorn]) mm.depthTest = !inside;   // Inside: ligaments seen through the bone, like an X-ray
  for (const L of LIGS) L.m.visible = (inside || ['knee', 'ankle', 'subtalar'].includes(ACTIVE) || (state.mode === 'disease' && ['aclTear', 'ankleSprain'].includes(state.disease))) && state.layers.joint !== false;
  // the axis guide through the joint being played
  if (play && play.circ && CIRC[ACTIVE]) {   // the hand or foot draws its circle
    sk.updateMatrixWorld(true); _skInv.copy(sk.matrixWorld).invert();
    if (play.ready && time - trailAt > 1 / 30) { trailAt = time; pushTrail(_p0.setFromMatrixPosition(CIRC[ACTIVE].end().matrixWorld).applyMatrix4(_skInv)); }
    axisLine.visible = false;
  } else if (play && play.axis && ACTIVE && GROUP_OF[ACTIVE]) {
    const g = GROUP_OF[ACTIVE]; sk.updateMatrixWorld(true); _skInv.copy(sk.matrixWorld).invert();
    _p0.setFromMatrixPosition(g.matrixWorld).applyMatrix4(_skInv); _ax.copy(play.axis).transformDirection(g.parent.matrixWorld).transformDirection(_skInv);
    axisLine.position.copy(_p0); axisLine.quaternion.setFromUnitVectors(Y, _ax); axisLine.scale.set(1, 0.16, 1); axisLine.visible = state.layers.axes !== false;
  } else axisLine.visible = false;
  if (panelOn && time - panelAt > 0.15) { panelAt = time; updatePanel(); }
}
