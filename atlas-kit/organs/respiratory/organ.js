import { mergeVertices, mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';


/* =====================================================================
   Respiratory Atlas — organ module for the Atlas kit (see atlas-kit/README.md)
   Model space: x → patient's left (viewer's right), y → up, z → anterior.
   ===================================================================== */
const CONFIG = {
  id: 'respiratory', heroView: 'hero', introCut: 'none', resetCut: 'none', quizCut: 'none',
  defaultDisease: 'asthma', glass: ['rightLung', 'leftLung', 'pleura', 'ribs'], minorDist: 6.5,
  quizPool: ['nose', 'pharynx', 'epiglottis', 'larynx', 'trachea', 'bronchi', 'bronchioles', 'alveoli', 'capillaries', 'rightLung', 'leftLung', 'pleura', 'pulmArtery', 'pulmVein', 'heart', 'rightAtrium', 'rightVentricle', 'leftAtrium', 'leftVentricle', 'diaphragm', 'ribs'],
  quizLayers: ['lungs', 'zoom', 'vessels', 'heart', 'body'],
  conditionGroups: [
    ['Airways', ['asthma', 'copd']],
    ['Infections', ['pneumonia', 'tb']],
    ['Lung tissue & pleura', ['cancer', 'fibrosis', 'ptx']],
    ['Blood flow', ['pe']],
  ],
  state: { trip: null },
};
/* "Opened" is not one flat plane: every airway, both lungs and the alveoli are
   sliced through their own middle (see OPEN below), so everything stays connected. */
const CUTS = { none: {}, open: {} };


/* =====================================================================
   Content
   ===================================================================== */
const PARTS = {
  nose: { name: 'Nasal Cavity', group: 'Upper airway', c: '#ff8a94', tag: 'Warms, moistens and filters the air',
    about: `The space behind the nose, split into left and right halves by the nasal septum. Three curled shelves of bone on each side wall — the <b>conchae</b> (turbinates) — make the air swirl over a large, moist, blood-rich lining.`,
    fn: `By the time air reaches the throat it has been warmed to near body temperature, moistened and filtered. Nose hairs trap large particles, and sticky mucus catches dust and germs, which tiny hairs called <b>cilia</b> sweep back to be swallowed.`,
    clin: `A cold or allergy makes the lining swell, blocking the nose. Breathing through the mouth skips this conditioning, which is why cold, dry air can trigger asthma.`,
    facts: [['3 pairs', 'Conchae'], ['≈ 10,000 L', 'Air filtered a day'], ['Cilia', 'Sweep the mucus'], ['Smell', 'Receptors in the roof']],
    view: 'nose', cut: null },
  pharynx: { name: 'Pharynx', group: 'Upper airway', c: '#ff9aa6', tag: 'The throat — shared by air and food',
    about: `A muscular tube about 13 cm long behind the nose and mouth. Its upper part (nasopharynx) carries only air; lower down, air and food share the same passage before they separate.`,
    fn: `Carries air from the nose down to the larynx. Patches of immune tissue — the adenoids and tonsils — guard its walls.`,
    clin: `In obstructive sleep apnea, the throat relaxes and narrows during sleep, so breathing stops again and again. Enlarged adenoids can block breathing through the nose in children.`,
    facts: [['≈ 13 cm', 'Length'], ['3', 'Parts'], ['Adenoids', 'In the nasopharynx'], ['Shared', 'With food']],
    view: 'throat', cut: null },
  epiglottis: { name: 'Epiglottis', group: 'Upper airway', c: '#f6d7a0', tag: 'The flap that guards the airway',
    about: `A leaf-shaped flap of elastic cartilage behind the tongue, sticking up above the entrance to the larynx.`,
    fn: `During breathing it stands open. When you swallow, the larynx lifts and the epiglottis folds down over the opening so food and drink go into the esophagus, not the airway.`,
    clin: `If food slips past it, coughing forces it back out. Epiglottitis — a rare, dangerous infection — makes it swell and can block the airway.`,
    facts: [['Elastic', 'Cartilage'], ['Folds down', 'When you swallow'], ['Leaf', 'Shaped'], ['Cough', 'Back-up defence']],
    view: 'larynx', cut: null },
  larynx: { name: 'Larynx (Voice Box)', group: 'Upper airway', c: '#e8edf0', tag: 'Protects the airway and makes your voice',
    about: `A box of cartilage at the top of the windpipe. The large <b>thyroid cartilage</b> makes the Adam’s apple; the ring-shaped <b>cricoid</b> sits below it. Inside, two <b>vocal folds</b> stretch from front to back — choose Opened to see them.`,
    fn: `The vocal folds open wide when you breathe in (watch them move) and close to vibrate when you speak or sing. Closing them tightly also lets you cough and build up pressure.`,
    clin: `Laryngitis inflames the vocal folds and makes the voice hoarse. A hoarse voice lasting more than 3 weeks should be checked, especially in smokers.`,
    facts: [['2', 'Vocal folds'], ['9', 'Cartilages'], ['Adam’s apple', 'Thyroid cartilage'], ['≈ 100–250 Hz', 'Speaking pitch']],
    view: 'larynx', cut: null },
  trachea: { name: 'Trachea', group: 'Lower airway', c: '#e6eef2', tag: 'The windpipe, held open by rings of cartilage',
    about: `A tube about 11 cm long and 2 cm wide running from the larynx into the chest. Around 16–20 C-shaped rings of cartilage keep it open; the open part of each C faces the back, against the esophagus.`,
    fn: `Carries air to the lungs. Its lining is covered in cilia and mucus — the <b>mucociliary escalator</b> — that sweeps trapped particles up toward the throat. It divides at the <b>carina</b> into the two main bronchi.`,
    clin: `The carina is very sensitive: anything touching it triggers a strong cough. In an emergency a breathing tube is passed through the mouth into the trachea.`,
    facts: [['≈ 11 cm', 'Length'], ['16–20', 'C-shaped rings'], ['Carina', 'Where it splits'], ['Cilia', 'Sweep mucus up']],
    view: 'trachea', cut: null },
  bronchi: { name: 'Bronchi', group: 'Lower airway', c: '#d9e6ec', tag: 'The main branches into each lung',
    about: `The trachea splits into a right and a left <b>main bronchus</b>. Each divides into <b>lobar bronchi</b> — three on the right, two on the left — and then into segmental bronchi, one for each of the lung’s 18–20 segments.`,
    fn: `Carry air into every part of each lung. Their walls still contain cartilage plates and mucus glands.`,
    clin: `The right main bronchus is wider, shorter and more vertical, so an inhaled peanut or tooth usually lands in the right lung. Bronchitis is inflammation of these tubes.`,
    facts: [['2', 'Main bronchi'], ['5', 'Lobar bronchi'], ['Right', 'Wider and steeper'], ['18–20', 'Segments']],
    view: 'carina', cut: null },
  bronchioles: { name: 'Bronchioles', group: 'Lower airway', c: '#f3c9b8', tag: 'Ever-smaller branches without cartilage',
    about: `After about 23 rounds of branching, airways narrower than 1 mm are called bronchioles. They have no cartilage — just a ring of smooth muscle — and end in terminal and respiratory bronchioles that lead to the alveoli. The model shows only the first few rounds.`,
    fn: `Spread the air evenly through the lungs. Their smooth muscle can tighten or relax to adjust the airflow.`,
    clin: `In asthma this muscle tightens and the lining swells and fills with mucus, so air whistles out (wheezing). Reliever inhalers relax the muscle within minutes.`,
    facts: [['≈ 23', 'Rounds of branching'], ['< 1 mm', 'Wide'], ['Smooth muscle', 'No cartilage'], ['≈ 30,000', 'Terminal bronchioles']],
    view: 'tree', cut: null },
  alveoli: { name: 'Alveoli', group: 'Gas exchange', c: '#ffb3c1', tag: 'Tiny air sacs where oxygen enters the blood',
    about: `Clusters of tiny air sacs — shown here in a magnified close-up — at the end of every airway. Their walls are a single, very thin layer of cells wrapped in capillaries, and they are coated with <b>surfactant</b>, which stops them collapsing.`,
    fn: `Oxygen diffuses from the air in the alveoli into the blood, and carbon dioxide moves the other way (watch the blue and orange dots). Together their walls make a surface about the size of a tennis court.`,
    clin: `In emphysema their walls break down into fewer, larger sacs; in pneumonia they fill with fluid; in fibrosis their walls thicken with scar. Each makes it harder for oxygen to get into the blood.`,
    facts: [['≈ 480 million', 'Alveoli'], ['≈ 70 m²', 'Surface area'], ['0.2 mm', 'Across'], ['Surfactant', 'Keeps them open']],
    view: 'alveoli', cut: null },
  capillaries: { name: 'Pulmonary Capillaries', group: 'Gas exchange', c: '#d9485f', tag: 'A mesh of tiny blood vessels on each alveolus',
    about: `Microscopic blood vessels that wrap every alveolus in a dense net. Blood arrives low in oxygen (blue) from the pulmonary arteries and leaves rich in oxygen (red) to the pulmonary veins.`,
    fn: `Bring blood within half a thousandth of a millimetre of the air, so gases can cross in under a second.`,
    clin: `If a clot blocks the arteries that feed them (pulmonary embolism), air still reaches the alveoli but no blood picks up the oxygen.`,
    facts: [['≈ 0.5 µm', 'Air-to-blood barrier'], ['< 1 s', 'Time in a capillary'], ['Blue → red', 'Oxygen picked up'], ['≈ 280 billion', 'Capillary segments']],
    view: 'alveoli', cut: null },
  rightLung: { name: 'Right Lung', group: 'Lungs & pleura', c: '#ff9fb0', tag: 'Three lobes, larger than the left',
    about: `A spongy, cone-shaped organ filling the right side of the chest, from above the collarbone to the diaphragm. Two fissures (the dark lines) divide it into <b>upper, middle and lower lobes</b>.`,
    fn: `Holds about 55% of the air in your chest. It is mostly air and blood vessels, so it is light enough to float. It stretches and recoils with every breath.`,
    clin: `Inhaled objects and aspiration pneumonia usually affect the right lung, because its main bronchus is wider and straighter.`,
    facts: [['3', 'Lobes'], ['10', 'Segments'], ['≈ 55%', 'Of lung volume'], ['2', 'Fissures']],
    view: 'rightLung', cut: null },
  leftLung: { name: 'Left Lung', group: 'Lungs & pleura', c: '#ff9fb0', tag: 'Two lobes and a notch for the heart',
    about: `Slightly smaller than the right because the heart leans to the left. One oblique fissure divides it into <b>upper and lower lobes</b>. A dent called the <b>cardiac notch</b> makes room for the heart, and a tongue of the upper lobe below it is the <b>lingula</b>.`,
    fn: `Works just like the right lung, holding about 45% of the air.`,
    clin: `The left main bronchus is longer and passes under the arch of the aorta. Tumors near the hilum can press on the nerve to the voice box and cause hoarseness.`,
    facts: [['2', 'Lobes'], ['8–10', 'Segments'], ['≈ 45%', 'Of lung volume'], ['Lingula', 'Tongue of upper lobe']],
    view: 'leftLung', cut: null },
  pleura: { name: 'Pleura', group: 'Lungs & pleura', c: '#ffc6d0', tag: 'The double lining around each lung',
    about: `A thin, slippery double membrane — shown as a faint glassy layer. The inner layer covers the lung; the outer layer lines the chest wall. Between them is a thin film of fluid.`,
    fn: `The fluid lets the lungs glide smoothly as you breathe and, like a wet glass on a table, holds the lungs against the chest wall so they expand when the chest does.`,
    clin: `If air gets between the layers (pneumothorax), the lung collapses away from the chest wall. Fluid there is a pleural effusion; inflammation is pleurisy, which causes sharp pain on breathing in.`,
    facts: [['2', 'Layers'], ['≈ 10 mL', 'Fluid per side'], ['Negative', 'Pressure inside'], ['Pleurisy', 'Painful inflammation']],
    view: 'lungs', cut: null },
  pulmArtery: { name: 'Pulmonary Arteries', group: 'Blood supply', c: '#4a7dff', tag: 'Carry oxygen-poor blood to the lungs',
    about: `The pulmonary trunk leaves the <b>right ventricle</b> of the heart and splits into right and left pulmonary arteries, which branch alongside the airways. They are the only arteries that carry oxygen-poor blood — shown blue. Turn on <b>Blood vessels</b> in Layers to see their branches inside the lungs.`,
    fn: `Bring the whole output of the right heart — about 5 litres a minute — to the alveoli to pick up oxygen.`,
    clin: `A blood clot, usually from a leg vein, can lodge here: a pulmonary embolism. High pressure in these arteries (pulmonary hypertension) strains the right side of the heart.`,
    facts: [['≈ 5 L/min', 'Blood flow'], ['Low', 'Pressure'], ['Blue', 'Oxygen-poor'], ['Follow', 'The airways']],
    view: 'vessels', cut: null },
  pulmVein: { name: 'Pulmonary Veins', group: 'Blood supply', c: '#ff4d5e', tag: 'Return oxygen-rich blood to the heart',
    about: `Usually four pulmonary veins — two from each lung — carry blood from the capillaries back to the <b>left atrium</b> at the back of the heart. They are the only veins that carry oxygen-rich blood — shown red.`,
    fn: `Deliver freshly oxygenated blood to the left side of the heart, which pumps it to the whole body.`,
    clin: `Extra electrical signals from the muscle around these veins often trigger atrial fibrillation; ablation treatment targets this area.`,
    facts: [['4', 'Veins'], ['Red', 'Oxygen-rich'], ['Left atrium', 'Where they go'], ['≈ 98%', 'Oxygen saturation']],
    view: 'vessels', cut: null },
  rightAtrium: { name: 'Right Atrium', group: 'Heart', c: '#7b6cf0', tag: 'Collects oxygen-poor blood from the body',
    about: `The upper right chamber of the heart. The <b>superior vena cava</b> (from above) and the <b>inferior vena cava</b> (from below) — the blue tubes — empty oxygen-poor blood from the whole body into it. Its lining is shown blue: choose Opened to see inside.`,
    fn: `Collects blood and squeezes it through the <b>tricuspid valve</b> into the right ventricle (watch it contract just before the ventricles). Its wall also holds the heart’s natural pacemaker, the SA node.`,
    clin: `When the lungs’ arteries are blocked or under high pressure, blood backs up here and the right atrium enlarges. Atrial fibrillation is a fast, irregular rhythm that starts in the atria.`,
    facts: [['2', 'Veins in (SVC & IVC)'], ['Tricuspid', 'Valve out'], ['SA node', 'Natural pacemaker'], ['Oxygen-poor', 'Blood']],
    view: 'chambers', cut: 'open' },
  rightVentricle: { name: 'Right Ventricle', group: 'Heart', c: '#7b6cf0', tag: 'Pumps blood to the lungs',
    about: `The lower right chamber, lying at the front of the heart and wrapped around the left ventricle. Blood enters from the right atrium through the <b>tricuspid valve</b> and leaves through the <b>pulmonary valve</b> into the pulmonary trunk.`,
    fn: `Pumps oxygen-poor blood into the pulmonary arteries and on to the lungs. The lungs need only low pressure, so its wall is thin.`,
    clin: `A large pulmonary embolism or long-term lung disease makes it pump against high pressure; it swells and can fail (cor pulmonale). Choose Pulmonary Embolism to see it strain.`,
    facts: [['≈ 25 mmHg', 'Peak pressure'], ['Pulmonary valve', 'Exit'], ['3–5 mm', 'Wall'], ['Front', 'Of the heart']],
    view: 'chambers', cut: 'open' },
  leftAtrium: { name: 'Left Atrium', group: 'Heart', c: '#ff4d5e', tag: 'Receives oxygen-rich blood from the lungs',
    about: `The upper left chamber, at the very back of the heart. All four <b>pulmonary veins</b> — two from each lung — open into it. Its lining is shown red because the blood here has just picked up oxygen.`,
    fn: `Collects oxygen-rich blood from the lungs and squeezes it through the <b>mitral valve</b> into the left ventricle.`,
    clin: `If the mitral valve is narrowed or the left ventricle is weak, pressure builds up here and backs into the lungs, filling them with fluid (pulmonary edema) and causing breathlessness.`,
    facts: [['4', 'Pulmonary veins in'], ['Mitral', 'Valve out'], ['Back', 'Of the heart'], ['Oxygen-rich', 'Blood']],
    view: 'chambersBack', cut: 'open' },
  leftVentricle: { name: 'Left Ventricle', group: 'Heart', c: '#ff4d5e', tag: 'Pumps oxygen-rich blood to the whole body',
    about: `The lower left chamber, forming the tip (apex) of the heart. Blood enters from the left atrium through the <b>mitral valve</b> and leaves through the <b>aortic valve</b> into the aorta.`,
    fn: `The strongest chamber: it must push blood around the entire body, so its wall is about three times thicker than the right ventricle’s.`,
    clin: `Heart attacks most often damage the left ventricle. When it pumps poorly, blood backs up through the left atrium into the lungs — one reason heart failure causes breathlessness.`,
    facts: [['≈ 120 mmHg', 'Peak pressure'], ['Aortic valve', 'Exit'], ['8–12 mm', 'Wall'], ['Apex', 'Tip of the heart']],
    view: 'chambers', cut: 'open' },
  heart: { name: 'Aorta & Venae Cavae', group: 'Heart', c: '#d64550', tag: 'The great vessels that carry blood to and from the body',
    about: `The <b>aorta</b> (red) leaves the left ventricle, rises beside the pulmonary trunk and arches over the left main bronchus before running down beside the spine. The <b>superior</b> and <b>inferior venae cavae</b> (blue) bring blood back from the body into the right atrium.`,
    fn: `Heart and lungs work as one team: every drop of blood goes body → right heart → lungs → left heart → body. Follow the blue and red dots to see the whole loop.`,
    clin: `A swelling (aneurysm) of the aortic arch can press on the left bronchus or the nerve to the voice box. A tumor at the top of the right lung can squeeze the superior vena cava, making the face and arms swell.`,
    facts: [['≈ 70', 'Beats a minute'], ['2 circuits', 'Lungs and body'], ['Aortic arch', 'Over the left bronchus'], ['2', 'Venae cavae']],
    view: 'heart', cut: null },
  diaphragm: { name: 'Diaphragm', group: 'Breathing muscles', c: '#ff8a9a', tag: 'The main muscle of breathing',
    about: `A dome-shaped sheet of muscle under the lungs, higher on the right where the liver sits beneath it. Watch it flatten and drop as you breathe in.`,
    fn: `When it contracts it flattens, making the chest taller. The pressure inside the lungs falls and air flows in. When it relaxes, the elastic lungs recoil and push the air out — quiet breathing out needs no effort.`,
    clin: `Hiccups are sudden spasms of the diaphragm. In COPD the over-inflated lungs push it flat, so it works poorly. Damage to its nerve (the phrenic nerve) paralyses one side.`,
    facts: [['≈ 75%', 'Of quiet breathing'], ['1–2 cm', 'Movement at rest'], ['Up to 10 cm', 'In a deep breath'], ['Phrenic', 'Its nerve']],
    view: 'base', cut: null },
  ribs: { name: 'Rib Cage & Intercostals', group: 'Breathing muscles', c: '#efe4d2', tag: 'Protects the lungs and helps them expand',
    about: `Twelve pairs of ribs joined to the spine at the back and, by flexible cartilage, to the breastbone at the front. The <b>intercostal muscles</b> run between them. The model shows the upper ten pairs.`,
    fn: `The external intercostals lift the ribs up and out like a bucket handle, widening the chest as you breathe in. In hard breathing, neck and belly muscles help too.`,
    clin: `Broken ribs make breathing painful and shallow, which can lead to pneumonia. People struggling to breathe use extra neck muscles and pull in between the ribs.`,
    facts: [['12 pairs', 'Of ribs'], ['Bucket handle', 'Movement'], ['Sternum', 'Breastbone'], ['Intercostals', 'Muscles between ribs']],
    view: 'ribs', cut: null },
};

/* Jobs of the lungs: share of normal function lost at full severity */
const JOBS = [['airflow', 'Moving air in & out'], ['exchange', 'Oxygen into the blood'], ['co2', 'Removing CO₂'], ['expand', 'Lung expansion'], ['clear', 'Clearing mucus & germs'], ['flow', 'Blood flow through lungs']];

/* spiro: forced vital capacity (share of normal) and FEV1/FVC ratio at full severity
   spo2 / rr: oxygen saturation and breaths per minute at full severity; depth: depth of each breath */
const DISEASES = {
  asthma: { name: 'Asthma', short: 'Asthma', c: '#64d2ff', part: 'bronchioles', where: 'Bronchioles', tag: 'Twitchy airways that tighten and swell',
    stages: ['Mild', 'Moderate', 'Severe attack'],
    overview: `In asthma the airways are inflamed and over-sensitive. Triggers such as pollen, dust mites, cold air, exercise or a cold make the smooth muscle around the bronchioles tighten, the lining swell and sticky mucus build up. Air gets trapped and has to be forced out through narrowed tubes. Between attacks, breathing can be completely normal.`,
    model: ['The bronchioles narrow and their lining reddens', 'Plugs of mucus (yellow) block some small airways', 'Breaths become faster and shallower; the alveoli receive less air'],
    symptoms: ['Wheezing', 'Shortness of breath', 'Tight chest', 'Coughing, often at night', 'Worse with triggers or exercise'],
    risks: ['Allergies or eczema', 'Family history', 'Smoke exposure', 'Air pollution', 'Viral infections', 'Obesity'],
    treatment: `A reliever inhaler (such as salbutamol) relaxes the airway muscle within minutes. A daily preventer inhaler (inhaled steroid) calms the inflammation so attacks happen less. Knowing your triggers and having a written action plan helps. A severe attack that a reliever doesn’t ease needs emergency care.`,
    facts: [['≈ 1 in 12', 'People affected'], ['Reversible', 'Narrowing'], ['Inhalers', 'Main treatment'], ['Peak flow', 'Home monitoring']],
    spiro: { fvc: 0.82, ratio: 0.5 }, spo2: 89, rr: 30, depth: 0.6,
    sound: '<b>Wheezes</b> — a high-pitched whistle as air squeezes out through narrowed tubes, loudest when breathing out.',
    loss: { airflow: 0.75, exchange: 0.3, co2: 0.35, clear: 0.4 },
    view: 'tree', cut: 'none' },
  copd: { name: 'COPD & Emphysema', short: 'COPD', c: '#bf8a5a', part: 'alveoli', where: 'Airways & alveoli', tag: 'Lasting damage that traps air in the lungs',
    stages: ['Mild', 'Moderate', 'Severe'],
    overview: `Chronic obstructive pulmonary disease (COPD) is long-term lung damage, most often from smoking. Two processes combine: <b>chronic bronchitis</b> (inflamed airways full of mucus) and <b>emphysema</b> (the walls between alveoli break down into large, floppy air spaces). The lungs lose their spring, so air gets trapped, the lungs over-inflate and the diaphragm is pushed flat. Unlike asthma, the damage does not go away.`,
    model: ['Soot specks darken the lungs', 'The lungs over-inflate, push the diaphragm flat and large blisters (bullae) form at the tops', 'In the close-up the alveoli merge into fewer, bigger sacs'],
    symptoms: ['Breathlessness, slowly getting worse', 'Long-lasting cough with phlegm', 'Wheezing', 'Frequent chest infections', 'Barrel-shaped chest (late)'],
    risks: ['Smoking (main cause)', 'Indoor smoke from cooking fires', 'Dust and fumes at work', 'Alpha-1 antitrypsin deficiency', 'Age over 40'],
    treatment: `Stopping smoking is the most important step at every stage. Inhalers open the airways, pulmonary rehabilitation (exercise and breathing training) improves daily life, and vaccines prevent infections. Some people need oxygen at home. The damage can’t be reversed, but its progress can be slowed.`,
    facts: [['3rd', 'Leading cause of death worldwide'], ['Smoking', 'Main cause'], ['Not reversible', 'Damage'], ['FEV1/FVC < 0.7', 'Diagnosis']],
    spiro: { fvc: 0.78, ratio: 0.42 }, spo2: 86, rr: 24, depth: 0.5,
    sound: '<b>Quiet breath sounds</b> through over-inflated lungs, often with <b>wheezes</b> and a long breath out.',
    loss: { airflow: 0.7, exchange: 0.55, co2: 0.5, expand: 0.3, clear: 0.6 },
    view: 'lungs', cut: 'none' },
  pneumonia: { name: 'Pneumonia', short: 'Pneumonia', c: '#ffb340', part: 'rightLung', where: 'Right lower lobe', tag: 'An infection that fills the air sacs with fluid',
    stages: ['Early', 'Spreading', 'Whole lobe'],
    overview: `Pneumonia is an infection of the lung tissue, most often by bacteria such as <i>Streptococcus pneumoniae</i> or by viruses. The immune system floods the alveoli with fluid and white blood cells to fight it, so that part of the lung becomes solid (consolidated) and can’t take in air. It often affects one lobe — here the right lower lobe.`,
    model: ['White blood cells (yellow dots) crowd into the right lower lobe', 'The lobe turns solid and dark red — “consolidation”', 'In the close-up the alveoli fill with fluid'],
    symptoms: ['Cough with colored phlegm', 'Fever and shivering', 'Fast, shallow breathing', 'Sharp chest pain when breathing in', 'Confusion in older people'],
    risks: ['Age under 2 or over 65', 'Smoking', 'Chronic lung or heart disease', 'Weak immune system', 'Trouble swallowing'],
    treatment: `Bacterial pneumonia is treated with antibiotics; most people recover in 1–3 weeks. Rest, fluids and fever medicine help. Severe cases need hospital care with oxygen. Vaccines against pneumococcus and flu prevent many cases.`,
    facts: [['Lobar', 'One lobe affected'], ['Bacteria', 'Most common cause'], ['Vaccines', 'Prevent many cases'], ['X-ray', 'Shows the white lobe']],
    spiro: { fvc: 0.75, ratio: 0.82 }, spo2: 88, rr: 28, depth: 0.6,
    sound: '<b>Crackles</b> and harsh “bronchial” breathing over the solid lobe, as air passes fluid-filled spaces.',
    loss: { exchange: 0.6, co2: 0.3, expand: 0.35, clear: 0.55 },
    view: 'rll', cut: 'none' },
  tb: { name: 'Tuberculosis', short: 'TB', c: '#e8d7a8', part: 'rightLung', where: 'Upper lobe', tag: 'A slow bacterial infection that hollows out lung',
    stages: ['Latent', 'Active', 'Cavitary'],
    overview: `Tuberculosis is caused by <i>Mycobacterium tuberculosis</i>, spread through coughed droplets. The immune system walls the bacteria off in small lumps called <b>granulomas</b>; many people carry this silent (latent) infection for life. If it becomes active, the centre of the lumps breaks down into cheese-like material that is coughed out, leaving <b>cavities</b>, usually near the top of the lung where oxygen is highest.`,
    model: ['A pale granuloma forms at the top of the right lung and the lymph node at the hilum swells', 'More tiny lumps (tubercles) spread through the upper lobes', 'The centre of the main lump hollows into a cavity — choose Opened to look inside'],
    symptoms: ['Cough for more than 3 weeks', 'Coughing up blood', 'Night sweats', 'Fever', 'Weight loss and tiredness'],
    risks: ['Close contact with active TB', 'HIV or weak immunity', 'Crowded living conditions', 'Diabetes', 'Malnutrition'],
    treatment: `Active TB is curable with at least 6 months of several antibiotics taken together; finishing the whole course stops resistance developing. Latent TB can be treated to prevent it becoming active. People with active lung TB are isolated until no longer infectious.`,
    facts: [['≈ 1 in 4', 'People have latent TB'], ['6 months', 'Treatment'], ['Granuloma', 'Walled-off infection'], ['Apex', 'Favorite site']],
    spiro: { fvc: 0.8, ratio: 0.74 }, spo2: 93, rr: 20, depth: 0.8,
    sound: '<b>Crackles</b> near the top of the lung; sometimes quiet, hollow-sounding breathing over a cavity.',
    loss: { exchange: 0.35, expand: 0.3, clear: 0.5 },
    view: 'apexR', cut: 'none' },
  cancer: { name: 'Lung Cancer', short: 'Lung cancer', c: '#ff375f', part: 'leftLung', where: 'Left upper lobe', tag: 'A tumor grows from the lining of an airway',
    stages: ['Small nodule', 'Growing tumor', 'Advanced'],
    overview: `Most lung cancers start in the cells lining the bronchi after years of damage, mostly from tobacco smoke. A small nodule slowly becomes a tumor that can block an airway, so the lung beyond it collapses and gets infected, and it can spread to lymph nodes in the middle of the chest and beyond. Early on it usually causes no symptoms.`,
    model: ['A nodule grows near the root of the left upper lobe', 'Lymph nodes at the hilum and below the carina swell', 'The blocked part of the lobe collapses and darkens'],
    symptoms: ['A cough that won’t go away', 'Coughing up blood', 'Breathlessness', 'Chest pain', 'Weight loss and tiredness', 'Hoarse voice'],
    risks: ['Smoking (about 85% of cases)', 'Second-hand smoke', 'Radon gas', 'Asbestos', 'Air pollution', 'Family history'],
    treatment: `Small, early tumors can often be removed by surgery. Others are treated with radiotherapy, chemotherapy, targeted drugs or immunotherapy. Screening with low-dose CT in long-term smokers finds cancers earlier, when they are more curable.`,
    facts: [['#1', 'Cancer killer worldwide'], ['≈ 85%', 'Linked to smoking'], ['CT screening', 'For heavy smokers'], ['Hilum', 'Common spread']],
    spiro: { fvc: 0.8, ratio: 0.68 }, spo2: 92, rr: 20, depth: 0.8,
    sound: 'Often <b>normal</b>; a <b>fixed wheeze</b> on one side if a bronchus is partly blocked.',
    loss: { airflow: 0.35, exchange: 0.35, expand: 0.3, clear: 0.3, flow: 0.2 },
    view: 'lul', cut: 'none' },
  fibrosis: { name: 'Pulmonary Fibrosis', short: 'Fibrosis', c: '#c9c2b8', part: 'alveoli', where: 'Alveolar walls', tag: 'Scar tissue stiffens the lungs',
    stages: ['Early', 'Moderate', 'Advanced'],
    overview: `In pulmonary fibrosis the thin walls of the alveoli become thickened and scarred. Often no cause is found (idiopathic pulmonary fibrosis); other cases follow dust such as asbestos or silica, some medicines or autoimmune disease. The stiff lungs shrink and are hard to expand, and oxygen struggles to cross the thick walls. It usually starts at the bottom and edges of the lungs.`,
    model: ['A net of white scar spreads from the bases and edges', 'The lungs shrink and breaths become small and fast', 'In the close-up the alveolar walls thicken'],
    symptoms: ['Breathlessness on exertion, getting worse', 'Dry cough', 'Tiredness', 'Clubbed (rounded) fingertips', 'Low oxygen with exercise'],
    risks: ['Age over 60', 'Smoking', 'Asbestos, silica or metal dust', 'Some medicines and radiotherapy', 'Autoimmune disease', 'Family history'],
    treatment: `Anti-fibrotic medicines can slow the scarring but not reverse it. Oxygen, pulmonary rehabilitation and vaccines help, and a lung transplant is an option for some people.`,
    facts: [['Restrictive', 'Lung disease'], ['Honeycomb', 'Pattern on CT'], ['Velcro', 'Crackles'], ['Slowed', 'Not reversed']],
    spiro: { fvc: 0.5, ratio: 0.9 }, spo2: 87, rr: 26, depth: 0.45,
    sound: 'Fine <b>“Velcro” crackles</b> at the bases as stiff alveoli pop open at the end of each breath in.',
    loss: { exchange: 0.7, co2: 0.2, expand: 0.75 },
    view: 'lungs', cut: 'none' },
  ptx: { name: 'Collapsed Lung (Pneumothorax)', short: 'Pneumothorax', c: '#9fd8ff', part: 'pleura', where: 'Right pleural space', tag: 'Air leaks around the lung and it collapses',
    stages: ['Small', 'Large', 'Tension'],
    overview: `A pneumothorax is air in the pleural space between the lung and the chest wall. It can happen on its own — often in tall, thin young men, when a small blister bursts — or after an injury or with lung disease. The suction that holds the lung open is lost, so the lung shrinks toward its root. In a <b>tension</b> pneumothorax air keeps entering and can’t escape, pushing the heart to the other side — a medical emergency.`,
    model: ['The right lung pulls away from the chest wall — the glassy pleura stays where it was', 'The collapsed lung barely moves when breathing', 'Tension: the heart is pushed to the left'],
    symptoms: ['Sudden sharp chest pain on one side', 'Sudden breathlessness', 'Fast heart rate', 'Blue lips (severe)'],
    risks: ['Tall, thin build', 'Smoking', 'Lung disease such as COPD', 'Chest injury', 'Previous pneumothorax'],
    treatment: `A small one may heal by itself with rest and oxygen. Larger ones are drained with a needle or a chest tube that lets the air out so the lung can re-expand. A tension pneumothorax needs immediate needle decompression.`,
    facts: [['Pleural space', 'Where air collects'], ['Chest tube', 'Main treatment'], ['Tension', 'Emergency'], ['X-ray', 'Shows the lung edge']],
    spiro: { fvc: 0.6, ratio: 0.82 }, spo2: 88, rr: 30, depth: 0.6,
    sound: '<b>Absent breath sounds</b> on the collapsed side; the chest sounds hollow when tapped.',
    loss: { expand: 0.85, exchange: 0.5, airflow: 0.3, co2: 0.25 },
    view: 'lungs', cut: 'none' },
  pe: { name: 'Pulmonary Embolism', short: 'Embolism', c: '#b07cff', part: 'pulmArtery', where: 'Right pulmonary artery', tag: 'A blood clot blocks an artery in the lung',
    stages: ['Small', 'Moderate', 'Massive'],
    overview: `A pulmonary embolism happens when a blood clot — usually from a deep vein in the leg (DVT) — breaks off, travels through the heart and lodges in a pulmonary artery. Air still reaches that part of the lung, but no blood flows past it to pick up oxygen. The piece of lung it supplies can be damaged, and a large clot strains the right side of the heart.`,
    model: ['A dark clot lodges in the right pulmonary artery (blood vessels shown)', 'The wedge of lung it feeds turns dark and blue blood slows on the right side of the heart', 'The right ventricle swells as it strains; in the close-up, blood in the capillaries stops flowing'],
    symptoms: ['Sudden breathlessness', 'Sharp chest pain on breathing in', 'Fast heart rate', 'Coughing up blood', 'Fainting (large clot)', 'A swollen, painful leg'],
    risks: ['Recent surgery or long immobility', 'Long flights', 'Cancer', 'Pregnancy or the pill', 'Previous clots', 'Smoking'],
    treatment: `Blood thinners (anticoagulants) stop the clot growing while the body breaks it down. A large, life-threatening clot may be dissolved with clot-busting drugs or removed. Moving about and compression stockings after surgery help prevent clots.`,
    facts: [['Leg veins', 'Usual source'], ['Normal', 'Breathing test'], ['Low oxygen', 'Key sign'], ['CT scan', 'Shows the clot']],
    spiro: { fvc: 0.97, ratio: 0.8 }, spo2: 85, rr: 30, depth: 0.85,
    sound: 'Often <b>normal</b> — the problem is blood flow, not air; sometimes a rub from inflamed pleura.',
    loss: { flow: 0.8, exchange: 0.6, co2: 0.2 },
    view: 'vessels', cut: 'none' },
};

const GROUPS = [
  ['Upper airway', ['nose', 'pharynx', 'epiglottis', 'larynx']],
  ['Lower airway', ['trachea', 'bronchi', 'bronchioles']],
  ['Lungs & pleura', ['rightLung', 'leftLung', 'pleura']],
  ['Gas exchange', ['alveoli', 'capillaries']],
  ['Heart', ['rightAtrium', 'rightVentricle', 'leftAtrium', 'leftVentricle', 'heart']],
  ['Blood supply', ['pulmArtery', 'pulmVein']],
  ['Breathing muscles', ['diaphragm', 'ribs']],
];

const VIEWS = {
  hero: { p: [2.3, 1.85, 5.5], t: [0.38, 1.3, 0] },
  nose: { p: [1.3, 2.75, 1.7], t: [0, 2.5, 0.32] },
  throat: { p: [1.5, 2.35, 1.6], t: [0, 2.12, 0.02] },
  larynx: { p: [0.95, 2.2, 1.15], t: [0, 2.0, 0.06] },
  trachea: { p: [1.4, 1.8, 2.5], t: [0, 1.58, 0.02] },
  carina: { p: [0.9, 1.5, 2.4], t: [0, 1.2, 0] },
  tree: { p: [1.1, 1.5, 3.9], t: [0.02, 1.15, 0] },
  lungs: { p: [1.0, 1.6, 4.9], t: [0.02, 1.15, 0] },
  rightLung: { p: [-2.6, 1.7, 3.1], t: [-0.52, 1.15, 0] },
  leftLung: { p: [2.6, 1.7, 3.1], t: [0.52, 1.15, 0] },
  base: { p: [2.1, 0.65, 3.6], t: [0, 0.72, 0] },
  alveoli: { p: [2.3, 1.3, 1.55], t: [1.72, 1.05, 0.15] },
  heart: { p: [1.3, 1.1, 2.8], t: [0.1, 0.92, 0.15] },
  chambers: { p: [0.55, 1.05, 1.75], t: [0.04, 0.88, 0.08] },
  chambersBack: { p: [0.9, 1.25, -1.6], t: [0.06, 0.95, -0.02] },
  apexR: { p: [-1.5, 2.2, 2.3], t: [-0.44, 1.58, 0] },
  rll: { p: [-2.6, 1.2, -1.9], t: [-0.55, 0.95, -0.12] },
  lul: { p: [2.2, 1.7, 2.3], t: [0.5, 1.36, 0.06] },
  vessels: { p: [0.6, 1.45, 3.3], t: [0.02, 1.12, 0.05] },
  ribs: { p: [2.6, 1.9, 4.6], t: [0, 1.15, 0] },
};

const LAYERS = [
  ['body', 'Body outline & rib cage', '#9fb4d8', true], ['lungs', 'Lung tissue & pleura', '#ff9fb0', true],
  ['heart', 'Heart & great vessels', '#d64550', true], ['vessels', 'Blood vessels', '#4a7dff', false],
  ['air', 'Air flow', '#64d2ff', true], ['zoom', 'Alveoli close-up', '#ffb3c1', true],
];

Object.assign(ICONS.d, {
  asthma: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7c3 0 4 2.5 8 2.5S17 7 20 7M4 17c3 0 4-2.5 8-2.5s5 2.5 8 2.5"/><path d="M9 12h6" opacity=".6"/></svg>',
  copd: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="8" cy="9" r="4"/><circle cx="15.5" cy="14" r="5"/><circle cx="7" cy="17" r="2"/></svg>',
  pneumonia: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4.5C5.8 5.6 3.8 10 3.8 14.5c0 2.6 1.3 4 3.2 4 2.3 0 3.5-1.6 3.5-4.2V6.8c0-1.6-.6-2.6-1.5-2.3Z"/><path d="M4.5 14.5c1.8.4 3.8.2 6-.5" /><path d="M5 16.8c1.6.2 3.4 0 5.4-.6" opacity=".7"/><path d="M15 4.5c3.2 1.1 5.2 5.5 5.2 10 0 2.6-1.3 4-3.2 4-2.3 0-3.5-1.6-3.5-4.2V6.8c0-1.6.6-2.6 1.5-2.3Z" opacity=".5"/></svg>',
  tb: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="3" fill="currentColor" opacity=".6"/><circle cx="5" cy="5" r="1.2" fill="currentColor"/><circle cx="19.5" cy="6.5" r="1" fill="currentColor"/></svg>',
  cancer: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4.5c2 0 2.3 1.8 3.8 2.3 1.6.5 3.4-.2 3.9 1.5.5 1.6-1.2 2.5-1 4.2.2 1.7 1.8 2.6.9 4.1-.9 1.4-2.6.6-4 1.6-1.4 1-1.6 2.8-3.4 2.8s-2-1.8-3.4-2.8c-1.4-1-3.1-.2-4-1.6-.9-1.5.7-2.4.9-4.1.2-1.7-1.5-2.6-1-4.2.5-1.7 2.3-1 3.9-1.5C9.7 6.3 10 4.5 12 4.5Z"/></svg>',
  fibrosis: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6l4 3 4-3 4 3 4-3M4 12l4 3 4-3 4 3 4-3M4 18l4-3M12 18l-4-3M12 18l4-3M20 18l-4-3M8 9v6M16 9v6"/></svg>',
  ptx: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4.5C5.8 5.6 3.8 10 3.8 14.5c0 2.6 1.3 4 3.2 4 2.3 0 3.5-1.6 3.5-4.2V6.8c0-1.6-.6-2.6-1.5-2.3Z" stroke-dasharray="2.4 2.4"/><path d="M9.8 8.5c-1.8.9-2.8 3.4-2.8 6 0 1.4.6 2.2 1.6 2.2 1.1 0 1.7-.9 1.7-2.3Z"/><path d="M15 4.5c3.2 1.1 5.2 5.5 5.2 10 0 2.6-1.3 4-3.2 4-2.3 0-3.5-1.6-3.5-4.2V6.8c0-1.6.6-2.6 1.5-2.3Z"/></svg>',
  pe: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h5M16 12h5M12 3v4M12 17v4"/><path d="M8 12c0-2.2 1.8-4 4-4s4 1.8 4 4-1.8 4-4 4-4-1.8-4-4Z" fill="currentColor" opacity=".55"/></svg>',
});


/* =====================================================================
   Building blocks
   ===================================================================== */
const resp = model;
const TIME = { value: 0 };
const OPEN = { value: 0 }; // 0 = whole, 1 = every structure opened along its own midline
function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const rnd = mulberry32(20261221);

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
  return { P, T, N, B, n, crv };
}
/* rFn(t, angle) → radius. Attributes: aT (curve parameter or tAttr), aSide (front/back of the tube
   for the Opened slice) and aR (local radius, used to narrow airways in asthma) */
