/* =====================================================================
   Heart Atlas — organ module for the Atlas kit (see atlas-kit/README.md)
   Model space: x → patient's left (viewer's right), y → up, z → anterior.
   ===================================================================== */
const CONFIG = {
  id: 'heart', heroView: 'hero', introCut: 'none', resetCut: 'none', quizCut: 'section',
  defaultDisease: 'cad', glass: ['pericardium'], minorDist: 4.8,
  quizPool: ['ra', 'rv', 'la', 'lv', 'septum', 'tricuspid', 'mitral', 'aortic', 'aorta', 'pa', 'cavae', 'pv', 'coronary', 'conduction'],
  quizLayers: ['vessels', 'coronary', 'valves', 'conduction'],
  conditionGroups: [
    ['Blood supply & heart muscle', ['cad', 'failure', 'hcm']],
    ['Valves', ['as', 'mr']],
    ['Rhythm · Electrical system', ['afib', 'block']],
    ['Present at birth', ['vsd']],
  ],
  state: { hr: 72 },
};
const CUTS = { none: {}, section: { z: 0.02 }, valves: { y: 0.48 } };

/* ---------------------------------------------------------------------
   Content
   --------------------------------------------------------------------- */
const PARTS = {
  ra: { name: 'Right Atrium', group: 'Chambers', c: '#7d97ff', tag: 'Receives oxygen-poor blood from the body',
    about: `The upper right chamber. Its thin muscular wall collects oxygen-poor blood returning from the body through the superior and inferior venae cavae, and from the heart muscle itself through the coronary sinus. Its ear-shaped pouch is the right auricle.`,
    fn: `Acts as a reservoir while the ventricle is squeezing, then passes blood through the tricuspid valve into the right ventricle. Its wall holds the sinoatrial (SA) node — the heart’s natural pacemaker.`,
    clin: `Enlarges when pressure in the lungs or right ventricle is high. Atrial fibrillation and flutter involve the atria. Pacemaker leads are usually threaded through the right atrium.`,
    facts: [['≈ 2 mm', 'Wall thickness'], ['SA node', 'The pacemaker lives here'], ['2–6 mmHg', 'Pressure'], ['3', 'Main inflowing veins']],
    view: 'ra', cut: 'section' },
  rv: { name: 'Right Ventricle', group: 'Chambers', c: '#4f78ff', tag: 'Pumps blood to the lungs',
    about: `The lower right chamber, crescent-shaped in cross-section because it wraps around the left ventricle. Its wall is thinner than the left ventricle’s and lined with muscular ridges (trabeculae).`,
    fn: `Pumps oxygen-poor blood through the pulmonary valve into the pulmonary artery and lungs — a low-pressure circuit, so it needs far less force than the left side.`,
    clin: `Strains and enlarges with lung disease or a blood clot in the lungs (pulmonary embolism). Right-sided heart failure causes leg swelling and liver congestion.`,
    facts: [['3–5 mm', 'Wall thickness'], ['≈ 25 mmHg', 'Peak pressure'], ['Crescent', 'Cross-section shape'], ['Lungs', 'Destination']],
    view: 'rv', cut: 'section' },
  la: { name: 'Left Atrium', group: 'Chambers', c: '#ff7a88', tag: 'Receives oxygen-rich blood from the lungs', related: 'afib',
    about: `The upper left chamber, sitting at the back of the heart. Four pulmonary veins deliver freshly oxygenated blood into it. Its small finger-like pouch is the left atrial appendage.`,
    fn: `Collects blood from the lungs and empties it through the mitral valve into the left ventricle, adding a final “atrial kick” that tops up ventricular filling.`,
    clin: `Stretches with mitral valve disease and high blood pressure. In atrial fibrillation, blood can pool and clot in the left atrial appendage — a major cause of stroke.`,
    facts: [['4', 'Pulmonary veins'], ['≈ 20%', 'Filling from the atrial kick'], ['Appendage', 'Common clot site'], ['Posterior', 'Lies against the esophagus']],
    view: 'la', cut: 'section' },
  lv: { name: 'Left Ventricle', group: 'Chambers', c: '#ff3b55', tag: 'The main pumping chamber', related: 'failure',
    about: `The heart’s most powerful chamber, forming the apex. Its thick muscular wall squeezes with a wringing, twisting motion, ejecting oxygen-rich blood through the aortic valve to the whole body.`,
    fn: `Generates the pressure that drives blood around the body — about 120 mmHg with each beat at rest. It ejects about 55–70% of the blood it holds: the ejection fraction (EF).`,
    clin: `A heart attack damages its muscle; long-term high blood pressure thickens it; heart failure weakens or stiffens it. An echocardiogram measures its ejection fraction to track its strength.`,
    facts: [['8–12 mm', 'Wall thickness'], ['≈ 120 mmHg', 'Peak pressure'], ['55–70%', 'Normal EF'], ['≈ 70 mL', 'Pumped per beat']],
    view: 'lv', cut: 'section' },
  septum: { name: 'Septum', group: 'Chambers', c: '#c58cff', tag: 'The wall dividing left from right', related: 'vsd',
    about: `A muscular wall separating the right and left sides of the heart: the thin interatrial septum between the atria and the thick interventricular septum between the ventricles. The bundle of His and its branches run along it.`,
    fn: `Keeps oxygen-poor and oxygen-rich blood apart and contracts with the left ventricle, helping it pump. Before birth, a flap in the atrial septum (the foramen ovale) lets blood bypass the lungs.`,
    clin: `Holes in it — atrial or ventricular septal defects — are among the most common heart defects at birth. It can thicken abnormally in hypertrophic cardiomyopathy.`,
    facts: [['2', 'Parts: atrial & ventricular'], ['≈ 1 cm', 'Ventricular septum'], ['Bundle of His', 'Runs along it'], ['Foramen ovale', 'Closes after birth']],
    view: 'septum', cut: 'section' },
  tricuspid: { name: 'Tricuspid Valve', group: 'Valves', c: '#a9c4ff', tag: 'Right atrium → right ventricle',
    about: `Three thin leaflets between the right atrium and right ventricle. Fine cords (chordae tendineae) tether the leaflets to papillary muscles in the ventricle wall.`,
    fn: `Opens to let blood fill the right ventricle, then snaps shut as the ventricle contracts so blood can’t flow backward. Its closure is part of the first heart sound, “lub”.`,
    clin: `Leaks (regurgitation) when the right ventricle enlarges. Infection of the valve (endocarditis) is linked to injected drug use.`,
    facts: [['3', 'Leaflets'], ['≈ 10 cm²', 'Opening area'], ['Chordae', 'Stop it flipping back'], ['“Lub”', 'Closure sound']],
    view: 'tricuspid', cut: 'section', layers: ['valves'] },
  pulmonic: { name: 'Pulmonary Valve', group: 'Valves', c: '#b9a9ff', tag: 'Right ventricle → pulmonary artery',
    about: `Three half-moon (semilunar) cusps at the exit of the right ventricle, at the base of the pulmonary artery.`,
    fn: `Opens as the right ventricle squeezes, sending blood to the lungs, and closes as it relaxes to stop backflow — contributing to the second heart sound, “dub”.`,
    clin: `Pulmonary stenosis (narrowing) is usually present from birth and can often be widened with a balloon. The valve can be replaced through a catheter.`,
    facts: [['3', 'Semilunar cusps'], ['“Dub”', 'Closure sound'], ['No chordae', 'Its cup shape keeps it shut'], ['Balloon', 'Common fix for stenosis']],
    view: 'valves', cut: 'valves', layers: ['valves'] },
  mitral: { name: 'Mitral Valve', group: 'Valves', c: '#ffd2a8', tag: 'Left atrium → left ventricle', related: 'mr',
    about: `The only valve with two leaflets — named for its resemblance to a bishop’s mitre. Strong chordae tendineae anchor it to two papillary muscles in the left ventricle.`,
    fn: `Opens to fill the left ventricle and seals against high pressure during each contraction. Its closure is the loudest part of “lub”.`,
    clin: `Can leak (mitral regurgitation), bulge backward (prolapse) or narrow after rheumatic fever (mitral stenosis). It can be repaired surgically or with a clip delivered by catheter.`,
    facts: [['2', 'Leaflets'], ['4–6 cm²', 'Opening area'], ['≈ 2–3%', 'People with prolapse'], ['Repair', 'Preferred to replacement']],
    view: 'mitral', cut: 'section', layers: ['valves'] },
  aortic: { name: 'Aortic Valve', group: 'Valves', c: '#ffe28a', tag: 'Left ventricle → aorta', related: 'as',
    about: `Three semilunar cusps at the outlet of the left ventricle. Just above them, the coronary arteries branch off the aorta to feed the heart itself.`,
    fn: `Opens wide as the left ventricle ejects blood into the aorta and closes as it relaxes, holding back the high pressure in the aorta. Its closure is the main part of “dub”.`,
    clin: `Stiffens and narrows with age and calcium build-up (aortic stenosis). About 1–2% of people are born with only two cusps (a bicuspid valve), which tends to wear out earlier.`,
    facts: [['3', 'Cusps'], ['3–4 cm²', 'Opening area'], ['1–2%', 'Born bicuspid'], ['TAVR', 'Catheter valve replacement']],
    view: 'aortic', cut: 'section', layers: ['valves'] },
  aorta: { name: 'Aorta', group: 'Great vessels', c: '#ff5a64', tag: 'The body’s main artery',
    about: `The largest artery, about 2.5 cm across. It rises from the left ventricle, arches over the heart giving off branches to the head and arms, then descends through the chest and abdomen.`,
    fn: `Carries oxygen-rich blood to the entire body. Its elastic wall stretches with each beat and recoils between beats, smoothing the flow.`,
    clin: `High blood pressure and atherosclerosis weaken it, leading to bulges (aneurysms) or tears (dissection) — emergencies that need urgent care.`,
    facts: [['≈ 2.5 cm', 'Diameter'], ['3', 'Arch branches'], ['≈ 30 cm', 'Length to the pelvis'], ['Elastic', 'Wall type']],
    view: 'aorta', cut: null, layers: ['vessels'] },
  pa: { name: 'Pulmonary Artery', group: 'Great vessels', c: '#6f8dff', tag: 'Carries blood to the lungs',
    about: `A short, wide trunk leaving the right ventricle that divides into right and left pulmonary arteries, one for each lung. It is the only artery in adults that carries oxygen-poor blood.`,
    fn: `Delivers blood to the lungs, where it releases carbon dioxide and picks up oxygen.`,
    clin: `A blood clot lodging here (pulmonary embolism) is life-threatening. High pressure in this circuit — pulmonary hypertension — strains the right ventricle.`,
    facts: [['≈ 5 cm', 'Trunk length'], ['2', 'Branches'], ['Oxygen-poor', 'Blood carried'], ['≈ 25/10', 'Pressure (mmHg)']],
    view: 'pa', cut: null, layers: ['vessels'] },
  cavae: { name: 'Venae Cavae', group: 'Great vessels', c: '#5873e0', tag: 'Return blood from the body',
    about: `Two large veins. The superior vena cava drains the head, neck and arms; the inferior vena cava drains everything below the diaphragm. Both empty into the right atrium.`,
    fn: `Return oxygen-poor blood to the heart at low pressure. Breathing in lowers the pressure in the chest and helps draw blood back.`,
    clin: `Central IV lines are threaded into the superior vena cava. A tumor pressing on it causes swelling of the face and arms (SVC syndrome).`,
    facts: [['2', 'Main veins'], ['Largest', 'Veins in the body'], ['Valveless', 'Where they enter'], ['Low', 'Pressure']],
    view: 'cavae', cut: null, layers: ['vessels'] },
  pv: { name: 'Pulmonary Veins', group: 'Great vessels', c: '#ff8590', tag: 'Return oxygen-rich blood from the lungs',
    about: `Usually four veins — two from each lung — that open into the back of the left atrium. They are the only veins that carry oxygen-rich blood.`,
    fn: `Bring freshly oxygenated blood from the lungs to the left side of the heart.`,
    clin: `Stray electrical triggers in their muscular sleeves often start atrial fibrillation. Catheter ablation electrically isolates them to treat it.`,
    facts: [['4', 'Usual number'], ['Oxygen-rich', 'Blood carried'], ['AFib', 'Common trigger site'], ['Ablation', 'Isolates them']],
    view: 'pv', cut: null, layers: ['vessels'] },
  coronary: { name: 'Coronary Arteries', group: 'Supply & signals', c: '#ff4d4d', tag: 'The heart’s own blood supply', related: 'cad',
    about: `The right and left coronary arteries arise just above the aortic valve and run in grooves on the heart’s surface, cushioned by fat. The left divides into the left anterior descending (LAD) and circumflex arteries.`,
    fn: `Feed the hard-working heart muscle with oxygen. Unlike other organs, the heart muscle receives most of its blood between beats, when the squeezing muscle relaxes — watch the dots surge in time.`,
    clin: `Fatty plaques narrow them (coronary artery disease), causing chest pain. A sudden blockage causes a heart attack. Stents and bypass surgery restore flow.`,
    facts: [['2', 'Main arteries'], ['≈ 5%', 'Of the heart’s output'], ['Between beats', 'When most flow occurs'], ['LAD', '“Widow-maker” when blocked']],
    view: 'coronary', cut: null, layers: ['coronary'] },
  conduction: { name: 'Conduction System', group: 'Supply & signals', c: '#ffd60a', tag: 'The heart’s electrical wiring', related: 'block',
    about: `Specialized muscle cells that create and carry electrical impulses: the sinoatrial (SA) node, the atrioventricular (AV) node, the bundle of His, the right and left bundle branches, and the Purkinje fibers.`,
    fn: `The SA node fires 60–100 times a minute. The impulse spreads across the atria, pauses briefly in the AV node so the ventricles can fill, then races down the septum and through the Purkinje fibers so the ventricles contract from the apex upward.`,
    clin: `Faults cause slow, fast or irregular rhythms. An ECG records this electrical activity; a pacemaker takes over when the system fails.`,
    facts: [['60–100', 'SA node rate (bpm)'], ['≈ 0.1 s', 'AV node delay'], ['ECG', 'Records it'], ['Pacemaker', 'Backup when it fails']],
    view: 'conduction', cut: 'section', layers: ['conduction'] },
  pericardium: { name: 'Pericardium', group: 'Supply & signals', c: '#f2d7d0', tag: 'The protective sac around the heart',
    about: `A tough, two-layered sac enclosing the heart and the roots of the great vessels. A thin film of fluid between its layers lets the heart beat without friction. Shown as a frosted shell.`,
    fn: `Anchors the heart in the chest, limits sudden over-stretching and acts as a barrier against infection.`,
    clin: `Inflammation (pericarditis) causes sharp chest pain that eases when leaning forward. Fluid building up quickly (tamponade) squeezes the heart and is an emergency.`,
    facts: [['2', 'Layers'], ['15–50 mL', 'Normal fluid'], ['Pericarditis', 'Inflammation'], ['Tamponade', 'Emergency compression']],
    view: 'hero', cut: null, layers: ['pericardium'] },
};

