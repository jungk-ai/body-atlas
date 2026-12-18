import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';


/* =====================================================================
   Ear Atlas — organ module for the Atlas kit (see atlas-kit/README.md)
   ===================================================================== */
const CONFIG = {
  id: 'ear', heroView: 'hero', introCut: 'section', resetCut: 'section', quizCut: 'section',
  defaultDisease: 'wax', glass: ['bone', 'cavity'],
  quizPool: ['pinna', 'canal', 'drum', 'malleus', 'incus', 'stapes', 'tube', 'cochlea', 'vestibule', 'canals', 'nerve'],
  quizLayers: ['outer', 'inner', 'nerve', 'cavity'],
  conditionGroups: [
    ['Outer & middle ear · Conductive loss', ['wax', 'externa', 'media', 'perforation', 'otosclerosis']],
    ['Inner ear · Sensorineural loss', ['presbycusis', 'nihl', 'meniere']],
  ],
  state: { aid: false, freq: 1000 },
};
const CUTS = { none: { x: 3, z: 3 }, section: { x: 3, z: 0.02 }, inner: { x: -0.27, z: 0.02 } };


/* ---------- Content ---------- */
const PARTS = {
  pinna: { name: 'Auricle (Pinna)', group: 'Outer ear', c: '#ffb38a', tag: 'The visible outer ear',
    about: `A curved plate of elastic cartilage covered by skin, with a soft fleshy lobule at the bottom. Its folds — the helix, antihelix, tragus and concha — are as individual as fingerprints.`,
    fn: `Collects sound and funnels it into the ear canal. Its ridges subtly change incoming sound depending on where it comes from, helping the brain tell whether a sound is above, below, in front or behind.`,
    clin: `A blow to the ear can cause bleeding under the skin (auricular hematoma), which must be drained to prevent “cauliflower ear”. The sun-exposed helix is a common site for skin cancer.`,
    facts: [['Elastic', 'Cartilage type'], ['≈ 6 cm', 'Typical height'], ['Lobule', 'Only part without cartilage'], ['Direction', 'Helps locate sound']],
    view: 'pinna', cut: null },
  canal: { name: 'Ear Canal', group: 'Outer ear', c: '#ff9f7a', tag: 'External auditory canal', related: 'wax',
    about: `A gently S-shaped tube about 2.5 cm long that runs from the bowl of the outer ear (concha) to the eardrum. The outer third is cartilage lined with hairs and wax glands; the inner two-thirds runs through bone.`,
    fn: `Carries sound to the eardrum and resonates like an organ pipe, boosting pitches around 2–4 kHz — the range that matters most for understanding speech. Earwax cleans, lubricates and protects it.`,
    clin: `Wax can build up and block the canal. Swimmer’s ear (otitis externa) is an infection of its skin. Objects such as cotton swabs push wax deeper and can injure the thin skin over bone.`,
    facts: [['≈ 2.5 cm', 'Length'], ['≈ 7 mm', 'Diameter'], ['2–4 kHz', 'Resonance boost'], ['Self-cleaning', 'Skin migrates outward']],
    view: 'canal', cut: 'section' },
  drum: { name: 'Eardrum', group: 'Middle ear', c: '#c7d2e0', tag: 'Tympanic membrane', related: 'perforation',
    about: `A thin, cone-shaped, pearly-gray membrane about 9 mm across that seals the end of the ear canal. The handle of the malleus is embedded in it, and its tip (the umbo) pulls the center inward.`,
    fn: `Vibrates with sound and passes the motion to the ossicles. Because it is about 17 times larger than the stapes footplate, it concentrates sound energy onto the inner ear like a funnel.`,
    clin: `Seen through an otoscope, a healthy drum shows a bright triangular “cone of light”. Redness and bulging suggest a middle-ear infection; a dark hole is a perforation.`,
    facts: [['≈ 0.1 mm', 'Thickness'], ['≈ 9 mm', 'Diameter'], ['≈ 17 : 1', 'Area vs. footplate'], ['Cone of light', 'Otoscopy sign']],
    view: 'drum', cut: 'section' },
  malleus: { name: 'Malleus', group: 'Middle ear · Ossicles', c: '#f5d48a', tag: 'The hammer',
    about: `The largest of the three ossicles. Its handle (manubrium) is attached to the eardrum and its rounded head sits in the attic, the upper part of the middle ear.`,
    fn: `Picks up eardrum vibrations and passes them to the incus. Together the ossicles act as a lever that adds about 1.3× force — part of how the middle ear matches airborne sound to the fluid-filled inner ear.`,
    clin: `The tensor tympani muscle pulls on the malleus to dampen loud, low-pitched sounds. The umbo — the tip of the handle — is a key landmark during otoscopy.`,
    facts: [['≈ 8 mm', 'Length'], ['Hammer', 'Common name'], ['Umbo', 'Tip on the eardrum'], ['Tensor tympani', 'Attached muscle']],
    view: 'middle', cut: 'section' },
  incus: { name: 'Incus', group: 'Middle ear · Ossicles', c: '#f7c873', tag: 'The anvil',
    about: `The middle ossicle. Its body forms a joint with the malleus head, and its long process reaches down to meet the stapes.`,
    fn: `Relays vibration from the malleus to the stapes through two tiny synovial joints.`,
    clin: `The slender long process has a fragile blood supply and can be eroded by chronic infection or cholesteatoma, breaking the chain (ossicular discontinuity) and causing conductive hearing loss.`,
    facts: [['≈ 7 mm', 'Length'], ['Anvil', 'Common name'], ['2', 'Joints'], ['Lenticular', 'Process to stapes']],
    view: 'middle', cut: 'section' },
  stapes: { name: 'Stapes', group: 'Middle ear · Ossicles', c: '#ffe08a', tag: 'The stirrup — smallest bone in the body', related: 'otosclerosis',
    about: `The smallest bone in the human body. Two arches (crura) meet at an oval footplate that fits into the oval window of the inner ear, sealed by a ring of ligament.`,
    fn: `Works like a piston, pushing the oval window in and out to set the fluids of the cochlea in motion.`,
    clin: `In otosclerosis, abnormal bone growth locks the footplate in place. Surgery (stapedotomy) bypasses it with a tiny prosthesis and usually restores hearing.`,
    facts: [['≈ 3 mm', 'Length'], ['Stirrup', 'Common name'], ['Oval window', 'Footplate seat'], ['Stapedius', 'Smallest muscle']],
    view: 'stapes', cut: 'section' },
  cavity: { name: 'Middle Ear Cavity', group: 'Middle ear', c: '#ff8f9c', tag: 'The air-filled tympanic cavity', related: 'media',
    about: `A small air-filled space in the temporal bone lined with mucous membrane. Its upper part, the attic (epitympanum), houses the heads of the malleus and incus.`,
    fn: `Lets the eardrum and ossicles vibrate freely in air. It opens forward into the Eustachian tube and backward into the air cells of the mastoid.`,
    clin: `Fluid or pus here — otitis media — is one of the most common reasons children see a doctor. Long-standing disease can lead to cholesteatoma, a destructive skin cyst.`,
    facts: [['≈ 1–2 mL', 'Volume'], ['Air', 'Normally filled with'], ['Mastoid', 'Connects behind'], ['Attic', 'Upper part']],
    view: 'middle', cut: 'section' },
  tube: { name: 'Eustachian Tube', group: 'Middle ear', c: '#ff7a8a', tag: 'Pressure valve to the throat', related: 'media',
    about: `A 3.5–4 cm channel, part bone and part cartilage, that runs forward and down from the middle ear to the back of the nose (nasopharynx).`,
    fn: `Opens briefly when you swallow or yawn to balance air pressure on both sides of the eardrum and to drain mucus from the middle ear.`,
    clin: `In young children it is shorter, flatter and floppier, so it blocks easily — one reason ear infections are so common. The pressure pain of “airplane ear” comes from a tube that won’t open.`,
    facts: [['≈ 36 mm', 'Length (adult)'], ['Swallowing', 'Opens it'], ['Flatter', 'In children'], ['Nasopharynx', 'Leads to']],
    view: 'tube', cut: 'section' },
  cochlea: { name: 'Cochlea', group: 'Inner ear', c: '#64d2ff', tag: 'The snail-shaped hearing organ', related: 'presbycusis',
    about: `A fluid-filled spiral of about 2¾ turns carved into the densest bone of the skull. Three fluid channels run along its length, separated by the basilar membrane.`,
    fn: `Converts vibration into nerve signals. Each place along it responds best to one pitch — high frequencies at the base, low frequencies at the apex — shown by the rainbow band inside. Open <b>Layers</b> and drag <b>Sound pitch</b> to move the traveling wave.`,
    clin: `Damage to cochlear hair cells causes sensorineural hearing loss — the most common, usually permanent type. Cochlear implants bypass damaged hair cells and stimulate the nerve directly.`,
    facts: [['≈ 2¾', 'Turns'], ['≈ 35 mm', 'Length uncoiled'], ['20 Hz–20 kHz', 'Hearing range'], ['Base → apex', 'High → low pitch']],
    view: 'cochlea', cut: 'section' },
  corti: { name: 'Organ of Corti', group: 'Inner ear', c: '#bf5af2', tag: 'Hair cells on the basilar membrane', related: 'nihl',
    about: `The sensory strip resting on the basilar membrane — the glowing band inside the cochlea. It holds one row of inner hair cells and three rows of outer hair cells, each topped with a bundle of stereocilia.`,
    fn: `When the basilar membrane moves, stereocilia bend and open ion channels, turning motion into electrical signals. Outer hair cells amplify quiet sounds; inner hair cells send most of the signals to the brain.`,
    clin: `Human hair cells do not grow back. Loud noise, aging and some medicines (ototoxic drugs) destroy them — usually the high-pitch cells at the base first.`,
    facts: [['≈ 3,500', 'Inner hair cells'], ['≈ 12,000', 'Outer hair cells'], ['None', 'Regrowth in humans'], ['Stereocilia', 'Motion sensors']],
    view: 'cochlea', cut: 'section' },
  vestibule: { name: 'Vestibule', group: 'Inner ear', c: '#30d158', tag: 'Senses gravity and straight-line motion', related: 'meniere',
    about: `The central chamber of the inner ear, between the cochlea and the semicircular canals. It contains two fluid-filled sacs — the utricle and the saccule.`,
    fn: `The utricle and saccule carry tiny calcium crystals (otoconia) on a gel layer that shifts with gravity and acceleration, telling the brain which way is down.`,
    clin: `Crystals that break loose and drift into a canal cause benign paroxysmal positional vertigo (BPPV) — brief spinning with head movements, treated with repositioning maneuvers such as the Epley maneuver.`,
    facts: [['Utricle', 'Horizontal motion'], ['Saccule', 'Vertical motion'], ['Otoconia', 'Ear crystals'], ['Oval window', 'In its wall']],
    view: 'inner', cut: 'section' },
  canals: { name: 'Semicircular Canals', group: 'Inner ear', c: '#5ac8fa', tag: 'Sense head rotation', related: 'meniere',
    about: `Three fluid-filled loops — anterior (superior), posterior and lateral — set at right angles to one another. Each widens into an ampulla at one end.`,
    fn: `When the head turns, fluid lags behind and bends a gel flap (cupula) in the ampulla, signaling the direction and speed of rotation. Together they sense turning in any direction.`,
    clin: `They drive the vestibulo-ocular reflex that keeps vision steady while the head moves. Inflammation of the vestibular nerve (vestibular neuritis) causes sudden, severe vertigo.`,
    facts: [['3', 'Per ear'], ['90°', 'To each other'], ['Ampulla', 'Sensor bulge'], ['Rotation', 'What they sense']],
    view: 'canals', cut: 'section' },
  nerve: { name: 'Vestibulocochlear Nerve', group: 'Connections', c: '#f6d98a', tag: 'Cranial nerve VIII',
    about: `Formed by the cochlear nerve (hearing) and the vestibular nerve (balance), it travels through the internal auditory canal to the brainstem.`,
    fn: `Carries sound signals to the cochlear nuclei and balance signals to the vestibular nuclei. Watch impulses race toward the brain while sound plays.`,
    clin: `A slow-growing benign tumor on this nerve — vestibular schwannoma (acoustic neuroma) — typically causes one-sided hearing loss and tinnitus. Unexplained hearing loss in one ear should always be checked.`,
    facts: [['CN VIII', 'Cranial nerve'], ['≈ 30,000', 'Cochlear fibers'], ['2', 'Divisions'], ['Brainstem', 'Destination']],
    view: 'nerve', cut: 'section' },
  bone: { name: 'Temporal Bone', group: 'Connections', c: '#e9dcc6', tag: 'The skull bone that houses the ear',
    about: `A bone at the side and base of the skull. Its petrous part — among the hardest bone in the body — encases the middle and inner ear. It is shown here as a frosted block.`,
    fn: `Protects the delicate hearing and balance organs. The honeycomb of air cells in the mastoid, behind the ear, connects with the middle ear.`,
    clin: `Mastoiditis is an infection spreading from the middle ear into the mastoid. Temporal bone fractures can cause hearing loss, vertigo and facial weakness.`,
    facts: [['Petrous', 'Densest part'], ['Mastoid', 'Air cells'], ['CN VII', 'Facial nerve runs through'], ['Frosted', 'Shown semi-clear']],
    view: 'hero', cut: null },
};

