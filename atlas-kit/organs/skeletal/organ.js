

/* =====================================================================
   Skeletal Atlas — organ module for the Atlas kit (see atlas-kit/README.md)
   Bones are in metres (feet at y = 0, top of the head at about 1.71,
   x → patient's left, z → front) inside the group `sk`, which is scaled ×2.
   The bone meshes are BodyParts3D models (© The Database Center for Life
   Science, CC BY 4.0), simplified and baked into organ.data — see
   tools/README.md for how that file is made.
   ===================================================================== */
const CONFIG = {
  id: 'skeletal', heroView: 'hero', introCut: 'none', resetCut: 'none', quizCut: 'none',
  defaultDisease: 'osteoporosis', glass: [], minorDist: 3.2,
  quizPool: ['frontal', 'parietal', 'temporal', 'occipital', 'sphenoid', 'ethmoid', 'lacrimal', 'nasal', 'maxilla', 'mandible', 'cervical', 'thoracic', 'lumbar', 'sacrum', 'coccyx', 'sternum', 'rib', 'clavicle', 'scapula', 'humerus', 'radius', 'ulna', 'carpals', 'metacarpals', 'handPhalanges', 'hipBone', 'femur', 'patella', 'tibia', 'fibula', 'tarsals', 'metatarsals', 'footPhalanges'],
  quizLayers: ['skull', 'trunk', 'arms', 'legs'],
  conditionGroups: [
    ['Bone strength', ['osteoporosis', 'hipFracture']],
    ['Joints', ['osteoarthritis']],
    ['Spine', ['scoliosis']],
    ['Cancer', ['osteosarcoma']],
  ],
  state: { tour: null, coded: false },
};
const CUTS = { none: {}, open: {} };


/* =====================================================================
   Content
   ===================================================================== */