function tubeGeo(F, i0, i1, rFn, radial = 24, tAttr = null) {
  const pos = [], at = [], side = [], rr = [], idx = [], R = radial + 1, fw = new THREE.Vector3();
  for (let i = i0; i <= i1; i++) {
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
  for (let i = 0; i < i1 - i0; i++) for (let j = 0; j < radial; j++) { const a = i * R + j, b = a + 1, c = a + R, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aT', new THREE.Float32BufferAttribute(at, 1));
  g.setAttribute('aSide', new THREE.Float32BufferAttribute(side, 1));
  g.setAttribute('aR', new THREE.Float32BufferAttribute(rr, 1));
  g.setIndex(idx); g.computeVertexNormals();
  const nr = g.attributes.normal, v = new THREE.Vector3(), w = new THREE.Vector3();
  for (let i = 0; i <= i1 - i0; i++) {
    v.fromBufferAttribute(nr, i * R); w.fromBufferAttribute(nr, i * R + radial); v.add(w).normalize();
    nr.setXYZ(i * R, v.x, v.y, v.z); nr.setXYZ(i * R + radial, v.x, v.y, v.z);
  }
  return g;
}
const capR = (t, len) => Math.sqrt(Math.max(0, 1 - (1 - Math.min(t / len, 1)) ** 2));
const tube = (crv, rFn, segs = 60, radial = 16, tAttr = null) => tubeGeo(tubeFrames(crv, segs), 0, segs, typeof rFn === 'number' ? () => rFn : rFn, radial, tAttr);
function fillAttr(geo, name, val) { if (!geo.attributes[name]) geo.setAttribute(name, new THREE.Float32BufferAttribute(new Float32Array(geo.attributes.position.count).fill(val), 1)); return geo; }
const withT = (geo, t = 0.5) => fillAttr(geo, 'aT', t);
/* aSide for meshes that are not tubes: -1 at the back, +1 at the front of the mesh, measured in model space */
function setSideFromBox(mesh) {
  mesh.updateMatrixWorld(true);
  const m = new THREE.Matrix4().copy(mesh.matrixWorld).premultiply(new THREE.Matrix4().copy(resp.matrixWorld).invert());
  const g = mesh.geometry, P = g.attributes.position, v = new THREE.Vector3(), zs = new Float32Array(P.count);
  let lo = 1e9, hi = -1e9;
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m); zs[i] = v.z; lo = Math.min(lo, v.z); hi = Math.max(hi, v.z); }
  const c = (lo + hi) / 2, h = Math.max(1e-4, (hi - lo) / 2);
  for (let i = 0; i < P.count; i++) zs[i] = (zs[i] - c) / h;
  g.setAttribute('aSide', new THREE.BufferAttribute(zs, 1));
}
function smoothGeo(geo) { geo.deleteAttribute('uv'); geo.deleteAttribute('normal'); const g = mergeVertices(geo, 1e-5); g.computeVertexNormals(); return g; }