/* Audiogram shapes: extra dB loss at 250, 500, 1k, 2k, 4k, 8k Hz at full severity */
const DISEASES = {
  wax: { name: 'Earwax Blockage', short: 'Earwax', c: '#e0a84e', part: 'canal', where: 'Ear canal', tag: 'Impacted wax plugs the canal', kind: 'Conductive',
    stages: ['Partial', 'Near-complete', 'Complete'], shape: [25, 30, 30, 35, 40, 40],
    overview: `Earwax is normal and protective — the canal usually cleans itself as its skin migrates outward. But wax can build up and harden, especially with cotton-swab use, hearing aids or earplugs, until it plugs the canal and stops sound reaching the eardrum.`,
    model: ['A plug of wax grows in the ear canal', 'Sound waves are blocked before they reach the eardrum', 'The eardrum and ossicles barely move — a conductive loss'],
    symptoms: ['Muffled hearing', 'Feeling of fullness', 'Itching', 'Tinnitus', 'Dizziness or cough (rarely)'],
    risks: ['Cotton swab use', 'Hearing aids or earplugs', 'Narrow or hairy canals', 'Older age'],
    treatment: `Softening drops (oil or over-the-counter preparations) often clear it. A clinician can irrigate the canal or remove wax with a curette or microsuction. Avoid cotton swabs and ear candles, which push wax deeper. Hearing returns once the canal is clear.`,
    facts: [['Very common', 'Especially in older adults'], ['Reversible', 'Once wax is removed']],
    lnote: 'Everything sounds quieter and muffled — like wearing an earplug.', view: 'canal', cut: 'section' },
  externa: { name: 'Swimmer’s Ear', short: 'Otitis externa', c: '#ff9f0a', part: 'canal', where: 'Ear canal skin', tag: 'Infection of the ear canal', kind: 'Conductive',
    stages: ['Mild', 'Moderate', 'Severe'], shape: [20, 20, 20, 25, 25, 30],
    overview: `Otitis externa is an infection — usually bacterial — of the skin lining the ear canal. Water trapped in the canal softens the skin and lets germs in. The canal becomes red, swollen and very tender, and can swell almost shut.`,
    model: ['The canal skin turns red and inflamed', 'The canal swells and narrows', 'Less sound reaches the eardrum'],
    symptoms: ['Pain, worse when the ear is tugged', 'Itching', 'Discharge', 'Muffled hearing', 'Swollen, red canal'],
    risks: ['Swimming', 'Humid climates', 'Scratching or cotton swabs', 'Eczema', 'Earbuds or hearing aids'],
    treatment: `Antibiotic (often with steroid) ear drops, pain relief and keeping the ear dry usually clear it within one to two weeks. If the canal is badly swollen a clinician may insert a wick so drops can get in. People with diabetes need prompt care, as a rare severe form can spread to bone.`,
    facts: [['Swimmers', 'Most at risk'], ['7–10 days', 'Typical drop course']],
    lnote: 'A mild, even muffling across all pitches.', view: 'canal', cut: 'section' },
  media: { name: 'Middle Ear Infection', short: 'Otitis media', c: '#ff453a', part: 'cavity', where: 'Middle ear', tag: 'Fluid and infection behind the eardrum', kind: 'Conductive',
    stages: ['Fluid (effusion)', 'Acute infection', 'Bulging drum'], shape: [35, 35, 30, 25, 25, 30],
    overview: `Often after a cold, the Eustachian tube swells shut, so the middle ear can no longer ventilate or drain. Fluid collects behind the eardrum and can become infected. Pressure builds, the drum reddens and bulges, and the ossicles can no longer move freely.`,
    model: ['The Eustachian tube swells and closes', 'Fluid fills the middle ear from below', 'The eardrum turns red and bulges outward'],
    symptoms: ['Ear pain', 'Fever', 'Muffled hearing', 'Tugging at the ear (infants)', 'Irritability & poor sleep', 'Discharge if the drum ruptures'],
    risks: ['Age 6 months – 2 years', 'Daycare', 'Second-hand smoke', 'Bottle-feeding lying down', 'Colds & allergies', 'Cleft palate'],
    treatment: `Many infections clear on their own within a few days, so pain relief and watchful waiting are common first steps. Antibiotics are used for severe or persistent cases and in young infants. Children with repeated infections or long-lasting fluid may have tiny ventilation tubes (grommets) placed in the eardrum.`,
    facts: [['≈ 5 in 6', 'Children have one by age 3'], ['#1', 'Reason for pediatric antibiotics']],
    lnote: 'Low and mid pitches fade, as if listening underwater.', view: 'middle', cut: 'section' },
  perforation: { name: 'Perforated Eardrum', short: 'Perforation', c: '#ff6482', part: 'drum', where: 'Eardrum', tag: 'A hole or tear in the eardrum', kind: 'Conductive',
    stages: ['Small', 'Medium', 'Large'], shape: [30, 25, 25, 20, 25, 30],
    overview: `A tear or hole in the eardrum, caused by an infection bursting through, a sudden pressure change (barotrauma), a loud blast, or an object poked into the ear. With less membrane to catch sound, the drum drives the ossicles less effectively — larger holes cause more hearing loss.`,
    model: ['A hole opens in the eardrum', 'The membrane catches less sound energy', 'The middle ear is exposed to water and germs'],
    symptoms: ['Sudden pain that may ease quickly', 'Drainage (clear, pus or bloody)', 'Hearing loss', 'Tinnitus', 'Vertigo (sometimes)'],
    risks: ['Middle ear infection', 'Cotton swabs or objects', 'Flying or diving', 'Explosions or a slap to the ear'],
    treatment: `Most perforations heal on their own within weeks to a few months. Keep the ear dry and avoid swimming until it heals. A hole that persists can be closed with a paper patch or a surgical graft (tympanoplasty).`,
    facts: [['Weeks', 'Typical healing time'], ['Keep dry', 'Key advice']],
    lnote: 'Sound is quieter overall; larger holes muffle more.', view: 'drum', cut: 'section' },
  otosclerosis: { name: 'Otosclerosis', c: '#ffd60a', part: 'stapes', where: 'Stapes', tag: 'Bone growth locks the stapes', kind: 'Conductive',
    stages: ['Early', 'Moderate', 'Advanced'], shape: [45, 40, 35, 25, 30, 30],
    overview: `Abnormal bone remodeling around the oval window gradually locks the stapes footplate in place. The stirrup can no longer piston in and out, so vibration reaching the eardrum is not passed on to the inner ear. It usually begins in early adulthood and often runs in families.`,
    model: ['New bone grows around the stapes footplate', 'The stapes stiffens — watch its motion fade', 'The eardrum still moves, but little reaches the cochlea'],
    symptoms: ['Slowly worsening hearing, often both ears', 'Low pitches lost first', 'Hearing better in noise', 'Tinnitus', 'Own voice sounds quiet'],
    risks: ['Family history', 'Ages 15–45', 'Female sex', 'Pregnancy may worsen it'],
    treatment: `Hearing aids work well. Surgery — stapedotomy or stapedectomy — replaces or bypasses the fixed stapes with a tiny prosthesis and restores hearing in most people.`,
    facts: [['≈ 90%', 'Surgical success'], ['15–45', 'Usual age of onset']],
    lnote: 'Deep sounds such as the drum fade first.', view: 'stapes', cut: 'section' },
  presbycusis: { name: 'Age-Related Hearing Loss', short: 'Presbycusis', c: '#64d2ff', part: 'corti', where: 'Cochlea', tag: 'Gradual loss of high-pitched hearing', kind: 'Sensorineural', aid: true,
    stages: ['Mild', 'Moderate', 'Severe'], shape: [10, 15, 25, 45, 60, 70],
    overview: `With age, hair cells at the base of the cochlea — which detect high pitches — wear out, along with the nerve fibers and blood supply that serve them. The loss is gradual and affects both ears, making speech sound mumbled because consonants like s, f, th and k are high-pitched.`,
    model: ['High-pitch hair cells at the cochlear base fade first', 'The damaged zone creeps toward the apex', 'Fewer nerve impulses travel to the brain'],
    symptoms: ['Speech sounds mumbled', 'Trouble hearing in noisy places', 'Missing high voices & birdsong', 'Turning up the TV', 'Tinnitus'],
    risks: ['Aging', 'Lifetime noise exposure', 'Family history', 'Diabetes & heart disease', 'Smoking', 'Ototoxic medicines'],
    treatment: `Hair-cell loss is permanent, but hearing aids help most people and cochlear implants help when loss is severe. Treating hearing loss supports communication and social life and may lower the risk of cognitive decline. Captions, assistive listening devices and facing the speaker help too.`,
    facts: [['≈ 1 in 3', 'Adults aged 65–74'], ['≈ 1 in 2', 'Adults over 75']],
    lnote: 'Birdsong and the hiss of “s” sounds vanish first; deep sounds stay.', view: 'cochlea', cut: 'section' },
  nihl: { name: 'Noise-Induced Hearing Loss', short: 'Noise damage', c: '#bf5af2', part: 'corti', where: 'Cochlea', tag: 'Loud sound destroys hair cells', kind: 'Sensorineural', aid: true,
    stages: ['Early notch', 'Moderate', 'Severe'], shape: [5, 5, 10, 30, 65, 35],
    overview: `Very loud sounds — or long exposure to moderately loud ones — over-stimulate and destroy hair cells and their nerve connections. Damage typically starts around 4,000 Hz, leaving a characteristic “notch” on the hearing test. It is permanent, but entirely preventable.`,
    model: ['Hair cells tuned near 4 kHz are destroyed first', 'The dead zone spreads to neighboring pitches', 'Ringing (tinnitus) often follows'],
    symptoms: ['Ringing or buzzing (tinnitus)', 'Muffled hearing after loud events', 'Trouble following speech in noise', 'Distorted sounds'],
    risks: ['Concerts & clubs', 'Earbuds at high volume', 'Firearms & fireworks', 'Power tools & machinery', 'Noisy workplaces'],
    treatment: `Prevention is key: turn it down, step away, and wear earplugs or earmuffs. Sounds above about 85 dB can cause damage with long exposure; above about 120 dB, almost instantly. Hearing aids help existing loss, and many include tinnitus-relief features.`,
    facts: [['85 dB', 'Risk threshold over 8 h'], ['100%', 'Preventable']],
    lnote: 'A ringing tone appears and the high-mid pitches drop out.', view: 'cochlea', cut: 'section' },
  meniere: { name: 'Ménière’s Disease', short: 'Ménière’s', c: '#30d158', part: 'vestibule', where: 'Inner ear fluid', tag: 'Fluid build-up causes vertigo attacks', kind: 'Sensorineural',
    stages: ['Early', 'Intermediate', 'Late'], shape: [55, 50, 40, 25, 20, 25],
    overview: `An inner-ear disorder in which excess endolymph fluid builds up in the membranous labyrinth (endolymphatic hydrops). Pressure swings trigger attacks of spinning vertigo lasting 20 minutes to several hours, with roaring tinnitus, ear fullness and fluctuating low-pitched hearing loss.`,
    model: ['The fluid-filled sacs swell (hydrops)', 'Low-pitch hair cells at the cochlear apex are hit first', 'Balance organs misfire, causing vertigo'],
    symptoms: ['Spinning vertigo attacks', 'Fluctuating hearing loss', 'Roaring tinnitus', 'Ear fullness or pressure', 'Nausea & vomiting'],
    risks: ['Ages 40–60', 'Family history', 'Migraine', 'Autoimmune conditions', 'Head injury'],
    treatment: `There is no cure, but symptoms can be controlled: a low-salt diet, limiting caffeine and alcohol, diuretics, and anti-vertigo medicines during attacks. Steroid or gentamicin injections through the eardrum, or surgery, are options for frequent attacks. Vestibular rehabilitation helps balance between attacks.`,
    facts: [['20 min–12 h', 'Attack length'], ['Usually one', 'Ear affected']],
    lnote: 'A low roar sets in and deep sounds fade.', view: 'inner', cut: 'section' },
};