const PARTS = {
  cranium: { name: 'Cranium', group: 'Skull', c: '#f5d28a', tag: 'The bony case around the brain',
    about: `The braincase: eight bones locked together by wavy joints called <b>sutures</b> — the frontal bone, two parietal bones, two temporal bones, the occipital bone, the sphenoid and the ethmoid. Together with the 14 bones of the face it makes up the skull.`,
    fn: `Protects the brain, holds the organs of hearing and balance, and gives attachment to the muscles of the head, jaw and neck.`,
    clin: `At birth the bones are separated by soft spots (fontanelles) so the head can mould during delivery and the brain can grow; they close by about 18 months. A blow to the head can fracture the cranium and tear blood vessels beneath it.`,
    facts: [['8', 'Cranial bones'], ['22', 'Bones in the skull'], ['≈ 1,400 mL', 'Space for the brain'], ['Sutures', 'Joints between bones']],
    view: 'skull', cut: null },
  frontal: { name: 'Frontal Bone', group: 'Skull', c: '#ffb86b', tag: 'The forehead and roofs of the eye sockets',
    about: `A single curved bone forming the forehead, the brow ridges and the roofs of both eye sockets. It meets the two parietal bones at the <b>coronal suture</b>. Air spaces inside it (the frontal sinuses) lie just above the nose.`,
    fn: `Protects the front of the brain (the frontal lobes) and the eyes, and shapes the forehead.`,
    clin: `The frontal sinuses can become blocked and infected (sinusitis), causing pain above the eyes. A hard blow to the forehead can fracture the bone and the sinus walls.`,
    facts: [['1', 'Bone (2 at birth)'], ['Coronal', 'Suture behind it'], ['Sinuses', 'Air spaces inside'], ['Eye sockets', 'Forms their roofs']],
    view: 'skull', cut: null },
  parietal: { name: 'Parietal Bones', group: 'Skull', c: '#7fd3ff', tag: 'The roof and upper sides of the skull',
    about: `A pair of large, curved, four-sided bones forming most of the top and sides of the cranium. They meet each other at the <b>sagittal suture</b> along the midline, the frontal bone at the coronal suture and the occipital bone at the lambdoid suture.`,
    fn: `Protect the upper brain, including the areas for touch, body position and spatial awareness.`,
    clin: `The point where the sagittal and coronal sutures meet is the anterior fontanelle (soft spot) in babies — doctors feel it to check for dehydration or raised pressure in the head.`,
    facts: [['2', 'Bones'], ['Sagittal', 'Suture between them'], ['≈ 6 mm', 'Thick'], ['Fontanelle', 'Soft spot in babies']],
    view: 'skullSide', cut: null },
  temporal: { name: 'Temporal Bones', group: 'Skull', c: '#b59cff', tag: 'The sides of the skull around the ears',
    about: `A pair of bones on the lower sides of the skull. Each has a thin, flat upper part, the <b>mastoid process</b> you can feel behind the ear, part of the cheekbone arch, the socket for the jaw joint and the very dense <b>petrous part</b> that houses the inner ear.`,
    fn: `Hold the middle and inner ear (hearing and balance), form the jaw joint, and anchor neck muscles.`,
    clin: `The thin area at the temple (the pterion) is easily fractured and lies over an important artery — a break here can cause bleeding around the brain. Middle-ear infections can spread into the mastoid air cells (mastoiditis).`,
    facts: [['2', 'Bones'], ['Inner ear', 'Housed inside'], ['Jaw joint', 'Socket here'], ['Mastoid', 'Bump behind the ear']],
    view: 'skullSide', cut: null },
  occipital: { name: 'Occipital Bone', group: 'Skull', c: '#6be0b0', tag: 'The back and base of the skull',
    about: `The bone at the back and base of the skull. It surrounds the <b>foramen magnum</b> — the large hole through which the spinal cord joins the brain — and its two rounded <b>condyles</b> rest on the first neck vertebra.`,
    fn: `Protects the back of the brain (vision and balance areas) and forms the joint that lets you nod "yes".`,
    clin: `A blow to the back of the head can fracture it. The bump you can feel at the back of the head (external occipital protuberance) anchors the ligament that supports the neck.`,
    facts: [['Foramen magnum', 'Spinal cord passes'], ['2', 'Condyles on the atlas'], ['Lambdoid', 'Suture above it'], ['Nodding', 'Joint below it']],
    view: 'skullBack', cut: null },
  sphenoid: { name: 'Sphenoid Bone', group: 'Skull', c: '#ff7aa8', tag: 'A butterfly-shaped bone in the skull base',
    about: `A butterfly-shaped bone wedged across the middle of the skull base. Its wings form part of the temples and the back of the eye sockets. In its centre is a saddle-shaped hollow, the <b>sella turcica</b>, which holds the pituitary gland. Choose <b>Opened</b> to see it from inside.`,
    fn: `Links almost every other cranial bone, protects the pituitary gland and lets nerves and blood vessels pass to the eyes and face.`,
    clin: `Pituitary tumours sit in the sella turcica; surgeons often reach them through the nose and the sphenoid sinus. It also forms part of the "pterion" at the temple.`,
    facts: [['Butterfly', 'Shape'], ['Pituitary', 'Sits in its saddle'], ['Touches', 'All 7 other cranial bones'], ['Sinus', 'Air space inside']],
    view: 'skullTop', cut: 'open' },
  ethmoid: { name: 'Ethmoid Bone', group: 'Skull', c: '#ffd84a', tag: 'A light, spongy bone between the eyes',
    about: `A delicate, honeycomb-like bone between the eye sockets. It forms part of the inner wall of each eye socket and the roof and sides of the nasal cavity. Its <b>cribriform plate</b>, a sieve of tiny holes, sits in the floor of the skull — choose <b>Opened</b> to see it with its small ridge, the crista galli.`,
    fn: `Lets the nerves of smell pass from the nose to the brain, and lightens the face with its air cells.`,
    clin: `A fracture of the cribriform plate can cause a loss of smell and a leak of the fluid around the brain from the nose.`,
    facts: [['Sieve-like', 'Cribriform plate'], ['Smell', 'Nerves pass through'], ['Air cells', 'Ethmoid sinuses'], ['Between', 'The eye sockets']],
    view: 'skullTop', cut: 'open' },
  lacrimal: { name: 'Lacrimal Bones', group: 'Skull', c: '#7ae0ff', tag: 'The smallest bones of the face',
    about: `A pair of tiny, thin bones about the size of a fingernail, in the inner wall of each eye socket, just behind the side of the nose.`,
    fn: `Contain a groove for the tear sac, which drains tears from the eye into the nose — which is why your nose runs when you cry.`,
    clin: `A blocked tear duct makes the eye water constantly; it is common in babies and usually opens on its own.`,
    facts: [['2', 'Bones'], ['Fingernail', 'Size'], ['Tear sac', 'Groove for it'], ['Smallest', 'Bones of the face']],
    view: 'orbit', cut: null },
  nasal: { name: 'Nasal Bones', group: 'Skull', c: '#3fd0c0', tag: 'The bridge of the nose',
    about: `Two small oblong bones side by side forming the bony bridge of the nose. The rest of the nose is shaped by cartilage, which is why the bony skull has a pear-shaped hole where the nose would be.`,
    fn: `Support the upper part of the nose and protect the nasal passages.`,
    clin: `The nasal bones are the most commonly broken bones of the face, usually from a blow in sport or a fall.`,
    facts: [['2', 'Bones'], ['Bridge', 'Of the nose'], ['Most broken', 'Facial bones'], ['Cartilage', 'Shapes the rest']],
    view: 'skull', cut: null },
  zygomatic: { name: 'Zygomatic Bones', group: 'Skull', c: '#d4ec6a', tag: 'The cheekbones',
    about: `The cheekbones: a pair of bones forming the prominence of the cheek and the outer wall and floor of each eye socket. A slender arm joins the temporal bone to form the <b>zygomatic arch</b>.`,
    fn: `Shape the cheeks, protect the eye, and anchor the masseter, a strong chewing muscle.`,
    clin: `A blow to the cheek can break the zygoma and flatten the cheek; it may trap the eye muscles and cause double vision.`,
    facts: [['2', 'Bones'], ['Arch', 'With the temporal bone'], ['Chewing', 'Muscle attaches'], ['Eye socket', 'Outer wall']],
    view: 'skullSide', cut: null },
  maxilla: { name: 'Maxilla', group: 'Skull', c: '#ff8f8f', tag: 'The upper jaw',
    about: `Two bones fused in the midline to form the upper jaw. The maxilla holds the upper teeth, forms most of the hard palate (the roof of the mouth), the floor of the eye sockets and the sides of the nasal opening. It contains the largest air sinuses, the maxillary sinuses.`,
    fn: `Holds the upper teeth for biting and chewing, separates the mouth from the nose, and supports the face.`,
    clin: `If the two halves don't join before birth, a baby has a cleft palate. Maxillary sinus infections can feel like toothache in the upper teeth.`,
    facts: [['16', 'Upper teeth (adult)'], ['2', 'Fused halves'], ['Hard palate', 'Most of it'], ['Sinuses', 'The largest']],
    view: 'skull', cut: null },
  mandible: { name: 'Mandible', group: 'Skull', c: '#ffa6d1', tag: 'The lower jaw — the only movable skull bone',
    about: `The lower jaw: a U-shaped body holding the lower teeth and two upright <b>rami</b>. At the top of each ramus a rounded condyle forms the jaw joint with the temporal bone, in front of the ear. It is the largest and strongest bone of the face.`,
    fn: `Moves up and down, forward and side to side for biting, chewing and speaking.`,
    clin: `Problems with the jaw joint (TMJ disorders) cause clicking and pain. A broken jaw often breaks in two places because the bone is a ring.`,
    facts: [['16', 'Lower teeth (adult)'], ['Only', 'Movable skull bone'], ['Strongest', 'Bone of the face'], ['TMJ', 'Jaw joint']],
    view: 'skull', cut: null },
  vertebralColumn: { name: 'Vertebral Column', group: 'Spine', c: '#9be27a', tag: 'The spine — 33 vertebrae from skull to tailbone',
    about: `A stack of 33 vertebrae: 7 cervical, 12 thoracic and 5 lumbar, then the sacrum (5 fused) and the coccyx (about 4 fused). Between the moving vertebrae sit cushioning <b>intervertebral discs</b> (blue). Seen from the side it has four gentle curves that act like a spring.`,
    fn: `Holds the body upright, carries the weight of the head and trunk, protects the spinal cord in its canal, and lets the back bend and twist.`,
    clin: `A disc can bulge or rupture and press on a nerve ("slipped disc"), causing back pain and sciatica. Abnormal curves include scoliosis (sideways) and kyphosis (hunched).`,
    facts: [['33', 'Vertebrae'], ['24', 'Movable'], ['23', 'Discs'], ['4', 'Natural curves']],
    view: 'spineSide', cut: null },
  cervical: { name: 'Cervical Vertebrae', group: 'Spine', c: '#7ad8a0', tag: 'The 7 small vertebrae of the neck',
    about: `The seven vertebrae of the neck (C1–C7): the smallest and most movable. The first (the <b>atlas</b>) holds up the skull; the second (the <b>axis</b>) has a peg that the atlas pivots around. Small holes in their side processes carry the arteries to the brain.`,
    fn: `Support and move the head — about half of nodding happens between the skull and C1, and half of turning between C1 and C2.`,
    clin: `Whiplash strains the neck in car crashes. A break of the cervical spine can damage the spinal cord and paralyse the arms and legs, so neck injuries are always handled carefully.`,
    facts: [['7', 'Vertebrae'], ['C1', 'Atlas'], ['C2', 'Axis'], ['Most mobile', 'Part of the spine']],
    view: 'neck', cut: null },
  thoracic: { name: 'Thoracic Vertebrae', group: 'Spine', c: '#5ec4d8', tag: 'The 12 vertebrae that hold the ribs',
    about: `The twelve vertebrae of the chest (T1–T12). Each joins a pair of ribs, and their long spinous processes point down like overlapping tiles. They get larger from top to bottom as they carry more weight.`,
    fn: `Anchor the ribs to form the rib cage, and protect the spinal cord, while allowing some twisting.`,
    clin: `In osteoporosis these vertebrae can collapse into wedges, causing loss of height and a rounded back. Scoliosis usually curves this part of the spine.`,
    facts: [['12', 'Vertebrae'], ['24', 'Ribs attach'], ['T1–T12', 'Numbering'], ['Kyphosis', 'Natural backward curve']],
    view: 'spineBack', cut: null },
  lumbar: { name: 'Lumbar Vertebrae', group: 'Spine', c: '#4ea8ff', tag: 'The 5 large vertebrae of the lower back',
    about: `The five largest vertebrae (L1–L5), in the lower back. Their thick, kidney-shaped bodies and square spinous processes carry the weight of the whole upper body.`,
    fn: `Bear the most weight and allow bending forward and backward.`,
    clin: `Most back pain comes from this region. The discs between L4, L5 and the sacrum are the ones that most often bulge and press on the sciatic nerve roots.`,
    facts: [['5', 'Vertebrae'], ['Largest', 'Vertebral bodies'], ['L4–L5', 'Common disc problems'], ['Lordosis', 'Forward curve']],
    view: 'lowBack', cut: null },
  sacrum: { name: 'Sacrum', group: 'Spine', c: '#c6e86b', tag: 'Five fused vertebrae at the back of the pelvis',
    about: `A triangular bone made of five vertebrae that fuse by about age 25. It is wedged between the two hip bones at the <b>sacroiliac joints</b>, forming the back wall of the pelvis. Rows of holes (sacral foramina) let nerves pass to the pelvis and legs.`,
    fn: `Passes the weight of the upper body to the pelvis and legs, and anchors muscles and ligaments of the back and hips.`,
    clin: `Inflammation of the sacroiliac joints causes low back and buttock pain. A spinal injection given at the base of the sacrum (a caudal block) numbs the lower body.`,
    facts: [['5', 'Fused vertebrae'], ['≈ 25 years', 'Fully fused'], ['4 pairs', 'Foramina'], ['Sacroiliac', 'Joints to the hips']],
    view: 'pelvisBack', cut: null },
  coccyx: { name: 'Coccyx', group: 'Spine', c: '#e0f07a', tag: 'The tailbone',
    about: `The small triangular tailbone at the very bottom of the spine, made of three to five tiny fused vertebrae. It is the remnant of a tail.`,
    fn: `Anchors the muscles and ligaments of the pelvic floor and the buttock, and helps bear weight when you sit leaning back.`,
    clin: `A fall onto the bottom can bruise or break the coccyx, causing pain when sitting (coccydynia).`,
    facts: [['3–5', 'Fused vertebrae'], ['Tailbone', 'Common name'], ['Pelvic floor', 'Attaches here'], ['Coccydynia', 'Tailbone pain']],
    view: 'pelvisBack', cut: null },
  sternum: { name: 'Sternum', group: 'Chest', c: '#ff8fa8', tag: 'The breastbone',
    about: `A flat, dagger-shaped bone in the front of the chest, about 17 cm long, in three parts: the <b>manubrium</b> at the top, the long <b>body</b> and the small <b>xiphoid process</b> at the tip. The collarbones and the first seven pairs of ribs attach to it.`,
    fn: `Protects the heart and great vessels, and anchors the ribs and collarbones.`,
    clin: `In CPR, the chest is pressed on the lower half of the sternum. Its spongy bone makes blood cells, so marrow samples can be taken here.`,
    facts: [['≈ 17 cm', 'Long'], ['3', 'Parts'], ['7 pairs', 'Ribs attached'], ['CPR', 'Press here']],
    view: 'chest', cut: null },
  rib: { name: 'Ribs', group: 'Chest', c: '#ffbe8a', tag: '12 pairs of curved bones forming the rib cage',
    about: `Twelve pairs of curved, flat bones. Each joins a thoracic vertebra at the back. Ribs 1–7 (<b>true ribs</b>) reach the sternum through their own cartilage; ribs 8–10 (<b>false ribs</b>) join the cartilage above; ribs 11–12 (<b>floating ribs</b>) end freely.`,
    fn: `Form a protective cage around the heart and lungs, and move up and out with each breath to help fill the lungs.`,
    clin: `Rib fractures are painful and make breathing shallow, which can lead to pneumonia. A broken rib end can puncture the lung.`,
    facts: [['12 pairs', 'Ribs'], ['7', 'True ribs'], ['3', 'False ribs'], ['2', 'Floating ribs']],
    view: 'chest', cut: null },
  cartilage: { name: 'Cartilage', group: 'Chest', c: '#8fd0ff', tag: 'Smooth, flexible tissue at joints and rib ends',
    about: `A tough, smooth, rubbery tissue without blood vessels, shown in blue. <b>Costal cartilage</b> joins the ribs to the sternum; <b>articular cartilage</b> caps the bone ends inside joints such as the knee; the <b>menisci</b> cushion the knee; and <b>intervertebral discs</b> sit between vertebrae.`,
    fn: `Gives the rib cage flexibility for breathing and lets joints glide with almost no friction while absorbing shock.`,
    clin: `Because it has no blood supply, damaged cartilage heals poorly. Its wear in osteoarthritis lets bone rub on bone.`,
    facts: [['No', 'Blood vessels'], ['Costal', 'Rib cartilage'], ['Articular', 'Joint surfaces'], ['Menisci', 'Knee cushions']],
    view: 'chest', cut: null },
  clavicle: { name: 'Clavicle', group: 'Shoulder & arm', c: '#ffd07a', tag: 'The collarbone',
    about: `The S-shaped collarbone, running horizontally from the top of the sternum to the acromion of the scapula. It lies just under the skin, so you can feel it along its whole length.`,
    fn: `Acts as a strut holding the shoulder out to the side so the arm can swing freely, and passes forces from the arm to the trunk.`,
    clin: `The most commonly broken bone in children, usually from a fall onto an outstretched hand. It is the first bone to start hardening before birth and among the last to finish.`,
    facts: [['S-shaped', 'Curve'], ['Most broken', 'In children'], ['Only', 'Horizontal long bone'], ['First', 'To ossify']],
    view: 'shoulder', cut: null },
  scapula: { name: 'Scapula', group: 'Shoulder & arm', c: '#a0e0ff', tag: 'The shoulder blade',
    about: `A flat, triangular bone on the upper back over ribs 2–7. A ridge called the <b>spine of the scapula</b> ends in the <b>acromion</b> at the point of the shoulder; the hook-like <b>coracoid process</b> points forward; and the shallow <b>glenoid cavity</b> forms the socket of the shoulder joint.`,
    fn: `Gives a mobile base for the arm and anchors 17 muscles, including the rotator cuff.`,
    clin: `The glenoid socket is shallow, so the shoulder is the most commonly dislocated large joint. Rotator cuff tears cause shoulder pain and weakness.`,
    facts: [['17', 'Muscles attach'], ['Glenoid', 'Shoulder socket'], ['Acromion', 'Point of the shoulder'], ['Ribs 2–7', 'Lies over']],
    view: 'shoulderBack', cut: null },
  humerus: { name: 'Humerus', group: 'Shoulder & arm', c: '#7fc8ff', tag: 'The upper arm bone',
    about: `The long bone of the upper arm. Its rounded <b>head</b> fits into the scapula's glenoid socket; at the elbow the spool-shaped <b>trochlea</b> meets the ulna and the ball-shaped <b>capitulum</b> meets the radius. Choose <b>Opened</b> to see its marrow cavity.`,
    fn: `Gives leverage to the shoulder and elbow muscles for lifting, throwing and pushing.`,
    clin: `The "funny bone" is the ulnar nerve running behind the medial epicondyle. In older people the neck of the humerus often breaks in a fall.`,
    facts: [['≈ 33 cm', 'Long'], ['Head', 'Ball of the shoulder'], ['Trochlea', 'Spool at the elbow'], ['Funny bone', 'Nerve behind it']],
    view: 'arm', cut: null },
  radius: { name: 'Radius', group: 'Shoulder & arm', c: '#ffb0d0', tag: 'The forearm bone on the thumb side',
    about: `The forearm bone on the thumb side. Narrow at the elbow, where its disc-shaped head spins against the capitulum and ulna, it widens at the wrist, where it carries most of the wrist joint.`,
    fn: `Rotates around the ulna to turn the palm up and down (supination and pronation), and passes force from the hand to the elbow.`,
    clin: `The end of the radius near the wrist is the most commonly broken bone in adults (a Colles fracture), usually from a fall onto an outstretched hand.`,
    facts: [['≈ 25 cm', 'Long'], ['Thumb side', 'Position'], ['Colles', 'Common fracture'], ['Turns', 'The palm']],
    view: 'forearm', cut: null },
  ulna: { name: 'Ulna', group: 'Shoulder & arm', c: '#c3a6ff', tag: 'The forearm bone on the little-finger side',
    about: `The forearm bone on the little-finger side. At the elbow its hook-shaped <b>olecranon</b> (the point of the elbow) wraps around the humerus's trochlea, making a hinge. It narrows toward the wrist.`,
    fn: `Forms the main hinge of the elbow and the stable bone that the radius turns around.`,
    clin: `You lean on the olecranon when you rest on your elbows. A fall onto the elbow can break it; a break of the ulna shaft can dislocate the radius head.`,
    facts: [['≈ 27 cm', 'Long'], ['Olecranon', 'Point of the elbow'], ['Hinge', 'Of the elbow'], ['Little-finger', 'Side']],
    view: 'forearm', cut: null },
  carpals: { name: 'Carpals', group: 'Hand', c: '#9bd77a', tag: 'Eight small wrist bones in two rows',
    about: `Eight small, knobbly bones in two rows of four. Thumb side to little-finger side, the near row is the scaphoid, lunate, triquetrum and pisiform; the far row is the trapezium, trapezoid, capitate and hamate.`,
    fn: `Make the wrist flexible yet strong, and form the floor of the carpal tunnel through which tendons and the median nerve pass.`,
    clin: `The scaphoid is the most commonly broken carpal bone; its poor blood supply means it can fail to heal. Swelling in the carpal tunnel squeezes the median nerve (carpal tunnel syndrome).`,
    facts: [['8', 'Bones'], ['2', 'Rows'], ['Scaphoid', 'Most often broken'], ['Carpal tunnel', 'Formed here']],
    view: 'hand', cut: null },
  metacarpals: { name: 'Metacarpals', group: 'Hand', c: '#ffcf6b', tag: 'The five bones of the palm',
    about: `Five long bones in the palm, numbered 1 (thumb) to 5 (little finger). Their rounded heads form the knuckles when you make a fist.`,
    fn: `Shape the palm and give leverage to the fingers. The first metacarpal's saddle joint lets the thumb cross the palm to grip.`,
    clin: `Punching a hard object often breaks the neck of the fifth metacarpal — the "boxer's fracture".`,
    facts: [['5', 'Bones'], ['Knuckles', 'Their heads'], ['Saddle joint', 'Of the thumb'], ['Boxer’s', 'Fracture']],
    view: 'hand', cut: null },
  handPhalanges: { name: 'Phalanges of the Hand', group: 'Hand', c: '#ff9fbf', tag: '14 finger bones',
    about: `The fourteen finger bones. Each finger has three — proximal, middle and distal phalanges — and the thumb has two. The tips of the distal phalanges are flared to support the fingertip pads.`,
    fn: `Make the fingers jointed so they can grip, pinch and make precise movements.`,
    clin: `Finger fractures are common in sport. Rheumatoid arthritis and osteoarthritis often affect the finger joints first.`,
    facts: [['14', 'Bones per hand'], ['3', 'Per finger'], ['2', 'In the thumb'], ['27', 'Bones in each hand']],
    view: 'hand', cut: null },
  hipBone: { name: 'Hip Bone (Pelvis)', group: 'Pelvis & leg', c: '#ffad66', tag: 'The pelvic bone, formed from three fused bones',
    about: `Each hip bone forms from three bones that fuse in the teenage years: the wing-shaped <b>ilium</b> (whose crest you feel at your waist), the <b>ischium</b> (the bone you sit on) and the <b>pubis</b> in front. They meet at the <b>acetabulum</b>, the socket for the femur. With the sacrum, the two hip bones form the pelvis.`,
    fn: `Passes the weight of the body to the legs, protects the bladder and pelvic organs, and anchors the powerful muscles of the hip and trunk.`,
    clin: `The female pelvis is wider with a rounder opening for childbirth. Pelvic fractures from high-energy injuries can bleed heavily. Bone-marrow samples are usually taken from the back of the iliac crest.`,
    facts: [['3', 'Fused bones each'], ['Acetabulum', 'Hip socket'], ['Iliac crest', 'At the waist'], ['Ischium', 'Sitting bones']],
    view: 'pelvis', cut: null },
  femur: { name: 'Femur', group: 'Pelvis & leg', c: '#ff7f7f', tag: 'The thigh bone — the longest bone in the body',
    about: `The thigh bone: the longest, heaviest and strongest bone in the body. Its ball-shaped <b>head</b> sits in the acetabulum; the angled <b>neck</b> joins it to the shaft; the <b>greater trochanter</b> forms the bony point of the hip; and two large <b>condyles</b> form the knee. Choose <b>Opened</b> to see its compact bone, spongy bone and marrow.`,
    fn: `Carries the body's weight from hip to knee and gives leverage to the strongest muscles for standing, walking and running.`,
    clin: `In older people with osteoporosis the femoral neck can break after a simple fall (hip fracture). A break of the shaft needs great force and can bleed a lot.`,
    facts: [['≈ 45 cm', 'Long'], ['≈ 1/4', 'Of your height'], ['Strongest', 'Bone'], ['Neck', 'Common fracture site']],
    view: 'thigh', cut: null },
  patella: { name: 'Patella', group: 'Pelvis & leg', c: '#ffe07a', tag: 'The kneecap',
    about: `The kneecap: a triangular bone embedded in the tendon of the quadriceps muscle at the front of the knee. Its back is covered with thick cartilage and glides in a groove on the femur.`,
    fn: `Protects the front of the knee and acts like a pulley, increasing the leverage of the thigh muscles when you straighten the leg.`,
    clin: `The patella can dislocate sideways. Pain around it (patellofemoral pain) is common in runners and teenagers.`,
    facts: [['Largest', 'Sesamoid bone'], ['In a tendon', 'Quadriceps'], ['Pulley', 'For the knee'], ['≈ 5 cm', 'Across']],
    view: 'knee', cut: null },
  tibia: { name: 'Tibia', group: 'Pelvis & leg', c: '#8fb4ff', tag: 'The shin bone',
    about: `The shin bone: the large, weight-bearing bone on the inner side of the leg. Its flat top (the <b>tibial plateau</b>) forms the lower half of the knee; its sharp front edge is the shin; and at the ankle it ends in the <b>medial malleolus</b>, the bump on the inside of the ankle.`,
    fn: `Carries the body's weight from the knee to the ankle.`,
    clin: `Its front lies just under the skin, so it is easily bruised and a break often pierces the skin (open fracture). Shin splints are pain along its inner edge in runners.`,
    facts: [['≈ 37 cm', 'Long'], ['2nd', 'Longest bone'], ['Plateau', 'Knee surface'], ['Medial malleolus', 'Inner ankle bump']],
    view: 'shin', cut: null },
  fibula: { name: 'Fibula', group: 'Pelvis & leg', c: '#b6f08a', tag: 'The thin outer bone of the leg',
    about: `The slender bone on the outer side of the leg, running from just below the knee to the ankle, where its lower end forms the <b>lateral malleolus</b> — the bump on the outside of the ankle.`,
    fn: `Steadies the ankle joint and anchors leg muscles. It carries only about a sixth of the body's weight.`,
    clin: `The lateral malleolus breaks in many ankle injuries. Because it bears little weight, pieces of the fibula can be borrowed as bone grafts.`,
    facts: [['≈ 1/6', 'Of body weight'], ['Lateral malleolus', 'Outer ankle'], ['Thin', 'Bone'], ['Graft', 'Donor bone']],
    view: 'shin', cut: null },
  tarsals: { name: 'Tarsals', group: 'Foot', c: '#7fe0c8', tag: 'Seven bones of the ankle and back of the foot',
    about: `Seven bones: the <b>talus</b>, which forms the ankle joint with the tibia and fibula; the <b>calcaneus</b> (heel bone), the largest; the <b>navicular</b>, the <b>cuboid</b>, and three <b>cuneiforms</b>.`,
    fn: `Take the weight of the body from the leg, form the arches of the foot and let the foot tilt in and out on uneven ground.`,
    clin: `A heel-bone fracture happens after a fall from height onto the feet. Plantar fasciitis causes heel pain where the sole's tough band attaches to the calcaneus.`,
    facts: [['7', 'Bones'], ['Calcaneus', 'Heel — the largest'], ['Talus', 'Ankle joint'], ['Arches', 'They form']],
    view: 'foot', cut: null },
  metatarsals: { name: 'Metatarsals', group: 'Foot', c: '#ffb86b', tag: 'The five long bones of the foot',
    about: `Five long bones between the tarsals and the toes, numbered 1 (big toe) to 5. Their heads form the ball of the foot.`,
    fn: `Form the arches of the foot with the tarsals, and push the body forward when you walk and run.`,
    clin: `Repeated stress can crack a metatarsal ("march fracture"), common in soldiers and runners. A bunion is a bony bump at the first metatarsal's head.`,
    facts: [['5', 'Bones'], ['Ball of foot', 'Their heads'], ['Stress', 'Fractures'], ['Bunion', 'At the 1st head']],
    view: 'foot', cut: null },
  footPhalanges: { name: 'Phalanges of the Foot', group: 'Foot', c: '#ff9fbf', tag: '14 toe bones',
    about: `The fourteen toe bones: two in the big toe and three in each of the other toes. They are shorter and stubbier than the finger bones.`,
    fn: `Help balance and push off the ground when walking; the big toe carries much of the push.`,
    clin: `Stubbed toes often break a phalanx. Gout classically attacks the joint at the base of the big toe.`,
    facts: [['14', 'Bones per foot'], ['2', 'In the big toe'], ['26', 'Bones in each foot'], ['Gout', 'Big-toe joint']],
    view: 'foot', cut: null },
  spongyBone: { name: 'Spongy Bone', group: 'Inside a bone', c: '#e57f7f', tag: 'A honeycomb of struts at the bone ends',
    about: `Inside the ends of long bones (and inside vertebrae, ribs and flat bones) is <b>spongy bone</b>: a lattice of thin struts called trabeculae, lined up along the lines of stress. The spaces hold <b>red marrow</b>. Around it is a thin shell of dense <b>compact bone</b> — the white cut edge in the Opened view.`,
    fn: `Makes bones light but strong, absorbs shock at the joints, and houses red marrow, which makes blood cells.`,
    clin: `Spongy bone is lost fastest in osteoporosis, which is why the spine, hip and wrist break most often. Watch the struts thin in the Osteoporosis condition.`,
    facts: [['≈ 20%', 'Of skeletal mass'], ['Trabeculae', 'Its struts'], ['Red marrow', 'In the spaces'], ['Bone ends', 'Where it is']],
    view: 'femurOpen', cut: 'open' },
  marrow: { name: 'Bone Marrow', group: 'Inside a bone', c: '#f2c14e', tag: 'The soft tissue in the middle of bones',
    about: `The soft tissue filling the hollow <b>medullary cavity</b> of long bones and the spaces of spongy bone. In adults the cavity of the shaft holds fatty <b>yellow marrow</b>, while <b>red marrow</b> in the spine, ribs, sternum, pelvis and bone ends makes blood.`,
    fn: `Red marrow makes about 500 billion blood cells a day — red cells, white cells and platelets. Yellow marrow stores fat and can turn red again after major blood loss.`,
    clin: `Leukaemia is a cancer of the blood-forming cells in the marrow. A bone-marrow transplant can replace diseased marrow.`,
    facts: [['≈ 500 billion', 'Blood cells a day'], ['Red', 'Makes blood'], ['Yellow', 'Stores fat'], ['≈ 4%', 'Of body weight']],
    view: 'femurOpen', cut: 'open' },
};