/* Tissue material: wet tissue, lining color on the inside (back faces), a flat cut face for
   solid structures, inflammation along aT, airway narrowing (asthma) and the Opened slice */
const GLSL_INFL = `
uniform float uSwell, uInfA, uInfB, uInfAmt;
float inflW(float t) { return smoothstep(uInfA - 0.04, uInfA + 0.01, t) * (1.0 - smoothstep(uInfB - 0.01, uInfB + 0.04, t)); }`;
function tissueMat(color, { inner = null, cut = null, clip = CLIP_ALL, extra = {}, infl = '#e0182c' } = {}) {
  const base = new THREE.Color(color);
  const m = mat({ color: base, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.32, sheen: 0.22, sheenRoughness: 0.5,
    sheenColor: base.clone().lerp(new THREE.Color('#ffffff'), 0.2), side: THREE.DoubleSide, ...extra }, clip);
  const U = {
    uNarrow: { value: 0 }, uNarA: { value: 0.3 },
    uSwell: { value: 0 }, uInfA: { value: 0 }, uInfB: { value: 1 }, uInfAmt: { value: 0 }, uSolid: { value: cut ? 1 : 0 },
    uInner: { value: new THREE.Color(inner || color) }, uInfC: { value: new THREE.Color(infl) }, uCutC: { value: new THREE.Color(cut || color) },
  };
  m.userData.U = U;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U, { uTime: TIME, uOpen: OPEN });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aT;\nattribute float aSide;\nattribute float aR;\nvarying float vT;\nvarying float vSide;\nuniform float uNarrow, uNarA;' + GLSL_INFL)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvT = aT;\nvSide = aSide;\ntransformed += objectNormal * uSwell * uInfAmt * inflW(aT);\ntransformed -= objectNormal * aR * uNarrow * smoothstep(uNarA, uNarA + 0.15, aT);');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vT;\nvarying float vSide;\nuniform float uSolid, uTime, uOpen;\nuniform vec3 uInner, uInfC, uCutC;' + GLSL_INFL)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
  if (vSide > 1.03 - 1.03 * uOpen) discard;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
  float iw = inflW(vT) * uInfAmt;
  if (!gl_FrontFacing) diffuseColor.rgb = uInner * (uSolid > 0.5 ? 1.0 : 0.9 + 0.1 * sin(vT * 400.0));
  diffuseColor.rgb = mix(diffuseColor.rgb, uInfC, iw * 0.7);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  totalEmissiveRadiance += uInfC * iw * (0.12 + 0.06 * sin(uTime * 3.0));`)
      .replace('#include <opaque_fragment>', `if (uSolid > 0.5 && !gl_FrontFacing) outgoingLight = mix(uCutC, uInfC, iw * 0.6) * (0.8 + 0.08 * sin(vT * 90.0 + vViewPosition.y * 40.0));
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'tissue';
  return m;
}
const setU = (mats, o) => mats.forEach(m => { const U = m.userData.U; for (const k in o) { if (U[k].value.isColor) U[k].value.set(o[k]); else U[k].value = o[k]; } });