const DISEASES = {
  cad: { name: 'Coronary Artery Disease', short: 'CAD · Heart attack', c: '#ff453a', part: 'coronary', where: 'Coronary arteries', tag: 'Plaque narrows the heart’s own arteries',
    stages: ['Narrowing', 'Angina', 'Heart attack'],
    overview: `Cholesterol-rich plaque builds up inside the coronary arteries (atherosclerosis), narrowing them. At first the muscle gets enough blood at rest but not during exertion, causing chest pain — angina. If a plaque ruptures, a clot can suddenly block the artery: a heart attack (myocardial infarction). The muscle it feeds starts to die within minutes.`,
    model: ['A yellow plaque grows inside the left anterior descending artery', 'Blood flow beyond the plaque slows, then stops', 'The starved front wall of the left ventricle darkens and stops moving', 'The ECG shows ST depression with angina, then ST elevation in a heart attack'],
    symptoms: ['Chest pressure or pain', 'Pain spreading to arm, jaw or back', 'Shortness of breath', 'Cold sweat', 'Nausea', 'Unusual fatigue (common in women)'],
    risks: ['Smoking', 'High blood pressure', 'High LDL cholesterol', 'Diabetes', 'Family history', 'Inactivity & obesity'],
    treatment: `A heart attack is an emergency — call your local emergency number. Opening the artery quickly with a stent (angioplasty) or clot-dissolving drugs saves muscle: “time is muscle.” Long-term care includes aspirin, statins, blood pressure control, quitting smoking, cardiac rehabilitation and, for some people, bypass surgery.`,
    facts: [['#1', 'Cause of death worldwide'], ['90 min', 'Target to reopen the artery']],
    ecg: 'Watch the stretch just after each spike (the ST segment): it sags below the baseline with angina and rises in a “tombstone” hump during a heart attack.',
    sounds: ['S1 “lub”', 'S2 “dub”', 'S4 — a soft thud just before “lub” when the damaged wall stiffens'],
    lnote: 'Often normal at rest; after a heart attack a soft extra sound (S4) can appear just before each beat.',
    view: 'coronary', cut: 'none', layers: ['coronary'] },
  failure: { name: 'Heart Failure', short: 'Heart failure', c: '#ff9f0a', part: 'lv', where: 'Left ventricle', tag: 'A weakened heart can’t pump enough blood',
    stages: ['Mild', 'Moderate', 'Severe'],
    overview: `In heart failure the heart can’t pump as well as the body needs. In the common “reduced ejection fraction” form shown here — dilated cardiomyopathy — the left ventricle stretches, its walls thin and each squeeze ejects less blood. Fluid backs up into the lungs and the body.`,
    model: ['The ventricles balloon and their walls thin', 'Each contraction weakens — the ejection fraction falls', 'The heart beats faster to compensate', 'A third heart sound (S3) appears as blood rushes into the overfilled ventricle'],
    symptoms: ['Breathlessness, worse lying flat', 'Swollen ankles & legs', 'Fatigue', 'Rapid weight gain from fluid', 'Persistent cough', 'Fast heartbeat'],
    risks: ['Previous heart attack', 'High blood pressure', 'Valve disease', 'Diabetes', 'Alcohol misuse', 'Some chemotherapy & viral infections'],
    treatment: `Medicines such as ARNIs or ACE inhibitors, beta-blockers, mineralocorticoid antagonists and SGLT2 inhibitors help the heart work better and prolong life. Diuretics remove excess fluid. Some people need implanted devices (defibrillators or resynchronization pacemakers), and advanced cases may need a heart pump or transplant.`,
    facts: [['≈ 64 million', 'People affected worldwide'], ['< 40%', 'EF in reduced-EF failure']],
    ecg: 'A faster rate with smaller spikes; at severe stages the spikes widen as the stretched bundle branches conduct slowly.',
    sounds: ['S1 “lub”', 'S2 “dub”', 'S3 gallop — a low thud just after “dub”'],
    lnote: 'Listen for the gallop: lub-dub-ta, lub-dub-ta.',
    view: 'chambers', cut: 'section', layers: ['blood'] },
  hcm: { name: 'Hypertrophic Cardiomyopathy', short: 'HCM', c: '#bf5af2', part: 'septum', where: 'Septum & left ventricle', tag: 'Abnormally thick heart muscle',
    stages: ['Mild', 'Moderate', 'Severe'],
    overview: `An inherited condition in which the heart muscle — especially the septum — grows abnormally thick. The left ventricle becomes small and stiff and fills poorly, and in some people the bulging septum obstructs blood leaving the heart. It is a leading cause of sudden cardiac death in young athletes.`,
    model: ['The septum and left ventricular wall thicken', 'The left ventricular cavity shrinks', 'Blood squeezes out through a narrowed outflow tract', 'The ECG shows very tall spikes and deep, inverted T waves'],
    symptoms: ['Chest pain on exertion', 'Breathlessness', 'Fainting during exercise', 'Palpitations', 'Often no symptoms'],
    risks: ['Family history (genetic)', 'About 1 in 500 people', 'Any age, including teens & athletes'],
    treatment: `Beta-blockers or calcium-channel blockers relax the heart, and newer myosin inhibitors reduce excess contraction. Obstruction can be relieved by surgery (septal myectomy) or alcohol septal ablation. People at high risk receive an implantable defibrillator. Close relatives should be screened.`,
    facts: [['≈ 1 in 500', 'People affected'], ['Genetic', 'Usually inherited']],
    ecg: 'Huge spikes from the thickened muscle, followed by deep, inverted T waves.',
    sounds: ['S1 “lub”', 'S2 “dub”', 'Harsh murmur between them', 'S4 from the stiff ventricle'],
    lnote: 'A rough “whoosh” between lub and dub as blood squeezes past the thick septum.',
    view: 'septum', cut: 'section', layers: ['blood'] },
  as: { name: 'Aortic Stenosis', short: 'Aortic stenosis', c: '#ffd60a', part: 'aortic', where: 'Aortic valve', tag: 'A stiff, narrowed aortic valve',
    stages: ['Mild', 'Moderate', 'Severe'],
    overview: `Calcium builds up on the aortic valve cusps with age, making them stiff so the valve no longer opens fully. The left ventricle must push harder to force blood through the narrow opening, and its wall thickens in response. Once symptoms begin, severe aortic stenosis needs valve replacement.`,
    model: ['The aortic cusps thicken and calcify', 'The valve opens only partway', 'A fast, turbulent jet shoots into the aorta', 'The left ventricle wall thickens from the extra work'],
    symptoms: ['Breathlessness on exertion', 'Chest pain (angina)', 'Dizziness or fainting', 'Fatigue', 'Reduced exercise tolerance'],
    risks: ['Age over 65', 'Bicuspid (two-cusp) valve', 'Past rheumatic fever', 'Chronic kidney disease', 'Atherosclerosis risk factors'],
    treatment: `No medicine reverses it. Severe, symptomatic stenosis is treated by replacing the valve — with open-heart surgery (SAVR) or through a catheter from the leg (TAVR). Regular echocardiograms monitor milder cases.`,
    facts: [['≈ 2–4%', 'Adults over 75'], ['TAVR', 'Minimally invasive fix']],
    ecg: 'Spikes grow taller as the left ventricle thickens, and the T waves flatten or flip (a “strain” pattern).',
    sounds: ['S1 “lub”', 'Diamond-shaped murmur that swells and fades', 'Soft “dub” when severe'],
    lnote: 'The murmur swells and fades between lub and dub — a crescendo–decrescendo “diamond”.',
    view: 'valves', cut: 'valves', layers: ['valves', 'blood'] },
  mr: { name: 'Mitral Regurgitation', short: 'Mitral leak', c: '#ff8a5c', part: 'mitral', where: 'Mitral valve', tag: 'A leaky valve lets blood flow backward',
    stages: ['Mild', 'Moderate', 'Severe'],
    overview: `When the mitral leaflets don’t seal — because they are floppy (prolapse), the chordae have torn, or the ventricle has stretched — part of each heartbeat squirts backward into the left atrium instead of forward into the aorta. Over time the left atrium and ventricle enlarge to handle the extra volume.`,
    model: ['The mitral leaflets bulge back toward the atrium and fail to meet', 'A backward jet sprays into the left atrium with every beat', 'The left atrium enlarges', 'A blowing murmur fills the whole contraction'],
    symptoms: ['Breathlessness', 'Fatigue', 'Palpitations', 'Swollen feet', 'Often none when mild'],
    risks: ['Mitral valve prolapse', 'Previous heart attack', 'Heart failure', 'Endocarditis', 'Rheumatic heart disease', 'Age'],
    treatment: `Mild leaks just need monitoring. Severe leaks are fixed by surgical repair (preferred) or replacement, or with a clip delivered by catheter for people at high surgical risk. Medicines treat symptoms and any heart failure.`,
    facts: [['Very common', 'Valve problem in adults'], ['Repair', 'Usually better than replacement']],
    ecg: 'Broad, double-humped P waves (“P mitrale”) appear as the left atrium stretches; atrial fibrillation can follow.',
    sounds: ['Softer S1', 'Steady blowing murmur from lub to dub', 'S2 “dub”'],
    lnote: 'A steady blowing “shhh” that lasts all the way from lub to dub.',
    view: 'mitral', cut: 'section', layers: ['valves', 'blood'] },
  afib: { name: 'Atrial Fibrillation', short: 'AFib', c: '#30d158', part: 'la', where: 'Atria', tag: 'Chaotic electrical activity in the atria',
    stages: ['Occasional', 'Persistent', 'Permanent'],
    overview: `Instead of one orderly impulse from the SA node, hundreds of chaotic signals — often starting in the pulmonary veins — fire across the atria. The atria quiver rather than squeeze, and the AV node lets impulses through at random, so the heartbeat becomes irregular and often fast. Stagnant blood in the left atrial appendage can clot and travel to the brain.`,
    model: ['Random electrical sparks flicker across both atria', 'The atria quiver instead of contracting', 'The ventricles beat irregularly — no two gaps are equal', 'A clot can form in the left atrial appendage'],
    symptoms: ['Palpitations or fluttering', 'Irregular pulse', 'Breathlessness', 'Fatigue', 'Dizziness', 'Often no symptoms'],
    risks: ['Age', 'High blood pressure', 'Heart failure & valve disease', 'Obesity & sleep apnea', 'Alcohol', 'Thyroid disease'],
    treatment: `Blood thinners (anticoagulants) cut the stroke risk by about two-thirds. Rate-control medicines slow the heart; rhythm control uses medicines, electrical cardioversion or catheter ablation to restore a normal rhythm. Managing blood pressure, weight, alcohol and sleep apnea reduces episodes.`,
    facts: [['≈ 5×', 'Higher stroke risk'], ['≈ 1 in 3', 'Lifetime risk after 55']],
    ecg: 'No P waves — just a wavy, quivering baseline — and spikes at irregular intervals (“irregularly irregular”).',
    sounds: ['S1 that changes loudness', 'S2 “dub”', 'Irregular rhythm'],
    lnote: 'The beat stumbles: the gaps between beats never repeat.',
    view: 'atria', cut: 'section', layers: ['conduction'] },
  block: { name: 'Heart Block', short: 'AV block', c: '#64d2ff', part: 'conduction', where: 'AV node', tag: 'Signals are delayed or blocked on their way to the ventricles',
    stages: ['1st degree', '2nd degree', '3rd degree'],
    overview: `The electrical signal from the atria is slowed or stopped at the AV node or below. In first-degree block every signal gets through, just late. In second-degree block some signals fail, so beats are dropped. In third-degree (complete) block none get through, and a slow backup pacemaker in the ventricles takes over.`,
    model: ['The pause at the AV node lengthens', 'Some atrial impulses stop dead — the ventricles skip a beat', 'In complete block, atria and ventricles beat independently', 'A slow, wide “escape” rhythm keeps the ventricles going'],
    symptoms: ['Often none (1st degree)', 'Dizziness', 'Fainting', 'Fatigue', 'Breathlessness', 'Slow pulse'],
    risks: ['Aging of the conduction system', 'Heart attack', 'Some medicines (beta-blockers, digoxin)', 'Lyme disease', 'Heart surgery', 'Congenital'],
    treatment: `First-degree block usually needs no treatment, and medicines that slow conduction may be stopped. Symptomatic second-degree block and complete heart block are treated with a permanent pacemaker, which senses the atria and paces the ventricles.`,
    facts: [['≤ 0.2 s', 'Normal PR interval'], ['Pacemaker', 'Treatment for complete block']],
    ecg: 'Track the gap from each small P wave to the next spike (the PR interval): it lengthens, then P waves appear with no spike after them, and finally P waves and spikes march independently.',
    sounds: ['S1 that varies in loudness', 'S2 “dub”', 'Slow or skipped beats'],
    lnote: 'Listen for skipped beats and, in complete block, a very slow rate.',
    view: 'conduction', cut: 'section', layers: ['conduction'] },
  vsd: { name: 'Ventricular Septal Defect', short: 'VSD', c: '#ff375f', part: 'septum', where: 'Ventricular septum', tag: 'A hole between the ventricles',
    stages: ['Small', 'Moderate', 'Large'],
    overview: `The most common heart defect present at birth: a hole in the wall between the two ventricles. Because pressure is higher on the left, blood shunts from the left ventricle into the right with each beat, sending extra blood to the lungs. Small holes often close on their own; large ones overload the heart and lungs.`,
    model: ['A hole opens in the ventricular septum', 'Oxygen-rich blood jets from left to right with each contraction', 'The right ventricle and lungs receive extra blood', 'A loud, harsh murmur fills the contraction'],
    symptoms: ['Loud murmur (often the only sign)', 'Fast breathing in infants', 'Poor feeding & weight gain', 'Sweating with feeds', 'Frequent chest infections'],
    risks: ['Genetic syndromes (e.g., Down syndrome)', 'Family history', 'Infection or alcohol during pregnancy'],
    treatment: `Many small defects close by themselves in early childhood. Medicines help babies with heart-failure symptoms, and larger holes are closed with a patch during open-heart surgery or with a device placed by catheter. Follow-up is usually lifelong.`,
    facts: [['≈ 1 in 300', 'Babies born with one'], ['Many', 'Small holes close on their own']],
    ecg: 'Often normal; large defects show tall spikes from both overloaded ventricles.',
    sounds: ['S1 “lub”', 'Loud, harsh murmur from lub to dub', 'S2 “dub”'],
    lnote: 'Small holes are the loudest — a harsh rush through each contraction.',
    view: 'septum', cut: 'section', layers: ['blood'] },
};

const GROUPS = [
  ['Chambers', ['ra', 'rv', 'la', 'lv', 'septum']],
  ['Valves', ['tricuspid', 'pulmonic', 'mitral', 'aortic']],
  ['Great vessels', ['aorta', 'pa', 'cavae', 'pv']],
  ['Supply & signals', ['coronary', 'conduction', 'pericardium']],
];

const VIEWS = {
  hero: { p: [1.5, 0.9, 6.6], t: [0.1, -0.18, 0] },
  chambers: { p: [0.35, 0.25, 5.4], t: [0.06, -0.22, 0] },
  ra: { p: [-1.3, 0.75, 3.4], t: [-0.62, 0.22, 0] },
  rv: { p: [-0.7, -0.4, 3.5], t: [-0.25, -0.45, 0] },
  la: { p: [1.2, 1.0, 3.3], t: [0.4, 0.38, -0.1] },
  lv: { p: [1.6, -0.5, 3.4], t: [0.62, -0.55, 0] },
  septum: { p: [0.4, -0.1, 4.4], t: [0.15, -0.4, 0] },
  atria: { p: [0.2, 0.95, 4.6], t: [-0.1, 0.28, -0.05] },
  tricuspid: { p: [-1.2, 0.55, 3.4], t: [-0.45, -0.05, 0.0] },
  mitral: { p: [1.3, 0.6, 3.4], t: [0.48, 0.0, -0.05] },
  aortic: { p: [0.4, 0.85, 3.5], t: [0.0, 0.12, 0.02] },
  valves: { p: [0.1, 3.0, 1.45], t: [0.0, 0.1, 0.05] },
  aorta: { p: [2.2, 1.8, 4.0], t: [0.2, 0.8, -0.3] },
  pa: { p: [0.9, 1.6, 4.2], t: [0.3, 0.75, 0.1] },
  cavae: { p: [-3.6, 0.5, 2.2], t: [-0.62, 0.05, -0.2] },
  pv: { p: [0.6, 1.2, -4.8], t: [0.2, 0.38, -0.45] },
  coronary: { p: [1.0, 0.4, 5.2], t: [0.2, -0.3, 0.2] },
  conduction: { p: [0.0, 0.2, 4.4], t: [-0.05, -0.25, 0] },
};

const LAYERS = [
  ['pericardium', 'Pericardium', '#f2d7d0', false], ['vessels', 'Great vessels', '#ff5a64', true], ['coronary', 'Coronary arteries', '#ff4d4d', true],
  ['valves', 'Valves', '#f4e9d8', true], ['conduction', 'Electrical system', '#ffd60a', true], ['blood', 'Blood flow', '#6f8dff', true],
];

Object.assign(ICONS.d, {
  cad: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M2.5 8.5h19M2.5 15.5h19"/><path d="M8 8.5c1.2 3 6.8 3 8 0Z" fill="currentColor" opacity=".6"/><path d="M8 15.5c1.2-1.6 6.8-1.6 8 0" opacity=".6"/></svg>',
  failure: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10Z"/><path d="M12 10v5.5M9.6 13.3 12 15.6l2.4-2.3"/></svg>',
  hcm: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10Z"/><path d="M12 15.6s-2.6-1.6-2.6-3.9a1.5 1.5 0 0 1 2.6-.9 1.5 1.5 0 0 1 2.6.9c0 2.3-2.6 3.9-2.6 3.9Z" fill="currentColor" opacity=".55"/></svg>',
  as: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 10V3.5M13.8 13l5.6 3.2M10.2 13l-5.6 3.2"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/></svg>',
  mr: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 12h6.3M14.2 12h6.3"/><path d="M9.8 12c0 2.4.9 4.5 2.2 6M14.2 12c0 2.4-.9 4.5-2.2 6"/><path d="M12 10.5V3.5M9.6 6 12 3.5 14.4 6"/></svg>',
  afib: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 13.5 4 12l1.3 2 1.4-2.5 1.3 2 1.2-1.5L11 6l2 12 1.5-5 1.3 1.6 1.3-2 1.3 2 1.3-1.6 1.8 1.1"/></svg>',
  block: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 13h2.5l1.4-2.5 1.4 2.5H10"/><path d="M14 13h1.2l1.5-7 1.6 11 1.2-4h2"/><path d="M12 7.5v11" stroke-dasharray="1.6 1.8"/></svg>',
  vsd: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="4.5"/><path d="M12 5v4.6M12 14.4V19"/><path d="M9.6 12h4.8M13 10.6 14.4 12 13 13.4"/></svg>',
});