/* Jobs of the skeleton: share of normal function lost at full severity */
const JOBS = [['support', 'Supporting the body'], ['move', 'Movement'], ['protect', 'Protecting organs'], ['blood', 'Making blood cells'], ['mineral', 'Storing calcium']];

const DISEASES = {
  osteoporosis: { name: 'Osteoporosis', short: 'Osteoporosis', c: '#ffd60a', part: 'thoracic', where: 'Whole skeleton · spine', tag: 'Thin, porous bones that break easily',
    stages: ['Low bone mass', 'Osteoporosis', 'Spine fractures'],
    overview: `Bone is constantly broken down and rebuilt. In osteoporosis more is lost than is replaced, so the bones become thin and porous — especially the spongy bone of the spine, hips and wrists. There are no symptoms until a bone breaks, often after a minor fall or even a cough. In the spine the vertebrae can collapse into wedges, so the back rounds forward and people lose height.`,
    model: ['Every bone becomes paler and pitted, and the spongy bone thins (choose Opened to look inside the femur)', 'Several thoracic and lumbar vertebrae collapse into wedges', 'The upper back hunches forward (kyphosis) and the head juts forward'],
    symptoms: ['No symptoms at first', 'Back pain from a collapsed vertebra', 'Loss of height', 'A stooped, rounded back', 'Bones that break easily — wrist, hip, spine'],
    risks: ['Female sex, especially after menopause', 'Older age', 'Low calcium and vitamin D', 'Smoking and heavy drinking', 'Long-term steroid medicines', 'Low body weight', 'Family history'],
    treatment: `Weight-bearing exercise, calcium and vitamin D build and protect bone. Medicines such as bisphosphonates slow bone loss, and others help build new bone. Preventing falls — good lighting, removing trip hazards, balance training — prevents fractures.`,
    facts: [['1 in 3', 'Women over 50 have a fracture'], ['1 in 5', 'Men over 50'], ['DEXA', 'Bone-density scan'], ['≤ −2.5', 'T-score for diagnosis']],
    tA: [-0.6, -3.4], pain: [0, 6], third: ['Height lost', 'cm', 0, 5, 1], loss: { support: 0.45, move: 0.25, protect: 0.2, blood: 0.05, mineral: 0.6 },
    find: 'A bone-density (DEXA) scan of the hip and spine with a T-score of −2.5 or lower. A spine X-ray shows wedge-shaped vertebrae.',
    view: 'spineSide', cut: 'none', layers: ['trunk'] },
  hipFracture: { name: 'Hip Fracture', short: 'Hip fracture', c: '#ff6b6b', part: 'femur', where: 'Right femoral neck', tag: 'A break in the neck of the femur',
    stages: ['Crack', 'Broken', 'Displaced'],
    overview: `A hip fracture is a break in the top of the femur, most often across its narrow neck. In older people with osteoporosis it usually follows a simple fall. The broken shaft is pulled upward and twisted outward by the hip muscles, so the leg looks shorter and the foot turns out. Walking is usually impossible.`,
    model: ['A crack appears across the right femoral neck, which becomes inflamed', 'The break goes right through the neck', 'The shaft is pulled up and twisted outward: the leg shortens and the foot turns out'],
    symptoms: ['Severe pain in the hip or groin', 'Unable to stand or walk', 'The leg looks shorter', 'The foot and knee turn outward', 'Bruising and swelling'],
    risks: ['Osteoporosis', 'Age over 65', 'Falls', 'Poor balance or eyesight', 'Some medicines that cause dizziness', 'Low body weight'],
    treatment: `Almost all hip fractures need surgery within a day or two: the bone is fixed with screws or a plate, or the femoral head is replaced (a partial or total hip replacement). Getting up and walking again soon after surgery, with physiotherapy, gives the best recovery.`,
    facts: [['≈ 1.6 million', 'A year worldwide'], ['90%', 'Caused by a fall'], ['Surgery', 'Usual treatment'], ['Neck', 'Most common site']],
    tA: [-1.6, -2.9], pain: [1, 9], third: ['Leg shortening', 'cm', 0, 2.5, 1], loss: { support: 0.6, move: 0.85, protect: 0.05, blood: 0.05, mineral: 0.15 },
    find: 'A short, outward-turned leg that hurts to move; an X-ray of the pelvis shows the break across the femoral neck. A bone-density scan often shows osteoporosis.',
    view: 'hipR', cut: 'none', layers: ['legs'] },
  osteoarthritis: { name: 'Osteoarthritis of the Knee', short: 'Knee osteoarthritis', c: '#64d2ff', part: 'patella', where: 'Left knee', tag: 'Cartilage wears away and bone rubs on bone',
    stages: ['Mild', 'Moderate', 'Severe'],
    overview: `Osteoarthritis is the most common joint disease. The smooth cartilage covering the bone ends slowly wears thin and cracks. The space in the joint narrows, the bone underneath thickens, and bony spurs (osteophytes) grow at the edges. The joint becomes stiff, painful and swollen, especially after use.`,
    model: ['The blue cartilage on the femur and tibia thins and turns yellow-brown', 'The joint space narrows and the joint becomes inflamed', 'Bony spurs grow at the joint edges and bone rubs on bone'],
    symptoms: ['Knee pain that is worse with activity', 'Stiffness after rest', 'Swelling', 'Grating or clicking', 'Reduced movement'],
    risks: ['Age', 'Being overweight', 'Previous knee injury', 'Female sex', 'Family history', 'Jobs with heavy kneeling or lifting'],
    treatment: `Exercise to strengthen the thigh muscles, weight loss and pain relief help most people. Physiotherapy, walking aids and steroid injections can ease flare-ups. When pain is severe, a knee replacement swaps the worn surfaces for metal and plastic.`,
    facts: [['≈ 500 million', 'People worldwide'], ['Knee', 'Most affected joint'], ['Spurs', 'Osteophytes'], ['X-ray', 'Joint-space narrowing']],
    tA: [-0.3, -0.6], pain: [1, 7], third: ['Joint space', 'mm', 5.5, 0.8, 1], loss: { support: 0.3, move: 0.6, protect: 0, blood: 0, mineral: 0 },
    find: 'A swollen, creaking knee; an X-ray shows a narrowed joint space, bony spurs and hardened bone under the cartilage.',
    view: 'knee', cut: 'none', layers: ['legs', 'cartilage'] },
  scoliosis: { name: 'Scoliosis', short: 'Scoliosis', c: '#bf5af2', part: 'vertebralColumn', where: 'Thoracic & lumbar spine', tag: 'A sideways curve and twist of the spine',
    stages: ['Mild', 'Moderate', 'Severe'],
    overview: `In scoliosis the spine curves to the side, usually in an S-shape, and the vertebrae twist as they curve. The twist turns the ribs, causing a hump on one side of the back that shows when bending forward. Most cases start in children around puberty with no known cause (idiopathic scoliosis).`,
    model: ['The thoracic spine curves to the right and the lumbar spine to the left', 'The vertebrae rotate, turning the ribs with them', 'A rib hump forms and the shoulders become uneven'],
    symptoms: ['Uneven shoulders or waist', 'One shoulder blade sticking out', 'A rib hump when bending forward', 'Back pain (in adults)', 'Shortness of breath (severe curves)'],
    risks: ['Age 10–15 (growth spurt)', 'Female sex (curves worsen more often)', 'Family history', 'Some nerve and muscle conditions'],
    treatment: `Small curves are watched with regular X-rays. A growing child with a moderate curve may wear a brace to stop it getting worse. Curves over about 45–50° may need surgery to straighten the spine with rods and fuse the vertebrae.`,
    facts: [['2–3%', 'Of teenagers'], ['> 10°', 'Cobb angle to diagnose'], ['Brace', 'For 25–40°'], ['S-shaped', 'Usual curve']],
    tA: [-0.2, -0.4], pain: [0, 4], third: ['Cobb angle', '°', 0, 55, 0], loss: { support: 0.35, move: 0.3, protect: 0.25, blood: 0, mineral: 0 },
    find: 'A rib hump on the Adams forward-bend test; a full-spine X-ray measures the curve as a Cobb angle.',
    view: 'spineBack', cut: 'none', layers: ['trunk'] },
  osteosarcoma: { name: 'Osteosarcoma', short: 'Osteosarcoma', c: '#ff375f', part: 'femur', where: 'Left femur, above the knee', tag: 'A bone cancer near a growing knee',
    stages: ['Small tumour', 'Growing', 'Breaks through'],
    overview: `Osteosarcoma is the most common cancer that starts in bone. It mostly affects teenagers and young adults during growth spurts, usually near the knee at the end of the femur or tibia. The tumour makes abnormal bone, destroys the normal bone around it and can break out through the cortex, lifting the outer layer in a "sunburst" pattern seen on X-ray.`,
    model: ['A tumour grows inside the marrow at the lower end of the femur (choose Opened to see it)', 'It destroys bone and the area becomes inflamed', 'It breaks through the cortex, with sunburst spikes of new bone'],
    symptoms: ['Bone pain, often worse at night', 'Swelling or a lump near a joint', 'Limping', 'A bone that breaks with little force'],
    risks: ['Age 10–25', 'Rapid growth', 'Previous radiotherapy', 'Some inherited conditions (e.g. Li-Fraumeni)', 'Paget’s disease (older adults)'],
    treatment: `Treatment combines chemotherapy before and after surgery to remove the tumour. Most patients can keep the limb, with the removed bone replaced by a metal implant or a bone graft. About 2 in 3 people with cancer that has not spread are cured.`,
    facts: [['Most common', 'Primary bone cancer'], ['Teens', 'Peak age'], ['Knee', 'Usual site'], ['≈ 65–70%', 'Cure if localised']],
    tA: [-0.2, -0.5], pain: [1, 8], third: ['Alkaline phosphatase', 'U/L', 90, 650, 0], loss: { support: 0.35, move: 0.4, protect: 0.05, blood: 0.15, mineral: 0.1 },
    find: 'An X-ray of the knee shows destroyed bone with a "sunburst" of spikes; an MRI maps the tumour and a biopsy confirms it. The blood enzyme alkaline phosphatase is often raised.',
    view: 'kneeFront', cut: 'none', layers: ['legs'] },
};