const GROUPS = [
  ['Outer ear', ['pinna', 'canal']],
  ['Middle ear', ['drum', 'malleus', 'incus', 'stapes', 'cavity', 'tube']],
  ['Inner ear', ['cochlea', 'corti', 'vestibule', 'canals']],
  ['Connections', ['nerve', 'bone']],
];

const VIEWS = {
  hero: { p: [3.0, 1.45, 5.6], t: [0.1, -0.05, 0] },
  pinna: { p: [5.4, 0.55, 2.0], t: [1.3, 0.12, 0] },
  canal: { p: [0.8, 0.9, 3.3], t: [0.66, 0.02, 0] },
  drum: { p: [1.25, 0.45, 2.45], t: [0.22, 0.05, 0] },
  middle: { p: [0.75, 0.75, 3.1], t: [-0.02, 0.12, 0] },
  stapes: { p: [0.05, 0.45, 2.0], t: [-0.2, 0.05, 0] },
  tube: { p: [0.7, -0.85, 3.4], t: [-0.25, -0.65, 0] },
  inner: { p: [-0.05, 0.85, 3.0], t: [-0.55, 0.02, 0] },
  cochlea: { p: [0.25, -0.9, 2.3], t: [-0.6, -0.22, 0.2] },
  canals: { p: [-0.05, 1.8, 2.1], t: [-0.43, 0.15, -0.15] },
  nerve: { p: [-1.5, 1.2, 3.1], t: [-1.0, 0.0, -0.1] },
};

const LAYERS = [
  ['bone', 'Temporal bone', '#e9dcc6', true], ['outer', 'Outer ear', '#ffb38a', true], ['cavity', 'Middle ear lining', '#ff8f9c', true],
  ['inner', 'Inner ear', '#64d2ff', true], ['nerve', 'Nerve', '#f6d98a', true], ['sound', 'Sound waves', '#7ff6ff', true],
];

Object.assign(ICONS.d, {

    wax: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M2.5 8h12.5M2.5 16h12.5"/><path d="M19 6.5v11"/><ellipse cx="10" cy="12" rx="3.2" ry="3.4" fill="currentColor" opacity=".65"/></svg>',
    externa: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M2.5 9.5c4 1.4 8.5 1.4 12.5 0M2.5 14.5c4-1.4 8.5-1.4 12.5 0"/><path d="M19 6.5v11"/><path d="M8 2.5S5.8 5.1 5.8 6.4a2.2 2.2 0 0 0 4.4 0C10.2 5.1 8 2.5 8 2.5Z" fill="currentColor" opacity=".55"/></svg>',
    media: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M4.2 14.5h15.6"/><path d="M5.5 17.2c2.2.8 4.2.8 6.5 0s4.3-.8 6.5 0" opacity=".7"/></svg>',
    perforation: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M11.5 4.5v7"/><circle cx="14.6" cy="14.6" r="2.6" stroke-dasharray="1.6 1.3"/></svg>',
    otosclerosis: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 3.5v4"/><path d="M12 7.5c-3.8 1.8-5 5.6-5 10M12 7.5c3.8 1.8 5 5.6 5 10"/><rect x="4.5" y="17.5" width="15" height="3" rx="1.5" fill="currentColor" opacity=".6"/></svg>',
    presbycusis: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 19V7M8 19V8.5M12 19v-6M16 19v-3.5M20 19v-1.5"/></svg>',
    nihl: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 12h3l2-6 3.2 12 2.3-8 1.8 4H21.5"/></svg>',
    meniere: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 12a1.5 1.5 0 1 1 1.5 1.5A3 3 0 1 1 15 9a4.5 4.5 0 1 1-6 6A6 6 0 1 1 18 7"/></svg>',
});

/* Hearing math */
const AF = [250, 500, 1000, 2000, 4000, 8000];
const NORMAL = [5, 5, 5, 5, 10, 10];
const thresholds = (D, s, aided) => AF.map((f, i) => { const t = NORMAL[i] + s * D.shape[i]; return aided ? NORMAL[i] + (t - NORMAL[i]) * 0.4 : t; });
const ptaOf = t => (t[1] + t[2] + t[3]) / 3;
const DEGREES = [[25, 'Normal hearing'], [40, 'Mild loss'], [55, 'Moderate loss'], [70, 'Moderately severe'], [90, 'Severe loss'], [999, 'Profound loss']];
const degreeOf = p => DEGREES.find(d => p <= d[0])[1];
const placeOf = f => 1 - Math.log10(f / 165.4 + 0.88) / 2.1; // Greenwood: 0 = base, 1 = apex
const fmtHz = f => f < 1000 ? Math.round(f / 5) * 5 + ' Hz' : (f / 1000).toFixed(f < 2000 ? 1 : 0).replace('.0', '') + ' kHz';

/* =====================================================================
   Build the ear
   ===================================================================== */
const ear = model;