/* ---------------------------------------------------------------------
   Signed-distance shapes. The myocardium is one implicit solid:
   smooth union of oriented, tapered ellipsoids ("eggs") minus their
   cavities, meshed with surface nets. Conditions that reshape the muscle
   rebuild it.
   Scale: 1 unit ≈ 5 cm. Proportions follow adult reference values:
   LV wall ≈ 1 cm, RV wall ≈ 4 mm, atrial wall ≈ 2 mm, aorta ≈ 3 cm,
   pulmonary trunk ≈ 2.5 cm, cavae ≈ 2 cm, valve rings 2.2–3.5 cm.
   The long axis runs from the base (back, right, up) to the apex
   (front, left, down); the right ventricle wraps the front of the left
   one as a crescent; the atria sit behind and above, smaller than the
   ventricles, with ear-like auricles hugging the great arteries.
   --------------------------------------------------------------------- */
const nrm = (x, y, z) => V3(x, y, z).normalize();
function egg(c, axis, r, t = 0, hint = V3(0, 0, 1)) { // r = [rx, ry (along axis), rz]
  const ey = axis.clone().normalize(), ex = new THREE.Vector3().crossVectors(ey, hint).normalize(), ez = new THREE.Vector3().crossVectors(ex, ey);
  const C = c.isVector3 ? c : V3(...c);
  return { cx: C.x, cy: C.y, cz: C.z, rx: r[0], ry: r[1], rz: r[2], t, ex, ey, ez };
}
function sdE(e, x, y, z) {
  const qx = x - e.cx, qy = y - e.cy, qz = z - e.cz;
  const lx = qx * e.ex.x + qy * e.ex.y + qz * e.ex.z, ly = qx * e.ey.x + qy * e.ey.y + qz * e.ey.z, lz = qx * e.ez.x + qy * e.ez.y + qz * e.ez.z;
  const f = 1 + e.t * clamp(ly / e.ry, -1, 1), rx = e.rx * f, rz = e.rz * f;
  const ax = lx / rx, ay = ly / e.ry, az = lz / rz;
  const k0 = Math.sqrt(ax * ax + ay * ay + az * az);
  const bx = ax / rx, by = ay / e.ry, bz = az / rz;
  const k1 = Math.sqrt(bx * bx + by * by + bz * bz);
  return (k1 < 1e-9 ? -Math.min(rx, e.ry, rz) : k0 * (k0 - 1) / k1) - (e.off || 0);
}
function ellPoint(e, u, phi, scale = 1) { // u ∈ [-1,1] along the local long (y) axis; phi around it (0 = +x, π/2 = +z)
  const f = 1 + e.t * u, s = Math.sqrt(Math.max(0, 1 - u * u)) * scale;
  const lx = e.rx * f * s * Math.cos(phi), ly = e.ry * u * scale, lz = e.rz * f * s * Math.sin(phi);
  return V3(e.cx, e.cy, e.cz).addScaledVector(e.ex, lx).addScaledVector(e.ey, ly).addScaledVector(e.ez, lz);
}
function cap(a, b, r) { a = a.isVector3 ? a.toArray() : a; b = b.isVector3 ? b.toArray() : b; const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2]; return { ax: a[0], ay: a[1], az: a[2], bx, by, bz, inv: 1 / (bx * bx + by * by + bz * bz), r }; }
function sdC(c, x, y, z) {
  const px = x - c.ax, py = y - c.ay, pz = z - c.az;
  const h = clamp((px * c.bx + py * c.by + pz * c.bz) * c.inv, 0, 1);
  const dx = px - c.bx * h, dy = py - c.by * h, dz = pz - c.bz * h;
  return Math.sqrt(dx * dx + dy * dy + dz * dz) - c.r;
}
function smin(a, b, k) { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; }
function smax(a, b, k) { return -smin(-a, -b, k); }
const plane = (P, n) => ({ n, w: n.dot(P) });
const sdP = (pl, x, y, z) => pl.n.x * x + pl.n.y * y + pl.n.z * z - pl.w;

/* Frame and key landmarks */
const DL = nrm(0.42, -0.84, 0.26);                 // long axis, base → apex
const BL = V3(0.24, 0.06, -0.08);                  // centre of the left ventricular base (valve plane)
const SEP = (() => { const v = V3(-0.75, 0.1, 0.65); return v.addScaledVector(DL, -v.dot(DL)).normalize(); })(); // LV → RV, across the septum
const SEP2 = new THREE.Vector3().crossVectors(DL, SEP); // completes the frame (points back, right and down)
const axisPt = s => BL.clone().addScaledVector(DL, s);
const BASE = plane(BL, DL.clone().negate());       // > 0 above the valve plane (atria), < 0 below (ventricles)
const MIT_C = V3(0.46, 0.04, -0.16), TRI_C = V3(-0.46, 0.0, 0.1), AO_C = V3(0.0, 0.14, 0.06), PUL_C = V3(0.22, 0.4, 0.46);
const RV_APEX = axisPt(1.18).addScaledVector(SEP, 0.52);
const DR = RV_APEX.clone().sub(TRI_C).normalize();  // right ventricular inflow axis
const RA_C = V3(-0.76, 0.24, -0.06), LA_C = V3(0.3, 0.42, -0.2);
const INF_A = V3(0.04, -0.25, 0.52);                // right ventricular outflow (infundibulum) → pulmonary valve
const LVOT_A = axisPt(0.42).addScaledVector(SEP, 0.12);
const VSD_AT = t => axisPt(0.34).setZ(CUTS.section.z - 0.05).addScaledVector(V3(SEP.x, SEP.y, 0).normalize(), t);

const GEO0 = { lvDil: 0, rvDil: 0, laDil: 0, hcm: 0, vsd: 0 };
function heartShape(g) {
  const la = 1 + 0.22 * g.laDil, dl = 1 + 0.12 * g.lvDil, dc = 1 + 0.28 * g.lvDil, h = g.hcm, rv = 1 + 0.16 * g.rvDil;
  const S = { g };
  const laC = LA_C.clone().add(V3(0.05, 0, -0.04).multiplyScalar(g.laDil));
  // ventricles
  S.LVo = egg(axisPt(0.6 + 0.04 * g.lvDil), DL.clone().negate(), [0.68 * dl * (1 + 0.06 * h), 1.15 * (1 + 0.06 * g.lvDil), 0.68 * dl * (1 + 0.06 * h)], 0.22 * (1 - 0.5 * g.lvDil), SEP);
  S.LVc = egg(axisPt(0.6 + 0.05 * g.lvDil + 0.06 * h).addScaledVector(SEP, -0.07 * h), DL.clone().negate(), [0.46 * dc * (1 - 0.42 * h), 1.0 * (1 + 0.1 * g.lvDil) * (1 - 0.2 * h), 0.46 * dc * (1 - 0.42 * h)], 0.15 * (1 - 0.6 * g.lvDil), SEP);
  S.RVe = egg(TRI_C.clone().lerp(RV_APEX, 0.55).addScaledVector(SEP, 0.04 * g.rvDil), DR.clone().negate(), [0.66 * rv, 0.94 * (1 + 0.05 * g.rvDil), 0.45 * rv], 0.32, SEP);
  S.LVpl = plane(BL, DL.clone().negate());
  S.RVpl = plane(TRI_C.clone().addScaledVector(DR, 0.02), DR.clone().negate());
  S.INF = cap(INF_A, PUL_C, 0.22);
  S.LVOT = cap(LVOT_A, AO_C, 0.17 * (1 - 0.45 * h));
  // atria and auricles
  S.RAc = egg(RA_C, nrm(0.1, 1, 0.12), [0.3, 0.52, 0.36], 0.08);
  S.LAc = egg(laC, V3(0, 1, 0), [0.48 * la, 0.3 * la, 0.3 * la], 0);
  S.RAAc = egg(V3(-0.5, 0.44, 0.32), nrm(0.7, 0.22, 0.45), [0.16, 0.21, 0.065], -0.35, nrm(-0.3, 0.2, 0.9));
  S.LAAc = egg(V3(0.68 + 0.06 * g.laDil, 0.42, -0.04), nrm(0.05, -0.22, 1), [0.13, 0.23, 0.065], -0.35, nrm(1, 0.35, 0));
  const shell = (e, w) => ({ ...e, off: w });
  S.RAo = shell(S.RAc, 0.07); S.LAo = shell(S.LAc, 0.07); S.RAAo = shell(S.RAAc, 0.06); S.LAAo = shell(S.LAAc, 0.06);
  S.RVo = shell(S.RVe, 0.08);
  S.caps = [
    cap(V3(-0.64, 0.42, 0.16), V3(-0.5, 0.44, 0.32), 0.07),                     // RA → right auricle
    cap(laC.clone().add(V3(0.32, 0.04, 0.1)), S.LAAc ? V3(S.LAAc.cx, S.LAAc.cy, S.LAAc.cz) : laC, 0.06), // LA → left auricle
    cap(V3(-0.62, 0.12, 0.0), TRI_C.clone().addScaledVector(DR, 0.12), 0.25),  // tricuspid orifice
    cap(laC.clone().lerp(MIT_C, 0.45), MIT_C.clone().addScaledVector(DL, 0.12), 0.23), // mitral orifice
    S.LVOT,
    cap(V3(-0.7, 0.5, -0.06), V3(-0.63, 0.95, -0.08), 0.15),                   // SVC opening
    cap(V3(-0.7, -0.05, -0.16), V3(-0.62, -0.2, -0.34), 0.17),                 // IVC opening
    cap(laC.clone().add(V3(0.26, 0.1, -0.1)), V3(0.74, 0.52, -0.5), 0.09), cap(laC.clone().add(V3(0.26, -0.06, -0.1)), V3(0.74, 0.3, -0.52), 0.09), // left pulmonary veins
    cap(laC.clone().add(V3(-0.26, 0.1, -0.12)), V3(-0.12, 0.52, -0.56), 0.09), cap(laC.clone().add(V3(-0.26, -0.06, -0.12)), V3(-0.12, 0.3, -0.56), 0.09), // right pulmonary veins
  ];
  if (g.vsd > 0.01) S.caps.push(cap(VSD_AT(0.25), VSD_AT(0.95), 0.025 + 0.09 * g.vsd)); // upper septum, on the four-chamber plane
  S.RVOTo = cap(INF_A, PUL_C.clone().addScaledVector(DR, 0.0), 0.3);
  S.AORo = cap(AO_C.clone().addScaledVector(DL, 0.16), AO_C.clone().add(V3(0, 0.08, 0.02)), 0.27);
  S.carves = [cap(AO_C.clone().add(V3(0, 0.02, 0)), V3(-0.1, 0.75, 0.19), 0.255), cap(PUL_C.clone().add(V3(0, 0.02, 0)), V3(0.29, 0.8, 0.38), 0.225)];
  S.ROOT = cap(AO_C.clone().addScaledVector(DL, 0.1), V3(-0.12, 0.98, 0.17), 0.3);
  S.cavs = [S.RAc, S.RVe, S.LAc, S.LVc, S.LVo, S.RAAc, S.LAAc];
  // ventricular parts (used for colour, coronary grooves and regions)
  S.lvO = (x, y, z) => smax(sdE(S.LVo, x, y, z), sdP(S.LVpl, x, y, z) - 0.26, 0.12);
  S.rvO = (x, y, z) => smin(smax(sdE(S.RVo, x, y, z), sdP(S.RVpl, x, y, z) - 0.1, 0.1), sdC(S.RVOTo, x, y, z), 0.1);
  S.rvCav = (x, y, z) => Math.max(Math.min(Math.max(sdE(S.RVe, x, y, z), sdP(S.RVpl, x, y, z)), sdC(S.INF, x, y, z)), -sdE(S.LVo, x, y, z));
  S.lvCav = (x, y, z) => Math.max(sdE(S.LVc, x, y, z), sdP(S.LVpl, x, y, z));
  S.outer = (x, y, z) => {
    let d = smin(S.lvO(x, y, z), S.rvO(x, y, z), 0.2);
    const root = sdC(S.ROOT, x, y, z);
    d = smin(d, smax(sdE(S.RAo, x, y, z), -root, 0.06), 0.12);
    d = smin(d, smax(sdE(S.LAo, x, y, z), -root, 0.06), 0.12);
    d = smin(d, sdE(S.RAAo, x, y, z), 0.06);
    d = smin(d, sdE(S.LAAo, x, y, z), 0.06);
    return smin(d, sdC(S.AORo, x, y, z), 0.08);
  };
  S.cav = (x, y, z) => {
    const root = sdC(S.ROOT, x, y, z) - 0.07;
    let d = Math.min(S.lvCav(x, y, z), S.rvCav(x, y, z), Math.max(sdE(S.RAc, x, y, z), -root), Math.max(sdE(S.LAc, x, y, z), -root), sdE(S.RAAc, x, y, z), sdE(S.LAAc, x, y, z));
    for (const c of S.caps) d = Math.min(d, sdC(c, x, y, z));
    return d;
  };
  S.myo = (x, y, z) => {
    const o = S.outer(x, y, z);
    if (o > 0.09) return o;
    let d = Math.max(o, -S.cav(x, y, z));
    for (const c of S.carves) d = smax(d, -sdC(c, x, y, z), 0.03);
    return d;
  };
  return S;
}
/* Which chamber a point of muscle belongs to (mirrored in GLSL heartRegion) */
function regionDists(S, x, y, z) {
  const d0 = Math.min(sdE(S.RAc, x, y, z), sdE(S.RAAc, x, y, z));
  const d1 = Math.min(Math.max(sdE(S.RVe, x, y, z), sdP(S.RVpl, x, y, z), -sdE(S.LVo, x, y, z)), sdC(S.INF, x, y, z));
  const d2 = Math.min(sdE(S.LAc, x, y, z), sdE(S.LAAc, x, y, z));
  const d3 = Math.max(sdE(S.LVc, x, y, z), sdP(S.LVpl, x, y, z));
  return [d0, d1, d2, d3];
}
function regionAt(S, x, y, z) {
  const [d0, d1, d2, d3] = regionDists(S, x, y, z), hb = sdP(BASE, x, y, z);
  if ((d1 < 0.2 && d3 < 0.24 && hb < 0.0) || (d0 < 0.2 && d2 < 0.2 && hb > 0.06)) return 4;
  let m = 0, b = d0;
  if (d1 < b) { b = d1; m = 1; } if (d2 < b) { b = d2; m = 2; } if (d3 < b) { m = 3; }
  return m;
}
const REGION_KEYS = ['ra', 'rv', 'la', 'lv', 'septum'];