const GROUPS = [
  ['Skull', ['cranium', 'frontal', 'parietal', 'temporal', 'occipital', 'sphenoid', 'ethmoid', 'lacrimal', 'nasal', 'zygomatic', 'maxilla', 'mandible']],
  ['Spine', ['vertebralColumn', 'cervical', 'thoracic', 'lumbar', 'sacrum', 'coccyx']],
  ['Chest', ['sternum', 'rib', 'cartilage']],
  ['Shoulder & arm', ['clavicle', 'scapula', 'humerus', 'radius', 'ulna']],
  ['Hand', ['carpals', 'metacarpals', 'handPhalanges']],
  ['Pelvis & leg', ['hipBone', 'femur', 'patella', 'tibia', 'fibula']],
  ['Foot', ['tarsals', 'metatarsals', 'footPhalanges']],
  ['Inside a bone', ['spongyBone', 'marrow']],
];

const LAYERS = [
  ['skull', 'Skull', '#f5d28a', true], ['trunk', 'Spine, ribs & sternum', '#9be27a', true],
  ['arms', 'Shoulders, arms & hands', '#7fc8ff', true], ['legs', 'Pelvis, legs & feet', '#ff9f6b', true],
  ['cartilage', 'Cartilage & discs', '#8fd0ff', true],
];

Object.assign(ICONS.d, {
  osteoporosis: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4.5a2.3 2.3 0 1 0-1.6 4L13.5 16.6a2.3 2.3 0 1 0 4 1.6 2.3 2.3 0 1 0 1.9-3.6l-8.1-8.1A2.3 2.3 0 1 0 7 4.5Z"/><circle cx="10" cy="10" r=".8" fill="currentColor"/><circle cx="13" cy="12.6" r="1" fill="currentColor"/><circle cx="11.6" cy="13.2" r=".6" fill="currentColor"/></svg>',
  hipFracture: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.5" cy="6" r="3"/><path d="M9.8 7.8 11 9l-1 1 2 1.2-.8 1.1L13 21"/><path d="M15 6.5 18 9" opacity=".6"/></svg>',
  osteoarthritis: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3v6.5c0 1.4 1.3 2.2 3 2.2s3-.8 3-2.2V3"/><path d="M9 21v-6.2c0-1.1 1.3-1.8 3-1.8s3 .7 3 1.8V21"/><path d="M7.5 11.2l1.4-.6M16.5 11.2l-1.4-.6M7.5 13.6l1.4.4M16.5 13.6l-1.4.4" opacity=".7"/></svg>',
  scoliosis: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5c-3 3 3 5.5 0 9.5s3 6.5 0 9.5"/><path d="M8.5 6h5M9.5 9.5h5.5M9 14.5h5M8.5 18h5" opacity=".6"/></svg>',
  osteosarcoma: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 2.5v13c0 2.4 1.4 4 3 4s3-1.6 3-4v-13"/><circle cx="12" cy="13" r="3.4" fill="currentColor" opacity=".45"/><path d="M12 7.6V6M16.8 10.5l1.4-.8M7.2 10.5l-1.4-.8M17.4 14.6l1.6.4M6.6 14.6 5 15" opacity=".7"/></svg>',
});


/* =====================================================================
   Geometry helpers (small procedural pieces: coccyx, tumour, cartilage)
   ===================================================================== */
const sq = v => v * v;
const dSph = (x, y, z, cx, cy, cz, r) => Math.hypot(x - cx, y - cy, z - cz) - r;
function dEll(x, y, z, cx, cy, cz, rx, ry, rz) {
  const px = (x - cx) / rx, py = (y - cy) / ry, pz = (z - cz) / rz;
  const k0 = Math.sqrt(px * px + py * py + pz * pz), k1 = Math.sqrt(px * px / (rx * rx) + py * py / (ry * ry) + pz * pz / (rz * rz));
  return k1 > 1e-9 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry, rz);
}
function smin(a, b, k) { const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h); }
const EDG = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
/* Surface nets over f (negative inside) on a grid of spacing h */
function meshSDF(f, lo, hi, h) {
  const nx = Math.ceil((hi[0] - lo[0]) / h) + 1, ny = Math.ceil((hi[1] - lo[1]) / h) + 1, nz = Math.ceil((hi[2] - lo[2]) / h) + 1;
  const val = new Float32Array(nx * ny * nz);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) val[i + nx * (j + ny * k)] = f(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h);
  const ncx = nx - 1, ncy = ny - 1, ncz = nz - 1, cid = new Int32Array(ncx * ncy * ncz).fill(-1), P = [], v = new Float32Array(8);
  for (let k = 0; k < ncz; k++) for (let j = 0; j < ncy; j++) for (let i = 0; i < ncx; i++) {
    let neg = 0;
    for (let q = 0; q < 8; q++) { v[q] = val[(i + (q & 1)) + nx * ((j + (q >> 1 & 1)) + ny * (k + (q >> 2 & 1)))]; if (v[q] < 0) neg++; }
    if (neg === 0 || neg === 8) continue;
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [a, b] of EDG) {
      if ((v[a] < 0) === (v[b] < 0)) continue;
      const t = v[a] / (v[a] - v[b]);
      sx += (a & 1) + t * ((b & 1) - (a & 1)); sy += (a >> 1 & 1) + t * ((b >> 1 & 1) - (a >> 1 & 1)); sz += (a >> 2 & 1) + t * ((b >> 2 & 1) - (a >> 2 & 1)); n++;
    }
    cid[i + ncx * (j + ncy * k)] = P.length / 3;
    P.push(lo[0] + (i + sx / n) * h, lo[1] + (j + sy / n) * h, lo[2] + (k + sz / n) * h);
  }
  const I = [], cell = (i, j, k) => cid[i + ncx * (j + ncy * k)];
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) I.push(a, c, b, a, d, c); else I.push(a, b, c, a, c, d); };
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const in0 = val[i + nx * (j + ny * k)] < 0;
    if (i < ncx && j > 0 && k > 0 && j < ncy && k < ncz && (val[i + 1 + nx * (j + ny * k)] < 0) !== in0) quad(cell(i, j - 1, k - 1), cell(i, j, k - 1), cell(i, j, k), cell(i, j - 1, k), !in0);
    if (j < ncy && i > 0 && k > 0 && i < ncx && k < ncz && (val[i + nx * (j + 1 + ny * k)] < 0) !== in0) quad(cell(i - 1, j, k - 1), cell(i - 1, j, k), cell(i, j, k), cell(i, j, k - 1), !in0);
    if (k < ncz && i > 0 && j > 0 && i < ncx && j < ncy && (val[i + nx * (j + ny * (k + 1))] < 0) !== in0) quad(cell(i - 1, j - 1, k), cell(i, j - 1, k), cell(i, j, k), cell(i - 1, j, k), !in0);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setIndex(I); g.computeVertexNormals();
  return g;
}
/* Split a mesh into pieces by the position of each triangle's centre (all attributes kept) */
function splitGeo(geo, fn) {
  const P = geo.attributes.position, idx = geo.index.array, groups = {};
  for (let t = 0; t < idx.length; t += 3) {
    const a = idx[t], b = idx[t + 1], c = idx[t + 2];
    const k = fn((P.getX(a) + P.getX(b) + P.getX(c)) / 3, (P.getY(a) + P.getY(b) + P.getY(c)) / 3, (P.getZ(a) + P.getZ(b) + P.getZ(c)) / 3);
    (groups[k] ||= []).push(a, b, c);
  }
  const out = {};
  for (const k in groups) {
    const map = new Map(), ni = groups[k].map(vi => { let m = map.get(vi); if (m === undefined) { m = map.size; map.set(vi, m); } return m; });
    const g = new THREE.BufferGeometry();
    for (const name in geo.attributes) {
      const A = geo.attributes[name], n = A.itemSize, arr = new Float32Array(map.size * n);
      for (const [vi, m] of map) for (let c = 0; c < n; c++) arr[m * n + c] = A.array[vi * n + c];
      g.setAttribute(name, new THREE.BufferAttribute(arr, n));
    }
    g.setIndex(ni); out[k] = g;
  }
  return out;
}
/* Tube along a curve with twist-free frames; rFn(t, angle) → radius; ends closed with round caps */
function tubeG(crv, rFn, segs = 48, radial = 10, cap = 0.004) {
  const ts = Array.from({ length: segs + 1 }, (_, i) => 0.5 - 0.5 * Math.cos(Math.PI * i / segs));
  const L = crv.getLength(), pos = [], idx = [], R = radial + 1;
  let T0 = crv.getTangentAt(0).normalize(), nrm = Math.abs(T0.z) > 0.9 ? V3(1, 0, 0) : V3(0, 0, 1);
  nrm.addScaledVector(T0, -nrm.dot(T0)).normalize();
  let Tp = T0.clone(); const ax = new THREE.Vector3(), B = new THREE.Vector3();
  for (let i = 0; i <= segs; i++) {
    const t = ts[i], p = crv.getPointAt(t), T = crv.getTangentAt(t).normalize();
    ax.crossVectors(Tp, T); const l = ax.length();
    if (l > 1e-7) nrm.applyAxisAngle(ax.divideScalar(l), Math.acos(clamp(Tp.dot(T), -1, 1)));
    nrm.addScaledVector(T, -nrm.dot(T)).normalize(); B.crossVectors(T, nrm); Tp = T;
    const u = t * L; let cf = 1;
    if (u < cap) cf = Math.sqrt(Math.max(0, 1 - sq((cap - u) / cap)));
    if (L - u < cap) cf = Math.min(cf, Math.sqrt(Math.max(0, 1 - sq((cap - (L - u)) / cap))));
    for (let j = 0; j <= radial; j++) {
      const a = j / radial * TAU, c = Math.cos(a), s = Math.sin(a), r = rFn(t, a) * cf;
      pos.push(p.x + r * (c * nrm.x + s * B.x), p.y + r * (c * nrm.y + s * B.y), p.z + r * (c * nrm.z + s * B.z));
    }
  }
  for (let i = 0; i < segs; i++) for (let j = 0; j < radial; j++) { const a = i * R + j, b = a + 1, c = a + R, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}


/* =====================================================================
   Bone meshes. Anatomy from BodyParts3D, © The Database Center for Life
   Science, licensed under CC Attribution 4.0 International — simplified,
   with baked ambient occlusion, and stored gzipped in ORGAN_DATA (written
   by build.py from organ.data). Header: meshes[] and measured landmarks.
   ===================================================================== */
const BONE = {};
const LMK = await (async () => {
  const bin = Uint8Array.from(atob(ORGAN_DATA), c => c.charCodeAt(0));
  let buf;
  try { buf = await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }
  catch (e) { $('#ldMsg').textContent = 'Sorry — this browser is too old to unpack the 3D skeleton. Please update it.'; throw e; }
  const hl = new DataView(buf).getUint32(0, true);
  const H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl)));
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
const mid = (a, b) => LP(a).add(LP(b)).multiplyScalar(0.5);
/* the vertex of a geometry furthest along direction d, optionally only where keep(v) */
function support(geo, d, keep) {
  const P = geo.attributes.position, v = V3(), dn = d.clone().normalize(); let best = null, bd = -Infinity;
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); if (keep && !keep(v)) continue; const s = v.dot(dn); if (s > bd) { bd = s; best = v.clone(); } }
  return best || V3(0, 0, 0);
}
const boxC = b => mid(b[0], b[1]);


/* =====================================================================
   Bone material: matte ivory with baked occlusion, a cut face (compact
   bone), a spongy pattern for spongy bone, pitting for osteoporosis, an
   inflamed window along aT, and the Opened slice (aSide)
   ===================================================================== */