/* Frosted glass shell: faint in the middle, brighter at the silhouette */
function shellMat(color, a0, a1, tint = '0.5, 0.65, 1.0') {
  const m = mat({ color, roughness: 0.35, transparent: true, depthWrite: false, side: THREE.FrontSide, envMapIntensity: 0.7 });
  const U = { uK: { value: 1 } }; m.userData.S = U;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uK;').replace('#include <opaque_fragment>', `
  float fr = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.4);
  diffuseColor.a = mix(${a0.toFixed(3)}, ${a1.toFixed(3)}, fr) * uK;
  outgoingLight += vec3(${tint}) * fr * 0.22;
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `shell-${a0}-${a1}-${tint}`;
  return m;
}


/* =====================================================================
   Breathing state (updated every frame)
   ===================================================================== */
const BR = { phase: 0, B: 0, inhale: true, dome: 1, drop: 0, rate: 14 };


/* =====================================================================
   Body outline, diaphragm, rib cage
   ===================================================================== */
const BODY_PROFILE = [[0, -0.5], [0.62, -0.47], [0.95, -0.3], [1.02, 0.1], [1.08, 0.7], [1.16, 1.25], [1.23, 1.6], [1.02, 1.84], [0.5, 1.97], [0.28, 2.03], [0.26, 2.2], [0.22, 2.32], [0, 2.36]];
const bodyGeo = new THREE.LatheGeometry(BODY_PROFILE.map(([r, y]) => new THREE.Vector2(r, y)), 72);
{
  const p = bodyGeo.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = smooth(1.75, 2.0, y); p.setZ(i, p.getZ(i) * lerp(0.62, 1.0, k) - 0.05 * k); }
  bodyGeo.computeVertexNormals();
}
const bodyMat = shellMat('#9fb4d8', 0.015, 0.2);
const bodyShell = new THREE.Mesh(bodyGeo, bodyMat); bodyShell.renderOrder = 20; resp.add(bodyShell); addLayer('body', bodyShell);
const head = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 44), bodyMat); head.position.set(0, 2.6, 0.03); head.scale.set(0.46, 0.58, 0.54); head.renderOrder = 20; resp.add(head); addLayer('body', head);

/* Diaphragm: two domes, the right one higher (the liver lies under it); flattens as you breathe in */
const DIA_A = 1.0, DIA_B = 0.66;
function diaY(x, z, dome = BR.dome, drop = BR.drop) {
  const dR = Math.exp(-((x + 0.5) ** 2) / 0.12), dL = Math.exp(-((x - 0.5) ** 2) / 0.12), zz = Math.exp(-(z * z) / 0.3);
  return 0.4 - drop + dome * (0.38 * dR + 0.31 * dL) * zz - 0.14 * smooth(0, -0.62, z);
}
const diaGeo = new THREE.RingGeometry(0.001, 1, 72, 26);
const DIA_XZ = Float32Array.from({ length: diaGeo.attributes.position.count * 2 }, (_, j) => j % 2 ? -diaGeo.attributes.position.getY(j >> 1) * DIA_B : diaGeo.attributes.position.getX(j >> 1) * DIA_A);
function updateDiaphragm() {
  const p = diaGeo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = DIA_XZ[i * 2], z = DIA_XZ[i * 2 + 1]; p.setXYZ(i, x, diaY(x, z), z); }
  p.needsUpdate = true; diaGeo.computeVertexNormals(); diaGeo.computeBoundingSphere();
}
updateDiaphragm();
const diaMat = mat({ color: '#d9606e', transparent: true, opacity: 0.5, roughness: 0.5, clearcoat: 0.3, sheen: 0.4, sheenColor: new THREE.Color('#ffc0c8'), depthWrite: false, side: THREE.DoubleSide });
const diaphragm = new THREE.Mesh(diaGeo, diaMat); diaphragm.renderOrder = 4; resp.add(diaphragm); addPart('diaphragm', diaphragm, 'body');

/* Rib cage: ten pairs of ribs, costal cartilages, sternum and spine; widens a little with each breath */
const cage = new THREE.Group(); resp.add(cage);
const boneMat = mat({ color: '#efe4d2', roughness: 0.55, transparent: true, opacity: 0.26, depthWrite: false });
const cartMat = mat({ color: '#cfe2ea', roughness: 0.4, transparent: true, opacity: 0.2, depthWrite: false });
for (let i = 0; i < 10; i++) {
  const yb = 1.84 - i * 0.122, Rx = lerp(0.55, 1.02, smooth(0, 3.5, i)), Rz = lerp(0.5, 0.64, smooth(0, 3, i)), drop = lerp(0.12, 0.42, i / 9), th1 = 2.45;
  for (const s of [-1, 1]) {
    const pt = th => V3(s * Rx * Math.sin(th), yb - drop * Math.pow(th / th1, 1.5), -Rz * Math.cos(th) + 0.02);
    const bone = curve([0.14, 0.45, 0.9, 1.35, 1.8, 2.15, th1].map(pt));
    const end = pt(th1), stY = Math.max(0.98, 1.7 - i * 0.1);
    const cart = curve([end, V3(s * lerp(Math.abs(end.x), 0.08, 0.55), lerp(end.y, stY, 0.6), 0.6), V3(s * 0.07, stY, 0.63)]);
    const r = lerp(0.016, 0.022, smooth(0, 3, i));
    const mb = new THREE.Mesh(tube(bone, r, 40, 8), boneMat), mc = new THREE.Mesh(tube(cart, r * 0.85, 16, 8), cartMat);
    mb.renderOrder = mc.renderOrder = 9; cage.add(mb, mc); addPart('ribs', mb, 'body'); addPart('ribs', mc, 'body');
  }
}
{
  const st = new THREE.Mesh(withT(new THREE.CapsuleGeometry(1, 1, 6, 16)), boneMat); st.scale.set(0.06, 0.4, 0.022); st.position.set(0, 1.36, 0.635); st.renderOrder = 9; cage.add(st); addPart('ribs', st, 'body');
  for (let i = 0; i < 16; i++) {
    const v = new THREE.Mesh(withT(new THREE.CylinderGeometry(0.06, 0.06, 0.085, 16)), boneMat); v.position.set(0, 2.02 - i * 0.105, -0.68); v.renderOrder = 9; cage.add(v); addPart('ribs', v, 'body');
  }
}


/* =====================================================================
   Upper airway: nasal cavity, pharynx, epiglottis, larynx
   ===================================================================== */
const nasalMat = tissueMat('#e07a84', { inner: '#c85a66' });
const nasalCurve = curve([[0, 2.43, 0.6], [0, 2.47, 0.44], [0, 2.5, 0.26], [0, 2.5, 0.1]]);
const nasal = new THREE.Mesh(tube(nasalCurve, (t, a) => {
  const rx = lerp(0.035, 0.075, smooth(0, 0.3, t)), ry = lerp(0.05, 0.13, smooth(0, 0.35, t));
  return 1 / Math.sqrt((Math.cos(a) / rx) ** 2 + (Math.sin(a) / ry) ** 2);
}, 50, 32), nasalMat);
resp.add(nasal); addPart('nose', nasal);
const conchaMat = tissueMat('#d9707c', { cut: '#c25a66' });
for (const s of [-1, 1]) for (const [y, r, z0] of [[2.4, 0.022, 0.44], [2.48, 0.018, 0.4], [2.56, 0.014, 0.34]]) {
  const c = new THREE.Mesh(withT(new THREE.CapsuleGeometry(1, 1, 6, 12)), conchaMat);
  c.rotation.x = Math.PI / 2; c.scale.set(r, (z0 - 0.12) * 0.5 / 1, r * 1.4);
  c.position.set(s * 0.05, y, (z0 + 0.12) / 2); resp.add(c); addPart('nose', c);
}
const septum = new THREE.Mesh(withT(new THREE.BoxGeometry(0.006, 0.22, 0.38)), conchaMat); septum.position.set(0, 2.5, 0.32); resp.add(septum); addPart('nose', septum);

const pharynxMat = tissueMat('#d6707a', { inner: '#b84c5a' });
const pharynxCurve = curve([[0, 2.5, 0.12], [0, 2.49, -0.03], [0, 2.38, -0.08], [0, 2.22, -0.07], [0, 2.1, -0.02]]);
const pharynx = new THREE.Mesh(tube(pharynxCurve, t => lerp(0.075, 0.07, t), 50, 24), pharynxMat); resp.add(pharynx); addPart('pharynx', pharynx);

const cartilage = tissueMat('#e6ecef', { cut: '#cfd9de', extra: { roughness: 0.38, clearcoat: 0.5 } });
const larynxMat = tissueMat('#de8a92', { inner: '#c8606c' });
const larynxCurve = curve([[0, 2.12, 0.02], [0, 2.05, 0.05], [0, 1.95, 0.06], [0, 1.88, 0.06]]);
const larynxTube = new THREE.Mesh(tube(larynxCurve, t => lerp(0.068, 0.058, t), 30, 24), larynxMat); resp.add(larynxTube); addPart('larynx', larynxTube);
/* Thyroid cartilage: two plates meeting in front (the Adam's apple) */
function sheetGeo(fn, nu, nv) {
  const pos = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = fn(i / nu, j / nv); pos.push(p.x, p.y, p.z); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return withT(g);
}
const thyroid = new THREE.Mesh(sheetGeo((u, v) => {
  const th = lerp(-1.9, 1.9, u), y = lerp(1.94, 2.08, v), notch = 0.012 * Math.exp(-th * th * 30) * smooth(0.6, 1, v);
  const r = 0.08 + 0.022 * Math.exp(-th * th * 6);
  return V3(Math.sin(th) * r, y - notch, 0.055 + Math.cos(th) * r * 0.9);
}, 40, 10), cartilage);
resp.add(thyroid); addPart('larynx', thyroid);
const cricoid = new THREE.Mesh(tube(curve(Array.from({ length: 17 }, (_, i) => { const a = i / 16 * TAU; return V3(Math.sin(a) * 0.066, 1.9 + 0.025 * Math.max(0, -Math.cos(a)), 0.06 + Math.cos(a) * 0.066); })), 0.012, 64, 10), cartilage);
resp.add(cricoid); addPart('larynx', cricoid);
/* Vocal folds: open wide when breathing in */
const foldMat = tissueMat('#f3e2e2', { cut: '#e6c9c9' });
const folds = [-1, 1].map(s => {
  const g = new THREE.Group(); g.position.set(0, 2.0, 0.115);
  const m = new THREE.Mesh(tube(curve([[0, 0, 0], [s * 0.012, 0, -0.05], [s * 0.02, 0, -0.1]]), t => 0.012 * (1 - 0.3 * t), 20, 10), foldMat);
  g.add(m); resp.add(g); addPart('larynx', m); return g;
});
const epiglottis = new THREE.Mesh(sheetGeo((u, v) => {
  const w = 0.05 * Math.sin(Math.PI * lerp(0.08, 1, v)) * (u * 2 - 1), y = lerp(2.06, 2.22, v);
  return V3(w, y, lerp(0.1, 0.05, v) - 0.018 * (1 - (u * 2 - 1) ** 2));
}, 16, 14), tissueMat('#f2d39c', { cut: '#e6c082' }));
resp.add(epiglottis); addPart('epiglottis', epiglottis);


/* =====================================================================
   Trachea and main bronchi
   ===================================================================== */
const CARINA = V3(0, 1.3, -0.02);
const airMat = tissueMat('#e3b2b4', { inner: '#c9707c', infl: '#ff3a3a' });
const tracheaCurve = curve([[0, 1.88, 0.06], [0, 1.68, 0.04], [0, 1.48, 0.01], [0, 1.36, -0.01], CARINA]);
const trachea = new THREE.Mesh(tube(tracheaCurve, 0.055, 60, 28, 0), airMat); resp.add(trachea); addPart('trachea', trachea);
const ringMat = tissueMat('#eef3f5', { cut: '#d6e0e4' });
for (let i = 0; i < 15; i++) {
  const t = 0.04 + i * 0.062, c = tracheaCurve.getPointAt(t);
  const pts = Array.from({ length: 13 }, (_, k) => { const a = lerp(-2.5, 2.5, k / 12); return V3(c.x + Math.sin(a) * 0.059, c.y, c.z + Math.cos(a) * 0.059); });
  const r = new THREE.Mesh(tube(curve(pts), 0.009, 30, 8, 0), ringMat); resp.add(r); addPart('trachea', r);
}
const LUNG_HILUM = { R: V3(-0.21, 1.16, -0.03), L: V3(0.27, 1.13, -0.04) };
const MAIN = {
  R: curve([CARINA, [-0.1, 1.235, -0.025], LUNG_HILUM.R]),
  L: curve([CARINA, [0.13, 1.25, -0.03], LUNG_HILUM.L]),
};


/* =====================================================================
   Lungs: spongy, translucent, breathing; lobes and fissures; disease patterns
   ===================================================================== */
const LUNG = {
  R: { s: -1, cx: -0.52, cz: -0.03, a: 0.42, m: 0.3, f: 0.44, b: 0.5, ya: 1.86, dent: 0.25, H: LUNG_HILUM.R, C: V3(-0.52, 1.15, -0.03) },
  L: { s: 1, cx: 0.54, cz: -0.03, a: 0.4, m: 0.27, f: 0.42, b: 0.5, ya: 1.84, dent: 0.55, H: LUNG_HILUM.L, C: V3(0.54, 1.15, -0.03) },
};
const K0 = { dome: 1, drop: 0, exp: 0, sc: 1, col: 0 };
/* A point on the lung surface for unit direction (dx, dy, dz). k: diaphragm dome/drop, rib expansion,
   overall scale about the lung center, collapse toward the hilum */