/* Surface nets mesher: sign changes on a grid → one vertex per cell, quads per edge */
function surfaceNets(f, bmin, bmax, h, colorFn) {
  const nx = Math.ceil((bmax[0] - bmin[0]) / h), ny = Math.ceil((bmax[1] - bmin[1]) / h), nz = Math.ceil((bmax[2] - bmin[2]) / h);
  const NX = nx + 1, NY = ny + 1, NZ = nz + 1;
  // coarse pass at 2h; fine samples are only evaluated near the surface (far away only the sign matters)
  const CX = (nx >> 1) + 2, CY = (ny >> 1) + 2, CZ = (nz >> 1) + 2, FC = new Float32Array(CX * CY * CZ), h2 = 2 * h;
  let o = 0;
  for (let k = 0; k < CZ; k++) for (let j = 0; j < CY; j++) for (let i = 0; i < CX; i++) FC[o++] = f(bmin[0] + i * h2, bmin[1] + j * h2, bmin[2] + k * h2);
  const F = new Float32Array(NX * NY * NZ), far = 5 * h;
  o = 0;
  for (let k = 0; k < NZ; k++) { const z = bmin[2] + k * h, ck = (k + 1) >> 1; for (let j = 0; j < NY; j++) { const y = bmin[1] + j * h, cj = (j + 1) >> 1; for (let i = 0; i < NX; i++) {
    const c = FC[((i + 1) >> 1) + CX * (cj + CY * ck)];
    F[o++] = Math.abs(c) > far ? c : f(bmin[0] + i * h, y, z);
  } } }
  const gi = (i, j, k) => i + NX * (j + NY * k);
  const cell = new Int32Array(nx * ny * nz).fill(-1);
  const P = [];
  const CO = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
  const ED = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const v = new Float32Array(8);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    let mask = 0;
    for (let c = 0; c < 8; c++) { v[c] = F[gi(i + CO[c][0], j + CO[c][1], k + CO[c][2])]; if (v[c] < 0) mask |= 1 << c; }
    if (mask === 0 || mask === 255) continue;
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [a, b] of ED) {
      if ((v[a] < 0) === (v[b] < 0)) continue;
      const t = v[a] / (v[a] - v[b]);
      sx += CO[a][0] + t * (CO[b][0] - CO[a][0]); sy += CO[a][1] + t * (CO[b][1] - CO[a][1]); sz += CO[a][2] + t * (CO[b][2] - CO[a][2]); n++;
    }
    cell[i + nx * (j + ny * k)] = P.length / 3;
    P.push(bmin[0] + (i + sx / n) * h, bmin[1] + (j + sy / n) * h, bmin[2] + (k + sz / n) * h);
  }
  const C = (i, j, k) => cell[i + nx * (j + ny * k)];
  const I = [];
  const quad = (a, b, c, d, axis, pos) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    const ux = P[b * 3] - P[a * 3], uy = P[b * 3 + 1] - P[a * 3 + 1], uz = P[b * 3 + 2] - P[a * 3 + 2];
    const wx = P[c * 3] - P[a * 3], wy = P[c * 3 + 1] - P[a * 3 + 1], wz = P[c * 3 + 2] - P[a * 3 + 2];
    const n = [uy * wz - uz * wy, uz * wx - ux * wz, ux * wy - uy * wx][axis];
    if ((n > 0) === pos) I.push(a, b, c, a, c, d); else I.push(a, c, b, a, d, c);
  };
  for (let k = 1; k < nz; k++) for (let j = 1; j < ny; j++) for (let i = 0; i < nx; i++) {
    const a = F[gi(i, j, k)], b = F[gi(i + 1, j, k)]; if ((a < 0) === (b < 0)) continue;
    quad(C(i, j - 1, k - 1), C(i, j, k - 1), C(i, j, k), C(i, j - 1, k), 0, a < 0);
  }
  for (let k = 1; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 1; i < nx; i++) {
    const a = F[gi(i, j, k)], b = F[gi(i, j + 1, k)]; if ((a < 0) === (b < 0)) continue;
    quad(C(i - 1, j, k - 1), C(i, j, k - 1), C(i, j, k), C(i - 1, j, k), 1, a < 0);
  }
  for (let k = 0; k < nz; k++) for (let j = 1; j < ny; j++) for (let i = 1; i < nx; i++) {
    const a = F[gi(i, j, k)], b = F[gi(i, j, k + 1)]; if ((a < 0) === (b < 0)) continue;
    quad(C(i - 1, j - 1, k), C(i, j - 1, k), C(i, j, k), C(i - 1, j, k), 2, a < 0);
  }
  // project vertices onto the surface and take smooth normals from the field gradient
  const N = new Float32Array(P.length), COL = new Float32Array(P.length), e = h * 0.35;
  for (let q = 0; q < P.length; q += 3) {
    let x = P[q], y = P[q + 1], z = P[q + 2], gx = 0, gy = 0, gz = 1;
    { // one Newton step toward the surface; the gradient there gives the normal
      const d = f(x, y, z), f0 = d;
      gx = f(x + e, y, z) - f0; gy = f(x, y + e, z) - f0; gz = f(x, y, z + e) - f0;
      const gl = Math.hypot(gx, gy, gz) / e || 1;
      const s = clamp(d / gl, -h * 0.5, h * 0.5) / (gl * e); x -= gx * s; y -= gy * s; z -= gz * s;
    }
    const l = Math.hypot(gx, gy, gz) || 1;
    P[q] = x; P[q + 1] = y; P[q + 2] = z; N[q] = gx / l; N[q + 1] = gy / l; N[q + 2] = gz / l;
    if (colorFn) colorFn(x, y, z, COL, q);
  }
  // projecting vertices onto the surface can fold a few triangles over: turn them back to face outward
  for (let t = 0; t < I.length; t += 3) {
    const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3;
    const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], wx = P[c] - P[a], wy = P[c + 1] - P[a + 1], wz = P[c + 2] - P[a + 2];
    const fx = uy * wz - uz * wy, fy = uz * wx - ux * wz, fz = ux * wy - uy * wx;
    if (fx * (N[a] + N[b] + N[c]) + fy * (N[a + 1] + N[b + 1] + N[c + 1]) + fz * (N[a + 2] + N[b + 2] + N[c + 2]) < 0) { const k = I[t + 1]; I[t + 1] = I[t + 2]; I[t + 2] = k; }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  if (colorFn) geo.setAttribute('color', new THREE.BufferAttribute(COL, 3));
  geo.setIndex(P.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(I, 1) : new THREE.Uint16BufferAttribute(I, 1));
  geo.computeBoundingSphere();
  return geo;
}

/* Myocardium colors: epicardium with fat in the grooves; paler endocardium */
const C_EPI = new THREE.Color('#82192a'), C_EPI2 = new THREE.Color('#5a0f1a'), C_FAT = new THREE.Color('#e3bd5e'), C_ENDO = new THREE.Color('#c7646c'), C_ENDO2 = new THREE.Color('#a1414b');
const _c = new THREE.Color();
function grooveFat(S, x, y, z) {
  const hb = sdP(BASE, x, y, z);
  // coronary (atrioventricular) groove: the ring where atria meet ventricles
  const ven = Math.min(S.lvO(x, y, z), S.rvO(x, y, z));
  const atr = Math.min(sdE(S.RAo, x, y, z), sdE(S.LAo, x, y, z), sdE(S.RAAo, x, y, z), sdE(S.LAAo, x, y, z));
  let f = 1 - smooth(0.02, 0.065, Math.abs(ven - atr));
  // interventricular grooves (front and back) where the two ventricles meet
  const iv = Math.abs(S.lvO(x, y, z) - S.rvO(x, y, z));
  const s = (x - BL.x) * DL.x + (y - BL.y) * DL.y + (z - BL.z) * DL.z;
  f = Math.max(f, (1 - smooth(0.02, 0.08, iv)) * smooth(-0.02, 0.1, -hb) * (1 - smooth(1.3, 1.55, s)));
  // keep the outflow roots clean
  const near = Math.min(Math.hypot(x - PUL_C.x, y - PUL_C.y, z - PUL_C.z), Math.hypot(x - AO_C.x, y - AO_C.y, z - AO_C.z));
  return f * smooth(0.24, 0.38, near);
}
function myoColorFn(S) {
  return (x, y, z, out, q) => {
    const isEpi = Math.abs(S.outer(x, y, z)) < 0.03;
    const n = 0.5 + 0.5 * Math.sin(x * 23 + Math.sin(y * 17) * 2) * Math.sin(z * 19 + y * 7);
    if (isEpi) { _c.copy(C_EPI).lerp(C_EPI2, n * 0.5); _c.lerp(C_FAT, 0.85 * grooveFat(S, x, y, z)); }
    else { _c.copy(C_ENDO).lerp(C_ENDO2, (sdP(BASE, x, y, z) < 0 ? 0.55 : 0.25) * n); }
    out[q] = _c.r; out[q + 1] = _c.g; out[q + 2] = _c.b;
  };
}
const MYO_MIN = [-1.3, -1.62, -1.0], MYO_MAX = [1.36, 1.0, 1.14];
const geoCache = new Map();
function myoGeometry(g, h = isMobile() ? 0.038 : 0.034) {
  const key = JSON.stringify(g) + h;
  if (!geoCache.has(key)) { const S = heartShape(g); geoCache.set(key, { S, geo: surfaceNets(S.myo, MYO_MIN, MYO_MAX, h, myoColorFn(S)) }); }
  return geoCache.get(key);
}

/* ---------------------------------------------------------------------
   Shaders: heartbeat displacement, region highlight, electrical glow,
   infarct tint and a solid "cut face" for cross-sections.
   --------------------------------------------------------------------- */
const NCAV = 7;
const HU = {
  uV: { value: 0 }, uA: { value: 0 }, uInf: { value: 0 }, uInfC: { value: V3(0.55, -0.95, 0.45) },
  uGlowA: { value: 0 }, uGlowV: { value: 0 }, uHLReg: { value: -1 }, uHLCol: { value: new THREE.Color('#0a84ff') }, uHLAmt: { value: 0 },
  uCut: { value: V3(3, 3, 3) }, uCutCol: { value: new THREE.Color('#93283a') },
  uCavC: { value: Array.from({ length: NCAV }, () => V3()) }, uCavR: { value: Array.from({ length: NCAV }, () => V3()) },
  uCavM: { value: Array.from({ length: NCAV }, () => new THREE.Matrix3()) }, uCavT: { value: new Array(NCAV).fill(0) },
  uLvPl: { value: new THREE.Vector4() }, uRvPl: { value: new THREE.Vector4() }, uInfA: { value: V3() }, uInfB: { value: V3() }, uInfR: { value: 0.2 },
};
const g3 = v => `vec3(${v.x.toFixed(4)}, ${v.y.toFixed(4)}, ${v.z.toFixed(4)})`;
const GLSL_BEAT = `
uniform float uV, uA, uInf; uniform vec3 uInfC;
varying vec3 vWP;
vec3 beatPos(vec3 p) {
  float hb = dot(p, ${g3(BASE.n)}) - ${BASE.w.toFixed(4)};
  float wv = 1.0 - smoothstep(-0.25, 0.06, hb);
  float wa = smoothstep(0.02, 0.24, hb);
  vec3 B = ${g3(BL)}, ax = ${g3(DL)};
  float s = dot(p - B, ax); vec3 r = p - (B + ax * s);
  float k = uV * wv * (1.0 - 0.92 * uInf * smoothstep(0.55, 0.15, distance(p, uInfC)));
  p -= r * 0.1 * k; p -= ax * max(s, 0.0) * 0.06 * k;
  vec3 ac = mix(${g3(RA_C)}, ${g3(LA_C)}, smoothstep(-0.25, 0.1, p.x));
  p -= (p - ac) * 0.085 * uA * wa;
  return p;
}`;
const GLSL_REGION = `
uniform vec3 uCavC[${NCAV}]; uniform vec3 uCavR[${NCAV}]; uniform mat3 uCavM[${NCAV}]; uniform float uCavT[${NCAV}];
uniform vec4 uLvPl, uRvPl; uniform vec3 uInfA, uInfB; uniform float uInfR;
uniform float uGlowA, uGlowV, uHLReg, uHLAmt, uInf; uniform vec3 uHLCol, uInfC, uCut, uCutCol;
varying vec3 vWP;
float eggSD(vec3 p, int i) {
  vec3 l = (p - uCavC[i]) * uCavM[i]; vec3 r = uCavR[i];
  float f = 1.0 + uCavT[i] * clamp(l.y / r.y, -1.0, 1.0); r.xz *= f;
  float k0 = length(l / r), k1 = length(l / (r * r)); return k0 * (k0 - 1.0) / max(k1, 1e-5);
}
float capSD(vec3 p, vec3 a, vec3 b, float r) { vec3 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0); return length(pa - ba * h) - r; }
float heartRegion(vec3 p) {
  float d0 = min(eggSD(p, 0), eggSD(p, 5));
  float d1 = min(max(max(eggSD(p, 1), dot(p, uRvPl.xyz) - uRvPl.w), -eggSD(p, 4)), capSD(p, uInfA, uInfB, uInfR));
  float d2 = min(eggSD(p, 2), eggSD(p, 6));
  float d3 = max(eggSD(p, 3), dot(p, uLvPl.xyz) - uLvPl.w);
  float hb = dot(p, ${g3(BASE.n)}) - ${BASE.w.toFixed(4)};
  if ((d1 < 0.2 && d3 < 0.24 && hb < 0.0) || (d0 < 0.2 && d2 < 0.2 && hb > 0.06)) return 4.0;
  float m = 0.0, b = d0;
  if (d1 < b) { b = d1; m = 1.0; } if (d2 < b) { b = d2; m = 2.0; } if (d3 < b) { m = 3.0; }
  return m;
}
vec3 heartEmissive(float rg) {
  float atr = (rg == 0.0 || rg == 2.0) ? 1.0 : 0.0;
  vec3 e = vec3(1.0, 0.8, 0.32) * (uGlowA * atr + uGlowV * (1.0 - atr)) * 0.3;
  if (abs(rg - uHLReg) < 0.5) e += uHLCol * uHLAmt;
  return e;
}
float infarctAt(vec3 p) { return uInf * smoothstep(0.52, 0.2, distance(p, uInfC)); }`;
function beatify(m, mode = 'beat') {
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, HU);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\n' + GLSL_BEAT)
      .replace('#include <begin_vertex>', 'vec3 transformed = beatPos(vec3(position));\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    if (mode === 'front') {
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\n' + GLSL_REGION)
        .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.2, 0.12, 0.16), infarctAt(vWP) * 0.85);')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += heartEmissive(heartRegion(vWP));');
    } else if (mode === 'cut') {
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\n' + GLSL_REGION)
        .replace('#include <opaque_fragment>', `
  vec3 dir = normalize(vWP - cameraPosition); float te = 0.0;
  if (cameraPosition.x > uCut.x && dir.x < 0.0) te = max(te, (uCut.x - cameraPosition.x) / dir.x);
  if (cameraPosition.y > uCut.y && dir.y < 0.0) te = max(te, (uCut.y - cameraPosition.y) / dir.y);
  if (cameraPosition.z > uCut.z && dir.z < 0.0) te = max(te, (uCut.z - cameraPosition.z) / dir.z);
  vec3 P = cameraPosition + dir * te;
  float fib = 0.5 + 0.5 * sin(P.x * 61.0 + sin(P.y * 21.0) * 3.0) * sin(P.y * 47.0 + P.z * 29.0);
  vec3 col = uCutCol * (0.86 + 0.16 * fib);
  col = mix(col, vec3(0.16, 0.09, 0.12), infarctAt(P) * 0.85);
  outgoingLight = col + heartEmissive(heartRegion(P));
  #include <opaque_fragment>`);
    }
  };
  m.customProgramCacheKey = () => 'heart-' + mode;
  return m;
}
function setShapeUniforms(S) {
  S.cavs.forEach((e, i) => {
    HU.uCavC.value[i].set(e.cx, e.cy, e.cz); HU.uCavR.value[i].set(e.rx, e.ry, e.rz); HU.uCavT.value[i] = e.t;
    HU.uCavM.value[i].set(e.ex.x, e.ey.x, e.ez.x, e.ex.y, e.ey.y, e.ez.y, e.ex.z, e.ey.z, e.ez.z);
  });
  HU.uLvPl.value.set(S.LVpl.n.x, S.LVpl.n.y, S.LVpl.n.z, S.LVpl.w); HU.uRvPl.value.set(S.RVpl.n.x, S.RVpl.n.y, S.RVpl.n.z, S.RVpl.w);
  HU.uInfA.value.set(S.INF.ax, S.INF.ay, S.INF.az); HU.uInfB.value.set(S.INF.ax + S.INF.bx, S.INF.ay + S.INF.by, S.INF.az + S.INF.bz); HU.uInfR.value = S.INF.r;
}

/* ---------------------------------------------------------------------
   Build the heart
   --------------------------------------------------------------------- */
const heart = model;
let shape = heartShape(GEO0);
const t0Build = performance.now();
const base = myoGeometry(GEO0);
const buildMs = performance.now() - t0Build;
shape = base.S; setShapeUniforms(shape);

const myoMat = beatify(mat({ vertexColors: true, roughness: 0.46, clearcoat: 0.5, clearcoatRoughness: 0.3, sheen: 0.25, sheenRoughness: 0.5, sheenColor: new THREE.Color('#ff7a88') }), 'front');
const cutMat = beatify(mat({ color: '#93283a', side: THREE.BackSide }, CLIP_ALL, THREE.MeshBasicMaterial), 'cut');
const myo = new THREE.Mesh(base.geo, myoMat);
const myoCut = new THREE.Mesh(base.geo, cutMat);
heart.add(myo, myoCut);
const _ray = new THREE.Vector3();
function cutPoint(p) { // where the camera ray through p enters the kept region (the visible cut face)
  const cam = camera.position, d = _ray.copy(p).sub(cam).normalize(); let te = 0;
  for (const a of ['x', 'y', 'z']) if (cam[a] > clipCur[a] && d[a] < 0) te = Math.max(te, (clipCur[a] - cam[a]) / d[a]);
  return cam.clone().addScaledVector(d, te);
}
myo.userData.partAt = p => REGION_KEYS[regionAt(shape, p.x, p.y, p.z)];
myoCut.userData.partAt = p => { const c = cutPoint(p); return REGION_KEYS[regionAt(shape, c.x, c.y, c.z)]; };
addPickable(myo); addPickable(myoCut);

