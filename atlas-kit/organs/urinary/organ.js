import { mergeVertices, mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';


/* =====================================================================
   Urinary Atlas — organ module for the Atlas kit (see atlas-kit/README.md)
   Model space: x → patient's left (viewer's right), y → up, z → anterior.
   6.6 units per metre; the kidneys are centred near y = 2.03. The organs, vessels and bones
   are BodyParts3D models baked into organ.data (see tools/README.md).
   ===================================================================== */
const CONFIG = {
  id: 'urinary', heroView: 'hero', introCut: 'none', resetCut: 'none', quizCut: 'none',
  defaultDisease: 'stones', glass: ['skeleton'], minorDist: 7.5,
  quizPool: ['leftKidney', 'rightKidney', 'cortex', 'medulla', 'calyces', 'adrenal', 'glomerulus', 'tubules', 'collectingDuct', 'ureters', 'bladder', 'sphincters', 'urethra', 'renalArtery', 'renalVein', 'aorta', 'skeleton'],
  quizLayers: ['body', 'kidneys', 'tract', 'vessels', 'zoom'],
  conditionGroups: [
    ['Blockage', ['stones', 'bph']],
    ['Infection', ['uti']],
    ['Kidney disease', ['ckd', 'pkd']],
    ['Cancer', ['bladderCa']],
  ],
  state: { trip: null, sex: 'f' },
};
/* "Opened" is not one flat plane: each kidney is cut along its own coronal plane, and the
   ureters, bladder and urethra are each split through their own middle (see OPEN below). */
const CUTS = { none: {}, open: {} };


/* =====================================================================
   Content
   ===================================================================== */
const PARTS = {
  leftKidney: { name: 'Left Kidney', group: 'Kidneys', c: '#d0654f', tag: 'A bean-shaped filter beside the spine',
    about: `A bean-shaped organ about 11 cm long — roughly the size of a fist — tucked against the back muscles under the lowest ribs. Its notch, the <b>hilum</b>, faces the spine: the renal artery, renal vein and the start of the ureter pass through it. A tough capsule and a cushion of fat surround it.`,
    fn: `Cleans the blood about 300 times a day. Its million or so <b>nephrons</b> filter the blood, take back what the body needs and turn the rest into urine. It also helps control blood pressure, makes the hormone that tells the bone marrow to make red blood cells (EPO) and activates vitamin D.`,
    clin: `Because the kidneys sit high at the back, kidney pain is felt in the flank, just below the ribs. The left renal vein crosses in front of the aorta on its way to the vena cava.`,
    facts: [['≈ 11 cm', 'Long'], ['≈ 150 g', 'Weight'], ['≈ 1 million', 'Nephrons'], ['T12–L3', 'Level of the spine']],
    view: 'kidneyL', cut: null },
  rightKidney: { name: 'Right Kidney', group: 'Kidneys', c: '#d0654f', tag: 'Sits a little lower than the left',
    about: `A mirror image of the left kidney, but usually 1–2 cm lower because the liver sits above it. Its short renal vein drains straight into the inferior vena cava, and its renal artery passes behind the vena cava.`,
    fn: `Shares the work equally with the left: together the kidneys filter about 180 litres of fluid a day and make only 1–2 litres of urine.`,
    clin: `One healthy kidney can do the work of two, so people who donate a kidney live normal lives. A kidney infection (pyelonephritis) usually affects one side, causing fever and flank pain.`,
    facts: [['1–2 cm', 'Lower than the left'], ['≈ 20%', 'Of the heart’s output (both)'], ['One', 'Is enough to live'], ['Behind', 'The gut lining']],
    view: 'kidneyR', cut: null },
  cortex: { name: 'Renal Cortex', group: 'Inside the kidney', c: '#e08470', tag: 'Outer layer where the blood is filtered',
    about: `The outer, grainy layer of the kidney, just under the capsule — choose Opened to see it in a slice. It dips between the pyramids as the <b>renal columns</b>. It holds all the glomeruli and most of the coiled tubules.`,
    fn: `Where the blood is filtered: about a fifth of the plasma flowing through the glomeruli leaks out as filtrate, which then runs through the tubules.`,
    clin: `In chronic kidney disease the cortex thins and scars, so the kidneys shrink — an ultrasound shows small, bright kidneys.`,
    facts: [['≈ 1 cm', 'Thick'], ['All', 'The glomeruli'], ['Renal columns', 'Between pyramids'], ['Capsule', 'Tough outer coat']],
    view: 'kidneyOpen', cut: 'open' },
  medulla: { name: 'Renal Medulla (Pyramids)', group: 'Inside the kidney', c: '#b8404f', tag: 'Striped cones that concentrate urine',
    about: `The inner part of the kidney forms 8–18 cone-shaped <b>renal pyramids</b>, striped by the loops of Henle and collecting ducts running through them. Each tip — a <b>papilla</b> — points into a cup-shaped minor calyx.`,
    fn: `Builds up a very salty zone deep in the medulla, so water can be drawn out of the collecting ducts. This lets you make concentrated urine when you are short of water.`,
    clin: `Some medicines (such as long-term high-dose painkillers) and sickle cell disease can damage the papillae, which may break off and block the ureter.`,
    facts: [['8–18', 'Pyramids'], ['Papilla', 'Tip of each'], ['Up to 4×', 'Saltier than blood'], ['Striped', 'By tubules']],
    view: 'kidneyOpen', cut: 'open' },
  calyces: { name: 'Calyces & Renal Pelvis', group: 'Inside the kidney', c: '#f0d58a', tag: 'The funnel that collects urine',
    about: `Urine drips from each papilla into a <b>minor calyx</b>. Minor calyces join into 2–3 <b>major calyces</b>, which merge into the <b>renal pelvis</b> — a funnel in the hilum that narrows into the ureter. Pale fat fills the space around them (the renal sinus).`,
    fn: `Smooth muscle in their walls contracts in waves, pushing urine on toward the ureter.`,
    clin: `If urine can’t drain — for example because a stone is stuck in the ureter — the calyces and pelvis balloon (hydronephrosis). Most kidney stones form here.`,
    facts: [['8–18', 'Minor calyces'], ['2–3', 'Major calyces'], ['≈ 5–7 mL', 'Pelvis volume'], ['Hilum', 'Where it leaves']],
    view: 'kidneyOpen', cut: 'open' },
  adrenal: { name: 'Adrenal Glands', group: 'Kidneys', c: '#f0b54a', tag: 'Hormone glands on top of each kidney',
    about: `Small yellow glands capping each kidney — triangular on the right, crescent-shaped on the left. They are not part of the urinary system, but sit inside the same fat.`,
    fn: `The outer cortex makes cortisol (a stress hormone) and <b>aldosterone</b>, which tells the kidneys to hold on to salt and water. The inner medulla releases adrenaline.`,
    clin: `A tumor that makes too much aldosterone causes high blood pressure and low potassium. Adrenaline-making tumors cause attacks of pounding heart, headache and sweating.`,
    facts: [['≈ 5 g', 'Each'], ['Aldosterone', 'Salt & water'], ['Cortisol', 'Stress hormone'], ['Adrenaline', 'Fight or flight']],
    view: 'adrenal', cut: null },
  glomerulus: { name: 'Glomerulus & Bowman’s Capsule', group: 'Nephron (close-up)', c: '#ff6b6b', tag: 'The filter at the start of every nephron',
    about: `A tight knot of leaky capillaries (red) cupped by the glassy <b>Bowman’s capsule</b> — shown in the magnified close-up. Blood enters by a wider <b>afferent arteriole</b> and leaves by a narrower <b>efferent arteriole</b>, which keeps the pressure inside high.`,
    fn: `Pushes water, salts, sugar and waste out of the blood into the capsule, while blood cells and proteins stay behind. Together your glomeruli filter about 125 mL a minute — the <b>GFR</b>.`,
    clin: `Diabetes and high blood pressure slowly scar the glomeruli. Damaged filters leak protein into the urine — often the first sign of kidney disease.`,
    facts: [['≈ 125 mL/min', 'Filtered (GFR)'], ['180 L', 'Filtered a day'], ['≈ 1 million', 'Per kidney'], ['0.2 mm', 'Across']],
    view: 'nephron', cut: null },
  tubules: { name: 'Renal Tubule', group: 'Nephron (close-up)', c: '#f2a65a', tag: 'Takes back what the body needs',
    about: `A long, thin tube leading from the capsule: the coiled <b>proximal tubule</b>, the hairpin <b>loop of Henle</b> that dips down into the medulla, and the coiled <b>distal tubule</b>, which comes back to touch its own glomerulus.`,
    fn: `Takes back about 99% of the filtrate — all the sugar and amino acids and most of the salt and water — into the surrounding capillaries (blue dots). It also pushes extra acid, potassium and some drugs into the urine.`,
    clin: `When blood sugar is very high, the tubules can’t take all the glucose back, so it spills into the urine — a classic sign of diabetes. Diuretic medicines work by blocking salt reabsorption here.`,
    facts: [['≈ 99%', 'Of filtrate taken back'], ['Loop of Henle', 'Concentrates urine'], ['All', 'Glucose taken back'], ['Diuretics', 'Act here']],
    view: 'nephron', cut: null },
  collectingDuct: { name: 'Collecting Duct', group: 'Nephron (close-up)', c: '#e6c25a', tag: 'Final adjustment of water',
    about: `Many nephrons drain into each collecting duct, which runs down through a pyramid and empties at the papilla into a minor calyx.`,
    fn: `The hormone <b>ADH</b> (antidiuretic hormone) opens water channels in its wall. When you are dehydrated more water is pulled back, so urine is dark and concentrated; when you drink a lot, little is taken back and urine is pale.`,
    clin: `Alcohol blocks ADH, so you pass more urine. In diabetes insipidus ADH is missing or ignored, and people pass large amounts of dilute urine.`,
    facts: [['ADH', 'Controls it'], ['Aquaporins', 'Water channels'], ['Pale or dark', 'Urine'], ['Papilla', 'Where it empties']],
    view: 'nephron', cut: null },
  ureters: { name: 'Ureters', group: 'Urinary tract', c: '#f3d36b', tag: 'Muscular tubes that carry urine to the bladder',
    about: `Two tubes about 25–30 cm long and 3–4 mm wide. Each runs down the back of the abdomen, crosses the iliac blood vessels at the rim of the pelvis and tunnels through the bladder wall at an angle.`,
    fn: `Waves of muscle contraction (peristalsis) squeeze urine down in small spurts every few seconds — watch the bulges travel. The angled tunnel works as a valve, so urine can’t flow back up when the bladder squeezes.`,
    clin: `Kidney stones tend to get stuck at three narrow points: where the pelvis joins the ureter, where it crosses the iliac vessels, and where it enters the bladder. This causes severe, wave-like pain from flank to groin.`,
    facts: [['25–30 cm', 'Long'], ['3–4 mm', 'Wide'], ['1–5', 'Waves a minute'], ['3', 'Narrow points']],
    view: 'ureter', cut: null },
  bladder: { name: 'Urinary Bladder', group: 'Urinary tract', c: '#f2a1a0', tag: 'A stretchy bag that stores urine',
    about: `A hollow, muscular bag behind the pubic bone. Empty, it is a flattened bowl; as it fills it rises like a dome into the abdomen — watch it fill and empty. Inside, folds called <b>rugae</b> let it stretch, except for a smooth triangle — the <b>trigone</b> — between the two ureter openings and the urethra (choose Opened).`,
    fn: `Stores urine until a convenient time. Stretch sensors signal the brain at about 150–250 mL, and the urge becomes strong at 400–500 mL. To pass urine, the <b>detrusor muscle</b> in its wall squeezes while the sphincters relax.`,
    clin: `Cystitis (bladder infection) makes the lining red and sore, causing burning and frequent urges. Painless blood in the urine can be a sign of bladder cancer and should always be checked.`,
    facts: [['400–600 mL', 'Capacity'], ['≈ 200 mL', 'First urge'], ['Detrusor', 'Wall muscle'], ['Trigone', 'Smooth triangle']],
    view: 'bladder', cut: null },
  sphincters: { name: 'Urinary Sphincters', group: 'Urinary tract', c: '#ff8f8f', tag: 'Rings of muscle that keep urine in',
    about: `Two rings around the urethra: the <b>internal sphincter</b> of smooth muscle at the bladder neck, and the <b>external sphincter</b> of skeletal muscle in the pelvic floor just below it.`,
    fn: `The internal sphincter closes automatically; the external one is under your control. Watch both open while the bladder empties.`,
    clin: `Weak pelvic floor muscles after childbirth or prostate surgery can cause leaks when you cough or laugh (stress incontinence). Pelvic floor exercises help.`,
    facts: [['2', 'Sphincters'], ['Internal', 'Automatic'], ['External', 'Voluntary'], ['Pelvic floor', 'Supports them']],
    view: 'urethra', cut: null },
  urethra: { name: 'Urethra', group: 'Urinary tract', c: '#f6c58a', tag: 'The tube that carries urine out of the body',
    about: `Female: a short tube about 4 cm long that opens just in front of the vagina. Male: about 20 cm long, running through the prostate and the penis. Switch between the two in <b>Layers</b>.`,
    fn: `Carries urine from the bladder out of the body. In males it also carries semen.`,
    clin: `Because the female urethra is so short, bacteria reach the bladder easily, so bladder infections are much more common in women. In men, an enlarged prostate can squeeze the urethra.`,
    facts: [['≈ 4 cm', 'Female'], ['≈ 20 cm', 'Male'], ['Meatus', 'Outer opening'], ['Shorter', 'More infections']],
    view: 'urethra', cut: null },
  prostate: { name: 'Prostate Gland', group: 'Urinary tract', c: '#64d2ff', tag: 'Walnut-sized gland around the male urethra',
    about: `A gland about the size of a walnut just below the male bladder, wrapped around the first part of the urethra. (Choosing it shows the male body.)`,
    fn: `Makes a milky fluid that forms part of semen and helps sperm survive. Muscle in it closes the bladder neck during ejaculation.`,
    clin: `It slowly grows from middle age (benign prostatic hyperplasia), squeezing the urethra so the stream becomes weak. Prostate cancer is one of the most common cancers in men.`,
    facts: [['≈ 20 g', 'Weight'], ['≈ 4 cm', 'Across'], ['≈ 50%', 'Enlarged by age 60'], ['PSA', 'Blood test']],
    view: 'prostate', cut: null },
  renalArtery: { name: 'Renal Arteries', group: 'Blood supply', c: '#ff5a64', tag: 'Bring a fifth of the heart’s output to the kidneys',
    about: `Short, wide arteries branching from the side of the aorta at about the first lumbar vertebra. The right one passes behind the inferior vena cava. Inside the kidney they divide into interlobar arteries between the pyramids and arcuate arteries along their bases — choose Opened.`,
    fn: `Carry about 1.2 litres of blood a minute — more for their size than almost any other organ — because the kidneys’ job is to clean it.`,
    clin: `A narrowed renal artery (renal artery stenosis) makes the kidney sense low pressure, so it releases renin and pushes blood pressure up.`,
    facts: [['≈ 1.2 L/min', 'Blood flow'], ['L1', 'Level'], ['≈ 20–25%', 'Of the heart’s output'], ['Renin', 'Raises pressure']],
    view: 'vessels', cut: null },
  renalVein: { name: 'Renal Veins', group: 'Blood supply', c: '#5a7dff', tag: 'Return cleaned blood to the vena cava',
    about: `Drain each kidney into the inferior vena cava. The left renal vein is about three times longer and crosses in front of the aorta.`,
    fn: `Return filtered blood — with less waste and the right amount of water and salt — toward the heart.`,
    clin: `The left renal vein can be squeezed between the aorta and the artery above it (“nutcracker syndrome”), causing blood in the urine and flank pain.`,
    facts: [['Left', 'About 3× longer'], ['In front', 'Of the aorta (left)'], ['IVC', 'Where they drain'], ['Cleaned', 'Blood']],
    view: 'vessels', cut: null },
  aorta: { name: 'Aorta & Vena Cava', group: 'Blood supply', c: '#d64550', tag: 'The great vessels beside the spine',
    about: `The <b>abdominal aorta</b> (red) runs down just left of the midline and splits into the common iliac arteries at the 4th lumbar vertebra. The <b>inferior vena cava</b> (blue) runs up on the right.`,
    fn: `Bring oxygen-rich blood to — and take used blood from — the kidneys, pelvis and legs.`,
    clin: `The ureters cross the iliac vessels at the rim of the pelvis, a common place for stones to get stuck. A swelling of the aorta (aneurysm) can press on nearby structures.`,
    facts: [['L4', 'Aorta splits'], ['≈ 2 cm', 'Aorta wide'], ['IVC', 'Largest vein'], ['Iliac', 'Branches to the legs']],
    view: 'vessels', cut: null },
  skeleton: { name: 'Ribs, Spine & Pelvis', group: 'Body', c: '#efe4d2', tag: 'Bones that shelter the urinary organs',
    about: `The 11th and 12th ribs and thick back muscles shield the upper kidneys, with the lumbar spine between them. Lower down, the bowl of the pelvis surrounds the bladder, with the pubic bone just in front of it.`,
    fn: `Protect the kidneys and bladder, and give landmarks for finding them.`,
    clin: `Tapping over the angle between the 12th rib and the spine hurts when a kidney is infected or blocked. A broken pelvis can tear the bladder or urethra.`,
    facts: [['11th & 12th', 'Floating ribs'], ['5', 'Lumbar vertebrae'], ['Pubic bone', 'In front of the bladder'], ['Kidney angle', 'Tenderness test']],
    view: 'back', cut: null },
};

/* Jobs of the kidneys: share of normal function lost at full severity */
const JOBS = [['filter', 'Filtering waste'], ['water', 'Balancing water'], ['salts', 'Balancing salts & acid'], ['bp', 'Controlling blood pressure'], ['epo', 'Making red blood cells'], ['drain', 'Draining & emptying urine']];
/* Urine dipstick pads: [key, name, negative color, strongly positive color] */
const PADS = [['blood', 'Blood', '#e6d36d', '#2e6b39'], ['protein', 'Protein', '#e2e276', '#2f8c7d'], ['glucose', 'Glucose', '#86cfe0', '#7a4524'], ['leuk', 'Leukocytes', '#f0e8cf', '#8a4b9e'], ['nitrite', 'Nitrite', '#f6efe4', '#e8629a']];

/* egfr: kidney filtering at full severity (mL/min); sbp/dbp: blood pressure; dip: dipstick pads (0–1) */
const DISEASES = {
  stones: { name: 'Kidney Stones', short: 'Stones', c: '#e3b05b', part: 'ureters', where: 'Left kidney & ureter', tag: 'Crystals that harden and block the ureter',
    stages: ['In the kidney', 'Passing', 'Stuck — blocked'],
    overview: `Stones form when minerals in urine — most often calcium oxalate — crystallise and slowly grow. Small ones can sit quietly in the kidney; trouble starts when one drops into the ureter. The ureter’s spasms as it tries to push the stone along cause intense, wave-like pain. A stone stuck at a narrow point blocks the urine, which backs up and swells the kidney (hydronephrosis).`,
    model: ['A stone forms in a calyx and drops into the renal pelvis (sliced open so you can see it)', 'It travels down the left ureter, which reddens and spasms around it', 'Stuck where the ureter enters the bladder: urine stops on that side, and the ureter, pelvis and calyces balloon'],
    symptoms: ['Sudden, severe pain in the side and back, spreading to the groin', 'Pain that comes in waves', 'Blood in the urine', 'Nausea and vomiting', 'Needing to pass urine often'],
    risks: ['Not drinking enough water', 'A diet high in salt or animal protein', 'Obesity', 'Hot climates', 'Family history', 'Previous stones'],
    treatment: `Most stones under 5 mm pass on their own within a few weeks with pain relief, plenty of fluid and sometimes a medicine (tamsulosin) that relaxes the ureter. Larger stones can be broken up with shock waves, removed with a thin telescope, or bypassed with a stent. Drinking 2–3 litres a day helps prevent new ones.`,
    facts: [['≈ 1 in 10', 'People in a lifetime'], ['< 5 mm', 'Usually pass alone'], ['Calcium', 'Most common type'], ['CT scan', 'Finds them']],
    egfr: 78, sbp: 140, dbp: 88, dip: { blood: 0.85, leuk: 0.15 },
    find: 'Tender over the angle between the back ribs and the spine; a CT scan shows the stone and a swollen kidney. Blood in the urine, often only seen on the dipstick.',
    loss: { drain: 0.6, filter: 0.2, water: 0.1, salts: 0.1 },
    view: 'ureterL', cut: 'open' },
  uti: { name: 'Urinary Tract Infection', short: 'UTI', c: '#7fe08a', part: 'bladder', where: 'Bladder → right kidney', tag: 'Bacteria climb up into the bladder',
    stages: ['Cystitis', 'Spreading up', 'Kidney infection'],
    overview: `Most UTIs start when bacteria from the bowel, usually <i>E. coli</i>, enter the urethra and multiply in the bladder (cystitis). The bladder lining becomes red and irritated, so it signals to empty again and again. Untreated, the bacteria can climb a ureter to the kidney (pyelonephritis), causing fever and back pain — a more serious infection.`,
    model: ['Bacteria (green dots) multiply in the bladder and its lining turns red', 'The bladder empties more often in small amounts; bacteria climb the right ureter', 'The right kidney swells and reddens with small spots of pus — pyelonephritis'],
    symptoms: ['Burning when passing urine', 'Needing to go often and urgently', 'Cloudy or smelly urine', 'Pain low in the belly', 'Fever, chills and back pain (kidney infection)'],
    risks: ['Female sex (short urethra)', 'Sexual activity', 'Not emptying the bladder fully', 'A urinary catheter', 'Pregnancy', 'Diabetes'],
    treatment: `A short course of antibiotics usually clears cystitis in a few days. Kidney infections need longer treatment and sometimes hospital care. Drinking enough fluid, not holding urine for long and wiping from front to back help prevent them.`,
    facts: [['≈ 1 in 2', 'Women in a lifetime'], ['E. coli', 'Usual cause'], ['Nitrite +', 'On the dipstick'], ['3–7 days', 'Antibiotics']],
    egfr: 70, sbp: 112, dbp: 70, dip: { leuk: 1, nitrite: 1, blood: 0.55, protein: 0.3 },
    find: 'Cloudy urine; the dipstick shows white blood cells (leukocytes) and nitrite made by bacteria. With a kidney infection: fever and a tender flank.',
    loss: { drain: 0.45, filter: 0.25, salts: 0.1, water: 0.1 },
    view: 'tract', cut: 'none' },
  ckd: { name: 'Chronic Kidney Disease', short: 'CKD', c: '#ff9f6b', part: 'leftKidney', where: 'Both kidneys', tag: 'Slow, lasting loss of kidney filtering',
    stages: ['Stage 2', 'Stage 3–4', 'Stage 5 (failure)'],
    overview: `In chronic kidney disease, nephrons are lost a few at a time over years — most often because of diabetes or high blood pressure. The remaining ones work harder until they too wear out. Waste builds up in the blood, blood pressure rises, and the kidneys stop making enough of the hormone that drives red blood cell production. There are often no symptoms until most of the function is gone.`,
    model: ['The glomeruli scar and leak protein into the filtrate (white dots in the close-up)', 'Both kidneys shrink and their surface becomes rough and pale', 'A thin cortex and few working nephrons — kidney failure'],
    symptoms: ['Often none until late', 'Tiredness and weakness (anaemia)', 'Swollen ankles and puffy eyes', 'Foamy urine (protein)', 'Itching, nausea and poor appetite (late)', 'High blood pressure'],
    risks: ['Diabetes', 'High blood pressure', 'Heart disease', 'Family history', 'Obesity and smoking', 'Age over 60'],
    treatment: `Controlling blood sugar and blood pressure — with medicines such as ACE inhibitors and SGLT2 inhibitors — slows the damage. Diet changes limit salt and potassium. When the kidneys fail, dialysis (a machine or the lining of the belly filters the blood) or a kidney transplant takes over.`,
    facts: [['≈ 1 in 10', 'Adults worldwide'], ['eGFR < 60', 'For 3+ months'], ['Diabetes', 'Leading cause'], ['Dialysis', 'Or transplant at stage 5']],
    egfr: 10, sbp: 165, dbp: 98, dip: { protein: 0.9, blood: 0.3, glucose: 0.35 },
    find: 'A raised creatinine and a low eGFR on a blood test, protein on the dipstick, high blood pressure and anaemia. An ultrasound shows small, bright kidneys.',
    loss: { filter: 0.9, water: 0.6, salts: 0.7, bp: 0.7, epo: 0.75 },
    view: 'kidneys', cut: 'none' },
  pkd: { name: 'Polycystic Kidney Disease', short: 'PKD', c: '#c6a7ff', part: 'leftKidney', where: 'Both kidneys', tag: 'An inherited disease that fills the kidneys with cysts',
    stages: ['Early', 'Enlarging', 'Advanced'],
    overview: `Autosomal dominant polycystic kidney disease is passed down in families. Fluid-filled cysts bud off the tubules and grow throughout life. The kidneys can grow to several times their normal size and weigh several kilograms each, squeezing out healthy tissue so that kidney function falls, often by middle age.`,
    model: ['Small cysts appear in both kidneys — one buds from the collecting duct in the close-up', 'The cysts grow and the kidneys enlarge', 'Huge, cyst-filled kidneys — choose Opened to see the cysts inside'],
    symptoms: ['High blood pressure (often the first sign)', 'Pain in the back or side', 'Blood in the urine', 'Kidney stones and infections', 'A swollen belly (late)'],
    risks: ['A parent with PKD (50% chance)', 'The PKD1 gene (more severe)', 'High blood pressure', 'Male sex (faster progression)'],
    treatment: `Blood pressure control and plenty of water help. A medicine called tolvaptan can slow cyst growth in some people. Eventually many people need dialysis or a transplant. Family members can be checked with an ultrasound.`,
    facts: [['≈ 1 in 1,000', 'People'], ['50%', 'Chance to pass it on'], ['Up to 4 kg', 'Kidney weight'], ['Ultrasound', 'Diagnosis']],
    egfr: 28, sbp: 155, dbp: 95, dip: { blood: 0.5, protein: 0.3 },
    find: 'Large, lumpy kidneys that can be felt through the belly; an ultrasound shows many cysts in both kidneys. High blood pressure.',
    loss: { filter: 0.7, water: 0.4, salts: 0.45, bp: 0.6, epo: 0.25, drain: 0.1 },
    view: 'kidneys', cut: 'none' },
  bph: { name: 'Enlarged Prostate (BPH)', short: 'BPH', c: '#64d2ff', part: 'prostate', where: 'Prostate & bladder', tag: 'A growing prostate squeezes the male urethra',
    stages: ['Mild', 'Moderate', 'Severe'],
    overview: `Benign prostatic hyperplasia is a non-cancerous growth of the prostate that comes with age. As the gland enlarges it narrows the urethra running through it. The bladder must squeeze harder to push urine out, so its wall thickens into ridges, and it no longer empties completely. Severe blockage can push pressure back up to the kidneys.`,
    model: ['The prostate grows and narrows the urethra (the male body is shown)', 'The bladder wall thickens into ridges, and urine stays behind after emptying', 'The bladder hardly empties, the stream is weak and both kidneys begin to swell'],
    symptoms: ['A weak or stop-start stream', 'Trouble getting started', 'Dribbling at the end', 'Getting up at night to pass urine', 'Feeling the bladder isn’t empty', 'Sudden inability to pass urine (retention)'],
    risks: ['Age over 50', 'Family history', 'Obesity', 'Diabetes and heart disease', 'Inactivity'],
    treatment: `Mild symptoms can be watched. Alpha-blockers relax the muscle in the prostate within days; 5-alpha-reductase inhibitors shrink it over months. If medicines don’t help, surgery can remove the part that presses on the urethra.`,
    facts: [['≈ 50%', 'Of men by 60'], ['≈ 90%', 'By 85'], ['Not cancer', 'Benign growth'], ['Nocturia', 'Passing urine at night']],
    egfr: 62, sbp: 132, dbp: 82, dip: { blood: 0.2, leuk: 0.25 },
    find: 'A smooth, enlarged prostate on examination; an ultrasound shows urine left in the bladder after passing urine. The PSA blood test may be a little raised.',
    loss: { drain: 0.75, filter: 0.25, water: 0.1 },
    view: 'prostate', cut: 'none' },
  bladderCa: { name: 'Bladder Cancer', short: 'Bladder cancer', c: '#ff375f', part: 'bladder', where: 'Bladder lining', tag: 'A tumor grows from the bladder lining',
    stages: ['Small growth', 'Growing', 'Invasive'],
    overview: `Most bladder cancers start in the cells lining the inside of the bladder, often after years of exposure to chemicals from tobacco smoke that are filtered into the urine. Many begin as finger-like (papillary) growths on the lining. The most common first sign is painless blood in the urine. If it grows into the muscle wall it can spread to lymph nodes along the pelvic blood vessels.`,
    model: ['A small, frond-like tumor grows on the bladder lining (opened to see inside)', 'It grows larger and bleeds into the urine (red dots)', 'It invades the wall, and lymph nodes beside the iliac vessels swell'],
    symptoms: ['Painless blood in the urine', 'Needing to go often or urgently', 'Pain when passing urine', 'Pelvic or back pain (late)'],
    risks: ['Smoking (about half of cases)', 'Chemicals in dyes, rubber and paint', 'Age over 55', 'Male sex', 'Long-term bladder irritation'],
    treatment: `Early tumors are removed with a thin telescope passed up the urethra (cystoscopy), often followed by medicine placed in the bladder. Invasive cancers may need removal of the bladder, chemotherapy or radiotherapy. Regular check-ups catch any return early.`,
    facts: [['Painless blood', 'Main sign'], ['≈ 50%', 'Linked to smoking'], ['Cystoscopy', 'Diagnosis'], ['Papillary', 'Most common shape']],
    egfr: 85, sbp: 124, dbp: 78, dip: { blood: 1, protein: 0.25, leuk: 0.15 },
    find: 'Blood on the dipstick even when the urine looks clear; a camera passed into the bladder (cystoscopy) shows the growth.',
    loss: { drain: 0.4, filter: 0.1 },
    view: 'bladderOpen', cut: 'open' },
};

const GROUPS = [
  ['Kidneys', ['leftKidney', 'rightKidney', 'adrenal']],
  ['Inside the kidney', ['cortex', 'medulla', 'calyces']],
  ['Nephron (close-up)', ['glomerulus', 'tubules', 'collectingDuct']],
  ['Urinary tract', ['ureters', 'bladder', 'sphincters', 'urethra', 'prostate']],
  ['Blood supply', ['renalArtery', 'renalVein', 'aorta']],
  ['Body', ['skeleton']],
];

const VIEWS = {
  hero: { p: [2.9, 2.35, 6.7], t: [0.5, 1.45, 0] },
  kidneys: { p: [0.9, 2.35, 3.4], t: [0, 2.0, -0.3] },
  kidneyL: { p: [1.75, 2.45, 1.75], t: [0.46, 2.06, -0.33] },
  kidneyR: { p: [-1.75, 2.35, 1.75], t: [-0.46, 1.96, -0.33] },
  kidneyOpen: { p: [1.15, 2.25, 1.1], t: [0.46, 2.06, -0.32] },
  adrenal: { p: [1.15, 2.75, 1.25], t: [0.36, 2.4, -0.3] },
  back: { p: [1.2, 2.6, -3.7], t: [0, 1.95, -0.35] },
  ureter: { p: [2.4, 1.75, 3.7], t: [0.12, 1.2, -0.1] },
  ureterL: { p: [2.1, 1.85, 2.9], t: [0.3, 1.35, -0.15] },
  tract: { p: [1.8, 1.8, 4.8], t: [0.05, 1.2, -0.05] },
  bladder: { p: [1.15, 0.95, 2.1], t: [0, 0.52, 0.12] },
  bladderOpen: { p: [0.35, 0.8, 1.85], t: [0, 0.5, 0.08] },
  urethra: { p: [1.75, 0.55, 1.2], t: [0, 0.26, 0.24] },
  prostate: { p: [1.3, 0.6, 1.45], t: [0, 0.38, 0.16] },
  vessels: { p: [0.9, 2.3, 2.9], t: [0, 1.9, -0.2] },
  nephron: { p: [2.35, 2.25, 1.75], t: [1.92, 2.03, 0] },
};

const LAYERS = [
  ['body', 'Body outline & skeleton', '#9fb4d8', true], ['kidneys', 'Kidneys & adrenal glands', '#d0654f', true],
  ['tract', 'Ureters, bladder & urethra', '#f3d36b', true], ['vessels', 'Blood vessels', '#ff5a64', true],
  ['flow', 'Urine & blood flow', '#ffd60a', true], ['zoom', 'Nephron close-up', '#f2a65a', true],
];

Object.assign(ICONS.d, {
  stones: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 10.5 10 5.5l6.5 1.5 2.5 6-3.5 5.5-6.5-.5-3.5-4.5Z"/><path d="M10 9.5l2.5 1 1.5 3" opacity=".6"/></svg>',
  uti: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="4" y="9" width="9" height="5" rx="2.5" transform="rotate(-25 8.5 11.5)"/><rect x="11" y="12" width="9" height="5" rx="2.5" transform="rotate(20 15.5 14.5)"/><path d="M5 17.5l-1.5 1.5M19.5 9.5 21 8" opacity=".6"/></svg>',
  ckd: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5C7.5 5 5.5 8 5.5 11.5S7.5 18 11 18c1.6 0 2.5-1 2.5-2.3 0-1.2-.9-1.8-.9-4.2s.9-3 .9-4.2C13.5 6 12.6 5 11 5Z"/><path d="M18 8v8M15.5 13.5 18 16l2.5-2.5"/></svg>',
  pkd: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 3.5C7 3.5 4 7.5 4 12s3 8.5 8 8.5c2.2 0 3.4-1.3 3.4-3 0-1.6-1.1-2.4-1.1-5.5s1.1-3.9 1.1-5.5c0-1.7-1.2-3-3.4-3Z"/><circle cx="8.5" cy="9" r="1.8"/><circle cx="8" cy="14.5" r="2.2"/><circle cx="11.5" cy="17.5" r="1.2"/></svg>',
  bph: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="7.5"/><path d="M12 3v6.5M12 14.5V21"/><path d="M11 9.5h2v5h-2z" fill="currentColor" opacity=".5"/></svg>',
  bladderCa: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 9c0-3 3-5 7-5s7 2 7 5c0 5-3.5 8-7 8s-7-3-7-8Z"/><path d="M12 17v3.5"/><path d="M8.5 12c.3-1.5 1.5-1.3 1.6-2.4.9.4 1.7-.4 2.4.4.6.9-.4 1.6.2 2.4-1.2.8-2 .2-2.7.9-.8-.6-1.6 0-1.5-1.3Z" fill="currentColor" opacity=".6"/></svg>',
});


/* =====================================================================
   Building blocks
   ===================================================================== */
const uro = model;
const TIME = { value: 0 };
const OPEN = { value: 0 }; // 0 = whole, 1 = every structure opened along its own midline
function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const rnd = mulberry32(20261222);
const _q = new THREE.Vector3(), _w = new THREE.Vector3();

/* Tube along a curve with twist-free (parallel-transport) frames */
function tubeFrames(crv, n) {
  const P = [], T = [], N = [], B = [];
  for (let i = 0; i <= n; i++) { P.push(crv.getPointAt(i / n)); T.push(crv.getTangentAt(i / n).normalize()); }
  const nrm = Math.abs(T[0].z) > 0.9 ? V3(1, 0, 0) : V3(0, 0, 1);
  nrm.addScaledVector(T[0], -nrm.dot(T[0])).normalize();
  const ax = new THREE.Vector3();
  for (let i = 0; i <= n; i++) {
    if (i > 0) {
      ax.crossVectors(T[i - 1], T[i]); const l = ax.length();
      if (l > 1e-7) nrm.applyAxisAngle(ax.divideScalar(l), Math.acos(clamp(T[i - 1].dot(T[i]), -1, 1)));
      nrm.addScaledVector(T[i], -nrm.dot(T[i])).normalize();
    }
    N.push(nrm.clone()); B.push(new THREE.Vector3().crossVectors(T[i], nrm));
  }
  return { P, T, N, B, n };
}
/* rFn(t, angle) → radius. Attributes: aT (curve parameter), aSide (front/back of the tube for the
   Opened slice) and aR (local radius, used to narrow, widen or squeeze the tube) */
function tubeGeo(F, rFn, radial = 16, tAttr = null) {
  const pos = [], at = [], side = [], rr = [], idx = [], R = radial + 1, fw = new THREE.Vector3();
  for (let i = 0; i <= F.n; i++) {
    const t = i / F.n, p = F.P[i], N = F.N[i], B = F.B[i], T = F.T[i];
    fw.set(0, 0, 1).addScaledVector(T, -T.z);
    if (fw.lengthSq() < 0.04) fw.set(0, 1, 0).addScaledVector(T, -T.y);
    fw.normalize();
    const fn = N.dot(fw), fb = B.dot(fw);
    for (let j = 0; j <= radial; j++) {
      const a = j / radial * TAU, c = Math.cos(a), s = Math.sin(a), r = rFn(t, a);
      pos.push(p.x + r * (c * N.x + s * B.x), p.y + r * (c * N.y + s * B.y), p.z + r * (c * N.z + s * B.z));
      at.push(tAttr ?? t); side.push(c * fn + s * fb); rr.push(r);
    }
  }
  for (let i = 0; i < F.n; i++) for (let j = 0; j < radial; j++) { const a = i * R + j, b = a + 1, c = a + R, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aT', new THREE.Float32BufferAttribute(at, 1));
  g.setAttribute('aSide', new THREE.Float32BufferAttribute(side, 1));
  g.setAttribute('aR', new THREE.Float32BufferAttribute(rr, 1));
  g.setIndex(idx); g.computeVertexNormals();
  const nr = g.attributes.normal, v = new THREE.Vector3(), w = new THREE.Vector3();
  for (let i = 0; i <= F.n; i++) {
    v.fromBufferAttribute(nr, i * R); w.fromBufferAttribute(nr, i * R + radial); v.add(w).normalize();
    nr.setXYZ(i * R, v.x, v.y, v.z); nr.setXYZ(i * R + radial, v.x, v.y, v.z);
  }
  return g;
}
const tube = (crv, rFn, segs = 60, radial = 16, tAttr = null) => tubeGeo(tubeFrames(crv, segs), typeof rFn === 'number' ? () => rFn : rFn, radial, tAttr);
const closedCurve = pts => new THREE.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : V3(...p)), true, 'centripetal');
function fillAttr(geo, name, val) { if (!geo.attributes[name]) geo.setAttribute(name, new THREE.Float32BufferAttribute(new Float32Array(geo.attributes.position.count).fill(val), 1)); return geo; }
const withT = (geo, t = 0.5) => fillAttr(geo, 'aT', t);
function smoothGeo(geo) { geo.deleteAttribute('uv'); geo.deleteAttribute('normal'); const g = mergeVertices(geo, 1e-5); g.computeVertexNormals(); return g; }
const toModel = new THREE.Matrix4();
function meshToModel(mesh) { mesh.updateWorldMatrix(true, false); return toModel.copy(mesh.matrixWorld).premultiply(new THREE.Matrix4().copy(uro.matrixWorld).invert()); }
/* aSide for meshes that are not tubes: -1 at the back, +1 at the front of the mesh */
function setSideFromBox(mesh) {
  const m = meshToModel(mesh), g = mesh.geometry, P = g.attributes.position, v = new THREE.Vector3(), zs = new Float32Array(P.count);
  let lo = 1e9, hi = -1e9;
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m); zs[i] = v.z; lo = Math.min(lo, v.z); hi = Math.max(hi, v.z); }
  const c = (lo + hi) / 2, h = Math.max(1e-4, (hi - lo) / 2);
  for (let i = 0; i < P.count; i++) zs[i] = (zs[i] - c) / h;
  g.setAttribute('aSide', new THREE.BufferAttribute(zs, 1));
}
/* aSide from one cutting plane (through c, normal n, in model space): every part of a kidney is
   sliced by the same plane, so the pyramids, calyces and vessels line up with the cut cortex */