const TIME = { value: 0 };
const OPEN = { value: 0 };
const IVORY = '#cfbe9a';
function boneMat(color = IVORY, { cut = '#f6f0e2', inner = null, solid = true, rough = 0.6, ao = 1, extra = {} } = {}) {
  const base = new THREE.Color(color);
  const m = mat({ color: base.clone(), roughness: rough, clearcoat: 0.1, clearcoatRoughness: 0.55, side: THREE.DoubleSide, ...extra }, NO_CLIP);
  const U = {
    uSolid: { value: solid ? 1 : 0 }, uInner: { value: new THREE.Color(inner || color) }, uCutC: { value: new THREE.Color(cut) }, uInfC: { value: new THREE.Color('#ff3b30') },
    uInfA: { value: 0 }, uInfB: { value: 1 }, uInfAmt: { value: 0 }, uPore: { value: 0 }, uSponge: { value: 0 },
    uSelC: { value: new THREE.Color('#0a84ff') }, uSelA: { value: 0 }, uAO: { value: ao },
  };
  m.userData.U = U; m.userData.natural = base.clone();
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U, { uOpen: OPEN, uTime: TIME });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aT;\nattribute float aSide;\nattribute float aAO;\nvarying float vT;\nvarying float vSide;\nvarying float vAO;\nvarying vec3 vP;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvT = aT; vSide = aSide; vAO = aAO; vP = position;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
varying float vT; varying float vSide; varying float vAO; varying vec3 vP;
uniform float uSolid, uOpen, uTime, uInfA, uInfB, uInfAmt, uPore, uSponge, uAO;
uniform vec3 uInner, uInfC, uCutC, uSelC;
uniform float uSelA;
float inflW(float t) { return smoothstep(uInfA - 0.04, uInfA + 0.01, t) * (1.0 - smoothstep(uInfB - 0.01, uInfB + 0.04, t)); }
float holes(vec3 p, float s, float r) { vec3 q = p * s; q += 0.45 * sin(q.yzx * 1.3 + q.zxy * 0.7); vec3 f = fract(q) - 0.5; return 1.0 - smoothstep(r - 0.06, r + 0.04, length(f)); }`)
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n  if (vSide > 1.03 - 1.03 * uOpen) discard;')
      .replace('#include <color_fragment>', `#include <color_fragment>
  float iw = inflW(vT) * uInfAmt;
  float occ = gl_FrontFacing ? mix(1.0, max(0.3, pow(clamp(vAO, 0.0, 1.0), 1.8)), uAO) : 1.0;
  if (!gl_FrontFacing) diffuseColor.rgb = uInner;
  diffuseColor.rgb *= 1.0 - 0.42 * uPore * holes(vP, 700.0, 0.16 + 0.12 * uPore);
  diffuseColor.rgb = mix(diffuseColor.rgb, uInfC, iw * 0.65);
  diffuseColor.rgb = mix(diffuseColor.rgb, uSelC, uSelA);`)
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>
  reflectedLight.indirectDiffuse *= occ; reflectedLight.indirectSpecular *= occ;
  reflectedLight.directDiffuse *= mix(1.0, occ, 0.75); reflectedLight.directSpecular *= occ;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  totalEmissiveRadiance += uInfC * iw * (0.14 + 0.07 * sin(uTime * 3.0));`)
      .replace('#include <opaque_fragment>', `if (uSolid > 0.5 && !gl_FrontFacing) {
    float sp = clamp(uSponge, 0.0, 1.0);
    float hs = holes(vP, 380.0, 0.24 + 0.14 * uPore);
    vec3 cc = mix(uCutC, uCutC * vec3(0.6, 0.36, 0.34), hs * sp);
    outgoingLight = mix(cc, uInfC, iw * 0.5) * (0.88 + 0.05 * sin(vP.y * 260.0 + vP.x * 170.0));
  }
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'skbone2';
  return m;
}
const setU = (m, o) => { const U = m.userData.U; for (const k in o) { if (U[k].value.isColor) U[k].value.set(o[k]); else U[k].value = o[k]; } };
/* one natural material per bone (and per side where a condition affects one side) */
const BMAT = {};
function bmat(k, opts = {}, tag = '') { const id = k + tag; if (!BMAT[id]) { BMAT[id] = boneMat(opts.color || IVORY, opts); BMAT[id].userData.part = k; } return BMAT[id]; }
const cartOpts = { cut: '#cfe5f4', rough: 0.32, ao: 0.6, extra: { clearcoat: 0.7, clearcoatRoughness: 0.2, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 } };
const cartMat = boneMat('#a9cde8', cartOpts); cartMat.userData.part = 'cartilage';
const cartMatL = boneMat('#a9cde8', cartOpts); cartMatL.userData.part = 'cartilage';
const discMat = boneMat('#9fc2df', { cut: '#cfe2f1', rough: 0.4, ao: 0.6 }); discMat.userData.part = 'vertebralColumn';

const sk = new THREE.Group(); sk.scale.setScalar(2); model.add(sk);
const U2 = p => (p.isVector3 ? p.toArray() : p).map(v => v * 2);
function addBone(k, geo, layer, m, parent = sk) { const mesh = new THREE.Mesh(geo, m); parent.add(mesh); addPart(k, mesh, layer); return mesh; }
const tagAll = (geo, attr, v) => { geo.setAttribute(attr, new THREE.Float32BufferAttribute(new Float32Array(geo.attributes.position.count).fill(v), 1)); return geo; };
const plain = g => { if (!g.attributes.aSide) tagAll(g, 'aSide', -1); if (!g.attributes.aT) tagAll(g, 'aT', 0.5); return g; };
/* aT along a long bone (0 at y0 → 1 at y1) and aSide from its coronal mid-plane zc(y) (half-depth hd) */
function longAttrs(geo, y0, y1, zc, hd) {
  const P = geo.attributes.position, at = new Float32Array(P.count), sd = new Float32Array(P.count);
  for (let i = 0; i < P.count; i++) { const y = P.getY(i); at[i] = (y0 - y) / (y0 - y1); sd[i] = clamp((P.getZ(i) - zc(y)) / hd, -1, 1); }
  geo.setAttribute('aT', new THREE.BufferAttribute(at, 1)); geo.setAttribute('aSide', new THREE.BufferAttribute(sd, 1));
  return geo;
}
/* piecewise-linear lookup in shaft slices [[x, y, z, r], …] (sorted by y) */
function sliceAt(S, y) {
  if (y <= S[0][1]) return S[0]; if (y >= S[S.length - 1][1]) return S[S.length - 1];
  for (let i = 0; i < S.length - 1; i++) if (y <= S[i + 1][1]) { const t = (y - S[i][1]) / (S[i + 1][1] - S[i][1]); return S[i].map((v, k) => lerp(v, S[i + 1][k], t)); }
}


/* =====================================================================
   Spine: 24 movable vertebrae (L5 → C1) in a chain of groups, each
   pivoting on the disc below it, so the column can bend (scoliosis,
   kyphosis) with everything attached to it
   ===================================================================== */
const LEVELS = [];
{
  const names = ['L5', 'L4', 'L3', 'L2', 'L1', ...Array.from({ length: 12 }, (_, i) => 'T' + (12 - i)), ...Array.from({ length: 7 }, (_, i) => 'C' + (7 - i))];
  names.forEach((n, i) => {
    const c = LP(LMK.body[n]);
    const pivot = LMK.disc[n] ? LP(LMK.disc[n]) : n === 'T12' ? mid(LMK.body.T12, LMK.body.L1) : mid(LMK.body.C1, LMK.body.C2);
    LEVELS.push({ n, type: n[0], k: +n.slice(1), c, pivot });
  });
}
const LV = Object.fromEntries(LEVELS.map(L => [L.n, L]));
LEVELS.forEach((L, i) => {
  const g = new THREE.Group(), parent = i ? LEVELS[i - 1].g : sk;
  g.position.copy(L.pivot).sub(i ? LEVELS[i - 1].pivot : V3(0, 0, 0));
  parent.add(g); L.g = g;
});
sk.updateMatrixWorld(true);
const vertMat = { C: bmat('cervical'), T: bmat('thoracic'), L: bmat('lumbar') };
const VMESH = [];
for (const L of LEVELS) {
  const geo = plain(BONE['v' + L.n]); geo.translate(-L.c.x, -L.c.y, -L.c.z);   // origin at the body, so a vertebra can be crushed in place
  const m = new THREE.Mesh(geo, vertMat[L.type]); m.position.copy(L.c);
  sk.add(m); sk.updateMatrixWorld(true); L.g.attach(m); addPart({ C: 'cervical', T: 'thoracic', L: 'lumbar' }[L.type], m, 'trunk');
  L.mesh = m; VMESH.push(m);
  // the disc below this level (T12/L1 is missing from the data: a copy of the disc above, moved down)
  let dg = BONE['d' + L.n];
  if (!dg && L.n === 'T12') { dg = BONE.dT11.clone(); const c0 = LP(LMK.disc.T11); dg.translate(-c0.x, -c0.y, -c0.z); dg.scale(1.08, 1.1, 1.06); dg.translate(L.pivot.x, L.pivot.y, L.pivot.z); }
  if (!dg) continue;
  const disc = new THREE.Mesh(plain(dg), discMat); sk.add(disc); sk.updateMatrixWorld(true); L.g.attach(disc); addPart('vertebralColumn', disc, 'cartilage');
}


/* =====================================================================
   Skull, teeth and mandible (one group riding on the atlas)
   ===================================================================== */
const SKG = new THREE.Group(); sk.add(SKG);
const SKO = boxC(LMK.skull);                                    // centre of the braincase
const SKULL_KEYS = ['frontal', 'parietal', 'temporal', 'occipital', 'sphenoid', 'ethmoid', 'lacrimal', 'nasal', 'zygomatic', 'maxilla'];
const CRANIAL = ['frontal', 'parietal', 'temporal', 'occipital', 'sphenoid', 'ethmoid'];
const SKULL_MESH = {};
const OPEN_Y = SKO.y + 0.004;                                   // Opened lifts off the skull cap above this height
const teethMat = { U: bmat('maxilla', { color: '#e6dcc2', rough: 0.45 }, 'teeth'), L: bmat('mandible', { color: '#e6dcc2', rough: 0.45 }, 'teeth') };
for (const k of SKULL_KEYS) {
  const geo = BONE[k], P = geo.attributes.position, sd = new Float32Array(P.count);
  for (let i = 0; i < P.count; i++) sd[i] = CRANIAL.includes(k) ? clamp((P.getY(i) - OPEN_Y) / 0.05, -1, 1) : -1;
  geo.setAttribute('aSide', new THREE.BufferAttribute(sd, 1)); tagAll(geo, 'aT', 0.5);
  SKULL_MESH[k] = addBone(k, geo, 'skull', bmat(k), SKG);
}
SKULL_MESH.mandible = addBone('mandible', plain(BONE.mandible), 'skull', bmat('mandible'), SKG);
addBone('maxilla', plain(BONE.teethU), 'skull', teethMat.U, SKG);
addBone('mandible', plain(BONE.teethL), 'skull', teethMat.L, SKG);
partMeshes.cranium = CRANIAL.map(k => SKULL_MESH[k]).filter(Boolean);
sk.updateMatrixWorld(true);
LV.C1.g.attach(SKG);


/* =====================================================================
   Sacrum, coccyx, hip bones and pubic symphysis
   ===================================================================== */
const sacrumMesh = addBone('sacrum', plain(BONE.sacrum), 'trunk', bmat('sacrum'));
/* the data has no coccyx: four small fused segments curving on from the tip of the sacrum */
const COC = [0, 1, 2, 3].map(k => { const t = LP(LMK.sacTip), d = V3(0, -0.8, 0.6).normalize(); return t.addScaledVector(d, 0.004 + k * 0.0075).toArray().concat(0.0095 - 0.0014 * k); });
const cocG = meshSDF((x, y, z) => { let d = 1; for (const c of COC) d = smin(d, dEll(x, y, z, c[0], c[1], c[2], c[3], 0.0045, 0.0048), 0.004); return d; },
  [COC[0][0] - 0.015, COC[3][1] - 0.012, Math.min(COC[0][2], COC[3][2]) - 0.012], [COC[0][0] + 0.015, COC[0][1] + 0.01, Math.max(COC[0][2], COC[3][2]) + 0.012], 0.0008);
tagAll(cocG, 'aAO', 0.8);
const coccyxMesh = addBone('coccyx', plain(cocG), 'trunk', bmat('coccyx'));
for (const S of ['L', 'R']) addBone('hipBone', plain(BONE['hip' + S]), 'legs', bmat('hipBone'));
{ // pubic symphysis: a pad of fibrocartilage between the two pubic bones (not in the data)
  const pL = support(BONE.hipL, V3(-1, 0, 0.3)), pR = support(BONE.hipR, V3(1, 0, 0.3)), c = pL.clone().lerp(pR, 0.5);
  const g = new THREE.SphereGeometry(1, 20, 14); g.deleteAttribute('uv'); g.scale(Math.max(0.002, (pL.x - pR.x) / 2 + 0.0015), 0.016, 0.007); g.translate(c.x, c.y - 0.004, c.z - 0.004);
  addBone('cartilage', plain(tagAll(g, 'aAO', 0.9)), 'cartilage', cartMat);
}


/* =====================================================================
   Legs: femur (right one in two pieces for the hip fracture), patella,
   tibia, fibula, foot; knee cartilage, menisci; marrow and spongy bone
   ===================================================================== */
const HJ = { L: LP(LMK.femHeadL.c), R: LP(LMK.femHeadR.c) };
const KNEE = {}; for (const S of ['L', 'R']) KNEE[S] = mid(LMK['femCond' + S][0], LMK['femCond' + S][1]).lerp(mid(LMK['tibPlat' + S][0], LMK['tibPlat' + S][1]), 0.5);
const LEG = { L: {}, R: {} };
const legR = new THREE.Group(); legR.position.copy(HJ.R); sk.add(legR);
const kneeL = new THREE.Group(); kneeL.position.copy(KNEE.L); sk.add(kneeL);
const marM = bmat('marrow', { color: '#e2b24e', cut: '#eec865', ao: 0 }), spM = bmat('spongyBone', { color: '#d99a8c', cut: '#e6c9b6', ao: 0 });
spM.userData.U.uSponge.value = 1;
/* inside a long bone: the surface moved inward — a thin cortex at the ends (spongy bone),
   a thick one along the shaft (around the marrow cavity) */
function innerParts(geo, S, endT = 0.0024, wall = 0.42) {
  const P = geo.attributes.position, N = geo.attributes.normal, pos = new Float32Array(P.count * 3);
  const y0 = S[0][1], y1 = S[S.length - 1][1], m = (y1 - y0) * 0.12;
  for (let i = 0; i < P.count; i++) {
    const y = P.getY(i), sl = sliceAt(S, y), w = smooth(y0 - m, y0 + m, y) * (1 - smooth(y1 - m, y1 + m, y));
    const t = lerp(endT, wall * sl[3], w);
    pos[3 * i] = P.getX(i) - N.getX(i) * t; pos[3 * i + 1] = y - N.getY(i) * t; pos[3 * i + 2] = P.getZ(i) - N.getZ(i) * t;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(geo.index.clone()); g.computeVertexNormals();
  tagAll(g, 'aAO', 1);
  return splitGeo(g, (x, y) => y > y0 + m * 0.3 && y < y1 - m * 0.3 ? 'mar' : 'sp');
}
const zcOf = S => y => sliceAt(S, y)[2];
/* cartilage cap grown out of a bone's surface: thickness T·w(v, n) */
function capGeo(geo, wFn) {
  const P = geo.attributes.position, N = geo.attributes.normal, idx = geo.index.array, v = V3(), n = V3(), w = new Float32Array(P.count), keep = [];
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); n.fromBufferAttribute(N, i); w[i] = wFn(v, n); }
  for (let t = 0; t < idx.length; t += 3) if (w[idx[t]] > 0 || w[idx[t + 1]] > 0 || w[idx[t + 2]] > 0) keep.push(idx[t], idx[t + 1], idx[t + 2]);
  const map = new Map(), ni = keep.map(i => { let m = map.get(i); if (m === undefined) { m = map.size; map.set(i, m); } return m; });
  const base = new Float32Array(map.size * 3), nor = new Float32Array(map.size * 3), ww = new Float32Array(map.size);
  for (const [i, m] of map) { base[3 * m] = P.getX(i); base[3 * m + 1] = P.getY(i); base[3 * m + 2] = P.getZ(i); nor[3 * m] = N.getX(i); nor[3 * m + 1] = N.getY(i); nor[3 * m + 2] = N.getZ(i); ww[m] = w[i]; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(base.slice(), 3)); g.setIndex(ni);
  g.userData = { base, nor, w: ww };
  return g;
}
function setCapThickness(g, T) {
  const { base, nor, w } = g.userData, P = g.attributes.position.array;
  for (let i = 0; i < w.length; i++) { const t = 0.0003 + T * w[i]; P[3 * i] = base[3 * i] + nor[3 * i] * t; P[3 * i + 1] = base[3 * i + 1] + nor[3 * i + 1] * t; P[3 * i + 2] = base[3 * i + 2] + nor[3 * i + 2] * t; }
  g.attributes.position.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere();
}
const FEMCART_T = 0.0026, TIBCART_T = 0.0022;
for (const side of ['L', 'R']) {
  const s = side === 'L' ? 1 : -1, Q = LEG[side];
  const fm = bmat('femur', {}, side), tm = bmat('tibia', {}, side);
  const FB = LMK['femBox' + side], TB = LMK['tibBox' + side], FS = LMK['femShaft' + side], TS = LMK['tibShaft' + side];
  const fAttrs = g => longAttrs(g, FB[1][1], FB[0][1], zcOf(FS), 0.03), tAttrs = g => longAttrs(g, TB[1][1], TB[0][1], zcOf(TS), 0.03);
  const fg = fAttrs(BONE['fem' + side]), tg = tAttrs(BONE['tib' + side]);
  const fIn = innerParts(fg, FS), tIn = innerParts(tg, TS);
  for (const g of [fIn.mar, fIn.sp]) fAttrs(g); for (const g of [tIn.mar, tIn.sp]) tAttrs(g);
  if (side === 'R') {
    // the right femur is in two pieces (head + rest) so the hip-fracture condition can displace the shaft
    const NK = LMK.femNeckR, P0 = LP(NK.p), nd = LP(NK.n);
    const cutF = (x, y, z) => (x - P0.x) * nd.x + (y - P0.y) * nd.y + (z - P0.z) * nd.z < 0 ? 'head' : 'rest';
    const pc = splitGeo(fg, cutF), ps = splitGeo(fIn.sp, cutF);
    for (const k in pc) Q['fem_' + k] = addBone('femur', pc[k], 'legs', fm);
    for (const k in ps) Q['femSp_' + k] = addBone('spongyBone', ps[k], 'legs', spM);
    Q.crackP = P0; Q.crackN = nd; Q.crackR = NK.r;
  } else { Q.fem_rest = addBone('femur', fg, 'legs', fm); Q.femSp_rest = addBone('spongyBone', fIn.sp, 'legs', spM); }
  Q.femMar = addBone('marrow', fIn.mar, 'legs', marM);
  Q.tibia = addBone('tibia', tg, 'legs', tm);
  Q.tibMar = addBone('marrow', tIn.mar, 'legs', marM);
  Q.tibSp = addBone('spongyBone', tIn.sp, 'legs', spM);
  Q.patella = addBone('patella', plain(BONE['pat' + side]), 'legs', bmat('patella'));
  Q.fibula = addBone('fibula', plain(BONE['fib' + side]), 'legs', bmat('fibula'));
  Q.tarsals = addBone('tarsals', plain(BONE['tars' + side]), 'legs', bmat('tarsals'));
  Q.metatarsals = addBone('metatarsals', plain(BONE['mt' + side]), 'legs', bmat('metatarsals'));
  Q.toes = addBone('footPhalanges', plain(BONE['toe' + side]), 'legs', bmat('footPhalanges'));
  // articular cartilage: the condyles and patellar groove of the femur, the top of the tibia
  const fLow = FB[0][1], fcx = KNEE[side].x, tTop = TB[1][1];
  const fzc = (LMK['femCond' + side][0][2] + LMK['femCond' + side][1][2]) / 2;
  const fc = capGeo(BONE['fem' + side], (v, n) => {
    const low = 1 - smooth(fLow + 0.026, fLow + 0.038, v.y), side_ = 1 - smooth(0.4, 0.62, Math.abs(n.x));
    const front = 1 - smooth(0.02, 0.03, Math.abs(v.x - fcx)) * smooth(fzc + 0.004, fzc + 0.014, v.z);   // in front only the groove for the patella
    const w = low * side_ * front; return w > 0.02 ? w : 0;
  });
  const tc = capGeo(BONE['tib' + side], (v, n) => { const w = smooth(0.5, 0.8, n.y) * smooth(tTop - 0.016, tTop - 0.009, v.y); return w > 0.02 ? w : 0; });
  setCapThickness(fc, FEMCART_T); setCapThickness(tc, TIBCART_T);
  const cm = side === 'L' ? cartMatL : cartMat;
  Q.femCart = addBone('cartilage', plain(tagAll(fc, 'aAO', 1)), 'cartilage', cm);
  Q.tibCart = addBone('cartilage', plain(tagAll(tc, 'aAO', 1)), 'cartilage', cm);
  // menisci: C-shaped wedges on the rims of the two tibial condyles
  const men = LMK['tibPlat' + side].map((p, i) => {
    const R = 0.0165 - 0.0012 * i, g = new THREE.TorusGeometry(R, 0.0034, 8, 36, Math.PI * 1.7); g.deleteAttribute('uv');
    g.rotateX(Math.PI / 2); g.rotateY((i === 0) === (side === 'L') ? Math.PI * 1.15 : -Math.PI * 0.15); g.scale(1, 0.7, 1.12); g.translate(p[0], p[1] + 0.0025, p[2] - 0.002);
    return g;
  });
  const mg = new THREE.BufferGeometry(); {
    const pos = [], ix = []; let o = 0;
    for (const g of men) { pos.push(...g.attributes.position.array); ix.push(...g.index.array.map(i => i + o)); o += g.attributes.position.count; }
    mg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); mg.setIndex(ix); mg.computeVertexNormals();
  }
  Q.men = addBone('cartilage', plain(tagAll(mg, 'aAO', 1)), 'cartilage', cm);
}
sk.updateMatrixWorld(true);
for (const k of ['fem_rest', 'femSp_rest', 'patella', 'tibia', 'fibula', 'tarsals', 'metatarsals', 'toes', 'femMar', 'tibMar', 'tibSp', 'femCart', 'tibCart', 'men']) legR.attach(LEG.R[k]);
for (const k of ['tibia', 'fibula', 'tarsals', 'metatarsals', 'toes', 'tibMar', 'tibSp', 'tibCart', 'men']) kneeL.attach(LEG.L[k]);
/* fracture crack ring (right femoral neck) */
const crackMat = mat({ color: '#3a1a14', roughness: 0.9, transparent: true, opacity: 0 }, NO_CLIP);
const crack = new THREE.Mesh(new THREE.TorusGeometry(LEG.R.crackR * 1.02, 0.0011, 6, 48), crackMat);
crack.position.copy(LEG.R.crackP); crack.quaternion.setFromUnitVectors(V3(0, 0, 1), LEG.R.crackN); crack.visible = false; sk.add(crack); addLayer('legs', crack);


/* =====================================================================
   Ribs, sternum and costal cartilage (attached to the spine chain).
   Cartilages 1–7 bend between their rib and the sternum when the spine
   moves; 8–10 (not in the data) are tubes joining the cartilage above.
   ===================================================================== */
const sternum = addBone('sternum', plain(BONE.sternum), 'trunk', bmat('sternum'));
const ST_TOP = LMK.stTop[1];
const RIBS = [];
const ribMat = bmat('rib');
for (let i = 1; i <= 12; i++) for (const S of ['L', 'R']) {
  const m = addBone('rib', plain(BONE[`rib${S}${i}`]), 'trunk', ribMat);
  sk.updateMatrixWorld(true); LV['T' + i].g.attach(m);
  const [tip, nc] = LMK[`ribTip${S}${i}`];
  RIBS.push({ i, s: S === 'L' ? 1 : -1, S, mesh: m, end: LP(tip), tan: LP(tip).sub(LP(nc)).normalize() });
}
sk.updateMatrixWorld(true);
LV.T4.g.attach(sternum);
const _skInv = new THREE.Matrix4(), _M = new THREE.Matrix4(), _M2 = new THREE.Matrix4();
/* a mesh's current transform in sk space (all bones were built in sk space at identity) */
const relM = (mesh, out) => out.copy(_skInv).multiply(mesh.matrixWorld);
const CART = [];
for (const S of ['L', 'R']) for (let i = 1; i <= 7; i++) {
  const g = plain(BONE[`cc${S}${i}`]), [a, b] = LMK[`cc${S}${i}`].map(LP), ab = b.clone().sub(a), l2 = ab.lengthSq();
  const P = g.attributes.position, w = new Float32Array(P.count), v = V3();
  for (let q = 0; q < P.count; q++) { v.fromBufferAttribute(P, q); w[q] = smooth(0.15, 0.85, v.sub(a).dot(ab) / l2); }
  const m = addBone('cartilage', g, 'cartilage', cartMat);
  CART.push({ i, S, m, rib: RIBS.find(r => r.i === i && r.S === S).mesh, base: P.array.slice(), w });
}
const TUBES = RIBS.filter(r => r.i >= 8 && r.i <= 10).map(r => {
  const m = new THREE.Mesh(new THREE.BufferGeometry(), cartMat); sk.add(m); addPart('cartilage', m, 'cartilage');
  return { r, m };
});
/* the cartilage above each of ribs 8–10: its point nearest to the rib tip (index into the cartilage's vertices) */
for (const T of TUBES) {
  if (T.r.i === 8) {
    const C = CART.find(c => c.i === 7 && c.S === T.r.S), v = V3(); let best = 0, bd = Infinity;
    for (let q = 0; q < C.w.length; q++) { v.fromArray(C.base, 3 * q); const d = v.distanceTo(T.r.end); if (d < bd) { bd = d; best = q; } }
    T.above = C; T.q = best;
  }
}
function buildCartilage() {
  sk.updateMatrixWorld(true); _skInv.copy(sk.matrixWorld).invert();
  relM(sternum, _M2);
  const a = V3(), b = V3();
  for (const C of CART) {
    relM(C.rib, _M); const P = C.m.geometry.attributes.position.array, B = C.base;
    for (let q = 0; q < C.w.length; q++) {
      a.fromArray(B, 3 * q).applyMatrix4(_M); b.fromArray(B, 3 * q).applyMatrix4(_M2);
      a.lerp(b, C.w[q]); P[3 * q] = a.x; P[3 * q + 1] = a.y; P[3 * q + 2] = a.z;
    }
    C.m.geometry.attributes.position.needsUpdate = true; C.m.geometry.computeVertexNormals(); C.m.geometry.computeBoundingSphere();
  }
  const pathOf = {};
  for (const T of TUBES) {
    relM(T.r.mesh, _M);
    const E = T.r.end.clone().applyMatrix4(_M), dir = T.r.tan.clone().transformDirection(_M);
    let Tp, tIn;
    if (T.above) { Tp = V3().fromArray(T.above.m.geometry.attributes.position.array, 3 * T.q); tIn = Tp.clone().sub(E).normalize(); }
    else { const prev = pathOf[(T.r.i - 1) + T.r.S]; Tp = prev.getPointAt(0.55); tIn = prev.getTangentAt(0.55).normalize(); }
    dir.lerp(Tp.clone().sub(E).normalize(), 0.5).normalize();
    const L = E.distanceTo(Tp);
    const crv = new THREE.CubicBezierCurve3(E, E.clone().addScaledVector(dir, L * 0.36), Tp.clone().addScaledVector(tIn, -L * 0.4), Tp);
    pathOf[T.r.i + T.r.S] = crv;
    T.m.geometry.dispose();
    T.m.geometry = plain(tagAll(tubeG(crv, t => 0.0045 * (1 - 0.2 * t), 32, 10, 0.002), 'aAO', 0.85));
  }
}
buildCartilage();


/* =====================================================================
   Shoulder girdle, arms and hands (one group riding on T2)
   ===================================================================== */
const gird = new THREE.Group(); sk.add(gird);
const ARM = { L: {}, R: {} };
for (const side of ['L', 'R']) {
  const A = ARM[side], HB = LMK['humBox' + side], HS = LMK['humShaft' + side];
  const hAttrs = g => longAttrs(g, HB[1][1], HB[0][1], zcOf(HS), 0.022);
  const hg = hAttrs(BONE['hum' + side]), hIn = innerParts(hg, HS, 0.002, 0.4);
  hAttrs(hIn.mar); hAttrs(hIn.sp);
  A.scap = addBone('scapula', plain(BONE['scap' + side]), 'arms', bmat('scapula'), gird);
  A.clav = addBone('clavicle', plain(BONE['clav' + side]), 'arms', bmat('clavicle'), gird);
  A.hum = addBone('humerus', hg, 'arms', bmat('humerus'), gird);
  A.uln = addBone('ulna', plain(BONE['uln' + side]), 'arms', bmat('ulna'), gird);
  A.rad = addBone('radius', plain(BONE['rad' + side]), 'arms', bmat('radius'), gird);
  A.carp = addBone('carpals', plain(BONE['carp' + side]), 'arms', bmat('carpals'), gird);
  A.mc = addBone('metacarpals', plain(BONE['mc' + side]), 'arms', bmat('metacarpals'), gird);
  A.fing = addBone('handPhalanges', plain(BONE['fing' + side]), 'arms', bmat('handPhalanges'), gird);
  A.mar = addBone('marrow', hIn.mar, 'arms', marM, gird);
  A.sp = addBone('spongyBone', hIn.sp, 'arms', spM, gird);
}
sk.updateMatrixWorld(true);
LV.T2.g.attach(gird);
partMeshes.vertebralColumn = [...VMESH, ...(partMeshes.vertebralColumn || []), sacrumMesh, coccyxMesh];


/* =====================================================================
   Disease structures: osteophytes (left knee), bone tumour (left femur)
   ===================================================================== */
const spurMat = bmat('femur', {}, 'spur');
function smoothSphere(r, seed) { const g = new THREE.IcosahedronGeometry(1, 3); lumpy(g, 0.25, seed); g.deleteAttribute('uv'); plain(tagAll(g, 'aAO', 0.9)); g.userData.r = r; return g; }
const SPURS = (() => {
  const F = BONE.femL, T = BONE.tibL, P = BONE.patL, fLow = LMK.femBoxL[0][1], tTop = LMK.tibBoxL[1][1];
  const nearF = v => v.y < fLow + 0.022, nearT = v => v.y > tTop - 0.012;
  const pts = [
    [support(F, V3(1, -0.2, 0), nearF), V3(1, 0, 0)], [support(F, V3(-1, -0.2, 0), nearF), V3(-1, 0, 0)],
    [support(T, V3(1, 0.3, 0), nearT), V3(1, 0, 0)], [support(T, V3(-1, 0.3, 0), nearT), V3(-1, 0, 0)],
    [support(P, V3(0, 1, 0.3)), V3(0, 1, 0)], [support(P, V3(0, -1, 0.3)), V3(0, -1, 0)],
    [support(F, V3(0.6, -0.4, -1), nearF), V3(0, 0, -1)], [support(F, V3(-0.6, -0.4, -1), nearF), V3(0, 0, -1)],
  ];
  return pts.map(([p, d], i) => {
    const g = smoothSphere(0.004 + 0.002 * (i % 3), 20 + i), m = new THREE.Mesh(g, spurMat);
    m.position.copy(p).addScaledVector(d, 0.0015); m.visible = false; sk.add(m); addLayer('legs', m);
    if (i === 2 || i === 3) { sk.updateMatrixWorld(true); kneeL.attach(m); }
    return m;
  });
})();
const tumorMat = boneMat('#c98d8d', { cut: '#e7b6ad', rough: 0.7, ao: 0 });
tumorMat.userData.part = 'femur';
const TUM_SL = sliceAt(LMK.femShaftL, LMK.femBoxL[0][1] + 0.085), TUM_C = TUM_SL.slice(0, 3), TUM_R = TUM_SL[3];
const tumorGeo = meshSDF((x, y, z) => { let d = dEll(x, y, z, 0, 0, 0, TUM_R * 1.55, TUM_R * 2.3, TUM_R * 1.45); d += 0.0035 * Math.sin(x * 190 + 1) * Math.sin(y * 150) * Math.sin(z * 210 + 2); return d; },
  [-TUM_R * 1.8, -TUM_R * 2.6, -TUM_R * 1.8], [TUM_R * 1.8, TUM_R * 2.6, TUM_R * 1.8], 0.0014);
{ const P = tumorGeo.attributes.position, sd = new Float32Array(P.count); for (let i = 0; i < P.count; i++) sd[i] = clamp(P.getZ(i) / 0.03, -1, 1); tumorGeo.setAttribute('aSide', new THREE.BufferAttribute(sd, 1)); tagAll(tumorGeo, 'aT', 0.5); tagAll(tumorGeo, 'aAO', 1); }
const tumor = new THREE.Mesh(tumorGeo, tumorMat); tumor.position.set(...TUM_C); tumor.visible = false; sk.add(tumor); addLayer('legs', tumor);
const SPIKES = Array.from({ length: 16 }, (_, i) => {
  const a = i / 16 * TAU + 0.3 * Math.sin(i * 7.3), yy = TUM_C[1] - 0.02 + 0.04 * ((i * 0.618) % 1);
  const dir = V3(Math.cos(a), 0.15 * Math.sin(i * 3.1), Math.sin(a)).normalize();
  const g = new THREE.ConeGeometry(0.0012, 1, 6); g.deleteAttribute('uv'); g.translate(0, 0.5, 0); plain(tagAll(g, 'aAO', 1));
  const m = new THREE.Mesh(g, spurMat); m.position.set(TUM_C[0], yy, TUM_C[2]); m.quaternion.setFromUnitVectors(V3(0, 1, 0), dir); m.visible = false; sk.add(m); addLayer('legs', m);
  return m;
});


/* =====================================================================
   Shared attributes, views, labels
   ===================================================================== */
sk.traverse(o => { if (o.isMesh && o.geometry.attributes.position) { const g = o.geometry; if (!g.attributes.aT) tagAll(g, 'aT', 0.5); if (!g.attributes.aSide) tagAll(g, 'aSide', -1); if (!g.attributes.aAO) tagAll(g, 'aAO', 1); } });
contactShadow(1.9, 1.3, 0.004);

const add = (p, d) => LP(p.isVector3 ? p.toArray() : p).add(V3(...d));
const VW = (p, t) => ({ p: U2(p), t: U2(t) });
const SC = SKO.clone();
const HH = LP(LMK.humHeadL.c), HM = boxC(LMK.humBoxL), RM = boxC(LMK.radBoxL), HC = boxC(LMK.mcBoxL);
const PC = V3(0, (LMK.hipBoxL[0][1] + LMK.hipBoxL[1][1]) / 2, (LMK.hipBoxL[0][2] + LMK.hipBoxL[1][2]) / 2);
const FM = LP(sliceAt(LMK.femShaftL, (LMK.femBoxL[0][1] + LMK.femBoxL[1][1]) / 2).slice(0, 3)), TM = LP(sliceAt(LMK.tibShaftL, (LMK.tibBoxL[0][1] + LMK.tibBoxL[1][1]) / 2).slice(0, 3));
const FC = mid(boxC(LMK.tarsBoxL).toArray(), boxC(LMK.mtBoxL).toArray());
const ORB = V3(0.034, (LMK.lacrimalBox[0][1] + LMK.lacrimalBox[1][1]) / 2 + 0.004, LMK.lacrimalBox[1][2]);
const VIEWS = {
  hero: { p: [2.5, 2.3, 7.2], t: [0, 1.8, 0] },
  skull: VW(add(SC, [0.22, 0.03, 0.63]), add(SC, [0, -0.04, 0.03])),
  skullSide: VW(add(SC, [0.64, 0.01, 0.1]), add(SC, [0, -0.035, 0.01])),
  skullBack: VW(add(SC, [-0.2, 0.1, -0.6]), add(SC, [0, -0.02, -0.01])),
  skullTop: VW(add(SC, [0.13, 0.5, 0.27]), add(SC, [0, -0.02, 0.005])),
  orbit: VW(add(SC, [0.1, -0.02, 0.36]), ORB),
  neck: VW([0.32, LV.C4.c.y + 0.03, 0.2], [0, LV.C4.c.y, LV.C4.c.z - 0.01]),
  spineSide: { p: [2.55, 2.62, 0.4], t: [0, 2.46, -0.06] },
  spineBack: { p: [0.55, 2.62, -2.3], t: [0, 2.42, -0.1] },
  lowBack: VW([0.35, LV.L3.c.y + 0.05, -0.55], [0, LV.L4.c.y, LV.L4.c.z - 0.04]),
  chest: VW([0.36, ST_TOP + 0.03, 0.92], [0, ST_TOP - 0.1, 0.03]),
  shoulder: VW(add(HH, [0.3, 0.1, 0.5]), add(HH, [-0.04, 0, 0])),
  shoulderBack: VW(add(HH, [0.25, 0.05, -0.55]), add(HH, [-0.06, -0.03, -0.06])),
  arm: VW(add(HM, [0.55, 0.08, 0.55]), HM),
  forearm: VW(add(RM, [0.38, 0.05, 0.5]), RM),
  hand: VW(add(HC, [0.27, 0.07, 0.43]), add(HC, [0, -0.02, 0])),
  pelvis: VW(add(PC, [0.32, 0.1, 0.75]), PC),
  pelvisBack: VW(add(PC, [0.25, 0.08, -0.6]), add(PC, [0, 0, -0.04])),
  hipR: VW(add(HJ.R, [-0.33, 0.07, 0.48]), add(HJ.R, [-0.01, -0.01, 0.02])),
  thigh: VW(add(FM, [0.5, 0.1, 0.8]), FM),
  knee: VW(add(KNEE.L, [0.3, 0.09, 0.46]), add(KNEE.L, [0, 0.01, 0.01])),
  kneeFront: VW(add(KNEE.L, [0.25, 0.17, 0.52]), add(KNEE.L, [0.003, 0.06, 0.01])),
  shin: VW(add(TM, [0.45, 0.08, 0.7]), TM),
  foot: VW(add(FC, [0.28, 0.18, 0.32]), add(FC, [0, -0.01, 0])),
  femurOpen: VW(add(FM, [0.04, 0.04, 0.6]), FM),
};
/* label anchors: points on the bones' surfaces */
const midY = (b, tol = 0.012) => v => Math.abs(v.y - (b[0][1] + b[1][1]) / 2) < tol;
const lab = (id, d, keep) => U2(support(BONE[id], V3(...d), keep));
const vAt = (n, d) => U2(LP(LMK.body[n]).add(V3(...d)));
const LABEL_DEFS = [
  { k: 'cranium', p: lab('parietal', [0, 1, -0.1]), layer: 'skull' },
  { k: 'frontal', p: lab('frontal', [0.3, 0.55, 1]), layer: 'skull', minor: true },
  { k: 'parietal', p: lab('parietal', [0.85, 0.55, -0.1]), layer: 'skull', minor: true },
  { k: 'temporal', p: lab('temporal', [1, -0.1, -0.15], v => v.x > 0 && v.z < SC.z + 0.0), layer: 'skull', minor: true },
  { k: 'occipital', p: lab('occipital', [-0.35, 0.15, -1]), layer: 'skull', minor: true, left: true },
  { k: 'sphenoid', p: lab('sphenoid', [1, 0.25, 0.5]), pOpen: lab('sphenoid', [0, 1, -0.2]), layer: 'skull', minor: true },
  { k: 'ethmoid', p: lab('ethmoid', [-0.7, -0.1, 1]), pOpen: lab('ethmoid', [0, 1, 0.1]), layer: 'skull', minor: true, left: true },
  { k: 'lacrimal', p: lab('lacrimal', [0.5, 0, 1], v => v.x > 0), layer: 'skull', minor: true },
  { k: 'nasal', p: lab('nasal', [0, 0, 1]), layer: 'skull', minor: true },
  { k: 'zygomatic', p: lab('zygomatic', [1, -0.2, 0.7], v => v.x > 0), layer: 'skull', minor: true },
  { k: 'maxilla', p: lab('maxilla', [-0.5, -0.35, 1]), layer: 'skull', minor: true, left: true },
  { k: 'mandible', p: lab('mandible', [-0.45, -1, 0.55]), layer: 'skull', left: true },
  { k: 'cervical', p: vAt('C4', [0.018, 0, -0.008]), layer: 'trunk', minor: true },
  { k: 'thoracic', p: vAt('T7', [-0.03, -0.005, -0.04]), layer: 'trunk', minor: true, left: true },
  { k: 'lumbar', p: vAt('L3', [0.035, 0, -0.03]), layer: 'trunk', minor: true },
  { k: 'vertebralColumn', p: vAt('T11', [0, 0, 0.012]), layer: 'trunk' },
  { k: 'sacrum', p: lab('sacrum', [0.35, 0.1, -1]), layer: 'trunk' },
  { k: 'coccyx', p: U2(COC[2].slice(0, 3)), layer: 'trunk', minor: true, left: true },
  { k: 'sternum', p: lab('sternum', [0, 0, 1], midY(LMK.sternum, 0.01)), layer: 'trunk' },
  { k: 'rib', p: lab('ribR7', [-1, 0, 0.35]), layer: 'trunk', left: true },
  { k: 'cartilage', p: lab('ccL6', [0.1, -0.2, 1]), layer: 'cartilage', minor: true },
  { k: 'clavicle', p: lab('clavL', [0, 0.4, 1], midY(LMK.clavBoxL, 0.02)), layer: 'arms' },
  { k: 'scapula', p: lab('scapR', [-0.3, 0, -1]), layer: 'arms', left: true },
  { k: 'humerus', p: lab('humL', [1, 0, 0.3], midY(LMK.humBoxL)), layer: 'arms' },
  { k: 'radius', p: lab('radL', [1, 0, 0.4], v => Math.abs(v.y - lerp(LMK.radBoxL[0][1], LMK.radBoxL[1][1], 0.3)) < 0.012), layer: 'arms' },
  { k: 'ulna', p: lab('ulnR', [-1, 0, -0.3], midY(LMK.ulnBoxR)), layer: 'arms', left: true },
  { k: 'carpals', p: lab('carpL', [0.2, 0, 1]), layer: 'arms', minor: true },
  { k: 'metacarpals', p: lab('mcL', [0, 0, 1], midY(LMK.mcBoxL)), layer: 'arms', minor: true },
  { k: 'handPhalanges', p: lab('fingR', [0, -1, 0]), layer: 'arms', minor: true, left: true },
  { k: 'hipBone', p: lab('hipL', [0.6, 1, 0.2]), layer: 'legs' },
  { k: 'femur', p: lab('femR', [-1, 0, 0.3], midY(LMK.femBoxR)), layer: 'legs', left: true },
  { k: 'patella', p: lab('patL', [0, 0, 1]), layer: 'legs' },
  { k: 'tibia', p: lab('tibL', [0, 0, 1], midY(LMK.tibBoxL)), layer: 'legs' },
  { k: 'fibula', p: lab('fibR', [-1, 0, 0], midY(LMK.fibBoxR)), layer: 'legs', left: true },
  { k: 'tarsals', p: lab('tarsL', [0.3, 1, 0]), layer: 'legs', minor: true },
  { k: 'metatarsals', p: lab('mtR', [0, 1, 0.3]), layer: 'legs', minor: true, left: true },
  { k: 'footPhalanges', p: lab('toeL', [0, 0, 1]), layer: 'legs', minor: true },
  { k: 'spongyBone', p: U2(KNEE.L.clone().add(V3(0, 0.03, 0))), layer: 'legs', open: true },
  { k: 'marrow', p: U2(FM), layer: 'legs', open: true },
];
for (const l of LABEL_DEFS) { l.pW = V3(...l.p); if (l.pOpen) l.pO = V3(...l.pOpen); }


/* =====================================================================
   Condition effects (3D)
   ===================================================================== */
const GREY = new THREE.Color('#bdb6a6');
let spineKey = '', cartOW = 0;
const dxScol = y => -0.045 * Math.exp(-sq((y - LV.T8.c.y) / 0.11)) + 0.03 * Math.exp(-sq((y - LV.L2.c.y) / 0.07));
const rotScol = y => 0.35 * Math.exp(-sq((y - LV.T8.c.y) / 0.11)) - 0.2 * Math.exp(-sq((y - LV.L2.c.y) / 0.07));
function updateSpine(S) {
  const key = S.op.toFixed(3) + '|' + S.sc.toFixed(3);
  if (key === spineKey) return; spineKey = key;
  const phi = y => Math.atan((dxScol(y + 0.001) - dxScol(y - 0.001)) / 0.002) * S.sc;
  let prevPhi = phi(LEVELS[0].pivot.y), prevRot = rotScol(LEVELS[0].pivot.y) * S.sc;
  LEVELS.forEach(L => {
    const f = phi(L.c.y), r = rotScol(L.c.y) * S.sc;
    let rx = 0;
    if (L.type === 'T' && L.k >= 6) rx += 0.065 * S.op;
    if (L.n === 'L1') rx += 0.04 * S.op;
    if (L.type === 'C' && L.k >= 2 && L.k <= 6) rx -= 0.075 * S.op;
    L.g.rotation.set(rx, r - prevRot, -(f - prevPhi));
    prevPhi = f; prevRot = r;
    const crush = ['T8', 'T11', 'T12', 'L1'].includes(L.n) ? 0.34 * S.op : 0;
    L.mesh.scale.set(1, 1 - crush, 1);
  });
  buildCartilage();
}
function updateEffects(time, S) {
  updateSpine(S);
  // osteoporosis: pitted, paler bone and thinner spongy bone everywhere
  for (const m of Object.values(BMAT)) {
    m.userData.U.uPore.value = S.op;
    if (m.userData.part === 'marrow' || m.userData.part === 'spongyBone') continue;
    const base = state.coded && m.userData.coded ? m.userData.coded : m.userData.natural;
    m.color.copy(base).lerp(GREY, 0.18 * S.op);
  }
  // hip fracture (right femoral neck)
  const k = smooth(0.4, 1, S.hf);
  crack.visible = S.hf > 0.03; crackMat.opacity = smooth(0.03, 0.25, S.hf);
  crack.scale.setScalar(1 + 0.15 * k);
  legR.rotation.set(0, -0.62 * k, -0.06 * k); legR.position.set(HJ.R.x + 0.004 * k, HJ.R.y + 0.024 * k, HJ.R.z - 0.004 * k);
  setU(BMAT.femurR, { uInfA: -0.02, uInfB: 0.2, uInfAmt: 0.85 * smooth(0, 0.35, S.hf) });
  // knee osteoarthritis (left)
  const oa = S.oa, ow = smooth(0, 1, oa);
  kneeL.position.y = KNEE.L.y + 0.0042 * smooth(0.2, 1, oa);
  if (ow !== cartOW) { cartOW = ow; setCapThickness(LEG.L.femCart.geometry, FEMCART_T * (1 - 0.45 * ow)); setCapThickness(LEG.L.tibCart.geometry, TIBCART_T * (1 - 0.85 * ow)); }
  cartMatL.color.set('#a9cde8').lerp(new THREE.Color('#c7a86a'), 0.8 * smooth(0.1, 0.8, oa));
  SPURS.forEach((m, i) => { const kk = smooth(0.45 + i * 0.03, 0.85 + i * 0.015, oa); m.visible = kk > 0.01; m.scale.setScalar(Math.max(0.001, m.geometry.userData.r * kk)); });
  // osteosarcoma (left distal femur)
  const os = S.os;
  tumor.visible = os > 0.02; tumor.scale.setScalar(Math.max(0.01, lerp(0.25, 1, smooth(0.02, 0.8, os))));
  SPIKES.forEach((m, i) => { const kk = smooth(0.45 + (i % 5) * 0.03, 0.78, os); m.visible = kk > 0.01; m.scale.set(1, Math.max(0.001, (0.042 + 0.014 * ((i * 0.37) % 1)) * kk), 1); });
  const inflL = Math.max(0.8 * smooth(0.25, 0.7, os), 0.55 * smooth(0.3, 0.9, oa));
  setU(BMAT.femurL, { uInfA: os > 0.01 ? 0.66 : 0.9, uInfB: os > 0.01 ? 0.88 : 1.06, uInfAmt: inflL });
  setU(BMAT.tibiaL, { uInfA: -0.06, uInfB: 0.12, uInfAmt: 0.55 * smooth(0.3, 0.9, oa) });
}


/* =====================================================================
   Condition panel: tests, bone-density scale, jobs of the skeleton
   ===================================================================== */
const sevVal = () => ({ op: sev.osteoporosis || 0, hf: sev.hipFracture || 0, oa: sev.osteoarthritis || 0, sc: sev.scoliosis || 0, os: sev.osteosarcoma || 0 });
const testsOf = (D, s) => {
  const t = lerp(D.tA[0], D.tA[1], s), pain = Math.round(lerp(D.pain[0], D.pain[1], smooth(0.05, 1, s)));
  const [lab, unit, a, b, dp] = D.third, third = lerp(a, b, D === DISEASES.hipFracture ? smooth(0.4, 1, s) : s);
  return { t, pain, lab, unit, third: third.toFixed(dp), thirdN: third };
};
const fmtT = t => (t < 0 ? '−' : '+') + Math.abs(t).toFixed(1);
let panelOn = false, panelAt = 0;
function diseaseExtras(D) {
  return `
      <div class="sec"><h3>Tests · Bone scan & X-ray</h3><div class="box">
        <div class="vitals"><div><b id="vT">–</b><span>Bone density (T-score)</span></div><div><b id="vP">–</b><span>Pain (0–10)</span></div><div><b id="vX">–</b><span>${D.third[0]}</span></div></div>
        <div class="tscale"><div class="tcap"><span>Bone-density scan (DEXA)</span><b id="tVal">–</b></div><div class="tbar"><i class="z1"></i><i class="z2"></i><i class="z3"></i><b id="tMark"></b></div><div class="tlab"><span>Osteoporosis ≤ −2.5</span><span>Low bone mass</span><span>Normal ≥ −1</span></div></div>
        <div class="callout">${ICONS.info}<span><b>What the doctor finds:</b> ${D.find}</span></div>
      </div></div>
      <div class="sec"><h3>Jobs of the skeleton</h3><div class="box">
        <div class="abil" id="abil">${JOBS.map(([, n]) => `<div class="abil-row"><span>${n}</span><div class="abil-bar"><i style="--c:${D.c};width:100%"></i></div><em>100%</em></div>`).join('')}</div>
        <div class="abil-legend"><span><i style="--lc:${D.c}"></i>${esc(D.short)}</span><span><i style="--lc:rgba(255,255,255,.2)"></i>Healthy = 100%</span></div>
      </div></div>`;
}
function updatePanel() {
  if (!panelOn) return;
  const D = DISEASES[state.disease], s = state.mode === 'disease' ? state.severity : 0, T = testsOf(D, s);
  const a = $('#vT'); if (!a) return;
  a.textContent = fmtT(T.t); a.className = T.t <= -2.5 ? 'bad' : T.t < -1 ? 'warn' : '';
  const p = $('#vP'); p.textContent = T.pain; p.className = T.pain >= 7 ? 'bad' : T.pain >= 4 ? 'warn' : '';
  const x = $('#vX'); x.innerHTML = `${T.third}<small>${T.unit}</small>`;
  const lim = { osteoporosis: [1.5, 3], hipFracture: [0.5, 1.5], osteoarthritis: [-3.5, -2], scoliosis: [10, 40], osteosarcoma: [150, 300] }[state.disease];
  const v = state.disease === 'osteoarthritis' ? -T.thirdN : T.thirdN; x.className = v >= lim[1] ? 'bad' : v >= lim[0] ? 'warn' : '';
  $('#tVal').textContent = fmtT(T.t); $('#tMark').style.left = clamp((T.t + 4) / 5, 0, 1) * 100 + '%';
  $$('#abil .abil-row').forEach((r, i) => { const pc = Math.round((1 - (D.loss[JOBS[i][0]] || 0) * s) * 100); $('i', r).style.width = pc + '%'; $('em', r).textContent = pc + '%'; });
}
function diseaseMount() { panelOn = true; updatePanel(); }
function diseaseSync() { updatePanel(); }
function diseaseLeave() { panelOn = false; }
function hudMetric(D) {
  const T = testsOf(D, state.mode === 'disease' ? state.severity : 0);
  if (D === DISEASES.osteoporosis || D === DISEASES.hipFracture) return `<span class="iop ${T.t <= -2.5 ? 'high' : T.t < -1 ? 'warn' : ''}">T-score ${fmtT(T.t)}</span>`;
  return `<span class="iop">${D.third[0].split(' ')[0]} ${T.third}${D.third[1] === '°' ? '°' : ' ' + D.third[1]}</span>`;
}


/* =====================================================================
   Layers per part and condition, colour coding, tour
   ===================================================================== */
const PART_LAYER = { cranium: 'skull', frontal: 'skull', parietal: 'skull', temporal: 'skull', occipital: 'skull', sphenoid: 'skull', ethmoid: 'skull', lacrimal: 'skull', nasal: 'skull', zygomatic: 'skull', maxilla: 'skull', mandible: 'skull',
  vertebralColumn: 'trunk', cervical: 'trunk', thoracic: 'trunk', lumbar: 'trunk', sacrum: 'trunk', coccyx: 'trunk', sternum: 'trunk', rib: 'trunk', cartilage: 'cartilage',
  clavicle: 'arms', scapula: 'arms', humerus: 'arms', radius: 'arms', ulna: 'arms', carpals: 'arms', metacarpals: 'arms', handPhalanges: 'arms',
  hipBone: 'legs', femur: 'legs', patella: 'legs', tibia: 'legs', fibula: 'legs', tarsals: 'legs', metatarsals: 'legs', footPhalanges: 'legs', spongyBone: 'legs', marrow: 'legs' };
for (const k in PART_LAYER) PARTS[k].layers = [PART_LAYER[k]];
for (const m of Object.values(BMAT)) {
  const P = PARTS[m.userData.part]; if (!P) continue;
  m.userData.coded = new THREE.Color(P.c).multiplyScalar(0.68);
}
function setColors(coded) {
  state.coded = coded;
  $$('#colorChips button').forEach(b => b.classList.toggle('on', (b.dataset.c === 'coded') === coded));
}
const TOUR = {
  skull: { v: 'skull', part: 'cranium', note: '<b>Skull</b> · 22 bones: 8 in the cranium around the brain and 14 in the face. Only the mandible moves.' },
  spine: { v: 'spineSide', part: 'vertebralColumn', note: '<b>Spine</b> · 33 vertebrae with discs between them. Seen from the side it has four curves that act like a spring.' },
  chest: { v: 'chest', part: 'rib', note: '<b>Chest</b> · 12 pairs of ribs, the sternum and the costal cartilage (blue) form a cage around the heart and lungs.' },
  arm: { v: 'arm', part: 'humerus', note: '<b>Arm</b> · The humerus, radius and ulna. The radius turns around the ulna to flip the palm.' },
  hand: { v: 'hand', part: 'carpals', note: '<b>Hand</b> · 27 bones: 8 carpals, 5 metacarpals and 14 phalanges.' },
  pelvis: { v: 'pelvis', part: 'hipBone', note: '<b>Pelvis</b> · Two hip bones and the sacrum form a ring that carries the upper body onto the legs.' },
  leg: { v: 'thigh', part: 'femur', note: '<b>Leg</b> · The femur is the longest and strongest bone. The patella rides in front of the knee.' },
  foot: { v: 'foot', part: 'tarsals', note: '<b>Foot</b> · 26 bones: 7 tarsals, 5 metatarsals and 14 phalanges, arranged in arches.' },
};
const TOUR_DEFAULT = 'The adult skeleton has 206 bones. Tap a stop to fly there, or choose <b>Colour-coded</b> to tell neighbouring bones apart.';
function setTour(k) {
  state.tour = k;
  $$('#tourChips button').forEach(b => b.classList.toggle('on', b.dataset.t === k));
  $('#tourNote').innerHTML = k ? TOUR[k].note : TOUR_DEFAULT;
  if (!k) return;
  const T = TOUR[k];
  (PARTS[T.part].layers || []).forEach(l => setLayer(l, true));
  setCut('none'); flyTo(T.v);
  flash.key = T.part; flash.color.set('#ffd60a'); flash.until = performance.now() + 1800;
}


/* =====================================================================
   Kit hooks
   ===================================================================== */
function labelHidden(l) {
  if (l.open && OPEN.value < 0.5) return true;
  if (l.pO) l.pos.copy(OPEN.value > 0.5 ? l.pO : l.pW);
  return false;
}
function onLayer() {}
/* the selected bone is tinted a solid, saturated colour (the kit's glow alone washes out on pale bone) */
const SEL_DEEP = new THREE.Color();
function organHighlight(key, col, amt) {
  const on = new Set(key ? matsOf(key) : []);
  for (const id in BMAT) {
    const U = BMAT[id].userData.U, a = on.has(BMAT[id]) ? 0.82 + 0.12 * (amt - 0.22) / 0.28 : 0;
    U.uSelA.value = a;
    if (a) U.uSelC.value.copy(SEL_DEEP.copy(col).multiplyScalar(0.48));
  }
}
/* clicks pass through the part of a bone that the Opened view has sliced away */
function hitHidden(h) {
  if (OPEN.value < 0.02 || !h.face) return false;
  const A = h.object.geometry && h.object.geometry.attributes.aSide; if (!A) return false;
  if (!(h.object.material.userData && h.object.material.userData.U)) return false;
  return (A.getX(h.face.a) + A.getX(h.face.b) + A.getX(h.face.c)) / 3 > 1.03 - 1.03 * OPEN.value;
}
function organInit() {
  $$('#tourChips button').forEach(b => b.addEventListener('click', () => setTour(state.tour === b.dataset.t ? null : b.dataset.t)));
  $$('#colorChips button').forEach(b => b.addEventListener('click', () => setColors(b.dataset.c === 'coded')));
  setColors(false);
}
function organFrame(dt, time) {
  TIME.value = time;
  const tgt = state.cut === 'open' ? 1 : 0;
  OPEN.value += (tgt - OPEN.value) * (1 - Math.exp(-dt * 4)); if (Math.abs(OPEN.value - tgt) < 0.002) OPEN.value = tgt;
  updateEffects(time, sevVal());
  if (panelOn && time - panelAt > 0.15) { panelAt = time; updatePanel(); }
}