function projectOuter(p, off = 0) {
  const q = p.clone(), e = 0.004;
  for (let i = 0; i < 8; i++) {
    const d = shape.outer(q.x, q.y, q.z) - off;
    const gx = shape.outer(q.x + e, q.y, q.z) - shape.outer(q.x - e, q.y, q.z), gy = shape.outer(q.x, q.y + e, q.z) - shape.outer(q.x, q.y - e, q.z), gz = shape.outer(q.x, q.y, q.z + e) - shape.outer(q.x, q.y, q.z - e);
    const l = Math.hypot(gx, gy, gz) || 1; q.x -= d * gx / l; q.y -= d * gy / l; q.z -= d * gz / l;
  }
  return q;
}

// ---------- Great vessels ----------
function vessel(key, pts, r0, r1, color, segs = 90) {
  const cv = curve(pts);
  const m = mat({ color, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.3, sheen: 0.3, sheenColor: new THREE.Color('#ffffff'), side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(vtube(cv, t => lerp(r0, r1, t), segs, 28), m);
  heart.add(mesh); addPart(key, mesh, 'vessels'); return { cv, mesh, m };
}
const AORTA_PTS = [[0.0, 0.14, 0.06], [-0.07, 0.55, 0.18], [-0.14, 0.98, 0.16], [-0.1, 1.34, 0.0], [0.1, 1.54, -0.26], [0.36, 1.52, -0.56], [0.5, 1.24, -0.9], [0.5, 0.6, -1.02], [0.5, -0.95, -1.02]];
const aorta = vessel('aorta', AORTA_PTS, 0.28, 0.22, '#d8414c', 160);
// brachiocephalic trunk, left common carotid, left subclavian
const ARCH_T = [0.31, 0.38, 0.45], ARCH_DIR = [[-0.2, 0.55, 0.06], [-0.02, 0.55, 0.0], [0.08, 0.52, -0.04]], ARCH_R = [[0.13, 0.11], [0.08, 0.072], [0.095, 0.085]];
const archBranches = ARCH_T.map((t, i) => { const p = aorta.cv.getPointAt(t), d = ARCH_DIR[i]; return vessel('aorta', [p.toArray(), [p.x + d[0] * 0.45, p.y + d[1] * 0.45, p.z + d[2] * 0.45], [p.x + d[0], p.y + d[1], p.z + d[2]]], ARCH_R[i][0], ARCH_R[i][1], '#d8414c', 24); });
aorta.mesh.material = archBranches[0].mesh.material = archBranches[1].mesh.material = archBranches[2].mesh.material = aorta.m;
const PT_PTS = [PUL_C.toArray(), [0.27, 0.72, 0.4], [0.33, 0.97, 0.16], [0.34, 1.04, -0.12]];
const LPA_PTS = [[0.34, 1.04, -0.12], [0.62, 1.08, -0.32], [0.95, 1.02, -0.44], [1.22, 0.94, -0.48]];
const RPA_PTS = [[0.34, 1.04, -0.12], [0.08, 1.04, -0.46], [-0.3, 1.02, -0.54], [-0.75, 0.98, -0.52], [-1.15, 0.94, -0.48]];
const ptrunk = vessel('pa', PT_PTS, 0.25, 0.24, '#5675d8', 60);
const lpa = vessel('pa', LPA_PTS, 0.19, 0.17, '#5675d8', 50); lpa.mesh.material = ptrunk.m;
const rpa = vessel('pa', RPA_PTS, 0.19, 0.17, '#5675d8', 60); rpa.mesh.material = ptrunk.m;
const SVC_PTS = [[-0.62, 1.55, -0.1], [-0.63, 1.15, -0.09], [-0.63, 0.8, -0.07]];
const IVC_PTS = [[-0.58, -1.55, -0.42], [-0.6, -0.8, -0.44], [-0.62, -0.4, -0.4], [-0.66, -0.15, -0.28]];
const into = (pts, c, f) => { const e = V3(...pts[pts.length - 1]); return [...pts, e.lerp(c, f).toArray()]; };
const svc = vessel('cavae', SVC_PTS, 0.2, 0.2, '#4a64c8', 30);
const ivc = vessel('cavae', into(IVC_PTS, RA_C, 0.14), 0.23, 0.23, '#4a64c8', 50); ivc.mesh.material = svc.m;
const PV_SRC = {
  ls: [[1.3, 0.66, -0.52], [1.0, 0.58, -0.54], [0.74, 0.52, -0.5]], li: [[1.3, 0.22, -0.56], [1.0, 0.27, -0.58], [0.74, 0.3, -0.52]],
  rs: [[-1.05, 0.66, -0.7], [-0.6, 0.6, -0.72], [-0.12, 0.52, -0.56]], ri: [[-1.05, 0.22, -0.72], [-0.6, 0.27, -0.74], [-0.12, 0.3, -0.56]],
};
const pvs = Object.values(PV_SRC).map(p => vessel('pv', into(p, LA_C, 0.12), 0.13, 0.12, '#d9535f', 40));
pvs.forEach(v => v.mesh.material = pvs[0].m);

// ---------- Coronary arteries (projected onto the heart's surface) ----------
const corMat = beatify(mat({ color: '#e8333f', roughness: 0.35, clearcoat: 0.7, clearcoatRoughness: 0.25 }));
const COR = [];
function coronaryPath(raw, fixedStart) {
  const pts = raw.map((p, i) => i === 0 && fixedStart ? V3(...p) : projectOuter(V3(...p), 0.022));
  return curve(pts);
}
// Grooves are found on the muscle surface: the atrioventricular ring (where atrial and
// ventricular shells meet) and the interventricular lines (where the two ventricles meet).
const ringDir = th => SEP.clone().multiplyScalar(Math.cos(th)).addScaledVector(SEP2, Math.sin(th));
function surfPt(o, dir, f = (x, y, z) => shape.outer(x, y, z)) {
  let a = 0, b = 0;
  for (let t = 0.02; t < 2.6; t += 0.02) if (f(o.x + dir.x * t, o.y + dir.y * t, o.z + dir.z * t) > 0) { a = t - 0.02; b = t; break; }
  for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (f(o.x + dir.x * m, o.y + dir.y * m, o.z + dir.z * m) > 0) b = m; else a = m; }
  return o.clone().addScaledVector(dir, (a + b) / 2);
}
const venO = (p) => Math.min(shape.lvO(p.x, p.y, p.z), shape.rvO(p.x, p.y, p.z));
const atrO = (p) => Math.min(sdE(shape.RAo, p.x, p.y, p.z), sdE(shape.LAo, p.x, p.y, p.z), sdE(shape.RAAo, p.x, p.y, p.z), sdE(shape.LAAo, p.x, p.y, p.z));
function avGroove(th) { // walk up a meridian until the surface stops being ventricle and becomes atrium
  const dir = ringDir(th); let prev = null;
  for (let s = 0.5; s > -0.7; s -= 0.025) {
    const p = surfPt(axisPt(s), dir), v = venO(p) - atrO(p);
    if (v > 0) return prev ? prev.lerp(p, 0.5) : p;
    prev = p;
  }
  return prev;
}
function ivGroove(s, side) { // side -1: anterior groove, +1: posterior groove
  const o = axisPt(s); let last = null;
  for (let th = 0; th <= Math.PI; th += 0.04) {
    const p = surfPt(o, ringDir(side * th));
    if (shape.lvO(p.x, p.y, p.z) < shape.rvO(p.x, p.y, p.z)) return p;
    last = p;
  }
  return null;
}
function grooveLine(side, s0, s1, ds) { const pts = []; for (let s = s0; s <= s1 + 1e-6; s += ds) { const p = ivGroove(s, side); if (p) pts.push(p); } return pts; }
function corDefs() {
  const ostL = AO_C.clone().addScaledVector(nrm(0.85, 0.15, -0.15), 0.27), ostR = AO_C.clone().addScaledVector(nrm(-0.4, 0.1, 0.9), 0.27);
  const bif = avGroove(-1.25);
  const lad = grooveLine(-1, 0.12, 1.45, 0.12); lad.push(surfPt(axisPt(1.55), DL.clone().addScaledVector(SEP2, -0.5).normalize()));
  const pda = grooveLine(1, 0.15, 1.25, 0.12);
  const ring = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => avGroove(lerp(a, b, i / n)));
  const lcx = ring(-1.45, -3.55, 9);
  const rca = [...ring(-0.55, 2.0, 11), ...pda];
  const thLAD = p => { const q = p.clone().sub(BL); q.addScaledVector(DL, -q.dot(DL)); return Math.atan2(q.dot(SEP2), q.dot(SEP)); };
  const sOf = p => p.clone().sub(BL).dot(DL);
  const ladAt = f => lad[Math.min(lad.length - 1, Math.round(f * (lad.length - 1)))];
  const diag = (f, ds, dth) => { const p = ladAt(f); return surfPt(axisPt(sOf(p) + ds), ringDir(thLAD(p) - dth)); };
  return [
    { k: 'lm', raw: [ostL, ostL.clone().lerp(bif, 0.5).addScaledVector(nrm(0.3, 0.3, 0.6), 0.05), bif], fixed: true, r: [0.045, 0.04] },
    { k: 'lad', raw: [bif, ...lad], r: [0.036, 0.016] },
    { k: 'lcx', raw: [bif, ...lcx], r: [0.032, 0.018] },
    { k: 'rca', raw: [ostR, ...rca], fixed: true, r: [0.038, 0.017] },
    { k: 'd1', from: ['lad', 0.28], raw: [diag(0.25, 0.14, 0.35), diag(0.25, 0.3, 0.75), diag(0.25, 0.44, 1.1)], r: [0.022, 0.012] },
    { k: 'd2', from: ['lad', 0.55], raw: [diag(0.55, 0.14, 0.35), diag(0.55, 0.28, 0.7), diag(0.55, 0.4, 1.0)], r: [0.019, 0.011] },
  ];
}
function buildCoronaries() {
  for (const c of COR) { heart.remove(c.mesh); c.mesh.geometry.dispose(); }
  COR.length = 0;
  for (const d of corDefs()) {
    let raw = d.raw.map(p => p.isVector3 ? p.toArray() : p);
    if (d.from) { const src = COR.find(c => c.k === d.from[0]); raw = [src.cv.getPointAt(d.from[1]).toArray(), ...raw]; }
    const cv = coronaryPath(raw, d.fixed || !!d.from);
    const mesh = new THREE.Mesh(vtube(cv, t => lerp(d.r[0], d.r[1], t), 70, 12), corMat);
    heart.add(mesh); addPart('coronary', mesh, 'coronary'); mesh.visible = state0Layer('coronary');
    COR.push({ k: d.k, cv, mesh, len: cv.getLength() });
  }
  if (plaque) plaque.position.copy(COR.find(c => c.k === 'lad').cv.getPointAt(PLAQUE_T));
}
function state0Layer(k) { try { return state.layers[k]; } catch (e) { return true; } }
const PLAQUE_T = 0.16;
let plaque = null;
buildCoronaries();
plaque = new THREE.Mesh(lumpy(new THREE.IcosahedronGeometry(1, 3), 0.12, 3), beatify(mat({ color: '#f2c94c', roughness: 0.5, clearcoat: 0.4, emissive: '#3a2a00', emissiveIntensity: 0.4 })));
plaque.position.copy(COR.find(c => c.k === 'lad').cv.getPointAt(PLAQUE_T)); plaque.visible = false; heart.add(plaque); addPart('coronary', plaque, 'coronary');
HU.uInfC.value.copy(projectOuter(axisPt(1.1).addScaledVector(SEP2, -0.6).addScaledVector(SEP, 0.1), -0.05));

// ---------- Valves ----------
const VALVES = {};
function makeValve(key, C, A, R, n, kind, color, rot = 0) {
  A = A.clone().normalize();
  const e1 = new THREE.Vector3().crossVectors(A, Math.abs(A.z) < 0.9 ? V3(0, 0, 1) : V3(1, 0, 0)).normalize(), e2 = new THREE.Vector3().crossVectors(A, e1);
  const m = mat({ color, roughness: 0.5, sheen: 0.5, sheenColor: new THREE.Color('#fff4e6'), side: THREE.DoubleSide, clearcoat: 0.3 });
  const U = 12, W = 7, cusps = [];
  for (let i = 0; i < n; i++) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((U + 1) * (W + 1) * 3), 3));
    const idx = []; for (let a = 0; a < W; a++) for (let b = 0; b < U; b++) { const p0 = a * (U + 1) + b, p1 = p0 + 1, p2 = p0 + U + 1, p3 = p2 + 1; idx.push(p0, p1, p2, p1, p3, p2); }
    g.setIndex(idx);
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; heart.add(mesh); addPart(key, mesh, 'valves');
    const gap = 0.035; cusps.push({ mesh, a0: rot + i / n * TAU + gap, a1: rot + (i + 1) / n * TAU - gap });
  }
  return (VALVES[key] = { key, C, A, R, n, kind, e1, e2, cusps, m, U, W, L: kind === 'av' ? R * 1.35 : R * 1.02, color: new THREE.Color(color) });
}
const _H = new THREE.Vector3(), _F = new THREE.Vector3(), _D = new THREE.Vector3(), _Q = new THREE.Vector3();
function updateValve(v, o, gap = 0, pro = 0) {
  const { C, A, R, e1, e2, U, W, L } = v;
  for (const c of v.cusps) {
    const arr = c.mesh.geometry.attributes.position.array;
    for (let a = 0; a <= W; a++) for (let b = 0; b <= U; b++) {
      const u = b / U, w = a / W, ang = lerp(c.a0, c.a1, u);
      _D.copy(e1).multiplyScalar(Math.cos(ang)).addScaledVector(e2, Math.sin(ang));
      _H.copy(C).addScaledVector(_D, R);
      // closed: free edges meet near the center (gap leaves a hole); open: leaflets swing downstream
      _F.copy(C).addScaledVector(_D, R * gap).addScaledVector(A, v.kind === 'av' ? L * 0.06 : 0);
      _Q.copy(_H).addScaledVector(A, L * 0.92).addScaledVector(_D, -R * (v.kind === 'av' ? 0.14 : 0.07));
      _F.lerp(_Q, o);
      const bul = Math.sin(Math.PI * w) * (0.3 + 0.7 * Math.sin(Math.PI * u)) * L * (1 - o) * (0.16 + 0.42 * pro);
      _Q.copy(_H).lerp(_F, w).addScaledVector(A, -bul);
      arr.set([_Q.x, _Q.y, _Q.z], (a * (U + 1) + b) * 3);
    }
    c.mesh.geometry.attributes.position.needsUpdate = true; c.mesh.geometry.computeVertexNormals();
  }
}
const vMit = makeValve('mitral', MIT_C, axisPt(1.3).sub(MIT_C), 0.25, 2, 'av', '#f6e7d2', 0.2);
const vTri = makeValve('tricuspid', TRI_C, DR.clone(), 0.27, 3, 'av', '#f3e5d6', 0.3);
const vAo = makeValve('aortic', AO_C, V3(-0.15, 0.95, 0.26), 0.2, 3, 'sl', '#f7ead4', 0.5);
const vPul = makeValve('pulmonic', PUL_C, V3(0.17, 0.98, -0.1), 0.2, 3, 'sl', '#efe6dc', 0.1);
// papillary muscles & chordae tendineae
const papMat = mat({ color: '#d06a72', roughness: 0.55, sheen: 0.4, sheenColor: new THREE.Color('#ffb0b6') });
const papTips = [];
function papillary(v, ang, valveKey) {
  const dir = v.e1.clone().multiplyScalar(Math.cos(ang)).addScaledVector(v.e2, Math.sin(ang));
  const tip = v.C.clone().addScaledVector(v.A, v.R * 2.05).addScaledVector(dir, v.R * 0.55);
  const baseP = tip.clone().addScaledVector(v.A, 0.2).addScaledVector(dir, 0.1);
  const g = new THREE.CylinderGeometry(0.018, 0.05, tip.distanceTo(baseP), 10); g.translate(0, tip.distanceTo(baseP) / 2, 0);
  const m = new THREE.Mesh(g, papMat); m.position.copy(baseP); m.quaternion.setFromUnitVectors(V3(0, 1, 0), tip.clone().sub(baseP).normalize());
  heart.add(m); addLayer('valves', m); addPart(valveKey, m);
  papTips.push({ v, tip });
}
papillary(vMit, 0.2 + Math.PI / 2, 'mitral'); papillary(vMit, 0.2 - Math.PI / 2, 'mitral');
[0.3 + 0.9, 0.3 + 3.0, 0.3 + 5.1].forEach(a => papillary(vTri, a, 'tricuspid'));
const CH_PER = 3;
const chordGeo = new THREE.BufferGeometry();
const chordN = (vMit.n + vTri.n) * CH_PER;
chordGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(chordN * 6), 3));
const chordae = new THREE.LineSegments(chordGeo, new THREE.LineBasicMaterial({ color: '#f1e2cf', transparent: true, opacity: 0.85, clippingPlanes: CLIP_ALL }));
chordae.frustumCulled = false; heart.add(chordae); addLayer('valves', chordae);
function updateChordae() {
  const arr = chordGeo.attributes.position.array; let o = 0;
  for (const v of [vMit, vTri]) for (const c of v.cusps) {
    const pos = c.mesh.geometry.attributes.position.array;
    for (let s = 0; s < CH_PER; s++) {
      const b = Math.round((s + 1) / (CH_PER + 1) * v.U), i = (v.W * (v.U + 1) + b) * 3;
      _Q.set(pos[i], pos[i + 1], pos[i + 2]);
      let best = null, bd = 9; for (const p of papTips) if (p.v === v) { const d = p.tip.distanceTo(_Q); if (d < bd) { bd = d; best = p.tip; } }
      arr.set([_Q.x, _Q.y, _Q.z, best.x, best.y, best.z], o); o += 6;
    }
  }
  chordGeo.attributes.position.needsUpdate = true;
}