function setSidePlane(mesh, c, n, h) {
  const m = meshToModel(mesh), g = mesh.geometry, P = g.attributes.position, v = new THREE.Vector3(), s = new Float32Array(P.count);
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m); s[i] = clamp(v.sub(c).dot(n) / h, -1, 1); }
  g.setAttribute('aSide', new THREE.BufferAttribute(s, 1));
}
const constSide = (geo, v) => { geo.setAttribute('aSide', new THREE.Float32BufferAttribute(new Float32Array(geo.attributes.position.count).fill(v), 1)); return geo; };

/* Tissue material: wet tissue, lining color on the inside (back faces), a flat cut face for solid
   organs, inflammation along aT, narrowing / widening windows (via aR), peristaltic waves,
   surface scarring (aBump) and the Opened slice */
const GLSL_HEAD = `
uniform float uSwell, uInfA, uInfB, uInfAmt;
float win(float t, float a, float b) { return smoothstep(a - 0.03, a + 0.02, t) * (1.0 - smoothstep(b - 0.02, b + 0.03, t)); }
float inflW(float t) { return smoothstep(uInfA - 0.04, uInfA + 0.01, t) * (1.0 - smoothstep(uInfB - 0.01, uInfB + 0.04, t)); }`;
function tissueMat(color, { inner = null, cut = null, extra = {}, infl = '#e0182c' } = {}) {
  const base = new THREE.Color(color);
  const m = mat({ color: base, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.32, sheen: 0.22, sheenRoughness: 0.5,
    sheenColor: base.clone().lerp(new THREE.Color('#ffffff'), 0.2), side: THREE.DoubleSide, ...extra });
  const U = {
    uNarrow: { value: 0 }, uNarA: { value: 0 }, uNarB: { value: 1 }, uDil: { value: 0 }, uDilA: { value: 0 }, uDilB: { value: 1 },
    uPeri: { value: 0 }, uPeriK: { value: 3 }, uScar: { value: 0 },
    uSwell: { value: 0 }, uInfA: { value: 0 }, uInfB: { value: 1 }, uInfAmt: { value: 0 }, uSolid: { value: cut ? 1 : 0 },
    uInner: { value: new THREE.Color(inner || color) }, uInfC: { value: new THREE.Color(infl) }, uCutC: { value: new THREE.Color(cut || color) },
  };
  m.userData.U = U;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U, { uTime: TIME, uOpen: OPEN });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aT;\nattribute float aSide;\nattribute float aR;\nattribute float aBump;\nvarying float vT;\nvarying float vSide;\nuniform float uTime, uNarrow, uNarA, uNarB, uDil, uDilA, uDilB, uPeri, uPeriK, uScar;' + GLSL_HEAD)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vT = aT; vSide = aSide;