// ---------- Auricle (procedural): polar mesh around the canal opening ----------
const PO = V3(1.24, 0.02, 0.0);           // canal opening (local origin): u → +z (anterior), v → +y, w → +x (lateral)
const PR_C = 0.18, HOLE_W = -0.22, TILT = 15 * DEG;
const RTAB = [[0, 0.27], [25, 0.36], [55, 0.78], [85, 1.04], [112, 1.12], [138, 1.0], [162, 0.8], [188, 0.7], [215, 0.68], [242, 0.8], [268, 0.86], [292, 0.66], [318, 0.34], [340, 0.26]];
function rOut(thd) {
  thd = ((thd % 360) + 360) % 360; const n = RTAB.length; let k = n - 1;
  for (let i = 0; i < n; i++) { const a1 = i + 1 < n ? RTAB[i + 1][0] : 360; if (thd >= RTAB[i][0] && thd < a1) { k = i; break; } }
  const g = i => RTAB[(i + n) % n][1], a0 = RTAB[k][0], a1 = k + 1 < n ? RTAB[k + 1][0] : 360, t = (thd - a0) / (a1 - a0);
  const p0 = g(k - 1), p1 = g(k), p2 = g(k + 1), p3 = g(k + 2);
  return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
}
function segD(px, py, pts) {
  let m = 1e9;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1], dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1);
    m = Math.min(m, Math.hypot(px - ax - dx * t, py - ay - dy * t));
  }
  return m;
}
const AH = [[-0.1, -0.36], [-0.3, -0.2], [-0.42, 0.06], [-0.44, 0.34], [-0.36, 0.58]];
const AHS = [[-0.36, 0.58], [-0.26, 0.78], [-0.08, 0.9]];
const AHI = [[-0.36, 0.58], [-0.16, 0.6], [0.08, 0.56]];
const CRUS = [[0.32, 0.3], [0.14, 0.27], [-0.04, 0.19]];
const band = (x, a, b, f) => smooth(a - f, a + f, x) * (1 - smooth(b - f, b + f, x));
function pinnaField(u, v, rho) {
  const wt = 0.34 * smooth(0.1, -0.8, u);
  const e = Math.hypot((u + 0.1) / 0.32, (v - 0.08) / 0.46);
  const bowl = -0.2 * (1 - smooth(0.55, 1.0, e)) - 0.06 * (1 - smooth(PR_C, PR_C + 0.25, rho));
  const lob = smooth(-0.36, -0.62, v);
  let ridge = Math.max(0.13 * Math.exp(-((segD(u, v, AH) / 0.08) ** 2)), 0.1 * Math.exp(-((segD(u, v, AHS) / 0.06) ** 2)), 0.085 * Math.exp(-((segD(u, v, AHI) / 0.05) ** 2)));
  ridge += 0.07 * Math.exp(-((segD(u, v, CRUS) / 0.05) ** 2));
  ridge += 0.17 * Math.exp(-((u - 0.24) ** 2 + (v + 0.02) ** 2) / 0.0081) + 0.12 * Math.exp(-((u + 0.14) ** 2 + (v + 0.34) ** 2) / 0.0064);
  const fade = smooth(PR_C, PR_C + 0.15, rho);
  const front = 0.02 + wt + bowl + ridge * (1 - lob) + 0.05 * lob;
  const back = wt - 0.075 + bowl * 0.9;
  return { front: HOLE_W + (front - HOLE_W) * fade, back: HOLE_W - 0.05 + (back - HOLE_W + 0.05) * fade, bowl, wt };
}
const pinnaWorld = (u, v, w, out = new THREE.Vector3()) => {
  const c = Math.cos(TILT), s = Math.sin(TILT);
  return out.set(PO.x + w, PO.y + u * s + v * c, PO.z + u * c - v * s);
};
const pinnaRim = thd => { const hw = band(thd, 50, 245, 18), lw = band(thd, 245, 305, 15); return { rimR: 0.045 + 0.03 * hw + 0.06 * lw, rimH: 0.09 * hw + 0.03 * lw }; };
function buildPinna() {
  const NTH = 168, NF = 34, NA = 12, NB = 14, ROWS = NF + NA + NB;
  const pos = new Float32Array(NTH * ROWS * 3), col = new Float32Array(NTH * ROWS * 3);
  const SKIN = new THREE.Color('#eab096'), DEEP = new THREE.Color('#b86e5c'), RIMC = new THREE.Color('#ef9f86'), tmp = new THREE.Color(), pv = new THREE.Vector3();
  let n = 0;
  const put = (u, v, w, cc) => { pinnaWorld(u, v, w, pv); pos.set([pv.x, pv.y, pv.z], n * 3); col.set([cc.r, cc.g, cc.b], n * 3); n++; };
  for (let i = 0; i < NTH; i++) {
    const thd = i / NTH * 360, th = thd * DEG, c = Math.cos(th), s = Math.sin(th);
    const ro = rOut(thd), { rimR, rimH } = pinnaRim(thd), rs = ro - rimR;
    const F = rho => { const p = pinnaField(rho * c, rho * s, rho); p.rise = rimH * smooth(rs - 0.22, rs, rho) * smooth(PR_C, PR_C + 0.15, rho); p.front += p.rise; return p; };
    for (let k = 0; k < NF; k++) {
      const rho = PR_C + (rs - PR_C) * (k / (NF - 1)), p = F(rho);
      const ao = clamp((p.wt + 0.02 - p.front) / 0.26, 0, 1);
      tmp.copy(SKIN).lerp(DEEP, ao * 0.75).lerp(RIMC, clamp(p.rise / 0.1, 0, 1) * 0.35);
      put(rho * c, rho * s, p.front, tmp);
    }
    const top = F(rs), mid = (top.front + top.back) / 2, half = (top.front - top.back) / 2;
    tmp.copy(SKIN).lerp(RIMC, 0.3);
    for (let k = 1; k <= NA; k++) { const a = k / (NA + 1) * Math.PI, rho = rs + rimR * Math.sin(a); put(rho * c, rho * s, mid + half * Math.cos(a), tmp); }
    for (let k = 0; k < NB; k++) {
      const rho = rs + (PR_C + 0.02 - rs) * (k / (NB - 1)), p = F(rho);
      tmp.copy(SKIN).multiplyScalar(0.93); put(rho * c, rho * s, p.back, tmp);
    }
  }
  const idx = [];
  for (let i = 0; i < NTH; i++) for (let k = 0; k < ROWS; k++) {
    const i2 = (i + 1) % NTH, k2 = (k + 1) % ROWS;
    const a = i * ROWS + k, b = i * ROWS + k2, cc = i2 * ROWS + k, d = i2 * ROWS + k2;
    idx.push(a, cc, b, b, cc, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
const pinnaMat = mat({ color: 0xffffff, vertexColors: true, roughness: 0.5, sheen: 0.7, sheenRoughness: 0.45, sheenColor: new THREE.Color('#ff9f8a'), clearcoat: 0.12, clearcoatRoughness: 0.5, side: THREE.DoubleSide }, CLIP_X);
const pinna = new THREE.Mesh(buildPinna(), pinnaMat); ear.add(pinna); addPart('pinna', pinna, 'outer');
const pinnaAt = (thd, rho, wOff = 0) => { const th = thd * DEG, u = rho * Math.cos(th), v = rho * Math.sin(th); const p = pinnaField(u, v, rho); return pinnaWorld(u, v, p.front + wOff); };

// ---------- Ear canal ----------
const CANAL_S = V3(PO.x + HOLE_W, PO.y, PO.z);
const D0 = V3(0.27, -0.03, 0.0);
const canalCurve = curve([CANAL_S, [0.86, 0.08, -0.03], [0.6, 0.05, 0.0], [0.4, -0.01, 0.02], D0]);
const canalR = (t, sw = 0) => (0.18 - 0.03 * Math.sin(Math.PI * t) + 0.012 * t) * (1 - sw * 0.45 * Math.sin(Math.PI * clamp(t * 1.15, 0, 1)));
const CANAL_OK = new THREE.Color('#eaa592'), CANAL_RED = new THREE.Color('#d9493c');
const canalMat = mat({ color: CANAL_OK.clone(), roughness: 0.5, sheen: 0.5, sheenColor: new THREE.Color('#ff8f80'), clearcoat: 0.2, side: THREE.DoubleSide });
const canal = new THREE.Mesh(vtube(canalCurve, t => canalR(t), 90, 40), canalMat); ear.add(canal); addPart('canal', canal, 'outer');
function buildCanal(sw) { canal.geometry.dispose(); canal.geometry = vtube(canalCurve, t => canalR(t, sw), 90, 40); }

// Wax plug
const WAX_T = 0.42;
const waxMat = mat({ color: '#c98a32', emissive: '#5a3208', emissiveIntensity: 0.35, roughness: 0.4, clearcoat: 0.7, clearcoatRoughness: 0.25, sheen: 0.5, sheenColor: new THREE.Color('#ffc46b') }, CLIP_X);
const wax = new THREE.Mesh(lumpy(new THREE.IcosahedronGeometry(1, 4), 0.1, 2), waxMat);
wax.position.copy(canalCurve.getPointAt(WAX_T)); wax.quaternion.setFromUnitVectors(V3(0, 0, 1), canalCurve.getTangentAt(WAX_T)); wax.visible = false; ear.add(wax);

// ---------- Eardrum ----------
const DN = V3(1, -0.3, 0.12).normalize();
const DE1 = V3(0, 1, 0).addScaledVector(DN, -DN.y).normalize();
const DE2 = new THREE.Vector3().crossVectors(DN, DE1).normalize();
const DRUM_R = 0.205;
function buildDrum(bulge) {
  const NR = 22, NJ = 72, pos = [], uv = [], idx = [];
  for (let i = 0; i <= NR; i++) for (let j = 0; j <= NJ; j++) {
    const r = i / NR, ph = j / NJ * TAU, rho = r * DRUM_R;
    const depth = -0.045 * Math.pow(1 - r, 0.9) + bulge * (1 - r * r);
    pos.push(rho * Math.cos(ph), rho * Math.sin(ph), depth);
    uv.push(0.5 + 0.5 * r * Math.sin(ph), 0.5 + 0.5 * r * Math.cos(ph));
  }
  for (let i = 0; i < NR; i++) for (let j = 0; j < NJ; j++) { const a = i * (NJ + 1) + j, b = a + 1, c = a + NJ + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
const drumCv = document.createElement('canvas'); drumCv.width = drumCv.height = 512;
function drawDrum(red, hole) {
  const g = drumCv.getContext('2d'), S = 512, C = S / 2;
  g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, S, S);
  const mix = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();
  let gr = g.createRadialGradient(C, C, 0, C, C, C);
  gr.addColorStop(0, mix('#b9c2cd', '#d3584a', red)); gr.addColorStop(0.75, mix('#d2d8df', '#e0705f', red)); gr.addColorStop(1, mix('#d9c2bb', '#b53a2e', red));
  g.fillStyle = gr; g.fillRect(0, 0, S, S);
  g.strokeStyle = `rgba(255,255,255,${0.07 * (1 - red)})`; g.lineWidth = 2;
  for (let i = 0; i < 64; i++) { const a = i / 64 * TAU; g.beginPath(); g.moveTo(C + Math.cos(a) * 30, C + Math.sin(a) * 30); g.lineTo(C + Math.cos(a) * 250, C + Math.sin(a) * 250); g.stroke(); }
  if (red > 0.05) { g.strokeStyle = `rgba(150,20,20,${0.55 * red})`; g.lineWidth = 3; for (let i = 0; i < 9; i++) { const a = -1.9 + i * 0.12; g.beginPath(); g.moveTo(C + Math.cos(a) * 240, C + Math.sin(a) * 240); g.quadraticCurveTo(C + Math.cos(a + 0.1) * 150, C + Math.sin(a + 0.1) * 150, C + Math.cos(a) * 70, C + Math.sin(a) * 70); g.stroke(); } }
  g.strokeStyle = `rgba(255,246,228,${0.85 - 0.4 * red})`; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(C + 4, C + 8); g.lineTo(C - 18, 78); g.stroke();
  g.fillStyle = `rgba(255,248,235,${0.9 - 0.4 * red})`; g.beginPath(); g.arc(C - 20, 70, 13, 0, TAU); g.fill();
  if (red < 0.9) {
    gr = g.createLinearGradient(C, C, C + 190, C + 190); gr.addColorStop(0, `rgba(255,255,255,${0.85 * (1 - red)})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(C + 10, C + 18); g.lineTo(C + 200, C + 150); g.lineTo(C + 150, C + 205); g.closePath(); g.fill();
  }
  g.strokeStyle = 'rgba(120,90,80,.5)'; g.lineWidth = 10; g.beginPath(); g.arc(C, C, C - 5, 0, TAU); g.stroke();
  if (hole > 0.01) {
    const hx = C + 46, hy = C + 58, R = 22 + 120 * hole;
    const path = () => { g.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU, rr = R * (1 + 0.1 * Math.sin(a * 5 + 1) + 0.06 * Math.sin(a * 11)); g.lineTo(hx + Math.cos(a) * rr, hy + Math.sin(a) * rr * 0.9); } g.closePath(); };
    g.strokeStyle = 'rgba(170,40,40,.8)'; g.lineWidth = 14; path(); g.stroke();
    g.globalCompositeOperation = 'destination-out'; path(); g.fill(); g.globalCompositeOperation = 'source-over';
  }
}
drawDrum(0, 0);
const drumTex = canvasTex(drumCv);
const drumMat = mat({ map: drumTex, transparent: true, opacity: 0.94, alphaTest: 0.5, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.12, sheen: 0.4, sheenColor: new THREE.Color('#ffffff'), side: THREE.DoubleSide }, CLIP_X);
const drum = new THREE.Mesh(buildDrum(0), drumMat);
drum.position.copy(D0); drum.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(DE1, DE2, DN)); drum.renderOrder = 4;
ear.add(drum); addPart('drum', drum);

// ---------- Ossicles ----------
const boneLook = { color: '#f3e5c6', roughness: 0.4, clearcoat: 0.55, clearcoatRoughness: 0.28, sheen: 0.35, sheenColor: new THREE.Color('#fffaf0') };
const malMat = mat({ ...boneLook }, CLIP_X), incMat = mat({ ...boneLook }, CLIP_X), stMat = mat({ ...boneLook }, CLIP_X);
const pt = (base, a, b) => base.clone().addScaledVector(DE1, a).addScaledVector(DN, b);
const UMBO = pt(D0, -0.01, -0.042), LPROC = pt(D0, 0.165, -0.014), MNECK = pt(D0, 0.27, -0.09), HM = pt(D0, 0.42, -0.2);
const HI = HM.clone().add(V3(-0.11, -0.01, -0.05));
const SH = V3(-0.11, 0.04, -0.01), FP = V3(-0.31, 0.03, -0.01);
const PIV = HM.clone().add(HI).multiplyScalar(0.5);
const ossMI = new THREE.Group(), ossST = new THREE.Group(); ossMI.position.copy(PIV); ossST.position.copy(PIV);
const innerMI = new THREE.Group(), innerST = new THREE.Group(); innerMI.position.copy(PIV).negate(); innerST.position.copy(PIV).negate();
ossMI.add(innerMI); ossST.add(innerST); ear.add(ossMI, ossST);
function ossPart(key, geo, m, grp) { const o = new THREE.Mesh(geo, m); grp.add(o); addPart(key, o); return o; }
{ // malleus
  ossPart('malleus', vtube(curve([UMBO, pt(D0, 0.08, -0.03), LPROC, MNECK, HM]), t => lerp(0.018, 0.034, t * t), 48, 16), malMat, innerMI);
  const h = new THREE.SphereGeometry(0.072, 32, 24); h.scale(1, 1.18, 0.92); h.translate(HM.x, HM.y + 0.01, HM.z); ossPart('malleus', h, malMat, innerMI);
  const lp = new THREE.SphereGeometry(0.022, 16, 12); lp.translate(LPROC.x, LPROC.y, LPROC.z); ossPart('malleus', lp, malMat, innerMI);
}
{ // incus
  const b = new THREE.SphereGeometry(0.066, 32, 24); b.scale(1, 1.2, 0.95); b.translate(HI.x, HI.y, HI.z); ossPart('incus', b, incMat, innerMI);
  ossPart('incus', vtube(curve([HI, HI.clone().add(V3(-0.03, 0.02, -0.1)), HI.clone().add(V3(-0.05, 0.01, -0.18))]), t => lerp(0.04, 0.014, t), 24, 14), incMat, innerMI);
  ossPart('incus', vtube(curve([HI, [0.06, 0.27, -0.045], [0.035, 0.15, -0.035], [0.005, 0.07, -0.022], [-0.06, 0.046, -0.014], SH]), t => lerp(0.032, 0.015, t), 56, 14), incMat, innerMI);
}
{ // stapes
  const h = new THREE.SphereGeometry(0.024, 20, 14); h.translate(SH.x, SH.y, SH.z); ossPart('stapes', h, stMat, innerST);
  for (const sz of [1, -1]) ossPart('stapes', vtube(curve([SH, [-0.15, 0.04, 0.03 * sz - 0.01], [-0.24, 0.036, 0.058 * sz - 0.01], [-0.3, 0.032, 0.056 * sz - 0.01]]), () => 0.011, 32, 10), stMat, innerST);
  const f = new THREE.SphereGeometry(1, 32, 16); f.scale(0.014, 0.036, 0.076); f.translate(FP.x, FP.y, FP.z); ossPart('stapes', f, stMat, innerST);
}
// Otosclerotic bone around the footplate
const otoMat = mat({ color: '#f0dfae', roughness: 0.75, clearcoat: 0.1 }, CLIP_X);
const oto = new THREE.Mesh(lumpy(new THREE.TorusGeometry(1, 0.34, 18, 56), 0.07, 5), otoMat);
oto.position.copy(FP); oto.rotation.y = Math.PI / 2; oto.visible = false; ear.add(oto);

// ---------- Middle ear cavity, fluid, Eustachian tube ----------
const CM = V3(0.0, 0.1, -0.02), CRAD = V3(0.33, 0.52, 0.27);
const cavityMat = mat({ color: '#ff8a9a', transparent: true, opacity: 0.24, roughness: 0.35, clearcoat: 0.6, depthWrite: false, side: THREE.DoubleSide });
const cavity = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), cavityMat); cavity.position.copy(CM); cavity.scale.copy(CRAD); cavity.renderOrder = 3;
ear.add(cavity); addPart('cavity', cavity, 'cavity');
const fluidPlane = new THREE.Plane(V3(0, -1, 0), -1);
const fluidMat = mat({ color: '#e8b04a', transparent: true, opacity: 0.5, roughness: 0.15, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide }, [planeX, planeZ, fluidPlane]);
const fluid = new THREE.Mesh(cavity.geometry, fluidMat); fluid.position.copy(CM); fluid.scale.copy(CRAD).multiplyScalar(0.975); fluid.renderOrder = 2; fluid.visible = false; ear.add(fluid);
const fluidTop = new THREE.Mesh(new THREE.CircleGeometry(1, 64), mat({ color: '#f3c766', transparent: true, opacity: 0.55, roughness: 0.05, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide }));
fluidTop.rotation.x = -Math.PI / 2; fluidTop.visible = false; fluidTop.renderOrder = 2; ear.add(fluidTop);
const TUBE_OK = new THREE.Color('#ef8f95'), TUBE_RED = new THREE.Color('#c7303a');
const tubeMat = mat({ color: TUBE_OK.clone(), roughness: 0.45, sheen: 0.5, sheenColor: new THREE.Color('#ffb0b5'), clearcoat: 0.25, side: THREE.DoubleSide });
const tubeCurve = curve([[-0.06, -0.33, 0.0], [-0.2, -0.62, 0.03], [-0.38, -0.95, 0.04], [-0.56, -1.32, 0.04]]);
const tube = new THREE.Mesh(vtube(tubeCurve, t => lerp(0.045, 0.08, t * t), 60, 22), tubeMat); ear.add(tube); addPart('tube', tube);

// ---------- Inner ear ----------
const VC = V3(-0.43, 0.03, -0.02);
const shellLook = { color: '#f4ebdf', transparent: true, opacity: 0.42, roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.2, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.3 };
const cochMat = mat({ ...shellLook }, NO_CLIP), vestMat = mat({ ...shellLook, opacity: 0.6 }, NO_CLIP), canalsMat = mat({ ...shellLook, opacity: 0.82, depthWrite: true }, NO_CLIP);
const CC = V3(-0.66, -0.2, 0.16), CA = V3(0.45, -0.25, 0.86).normalize();
const CE1 = VC.clone().sub(CC); CE1.addScaledVector(CA, -CE1.dot(CA)).normalize();
const CE2 = new THREE.Vector3().crossVectors(CA, CE1);
const TURNS = 2.5;
const spiral = (s, out = new THREE.Vector3()) => { const ph = s * TURNS * TAU, R = 0.3 - 0.235 * s; return out.copy(CC).addScaledVector(CA, 0.3 * s).addScaledVector(CE1, R * Math.cos(ph)).addScaledVector(CE2, R * Math.sin(ph)); };
const radialDir = (s, out = new THREE.Vector3()) => { const ph = s * TURNS * TAU; return out.set(0, 0, 0).addScaledVector(CE1, Math.cos(ph)).addScaledVector(CE2, Math.sin(ph)); };
{
  const pts = [VC.clone().lerp(spiral(0), 0.35)]; for (let i = 0; i <= 70; i++) pts.push(spiral(i / 70));
  const cc = new THREE.CatmullRomCurve3(pts);
  const coch = new THREE.Mesh(vtube(cc, t => 0.085 * (1 - 0.5 * t), 280, 28), cochMat); coch.renderOrder = 6; ear.add(coch); addPart('cochlea', coch, 'inner');
  const ap = new THREE.SphereGeometry(0.0425, 20, 14); const A1 = spiral(1); ap.translate(A1.x, A1.y, A1.z);
  const apex = new THREE.Mesh(ap, cochMat); apex.renderOrder = 6; ear.add(apex); addPart('cochlea', apex, 'inner');
}
// Basilar membrane / organ of Corti ribbon (tonotopic)
const RB_N = 260, rbBase = [], rbHue = [];
const rbGeo = new THREE.BufferGeometry();
const rbPos = new Float32Array((RB_N + 1) * 2 * 3), rbCol = new Float32Array((RB_N + 1) * 2 * 3);
{
  const idx = [], p = new THREE.Vector3(), rd = new THREE.Vector3();
  for (let i = 0; i <= RB_N; i++) {
    const s = 0.015 + 0.975 * i / RB_N; spiral(s, p); radialDir(s, rd); const w = 0.026 + 0.034 * s;
    rbBase.push({ s, p: p.clone(), rd: rd.clone(), w });
    rbHue.push(new THREE.Color().setHSL(lerp(0.74, 0.0, s), 0.9, 0.56));
    if (i < RB_N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  rbGeo.setAttribute('position', new THREE.BufferAttribute(rbPos, 3)); rbGeo.setAttribute('color', new THREE.BufferAttribute(rbCol, 3)); rbGeo.setIndex(idx);
}
const ribbon = new THREE.Mesh(rbGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, toneMapped: false }));
ribbon.frustumCulled = false; ribbon.renderOrder = 5; ear.add(ribbon); addPart('corti', ribbon, 'inner');
const placeGeo = new THREE.BufferGeometry(); placeGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3), 3));
const placeMat = new THREE.PointsMaterial({ size: 0.2, map: DOT, color: '#ffffff', transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, toneMapped: false });
const placeDot = new THREE.Points(placeGeo, placeMat); placeDot.frustumCulled = false; placeDot.renderOrder = 11; ear.add(placeDot); addLayer('sound', placeDot);

// Vestibule
const vest = new THREE.Mesh(new THREE.SphereGeometry(0.12, 40, 28), vestMat); vest.position.copy(VC); vest.scale.set(1, 0.9, 1.15); vest.renderOrder = 6;
ear.add(vest); addPart('vestibule', vest, 'inner');
const hydrops = new THREE.Mesh(new THREE.SphereGeometry(0.07, 32, 20), new THREE.MeshBasicMaterial({ color: '#30d158', transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
hydrops.position.copy(VC); hydrops.visible = false; hydrops.renderOrder = 7; ear.add(hydrops);

// Semicircular canals
const SCC = [
  { out: V3(0, 1, 0), n: V3(-1, 0, 1) },
  { out: V3(-0.15, -0.35, -1), n: V3(1, 0, -0.15) },
  { out: V3(0.55, 0.05, -0.8), n: V3(0, 1, 0.06) },
];
let SUP_TOP = null;
SCC.forEach((c, k) => {
  const out = c.out.clone().normalize(), n = c.n.clone().sub(out.clone().multiplyScalar(c.n.dot(out))).normalize();
  const center = VC.clone().addScaledVector(out, 0.27), e1 = out.clone().negate(), e2 = new THREE.Vector3().crossVectors(n, e1).normalize(), R = 0.17;
  const at = a => center.clone().addScaledVector(e1, R * Math.cos(a * DEG)).addScaledVector(e2, R * Math.sin(a * DEG));
  const pts = [VC.clone().lerp(at(40), 0.45)]; for (let a = 40; a <= 320; a += 20) pts.push(at(a)); pts.push(VC.clone().lerp(at(320), 0.45));
  const m = new THREE.Mesh(vtube(new THREE.CatmullRomCurve3(pts), t => 0.028 + 0.03 * Math.exp(-(((t - 0.1) / 0.05) ** 2)), 110, 16), canalsMat);
  ear.add(m); addPart('canals', m, 'inner');
  if (k === 0) SUP_TOP = at(180);
});

// Vestibulocochlear nerve
const N0 = V3(-0.76, 0.0, -0.06);
const nerveMat = mat({ color: '#f3d27e', roughness: 0.45, sheen: 0.6, sheenColor: new THREE.Color('#fff1c4'), clearcoat: 0.2 }, NO_CLIP);
const trunkCurve = curve([N0, [-1.1, 0.06, -0.1], [-1.4, 0.1, -0.16], [-1.72, 0.1, -0.24]]);
const cochNerveCurve = curve([CC.clone().addScaledVector(CA, -0.02), [-0.72, -0.1, 0.05], N0]);
for (const [cv, r0, r1] of [[trunkCurve, 0.07, 0.075], [cochNerveCurve, 0.045, 0.065], [curve([VC.clone().add(V3(-0.08, 0.02, -0.03)), [-0.64, 0.03, -0.06], N0]), 0.04, 0.06]]) {
  const m = new THREE.Mesh(vtube(cv, t => lerp(r0, r1, t), 60, 20), nerveMat); ear.add(m); addPart('nerve', m, 'nerve');
}
{ const cap = new THREE.Mesh(new THREE.CircleGeometry(0.075, 32), mat({ color: '#e8c46a', roughness: 0.7, side: THREE.DoubleSide }, NO_CLIP)); const e = trunkCurve.getPoint(1); cap.position.copy(e); cap.lookAt(e.clone().add(trunkCurve.getTangent(1))); ear.add(cap); addPart('nerve', cap, 'nerve'); }
const nervePath = new THREE.CurvePath(); nervePath.add(cochNerveCurve); nervePath.add(trunkCurve);

// ---------- Temporal bone (frosted block) ----------
const boneMat = mat({ color: '#efe4d2', transparent: true, opacity: 0.45, roughness: 0.55, clearcoat: 0.5, clearcoatRoughness: 0.35, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.2 });
const bone = new THREE.Mesh(new RoundedBoxGeometry(2.45, 2.0, 1.55, 6, 0.28), boneMat);
bone.position.set(-0.18, -0.07, -0.08); bone.renderOrder = 10; ear.add(bone); addPart('bone', bone, 'bone');

// ---------- Hearing aid (behind the ear) ----------
const aid = new THREE.Group(); aid.visible = false; ear.add(aid);
{
  const body = []; for (let a = 96; a <= 170; a += 8) { const ro = rOut(a); body.push(pinnaAt(a, ro - 0.16, -0.3)); }
  const aidMat = mat({ color: '#c9ced6', roughness: 0.3, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.1 }, CLIP_X);
  const bc = new THREE.CatmullRomCurve3(body);
  aid.add(new THREE.Mesh(vtube(bc, t => 0.06 * (0.75 + 0.25 * Math.sin(Math.PI * t)), 40, 20), aidMat));
  for (const t of [0, 1]) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.045, 20, 14), aidMat); s.position.copy(bc.getPoint(t)); aid.add(s); }
  const top = bc.getPoint(0), rT = rOut(92);
  const tc = curve([top, pinnaAt(92, rT + 0.08, 0.05), pinnaAt(70, rT * 0.72, 0.32), pinnaAt(45, 0.36, 0.22), pinnaWorld(0, 0, -0.12)]);
  aid.add(new THREE.Mesh(vtube(tc, () => 0.014, 60, 10), mat({ color: '#e8f2ff', transparent: true, opacity: 0.6, roughness: 0.05, clearcoat: 1, depthWrite: false }, CLIP_X)));
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.06, 20, 14), aidMat); dome.position.copy(pinnaWorld(0, 0, -0.12)); dome.scale.set(0.8, 1, 1); aid.add(dome);
}

// ---------- Sound visualization ----------
const ringMat = new THREE.MeshBasicMaterial({ color: '#7ff6ff', transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
const RINGS = Array.from({ length: 7 }, () => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.012, 8, 96), ringMat.clone()); m.renderOrder = 12; ear.add(m); addLayer('sound', m); return m; });
const IMP_N = 48;
const impPos = new Float32Array(IMP_N * 3), impCol = new Float32Array(IMP_N * 3), imps = Array.from({ length: IMP_N }, () => ({ t: 2 }));
const impGeo = new THREE.BufferGeometry(); impGeo.setAttribute('position', new THREE.BufferAttribute(impPos, 3)); impGeo.setAttribute('color', new THREE.BufferAttribute(impCol, 3));
const impPts = new THREE.Points(impGeo, new THREE.PointsMaterial({ size: 0.09, map: DOT, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
impPts.frustumCulled = false; impPts.renderOrder = 11; ear.add(impPts); addLayer('sound', impPts);

// Soft contact shadow
const shadow = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 3.2), new THREE.MeshBasicMaterial({ map: makeShadowTexture(), transparent: true, depthWrite: false, opacity: 0.6 }));
shadow.rotation.x = -Math.PI / 2; shadow.position.set(0, -1.6, -0.05); ear.add(shadow);

const applied = { externa: -1, bulge: -1, red: -1, hole: -1 };
/* =====================================================================
   Disease effects (3D)
   ===================================================================== */
const FLUID_C = new THREE.Color('#e8b04a'), PUS_C = new THREE.Color('#d9c24a');
function damageAt(s) {
  let d = sev.presbycusis * 0.95 * (1 - smooth(0.04, 0.12 + 0.55 * sev.presbycusis, s));
  d = Math.max(d, sev.nihl * Math.exp(-(((s - 0.334) / (0.035 + 0.11 * sev.nihl)) ** 2)));
  d = Math.max(d, sev.meniere * 0.8 * smooth(0.5, 0.86, s));
  return clamp(d, 0, 1);
}
function updateDiseaseVisuals(time) {
  // otitis externa: canal narrows and reddens
  const ex = sev.externa;
  if (Math.abs(applied.externa - ex) > 0.006 || (ex === 0 && applied.externa > 0)) { buildCanal(ex); applied.externa = ex; }
  canalMat.color.lerpColors(CANAL_OK, CANAL_RED, ex * 0.9);
  // wax plug
  const w = sev.wax; wax.visible = w > 0.01;
  if (wax.visible) { const r = canalR(WAX_T) * (0.4 + 0.56 * smooth(0, 1, w)); wax.scale.set(r, r, 0.1 + 0.22 * w); }
  // otitis media: fluid, red bulging drum, swollen tube
  const m = sev.media; fluid.visible = fluidTop.visible = m > 0.01;
  if (fluid.visible) {
    const level = CM.y - CRAD.y * 0.95 + CRAD.y * 1.6 * smooth(0, 0.85, m); fluidPlane.constant = level;
    const k = Math.sqrt(Math.max(0, 1 - ((level - CM.y) / (CRAD.y * 0.975)) ** 2));
    fluidTop.position.set(CM.x, level, CM.z); fluidTop.scale.set(CRAD.x * 0.975 * k + 1e-4, CRAD.z * 0.975 * k + 1e-4, 1);
    fluidMat.color.lerpColors(FLUID_C, PUS_C, smooth(0.4, 1, m));
  }
  tubeMat.color.lerpColors(TUBE_OK, TUBE_RED, m);
  const bulge = 0.075 * smooth(0.5, 1, m);
  if (Math.abs(applied.bulge - bulge) > 0.002) { drum.geometry.dispose(); drum.geometry = buildDrum(bulge); applied.bulge = bulge; }
  const red = smooth(0.25, 1, m), hole = sev.perforation;
  if (Math.abs(applied.red - red) > 0.01 || Math.abs(applied.hole - hole) > 0.01 || (hole === 0 && applied.hole > 0) || (red === 0 && applied.red > 0)) { drawDrum(red, hole); drumTex.needsUpdate = true; applied.red = red; applied.hole = hole; }
  // otosclerosis
  const o = sev.otosclerosis; oto.visible = o > 0.02;
  if (oto.visible) oto.scale.set(0.082 * (1 + 0.2 * o), 0.045 * (1 + 0.45 * o), 0.012 + 0.05 * o);
  // Ménière's: hydrops glow + vestibule swelling
  const mn = sev.meniere; hydrops.visible = mn > 0.01;
  if (hydrops.visible) { hydrops.scale.setScalar(0.6 + 1.0 * mn); hydrops.material.opacity = 0.35 + 0.25 * mn * (0.6 + 0.4 * Math.sin(time * 3)); }
  vest.scale.set(1 + 0.15 * mn, 0.9 * (1 + 0.15 * mn), 1.15 * (1 + 0.15 * mn));
  canalsMat.emissive.setRGB(0.05 * mn, 0.5 * mn, 0.2 * mn).multiplyScalar(hlKey === 'canals' ? 0 : 0.4 + 0.6 * Math.max(0, Math.sin(time * 2.4)));
  // hearing aid
  const D = DISEASES[state.disease];
  aid.visible = !!(D.aid && state.aid && state.mode === 'disease' && state.sel && state.sel.type === 'disease' && !quiz.active);
}

/* =====================================================================
   Sound: waves, vibration, traveling wave, nerve impulses
   ===================================================================== */
let phase = 0, impAcc = 0;
const _p = new THREE.Vector3(), _t = new THREE.Vector3(), _q = new THREE.Quaternion(), _X = V3(1, 0, 0), _Z = V3(0, 0, 1);
function updateSound(dt, time) {
  const on = state.layers.sound && !quiz.active;
  const fN = (Math.log2(state.freq) - Math.log2(125)) / 6;
  phase += dt * TAU * lerp(1.6, 7.5, fN);
  const cond = (1 - 0.88 * sev.wax) * (1 - 0.45 * sev.externa) * (1 - 0.6 * sev.media) * (1 - 0.5 * sev.perforation);
  const stAmp = cond * (1 - 0.92 * sev.otosclerosis);
  const sF = placeOf(state.freq), health = 1 - damageAt(sF);
  // incoming wavefronts → canal
  RINGS.forEach((r, i) => {
    r.visible = on; if (!on) return;
    const u = (time * 0.3 + i / RINGS.length) % 1;
    let a = smooth(0, 0.08, u) * (1 - smooth(0.9, 1, u));
    if (u < 0.5) {
      const k = u / 0.5; r.position.set(lerp(3.4, CANAL_S.x + 0.28, k), PO.y + 0.02, PO.z); r.quaternion.setFromUnitVectors(_Z, _X);
      r.scale.setScalar(lerp(0.6, 0.2, smooth(0, 1, k)));
    } else {
      const c = (u - 0.5) / 0.5; canalCurve.getPointAt(c, _p); canalCurve.getTangentAt(c, _t);
      r.position.copy(_p); r.quaternion.setFromUnitVectors(_Z, _t); r.scale.setScalar(canalR(c, sev.externa) * 0.82);
      if (sev.wax > 0) a *= 1 - 0.92 * sev.wax * smooth(WAX_T - 0.12, WAX_T, c);
      a *= 1 - 0.5 * sev.externa * c;
    }
    r.material.opacity = 0.6 * a;
  });
  // eardrum & ossicles
  const vib = on ? Math.sin(phase) : 0;
  drum.scale.z = 1 + 0.45 * cond * vib;
  ossMI.rotation.z = 0.05 * cond * vib;
  ossST.rotation.z = 0.05 * stAmp * vib;
  // basilar membrane traveling wave + tonotopic color
  const v = new THREE.Vector3(), G = new THREE.Color(0.16, 0.16, 0.18), c = new THREE.Color();
  const hl = hlKey === 'corti' ? 0.35 + 0.35 * Math.sin(time * 4.2) : 0;
  for (let i = 0; i <= RB_N; i++) {
    const b = rbBase[i], s = b.s;
    const env = s <= sF ? 0.12 + 0.88 * Math.pow(s / sF, 3) : Math.exp(-(((s - sF) / 0.045) ** 2));
    const dmg = damageAt(s), amp = on ? env * stAmp * (1 - 0.85 * dmg) : 0;
    const disp = 0.03 * amp * Math.sin(phase * 1.0 - s * 38);
    v.copy(b.p).addScaledVector(CA, disp);
    rbPos.set([v.x - b.rd.x * b.w / 2, v.y - b.rd.y * b.w / 2, v.z - b.rd.z * b.w / 2, v.x + b.rd.x * b.w / 2, v.y + b.rd.y * b.w / 2, v.z + b.rd.z * b.w / 2], i * 6);
    c.copy(rbHue[i]).lerp(G, dmg).multiplyScalar(0.55 + 0.25 * (1 - dmg) + 1.3 * amp + hl);
    rbCol.set([c.r, c.g, c.b, c.r, c.g, c.b], i * 6);
  }
  rbGeo.attributes.position.needsUpdate = true; rbGeo.attributes.color.needsUpdate = true;
  spiral(sF, v); placeGeo.attributes.position.setXYZ(0, v.x, v.y, v.z); placeGeo.attributes.position.needsUpdate = true;
  placeMat.color.copy(rbHue[Math.round(clamp((sF - 0.015) / 0.975, 0, 1) * RB_N)]); placeMat.opacity = on ? (0.35 + 0.65 * stAmp * health) * (0.75 + 0.25 * Math.sin(phase)) : 0;
  // nerve impulses
  impAcc += on ? dt * 16 * stAmp * health : 0;
  while (impAcc >= 1) { impAcc -= 1; const p = imps.find(q => q.t >= 1); if (p) p.t = 0; }
  for (let i = 0; i < IMP_N; i++) {
    const p = imps[i];
    if (p.t < 1) p.t += dt * 0.55;
    if (p.t < 1 && on && state.layers.nerve) {
      nervePath.getPointAt(p.t, _p); impPos.set([_p.x, _p.y, _p.z], i * 3);
      const a = smooth(0, 0.05, p.t) * (1 - smooth(0.9, 1, p.t)); impCol.set([1 * a, 0.9 * a, 0.55 * a], i * 3);
    } else impCol.set([0, 0, 0], i * 3);
  }
  impGeo.attributes.position.needsUpdate = true; impGeo.attributes.color.needsUpdate = true;
}

const LABEL_DEFS = [
  { k: 'pinna', p: pinnaAt(100, rOut(100) - 0.05, 0.05).toArray(), layer: 'outer', left: true },
  { k: 'canal', p: canalCurve.getPointAt(0.42).add(V3(0, 0.17, 0)).toArray(), layer: 'outer', inside: true },
  { mid: true, k: 'drum', p: D0.clone().addScaledVector(DE1, -0.2).toArray(), left: true },
  { minor: true, k: 'malleus', p: HM.clone().add(V3(0.02, 0.08, 0.02)).toArray() },
  { minor: true, k: 'incus', p: HI.clone().add(V3(-0.04, 0.07, 0)).toArray(), left: true },
  { minor: true, k: 'stapes', p: SH.clone().lerp(FP, 0.5).add(V3(0, -0.04, 0.05)).toArray(), left: true },
  { mid: true, k: 'cavity', p: CM.clone().add(V3(0.05, -0.4, 0.12)).toArray(), layer: 'cavity', inside: true },
  { k: 'tube', p: tubeCurve.getPointAt(0.7).toArray() },
  { k: 'cochlea', p: spiral(1).add(V3(0, -0.04, 0.04)).toArray(), layer: 'inner' },
  { minor: true, k: 'corti', p: spiral(0.18).toArray(), layer: 'inner', inside: true, left: true },
  { minor: true, k: 'vestibule', p: VC.clone().add(V3(-0.02, -0.05, 0.12)).toArray(), layer: 'inner', left: true },
  { k: 'canals', p: SUP_TOP.toArray(), layer: 'inner' },
  { mid: true, k: 'nerve', p: trunkCurve.getPointAt(0.82).toArray(), layer: 'nerve' },
  { k: 'bone', p: [-1.2, 0.82, 0.6], layer: 'bone', whole: true },
];

/* =====================================================================
   Audiogram
   ===================================================================== */
const AW = 340, AH2 = 250;
const BANANA_TOP = [22, 18, 18, 20, 24, 30], BANANA_BOT = [48, 56, 58, 55, 48, 40];
const PHONEMES = [[0, 34, 'z v'], [0.15, 44, 'm d b'], [1, 50, 'n ng'], [1, 32, 'e l u'], [2, 42, 'a o r'], [2.7, 28, 'p h g'], [3.3, 45, 'ch sh'], [3.85, 37, 'k f s th']];
function drawAudiogram(cv, D, s, aided) {
  const dpr = 2, g = cv.getContext('2d');
  if (cv.width !== AW * dpr) { cv.width = AW * dpr; cv.height = AH2 * dpr; }
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, AW, AH2);
  const L = 38, R = 14, T = 16, B = 28, w = AW - L - R, h = AH2 - T - B;
  const X = i => L + i / 5 * w, Y = db => T + (db + 10) / 130 * h;
  const font = (sz, wt = 500) => `${wt} ${sz}px -apple-system, BlinkMacSystemFont, "SF Pro Text", Helvetica, Arial, sans-serif`;
  [[-10, 25, 'rgba(48,209,88,.10)'], [25, 40, 'rgba(255,255,255,.025)'], [40, 55, 'rgba(255,255,255,.05)'], [55, 70, 'rgba(255,255,255,.025)'], [70, 90, 'rgba(255,255,255,.05)'], [90, 120, 'rgba(255,255,255,.025)']]
    .forEach(([a, b, c]) => { g.fillStyle = c; g.fillRect(L, Y(a), w, Y(b) - Y(a)); });
  g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 1;
  for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(X(i) + 0.5, T); g.lineTo(X(i) + 0.5, T + h); g.stroke(); }
  for (let db = 0; db <= 120; db += 20) { g.beginPath(); g.moveTo(L, Y(db) + 0.5); g.lineTo(L + w, Y(db) + 0.5); g.stroke(); }
  // speech banana
  g.fillStyle = 'rgba(255,214,10,.12)'; g.beginPath();
  BANANA_TOP.forEach((d, i) => { const x = X(i), y = Y(d); i ? g.lineTo(x, y) : g.moveTo(x, y); });
  for (let i = 5; i >= 0; i--) g.lineTo(X(i), Y(BANANA_BOT[i])); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,214,10,.6)'; g.font = font(9.5, 600); g.textAlign = 'center'; g.textBaseline = 'middle';
  PHONEMES.forEach(([fi, db, t]) => g.fillText(t, X(fi) + (fi === 0 ? 12 : 0), Y(db)));
  // axes
  g.fillStyle = 'rgba(235,235,245,.5)'; g.font = font(10);
  ['250', '500', '1k', '2k', '4k', '8k'].forEach((t, i) => g.fillText(t, X(i), T + h + 12));
  g.textAlign = 'right'; for (let db = 0; db <= 120; db += 20) g.fillText(db, L - 6, Y(db));
  g.save(); g.translate(10, T + h / 2); g.rotate(-Math.PI / 2); g.textAlign = 'center'; g.fillText('dB HL  (louder ↓)', 0, 0); g.restore();
  g.textAlign = 'right'; g.fillStyle = 'rgba(235,235,245,.32)'; g.font = font(9, 600);
  [[7, 'NORMAL'], [32, 'MILD'], [47, 'MODERATE'], [80, 'SEVERE'], [105, 'PROFOUND']].forEach(([d, t]) => g.fillText(t, L + w - 4, Y(d)));
  const line = (vals, color, dash, marker) => {
    g.strokeStyle = color; g.lineWidth = 2; g.setLineDash(dash); g.beginPath(); vals.forEach((d, i) => i ? g.lineTo(X(i), Y(d)) : g.moveTo(X(i), Y(d))); g.stroke(); g.setLineDash([]);
    vals.forEach((d, i) => { g.lineWidth = 2; g.strokeStyle = color; g.fillStyle = '#0d0f13'; g.beginPath(); if (marker === 'o') { g.arc(X(i), Y(d), 4.5, 0, TAU); g.fill(); g.stroke(); } else { g.fillStyle = color; g.font = font(10, 800); g.textAlign = 'center'; g.fillText(marker, X(i), Y(d)); } });
  };
  line(NORMAL, 'rgba(48,209,88,.85)', [4, 4], 'o');
  const t = thresholds(D, s, false); line(t, D.c, [], 'o');
  if (aided) line(thresholds(D, s, true), '#ffffff', [5, 4], 'A');
  g.fillStyle = 'rgba(235,235,245,.5)'; g.font = font(10); g.textAlign = 'left'; g.fillText('Hz', L + w - 4, T + h + 12 > AH2 ? AH2 - 4 : T + h + 22);
  return t;
}

/* =====================================================================
   Listening simulator (Web Audio)
   ===================================================================== */
const MIX = [
  { k: 'bird', name: 'Birdsong', band: '4–6 kHz', bi: [4, 5], level: 45 },
  { k: 'hiss', name: '“s” sounds', band: '5–8 kHz', bi: [4, 5], level: 38 },
  { k: 'mel', name: 'Melody', band: '300–900 Hz', bi: [1, 2], level: 55 },
  { k: 'drum', name: 'Drum', band: '60–200 Hz', bi: [0, 0], level: 60 },
];
const au = { ctx: null, playing: false, listen: 'd', timer: null, eq: [], master: null, input: null, tin: null, roar: null, noise: null, next: {} };
function audioInit() {
  if (au.ctx) return true;
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
  const ctx = au.ctx = new AC();
  au.master = ctx.createGain(); au.master.gain.value = 0; au.master.connect(ctx.destination);
  au.input = ctx.createGain(); let node = au.input;
  au.eq = AF.map((f, i) => { const b = ctx.createBiquadFilter(); b.type = i === 0 ? 'lowshelf' : i === 5 ? 'highshelf' : 'peaking'; b.frequency.value = i === 0 ? 350 : i === 5 ? 5800 : f; b.Q.value = 1.0; b.gain.value = 0; node.connect(b); node = b; return b; });
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; node.connect(comp); comp.connect(au.master);
  const nb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; au.noise = nb;
  au.tin = ctx.createGain(); au.tin.gain.value = 0; const o = ctx.createOscillator(); o.frequency.value = 4100; o.connect(au.tin); au.tin.connect(au.master); o.start();
  au.roar = ctx.createGain(); au.roar.gain.value = 0; const ns = ctx.createBufferSource(); ns.buffer = nb; ns.loop = true; const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260; ns.connect(lp); lp.connect(au.roar); au.roar.connect(au.master); ns.start();
  return true;
}
function env(g, t, a, peak, dec) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); }
const SCALE = [392, 440, 523.25, 587.33, 659.25, 783.99, 523.25, 440];
function schedule() {
  const ctx = au.ctx, now = ctx.currentTime, ahead = now + 0.35, n = au.next;
  while (n.mel < ahead) {
    const t = n.mel, f = SCALE[n.mi++ % SCALE.length] * (n.mi % 16 < 8 ? 1 : 0.75), g = ctx.createGain(); env(g, t, 0.01, 0.22, 0.5); g.connect(au.input);
    for (const [m, type, gg] of [[1, 'triangle', 1], [2, 'sine', 0.3]]) { const o = ctx.createOscillator(), og = ctx.createGain(); o.type = type; o.frequency.value = f * m; og.gain.value = gg; o.connect(og); og.connect(g); o.start(t); o.stop(t + 0.6); }
    n.mel += 0.38;
  }
  while (n.drum < ahead) {
    const t = n.drum, o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(55, t + 0.22); env(g, t, 0.005, 0.7, 0.32); o.connect(g); g.connect(au.input); o.start(t); o.stop(t + 0.4);
    n.drum += 0.76;
  }
  while (n.bird < ahead) {
    const t0 = n.bird, cnt = 2 + Math.floor(Math.random() * 3);
    for (let k = 0; k < cnt; k++) { const t = t0 + k * 0.15, o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(4300, t); o.frequency.linearRampToValueAtTime(6200, t + 0.05); o.frequency.linearRampToValueAtTime(4700, t + 0.11); env(g, t, 0.01, 0.09, 0.11); o.connect(g); g.connect(au.input); o.start(t); o.stop(t + 0.15); }
    n.bird += 1.1 + Math.random() * 1.2;
  }
  while (n.hiss < ahead) {
    const t = n.hiss, src = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain(); src.buffer = au.noise; bp.type = 'bandpass'; bp.frequency.value = 6500; bp.Q.value = 1.3; env(g, t, 0.03, 0.3, 0.14); src.connect(bp); bp.connect(g); g.connect(au.input); src.start(t, Math.random()); src.stop(t + 0.2);
    n.hiss += 1.52;
  }
}
function audioParams() {
  if (!au.ctx || !vision) return;
  const D = DISEASES[vision.d], dis = au.listen === 'd' && state.mode === 'disease';
  const t = thresholds(D, state.severity, D.aid && state.aid), now = au.ctx.currentTime;
  au.eq.forEach((b, i) => b.gain.setTargetAtTime(dis ? -clamp(t[i] - NORMAL[i], 0, 40) : 0, now, 0.05));
  const tinOn = dis && !(D.aid && state.aid);
  au.tin.gain.setTargetAtTime(tinOn && vision.d === 'nihl' ? 0.012 * state.severity : 0, now, 0.1);
  au.roar.gain.setTargetAtTime(tinOn && vision.d === 'meniere' ? 0.05 * state.severity : 0, now, 0.1);
}
function audioPlay(on) {
  if (on && !audioInit()) { toast('Audio is not supported in this browser', 'bad'); return; }
  if (!au.ctx) return;
  au.playing = on;
  if (on) {
    au.ctx.resume(); const t = au.ctx.currentTime + 0.05; au.next = { mel: t, mi: 0, drum: t, bird: t + 0.4, hiss: t + 0.9 };
    audioParams(); au.master.gain.setTargetAtTime(0.5, au.ctx.currentTime, 0.05);
    clearInterval(au.timer); au.timer = setInterval(schedule, 90); schedule();
  } else { clearInterval(au.timer); au.master.gain.setTargetAtTime(0, au.ctx.currentTime, 0.04); }
  const b = $('#playBtn'); if (b) { b.innerHTML = on ? ICONS.pause : ICONS.play; b.setAttribute('aria-label', on ? 'Pause' : 'Play'); }
}

/* ---------- Which layers to reveal when a part / condition opens ---------- */
const PART_LAYERS = { pinna: ['outer'], canal: ['outer'], cavity: ['cavity'], cochlea: ['inner'], corti: ['inner'], vestibule: ['inner'], canals: ['inner'], nerve: ['nerve'], bone: ['bone'] };
for (const k in PART_LAYERS) PARTS[k].layers = PART_LAYERS[k];
for (const k in DISEASES) DISEASES[k].layers = [...(['presbycusis', 'nihl', 'meniere', 'otosclerosis'].includes(k) ? ['inner'] : k === 'media' ? ['cavity'] : ['wax', 'externa'].includes(k) ? ['outer'] : []), 'sound'];

/* ---------- Condition page: audiogram + listening simulator ---------- */
let vision = null; // { d, cv }
let agDirty = false;
function renderHearing() {
  if (!vision) return;
  const D = DISEASES[vision.d], s = state.mode === 'disease' ? state.severity : 0;
  const t = drawAudiogram(vision.cv, D, s, D.aid && state.aid && state.mode === 'disease');
  const use = D.aid && state.aid && state.mode === 'disease' ? thresholds(D, s, true) : t;
  const p = ptaOf(use);
  $('#ptaNum').innerHTML = `${Math.round(p)}<small>dB HL ${D.aid && state.aid && state.mode === 'disease' ? 'aided' : 'average'}</small>`;
  $('#ptaDeg').textContent = degreeOf(p);
  $('#mix').innerHTML = MIX.map(m => {
    const thr = Math.max(use[m.bi[0]], use[m.bi[1]]), margin = m.level - thr;
    const st = margin > 18 ? ['', 'Clear'] : margin > 0 ? ['faint', 'Faint'] : ['lost', 'Missed'];
    return `<div><b>${m.name}<em class="${st[0]}">${st[1]}</em></b><span>${m.band}</span></div>`;
  }).join('');
}
function diseaseExtras(D, key) {
  state.aid = false;
  return `
      ${D.aid ? `<div class="sec"><div class="box"><div class="tog" style="padding:0"><span class="sw-dot" style="--c:${D.c}"></span><label class="name" for="aidSw"><b>Hearing aid</b><br><span style="font-size:13px;color:var(--text2)">Behind-the-ear device boosts the lost pitches</span></label><span class="switch"><input type="checkbox" id="aidSw"><span></span></span></div></div></div>` : ''}
      <div class="sec"><h3>Hearing test · Audiogram</h3><div class="box">
        <div class="pta"><b id="ptaNum">–<small>dB HL</small></b><span id="ptaDeg"></span></div>
        <canvas class="audiogram" id="agCv" width="${AW * 2}" height="${AH2 * 2}" aria-label="Audiogram"></canvas>
        <div class="legend"><span><i class="dash" style="--lc:#30d158"></i>Healthy ear</span><span><i style="--lc:${D.c}"></i>${D.short || D.name}</span>${D.aid ? '<span id="lgAid" class="hidden"><i class="dash" style="--lc:#fff"></i>With hearing aid</span>' : ''}<span><i style="--lc:rgba(255,214,10,.5);height:8px"></i>Speech sounds</span></div>
        <div class="callout">${ICONS.info}<span>Each point is the quietest sound heard at that pitch. Anything <b>above</b> the line is too quiet to hear — including parts of the yellow speech “banana”. ${D.kind} loss.</span></div>
      </div></div>
      <div class="sec"><h3>How the patient hears</h3><div class="box">
        <div class="listen">
          <button class="play" id="playBtn" aria-label="Play">${ICONS.play}</button>
          <div class="seg" id="lisSeg"><div class="seg-thumb"></div><button data-v="h">Healthy</button><button data-v="d" class="on">${D.short || D.name}</button></div>
        </div>
        <div class="mix" id="mix"></div>
        <p class="v-cap">${D.lnote} Press play, then switch between the two to compare. Headphones recommended; keep the volume comfortable.</p>
      </div></div>`;
}
function diseaseMount(D, key) {
  vision = { d: key, cv: $('#agCv') };
  au.listen = 'd';
  const as = $('#aidSw'); if (as) as.addEventListener('change', () => { state.aid = as.checked; if (as.checked && state.mode !== 'disease') setMode('disease'); $('#lgAid').classList.toggle('hidden', !as.checked); agDirty = true; audioParams(); updateHUD(); });
  $('#playBtn').addEventListener('click', () => audioPlay(!au.playing));
  const ls = $('#lisSeg'); ls.style.setProperty('--c', D.c); ls.classList.add('dis');
  segInit(ls, v => { au.listen = v; ls.classList.toggle('dis', v === 'd'); audioParams(); if (!au.playing) audioPlay(true); });
}
function diseaseSync() { agDirty = true; audioParams(); }
function diseaseLeave() { if (au.playing) audioPlay(false); vision = null; }
function hudMetric(D) {
  const aided = D.aid && state.aid, p = Math.round(ptaOf(thresholds(D, state.severity, aided)));
  return `<span class="iop ${p > 40 ? 'high' : p > 25 ? 'warn' : ''}">${p} dB HL${aided ? ' · aided' : ''}</span>`;
}

/* ---------- Kit hooks ---------- */
function labelHidden(l, pos) {
  if (l.k !== 'pinna' && !['cochlea', 'corti', 'vestibule', 'canals', 'nerve'].includes(l.k) && pos.x > clipCur.x + 0.02) return true;
  if (l.k === 'pinna' && clipCur.x < 1) return true;
  return false;
}
function onLayer(k, on) { if (k === 'nerve' && !on) impPts.visible = false; }
function organHighlight() {}
function organInit() {
  const pitchRange = $('#pitchRange');
  const syncPitch = () => { pitchRange.style.setProperty('--p', pitchRange.value + '%'); state.freq = 125 * Math.pow(2, 6 * pitchRange.value / 100); $('#pitchVal').textContent = fmtHz(state.freq); };
  pitchRange.addEventListener('input', () => { syncPitch(); if (!state.layers.sound) setLayer('sound', true); });
  syncPitch();
}
function organFrame(dt, time) {
  boneMat.opacity = lerp(0.13, 0.5, smooth(0.3, 2.6, clipCur.z));
  updateDiseaseVisuals(time);
  updateSound(dt, time);
  if (vision && agDirty) { agDirty = false; renderHearing(); }
}