// ---------- Conduction system ----------
const condMat = beatify(mat({ color: '#ffd60a', emissive: '#ffb000', emissiveIntensity: 0.55, roughness: 0.4 }));
const SA = projectOuter(V3(-0.88, 0.74, 0.06), -0.02), AVN = V3(-0.24, 0.12, -0.06);
// The bundle branches run down both faces of the septum. They are traced in the plane just
// behind the four-chamber section, so the section shows them lying on the septum.
const SEP_Z = CUTS.section.z - 0.03, SEP_IN = V3(SEP.x, SEP.y, 0).normalize();
function septumAt(s) { // where the septum is crossed walking from the LV cavity towards the RV
  const o = axisPt(s).setZ(SEP_Z); let tL = null, tR = null;
  if (shape.lvCav(o.x, o.y, o.z) > 0) return null;
  for (let t = 0; t < 1.4; t += 0.01) {
    const p = o.clone().addScaledVector(SEP_IN, t);
    if (tL === null && shape.lvCav(p.x, p.y, p.z) > 0) tL = t;
    if (tL !== null && shape.rvCav(p.x, p.y, p.z) < 0) { tR = t; break; }
  }
  if (tL === null || tR === null || tR - tL > 0.45) return null;
  return { lv: o.clone().addScaledVector(SEP_IN, tL + 0.035), rv: o.clone().addScaledVector(SEP_IN, tR - 0.035), mid: o.clone().addScaledVector(SEP_IN, (tL + tR) / 2) };
}
const SEPT_TOP = septumAt(0.2) || septumAt(0.3);
const HIS_END = SEPT_TOP.mid;
const bundleR = [], bundleL = [];
for (let s = 0.32; s <= 1.3; s += 0.12) { const q = septumAt(s); if (!q) continue; bundleR.push(q.rv); bundleL.push(q.lv); }
const CONDUCTION = {
  his: curve([AVN, AVN.clone().lerp(HIS_END, 0.5).add(V3(0, -0.03, 0)), HIS_END]),
  rbb: curve([HIS_END, ...bundleR]),
  lbb: curve([HIS_END, ...bundleL]),
};
const PURK = [];
[[shape.LVc, [-Math.PI / 2, -Math.PI / 2 + 1.0, -Math.PI / 2 - 1.0, Math.PI / 2 + 0.8]], [shape.RVe, [Math.PI / 2, Math.PI / 2 - 0.8, Math.PI / 2 + 0.8]]].forEach(([e, phis]) => phis.forEach(ph => {
  const pts = []; for (let u = -0.86; u <= 0.25; u += 0.16) pts.push(ellPoint(e, u, ph + (u + 0.86) * 0.25, 1.06));
  PURK.push(curve(pts));
}));
const condMeshes = [];
for (const [k, cv] of Object.entries(CONDUCTION)) condMeshes.push(new THREE.Mesh(vtube(cv, () => (k === 'his' ? 0.024 : 0.016), 60, 8), condMat));
PURK.forEach(cv => condMeshes.push(new THREE.Mesh(vtube(cv, t => lerp(0.013, 0.007, t), 40, 6), condMat)));
const nodeGeo = new THREE.SphereGeometry(1, 20, 14);
const saNode = new THREE.Mesh(nodeGeo, condMat); saNode.scale.set(0.07, 0.045, 0.045); saNode.position.copy(SA);
const avNode = new THREE.Mesh(nodeGeo, condMat); avNode.scale.set(0.055, 0.035, 0.04); avNode.position.copy(AVN);
condMeshes.push(saNode, avNode);
condMeshes.forEach(m => { heart.add(m); addPart('conduction', m, 'conduction'); });
// atrial spread paths for impulse sparks
const ATRIAL_PATHS = [
  curve([SA, V3(-0.66, 0.56, 0.24), V3(-0.42, 0.3, 0.1), AVN]),
  curve([SA, V3(-0.66, 0.46, -0.12), V3(-0.42, 0.24, -0.12), AVN]),
  curve([SA, V3(-0.94, 0.34, -0.14), V3(-0.62, 0.08, -0.26), AVN]),
  curve([SA, V3(-0.5, 0.72, -0.08), V3(-0.08, 0.74, -0.24), V3(0.36, 0.72, -0.22), V3(0.72, 0.5, -0.08)]),
  curve([V3(-0.08, 0.74, -0.24), V3(0.3, 0.42, -0.6), V3(0.7, 0.2, -0.4)]),
];

// ---------- Pericardium (frosted sac) ----------
const periMat = mat({ color: '#f6dcd5', transparent: true, opacity: 0.2, roughness: 0.3, clearcoat: 0.6, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.2 });
const peri = new THREE.Mesh(surfaceNets((x, y, z) => shape.outer(x, y, z) - 0.09, [-1.25, -1.75, -1.1], [1.5, 1.15, 1.25], 0.07), periMat);
peri.renderOrder = 5; heart.add(peri); addPart('pericardium', peri, 'pericardium');

// ---------- Disease props ----------
const clot = new THREE.Mesh(lumpy(new THREE.IcosahedronGeometry(1, 3), 0.15, 5), mat({ color: '#4a0d14', roughness: 0.6, clearcoat: 0.3 }));
clot.position.set(shape.LAAc.cx, shape.LAAc.cy, shape.LAAc.cz); clot.visible = false; heart.add(clot);

// ---------- Blood flow ----------
const BLUE = new THREE.Color('#5b8cff'), RED = new THREE.Color('#ff3d55');
function flowPath(pts, color, marks) {
  const cv = curve(pts), len = cv.getLength(), S = 240, samples = cv.getSpacedPoints(S);
  const near = p => { let bi = 0, bd = 9; samples.forEach((s, i) => { const d = s.distanceTo(p); if (d < bd) { bd = d; bi = i; } }); return bi / S; };
  return { cv, len, color, tAV: near(marks.av), tApex: near(marks.apex), tSL: near(marks.sl) };
}
const RV_LOW = RV_APEX.clone().addScaledVector(SEP, 0.1).addScaledVector(DR, -0.12), LV_LOW = axisPt(1.35);
const R_MID = [[-0.6, 0.3, 0.0], TRI_C.toArray(), TRI_C.clone().addScaledVector(DR, 0.45).addScaledVector(SEP, 0.12).toArray(), RV_LOW.toArray(), RV_LOW.clone().lerp(INF_A, 0.55).addScaledVector(SEP, 0.12).toArray(), INF_A.toArray(), PUL_C.toArray(), ...PT_PTS.slice(1)];
const R_SRC = [[...SVC_PTS, [-0.64, 0.5, -0.04]], [...IVC_PTS, [-0.62, 0.22, -0.1]]];
const L_MID = [LA_C.clone().add(V3(0.08, -0.04, 0.06)).toArray(), MIT_C.toArray(), MIT_C.clone().addScaledVector(vMit.A, 0.45).toArray(), LV_LOW.toArray(), axisPt(0.8).addScaledVector(SEP, 0.16).toArray(), LVOT_A.toArray(), AO_C.toArray(), ...AORTA_PTS.slice(1, 5)];
const L_DST = [AORTA_PTS.slice(5), [archBranches[1].cv.getPointAt(0.5).toArray(), archBranches[1].cv.getPointAt(1).toArray()]];
const PATHS = [];
R_SRC.forEach(src => [LPA_PTS.slice(1), RPA_PTS.slice(1)].forEach(dst => PATHS.push(flowPath([...src, ...R_MID, ...dst], BLUE, { av: TRI_C, apex: RV_LOW, sl: PUL_C }))));
Object.values(PV_SRC).forEach(src => L_DST.forEach((dst, j) => PATHS.push(flowPath([...src, ...L_MID, ...dst], RED, { av: MIT_C, apex: LV_LOW, sl: AO_C }))));
const BN = isMobile() ? 200 : 300;
const bPos = new Float32Array(BN * 3), bCol = new Float32Array(BN * 3);
const blood = Array.from({ length: BN }, () => ({ k: Math.floor(Math.random() * PATHS.length), t: Math.random() }));
const bGeo = new THREE.BufferGeometry(); bGeo.setAttribute('position', new THREE.BufferAttribute(bPos, 3)); bGeo.setAttribute('color', new THREE.BufferAttribute(bCol, 3));
const bloodPts = new THREE.Points(bGeo, beatify(new THREE.PointsMaterial({ size: 0.058, map: DOT, vertexColors: true, transparent: true, depthWrite: false, clippingPlanes: CLIP_ALL, toneMapped: false })));
bloodPts.frustumCulled = false; bloodPts.renderOrder = 8; heart.add(bloodPts); addLayer('blood', bloodPts);
// jets (regurgitation, stenosis, shunt) and coronary flow
const JN = 90, jPos = new Float32Array(JN * 3), jCol = new Float32Array(JN * 3);
const jets = Array.from({ length: JN }, () => ({ life: 0, p: V3(), v: V3(), c: new THREE.Color() }));
const jGeo = new THREE.BufferGeometry(); jGeo.setAttribute('position', new THREE.BufferAttribute(jPos, 3)); jGeo.setAttribute('color', new THREE.BufferAttribute(jCol, 3));
const jetPts = new THREE.Points(jGeo, new THREE.PointsMaterial({ size: 0.05, map: DOT, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, clippingPlanes: CLIP_ALL, toneMapped: false }));
jetPts.frustumCulled = false; jetPts.renderOrder = 9; heart.add(jetPts); addLayer('blood', jetPts);
const CN = 54, cPos = new Float32Array(CN * 3), cCol = new Float32Array(CN * 3);
const cflow = Array.from({ length: CN }, (_, i) => ({ k: i % 4, t: Math.random() }));
const cGeo = new THREE.BufferGeometry(); cGeo.setAttribute('position', new THREE.BufferAttribute(cPos, 3)); cGeo.setAttribute('color', new THREE.BufferAttribute(cCol, 3));
const corPts = new THREE.Points(cGeo, beatify(new THREE.PointsMaterial({ size: 0.045, map: DOT, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, clippingPlanes: CLIP_ALL, toneMapped: false })));
corPts.frustumCulled = false; corPts.renderOrder = 9; heart.add(corPts); addLayer('coronary', corPts);
// electrical impulse sparks (drawn through the wall so the wiring reads from outside)
const IN = 64, iPos = new Float32Array(IN * 3), iCol = new Float32Array(IN * 3);
const iGeo = new THREE.BufferGeometry(); iGeo.setAttribute('position', new THREE.BufferAttribute(iPos, 3)); iGeo.setAttribute('color', new THREE.BufferAttribute(iCol, 3));
const impPts = new THREE.Points(iGeo, new THREE.PointsMaterial({ size: 0.09, map: DOT, vertexColors: true, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, clippingPlanes: CLIP_ALL, toneMapped: false }));
impPts.frustumCulled = false; impPts.renderOrder = 20; heart.add(impPts); addLayer('conduction', impPts);
// atrial surface sample for fibrillation sparks
const ATRIAL_SURF = [];
{ const p = base.geo.attributes.position; for (let i = 0; i < p.count; i += 7) { const y = p.getY(i); if (sdP(BASE, p.getX(i), y, p.getZ(i)) > 0.12 && Math.abs(shape.outer(p.getX(i), y, p.getZ(i))) < 0.03) ATRIAL_SURF.push(V3(p.getX(i), y, p.getZ(i))); } }

contactShadow(4.4, 3.2, -1.62, 0.0, 0.55);

/* ---------------------------------------------------------------------
   Labels
   --------------------------------------------------------------------- */
// where each chamber shows on the four-chamber section (centroid of its cavity on the cut plane)
function cutCentroid(f, z = CUTS.section.z - 0.01) {
  const c = V3(); let n = 0;
  for (let x = -1.1; x <= 1.3; x += 0.03) for (let y = -1.6; y <= 0.95; y += 0.03) if (f(x, y, z) < -0.03) { c.x += x; c.y += y; n++; }
  return n ? c.multiplyScalar(1 / n).setZ(z).toArray() : null;
}
const SEPT_MID = septumAt(0.7) || septumAt(0.5);
const LABEL_DEFS = [
  { k: 'ra', p: projectOuter(V3(-1.1, 0.38, 0.1), 0.01).toArray(), pCut: cutCentroid((x, y, z) => sdE(shape.RAc, x, y, z)), left: true },
  { k: 'rv', p: projectOuter(axisPt(0.75).addScaledVector(SEP, 1.2), 0.01).toArray(), pCut: cutCentroid(shape.rvCav), left: true },
  { k: 'la', p: projectOuter(V3(0.9, 0.5, -0.3), 0.01).toArray(), pCut: cutCentroid((x, y, z) => sdE(shape.LAc, x, y, z)) },
  { k: 'lv', p: projectOuter(axisPt(0.9).addScaledVector(SEP, -1.2), 0.01).toArray(), pCut: cutCentroid(shape.lvCav) },
  { k: 'septum', p: SEPT_MID.mid.toArray(), inside: true, minor: true },
  { k: 'tricuspid', p: TRI_C.toArray(), inside: true, minor: true, left: true, layer: 'valves' },
  { k: 'mitral', p: MIT_C.toArray(), inside: true, minor: true, layer: 'valves' },
  { k: 'aortic', p: AO_C.toArray(), inside: true, minor: true, layer: 'valves' },
  { k: 'pulmonic', p: PUL_C.toArray(), inside: true, minor: true, layer: 'valves' },
  { k: 'aorta', p: aorta.cv.getPointAt(0.36).add(V3(0, 0.3, 0)).toArray(), layer: 'vessels' },
  { k: 'pa', p: LPA_PTS[2].map((v, i) => v + [0, 0.2, 0][i]), layer: 'vessels' },
  { k: 'cavae', p: [-0.63, 1.3, -0.09], layer: 'vessels', left: true },
  { k: 'pv', p: PV_SRC.ls[0], layer: 'vessels' },
  { k: 'coronary', p: COR.find(c => c.k === 'lad').cv.getPointAt(0.45).toArray(), layer: 'coronary', mid: true },
  { k: 'conduction', p: SA.toArray(), pCut: bundleL[Math.min(2, bundleL.length - 1)].toArray(), layer: 'conduction', left: true, mid: true },
  { k: 'pericardium', p: [-1.12, -0.75, 0.55], layer: 'pericardium', whole: true, left: true },
];
for (const L of LABEL_DEFS) if (L.pCut === null) delete L.pCut;

/* ---------------------------------------------------------------------
   Rhythm engine: P and QRS events drive the ECG, the 3D beat,
   the electrical sparks and the heart sounds — all in sync.
   --------------------------------------------------------------------- */