function lungPoint(L, dx, dy, dz, k, out) {
  const hx0 = dx * L.s, hl = Math.hypot(hx0, dz) || 1e-6, cphi = hx0 / hl, sphi = dz / hl;
  let F, h;
  if (dy >= 0) { F = 0.1 + 0.9 * dy; h = Math.sqrt(Math.max(0, 1 - Math.pow(dy, 2.4))) * lerp(1, 0.55, dy); }
  else { const q = -dy; F = 0.1 * (1 - q * q); h = Math.pow(Math.max(0, 1 - q * q), 0.3); }
  const wx = cphi > 0 ? L.a * (1 + 0.05 * k.exp) : L.m * (1 - L.dent * Math.exp(-(((F - 0.28) / 0.22) ** 2)) * smooth(-0.3, 0.6, sphi));
  const wz = sphi > 0 ? L.f * (1 + 0.04 * k.exp) : L.b;
  const X = L.cx + L.s * wx * cphi * h - L.s * 0.08 * F * F, Z = L.cz + wz * sphi * h - 0.05 * F * F;
  const yb = diaY(X, Z, k.dome, k.drop) + 0.02;
  out.set(X, yb + (L.ya - yb) * F, Z);
  if (k.sc !== 1) out.sub(L.C).multiplyScalar(k.sc).add(L.C);
  if (k.col > 0) out.sub(L.H).multiplyScalar(1 - k.col).add(L.H);
  return out;
}
/* Lobes: the oblique fissure runs from high at the back to low at the front; the right lung also has a horizontal fissure */
const fissO = p => p.y - (1.05 - 1.0 * p.z);
function lobeOf(L, p) { const g = fissO(p); return g < 0 ? 2 : (L.s < 0 && p.y < 1.22 ? 1 : 0); }
/* Rest-shape inside test (for growing the bronchial tree) */
function insideLung(L, p, margin = 0.12) {
  const yb = diaY(p.x, p.z, 1, 0) + 0.02, F = (p.y - yb) / (L.ya - yb);
  if (F < 0.05 || F > 0.96) return false;
  const q = Math.max(0, (F - 0.1) / 0.9), h = Math.sqrt(Math.max(0, 1 - Math.pow(q, 2.4))) * lerp(1, 0.55, q);
  const X = p.x + L.s * 0.08 * F * F, Z = p.z + 0.05 * F * F;
  const hx = (X - L.cx) * L.s, hz = Z - L.cz, wx = hx > 0 ? L.a : L.m * (1 - 0.6 * L.dent), wz = hz > 0 ? L.f : L.b;
  return (hx / (wx * h)) ** 2 + (hz / (wz * h)) ** 2 < (1 - margin) ** 2;
}