transformed += objectNormal * uSwell * uInfAmt * inflW(aT);
transformed -= objectNormal * aR * uNarrow * win(aT, uNarA, uNarB);
transformed += objectNormal * aR * uDil * win(aT, uDilA, uDilB);
float pw = fract(aT * uPeriK - uTime * 0.45);
transformed += objectNormal * aR * uPeri * smoothstep(0.0, 0.06, pw) * (1.0 - smoothstep(0.06, 0.16, pw));
transformed -= objectNormal * aBump * uScar;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vT;\nvarying float vSide;\nuniform float uSolid, uTime, uOpen;\nuniform vec3 uInner, uInfC, uCutC;' + GLSL_HEAD)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
  if (vSide > 1.03 - 1.03 * uOpen) discard;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
  float iw = inflW(vT) * uInfAmt;
  if (!gl_FrontFacing) diffuseColor.rgb = uInner * (uSolid > 0.5 ? 1.0 : 0.9 + 0.1 * sin(vT * 400.0));
  diffuseColor.rgb = mix(diffuseColor.rgb, uInfC, iw * 0.7);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  totalEmissiveRadiance += uInfC * iw * (0.12 + 0.06 * sin(uTime * 3.0));`)
      .replace('#include <opaque_fragment>', `if (uSolid > 0.5 && !gl_FrontFacing) outgoingLight = mix(uCutC, uInfC, iw * 0.5) * (0.84 + 0.07 * sin(vT * 90.0));
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'utissue';
  return m;
}
const setU = (mats, o) => mats.forEach(m => { const U = m.userData.U; for (const k in o) { if (U[k].value.isColor) U[k].value.set(o[k]); else U[k].value = o[k]; } });
/* Any material that should also be sliced in the Opened view (glassy capsules, cysts, urine) */
function sliceable(m) {
  m.onBeforeCompile = sh => {
    sh.uniforms.uOpen = OPEN;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aSide;\nvarying float vSide;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSide = aSide;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vSide;\nuniform float uOpen;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n  if (vSide > 1.03 - 1.03 * uOpen) discard;');
  };
  m.customProgramCacheKey = () => 'uslice-' + m.transparent;
  m.userData.slice = true;
  return m;
}
/* Frosted glass shell: faint in the middle, brighter at the silhouette */
function shellMat(color, a0, a1, tint = '0.5, 0.65, 1.0') {
  const m = mat({ color, roughness: 0.35, transparent: true, depthWrite: false, side: THREE.FrontSide, envMapIntensity: 0.7 });
  m.onBeforeCompile = sh => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `
  float fr = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.4);
  diffuseColor.a = mix(${a0.toFixed(3)}, ${a1.toFixed(3)}, fr);
  outgoingLight += vec3(${tint}) * fr * 0.22;
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `ushell-${a0}-${a1}-${tint}`;
  return m;
}
function noise3(x, y, z) { return Math.sin(x * 11.3 + 1.7) * Math.sin(y * 9.1 + 0.4) * Math.sin(z * 13.7 + 2.2) + 0.5 * Math.sin(x * 23.1 - y * 17.3 + z * 7.9); }


/* =====================================================================
   Real anatomy. Kidneys, adrenal glands, bladder shape, prostate, great
   vessels and bones are BodyParts3D models (© The Database Center for
   Life Science, licensed under CC Attribution 4.0 International),
   simplified and moved into model space by tools/bake.js and stored in
   ORGAN_DATA. The header also carries centre lines of the ureters,
   urethra and vessels, which the tubes and particle paths follow.
   ===================================================================== */
const BONE = {};
const LMK = await (async () => {
  const bin = Uint8Array.from(atob(ORGAN_DATA), c => c.charCodeAt(0));
  let buf;
  try { buf = await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }
  catch (e) { $('#ldMsg').textContent = 'Sorry — this browser is too old to unpack the 3D model. Please update it.'; throw e; }
  const hl = new DataView(buf).getUint32(0, true);
  const H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl)));
  let off = 4 + hl;
  const take = (n, T) => { const a = new T(buf.slice(off, off + n * T.BYTES_PER_ELEMENT)); off += n * T.BYTES_PER_ELEMENT; return a; };
  for (const m of H.meshes) {
    const qp = take(m.nv * 3, Uint16Array), qi = take(m.ni, Uint16Array); take(m.nv, Uint8Array);
    const pos = new Float32Array(m.nv * 3), idx = new Uint32Array(m.ni);
    for (let k = 0; k < 3; k++) { let v = 0; const s = (m.hi[k] - m.lo[k]) / 65535; for (let i = 0; i < m.nv; i++) { v = (v + qp[k * m.nv + i]) & 0xffff; pos[3 * i + k] = m.lo[k] + v * s; } }
    { let v = 0; for (let i = 0; i < m.ni; i++) { v = (v + qi[i]) & 0xffff; idx[i] = v; } }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeVertexNormals();
    BONE[m.id] = { g, m };
  }
  return H.lm;
})();
const LINE = id => LMK.lines[id].map(p => V3(p[0], p[1], p[2]));
const meanOf = g => { const P = g.attributes.position, c = V3(0, 0, 0); for (let i = 0; i < P.count; i++) c.add(V3().fromBufferAttribute(P, i)); return c.divideScalar(P.count); };
function support(g, d, keep) {
  const P = g.attributes.position, v = V3(), dn = d.clone().normalize(); let best = null, bd = -Infinity;
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); if (keep && !keep(v)) continue; const s = v.dot(dn); if (s > bd) { bd = s; best = v.clone(); } }
  return best || V3(0, 0, 0);
}


/* =====================================================================
   Body outline and skeleton
   ===================================================================== */
const BODY_PROFILE = [[0, 0.0], [0.45, 0.02], [0.82, 0.15], [1.02, 0.45], [1.05, 0.8], [1.0, 1.3], [0.9, 1.8], [0.94, 2.3], [1.02, 2.75], [1.04, 3.05]];
const bodyGeo = new THREE.LatheGeometry(BODY_PROFILE.map(([r, y]) => new THREE.Vector2(r, y)), 72);
{ const p = bodyGeo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) * 0.8 - 0.05); bodyGeo.computeVertexNormals(); }
const bodyMat = shellMat('#9fb4d8', 0.015, 0.2);
const bodyShell = new THREE.Mesh(bodyGeo, bodyMat); bodyShell.renderOrder = 20; uro.add(bodyShell); addLayer('body', bodyShell);

const boneMat = mat({ color: '#efe4d2', roughness: 0.55, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide });
const bones = [];
const bone = (geo, setup) => { const m = new THREE.Mesh(geo, boneMat); m.renderOrder = 9; if (setup) setup(m); uro.add(m); addPart('skeleton', m, 'body'); bones.push(m); return m; };
/* Spine T9 – L5, ribs 9 – 12, sacrum and both hip bones */
for (const id in BONE) if (BONE[id].m.layer === 'body') bone(BONE[id].g);


/* =====================================================================
   Kidneys. The real kidney surface sits in a frame fitted to it (x → lateral,
   y → along the long axis, z → front; the hilum faces −x). The interior —
   pyramids, calyces, pelvis, vessels — is built in that frame and scaled to
   the kidney, so it fits inside the real shape.
   ===================================================================== */
const KW = 0.17, KH = 0.32, KD = 0.11; // interior design half width, height and depth (frame units)
const KID = {};
for (const side of ['L', 'R']) {
  const g = BONE['kid' + side].g, P = g.attributes.position, c = meanOf(g), mirror = side === 'L' ? 1 : -1;
  // long axis: principal direction of the surface points
  const C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], v = V3();
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).sub(c); const a = v.toArray(); for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) C[r][q] += a[r] * a[q]; }
  let up = V3(0, 1, 0);
  for (let it = 0; it < 40; it++) up = V3(C[0][0] * up.x + C[0][1] * up.y + C[0][2] * up.z, C[1][0] * up.x + C[1][1] * up.y + C[1][2] * up.z, C[2][0] * up.x + C[2][1] * up.y + C[2][2] * up.z).normalize();
  if (up.y < 0) up.negate();
  // the hilum: where the renal artery and vein reach the kidney
  const hil = LINE('ra' + side).at(-1).add(LINE('rv' + side).at(-1)).multiplyScalar(0.5);
  const med = hil.clone().sub(c); med.addScaledVector(up, -med.dot(up)).normalize();
  const c1 = med.clone().multiplyScalar(-mirror), front = V3().crossVectors(c1, up).normalize();
  c1.crossVectors(up, front).normalize();
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(c1, up, front));
  // half extents in that frame, re-centred on the middle of the kidney
  const lo = V3(1e9, 1e9, 1e9), hi = V3(-1e9, -1e9, -1e9), qi = q.clone().invert();
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).sub(c).applyQuaternion(qi); lo.min(v); hi.max(v); }
  const ctr = lo.clone().add(hi).multiplyScalar(0.5), cc = c.clone().add(ctr.clone().applyQuaternion(q)), half = hi.clone().sub(lo).multiplyScalar(0.5);
  KID[side] = { c: cc, q, mirror, sc: V3(mirror * half.x / KW, half.y / KH, half.z / KD).multiplyScalar(0.9) };   // the interior fills 90% of the real kidney
}
/* surface in frame units */
function kidneyShellGeo(side) {
  const K = KID[side], src = BONE['kid' + side].g, s = src.clone(), P = s.attributes.position, qi = K.q.clone().invert(), v = V3();
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).sub(K.c).applyQuaternion(qi).divide(K.sc); P.setXYZ(i, v.x, v.y, v.z); }
  if (K.mirror < 0) { const ix = s.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } }
  s.deleteAttribute('normal'); s.computeVertexNormals();
  const bump = new Float32Array(P.count);
  for (let i = 0; i < P.count; i++) bump[i] = 0.016 * Math.max(0, noise3(P.getX(i) * 3, P.getY(i) * 3, P.getZ(i) * 3));
  s.setAttribute('aBump', new THREE.BufferAttribute(bump, 1));
  return s;
}
const bend = (x, y) => x - 0.12 * (y / KH) * (y / KH) * KW; // follow the bean curve inside
const ringPt = (th, f) => V3(bend(f * KW * Math.cos(th), f * KH * Math.sin(th)), f * KH * Math.sin(th), 0);
const PYR_TH = [-140, -105, -70, -35, 0, 35, 70, 105, 140].map(d => d * DEG);
const PYR = PYR_TH.map(th => ({ th, base: ringPt(th, 0.78), apex: ringPt(th, 0.37) }));
const spow = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
/* A renal pyramid: a wedge with a broad base that bulges toward the cortex, straight sides that
   narrow toward the sinus and a rounded papilla. aT runs across the wedge, so the cut face shows
   stripes (collecting ducts and loops) that converge on the papilla. */
function pyramidGeo(P) {
  const g = new THREE.SphereGeometry(1, 40, 28), Q = g.attributes.position, at = new Float32Array(Q.count);
  const tan = ringPt(P.th - 0.01, 0.6).sub(ringPt(P.th + 0.01, 0.6)).normalize(), out = P.base.clone().sub(P.apex).normalize(), p = new THREE.Vector3();
  for (let i = 0; i < Q.count; i++) {
    const x = Q.getX(i), y = Q.getY(i), z = Q.getZ(i);
    const X = spow(x, 0.55), Y = spow(y, y > 0 ? 0.35 : 0.75), Z = spow(z, 0.6), v = (1 - Y) / 2;
    p.lerpVectors(P.base, P.apex, v).addScaledVector(tan, X * lerp(0.047, 0.017, Math.pow(v, 0.8))).addScaledVector(out, 0.014 * (1 - X * X) * Math.max(0, Y));
    p.z = Z * KD * lerp(0.6, 0.26, v);
    Q.setXYZ(i, p.x, p.y, p.z); at[i] = (X + 1) * 0.25;
  }
  g.setAttribute('aT', new THREE.BufferAttribute(at, 1));
  return smoothGeo(g);
}
const PELVIS_C = V3(-0.04, 0, -0.01), MAJ = { U: V3(0.0, 0.105, -0.01), D: V3(0.0, -0.105, -0.01) };
const HILUM_A = V3(-0.06, 0.02, 0.0), HILUM_V = V3(-0.06, -0.01, -0.012);

const kidMat = { L: tissueMat('#9c3b34', { cut: '#bd6050', extra: { roughness: 0.34, clearcoat: 0.55 } }), R: tissueMat('#9c3b34', { cut: '#bd6050', extra: { roughness: 0.34, clearcoat: 0.55 } }) };
const medMat = tissueMat('#7f2a35', { cut: '#8f3443' });
const calMat = tissueMat('#ead8bf', { inner: '#ecd27a' });
const fatMat = tissueMat('#f0d48a', { cut: '#f1d995', extra: { roughness: 0.55 } });
const adrMat = tissueMat('#e0a23a', { cut: '#cf9235', extra: { roughness: 0.5 } });
const raMat = tissueMat('#e0505f', { cut: '#c03848', extra: { roughness: 0.35 } });
const rvMat = tissueMat('#4f6fd8', { cut: '#3b58b8', extra: { roughness: 0.35 } });
const cystMat = sliceable(mat({ color: '#efe2a8', roughness: 0.15, clearcoat: 1, transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false }));
const pusMat = tissueMat('#f4e7b0', { cut: '#eedc98' });

const kidneys = {};
for (const side of ['L', 'R']) {
  const K = KID[side], g = new THREE.Group(), core = new THREE.Group(), collect = new THREE.Group();
  g.position.copy(K.c); g.quaternion.copy(K.q); g.scale.copy(K.sc);
  uro.add(g); g.add(core); core.add(collect);
  const shell = new THREE.Mesh(kidneyShellGeo(side), kidMat[side]); core.add(shell);
  addPart(side === 'L' ? 'leftKidney' : 'rightKidney', shell, 'kidneys');
  shell.userData.partAt = (lp, h) => (OPEN.value > 0.5 && h.face && h.face.normal.clone().transformDirection(h.object.matrixWorld).dot(_q.subVectors(h.point, camera.position)) > 0) ? 'cortex' : (side === 'L' ? 'leftKidney' : 'rightKidney');
  // renal pyramids: striped wedges whose rounded tips (papillae) point into the sinus
  const pyr = new THREE.Mesh(mergeGeometries(PYR.map(pyramidGeo)), medMat); core.add(pyr); addPart('medulla', pyr, 'kidneys');
  // renal sinus fat
  const fat = new THREE.Mesh(withT(smoothGeo(new THREE.SphereGeometry(1, 32, 24))), fatMat); fat.scale.set(0.06, 0.14, 0.055); fat.position.set(-0.05, 0, -0.012); core.add(fat); addPart('calyces', fat, 'kidneys');
  // calyces and the renal pelvis (one hollow system, sliced with the kidney)
  const cg = [];
  cg.push(tube(curve([PELVIS_C, V3(-0.1, -0.035, -0.012), V3(-0.16, -0.075, -0.014), V3(-0.21, -0.115, -0.016)]), t => lerp(0.052, 0.022, smooth(0, 1, t)), 30, 18));
  for (const k of ['U', 'D']) cg.push(tube(curve([PELVIS_C, PELVIS_C.clone().lerp(MAJ[k], 0.5).add(V3(0.01, 0, 0)), MAJ[k]]), 0.026, 16, 14));
  for (const P of PYR) {
    const d = _q.subVectors(P.apex, P.base).normalize().clone(), end = P.apex.clone().addScaledVector(d, -0.02);
    const from = end.y > 0.045 ? MAJ.U : end.y < -0.045 ? MAJ.D : PELVIS_C;
    cg.push(tube(curve([from, from.clone().lerp(end, 0.5).add(V3(0, 0, 0.004)), end]), t => lerp(0.017, 0.034, smooth(0.62, 1, t)), 16, 14));
  }
  const cal = new THREE.Mesh(mergeGeometries(cg), calMat); collect.add(cal); addPart('calyces', cal, 'kidneys');
  // interlobar arteries between the pyramids and arcuate arteries along their bases (veins just behind)
  const ag = [], vg = [];
  for (let i = 0; i < PYR.length - 1; i++) {
    const thm = (PYR[i].th + PYR[i + 1].th) / 2;
    for (const [arr, H, dz, r] of [[ag, HILUM_A, -0.004, 0.0085], [vg, HILUM_V, -0.024, 0.009]]) {
      const S = ringPt(thm, 0.4).add(V3(0, 0, dz)), E = ringPt(thm, 0.79).add(V3(0, 0, dz));
      arr.push(tube(curve([H, H.clone().lerp(S, 0.5).add(V3(0, 0, dz * 0.5)), S, E]), r, 24, 8));
      const arc = []; for (let k = 0; k <= 8; k++) arc.push(ringPt(lerp(PYR[i].th, PYR[i + 1].th, k / 8), 0.825).add(V3(0, 0, dz)));
      arr.push(tube(curve(arc), r * 0.75, 24, 7));
    }
  }
  const ia = new THREE.Mesh(mergeGeometries(ag), raMat), iv = new THREE.Mesh(mergeGeometries(vg), rvMat);
  core.add(ia, iv); addPart('renalArtery', ia, 'vessels'); addPart('renalVein', iv, 'vessels');
  // adrenal gland on the upper pole (in the kidney frame, outside the core, so it does not swell with the kidney)
  const ag2 = BONE['adr' + side].g.clone(), AP = ag2.attributes.position, qi = K.q.clone().invert();
  for (let i = 0; i < AP.count; i++) { const p = V3().fromBufferAttribute(AP, i).sub(K.c).applyQuaternion(qi).divide(K.sc); AP.setXYZ(i, p.x, p.y, p.z); }
  if (K.mirror < 0) { const ix = ag2.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } }
  ag2.computeVertexNormals();
  const adr = new THREE.Mesh(withT(ag2), adrMat);
  g.add(adr); addPart('adrenal', adr, 'kidneys');
  // polycystic kidney disease: cysts on and inside the kidney
  const cysts = [];
  for (let i = 0; i < 30; i++) {
    let d; do { d = V3(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1); } while (d.lengthSq() > 1 || d.lengthSq() < 0.05 || (d.x < -0.3 && Math.abs(d.y) < 0.45));
    d.normalize(); const f = i < 20 ? 0.9 : 0.55;
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), cystMat);
    m.position.set(bend(d.x * KW * f, d.y * KH * f), d.y * KH * f, d.z * KD * f); m.userData = { r: 0.03 + rnd() * 0.045, on: rnd() * 0.55 }; m.visible = false; m.renderOrder = 6;
    core.add(m); addLayer('kidneys', m); cysts.push(m);
  }
  // kidney infection: small spots of pus on the surface
  const pus = [];
  for (let i = 0; i < 9; i++) {
    const th = rnd() * TAU, ph = (rnd() - 0.5) * 2.2, d = V3(Math.cos(ph) * Math.abs(Math.cos(th)) + 0.3, Math.sin(ph), Math.cos(ph) * Math.sin(th)).normalize();
    const m = new THREE.Mesh(withT(new THREE.SphereGeometry(1, 12, 10)), pusMat); m.position.set(bend(d.x * KW, d.y * KH), d.y * KH, d.z * KD).multiplyScalar(0.97);
    m.userData.r = 0.012 + rnd() * 0.012; m.visible = false; core.add(m); addLayer('kidneys', m); pus.push(m);
  }
  g.updateMatrixWorld(true);
  kidneys[side] = { g, core, collect, shell, pyr, fat, cal, ia, iv, adr, cysts, pus, n: V3(0, 0, 1).applyQuaternion(g.quaternion).normalize() };
}
/* model-space point of a kidney-frame point (at rest) */
function kw(side, x, y, z) { const K = kidneys[side]; K.g.updateMatrixWorld(true); return V3(x, y, z).applyMatrix4(K.core.matrixWorld).applyMatrix4(new THREE.Matrix4().copy(uro.matrixWorld).invert()); }
/* is a model-space point inside a kidney (frame ellipsoid, a little enlarged)? */
function inKidney(side, p) { const K = KID[side], v = p.clone().sub(K.c).applyQuaternion(K.q.clone().invert()).divide(K.sc); return (v.x / KW) ** 2 + (v.y / KH) ** 2 + (v.z / KD) ** 2 < 1.1; }


/* =====================================================================
   Great vessels (real) and renal vessels (tubes along the real centre lines)
   ===================================================================== */
const aoMat = tissueMat('#d64550', { cut: '#b8323e', extra: { roughness: 0.35 } });
const ivcMat = tissueMat('#4a63c8', { cut: '#3a50a8', extra: { roughness: 0.35 } });
for (const id in BONE) {
  const { m, g } = BONE[id];
  if (m.layer !== 'vessels') continue;
  const mesh = new THREE.Mesh(g, /^(ivc|civ|eiv)/.test(id) ? ivcMat : aoMat); uro.add(mesh); addPart('aorta', mesh, 'vessels');
}
const AORTA = curve(LINE('aorta')), IVC = curve(LINE('ivc'));
const ILIAC_A = {}, ILIAC_V = {};
for (const k of ['L', 'R']) { ILIAC_A[k] = curve([...LINE('cia' + k), ...LINE('eia' + k).slice(1)]); ILIAC_V[k] = curve([...LINE('civ' + k), ...LINE('eiv' + k).slice(1)]); }
const vesselMesh = (crv, r, m, part, layer = 'vessels', segs = 60) => { const mesh = new THREE.Mesh(tube(crv, r, segs, 16), m); uro.add(mesh); addPart(part, mesh, layer); return mesh; };
/* Renal arteries leave the aorta at L1 (the right one runs behind the vena cava); the left renal
   vein crosses in front of the aorta. Each runs along its real course, then into the hilum. */
const trim = (pts, f) => pts.slice(0, Math.max(2, Math.round(pts.length * f)));
const RA = {}, RV = {};
for (const k of ['L', 'R']) {
  RA[k] = curve([...trim(LINE('ra' + k), 0.8), kw(k, -0.2, 0.03, 0.012), kw(k, ...HILUM_A.toArray())]);
  RV[k] = curve([kw(k, ...HILUM_V.toArray()), kw(k, -0.21, -0.005, 0.04), ...trim(LINE('rv' + k), 0.8).reverse()]);
  vesselMesh(RA[k], 0.022, raMat, 'renalArtery', 'vessels', 50); vesselMesh(RV[k], 0.026, rvMat, 'renalVein', 'vessels', 50);
}


/* =====================================================================
   Ureters, bladder, urethra, prostate and sphincters
   ===================================================================== */
/* Bladder: a stretchy sac rebuilt every frame. Its shape at each direction comes from the real
   (nearly empty) bladder; filling lifts the dome and widens the sides, the base stays put. */
const BC = meanOf(BONE.bladder.g);
const BL = { F: 0.35, voiding: false, t: 0 }; // bladder fill (0 empty – 1 full) and voiding state
const RGRID = { nl: 24, nm: 48, r: null };
{
  const rc = new THREE.Raycaster(), probe = new THREE.Mesh(BONE.bladder.g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
  const r = new Float32Array((RGRID.nl + 1) * RGRID.nm);
  for (let i = 0; i <= RGRID.nl; i++) for (let j = 0; j < RGRID.nm; j++) {
    const th = i / RGRID.nl * Math.PI, ph = j / RGRID.nm * TAU, d = V3(Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph));
    rc.set(BC, d); const h = rc.intersectObject(probe, false);
    r[i * RGRID.nm + j] = h.length ? h[0].distance : 0;
  }
  const mean = r.reduce((a, b) => a + b, 0) / r.filter(x => x > 0).length;
  for (let i = 0; i < r.length; i++) if (!r[i]) r[i] = mean;
  RGRID.r = r;
}
function realR(d) {
  const th = Math.acos(clamp(d.y, -1, 1)) / Math.PI * RGRID.nl, ph = ((Math.atan2(d.z, d.x) / TAU) % 1 + 1) % 1 * RGRID.nm;
  const i0 = Math.min(RGRID.nl - 1, Math.floor(th)), fi = th - i0, j0 = Math.floor(ph) % RGRID.nm, j1 = (j0 + 1) % RGRID.nm, fj = ph - Math.floor(ph), R = RGRID.r, n = RGRID.nm;
  return lerp(lerp(R[i0 * n + j0], R[i0 * n + j1], fj), lerp(R[(i0 + 1) * n + j0], R[(i0 + 1) * n + j1], fj), fi);
}
function bladderPoint(d, F, out, inset = 0) {
  const w = smooth(-0.6, 0.4, d.y), R = realR(d);
  const kx = lerp(0.82, lerp(0.82, 1.35, F), w), kz = lerp(0.82, lerp(0.82, 1.28, F), w), ky = d.y > 0 ? lerp(0.45, 2.3, F) : 0.95;
  return out.set(BC.x + d.x * (R * kx - inset), BC.y + d.y * (R * ky - inset), BC.z + d.z * (R * kz - inset));
}
/* where each ureter meets the bladder, and the bladder neck (start of the urethra) */
const UR_REAL = { L: LINE('ureterL'), R: LINE('ureterR') }, UTH_REAL = LINE('urethra');
const ORIF = { L: UR_REAL.L.at(-1).clone().sub(BC).normalize(), R: UR_REAL.R.at(-1).clone().sub(BC).normalize(), U: UTH_REAL[0].clone().sub(BC).normalize() };
const ORIF_P = Object.fromEntries(Object.entries(ORIF).map(([k, d]) => [k, bladderPoint(d, 0, V3(0, 0, 0))]));
const URETER = {};
for (const k of ['L', 'R']) {
  const top = kw(k, ...PELVIS_C.clone().add(V3(-0.03, -0.02, 0)).toArray()), upj = kw(k, -0.21, -0.115, -0.016);
  // the real course below the kidney, stopping short of the bladder wall
  const real = UR_REAL[k].filter(p => !inKidney(k, p) && p.y < upj.y - 0.04 && p.distanceTo(ORIF_P[k]) > 0.06);
  URETER[k] = curve([top, upj, ...real, ORIF_P[k].clone().add(V3(0, 0.004, 0))]);
}
const ureterMat = { L: tissueMat('#ecd8a4', { inner: '#f3d77a' }), R: tissueMat('#ecd8a4', { inner: '#f3d77a' }) };
const ureters = {};
for (const k of ['L', 'R']) { const m = new THREE.Mesh(tube(URETER[k], t => 0.018 + 0.012 * (1 - smooth(0, 0.08, t)), 200, 14), ureterMat[k]); uro.add(m); addPart('ureters', m, 'tract'); ureters[k] = m; }

const bladMat = tissueMat('#e7a39a', { inner: '#f0aaa5', extra: { roughness: 0.45 } });
const bladGeo = smoothGeo(new THREE.SphereGeometry(1, 64, 44));
const BD = Float32Array.from(bladGeo.attributes.position.array);
{
  const n = BD.length / 3, at = new Float32Array(n), side = new Float32Array(n), bump = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = BD[i * 3], y = BD[i * 3 + 1], z = BD[i * 3 + 2];
    at[i] = 0.5 + 0.0045 * Math.sin(x * 9 + y * 5) * Math.sin(z * 7 - y * 4) + 0.003 * Math.sin(x * 17 - z * 13);
    side[i] = z; bump[i] = 0.014 * Math.max(0, noise3(x * 1.6, y * 1.6, z * 1.6));
  }
  bladGeo.setAttribute('aT', new THREE.BufferAttribute(at, 1)); bladGeo.setAttribute('aSide', new THREE.BufferAttribute(side, 1)); bladGeo.setAttribute('aBump', new THREE.BufferAttribute(bump, 1));
}
const bladder = new THREE.Mesh(bladGeo, bladMat); uro.add(bladder); addPart('bladder', bladder, 'tract');
const urineMat = sliceable(mat({ color: '#f4d35e', transparent: true, opacity: 0.38, roughness: 0.1, depthWrite: false, side: THREE.DoubleSide }));
const urineGeo = new THREE.BufferGeometry(); urineGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(BD.length), 3)); urineGeo.setIndex(bladGeo.index); urineGeo.setAttribute('aSide', bladGeo.attributes.aSide);
const urine = new THREE.Mesh(urineGeo, urineMat); urine.renderOrder = 5; uro.add(urine); addLayer('tract', urine);
/* The smooth trigone between the ureter openings and the urethra, just inside the wall */
const trigMat = tissueMat('#f4c2b8', { extra: { roughness: 0.3 } });
const TRI_N = 10, triDirs = [];
for (let i = 0; i <= TRI_N; i++) for (let j = 0; j <= TRI_N - i; j++) { const a = i / TRI_N, b = j / TRI_N; triDirs.push(V3(0, 0, 0).addScaledVector(ORIF.L, a).addScaledVector(ORIF.R, b).addScaledVector(ORIF.U, 1 - a - b).normalize()); }
const triGeo = new THREE.BufferGeometry(); triGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(triDirs.length * 3), 3));
{ const idx = []; let row = 0; const rs = []; for (let i = 0; i <= TRI_N; i++) { rs.push(row); row += TRI_N - i + 1; }
  for (let i = 0; i < TRI_N; i++) for (let j = 0; j < TRI_N - i; j++) { const a = rs[i] + j, b = a + 1, c = rs[i + 1] + j; idx.push(a, c, b); if (j < TRI_N - i - 1) idx.push(b, c, c + 1); }
  triGeo.setIndex(idx); constSide(triGeo, -1); }
const trigone = new THREE.Mesh(triGeo, trigMat); uro.add(trigone); addPart('bladder', trigone, 'tract');
const orifMat = tissueMat('#b9576a');
const orifices = Object.keys(ORIF).map(k => { const m = new THREE.Mesh(constSide(withT(new THREE.TorusGeometry(k === 'U' ? 0.03 : 0.018, 0.006, 8, 24)), -1), orifMat); m.userData.d = ORIF[k]; uro.add(m); addPart('bladder', m, 'tract'); return m; });

/* Urethra: male (the real course, through the prostate and penis) and female (short, down and
   forward behind the pubic symphysis) */
const NECK = ORIF_P.U.clone().add(V3(0, 0.012, -0.002));
const URETHRA = {
  f: curve([NECK, NECK.clone().add(V3(0, -0.08, 0.03)), NECK.clone().add(V3(0, -0.17, 0.09)), NECK.clone().add(V3(0, -0.25, 0.16)), NECK.clone().add(V3(0, -0.3, 0.21))]),
  m: curve([NECK, ...UTH_REAL.filter(p => p.distanceTo(NECK) > 0.03)]),
};
const urethraMat = { f: tissueMat('#f1c69a', { inner: '#f4d27e' }), m: tissueMat('#f1c69a', { inner: '#f4d27e' }) };
const urethras = {};
for (const k of ['f', 'm']) { const m = new THREE.Mesh(tube(URETHRA[k], 0.017, k === 'm' ? 160 : 50, 14), urethraMat[k]); uro.add(m); addPart('urethra', m, 'tract'); urethras[k] = m; }
const prosMat = tissueMat('#c99a7c', { cut: '#d6a98c', extra: { roughness: 0.5 } });
const PC = meanOf(BONE.prostate.g);
BONE.prostate.g.translate(-PC.x, -PC.y, -PC.z);
const prostate = new THREE.Mesh(withT(BONE.prostate.g), prosMat); prostate.position.copy(PC); uro.add(prostate); addPart('prostate', prostate, 'tract');
/* the prostatic urethra: from the bladder neck to where the male urethra leaves the prostate */
const PROSTATE_T = (() => { BONE.prostate.g.computeBoundingBox(); const b = BONE.prostate.g.boundingBox.clone().translate(PC).expandByScalar(0.01); let t = 0.02; while (t < 0.6 && (b.containsPoint(URETHRA.m.getPointAt(t)) || t < 0.04)) t += 0.005; return t; })();
/* penis: a glassy shell around the spongy urethra, from below the pubic arch to the tip */
const PEN_T0 = (() => { let t = PROSTATE_T; while (t < 0.9 && URETHRA.m.getPointAt(t).z < PC.z + 0.25) t += 0.01; return t; })();
const penis = new THREE.Mesh(tube(curve(Array.from({ length: 12 }, (_, i) => URETHRA.m.getPointAt(lerp(PEN_T0, 1, i / 11)))), t => 0.085 * (1 - 0.1 * t), 40, 24), shellMat('#9fb4d8', 0.03, 0.22));
penis.renderOrder = 20; uro.add(penis); addLayer('body', penis);
const sphMat = tissueMat('#d9666e', { cut: '#c4525b' });
function ringOn(crv, t, R, r) {
  const m = new THREE.Mesh(withT(new THREE.TorusGeometry(R, r, 10, 32)), sphMat);
  m.position.copy(crv.getPointAt(t)); m.quaternion.setFromUnitVectors(V3(0, 0, 1), crv.getTangentAt(t)); m.userData.base = 1;
  uro.add(m); addPart('sphincters', m, 'tract'); return m;
}
const SPH = { internal: { f: ringOn(URETHRA.f, 0.06, 0.03, 0.011), m: ringOn(URETHRA.m, 0.01, 0.03, 0.011) }, external: { f: ringOn(URETHRA.f, 0.55, 0.032, 0.013), m: ringOn(URETHRA.m, Math.min(0.5, PROSTATE_T + 0.035), 0.032, 0.013) } };
const SEX_OBJ = { f: [urethras.f, SPH.internal.f, SPH.external.f], m: [urethras.m, SPH.internal.m, SPH.external.m, prostate, penis] };


/* =====================================================================
   Disease structures
   ===================================================================== */
const stoneMat = tissueMat('#c9a36a', { cut: '#b8935a', extra: { roughness: 0.85, clearcoat: 0.1 } });
const stone = new THREE.Mesh(constSide(withT(smoothGeo(lumpy(new THREE.IcosahedronGeometry(1, 3), 0.28, 9))), -1), stoneMat); stone.visible = false; uro.add(stone); addLayer('tract', stone);
const tumorMat = tissueMat('#d46a7a', { cut: '#c45a6a', extra: { roughness: 0.6 } });
const TUMOR_D = V3(0.62, -0.22, -0.55).normalize();
const fronds = Array.from({ length: 11 }, (_, i) => {
  const m = new THREE.Mesh(constSide(withT(smoothGeo(lumpy(new THREE.SphereGeometry(1, 16, 12), 0.25, 20 + i))), -1), tumorMat);
  m.userData = { o: V3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(i ? 1 : 0), r: i ? 0.4 + rnd() * 0.5 : 1, on: i / 11 };
  m.visible = false; uro.add(m); addLayer('tract', m); return m;
});
const invMat = tissueMat('#7a3a4a', { cut: '#6a2a3a', extra: { roughness: 0.7 } });
const invasion = new THREE.Mesh(constSide(withT(smoothGeo(lumpy(new THREE.SphereGeometry(1, 24, 18), 0.3, 31))), -1), invMat); invasion.visible = false; uro.add(invasion); addLayer('tract', invasion);
const nodeMat = tissueMat('#b99ab0', { cut: '#a78aa0' });
const nodes = [0.45, 0.6, 0.72].map((t, i) => { const m = new THREE.Mesh(withT(smoothGeo(lumpy(new THREE.SphereGeometry(1, 16, 12), 0.15, 40 + i))), nodeMat); m.position.copy(ILIAC_A.L.getPointAt(t)).add(V3(0.05, 0.0, 0.04)); m.visible = false; uro.add(m); addLayer('vessels', m); return m; });


/* =====================================================================
   Camera views fitted to the real anatomy
   ===================================================================== */
{
  const KM = KID.L.c.clone().lerp(KID.R.c, 0.5), at = (t, d) => ({ p: t.clone().add(V3(...d)).toArray(), t: t.toArray() });
  const UM = URETER.L.getPointAt(0.5).lerp(URETER.R.getPointAt(0.5), 0.5), ADR = meanOf(BONE.adrL.g);
  Object.assign(VIEWS, {
    kidneys: at(KM, [0.9, 0.35, 3.6]),
    kidneyL: at(KID.L.c, [1.3, 0.4, 2.1]),
    kidneyR: at(KID.R.c, [-1.3, 0.4, 2.1]),
    kidneyOpen: (() => { const K = KID.L, n = kidneys.L.n; return { p: K.c.clone().addScaledVector(n, 1.65).add(V3(0, 0.2, 0)).toArray(), t: K.c.clone().add(V3(0, -0.02, 0.01)).toArray() }; })(),
    adrenal: at(ADR, [0.8, 0.35, 1.55]),
    back: at(KM.clone().add(V3(0, -0.08, 0)), [1.2, 0.65, -3.6]),
    ureter: at(UM, [2.3, 0.55, 3.8]),
    ureterL: at(URETER.L.getPointAt(0.5), [1.8, 0.5, 3.0]),
    tract: at(V3(0, (KM.y + BC.y) / 2, KM.z), [1.75, 0.6, 4.85]),
    bladder: at(BC, [1.15, 0.45, 1.98]),
    bladderOpen: at(BC, [0.35, 0.3, 1.77]),
    urethra: at(URETHRA.f.getPointAt(0.5), [1.75, 0.29, 0.96]),
    prostate: at(PC, [0.75, 0.05, 1.75]),
    vessels: at(V3(0, RA.L.getPointAt(0).y - 0.1, AORTA.getPointAt(0.4).z), [0.9, 0.4, 3.1]),
  });
}


/* =====================================================================
   Nephron close-up: a magnified bubble beside the body
   ===================================================================== */
const NC = V3(1.92, 2.03, 0.0), NR = 0.62;
const zoom = new THREE.Group(); uro.add(zoom);
const bubble = new THREE.Mesh(new THREE.SphereGeometry(NR, 48, 32), shellMat('#ffd9a8', 0.02, 0.3, '1.0, 0.8, 0.5')); bubble.position.copy(NC); bubble.renderOrder = 21; zoom.add(bubble);
const LINK_P = kw('L', 0.15, 0.06, 0.03);
const link = new THREE.Mesh(tube(curve([LINK_P, LINK_P.clone().lerp(NC, 0.5).add(V3(0, 0.1, 0.05)), NC.clone().add(V3(-NR, 0, 0))]), 0.004, 20, 6), mat({ color: '#ffd9a8', transparent: true, opacity: 0.5, depthWrite: false }));
const linkRing = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.004, 8, 32), mat({ color: '#ffd9a8', transparent: true, opacity: 0.7 })); linkRing.position.copy(LINK_P); linkRing.lookAt(NC);
zoom.add(link, linkRing);
for (const o of [zoom, bubble, link, linkRing]) addLayer('zoom', o);
const n3 = (x, y, z) => NC.clone().add(V3(x, y, z));
const G = n3(-0.24, 0.3, 0.04);
const glomMat = tissueMat('#d9454f', { cut: '#b8353f' });
const KNOT = closedCurve(Array.from({ length: 120 }, (_, i) => { const t = i / 120 * TAU; return G.clone().add(V3(0.052 * (Math.sin(3 * t) + 0.3 * Math.sin(7 * t)), 0.05 * (Math.cos(2 * t) + 0.3 * Math.cos(5 * t)), 0.046 * (Math.sin(4 * t + 1) + 0.3 * Math.sin(9 * t)))); }));
const knotG = new THREE.Group(); knotG.position.copy(G); zoom.add(knotG);
const knot = new THREE.Mesh(tube(KNOT, 0.0085, 700, 8), glomMat); knot.geometry.translate(-G.x, -G.y, -G.z); knotG.add(knot); addPart('glomerulus', knot, 'zoom');
const capsMat = sliceable(mat({ color: '#f6e6c8', roughness: 0.2, clearcoat: 1, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide }));
const capsule = new THREE.Mesh(new THREE.SphereGeometry(0.098, 36, 26), capsMat); capsule.position.copy(G); capsule.renderOrder = 7; zoom.add(capsule); addPart('glomerulus', capsule, 'zoom');
const arterioleMat = tissueMat('#e0505f', { cut: '#c03848' }), vrMat = tissueMat('#9a5aa8', { cut: '#844890' }), venuleMat = tissueMat('#5577dd', { cut: '#4060c0' });
const AFF = curve([n3(-0.42, 0.42, 0.06), n3(-0.36, 0.42, 0.06), G.clone().add(V3(-0.07, 0.08, 0.01)), G.clone().add(V3(-0.015, 0.02, 0))]);
const EFF = curve([G.clone().add(V3(0.012, 0.02, 0)), G.clone().add(V3(0.06, 0.085, 0)), n3(-0.08, 0.47, -0.06), n3(0.0, 0.38, -0.09), n3(0.0, -0.1, -0.08), n3(0.02, -0.44, -0.07), n3(0.08, -0.5, -0.06)]);
const VR_UP = curve([n3(0.08, -0.5, -0.06), n3(0.16, -0.44, -0.07), n3(0.17, -0.05, -0.08), n3(0.2, 0.3, -0.08), n3(0.34, 0.42, -0.06), n3(0.45, 0.4, -0.04)]);
const aff = new THREE.Mesh(tube(AFF, 0.016, 30, 12), arterioleMat), eff = new THREE.Mesh(tube(EFF, 0.011, 80, 10), vrMat), vrUp = new THREE.Mesh(tube(VR_UP, 0.012, 80, 10), venuleMat);
zoom.add(aff, eff, vrUp); addPart('glomerulus', aff, 'zoom'); addPart('glomerulus', eff, 'zoom'); addPart('glomerulus', vrUp, 'zoom');
const tubMat = tissueMat('#f0a660', { inner: '#f6d27a' });
const PCT = curve([G.clone().add(V3(0.07, -0.065, 0)), n3(-0.1, 0.18, 0.06), n3(-0.02, 0.25, 0.12), n3(0.06, 0.2, 0.1), n3(-0.04, 0.12, 0.06), n3(0.04, 0.06, 0.0), n3(0.04, 0.0, -0.01)]);
const LOOP = curve([n3(0.04, 0.0, -0.01), n3(0.04, -0.4, 0), n3(0.08, -0.47, 0), n3(0.12, -0.4, 0), n3(0.12, 0.05, 0.02)]);
const DCT = curve([n3(0.12, 0.05, 0.02), n3(0.15, 0.16, 0.12), n3(-0.1, 0.38, 0.08), n3(0.06, 0.45, 0.1), n3(0.24, 0.4, 0.06), n3(0.32, 0.3, 0.02)]);
const CD = curve([n3(0.32, 0.5, 0), n3(0.32, 0.3, 0.01), n3(0.33, -0.1, 0), n3(0.34, -0.5, 0)]);
const tubs = [tube(PCT, 0.02, 90, 12), tube(LOOP, t => t < 0.5 ? 0.011 : lerp(0.011, 0.017, smooth(0.5, 0.62, t)), 90, 10), tube(DCT, 0.018, 90, 12), tube(curve([n3(0.5, 0.2, -0.05), n3(0.42, 0.1, 0), n3(0.33, 0.0, 0)]), 0.016, 20, 10)];
const tubMesh = new THREE.Mesh(mergeGeometries(tubs), tubMat); zoom.add(tubMesh); addPart('tubules', tubMesh, 'zoom');
const cdMat = tissueMat('#e6c25a', { inner: '#f3d77a' });
const cdMesh = new THREE.Mesh(tube(CD, 0.028, 60, 14), cdMat); zoom.add(cdMesh); addPart('collectingDuct', cdMesh, 'zoom');
const tubCyst = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), cystMat); tubCyst.position.copy(n3(0.4, -0.24, 0.05)); tubCyst.visible = false; zoom.add(tubCyst);


/* =====================================================================
   Particles: urine, blood, bacteria; inside the nephron: blood, filtrate, water, protein
   ===================================================================== */
function pointCloud(n, size, layer, parent = uro) {
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const m = new THREE.PointsMaterial({ size, map: DOT, vertexColors: true, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const p = new THREE.Points(g, m); p.frustumCulled = false; p.renderOrder = 30; parent.add(p); if (layer) addLayer(layer, p);
  return { p, pos, col, n, g };
}
function makePath(pts) { const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1])); return { pts, cum }; }
function pathAt(P, s, out) {
  const L = P.cum[P.cum.length - 1] * s; let i = 1;
  while (i < P.cum.length - 1 && P.cum[i] < L) i++;
  const f = clamp((L - P.cum[i - 1]) / Math.max(1e-6, P.cum[i] - P.cum[i - 1]), 0, 1);
  out.lerpVectors(P.pts[i - 1], P.pts[i], f); return i;
}
const pts = (c, n) => c.getSpacedPoints(n);
const urineDots = pointCloud(48, 0.045, 'flow');
const stream = pointCloud(26, 0.045, 'flow');
const BLOOD_PATHS = [
  { P: makePath([...pts(AORTA, 12).slice(0, 10), ...pts(RA.L, 12)]), red: true }, { P: makePath([...pts(AORTA, 12).slice(0, 11), ...pts(RA.R, 12)]), red: true },
  { P: makePath([...pts(RV.L, 14), ...pts(IVC, 12).slice(6)]), red: false }, { P: makePath([...pts(RV.R, 10), ...pts(IVC, 12).slice(6)]), red: false },
  { P: makePath([...pts(AORTA, 16), ...pts(ILIAC_A.L, 14)]), red: true }, { P: makePath([...pts(AORTA, 16), ...pts(ILIAC_A.R, 14)]), red: true },
  { P: makePath([...pts(ILIAC_V.L, 14).reverse(), ...pts(IVC, 16)]), red: false }, { P: makePath([...pts(ILIAC_V.R, 14).reverse(), ...pts(IVC, 16)]), red: false },
];
const blood = pointCloud(72, 0.034, 'flow');
const BLOOD_SEED = Array.from({ length: blood.n }, (_, i) => ({ b: BLOOD_PATHS[i < 40 ? i % 4 : 4 + i % 4], u: rnd() }));
const bugs = pointCloud(46, 0.04, 'flow');
const BUG_SEED = Array.from({ length: bugs.n }, () => ({ d: V3(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1).normalize(), f: 0.2 + 0.6 * rnd(), k: rnd(), ph: rnd() * TAU }));
// nephron close-up
const nBlood = pointCloud(30, 0.035, 'zoom', zoom);
const N_BLOOD = makePath([...pts(AFF, 8), ...pts(KNOT, 30).slice(0, 18), ...pts(EFF, 24), ...pts(VR_UP, 24)]);
const filt = pointCloud(36, 0.035, 'zoom', zoom);
const N_FILT = makePath([G.clone(), ...pts(PCT, 30), ...pts(LOOP, 30).slice(1), ...pts(DCT, 24).slice(1), ...pts(CD, 24).slice(Math.round(24 * 0.18))]);
const reab = pointCloud(24, 0.03, 'zoom', zoom);
const REAB = Array.from({ length: reab.n }, (_, i) => { const from = i < 10 ? PCT.getPointAt(0.15 + 0.08 * i) : i < 17 ? LOOP.getPointAt(0.05 + 0.06 * (i - 10)) : CD.getPointAt(0.3 + 0.09 * (i - 17)); const to = (i < 17 ? EFF : VR_UP).getPointAt(i < 17 ? 0.3 + 0.03 * i : 0.2 + 0.08 * (i - 17)); return { from, to, k: rnd() }; });
const prot = pointCloud(14, 0.032, 'zoom', zoom);


/* =====================================================================
   Labels
   ===================================================================== */
const LABEL_DEFS = [
  { k: 'leftKidney', p: kw('L', 0.16, 0.1, 0.05).toArray(), layer: 'kidneys' },
  { k: 'rightKidney', p: kw('R', 0.16, 0.06, 0.05).toArray(), layer: 'kidneys', left: true },
  { k: 'cortex', p: kw('L', 0.14, -0.14, -0.03).toArray(), layer: 'kidneys', open: true },
  { k: 'medulla', p: kw('L', 0.08, 0.12, -0.02).toArray(), layer: 'kidneys', open: true },
  { k: 'calyces', p: kw('L', -0.12, -0.06, -0.02).toArray(), layer: 'kidneys', open: true },
  { minor: true, k: 'adrenal', p: kw('L', -0.02, 0.36, 0.02).toArray(), layer: 'kidneys' },
  { k: 'ureters', p: URETER.L.getPointAt(0.42).toArray(), layer: 'tract' },
  { k: 'bladder', p: bladderPoint(V3(0.7, 0.25, 0.65).normalize(), 0.45, V3()).toArray(), layer: 'tract' },
  { minor: true, k: 'sphincters', p: URETHRA.f.getPointAt(0.55).toArray(), layer: 'tract', left: true, sex: 'f' },
  { minor: true, k: 'sphincters', p: URETHRA.m.getPointAt(0.24).toArray(), layer: 'tract', left: true, sex: 'm' },
  { k: 'urethra', p: URETHRA.f.getPointAt(0.85).toArray(), layer: 'tract', sex: 'f' },
  { k: 'urethra', p: URETHRA.m.getPointAt(0.72).toArray(), layer: 'tract', sex: 'm' },
  { k: 'prostate', p: PC.clone().add(V3(0.1, 0, 0.03)).toArray(), layer: 'tract', left: false, sex: 'm' },
  { minor: true, k: 'renalArtery', p: RA.L.getPointAt(0.3).toArray(), layer: 'vessels' },
  { minor: true, k: 'renalVein', p: RV.R.getPointAt(0.6).toArray(), layer: 'vessels', left: true },
  { k: 'aorta', p: AORTA.getPointAt(0.25).toArray(), layer: 'vessels', left: true },
  { minor: true, k: 'skeleton', p: support(BONE.hipR.g, V3(-1, 0.5, 0)).toArray(), layer: 'body', left: true },
  { k: 'glomerulus', p: G.clone().add(V3(-0.05, 0.1, 0.06)).toArray(), layer: 'zoom', left: true },
  { k: 'tubules', p: LOOP.getPointAt(0.3).toArray(), layer: 'zoom', left: true },
  { k: 'collectingDuct', p: CD.getPointAt(0.55).toArray(), layer: 'zoom' },
];


/* =====================================================================
   Bladder cycle and disease effects (3D)
   ===================================================================== */
const sevVal = () => ({ st: sev.stones, ut: sev.uti, ck: sev.ckd, pk: sev.pkd, bp: sev.bph, bc: sev.bladderCa });
function updateBladder(dt, S) {
  const full = lerp(0.92, 0.5, smooth(0.1, 0.7, S.ut)) - 0.12 * S.bp, resid = lerp(0.1, 0.55, smooth(0.2, 1, S.bp));
  if (!BL.voiding) { BL.F += dt * 0.034 * (1 - 0.35 * smooth(0.6, 1, S.st)); if (BL.F >= full) { BL.voiding = true; BL.t = 0; } }
  else { BL.t += dt; BL.F -= dt * lerp(0.3, 0.07, smooth(0, 1, S.bp)); if (BL.F <= resid) { BL.F = resid; BL.voiding = false; } }
  BL.F = clamp(BL.F, 0, 1);
}
const _bv = new THREE.Vector3(), _d = new THREE.Vector3();
function updateBladderMesh(time, S) {
  const P = bladGeo.attributes.position, U = urineGeo.attributes.position, F = BL.F, squeeze = BL.voiding ? 0.006 * Math.sin(time * 9) : 0;
  for (let i = 0; i < P.count; i++) {
    _d.set(BD[i * 3], BD[i * 3 + 1], BD[i * 3 + 2]);
    bladderPoint(_d, F, _bv); _bv.addScaledVector(_d, squeeze); P.setXYZ(i, _bv.x, _bv.y, _bv.z);
    bladderPoint(_d, F, _bv, 0.012); U.setXYZ(i, _bv.x, _bv.y, _bv.z);
  }
  P.needsUpdate = U.needsUpdate = true; bladGeo.computeVertexNormals(); bladGeo.computeBoundingSphere(); urineGeo.computeBoundingSphere();
  const T = triGeo.attributes.position;
  triDirs.forEach((d, i) => { bladderPoint(d, F, _bv, 0.006); T.setXYZ(i, _bv.x, _bv.y, _bv.z); });
  T.needsUpdate = true; triGeo.computeVertexNormals(); triGeo.computeBoundingSphere();
  orifices.forEach(m => { bladderPoint(m.userData.d, F, m.position, 0.008); m.quaternion.setFromUnitVectors(V3(0, 0, 1), m.userData.d); });
}
const STONE = { t: 0, inKidney: true, obst: 0 };
const HEALTHY = new THREE.Color('#a2423a'), PALE = new THREE.Color('#b7877c'), CUT_H = new THREE.Color('#bd6050'), CUT_P = new THREE.Color('#d6aa98');
function updateStructures(time, S) {
  updateBladderMesh(time, S);
  // kidneys: shrinking (CKD), cysts (PKD), swelling (blockage, infection)
  const hydro = { L: smooth(0.55, 1, S.st) + 0.4 * smooth(0.7, 1, S.bp), R: 0.4 * smooth(0.7, 1, S.bp) };
  const pyelo = smooth(0.62, 1, S.ut);
  for (const side of ['L', 'R']) {
    const K = kidneys[side];
    const sc = (1 - 0.3 * smooth(0.1, 1, S.ck)) * (1 + 0.55 * smooth(0.15, 1, S.pk)) * (1 + 0.07 * hydro[side]) * (side === 'R' ? 1 + 0.1 * pyelo : 1);
    K.core.scale.setScalar(sc);
    K.collect.scale.setScalar(1 + 0.75 * hydro[side]);
    K.adr.position.set(0, KH * (sc - 1), 0);
    const m = kidMat[side], ck = smooth(0.1, 1, S.ck);
    m.color.copy(HEALTHY).lerp(PALE, 0.8 * ck); m.userData.U.uCutC.value.copy(CUT_H).lerp(CUT_P, 0.85 * ck);
    setU([m], { uScar: 1.1 * ck, uInfA: -1, uInfB: 2, uInfAmt: side === 'R' ? 0.8 * pyelo : 0, uSwell: 0 });
    K.cysts.forEach(c => { const k = smooth(c.userData.on, c.userData.on + 0.45, S.pk); c.visible = k > 0.01; c.scale.setScalar(Math.max(0.001, c.userData.r * k / sc)); });
    K.pus.forEach((p, i) => { const k = side === 'R' ? smooth(0.65 + i * 0.03, 0.85 + i * 0.015, S.ut) : 0; p.visible = k > 0.01; p.scale.setScalar(Math.max(0.001, p.userData.r * k)); });
  }
  medMat.color.set('#7f2a35').lerp(new THREE.Color('#8a5a58'), 0.5 * smooth(0.3, 1, S.ck));

  // kidney stone: kidney → ureter → stuck at the bladder; the ureter reddens and bulges around it
  const st = S.st;
  stone.visible = st > 0.02;
  if (stone.visible) {
    const r = 0.027;
    if (st < 0.3) {
      const K = kidneys.L, a = smooth(0.05, 0.28, st);
      stone.position.set(lerp(0.02, -0.1, a), lerp(-0.125, -0.045, a), -0.01); K.core.updateMatrixWorld(); stone.position.applyMatrix4(K.collect.matrixWorld).applyMatrix4(new THREE.Matrix4().copy(uro.matrixWorld).invert());
      STONE.inKidney = true; STONE.t = 0;
    } else { STONE.t = lerp(0.05, 0.965, smooth(0.3, 0.85, st)); stone.position.copy(URETER.L.getPointAt(STONE.t)); STONE.inKidney = false; }
    stone.scale.setScalar(r * smooth(0.02, 0.12, st)); stone.rotation.set(time * 0.2, 0.4, 0.2);
  }
  STONE.obst = st > 0.3 ? smooth(0.5, 0.8, st) : 0;
  const onUreter = st > 0.3 ? 1 : 0, ts = STONE.t;
  setU([ureterMat.L], { uDil: 1.1 * smooth(0.55, 1, st) * onUreter + 0.45 * smooth(0.7, 1, S.bp), uDilA: 0.02, uDilB: onUreter ? ts - 0.035 : 1, uInfA: ts - 0.03, uInfB: ts + 0.03, uInfAmt: onUreter * smooth(0.3, 0.45, st), uSwell: 0.012, uPeri: 0.35 * (1 + 0.8 * onUreter * smooth(0.3, 0.5, st)) });
  // infection climbing the right ureter
  const climb = smooth(0.35, 0.7, S.ut);
  setU([ureterMat.R], { uDil: 0.45 * smooth(0.7, 1, S.bp), uDilA: 0.02, uDilB: 1, uInfA: 1 - climb, uInfB: 1.2, uInfAmt: 0.6 * climb, uSwell: 0, uPeri: 0.35 });
  // bladder: inflamed lining (UTI), thick ridged wall (BPH)
  setU([bladMat], { uInfA: -1, uInfB: 2, uInfAmt: 0.75 * smooth(0, 0.4, S.ut), uSwell: 0, uScar: -1.4 * smooth(0.3, 1, S.bp) });
  bladMat.userData.U.uInner.value.set('#f0aaa5').lerp(new THREE.Color('#e04a50'), 0.6 * smooth(0, 0.4, S.ut));
  trigMat.color.set('#f4c2b8').lerp(new THREE.Color('#e86060'), 0.5 * smooth(0, 0.4, S.ut));
  // enlarged prostate narrows the male urethra
  const pb = smooth(0, 1, S.bp);
  prostate.scale.setScalar(1 + 0.8 * pb); prostate.position.copy(PC).add(_q.set(0, 0.03 * pb, 0));
  setU([urethraMat.m], { uNarrow: 0.6 * pb, uNarA: 0.0, uNarB: PROSTATE_T });
  // sphincters open while the bladder empties
  const open = BL.voiding ? smooth(0, 0.4, BL.t) : 0;
  for (const g of Object.values(SPH)) for (const m of Object.values(g)) m.scale.setScalar(1 + 0.45 * open);
  // bladder cancer: fronds on the lining, then invasion and lymph nodes
  const bc = S.bc, base = bladderPoint(TUMOR_D, BL.F, _bv, 0.004).clone(), inw = BC.clone().sub(base).normalize();
  fronds.forEach(m => {
    const k = smooth(m.userData.on * 0.6, m.userData.on * 0.6 + 0.35, bc); m.visible = k > 0.01;
    const R = 0.05 * smooth(0, 0.7, bc) + 0.012;
    m.position.copy(base).addScaledVector(inw, R * 0.55).addScaledVector(m.userData.o, R * 1.1);
    m.scale.setScalar(Math.max(0.001, R * 0.6 * m.userData.r * k));
  });
  const iv = smooth(0.66, 1, bc); invasion.visible = iv > 0.01; invasion.position.copy(base).addScaledVector(inw, -0.03); invasion.scale.set(0.07, 0.06, 0.06).multiplyScalar(Math.max(0.01, iv));
  nodes.forEach((m, i) => { const k = smooth(0.72 + i * 0.07, 0.9 + i * 0.03, bc); m.visible = k > 0.01; m.scale.setScalar(Math.max(0.001, 0.035 * k)); });
  // nephron close-up: scarring and leaking (CKD), a cyst budding off (PKD)
  const ck = smooth(0.1, 1, S.ck);
  knotG.scale.setScalar(1 - 0.3 * ck); glomMat.color.set('#d9454f').lerp(new THREE.Color('#b9a6a6'), 0.75 * ck);
  const pc = smooth(0.1, 0.9, S.pk); tubCyst.visible = pc > 0.01; tubCyst.scale.setScalar(Math.max(0.001, 0.1 * pc));
}

const _p = new THREE.Vector3(), _c = new THREE.Color();
const URINE_C = new THREE.Color('#ffd84a'), BLOODY = new THREE.Color('#ff3b3b');
function updateParticles(time, S) {
  const hem = Math.max(0.7 * S.bc, 0.35 * smooth(0.3, 0.6, S.st));
  // urine squeezed down each ureter in boluses that ride the peristaltic waves
  for (let i = 0; i < urineDots.n; i++) {
    const side = i < urineDots.n / 2 ? 'L' : 'R', j = i % (urineDots.n / 2), wave = j % 3, k = Math.floor(j / 3);
    let t = ((0.08 + time * 0.45 + wave) / 3 + k * 0.006) % 1;
    let a = smooth(0.0, 0.05, t) * (1 - smooth(0.95, 1, t));
    if (side === 'L' && !STONE.inKidney && t > STONE.t - 0.02) a *= 1 - STONE.obst;
    if (side === 'L' && STONE.inKidney) a *= 1 - 0.6 * smooth(0.15, 0.3, S.st);
    URETER[side].getPointAt(t, _p);
    const w = 0.006 * Math.sin(time * 5 + i);
    urineDots.pos.set([_p.x + w, _p.y, _p.z - w], i * 3);
    _c.copy(URINE_C).lerp(BLOODY, i % 4 === 0 ? hem : 0); a *= 0.9;
    urineDots.col.set([_c.r * a, _c.g * a, _c.b * a], i * 3);
  }
  urineDots.g.attributes.position.needsUpdate = urineDots.g.attributes.color.needsUpdate = true;
  // the stream while the bladder empties (weak in BPH)
  const sex = state.sex, U = URETHRA[sex], flowK = BL.voiding ? smooth(0, 0.4, BL.t) * lerp(1, 0.35, smooth(0, 1, S.bp)) : 0;
  for (let i = 0; i < stream.n; i++) {
    const t = (time * lerp(0.9, 0.4, smooth(0, 1, S.bp)) + i / stream.n) % 1;
    U.getPointAt(t, _p); stream.pos.set([_p.x, _p.y, _p.z], i * 3);
    const a = flowK * (sex === 'm' && i % 3 === 0 ? 1 - 0.7 * smooth(0.3, 1, S.bp) : 1);
    _c.copy(URINE_C).lerp(BLOODY, i % 3 === 0 ? hem : 0);
    stream.col.set([_c.r * a, _c.g * a, _c.b * a], i * 3);
  }
  stream.g.attributes.position.needsUpdate = stream.g.attributes.color.needsUpdate = true;
  // blood through the renal and great vessels
  for (let i = 0; i < blood.n; i++) {
    const b = BLOOD_SEED[i], s = (time * 0.12 + b.u) % 1;
    pathAt(b.b.P, s, _p); blood.pos.set([_p.x, _p.y, _p.z], i * 3);
    const k = smooth(0, 0.05, s) * (1 - smooth(0.92, 1, s)) * 0.8 * (i < 40 ? 1 - 0.5 * smooth(0.3, 1, S.ck) : 1);
    if (b.b.red) blood.col.set([1.0 * k, 0.25 * k, 0.28 * k], i * 3); else blood.col.set([0.3 * k, 0.45 * k, 1.0 * k], i * 3);
  }
  blood.g.attributes.position.needsUpdate = blood.g.attributes.color.needsUpdate = true;
  // bacteria: in the bladder, then up the right ureter, then in the right kidney
  const ut = S.ut, climb = smooth(0.35, 0.7, ut);
  for (let i = 0; i < bugs.n; i++) {
    const b = BUG_SEED[i]; let a = 0;
    if (i < 22) { bladderPoint(b.d, BL.F, _p, 0); _p.sub(BC).multiplyScalar(b.f).add(BC); a = smooth(b.k * 0.35, b.k * 0.35 + 0.15, ut); }
    else if (i < 36) { const t = 1 - climb * ((i - 22) / 14); URETER.R.getPointAt(clamp(t, 0, 1), _p); a = climb > 0.02 ? smooth(0.35, 0.45, ut) : 0; }
    else { _p.set(bend(b.d.x * KW * 0.7, b.d.y * KH * 0.7), b.d.y * KH * 0.7, b.d.z * KD * 0.6); kidneys.R.core.updateMatrixWorld(); _p.applyMatrix4(kidneys.R.core.matrixWorld); a = smooth(0.65, 0.8, ut); }
    _p.x += 0.008 * Math.sin(time * 3 + b.ph); _p.y += 0.008 * Math.cos(time * 2.3 + b.ph);
    bugs.pos.set([_p.x, _p.y, _p.z], i * 3);
    const k = a * (0.6 + 0.4 * Math.sin(time * 2 + b.ph));
    bugs.col.set([0.45 * k, 1.0 * k, 0.5 * k], i * 3);
  }
  bugs.g.attributes.position.needsUpdate = bugs.g.attributes.color.needsUpdate = true;

  // nephron close-up
  const gfr = 1 - 0.85 * smooth(0.1, 1, S.ck) - 0.5 * smooth(0.2, 1, S.pk);
  for (let i = 0; i < nBlood.n; i++) {
    const s = (time * 0.07 + i / nBlood.n) % 1; pathAt(N_BLOOD, s, _p); nBlood.pos.set([_p.x, _p.y, _p.z], i * 3);
    const k = smooth(0, 0.04, s) * (1 - smooth(0.94, 1, s)) * 0.85, o = smooth(0.35, 0.75, s);
    nBlood.col.set([lerp(1, 0.3, o) * k, lerp(0.25, 0.45, o) * k, lerp(0.28, 1, o) * k], i * 3);
  }
  for (let i = 0; i < filt.n; i++) {
    const s = (time * 0.05 + i / filt.n) % 1; pathAt(N_FILT, s, _p); filt.pos.set([_p.x, _p.y, _p.z], i * 3);
    const k = smooth(0, 0.03, s) * (1 - smooth(0.95, 1, s)) * (i / filt.n < gfr ? 1 : 0.08) * (0.5 + 0.5 * smooth(0, 0.6, 1 - s));
    filt.col.set([1.0 * k, 0.85 * k, 0.3 * k], i * 3);
  }
  for (let i = 0; i < reab.n; i++) {
    const R = REAB[i], s = (time * 0.35 + R.k) % 1; _p.lerpVectors(R.from, R.to, s); reab.pos.set([_p.x, _p.y, _p.z], i * 3);
    const k = Math.sin(Math.PI * s) * 0.9 * gfr; reab.col.set([0.4 * k, 0.75 * k, 1.0 * k], i * 3);
  }
  const pr = smooth(0.15, 0.6, S.ck);
  for (let i = 0; i < prot.n; i++) {
    const s = (time * 0.05 + i / prot.n * 0.6) % 0.6; pathAt(N_FILT, s, _p); prot.pos.set([_p.x + 0.01, _p.y, _p.z + 0.01], i * 3);
    const k = pr * smooth(0, 0.03, s) * (1 - smooth(0.5, 0.6, s)); prot.col.set([k, k, k], i * 3);
  }
  for (const c of [nBlood, filt, reab, prot]) c.g.attributes.position.needsUpdate = c.g.attributes.color.needsUpdate = true;
}


/* =====================================================================
   Condition panel: kidney blood tests, urine dipstick, jobs of the kidneys
   ===================================================================== */
const labsOf = (D, s) => {
  const egfr = Math.round(lerp(100, D.egfr, Math.pow(s, 1.15)));
  return { egfr, creat: (0.85 * 100 / Math.max(5, egfr)).toFixed(1), sbp: Math.round(lerp(118, D.sbp, s)), dbp: Math.round(lerp(76, D.dbp, s)) };
};
const jobs = (D, s) => JOBS.map(([k]) => 1 - (D.loss[k] || 0) * s);
const dipText = (k, v) => k === 'nitrite' ? (v < 0.3 ? 'Neg' : 'Pos') : v < 0.12 ? 'Neg' : v < 0.35 ? 'Trace' : v < 0.6 ? '+' : v < 0.85 ? '++' : '+++';
let panelOn = false, panelAt = 0;
function diseaseExtras(D) {
  return `
      <div class="sec"><h3>Kidney tests · Blood & urine</h3><div class="box">
        <div class="vitals"><div><b id="vGfr">–</b><span>eGFR (filtering)</span></div><div><b id="vCr">–</b><span>Creatinine</span></div><div><b id="vBp">–</b><span>Blood pressure</span></div></div>
        <div class="dip" id="dip" aria-label="Urine dipstick">${PADS.map(([, n]) => `<div class="pad"><i></i><b>Neg</b><span>${n}</span></div>`).join('')}</div>
        <div class="callout">${ICONS.info}<span><b>What the doctor finds:</b> ${D.find}</span></div>
      </div></div>
      <div class="sec"><h3>Jobs of the kidneys & bladder</h3><div class="box">
        <div class="abil" id="abil">${JOBS.map(([, n]) => `<div class="abil-row"><span>${n}</span><div class="abil-bar"><i style="--c:${D.c};width:100%"></i></div><em>100%</em></div>`).join('')}</div>
        <div class="abil-legend"><span><i style="--lc:${D.c}"></i>${esc(D.short)}</span><span><i style="--lc:rgba(255,255,255,.2)"></i>Healthy = 100%</span></div>
      </div></div>`;
}
const cls = (v, warn, bad, low) => low ? (v <= bad ? 'bad' : v < warn ? 'warn' : '') : (v >= bad ? 'bad' : v > warn ? 'warn' : '');
function updatePanel() {
  if (!panelOn) return;
  const D = DISEASES[state.disease], s = state.mode === 'disease' ? state.severity : 0, L = labsOf(D, s);
  const a = $('#vGfr'); if (!a) return; a.innerHTML = `${L.egfr}<small>mL/min</small>`; a.className = cls(L.egfr, 90, 45, true);
  const b = $('#vCr'); b.innerHTML = `${L.creat}<small>mg/dL</small>`; b.className = cls(+L.creat, 1.2, 2);
  const c = $('#vBp'); c.innerHTML = `${L.sbp}/${L.dbp}`; c.className = cls(L.sbp, 130, 150);
  $$('#dip .pad').forEach((p, i) => {
    const [k, , c0, c1] = PADS[i], v = (D.dip[k] || 0) * s, t = k === 'nitrite' ? (v < 0.3 ? 0 : 0.8) : v;
    _c.set(c0).lerp(new THREE.Color(c1), t); $('i', p).style.setProperty('--pc', '#' + _c.getHexString());
    const tx = dipText(k, v), el = $('b', p); el.textContent = tx; el.className = tx === 'Neg' ? '' : tx === '+++' || tx === '++' ? 'hi' : 'pos';
  });
  const j = jobs(D, s);
  $$('#abil .abil-row').forEach((r, i) => { const p = Math.round(j[i] * 100); $('i', r).style.width = p + '%'; $('em', r).textContent = p + '%'; });
}
function diseaseMount(D, key) { panelOn = true; if (key === 'bph') setSex('m'); updatePanel(); }
function diseaseSync() { updatePanel(); }
function diseaseLeave() { panelOn = false; }
function hudMetric(D) {
  const L = labsOf(D, state.mode === 'disease' ? state.severity : 0), c = cls(L.egfr, 90, 45, true);
  return `<span class="iop ${c === 'bad' ? 'high' : c}">eGFR ${L.egfr}</span>`;
}


/* =====================================================================
   Which layers to reveal when a part or condition opens
   ===================================================================== */
const PART_LAYERS = { leftKidney: ['kidneys'], rightKidney: ['kidneys'], cortex: ['kidneys'], medulla: ['kidneys'], calyces: ['kidneys'], adrenal: ['kidneys'], glomerulus: ['zoom'], tubules: ['zoom'], collectingDuct: ['zoom'], ureters: ['tract'], bladder: ['tract'], sphincters: ['tract'], urethra: ['tract'], prostate: ['tract'], renalArtery: ['vessels'], renalVein: ['vessels'], aorta: ['vessels'], skeleton: ['body'] };
for (const k in PART_LAYERS) PARTS[k].layers = PART_LAYERS[k];
const D_LAYERS = { stones: ['tract', 'kidneys', 'flow'], uti: ['tract', 'flow'], ckd: ['kidneys', 'zoom'], pkd: ['kidneys', 'zoom'], bph: ['tract', 'flow'], bladderCa: ['tract', 'vessels'] };
for (const k in D_LAYERS) DISEASES[k].layers = D_LAYERS[k];


/* =====================================================================
   Kit hooks
   ===================================================================== */
const TRIP = {
  nephron: { v: 'nephron', part: 'tubules', cut: 'none', note: '<b>Nephron</b> · The glomerulus filters the blood (red); the filtrate (yellow) runs through the tubule, which takes back water and nutrients (blue).' },
  pelvis: { v: 'kidneyOpen', part: 'calyces', cut: 'open', note: '<b>Renal pelvis</b> · Urine drips from the tips of the pyramids into the calyces, which funnel it into the pelvis and on to the ureter.' },
  ureter: { v: 'ureter', part: 'ureters', cut: 'none', note: '<b>Ureter</b> · Waves of muscle squeeze urine down to the bladder in small spurts every few seconds.' },
  bladder: { v: 'bladderOpen', part: 'bladder', cut: 'open', note: '<b>Bladder</b> · It stretches as it fills; at about 200 mL you feel the first urge. Then the detrusor muscle squeezes it empty.' },
  urethra: { v: 'urethra', part: 'urethra', cut: 'none', note: '<b>Urethra</b> · Both sphincters relax and urine leaves the body. Switch between female and male above.' },
};
const TRIP_DEFAULT = 'The glowing dots are urine (yellow) and blood (red and blue). Watch the bladder fill and empty. Tap a stop to fly there.';
function setTrip(k) {
  state.trip = k;
  $$('#tripChips button').forEach(b => b.classList.toggle('on', b.dataset.t === k));
  $('#tripNote').innerHTML = k ? TRIP[k].note : TRIP_DEFAULT;
  if (!k) return;
  const T = TRIP[k];
  setLayer('flow', true); if (k === 'nephron') setLayer('zoom', true);
  setCut(T.cut); flyTo(T.v);
  flash.key = T.part; flash.color.set('#ffd60a'); flash.until = performance.now() + 1800;
}
function applySex() {
  for (const s of ['f', 'm']) for (const o of SEX_OBJ[s]) o.visible = state.sex === s && state.layers[o === penis ? 'body' : 'tract'];
}
function setSex(s) {
  state.sex = s;
  $$('#sexChips button').forEach(b => b.classList.toggle('on', b.dataset.s === s));
  applySex();
}
function labelHidden(l) { return (l.sex && l.sex !== state.sex) || (l.open && OPEN.value < 0.5); }
function onLayer() { applySex(); }
function organHighlight(key) { if (key === 'prostate' && state.sex !== 'm') setSex('m'); }
/* Clicks pass through the half of each structure that the Opened view has sliced away */
function hitHidden(h) {
  if (OPEN.value < 0.02 || !h.face) return false;
  const A = h.object.geometry && h.object.geometry.attributes.aSide; if (!A) return false;
  const m = h.object.material; if (!(m.userData && (m.userData.U || m.userData.slice))) return false;
  return (A.getX(h.face.a) + A.getX(h.face.b) + A.getX(h.face.c)) / 3 > 1.03 - 1.03 * OPEN.value;
}

/* Every tissue-shader mesh gets the attributes its shader reads; each kidney is sliced by one plane */
uro.updateMatrixWorld(true);
uro.traverse(o => {
  if (!o.isMesh || !o.material.userData) return;
  const g = o.geometry;
  if (o.material.userData.U) { withT(g); fillAttr(g, 'aR', 0); fillAttr(g, 'aBump', 0); }
  if ((o.material.userData.U || o.material.userData.slice) && !g.attributes.aSide) setSideFromBox(o);
});
for (const side of ['L', 'R']) {
  const K = kidneys[side];
  K.g.traverse(o => { if (o.isMesh) setSidePlane(o, KID[side].c, K.n, 0.16); });
}
function organInit() {
  $$('#tripChips button').forEach(b => b.addEventListener('click', () => setTrip(state.trip === b.dataset.t ? null : b.dataset.t)));
  $$('#sexChips button').forEach(b => b.addEventListener('click', () => setSex(b.dataset.s)));
  setSex(state.sex);
}
function organFrame(dt, time) {
  TIME.value = time;
  OPEN.value += ((state.cut === 'open' ? 1 : 0) - OPEN.value) * (1 - Math.exp(-dt * 4));
  if (Math.abs(OPEN.value - (state.cut === 'open' ? 1 : 0)) < 0.002) OPEN.value = state.cut === 'open' ? 1 : 0;
  const S = sevVal();
  updateBladder(Math.min(dt, 0.1), S);
  updateStructures(time, S);
  updateParticles(time, S);
  if (panelOn && time - panelAt > 0.15) { panelAt = time; updatePanel(); }
}