const sim = { t: 0, P: [], Q: [], genP: 0.2, genQ: 0.2, wb: 0, key: '' };
const sevOf = k => (typeof sev !== 'undefined' ? sev[k] : 0);
function rhythmNow() {
  const on = state.mode === 'disease', d = on ? state.disease : null, s = on ? state.severity : 0;
  if (d === 'afib') return { key: 'afib', hr: 80 + 55 * s };
  if (d === 'block') { const deg = s < 1 / 3 ? 1 : s < 2 / 3 ? 2 : 3; return deg === 1 ? { key: 'sinus', hr: state.hr, pr: 0.24 + 0.36 * s } : { key: deg === 2 ? 'wenck' : 'chb', hr: 76, vr: 40 - 8 * smooth(0.67, 1, s) }; }
  const add = { cad: 8 * s, failure: 32 * s, mr: 6 * s, vsd: 10 * s }[d] || 0;
  return { key: 'sinus', hr: state.hr + add, pr: 0.16 };
}
function qMorph() {
  const d = state.mode === 'disease' ? state.disease : null, s = d ? sevOf(d) : 0;
  const m = { q: -0.08, r: 1, s: -0.22, st: 0, t: 0.28, w: 1 };
  if (d === 'cad') { m.st = s < 0.6 ? -0.14 * smooth(0.2, 0.6, s) : lerp(-0.14, 0.34, smooth(0.62, 0.86, s)); m.q -= 0.24 * smooth(0.86, 1, s); m.t = lerp(0.28, 0.36, smooth(0.62, 0.86, s)); }
  if (d === 'failure') { m.r = 1 - 0.38 * s; m.t = 0.28 - 0.12 * s; m.w = 1 + 1.1 * smooth(0.62, 1, s); }
  if (d === 'hcm') { m.r = 1 + 0.85 * s; m.s = -0.22 - 0.4 * s; m.q -= 0.16 * s; m.t = 0.28 - 0.56 * s; }
  if (d === 'as') { m.r = 1 + 0.6 * smooth(0.3, 1, s); m.t = 0.28 - 0.42 * smooth(0.5, 1, s); m.st = -0.06 * smooth(0.6, 1, s); }
  if (d === 'vsd') { m.r = 1 + 0.35 * s; m.s = -0.22 - 0.25 * s; }
  return m;
}
const pMorph = () => { const s = state.mode === 'disease' && state.disease === 'mr' ? sevOf('mr') : 0; return { a: 0.12 + 0.05 * s, notch: smooth(0.3, 0.8, s) }; };
function pushQ(t, m) { const prev = sim.Q[sim.Q.length - 1]; sim.Q.push({ t, m, rr: prev ? clamp(t - prev.t, 0.3, 2) : 0.85 }); }
function genBeats() {
  const R = rhythmNow();
  if (R.key !== sim.key) {
    sim.key = R.key; const lastQ = sim.Q.length ? sim.Q[sim.Q.length - 1].t : 0;
    sim.P = sim.P.filter(e => e.t <= sim.t); sim.Q = sim.Q.filter(e => e.t <= sim.t);
    sim.genP = sim.genQ = Math.max(sim.t + 0.12, lastQ + 0.45); sim.wb = 0;
  }
  let guard = 0;
  while (Math.min(sim.genP, sim.genQ) < sim.t + 2.5 && guard++ < 40) {
    if (R.key === 'sinus') {
      const rr = 60 / R.hr * (1 + 0.04 * (Math.random() - 0.5));
      sim.P.push({ t: sim.genP, m: pMorph() }); pushQ(sim.genP + R.pr, qMorph());
      sim.genP += rr; sim.genQ = sim.genP;
    } else if (R.key === 'afib') {
      const rr = 60 / R.hr * (0.55 + 0.9 * Math.random());
      pushQ(sim.genQ, qMorph()); sim.genQ += rr; sim.genP = sim.genQ;
    } else if (R.key === 'wenck') {
      const PRS = [0.2, 0.3, 0.37, null], pr = PRS[sim.wb++ % 4];
      sim.P.push({ t: sim.genP, m: pMorph(), blocked: pr === null });
      if (pr !== null) pushQ(sim.genP + pr, qMorph());
      sim.genP += 60 / R.hr; sim.genQ = sim.genP;
    } else { // complete heart block: independent atrial and ventricular clocks
      if (sim.genP <= sim.genQ) { sim.P.push({ t: sim.genP, m: pMorph(), blocked: true }); sim.genP += 60 / 78; }
      else { const m = qMorph(); m.w = 2.3; m.r = 0.85; m.t = -0.26; m.q = 0; pushQ(sim.genQ, m); sim.genQ += 60 / R.vr; }
    }
  }
  const old = sim.t - 7;
  while (sim.P.length && sim.P[0].t < old) sim.P.shift();
  while (sim.Q.length && sim.Q[0].t < old) sim.Q.shift();
}
function lastBefore(arr, t) { for (let i = arr.length - 1; i >= 0; i--) if (arr[i].t <= t) return arr[i]; return null; }
function nextAfter(arr, t) { for (const e of arr) if (e.t > t) return e; return null; }
const G = (x, w) => Math.exp(-(x * x) / (2 * w * w));
function contraction(t) {
  const q = lastBefore(sim.Q, t); if (!q) return 0;
  const a = t - q.t - 0.03 * q.m.w, sys = clamp(0.16 + 0.22 * q.rr, 0.24, 0.4);
  return smooth(0, 0.11, a) * (1 - smooth(sys - 0.06, sys + 0.08, a));
}
function atrialKick(t) { const p = lastBefore(sim.P, t); if (!p) return 0; const a = t - p.t - 0.06; return a > 0 && a < 0.14 ? Math.sin(Math.PI * a / 0.14) : 0; }
function ecgAt(t) {
  let v = 0;
  for (let i = sim.P.length - 1; i >= 0; i--) {
    const P = sim.P[i], a = t - P.t; if (a < -0.1) continue; if (a > 0.25) break;
    v += P.m.notch > 0.05 ? P.m.a * 0.8 * (G(a - 0.035, 0.02) + (0.7 + 0.3 * P.m.notch) * G(a - 0.085, 0.02)) * (1 + 0.3 * P.m.notch) : P.m.a * G(a - 0.05, 0.025);
  }
  for (let i = sim.Q.length - 1; i >= 0; i--) {
    const Q = sim.Q[i], a = t - Q.t; if (a < -0.12) continue; if (a > 0.6) break;
    const m = Q.m, w = m.w;
    v += m.q * G(a + 0.022 * w, 0.008 * w) + m.r * G(a, 0.011 * w) + m.s * G(a - 0.023 * w, 0.009 * w);
    v += m.st * smooth(0.03 * w, 0.065 * w, a) * (1 - smooth(0.2, 0.3, a));
    v += m.t * G(a - 0.27 - 0.02 * (w - 1), 0.05 * (w > 1.5 ? 1.3 : 1));
  }
  if (sim.key === 'afib') { const s = sevOf('afib'); v += (0.025 + 0.04 * s) * (Math.sin(t * 36.1) + 0.7 * Math.sin(t * 45.7 + 1.3) + 0.5 * Math.sin(t * 58.3 + 2.1)); }
  return v + 0.006 * Math.sin(t * 2.1);
}
const ECG_NORMAL = { q: -0.08, r: 1, s: -0.22, st: 0, t: 0.28, w: 1 };
function ecgHealthyAt(t) { // normal sinus rhythm at the chosen heart rate: P, PR 0.16 s, QRS, T
  const rr = 60 / state.hr, m = ECG_NORMAL; let v = 0;
  const k0 = Math.floor(t / rr);
  for (let k = k0 - 1; k <= k0 + 1; k++) {
    const p = k * rr, a = t - p, aq = a - 0.16;
    v += 0.12 * G(a - 0.05, 0.025);
    v += m.q * G(aq + 0.022, 0.008) + m.r * G(aq, 0.011) + m.s * G(aq - 0.023, 0.009) + m.t * G(aq - 0.27, 0.05);
  }
  return v + 0.006 * Math.sin(t * 2.1);
}
function measuredHR() {
  const q = sim.Q.filter(e => e.t <= sim.t).slice(-5); if (q.length < 2) return rhythmNow().hr || 72;
  return 60 / ((q[q.length - 1].t - q[0].t) / (q.length - 1));
}
function efOf(d, s) {
  return Math.round({ cad: 62 - 27 * smooth(0.6, 0.95, s), failure: 62 - 44 * s, hcm: 62 + 10 * s, as: 62 - 14 * smooth(0.6, 1, s), mr: 62 + 6 * s, afib: 62 - 8 * s }[d] ?? 62);
}
function rhythmName() {
  const k = sim.key;
  if (k === 'afib') return 'Atrial fibrillation';
  if (k === 'wenck') return '2° block (Wenckebach)';
  if (k === 'chb') return 'Complete block';
  if (state.mode === 'disease' && state.disease === 'block') return '1° AV block';
  const hr = measuredHR(); return hr > 100 ? 'Sinus tachycardia' : hr < 60 ? 'Sinus bradycardia' : 'Sinus rhythm';
}

/* ---------------------------------------------------------------------
   Per-frame disease visuals
   --------------------------------------------------------------------- */
let geoKey = JSON.stringify(GEO0), geoWant = geoKey, geoWantAt = 0;
function geoTarget() {
  const on = state.mode === 'disease', d = state.disease, s = on ? state.severity : 0, q = v => Math.round(v * 8) / 8;
  return { lvDil: q(d === 'failure' ? s : 0), rvDil: q(d === 'failure' ? 0.6 * s : d === 'vsd' ? 0.45 * s : 0), laDil: q(d === 'mr' ? 0.8 * s : d === 'afib' ? 0.5 * s : d === 'failure' ? 0.3 * s : 0), hcm: q(d === 'hcm' ? s : d === 'as' ? 0.45 * s : 0), vsd: q(d === 'vsd' ? s : 0) };
}
function applyGeometry(g) {
  const b = myoGeometry(g);
  shape = b.S; setShapeUniforms(shape);
  myo.geometry = myoCut.geometry = b.geo;
  buildCoronaries();
  clot.position.set(shape.LAAc.cx, shape.LAAc.cy, shape.LAAc.cz);
}
let simT0 = 0;
function heartFrame(dt, time) {
  sim.t += dt; genBeats();
  const t = sim.t, on = state.layers;
  // geometry for conditions that reshape the muscle (debounced, cached)
  const want = JSON.stringify(geoTarget());
  if (want !== geoWant) { geoWant = want; geoWantAt = time; }
  if (geoWant !== geoKey && time - geoWantAt > 0.18) { geoKey = geoWant; applyGeometry(JSON.parse(geoKey)); }

  const s = k => sev[k];
  const ef = efOf(state.mode === 'disease' ? state.disease : null, state.mode === 'disease' ? state.severity : 0);
  const vRaw = contraction(t);
  let aK = atrialKick(t);
  if (sim.key === 'afib') aK = 0.16 * s('afib') * (0.5 + 0.5 * Math.sin(t * 41) * Math.sin(t * 27 + 1));
  HU.uV.value = reduceMotion ? 0 : vRaw * clamp(ef / 62, 0.3, 1.15);
  HU.uA.value = reduceMotion ? 0 : aK;
  HU.uInf.value = smooth(0.62, 0.9, s('cad'));
  HU.uCut.value.set(clipCur.x, clipCur.y, clipCur.z);
  // electrical glow
  const lp = lastBefore(sim.P, t), lq = lastBefore(sim.Q, t);
  const bump = (x, a, b) => x > a && x < b ? Math.sin(Math.PI * (x - a) / (b - a)) : 0;
  HU.uGlowA.value = on.conduction ? (lp ? bump(t - lp.t, 0, 0.11) : 0) + (sim.key === 'afib' ? 0.22 * s('afib') * Math.abs(Math.sin(t * 23) * Math.sin(t * 31)) : 0) : 0;
  HU.uGlowV.value = on.conduction && lq ? bump(t - lq.t, -0.01, 0.12) : 0;

  // valves
  const oAV = 1 - smooth(0.03, 0.2, vRaw), oSL = smooth(0.28, 0.6, vRaw);
  const asS = s('as'), mrS = s('mr');
  updateValve(vMit, oAV * (1 - 0.15 * s('hcm')), 0.42 * smooth(0.05, 1, mrS) * (1 - oAV), smooth(0, 0.7, mrS));
  updateValve(vTri, oAV);
  updateValve(vAo, Math.min(oSL, 1 - 0.74 * asS));
  updateValve(vPul, oSL);
  updateChordae();
  vAo.m.color.copy(vAo.color).lerp(_c.set('#e2c770'), asS);
  vAo.m.roughness = 0.5 + 0.3 * asS;

  // disease props
  const cad = s('cad'); plaque.visible = cad > 0.02 && on.coronary;
  if (plaque.visible) plaque.scale.setScalar(0.034 + 0.05 * smooth(0, 0.6, cad));
  const af = s('afib'); clot.visible = af > 0.5;
  if (clot.visible) clot.scale.set(0.06, 0.045, 0.05).multiplyScalar(smooth(0.5, 0.95, af));

  // blood
  const kEj = clamp(ef / 62, 0.3, 1.2);
  if (on.blood) {
    for (let i = 0; i < BN; i++) {
      const b = blood[i], P = PATHS[b.k];
      let sp, cap = 1;
      if (b.t < P.tAV) { sp = 0.22 + 0.8 * oAV; if (oAV < 0.25) cap = P.tAV - 0.004; }
      else if (b.t < P.tApex) sp = 0.12 + 0.7 * oAV;
      else if (b.t < P.tSL) { sp = oSL > 0.15 ? 2.6 * oSL * kEj : 0.03; if (oSL < 0.15) cap = P.tSL - 0.004; }
      else sp = 0.45 + 2.3 * oSL * kEj;
      b.t = Math.min(b.t + sp * dt / P.len, cap, 1.0001);
      if (b.t >= 1) { b.k = Math.floor(Math.random() * PATHS.length); b.t = 0; }
      P.cv.getPointAt(Math.min(b.t, 1), _Q);
      bPos.set([_Q.x, _Q.y, _Q.z], i * 3);
      const a = smooth(0, 0.03, b.t) * (1 - smooth(0.97, 1, b.t));
      bCol.set([P.color.r * a, P.color.g * a, P.color.b * a], i * 3);
    }
    bGeo.attributes.position.needsUpdate = true; bGeo.attributes.color.needsUpdate = true;
    updateJets(dt, vRaw, oSL);
  }
  // coronary flow — mostly between beats
  if (on.coronary) {
    const cs = smooth(0.25, 0.85, cad);
    for (let i = 0; i < CN; i++) {
      const f = cflow[i], c = COR[[1, 2, 3, 4][f.k]] || COR[1];
      const isLad = c.k === 'lad' || c.k === 'd1';
      let sp = (0.12 + 0.55 * (1 - vRaw)) * (isLad ? 1 - 0.95 * cs : 1);
      f.t += sp * dt / c.len * 1.6;
      if (f.t >= 1) { f.t = 0; f.k = Math.floor(Math.random() * 4); }
      c.cv.getPointAt(f.t, _Q); cPos.set([_Q.x, _Q.y, _Q.z], i * 3);
      let a = smooth(0, 0.05, f.t) * (1 - smooth(0.9, 1, f.t));
      if (isLad && f.t > PLAQUE_T) a *= 1 - 0.9 * cs;
      cCol.set([1.0 * a, 0.35 * a, 0.35 * a], i * 3);
    }
    cGeo.attributes.position.needsUpdate = true; cGeo.attributes.color.needsUpdate = true;
  }
  updateImpulses(t);
}
function spawnJet(from, dir, speed, spread, life, color) {
  const j = jets.find(q => q.life <= 0); if (!j) return;
  j.p.copy(from); j.v.copy(dir).add(V3((Math.random() - 0.5) * spread, (Math.random() - 0.5) * spread, (Math.random() - 0.5) * spread)).normalize().multiplyScalar(speed * (0.75 + 0.5 * Math.random()));
  j.life = j.max = life; j.c.set(color);
}
let jetAcc = 0;
function updateJets(dt, vRaw, oSL) {
  const d = state.mode === 'disease' ? state.disease : null, s = d ? sev[d] : 0;
  if (d && s > 0.02) {
    jetAcc += dt * 90;
    while (jetAcc >= 1) {
      jetAcc -= 1;
      if (d === 'mr' && vRaw > 0.25 && Math.random() < s) spawnJet(MIT_C.clone().addScaledVector(vMit.A, 0.04), vMit.A.clone().negate(), 1.5, 0.5, 0.42, '#ffb347');
      if (d === 'as' && oSL > 0.25 && Math.random() < s) spawnJet(AO_C.clone().addScaledVector(vAo.A, 0.03), vAo.A, 2.6, 0.18, 0.4, '#ffd86b');
      if (d === 'vsd' && vRaw > 0.25 && Math.random() < 0.3 + 0.5 * s) spawnJet(VSD_AT(0.45), VSD_AT(1).sub(VSD_AT(0)), 1.3, 0.45, 0.5, '#d68bff');
      if (d === 'hcm' && oSL > 0.25 && Math.random() < 0.6 * smooth(0.4, 1, s)) spawnJet(LVOT_A.clone().lerp(AO_C, 0.4), AO_C.clone().sub(LVOT_A).normalize(), 1.9, 0.3, 0.35, '#ffd86b');
    }
  } else jetAcc = 0;
  for (let i = 0; i < JN; i++) {
    const j = jets[i];
    if (j.life > 0) {
      j.life -= dt; j.p.addScaledVector(j.v, dt); j.v.multiplyScalar(1 - dt * 1.5);
      const a = clamp(j.life / j.max, 0, 1) * smooth(0, 0.1, j.max - j.life + 0.02);
      jPos.set([j.p.x, j.p.y, j.p.z], i * 3); jCol.set([j.c.r * a, j.c.g * a, j.c.b * a], i * 3);
    } else jCol.set([0, 0, 0], i * 3);
  }
  jGeo.attributes.position.needsUpdate = true; jGeo.attributes.color.needsUpdate = true;
}
const YEL = [1, 0.85, 0.35], REDI = [1, 0.3, 0.25];
function updateImpulses(t) {
  let n = 0;
  const put = (p, c, a) => { if (n >= IN || a <= 0.01) return; iPos.set([p.x, p.y, p.z], n * 3); iCol.set([c[0] * a, c[1] * a, c[2] * a], n * 3); n++; };
  if (state.layers.conduction) {
    for (const P of sim.P) {
      const a = t - P.t; if (a < 0 || a > 0.4) continue;
      if (a < 0.12) for (let k = 0; k < ATRIAL_PATHS.length; k++) { const u = clamp(a / (k > 2 ? 0.1 : 0.09), 0, 1); if (u < 1) { put(ATRIAL_PATHS[k].getPointAt(u), YEL, 1); put(ATRIAL_PATHS[k].getPointAt(Math.max(0, u - 0.12)), YEL, 0.45); } }
      if (a < 0.08) put(SA, YEL, 1.4 * (1 - a / 0.08));
      const q = nextAfter(sim.Q, P.t);
      const conducted = !P.blocked && q && q.t - P.t < 0.6;
      if (a > 0.08) { const end = conducted ? q.t - P.t - 0.07 : 0.24; if (a < end) put(AVN, conducted ? YEL : REDI, 0.5 + 0.4 * Math.sin(a * 60)); else if (!conducted && a < end + 0.1) put(AVN, REDI, 1 - (a - end) / 0.1); }
    }
    for (const Q of sim.Q) {
      const a = t - Q.t; if (a < -0.08 || a > 0.1) continue;
      const w = Q.m.w;
      const u1 = (a + 0.07) / 0.035; if (u1 > 0 && u1 < 1 && w < 1.5) put(CONDUCTION.his.getPointAt(u1), YEL, 1);
      const u2 = (a + 0.035) / (0.04 * w); if (u2 > 0 && u2 < 1) { put(CONDUCTION.rbb.getPointAt(u2), YEL, 1); put(CONDUCTION.lbb.getPointAt(u2), YEL, 1); }
      const u3 = (a - 0.005) / (0.045 * w); if (u3 > 0 && u3 < 1) PURK.forEach(c => put(c.getPointAt(u3), YEL, 0.9));
    }
    if (sim.key === 'afib') { const k = 8 + Math.round(14 * sev.afib); for (let i = 0; i < k && ATRIAL_SURF.length; i++) put(ATRIAL_SURF[Math.floor(Math.random() * ATRIAL_SURF.length)], YEL, 0.4 + 0.6 * Math.random()); }
  }
  for (let i = n; i < IN; i++) iCol.set([0, 0, 0], i * 3);
  iGeo.attributes.position.needsUpdate = true; iGeo.attributes.color.needsUpdate = true;
}