function lungMat(consLobe) {
  const m = mat({ color: '#ee8796', roughness: 0.62, sheen: 0.5, sheenRoughness: 0.6, sheenColor: new THREE.Color('#ffd6dc'), clearcoat: 0.18, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const U = { uCons: { value: 0 }, uConsLobe: { value: consLobe }, uFib: { value: 0 }, uIsch: { value: 0 }, uTB: { value: 0 }, uCa: { value: 0 }, uSmoke: { value: 0 }, uPale: { value: 0 }, uAlpha: { value: 1 } };
  m.userData.L = U;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U, { uOpen: OPEN, uTime: TIME });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 aP0;\nattribute float aLobe;\nattribute float aFis;\nattribute float aSide;\nvarying vec3 vP0;\nvarying float vLobe;\nvarying float vFis;\nvarying float vSide;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvP0 = aP0; vLobe = aLobe; vFis = aFis; vSide = aSide;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
varying vec3 vP0; varying float vLobe; varying float vFis; varying float vSide;
uniform float uOpen, uTime, uCons, uConsLobe, uFib, uIsch, uTB, uCa, uSmoke, uPale, uAlpha;
float h3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float vn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1, 1, 1)), f.x), f.y), f.z); }`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
  if (vSide > 1.03 - 1.03 * uOpen) discard;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
  float nz = vn(vP0 * 16.0) * 0.6 + vn(vP0 * 41.0) * 0.4;
  diffuseColor.rgb *= 0.86 + 0.22 * nz;
  diffuseColor.rgb *= vLobe > 1.5 ? 0.93 : (vLobe > 0.5 ? 1.05 : 1.0);
  float fis = 1.0 - smoothstep(0.006, 0.02, vFis);
  float lAdd = 0.5 * fis;
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.14, 0.2), fis * 0.75);
  float cons = uCons * (1.0 - step(0.1, abs(vLobe - uConsLobe))) * (0.75 + 0.25 * nz);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.13, 0.12), cons); lAdd += 1.1 * cons;
  float tb = uTB * smoothstep(1.4, 1.68, vP0.y) * smoothstep(0.38, 0.62, nz);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.87, 0.7), tb); lAdd += 0.6 * tb;
  float rr = abs(sin(vP0.x * 47.0) * sin(vP0.y * 43.0 + 1.0) * sin(vP0.z * 51.0 + 2.0));
  float fib = uFib * (1.0 - smoothstep(0.95, 1.55, vP0.y)) * (1.0 - smoothstep(0.08, 0.26, rr));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.98, 0.94, 0.89), fib); lAdd += 0.55 * fib + 0.18 * uFib;
  float isc = uIsch * (1.0 - smoothstep(0.16, 0.34, distance(vP0, vec3(-0.88, 0.92, 0.04))));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.36, 0.1, 0.25), isc); lAdd += 0.65 * isc;
  float ca = uCa * (1.0 - step(0.5, vLobe)) * (1.0 - smoothstep(0.22, 0.55, distance(vP0, vec3(0.52, 1.38, 0.08))));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.5, 0.3, 0.36), ca); lAdd += 0.45 * ca;
  float sp = uSmoke * step(0.86, h3(floor(vP0 * 38.0)));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.84, 0.76, 0.76), uPale * 0.5);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.15, 0.11, 0.12), sp * 0.85); lAdd += 0.5 * sp;
  if (!gl_FrontFacing) diffuseColor.rgb *= 0.8 + 0.12 * nz;`)
      .replace('#include <opaque_fragment>', `
  float fr = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.0);
  float la = gl_FrontFacing ? mix(0.34, 0.86, fr) + lAdd : mix(0.08, 0.93, uOpen) + 0.5 * lAdd;
  diffuseColor.a = clamp(la, 0.0, 0.96) * uAlpha;
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'lung';
  return m;
}
const _lv = new THREE.Vector3();
function buildLung(L, key, consLobe) {
  const g = smoothGeo(new THREE.SphereGeometry(1, 96, 72));
  const P = g.attributes.position, n = P.count, D = new Float32Array(n * 3);
  const p0 = new Float32Array(n * 3), lobe = new Float32Array(n), fis = new Float32Array(n), side = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    _lv.fromBufferAttribute(P, i).normalize(); D[i * 3] = _lv.x; D[i * 3 + 1] = _lv.y; D[i * 3 + 2] = _lv.z;
    lungPoint(L, _lv.x, _lv.y, _lv.z, K0, _lv); P.setXYZ(i, _lv.x, _lv.y, _lv.z); p0.set([_lv.x, _lv.y, _lv.z], i * 3);
    const g1 = fissO(_lv); lobe[i] = lobeOf(L, _lv);
    let f = Math.abs(g1) / Math.SQRT2; if (L.s < 0 && g1 > 0) f = Math.min(f, Math.abs(_lv.y - 1.22)); fis[i] = f;
    side[i] = clamp((_lv.z - L.cz) / (_lv.z > L.cz ? L.f : L.b), -1, 1);
  }
  g.setAttribute('aP0', new THREE.BufferAttribute(p0, 3)); g.setAttribute('aLobe', new THREE.BufferAttribute(lobe, 1));
  g.setAttribute('aFis', new THREE.BufferAttribute(fis, 1)); g.setAttribute('aSide', new THREE.BufferAttribute(side, 1));
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, lungMat(consLobe)); m.renderOrder = 6; resp.add(m); addPart(key, m, 'lungs');
  return { L, mesh: m, g, D };
}
const lungs = { R: buildLung(LUNG.R, 'rightLung', 2), L: buildLung(LUNG.L, 'leftLung', 9) };
function updateLung(o, k) {
  const P = o.g.attributes.position, D = o.D;
  for (let i = 0; i < P.count; i++) { lungPoint(o.L, D[i * 3], D[i * 3 + 1], D[i * 3 + 2], k, _lv); P.setXYZ(i, _lv.x, _lv.y, _lv.z); }
  P.needsUpdate = true; o.g.computeVertexNormals(); o.g.computeBoundingSphere();
}
/* Pleura: a thin glassy lining that stays against the chest wall */
const pleuraMat = shellMat('#ffc6d0', 0.0, 0.2, '1.0, 0.75, 0.8');
const pleura = ['R', 'L'].map(side => {
  const src = lungs[side], g = new THREE.BufferGeometry();
  g.setAttribute('position', src.g.attributes.position.clone()); g.setIndex(src.g.index); g.computeVertexNormals();
  const m = new THREE.Mesh(g, pleuraMat); m.renderOrder = 7; resp.add(m); addPart('pleura', m, 'lungs');
  return { L: src.L, g, D: src.D, mesh: m };
});


/* =====================================================================
   Bronchial tree (grown inside each lobe), pulmonary arteries and veins
   ===================================================================== */
const MAXG = 7;
const LOBE_C = { R: [V3(-0.56, 1.55, -0.04), V3(-0.6, 0.98, 0.24), V3(-0.6, 0.95, -0.2)], L: [V3(0.58, 1.45, 0.02), null, V3(0.6, 0.95, -0.2)] };
const TREE = { R: { segs: [], nodes: [], terms: [] }, L: { segs: [], nodes: [], terms: [] } };
const _ax = new THREE.Vector3(), _d = new THREE.Vector3();
function grow(side, parent, dir, len, r, gen, lobe) {
  const L = LUNG[side], T = TREE[side], target = LOBE_C[side][lobe];
  let end = null, d = dir.clone();
  if (gen <= 3) d.lerp(_d.subVectors(target, parent.p).normalize(), gen <= 2 ? 0.25 : 0.45).normalize();
  for (let tries = 0; tries < 8; tries++) {
    const e = parent.p.clone().addScaledVector(d, len);
    if (gen <= 2 || (insideLung(L, e, 0.08) && lobeOf(L, e) === lobe)) { end = e; break; }
    len *= 0.85; d.lerp(_d.subVectors(target, parent.p).normalize(), 0.4).normalize();
  }
  if (!end) { parent.term = true; return; }
  const node = { p: end, parent, gen, r: r * 0.86, side };
  T.nodes.push(node); T.segs.push({ a: parent.p, b: end, r0: r, r1: r * 0.86, gen, pa: parent, nb: node });
  if (gen >= MAXG) { node.term = true; T.terms.push(node); return; }
  _ax.crossVectors(d, Math.abs(d.y) < 0.9 ? V3(0, 1, 0) : V3(1, 0, 0)).normalize().applyAxisAngle(d, rnd() * TAU);
  for (const sgn of [1, -1]) {
    const cd = d.clone().applyAxisAngle(_ax, sgn * (0.38 + rnd() * 0.22));
    cd.addScaledVector(_d.subVectors(target, end).normalize(), 0.18).normalize();
    grow(side, node, cd, len * 0.8, r * 0.74, gen + 1, lobe);
  }
  if (!T.terms.includes(node) && node.term) T.terms.push(node);
}
{
  const rootR = { p: LUNG_HILUM.R.clone(), gen: 0, side: 'R' }, rootL = { p: LUNG_HILUM.L.clone(), gen: 0, side: 'L' };
  const rulStart = { p: MAIN.R.getPointAt(0.45), gen: 0, side: 'R' };
  // right: upper lobe bronchus comes off the main bronchus; the bronchus intermedius continues down to the middle and lower lobes
  const inter = { p: V3(-0.27, 1.0, -0.02), parent: rootR, gen: 1, r: 0.026, side: 'R' };
  TREE.R.nodes.push(inter); TREE.R.segs.push({ a: rootR.p, b: inter.p, r0: 0.03, r1: 0.026, gen: 1, pa: rootR, nb: inter });
  grow('R', rulStart, V3(-0.7, 0.65, -0.05).normalize(), 0.2, 0.024, 1, 0);
  grow('R', inter, V3(-0.4, -0.3, 0.85).normalize(), 0.13, 0.018, 2, 1);
  grow('R', inter, V3(-0.35, -0.85, -0.35).normalize(), 0.14, 0.022, 2, 2);
  grow('L', rootL, V3(0.45, 0.8, 0.25).normalize(), 0.15, 0.023, 1, 0);
  grow('L', rootL, V3(0.55, -0.25, 0.8).normalize(), 0.13, 0.018, 1, 0);
  grow('L', rootL, V3(0.35, -0.85, -0.35).normalize(), 0.16, 0.024, 1, 2);
  TREE.R.rul = rulStart;
}
const bronchiMat = tissueMat('#e7c3c0', { inner: '#c26a76', infl: '#ff3a3a' });
const bronchioleMat = tissueMat('#f0bfb0', { inner: '#c46672', infl: '#ff3a3a' });
const arteryMat = tissueMat('#4f76e8', { cut: '#3b5cc0', extra: { roughness: 0.35 } });
const veinMat = tissueMat('#e0485a', { cut: '#b8364a', extra: { roughness: 0.35 } });
const treeGroups = {}, ROOTV = {};
/* Each branch is a gentle curve that leaves its parent along the parent's direction, so neighbouring
   pieces line up; a rounded joint at every branch point closes the seam. */
function segGeo(a, b, r0, r1, gen, radial, dirIn) {
  const L = a.distanceTo(b), n = gen <= 2 ? 8 : 5;
  const c = dirIn ? new THREE.QuadraticBezierCurve3(a.clone(), a.clone().addScaledVector(dirIn, L * 0.4), b.clone()) : new THREE.LineCurve3(a.clone(), b.clone());
  return tubeGeo(tubeFrames(c, n), 0, n, t => lerp(r0, r1, t), radial, gen / MAXG);
}
function jointGeo(p, r, gen, radial) {
  const g = new THREE.SphereGeometry(r, Math.max(8, radial), Math.max(6, radial * 0.6 | 0)); g.deleteAttribute('uv');
  const N = g.attributes.normal, cnt = N.count, side = new Float32Array(cnt);
  for (let i = 0; i < cnt; i++) side[i] = N.getZ(i);
  g.setAttribute('aT', new THREE.Float32BufferAttribute(new Float32Array(cnt).fill(gen / MAXG), 1));
  g.setAttribute('aSide', new THREE.Float32BufferAttribute(side, 1));
  g.setAttribute('aR', new THREE.Float32BufferAttribute(new Float32Array(cnt).fill(r), 1));
  g.translate(p.x, p.y, p.z); return g;
}
for (const side of ['R', 'L']) {
  const grp = new THREE.Group(); resp.add(grp); treeGroups[side] = grp;
  const big = [], small = [], art = [], vein = [];
  big.push(tube(MAIN[side], side === 'R' ? 0.038 : 0.034, 30, 20, 0));
  const segs = TREE[side].segs;
  // direction each node is reached by (the main bronchus for the hilum root)
  const inDir = new Map(), inR = new Map(), off = new Map();
  for (const s of segs) {
    const d = new THREE.Vector3().subVectors(s.b, s.a).normalize();
    inDir.set(s.nb, d); inR.set(s.nb, s.r1);
  }
  const mainEnd = MAIN[side].getTangentAt(1).normalize();
  const dirInto = s => inDir.get(s.pa) || (s.pa.p.distanceTo(LUNG_HILUM[side]) < 1e-4 ? mainEnd : null);
  // artery and vein run alongside each airway; one offset per branch point keeps them continuous
  const offFor = (node, d, r) => {
    if (off.has(node)) return off.get(node);
    const fw = V3(0, 0.35, 1).addScaledVector(d, -d.z - 0.35 * d.y).normalize();
    const o = { a: fw.clone().multiplyScalar(r * 1.5 + 0.008), v: fw.clone().multiplyScalar(-(r * 1.6 + 0.01)) };
    off.set(node, o); return o;
  };
  // resolve offsets parent-first (segs are stored depth-first, parents before children)
  for (const s of segs) {
    const d = new THREE.Vector3().subVectors(s.b, s.a).normalize();
    offFor(s.pa, dirInto(s) || d, s.r0); offFor(s.nb, d, s.r1);
  }
  { const root = segs.find(s => s.pa.p.distanceTo(LUNG_HILUM[side]) < 1e-4).pa, o = off.get(root);
    ROOTV[side] = { a: root.p.clone().add(o.a), v: root.p.clone().add(o.v), veins: [] };
    for (const s of segs) if (s.gen <= 4) ROOTV[side].veins.push(s.nb.p.clone().add(off.get(s.nb).v));
    ROOTV[side].veins.push(ROOTV[side].v); }
  const joints = new Map(); // node -> {p, r, gen, vessel}
  for (const s of segs) {
    const radial = s.gen <= 2 ? 16 : s.gen <= 4 ? 10 : 7, din = dirInto(s);
    (s.gen <= 2 ? big : small).push(segGeo(s.a, s.b, s.r0, s.r1, s.gen, radial, din));
    const j = joints.get(s.pa);
    if (!j || j.r < s.r0) joints.set(s.pa, { r: s.r0, gen: s.gen, radial, vessel: s.gen <= 5 });
    if (s.gen <= 5) {
      const oa = off.get(s.pa), ob = off.get(s.nb);
      art.push(segGeo(s.a.clone().add(oa.a), s.b.clone().add(ob.a), s.r0 * 0.8, s.r1 * 0.8, s.gen, 8, din));
      vein.push(segGeo(s.a.clone().add(oa.v), s.b.clone().add(ob.v), s.r0 * 0.75, s.r1 * 0.75, s.gen, 8, din));
    }
  }
  for (const [node, j] of joints) {
    const r = Math.max(j.r, inR.get(node) || 0);
    (j.gen <= 2 ? big : small).push(jointGeo(node.p, r, j.gen, j.radial));
    if (j.vessel) {
      const o = off.get(node);
      art.push(jointGeo(node.p.clone().add(o.a), r * 0.8, j.gen, 8));
      vein.push(jointGeo(node.p.clone().add(o.v), r * 0.75, j.gen, 8));
    }
  }
  const mk = (geos, m, part, layer) => { const mesh = new THREE.Mesh(mergeGeometries(geos.map(g => g.index ? g.toNonIndexed() : g)), m); grp.add(mesh); addPart(part, mesh, layer); return mesh; };
  mk(big, bronchiMat, 'bronchi'); mk(small, bronchioleMat, 'bronchioles');
  mk(art, arteryMat, 'pulmArtery', 'vessels'); mk(vein, veinMat, 'pulmVein', 'vessels');
}
/* Central vessels: pulmonary trunk and arteries, pulmonary veins to the left atrium */
/* Everything around the heart sits in one group so a tension pneumothorax can push it sideways */
const heartG = new THREE.Group(); resp.add(heartG);
const PA = {
  // the trunk leaves the RIGHT VENTRICLE to the left of the ascending aorta and splits under the arch
  trunk: curve([[0.06, 0.86, 0.24], [0.11, 0.96, 0.25], [0.14, 1.1, 0.23], [0.1, 1.2, 0.07]]),
  // the right branch passes behind the ascending aorta, in front of and below the right bronchus
  R: curve([[0.1, 1.2, 0.07], [-0.06, 1.18, 0.07], ROOTV.R.a]),
  // the left branch arches over the left bronchus
  L: curve([[0.1, 1.2, 0.07], [0.2, 1.275, 0.02], [0.275, 1.2, 0.02], ROOTV.L.a]),
};
// each branch narrows at the lung root to meet the first artery inside the lung
for (const [k, r] of [['trunk', 0.05], ['R', 0.034], ['L', 0.032]]) { const m = new THREE.Mesh(tube(PA[k], k === 'trunk' ? r : t => lerp(r, 0.024, smooth(0.55, 1, t)), 30, 16), arteryMat); heartG.add(m); addPart('pulmArtery', m, 'heart'); }
/* Four pulmonary veins, two from each lung, all ending in the LEFT ATRIUM at the back of the heart */
const PV = [[[-0.21, 1.1, -0.08], [0.0, 0.99, -0.05]], [[-0.22, 1.0, -0.1], [0.0, 0.94, -0.06]], [[0.27, 1.07, -0.09], [0.14, 0.99, -0.05]], [[0.27, 0.98, -0.1], [0.14, 0.965, -0.085]]]
  .map(([a, b]) => {
    // start where a vein inside the lung ends, so the two join without a gap
    const pts = ROOTV[a[0] < 0 ? 'R' : 'L'].veins, A = V3(...a);
    a = pts.reduce((m, q) => q.distanceTo(A) < m.distanceTo(A) ? q : m).toArray();
    return curve([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.02, (a[2] + b[2]) / 2 - 0.02], b]);
  });
for (const c of PV) { const m = new THREE.Mesh(tube(c, t => lerp(0.017, 0.022, smooth(0, 0.4, t)), 20, 12), veinMat); heartG.add(m); addPart('pulmVein', m, 'heart'); }
/* Pulmonary embolism: a clot in the right pulmonary artery */

const clotMat = tissueMat('#3a0a40', { cut: '#2a0630', extra: { roughness: 0.8, emissive: new THREE.Color('#5a1a7a'), emissiveIntensity: 0.6 } });
const clot = new THREE.Mesh(withT(smoothGeo(lumpy(new THREE.IcosahedronGeometry(1, 3), 0.25, 5))), clotMat);
clot.position.copy(PA.R.getPointAt(0.92)); clot.scale.set(0.06, 0.045, 0.045); clot.visible = false; heartG.add(clot);


/* =====================================================================
   Heart and aorta (context)
   ===================================================================== */
/* Four hollow chambers. Outside they share the same muscle; inside, the right side holds oxygen-poor
   blood (blue lining) and the left side oxygen-rich blood (red lining). Opened slices each chamber. */
const rightMat = tissueMat('#a9384f', { inner: '#34418f', extra: { roughness: 0.6 } });
const leftMat = tissueMat('#bd2c38', { inner: '#b4202e', extra: { roughness: 0.6 } });
function chamber(key, m, c, apex, len, w, d, taper, seed) {
  const g = lumpy(new THREE.SphereGeometry(1, 48, 36), 0.03, seed), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const k = 1 - taper * Math.pow(Math.max(0, -p.getY(i)), 1.3); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); }
  const mesh = new THREE.Mesh(smoothGeo(g), m);
  const ax = apex.clone().normalize();
  mesh.position.copy(c); mesh.quaternion.setFromUnitVectors(V3(0, -1, 0), ax); mesh.scale.set(w, len, d);
  mesh.userData = { base: mesh.scale.clone(), c: c.clone(), ax, len };
  heartG.add(mesh); addPart(key, mesh, 'heart'); return mesh;
}
// a point on a chamber's long axis: f = 1 at its base (top), -1 at its tip
const axisPt = (ch, f) => ch.userData.c.clone().addScaledVector(ch.userData.ax, -f * ch.userData.len);
const RA = chamber('rightAtrium', rightMat, V3(-0.135, 0.91, 0.105), V3(0, -1, 0.15), 0.112, 0.106, 0.106, 0.1, 11);
const RV = chamber('rightVentricle', rightMat, V3(0.04, 0.785, 0.23), V3(0.55, -0.6, 0.58), 0.188, 0.15, 0.1, 0.6, 12);
const LA = chamber('leftAtrium', leftMat, V3(0.078, 0.985, -0.07), V3(0, -1, 0), 0.088, 0.15, 0.094, 0.1, 13);
const LV = chamber('leftVentricle', leftMat, V3(0.2, 0.81, 0.068), V3(0.62, -0.6, 0.5), 0.212, 0.138, 0.138, 0.55, 14);
const ATRIA = [RA, LA], VENTRICLES = [RV, LV];
/* Valves: rings where blood leaves each chamber */
const valveMat = tissueMat('#f3e6d2', { cut: '#e2d2b8' });
function valve(key, p, dir, r) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.007, 8, 32), valveMat);
  m.position.copy(p); m.quaternion.setFromUnitVectors(V3(0, 0, 1), dir.clone().normalize()); heartG.add(m); addPart(key, m, 'heart'); return m;
}
valve('rightVentricle', axisPt(RV, 0.85), RV.userData.ax, 0.034);                        // tricuspid: right atrium → right ventricle
valve('leftVentricle', axisPt(LV, 0.85), LV.userData.ax, 0.034);                         // mitral: left atrium → left ventricle
valve('rightVentricle', PA.trunk.getPointAt(0.12), PA.trunk.getTangentAt(0.12), 0.043);  // pulmonary valve
/* Aorta: leaves the LEFT VENTRICLE, rises to the right of the pulmonary trunk, arches over the left bronchus */
const aortaMat = tissueMat('#c8303c', { inner: '#8a2030' });
const AORTA = curve([[0.12, 0.86, 0.07], [0.05, 0.97, 0.105], [-0.03, 1.1, 0.18], [-0.03, 1.32, 0.18], [0.05, 1.45, 0.14], [0.15, 1.47, 0.02], [0.18, 1.4, -0.12], [0.15, 1.25, -0.22], [0.12, 0.9, -0.28], [0.1, 0.45, -0.3]]);
const aorta = new THREE.Mesh(tube(AORTA, 0.038, 70, 18), aortaMat);
heartG.add(aorta); addPart('heart', aorta, 'heart');
valve('leftVentricle', AORTA.getPointAt(0.035), AORTA.getTangentAt(0.035), 0.032);      // aortic valve
/* Venae cavae: oxygen-poor blood from the body into the RIGHT ATRIUM */
const cavaMat = tissueMat('#4a63c8', { inner: '#33449a' });
const SVC = curve([[-0.13, 1.42, 0.15], [-0.125, 1.15, 0.15], [-0.11, 0.95, 0.12]]);
const IVC = curve([[-0.1, 0.4, 0.03], [-0.1, 0.65, 0.06], [-0.1, 0.85, 0.09]]);
for (const [c, r] of [[SVC, 0.03], [IVC, 0.034]]) { const m = new THREE.Mesh(tube(c, r, 24, 14), cavaMat); heartG.add(m); addPart('heart', m, 'heart'); }
/* Blood flow: blue from the body → right atrium → right ventricle → pulmonary arteries;
   red from the pulmonary veins → left atrium → left ventricle → aorta */
function flowPath(...parts) {
  const pts = []; for (const q of parts) for (const v of (q.getSpacedPoints ? q.getSpacedPoints(Math.max(4, Math.round(q.getLength() / 0.03))) : [q])) pts.push(v);
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1]));
  return { pts, cum };
}
const intoRV = [RA.userData.c, axisPt(RV, 0.85), RV.userData.c, axisPt(RV, -0.2)];
const intoLV = [LA.userData.c, axisPt(LV, 0.85), LV.userData.c, axisPt(LV, -0.3)];
const FLOW = [
  ...[IVC, SVC].flatMap(v => [PA.R, PA.L].map(br => ({ blue: true, P: flowPath(v, ...intoRV, PA.trunk, br) }))),
  ...PV.map(v => ({ blue: false, P: flowPath(v, ...intoLV, AORTA) })),
];
const blood = pointCloud(110, 0.035, 'heart', heartG);
const BLOOD_SEED = Array.from({ length: blood.n }, (_, i) => ({ f: FLOW[i % FLOW.length], u: rnd() }));


/* =====================================================================
   Disease structures inside the lungs
   ===================================================================== */
const lesionMat = tissueMat('#e9dcb8', { inner: '#3a2a22', extra: { roughness: 0.7 } });
const tbCavity = new THREE.Mesh(withT(smoothGeo(lumpy(new THREE.IcosahedronGeometry(1, 4), 0.18, 8))), lesionMat);
tbCavity.position.set(-0.44, 1.64, -0.02); tbCavity.visible = false; resp.add(tbCavity);
const tubercleMat = tissueMat('#efe2bd', { cut: '#d9c99a' });
const tubercles = [];
for (let i = 0; tubercles.length < 26 && i < 400; i++) {
  const side = i % 4 === 3 ? 'L' : 'R', L = LUNG[side];
  const p = V3(L.cx + (rnd() - 0.5) * 0.7, 1.35 + rnd() * 0.45, -0.3 + rnd() * 0.6);
  if (!insideLung(L, p, 0.08) || lobeOf(L, p) !== 0) continue;
  const m = new THREE.Mesh(withT(new THREE.IcosahedronGeometry(1, 2)), tubercleMat); m.position.copy(p); m.userData.r = 0.012 + rnd() * 0.012; m.userData.on = rnd();
  m.visible = false; resp.add(m); tubercles.push(m);
}
const nodeMat = tissueMat('#9aa58a', { cut: '#7f8a70' });
const lymph = [[-0.16, 1.22, 0.04, 'tb'], [0.2, 1.14, 0.05, 'ca'], [0.03, 1.2, -0.07, 'ca'], [0.1, 1.34, 0.05, 'ca'], [0.26, 1.26, 0.02, 'ca']].map(([x, y, z, k]) => {
  const m = new THREE.Mesh(withT(smoothGeo(lumpy(new THREE.SphereGeometry(1, 20, 14), 0.1, x * 9))), nodeMat); m.position.set(x, y, z); m.userData.k = k; m.visible = false; resp.add(m); return m;
});
const tumorMat = tissueMat('#8f7a72', { cut: '#d8cfc4', extra: { roughness: 0.85, clearcoat: 0.1 } });
const tumor = new THREE.Mesh(withT(smoothGeo(lumpy(new THREE.IcosahedronGeometry(1, 5), 0.24, 4))), tumorMat);
tumor.position.set(0.52, 1.38, 0.08); tumor.visible = false; resp.add(tumor);
/* COPD: bullae — large blisters at the tops of the lungs */
const bullaMat = shellMat('#fff4f6', 0.08, 0.6, '1.0, 0.9, 0.9');
const bullae = [[-0.42, 1.74, 0.05, 0.08], [-0.58, 1.62, 0.14, 0.06], [-0.3, 1.66, -0.12, 0.05], [0.48, 1.72, 0.05, 0.075], [0.62, 1.6, 0.12, 0.055], [0.36, 1.62, -0.12, 0.05]].map(([x, y, z, r]) => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), bullaMat); m.position.set(x, y, z); m.userData.r = r; m.visible = false; m.renderOrder = 8; resp.add(m); return m;
});
/* Asthma: plugs of mucus in some small airways */
const mucusMat = tissueMat('#f2d26a', { cut: '#d9b84a', extra: { roughness: 0.3, clearcoat: 0.8 } });
const plugs = [];
for (const side of ['R', 'L']) {
  const cands = TREE[side].nodes.filter(n => n.gen >= 3 && n.gen <= 5);
  for (let i = 0; i < 9; i++) {
    const n = cands[Math.floor(rnd() * cands.length)];
    const m = new THREE.Mesh(withT(new THREE.SphereGeometry(1, 12, 10)), mucusMat); m.position.copy(n.p); m.userData.r = n.r * 1.25; m.visible = false; treeGroups[side].add(m); plugs.push(m);
  }
}


/* =====================================================================
   Alveoli close-up: a magnified bubble beside the chest
   ===================================================================== */
const IC = V3(1.72, 1.05, 0.15), IR = 0.42;
const zoom = new THREE.Group(); resp.add(zoom);
const bubble = new THREE.Mesh(new THREE.SphereGeometry(IR, 48, 32), shellMat('#bfe6ff', 0.02, 0.32)); bubble.position.copy(IC); bubble.renderOrder = 21; zoom.add(bubble);
const LINK_P = V3(0.94, 1.08, 0.12);
const link = new THREE.Mesh(tube(curve([LINK_P, LINK_P.clone().lerp(IC, 0.5).add(V3(0, 0.06, 0)), IC.clone().add(V3(-IR, 0, 0))]), 0.004, 20, 6), mat({ color: '#bfe6ff', transparent: true, opacity: 0.5, depthWrite: false }));
zoom.add(link);
const linkRing = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.004, 8, 32), mat({ color: '#bfe6ff', transparent: true, opacity: 0.7 })); linkRing.position.copy(LINK_P); linkRing.rotation.y = Math.PI / 2; zoom.add(linkRing);
for (const o of [zoom, bubble, link, linkRing]) addLayer('zoom', o);
const alvMat = tissueMat('#f5b3bf', { inner: '#eb94a4', extra: { roughness: 0.5, sheen: 0.5 } });
const termCurve = curve([IC.clone().add(V3(-0.4, 0.04, -0.02)), IC.clone().add(V3(-0.24, 0.02, 0)), IC.clone().add(V3(-0.12, 0, 0.01))]);
const termBr = new THREE.Mesh(tube(termCurve, t => lerp(0.034, 0.028, t), 20, 18, 0.9), bronchioleMat); zoom.add(termBr); addPart('alveoli', termBr, 'zoom');
const SACS = [V3(0.06, 0.12, 0.02), V3(0.08, -0.12, -0.01)].map(o => IC.clone().add(o));
const ducts = SACS.map(c => { const m = new THREE.Mesh(tube(curve([IC.clone().add(V3(-0.12, 0, 0.01)), IC.clone().lerp(c, 0.55), c]), 0.026, 16, 14, 0.95), alvMat); zoom.add(m); addPart('alveoli', m, 'zoom'); return m; });
const alveoli = [];
SACS.forEach((c, si) => {
  const away = c.clone().sub(IC.clone().add(V3(-0.12, 0, 0))).normalize();
  for (let i = 0; i < 11; i++) {
    const y = 1 - (i + 0.5) / 11 * 2, rr = Math.sqrt(1 - y * y), th = i * 2.39996;
    const d = V3(Math.cos(th) * rr, y, Math.sin(th) * rr);
    if (d.dot(away) < -0.45) continue;
    const m = new THREE.Mesh(withT(new THREE.SphereGeometry(1, 28, 20), 0.97), alvMat);
    const home = c.clone().addScaledVector(d, 0.105); m.position.copy(home); m.userData = { home, c, r: 0.062 }; m.scale.setScalar(0.062);
    zoom.add(m); addPart('alveoli', m, 'zoom'); alveoli.push(m);
  }
});
/* Fluid that fills the alveoli in pneumonia */
const fluidMat = mat({ color: '#f0d27a', transparent: true, opacity: 0.85, roughness: 0.25, clearcoat: 0.9 });
const fluids = alveoli.map(a => { const f = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), fluidMat); f.position.copy(a.userData.home); f.visible = false; zoom.add(f); return f; });
/* Capillary net: rings around each alveolus, fed by a blue arteriole and drained by a red venule */
const capMat = tissueMat('#c8445e', { cut: '#a33048' });
const capRings = [];
alveoli.forEach((a, i) => {
  const { home, r } = a.userData, n1 = V3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize(), n2 = V3(0, 1, 0).cross(n1).normalize(), n3 = n1.clone().cross(n2);
  const pts = Array.from({ length: 13 }, (_, k) => { const t = k / 12 * TAU; return home.clone().addScaledVector(n2, Math.cos(t) * r * 1.04).addScaledVector(n3, Math.sin(t) * r * 1.04); });
  const m = new THREE.Mesh(tube(curve(pts), 0.0055, 40, 6, 0.5), capMat); zoom.add(m); addPart('capillaries', m, 'zoom'); capRings.push({ pts, mesh: m });
});
const arteriole = new THREE.Mesh(tube(curve([IC.clone().add(V3(-0.3, -0.3, 0.05)), IC.clone().add(V3(-0.05, -0.24, 0.08)), SACS[1].clone().add(V3(0, -0.06, 0.08))]), 0.016, 24, 10), arteryMat);
const venule = new THREE.Mesh(tube(curve([SACS[0].clone().add(V3(0.02, 0.07, 0.08)), IC.clone().add(V3(0.12, 0.25, 0.06)), IC.clone().add(V3(0.3, 0.3, 0.02))]), 0.016, 24, 10), veinMat);
zoom.add(arteriole, venule); addPart('capillaries', arteriole, 'zoom'); addPart('capillaries', venule, 'zoom');


/* =====================================================================
   Particles: air in and out, gas exchange, infection
   ===================================================================== */
function pointCloud(n, size, layer, parent = resp) {
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const m = new THREE.PointsMaterial({ size, map: DOT, vertexColors: true, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const p = new THREE.Points(g, m); p.frustumCulled = false; p.renderOrder = 30; parent.add(p); if (layer) addLayer(layer, p);
  return { p, pos, col, n, g };
}
/* Air paths: nostril → nasal cavity → pharynx → larynx → trachea → main bronchus → … → a terminal bronchiole */
const UPPER = [...nasalCurve.getSpacedPoints(8), ...pharynxCurve.getSpacedPoints(8).slice(1), ...larynxCurve.getSpacedPoints(5).slice(1), ...tracheaCurve.getSpacedPoints(10).slice(1)];
const AIR_PATHS = [];
for (const side of ['R', 'L']) {
  for (const t of TREE[side].terms) {
    const chain = []; let n = t;
    while (n) { chain.unshift(n.p); n = n.parent; }
    const pre = side === 'R' && chain[0] === TREE.R.rul.p ? MAIN.R.getSpacedPoints(6).slice(1, 3) : MAIN[side].getSpacedPoints(6).slice(1);
    const pts = [...UPPER, ...pre, ...chain], cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1]));
    AIR_PATHS.push({ pts, cum, side, split: UPPER.length });
  }
}
const air = pointCloud(90, 0.05, 'air');
const AIR_SEED = Array.from({ length: air.n }, (_, i) => ({ path: AIR_PATHS[Math.floor(rnd() * AIR_PATHS.length)], u: rnd(), j: rnd() }));
function pathAt(P, s, out) {
  const L = P.cum[P.cum.length - 1] * s; let i = 1;
  while (i < P.cum.length - 1 && P.cum[i] < L) i++;
  const f = clamp((L - P.cum[i - 1]) / Math.max(1e-6, P.cum[i] - P.cum[i - 1]), 0, 1);
  out.lerpVectors(P.pts[i - 1], P.pts[i], f); return i;
}
const gas = pointCloud(46, 0.04, 'zoom', zoom);
const GAS_SEED = Array.from({ length: gas.n }, (_, i) => ({ a: alveoli[i % alveoli.length], ring: capRings[i % capRings.length], k: rnd(), o2: i % 2 === 0, j: V3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(0.05) }));
const fx = pointCloud(60, 0.05, null);
const FX_PTS = [];
for (let i = 0; FX_PTS.length < fx.n && i < 2000; i++) {
  const p = V3(-0.95 + rnd() * 0.8, 0.6 + rnd() * 0.7, -0.5 + rnd() * 0.9);
  if (insideLung(LUNG.R, p, 0.06) && lobeOf(LUNG.R, p) === 2) FX_PTS.push(p);
}
while (FX_PTS.length < fx.n) FX_PTS.push(V3(-0.6, 0.9, -0.2));


/* =====================================================================
   Labels
   ===================================================================== */
const LABEL_DEFS = [
  { k: 'nose', p: [0.02, 2.62, 0.48], mid: true },
  { minor: true, k: 'pharynx', p: [0, 2.34, -0.15], left: true },
  { minor: true, k: 'epiglottis', p: [0.04, 2.21, 0.06], left: true },
  { k: 'larynx', p: [0.1, 1.98, 0.14] },
  { k: 'trachea', p: [0.06, 1.62, 0.07] },
  { k: 'bronchi', p: [-0.14, 1.2, 0.02], left: true },
  { mid: true, k: 'bronchioles', p: [0.62, 0.98, 0.22] },
  { k: 'rightLung', p: [-0.64, 1.38, 0.28], layer: 'lungs', left: true },
  { k: 'leftLung', p: [0.66, 1.3, 0.26], layer: 'lungs' },
  { minor: true, k: 'pleura', p: [-0.96, 0.75, 0.2], layer: 'lungs', left: true },
  { k: 'alveoli', p: [1.72, 1.5, 0.16], layer: 'zoom' },
  { minor: true, k: 'capillaries', p: [2.02, 0.86, 0.28], layer: 'zoom' },
  { minor: true, k: 'heart', p: [0.05, 1.5, 0.15], layer: 'heart' },
  { k: 'rightAtrium', p: [-0.24, 0.93, 0.14], layer: 'heart', left: true },
  { k: 'rightVentricle', p: [0.03, 0.7, 0.32], layer: 'heart', left: true },
  { k: 'leftAtrium', p: [0.22, 1.02, -0.06], layer: 'heart' },
  { k: 'leftVentricle', p: [0.34, 0.72, 0.12], layer: 'heart' },
  { k: 'pulmArtery', p: [0.15, 1.1, 0.26], layer: 'heart' },
  { minor: true, k: 'pulmVein', p: [0.24, 1.04, -0.09], layer: 'heart' },
  { k: 'diaphragm', p: [-0.82, 0.48, 0.28], layer: 'body', left: true },
  { minor: true, k: 'ribs', p: [0.63, 1.62, 0.14], layer: 'body' },
];


/* =====================================================================
   Breathing and disease effects (3D)
   ===================================================================== */
const sevVal = () => ({ as: sev.asthma, co: sev.copd, pn: sev.pneumonia, tb: sev.tb, ca: sev.cancer, fi: sev.fibrosis, px: sev.ptx, pe: sev.pe });
function breathParams() {
  // rate and depth blend toward the active condition
  let rate = 14, depth = 1;
  for (const k in DISEASES) { const s = sev[k]; if (s > 0.001) { rate = lerp(rate, DISEASES[k].rr, s); depth = lerp(depth, DISEASES[k].depth, s); } }
  return { rate, depth };
}
function updateBreath(dt) {
  const { rate, depth } = breathParams(); BR.rate = rate;
  BR.phase += dt * rate / 60;
  const f = BR.phase % 1;
  BR.inhale = f < 0.4;
  const B = (f < 0.4 ? 0.5 - 0.5 * Math.cos(Math.PI * f / 0.4) : 0.5 + 0.5 * Math.cos(Math.PI * (f - 0.4) / 0.6)) * depth;
  BR.B = B;
  const S = sevVal();
  BR.dome = (1 - 0.22 * B) * (1 - 0.5 * S.co);
  BR.drop = 0.05 * B + 0.06 * S.co;
}
function updateStructures(time) {
  const S = sevVal(), B = BR.B;
  // lungs: breathing, hyperinflation (COPD), shrinking (fibrosis), collapse (pneumothorax)
  const kR = { dome: BR.dome, drop: BR.drop, exp: B * (1 - 0.85 * S.px), sc: 1 + 0.07 * S.co - 0.13 * S.fi, col: 0.5 * smooth(0, 1, S.px) };
  const kL = { dome: BR.dome, drop: BR.drop, exp: B, sc: 1 + 0.07 * S.co - 0.13 * S.fi - 0.04 * S.ca, col: 0 };
  if (S.px > 0.001) { kR.dome = lerp(BR.dome, 1, 0.85 * S.px); kR.drop = lerp(BR.drop, 0, 0.85 * S.px); }
  updateLung(lungs.R, kR); updateLung(lungs.L, kL);
  for (const pl of pleura) {
    const P = pl.g.attributes.position, D = pl.D, k = { dome: BR.dome, drop: BR.drop, exp: B, sc: 1.03 + 0.07 * S.co - 0.08 * S.fi, col: 0 };
    for (let i = 0; i < P.count; i++) { lungPoint(pl.L, D[i * 3], D[i * 3 + 1], D[i * 3 + 2], k, _lv); P.setXYZ(i, _lv.x, _lv.y, _lv.z); }
    P.needsUpdate = true; pl.g.computeVertexNormals(); pl.g.computeBoundingSphere();
  }
  pleuraMat.userData.S.uK.value = 1 + 3.5 * S.px;
  updateDiaphragm();
  // airways follow their lung: scale about the hilum
  const treeK = { R: (1 + 0.035 * B * (1 - S.px)) * (1 - 0.48 * smooth(0, 1, S.px)) * (1 + 0.05 * S.co - 0.1 * S.fi), L: (1 + 0.035 * B) * (1 + 0.05 * S.co - 0.1 * S.fi) };
  for (const side of ['R', 'L']) { const g = treeGroups[side], H = LUNG_HILUM[side], k = treeK[side]; g.scale.setScalar(k); g.position.copy(H).multiplyScalar(1 - k); }
  BR.treeK = treeK;
  cage.scale.set(1 + 0.022 * B, 1, 1 + 0.03 * B);
  folds.forEach((g, i) => { g.rotation.y = (i ? 1 : -1) * (0.05 + 0.32 * B); });
  heartG.position.x = 0.07 * smooth(0.66, 1, S.px);
  // atria squeeze first, then the ventricles
  const beat = (time * 1.2) % 1, ka = beat < 0.15 ? Math.sin(Math.PI * beat / 0.15) : 0, kv = beat > 0.15 && beat < 0.5 ? Math.sin(Math.PI * (beat - 0.15) / 0.35) : 0;
  ATRIA.forEach(m => m.scale.copy(m.userData.base).multiplyScalar(1 - 0.07 * ka));
  VENTRICLES.forEach(m => m.scale.copy(m.userData.base).multiplyScalar(1 - 0.06 * kv));
  RV.scale.multiplyScalar(1 + 0.18 * smooth(0.45, 1, S.pe));

  // lung tissue patterns
  const LR = lungs.R.mesh.material.userData.L, LL = lungs.L.mesh.material.userData.L;
  LR.uCons.value = smooth(0.05, 0.85, S.pn);
  LR.uTB.value = smooth(0.3, 1, S.tb); LL.uTB.value = 0.5 * smooth(0.55, 1, S.tb);
  LR.uFib.value = LL.uFib.value = smooth(0, 0.9, S.fi);
  LR.uIsch.value = smooth(0.25, 0.9, S.pe);
  LL.uCa.value = smooth(0.4, 1, S.ca);
  LR.uSmoke.value = LL.uSmoke.value = smooth(0, 0.6, S.co);
  LR.uPale.value = LL.uPale.value = smooth(0.3, 1, S.co);

  // airways: asthma narrows and inflames the small airways; COPD inflames them a little
  setU([bronchioleMat], { uNarrow: 0.55 * S.as + 0.15 * S.co, uNarA: 0.3, uInfA: 0.3, uInfB: 1.2, uInfAmt: 0.85 * S.as + 0.4 * S.co, uSwell: 0 });
  setU([bronchiMat], { uNarrow: 0.15 * S.as, uNarA: 0.2, uInfA: 0.2, uInfB: 1.2, uInfAmt: 0.4 * S.as + 0.35 * S.co, uSwell: 0 });
  plugs.forEach((m, i) => { const k = smooth(0.25 + (i % 5) * 0.1, 0.65 + (i % 5) * 0.08, S.as); m.visible = k > 0.01; m.scale.setScalar(Math.max(0.001, m.userData.r * k)); });

  // COPD bullae
  bullae.forEach((m, i) => { const k = smooth(0.35 + i * 0.06, 0.8 + i * 0.03, S.co); m.visible = k > 0.01; m.scale.setScalar(Math.max(0.001, m.userData.r * k * (1 + 0.04 * B))); });
  // TB: granuloma that hollows into a cavity, tubercles, hilar node
  const tk = smooth(0.02, 0.5, S.tb);
  tbCavity.visible = tk > 0.01; tbCavity.scale.setScalar(Math.max(0.001, lerp(0.03, 0.1, tk)));
  lesionMat.userData.U.uInner.value.set('#e0d2ac').lerp(new THREE.Color('#2a1c18'), smooth(0.6, 0.95, S.tb));
  tubercles.forEach(m => { const k = smooth(0.3 + m.userData.on * 0.45, 0.45 + m.userData.on * 0.5, S.tb); m.visible = k > 0.01; m.scale.setScalar(Math.max(0.001, m.userData.r * k)); });
  // lung cancer: tumor and lymph nodes
  const ck = smooth(0, 0.9, S.ca); tumor.visible = ck > 0.01; tumor.scale.setScalar(Math.max(0.001, lerp(0.03, 0.16, ck)));
  lymph.forEach((m, i) => {
    const k = m.userData.k === 'tb' ? smooth(0.15, 0.6, S.tb) : smooth(0.35 + i * 0.08, 0.75 + i * 0.05, S.ca);
    m.visible = k > 0.01; m.scale.set(0.045, 0.035, 0.035).multiplyScalar(Math.max(0.02, k));
  });
  // pulmonary embolism
  const pk = smooth(0, 0.4, S.pe); clot.visible = pk > 0.01; clot.scale.set(0.06, 0.045, 0.045).multiplyScalar(Math.max(0.02, lerp(0.6, 1.25, S.pe) * pk));
  setU([arteryMat], { uInfA: 0, uInfB: 1.2, uInfAmt: 0, uSwell: 0 });

  // alveoli close-up: emphysema merges them, fibrosis thickens their walls, pneumonia fills them with fluid
  const mergeK = smooth(0.2, 1, S.co);
  alveoli.forEach((a, i) => {
    const { home, c, r } = a.userData;
    a.position.copy(home).lerp(c, 0.55 * mergeK);
    a.scale.setScalar(r * (1 + 0.9 * mergeK - 0.25 * S.fi) * (1 + 0.06 * B * (1 - S.fi)));
  });
  alvMat.color.set('#f5b3bf').lerp(new THREE.Color('#f3efe8'), 0.75 * S.fi).lerp(new THREE.Color('#e8d2d6'), 0.4 * mergeK);
  alvMat.userData.U.uInner.value.set('#eb94a4').lerp(new THREE.Color('#e8dccf'), 0.8 * S.fi);
  fluids.forEach((f, i) => { const k = smooth(0.1 + (i % 7) * 0.06, 0.6 + (i % 7) * 0.05, S.pn); f.visible = k > 0.01; f.position.copy(alveoli[i].position); f.scale.setScalar(Math.max(0.001, alveoli[i].scale.x * 0.92 * k)); });
  capMat.color.set('#c8445e').lerp(new THREE.Color('#4a2040'), 0.8 * smooth(0.2, 0.9, S.pe));
}

const _p = new THREE.Vector3(), _c = new THREE.Color();
const AIR_IN = new THREE.Color('#7fdcff'), AIR_OUT = new THREE.Color('#b9a2ff');
function updateParticles(time) {
  const S = sevVal(), B = BR.B, depth = breathParams().depth;
  // air: a column that moves in with each breath and back out again
  for (let i = 0; i < air.n; i++) {
    const sd = AIR_SEED[i], P = sd.path;
    let reach = 1 - 0.55 * sd.u;
    if (P.side === 'R') reach *= 1 - 0.75 * S.px;
    reach *= 1 - 0.3 * S.as;
    const s = clamp(B / Math.max(0.3, depth) * reach, 0, 1);
    const idx = pathAt(P, s, _p);
    if (idx > P.split) { const k = BR.treeK[P.side], H = LUNG_HILUM[P.side]; _p.sub(H).multiplyScalar(k).add(H); }
    const w = 0.008 * Math.sin(time * 4 + i * 2.3);
    air.pos.set([_p.x + w, _p.y + w * 0.6, _p.z - w], i * 3);
    const fade = smooth(0.02, 0.1, s) * (0.65 + 0.35 * sd.j);
    _c.copy(BR.inhale ? AIR_IN : AIR_OUT);
    air.col.set([_c.r * fade, _c.g * fade, _c.b * fade], i * 3);
  }
  air.g.attributes.position.needsUpdate = true; air.g.attributes.color.needsUpdate = true;

  // gas exchange in the close-up: oxygen (blue) into the capillaries, carbon dioxide (orange) out
  const ex = (1 - 0.75 * S.fi) * (1 - 0.6 * S.pn) * (1 - 0.4 * S.co) * (1 - 0.85 * smooth(0.2, 0.9, S.pe));
  for (let i = 0; i < gas.n; i++) {
    const g = GAS_SEED[i], ph = (time * 0.4 + g.k) % 1, a = g.a.position, ring = g.ring.pts[Math.floor(g.k * 12)];
    const from = g.o2 ? a : ring, to = g.o2 ? ring : a;
    _p.lerpVectors(from, to, ph).add(g.j.clone().multiplyScalar(g.o2 ? 1 - ph : ph));
    gas.pos.set([_p.x, _p.y, _p.z], i * 3);
    const k = Math.sin(Math.PI * ph) * ex;
    if (g.o2) gas.col.set([0.45 * k, 0.85 * k, 1.0 * k], i * 3); else gas.col.set([1.0 * k, 0.62 * k, 0.2 * k], i * 3);
  }
  gas.g.attributes.position.needsUpdate = true; gas.g.attributes.color.needsUpdate = true;

  // blood through the heart (stalls on the right side behind a large clot)
  const flowK = 1 - 0.7 * smooth(0.3, 1, S.pe);
  for (let i = 0; i < blood.n; i++) {
    const b = BLOOD_SEED[i], s = (time * 0.11 * (b.f.blue ? flowK : 1) + b.u) % 1;
    pathAt(b.f.P, s, _p); blood.pos.set([_p.x, _p.y, _p.z], i * 3);
    const k = smooth(0, 0.05, s) * (1 - smooth(0.93, 1, s)) * 0.9;
    if (b.f.blue) blood.col.set([0.3 * k, 0.45 * k, 1.0 * k], i * 3); else blood.col.set([1.0 * k, 0.25 * k, 0.28 * k], i * 3);
  }
  blood.g.attributes.position.needsUpdate = true; blood.g.attributes.color.needsUpdate = true;

  // pneumonia: white blood cells crowding into the right lower lobe
  for (let i = 0; i < fx.n; i++) {
    const p = FX_PTS[i], k = S.pn * (0.55 + 0.45 * Math.sin(time * 2 + i * 1.7));
    fx.pos.set([p.x + 0.015 * Math.sin(time + i), p.y + 0.015 * Math.cos(time * 1.3 + i), p.z], i * 3);
    fx.col.set([1.0 * k, 0.86 * k, 0.45 * k], i * 3);
  }
  fx.g.attributes.position.needsUpdate = true; fx.g.attributes.color.needsUpdate = true;
}


/* =====================================================================
   Condition panel: vitals, spirometry, breath sounds, jobs of the lungs
   ===================================================================== */
const spiroOf = (D, s) => { const fvc = 4.8 * lerp(1, D.spiro.fvc, s), ratio = lerp(0.8, D.spiro.ratio, s); return { fvc, ratio, fev1: fvc * ratio }; };
const volAt = (sp, t) => sp.fvc * (1 - Math.exp(t * Math.log(1 - sp.ratio)));
const FEV1_REF = 4.8 * 0.8;
const vitalsOf = (D, s) => { const sp = spiroOf(D, s); return { spo2: Math.round(lerp(98, D.spo2, Math.pow(s, 1.1))), rr: Math.round(lerp(14, D.rr, s)), fev1: Math.round(sp.fev1 / FEV1_REF * 100), sp }; };
const jobs = (D, s) => JOBS.map(([k]) => 1 - (D.loss[k] || 0) * s);
let panelOn = false, spiroCv = null, panelAt = 0;

function drawSpiro(cv, D, s, time) {
  const g = cv.getContext('2d'), W = cv.width / 2, H = cv.height / 2, x0 = 30, y0 = H - 20, x1 = W - 8, y1 = 8;
  g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, W, H);
  const X = t => x0 + (x1 - x0) * t / 6, Y = v => y0 - (y0 - y1) * v / 6;
  g.font = '600 9px -apple-system, system-ui, sans-serif'; g.fillStyle = 'rgba(255,255,255,.38)'; g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 1;
  for (let v = 0; v <= 6; v += 2) { g.beginPath(); g.moveTo(x0, Y(v)); g.lineTo(x1, Y(v)); g.stroke(); g.textAlign = 'right'; g.fillText(v + ' L', x0 - 4, Y(v) + 3); }
  g.textAlign = 'center'; for (let t = 0; t <= 6; t += 1) g.fillText(t + 's', X(t), H - 6);
  // 1-second line (FEV1)
  g.setLineDash([2, 3]); g.strokeStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.moveTo(X(1), y0); g.lineTo(X(1), y1); g.stroke(); g.setLineDash([]);
  const healthy = { fvc: 4.8, ratio: 0.8 }, sp = spiroOf(D, s);
  g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 1.4; g.setLineDash([4, 3]); g.beginPath();
  for (let i = 0; i <= 120; i++) { const t = 6 * i / 120; i ? g.lineTo(X(t), Y(volAt(healthy, t))) : g.moveTo(X(0), Y(0)); } g.stroke(); g.setLineDash([]);
  const tt = Math.min(6, (time % 8) * 1.2);
  g.strokeStyle = D.c; g.lineWidth = 2.2; g.beginPath();
  for (let i = 0; i <= 120; i++) { const t = tt * i / 120; i ? g.lineTo(X(t), Y(volAt(sp, t))) : g.moveTo(X(0), Y(0)); } g.stroke();
  g.fillStyle = D.c; g.beginPath(); g.arc(X(tt), Y(volAt(sp, tt)), 3, 0, TAU); g.fill();
  if (tt >= 1) { g.fillStyle = '#fff'; g.beginPath(); g.arc(X(1), Y(sp.fev1), 2.6, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.textAlign = 'left'; g.fillText('FEV1', X(1) + 5, Y(sp.fev1) + 10); }
}
function diseaseExtras(D) {
  return `
      <div class="sec"><h3>Breathing test · Spirometry</h3><div class="box">
        <div class="vitals"><div><b id="vSpo">–</b><span>Oxygen (SpO₂)</span></div><div><b id="vRr">–</b><span>Breaths / min</span></div><div><b id="vFev">–</b><span>FEV1 of normal</span></div></div>
        <div class="spiro"><canvas id="spiroCv" width="600" height="300" aria-label="Spirometry chart: volume of air blown out over time"></canvas></div>
        <div class="spiro-legend"><span><i class="dash" style="--lc:rgba(255,255,255,.6)"></i>Healthy</span><span><i style="--lc:${D.c}"></i>${esc(D.short)}</span><span>FEV1 = air blown out in the first second</span></div>
        <div class="callout">${ICONS.info}<span><b>What a doctor hears:</b> ${D.sound}</span></div>
      </div></div>
      <div class="sec"><h3>Jobs of the lungs</h3><div class="box">
        <div class="abil" id="abil">${JOBS.map(([, n]) => `<div class="abil-row"><span>${n}</span><div class="abil-bar"><i style="--c:${D.c};width:100%"></i></div><em>100%</em></div>`).join('')}</div>
        <div class="abil-legend"><span><i style="--lc:${D.c}"></i>${esc(D.short)}</span><span><i style="--lc:rgba(255,255,255,.2)"></i>Healthy = 100%</span></div>
      </div></div>`;
}
const cls = (v, warn, bad, low) => low ? (v <= bad ? 'bad' : v < warn ? 'warn' : '') : (v >= bad ? 'bad' : v > warn ? 'warn' : '');
function updatePanel() {
  if (!panelOn) return;
  const D = DISEASES[state.disease], s = state.mode === 'disease' ? state.severity : 0, V = vitalsOf(D, s);
  const a = $('#vSpo'); a.innerHTML = `${V.spo2}<small>%</small>`; a.className = cls(V.spo2, 95, 91, true);
  const b = $('#vRr'); b.innerHTML = `${V.rr}`; b.className = cls(V.rr, 20, 25);
  const c = $('#vFev'); c.innerHTML = `${V.fev1}<small>%</small>`; c.className = cls(V.fev1, 80, 50, true);
  const j = jobs(D, s);
  $$('#abil .abil-row').forEach((r, i) => { const p = Math.round(j[i] * 100); $('i', r).style.width = p + '%'; $('em', r).textContent = p + '%'; });
}
function diseaseMount() { panelOn = true; spiroCv = $('#spiroCv'); updatePanel(); }
function diseaseSync() { updatePanel(); }
function diseaseLeave() { panelOn = false; spiroCv = null; }
function hudMetric(D) {
  const V = vitalsOf(D, state.mode === 'disease' ? state.severity : 0), c = cls(V.spo2, 95, 91, true);
  return `<span class="iop ${c === 'bad' ? 'high' : c}">SpO₂ ${V.spo2}%</span>`;
}


/* =====================================================================
   Which layers to reveal when a part or condition opens
   ===================================================================== */
const PART_LAYERS = { rightLung: ['lungs'], leftLung: ['lungs'], pleura: ['lungs'], alveoli: ['zoom'], capillaries: ['zoom'], pulmArtery: ['heart', 'vessels'], pulmVein: ['heart', 'vessels'], heart: ['heart'], rightAtrium: ['heart'], rightVentricle: ['heart'], leftAtrium: ['heart'], leftVentricle: ['heart'], diaphragm: ['body'], ribs: ['body'] };
for (const k in PART_LAYERS) PARTS[k].layers = PART_LAYERS[k];
const D_LAYERS = { copd: ['zoom', 'lungs'], pneumonia: ['lungs', 'zoom'], fibrosis: ['lungs', 'zoom'], ptx: ['lungs'], pe: ['vessels', 'zoom'], tb: ['lungs'], cancer: ['lungs'] };
for (const k in D_LAYERS) DISEASES[k].layers = D_LAYERS[k];


/* =====================================================================
   Kit hooks
   ===================================================================== */
const TRIP = {
  nose: { v: 'nose', part: 'nose', note: '<b>Nose</b> · Hairs and sticky mucus filter the air while the conchae warm and moisten it.' },
  larynx: { v: 'larynx', part: 'larynx', note: '<b>Larynx</b> · The vocal folds swing open as you breathe in; the epiglottis stands guard above.' },
  trachea: { v: 'trachea', part: 'trachea', note: '<b>Trachea</b> · Rings of cartilage hold it open; cilia sweep mucus back up toward the throat.' },
  bronchi: { v: 'tree', part: 'bronchioles', note: '<b>Bronchial tree</b> · The airways branch about 23 times, spreading the air through both lungs.' },
  alveoli: { v: 'alveoli', part: 'alveoli', note: '<b>Alveoli</b> · Oxygen (blue) crosses into the capillaries; carbon dioxide (orange) moves out to be breathed away.' },
};
const TRIP_DEFAULT = 'The glowing dots are air: blue as you breathe in, violet as you breathe out. Tap a stop to fly there.';
function setTrip(k) {
  state.trip = k;
  $$('#tripChips button').forEach(b => b.classList.toggle('on', b.dataset.t === k));
  $('#tripNote').innerHTML = k ? TRIP[k].note : TRIP_DEFAULT;
  if (!k) return;
  const T = TRIP[k];
  setLayer('air', true); if (k === 'alveoli') setLayer('zoom', true);
  setCut('none'); flyTo(T.v);
  flash.key = T.part; flash.color.set('#64d2ff'); flash.until = performance.now() + 1800;
}
function labelHidden() { return false; }
function onLayer() {}
function organHighlight() {}

/* Every tissue-shader mesh gets the attributes its shader reads */
resp.traverse(o => {
  if (!o.isMesh || !o.material.userData || !o.material.userData.U) return;
  const g = o.geometry; withT(g); fillAttr(g, 'aR', 0);
  if (!g.attributes.aSide) setSideFromBox(o);
});
function organInit() {
  $$('#tripChips button').forEach(b => b.addEventListener('click', () => setTrip(state.trip === b.dataset.t ? null : b.dataset.t)));
}
function organFrame(dt, time) {
  TIME.value = time;
  OPEN.value += ((state.cut === 'open' ? 1 : 0) - OPEN.value) * (1 - Math.exp(-dt * 4));
  if (Math.abs(OPEN.value - (state.cut === 'open' ? 1 : 0)) < 0.002) OPEN.value = state.cut === 'open' ? 1 : 0;
  updateBreath(Math.min(dt, 0.1));
  updateStructures(time);
  updateParticles(time);
  if (panelOn && spiroCv) {
    drawSpiro(spiroCv, DISEASES[state.disease], state.mode === 'disease' ? state.severity : 0, time);
    if (time - panelAt > 0.15) { panelAt = time; updatePanel(); }
  }
}