/* ---------------------------------------------------------------------
   Condition page: live ECG + stethoscope
   --------------------------------------------------------------------- */
let ecgCv = null, ecgRefCv = null, vitalsAt = 0;
const EW = 340, EH = 150, ERH = 112, ESPAN = 4, HEALTHY = '#30d158', REF = '#d9dee6'; // REF: neutral, so it never matches a condition's colour
function drawECG(cv = ecgCv, fn = ecgAt, col = state.mode === 'disease' ? DISEASES[state.disease].c : HEALTHY, H = EH) {
  const dpr = 2, g = cv.getContext('2d');
  if (cv.width !== EW * dpr || cv.height !== H * dpr) { cv.width = EW * dpr; cv.height = H * dpr; }
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, EW, H);
  const pxs = EW / ESPAN, y0 = H * 0.6, k = 44;
  g.strokeStyle = 'rgba(255,90,110,.07)'; g.lineWidth = 1;
  for (let i = 0; i <= ESPAN * 5; i++) { const x = Math.round(i * pxs * 0.2) + 0.5; g.strokeStyle = i % 5 ? 'rgba(255,90,110,.08)' : 'rgba(255,90,110,.17)'; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  for (let i = -6; i <= 6; i++) { const y = Math.round(y0 + i * k * 0.5) + 0.5; if (y < 0 || y > H) continue; g.strokeStyle = i % 2 ? 'rgba(255,90,110,.08)' : 'rgba(255,90,110,.17)'; g.beginPath(); g.moveTo(0, y); g.lineTo(EW, y); g.stroke(); }
  const baseT = Math.floor(sim.t / ESPAN) * ESPAN, cursor = (sim.t - baseT) / ESPAN * EW;
  g.strokeStyle = col; g.lineWidth = 1.8; g.lineJoin = 'round'; g.beginPath();
  let pen = false;
  for (let px = 0; px <= EW; px += 1) {
    let tt = baseT + px / EW * ESPAN;
    if (tt > sim.t) { tt -= ESPAN; if (tt + ESPAN - sim.t < 0.16) { pen = false; continue; } }
    const y = clamp(y0 - fn(tt) * k, 3, H - 3);
    if (pen) g.lineTo(px, y); else { g.moveTo(px, y); pen = true; }
  }
  g.stroke();
  const yc = clamp(y0 - fn(sim.t) * k, 3, H - 3);
  g.fillStyle = '#fff'; g.shadowColor = col; g.shadowBlur = 10; g.beginPath(); g.arc(cursor, yc, 2.6, 0, TAU); g.fill(); g.shadowBlur = 0;
}
function updateVitals() {
  const hr = Math.round(measuredHR()), d = state.mode === 'disease' ? state.disease : null, ef = efOf(d, d ? state.severity : 0);
  const hrEl = $('#vHR'), efEl = $('#vEF'), rhEl = $('#vRh'); if (!hrEl) return;
  const rh = $('#ecgRefHr'); if (rh) rh.textContent = `Normal · ${state.hr} bpm`;
  hrEl.innerHTML = `${hr}<small>bpm</small>`; hrEl.className = hr > 110 || hr < 45 ? 'bad' : hr > 100 || hr < 60 ? 'warn' : '';
  efEl.innerHTML = `${ef}<small>%</small>`; efEl.className = ef < 40 ? 'bad' : ef < 52 || ef > 70 ? 'warn' : '';
  rhEl.textContent = rhythmName(); rhEl.className = 'sm' + (sim.key === 'sinus' && !(d === 'block') ? '' : ' warn');
}
function diseaseExtras(D) {
  return `
      <div class="sec"><h3>Live ECG · Lead II</h3><div class="box">
        <div class="vitals"><div><b id="vHR">–</b><span>Heart rate</span></div><div><b id="vRh" class="sm">–</b><span>Rhythm</span></div><div><b id="vEF">–</b><span>Pumping (EF)</span></div></div>
        <canvas class="chart" id="ecgCv" width="${EW * 2}" height="${EH * 2}" aria-label="Live ECG trace"></canvas>
        <div class="ecg-meta"><span id="ecgLg"></span><span>25 mm/s · 10 mm/mV</span></div>
        <canvas class="chart ecg-ref" id="ecgRefCv" width="${EW * 2}" height="${ERH * 2}" aria-label="Healthy ECG for comparison"></canvas>
        <div class="ecg-meta"><span><i style="--lc:${REF}"></i>Healthy heart</span><span id="ecgRefHr"></span></div>
        <div class="callout">${ICONS.info}<span>${D.ecg}</span></div>
      </div></div>
      <div class="sec"><h3>Listen · Stethoscope</h3><div class="box">
        <div class="listen">
          <button class="play" id="playBtn" aria-label="Play">${ICONS.play}</button>
          <div class="seg" id="lisSeg"><div class="seg-thumb"></div><button data-v="h">Healthy</button><button data-v="d" class="on">${D.short || D.name}</button></div>
        </div>
        <div class="chips listen-chips">${D.sounds.map(s => `<span class="chip">${s}</span>`).join('')}</div>
        <p class="v-cap">${D.lnote} Press play, then switch between the two to compare. Heart sounds are low-pitched — headphones help; keep the volume comfortable.</p>
      </div></div>`;
}
function diseaseMount(D) {
  ecgCv = $('#ecgCv'); ecgRefCv = $('#ecgRefCv'); hs.listen = 'd';
  $('#playBtn').addEventListener('click', () => hsPlay(!hs.playing));
  const ls = $('#lisSeg'); ls.style.setProperty('--c', D.c); ls.classList.add('dis');
  segInit(ls, v => { hs.listen = v; ls.classList.toggle('dis', v === 'd'); if (hs.ctx) hs.hNext = hs.ctx.currentTime + 0.1; if (!hs.playing) hsPlay(true); });
}
function diseaseSync() {
  const D = DISEASES[state.disease], lg = $('#ecgLg');
  if (lg) lg.innerHTML = `<i style="--lc:${state.mode === 'disease' ? D.c : HEALTHY}"></i>${state.mode === 'disease' ? (D.short || D.name) + ' · ' + stageOf(D, state.severity) : 'Healthy heart'}`;
  vitalsAt = 0;
}
function diseaseLeave() { if (hs.playing) hsPlay(false); ecgCv = ecgRefCv = null; }
function hudMetric(D) {
  const ef = efOf(state.disease, state.severity), hr = Math.round(state.mode === 'disease' ? measuredHR() : 72);
  return `<span class="iop ${ef < 40 || hr > 110 || hr < 45 ? 'high' : ef < 52 || hr > 100 || hr < 60 ? 'warn' : ''}">${hr} bpm · EF ${ef}%</span>`;
}

/* Heart sounds (Web Audio): thumps for S1–S4 and filtered-noise murmurs */
const hs = { ctx: null, playing: false, listen: 'd', timer: null, master: null, noise: null, hNext: 0 };
function hsInit() {
  if (hs.ctx) return true;
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
  const ctx = hs.ctx = new AC();
  hs.master = ctx.createGain(); hs.master.gain.value = 0;
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16;
  hs.master.connect(comp); comp.connect(ctx.destination);
  const nb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; hs.noise = nb;
  return true;
}
function thump(t, f, bpf, amp, dec = 0.11) {
  if (amp <= 0.01) return;
  const ctx = hs.ctx, o = ctx.createOscillator(), g = ctx.createGain();
  o.frequency.setValueAtTime(f * 1.3, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.03);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(amp, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dec);
  o.connect(g); g.connect(hs.master); o.start(t); o.stop(t + dec + 0.02);
  const n = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), ng = ctx.createGain();
  n.buffer = hs.noise; bp.type = 'bandpass'; bp.frequency.value = bpf; bp.Q.value = 1.6;
  ng.gain.setValueAtTime(0.0001, t); ng.gain.exponentialRampToValueAtTime(amp * 1.3, t + 0.006); ng.gain.exponentialRampToValueAtTime(0.0001, t + dec * 0.6);
  n.connect(bp); bp.connect(ng); ng.connect(hs.master); n.start(t, Math.random()); n.stop(t + dec);
}
function murmur(t0, t1, shape, bpf, q, amp) {
  if (amp <= 0.01 || t1 <= t0 + 0.03) return;
  const ctx = hs.ctx, n = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
  n.buffer = hs.noise; bp.type = 'bandpass'; bp.frequency.value = bpf; bp.Q.value = q;
  g.gain.setValueAtTime(0, t0);
  if (shape === 'cresc') { g.gain.linearRampToValueAtTime(amp, t0 + (t1 - t0) * 0.45); g.gain.linearRampToValueAtTime(0, t1); }
  else { g.gain.linearRampToValueAtTime(amp, t0 + 0.03); g.gain.setValueAtTime(amp, t1 - 0.03); g.gain.linearRampToValueAtTime(0, t1); }
  n.connect(bp); bp.connect(g); g.connect(hs.master); n.start(t0, Math.random()); n.stop(t1 + 0.02);
}
function profile(healthy) {
  const p = { s1: 0.8, s2: 0.6, s3: 0, s4: 0, mur: null };
  if (healthy || state.mode !== 'disease') return p;
  const d = state.disease, s = sev[d];
  if (d === 'cad') p.s4 = 0.5 * smooth(0.6, 0.9, s);
  if (d === 'failure') { p.s3 = 0.6 * smooth(0.15, 0.7, s); p.s1 = 0.8 - 0.25 * s; }
  if (d === 'hcm') { p.mur = ['cresc', 300, 0.9, 0.32 * s]; p.s4 = 0.35 * s; }
  if (d === 'as') { p.mur = ['cresc', 340, 0.8, 0.45 * s]; p.s2 = 0.6 * (1 - 0.75 * s); }
  if (d === 'mr') { p.mur = ['holo', 480, 1.1, 0.34 * s]; p.s1 = 0.8 * (1 - 0.5 * s); }
  if (d === 'vsd') { p.mur = ['holo', 620, 0.8, 0.45 * (1 - 0.35 * s) * smooth(0, 0.15, s)]; }
  if (d === 'afib' || sim.key === 'chb') p.s1 = 0.45 + 0.5 * Math.random();
  return p;
}
function playBeat(t, rr, p) {
  const s2 = t + clamp(0.1 + 0.3 * rr, 0.26, 0.4);
  if (p.s4) thump(t - 0.1, 48, 80, p.s4, 0.09);
  thump(t + 0.02, 62, 120, p.s1);
  thump(s2, 85, 190, p.s2, 0.08);
  if (p.s3) thump(s2 + 0.15, 42, 75, p.s3, 0.12);
  if (p.mur) { const [sh, f, q, a] = p.mur; murmur(sh === 'holo' ? t + 0.03 : t + 0.07, sh === 'holo' ? s2 : s2 - 0.04, sh, f, q, a); }
}
function hsSchedule() {
  const ctx = hs.ctx, now = ctx.currentTime;
  if (hs.listen === 'h' || state.mode !== 'disease') {
    if (hs.hNext < now) hs.hNext = now + 0.05;
    while (hs.hNext < now + 0.35) { playBeat(hs.hNext, 0.83, profile(true)); hs.hNext += 60 / 72; }
  } else {
    for (const q of sim.Q) {
      if (q.sch || q.t < sim.t - 0.02 || q.t > sim.t + 0.35) continue;
      q.sch = true; playBeat(now + (q.t - sim.t) + 0.05, q.rr, profile(false));
    }
  }
}
function hsPlay(on) {
  if (on && !hsInit()) { toast('Audio is not supported in this browser', 'bad'); return; }
  if (!hs.ctx) return;
  hs.playing = on;
  if (on) {
    hs.ctx.resume(); hs.hNext = hs.ctx.currentTime + 0.1;
    sim.Q.forEach(q => { if (q.t > sim.t) q.sch = false; });
    hs.master.gain.setTargetAtTime(0.9, hs.ctx.currentTime, 0.05);
    clearInterval(hs.timer); hs.timer = setInterval(hsSchedule, 80); hsSchedule();
  } else { clearInterval(hs.timer); hs.master.gain.setTargetAtTime(0, hs.ctx.currentTime, 0.04); }
  const b = $('#playBtn'); if (b) { b.innerHTML = on ? ICONS.pause : ICONS.play; b.setAttribute('aria-label', on ? 'Pause' : 'Play'); }
}

/* ---------------------------------------------------------------------
   Kit hooks
   --------------------------------------------------------------------- */
function labelHidden(l, pos) { return pos.z > clipCur.z + 0.04 || pos.y > clipCur.y + 0.04; }
function onLayer(k, on) {
  if (k === 'conduction' && !on) impPts.visible = false;
  if (k === 'coronary') plaque.visible = on && sev.cad > 0.02;
}
const REGION_INDEX = { ra: 0, rv: 1, la: 2, lv: 3, septum: 4 };
function organHighlight(key, color, amt) {
  HU.uHLReg.value = key in REGION_INDEX ? REGION_INDEX[key] : -1;
  HU.uHLCol.value.copy(color); HU.uHLAmt.value = amt * 0.8;
}
function organInit() {
  const r = $('#hrRange');
  const sync = () => { r.style.setProperty('--p', r.value + '%'); state.hr = Math.round(40 + r.value * 1.2); $('#hrVal').textContent = state.hr + ' bpm'; };
  r.addEventListener('input', sync); sync();
  window.__heartBuildMs = Math.round(buildMs);
}
function organFrame(dt, time) {
  heartFrame(dt, time);
  if (ecgCv) {
    drawECG();
    if (ecgRefCv) drawECG(ecgRefCv, ecgHealthyAt, REF, ERH);
    if (time - vitalsAt > 0.4) { vitalsAt = time; updateVitals(); if (state.mode === 'disease') updateHUD(); }
  }
}
