import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';


/* =====================================================================
   Digestive Atlas — organ module for the Atlas kit (see atlas-kit/README.md)
   Model space: x → patient's left (viewer's right), y → up, z → anterior.
   ===================================================================== */
const CONFIG = {
  id: 'digestive', heroView: 'hero', introCut: 'none', resetCut: 'none', quizCut: 'none',
  defaultDisease: 'gerd', glass: ['diaphragm'], minorDist: 7,
  quizPool: ['mouth', 'salivary', 'pharynx', 'esophagus', 'stomach', 'duodenum', 'jejunum', 'ileum', 'liver', 'gallbladder', 'pancreas', 'cecum', 'appendix', 'ascending', 'transverse', 'descending', 'sigmoid', 'rectum', 'diaphragm'],
  quizLayers: ['liver', 'small', 'colon', 'body'],
  conditionGroups: [
    ['Esophagus & stomach', ['gerd', 'ulcer']],
    ['Liver, gallbladder & pancreas', ['gallstones', 'cirrhosis', 'pancreatitis']],
    ['Intestines', ['appendicitis', 'crohns', 'crc']],
  ],
  state: { trip: null },
};
/* "Opened" is not a single plane: every organ is cut through its own middle
   (see OPEN below), so the whole tract stays connected from mouth to anus. */
const CUTS = { none: {}, open: {} };


/* =====================================================================
   Content
   ===================================================================== */
const PARTS = {
  mouth: { name: 'Mouth & Tongue', group: 'Mouth & throat', c: '#ff8a8a', tag: 'Where digestion begins',
    about: `The mouth (oral cavity) is bounded by the lips, cheeks, the hard and soft palate above and the floor of the mouth below. The tongue — a mass of interwoven muscle covered in taste buds — fills most of it.`,
    fn: `Chewing grinds food into small pieces and mixes it with saliva. The tongue shapes it into a soft ball, the <b>bolus</b>, and pushes it to the back of the throat to start swallowing.`,
    clin: `Mouth ulcers, thrush and gum disease are common. A dry mouth makes chewing and swallowing hard. A sore in the mouth that has not healed after 3 weeks should be checked by a dentist or doctor.`,
    facts: [['≈ 8,000', 'Taste buds'], ['5', 'Basic tastes'], ['8', 'Muscles in the tongue'], ['Bolus', 'Chewed ball of food']],
    view: 'mouth', cut: null },
  teeth: { name: 'Teeth', group: 'Mouth & throat', c: '#f2efe6', tag: 'Cut, tear and grind food',
    about: `Adults have 32 permanent teeth: incisors for cutting, canines for tearing, and premolars and molars for grinding. Each tooth has a crown of enamel — the hardest substance in the body — over softer dentine and a living pulp.`,
    fn: `Mechanical digestion. Breaking food into smaller pieces gives digestive enzymes far more surface to work on.`,
    clin: `Tooth decay happens when mouth bacteria turn sugar into acid that dissolves enamel. Brushing twice a day with fluoride toothpaste and limiting sugary snacks prevents most decay.`,
    facts: [['32', 'Adult teeth'], ['20', 'Baby teeth'], ['Enamel', 'Hardest tissue'], ['Molars', 'Grind food']],
    view: 'mouth', cut: null },
  salivary: { name: 'Salivary Glands', group: 'Mouth & throat', c: '#f3b28e', tag: 'Make up to 1.5 litres of saliva a day',
    about: `Three pairs of major glands — the <b>parotid</b> in front of the ear, the <b>submandibular</b> under the jaw and the <b>sublingual</b> under the tongue — plus hundreds of tiny glands in the lining of the mouth. Ducts carry their saliva into the mouth.`,
    fn: `Saliva moistens food so it can be swallowed, and its enzyme <b>amylase</b> starts breaking starch down into sugar. It also rinses the teeth and contains antibodies that fight germs.`,
    clin: `Mumps is a viral infection that makes the parotid glands swell. A salivary stone can block a duct and cause painful swelling at mealtimes.`,
    facts: [['3 pairs', 'Major glands'], ['0.5–1.5 L', 'Saliva a day'], ['Amylase', 'Starch-digesting enzyme'], ['Parotid', 'Largest gland']],
    view: 'mouth', cut: null },
  pharynx: { name: 'Pharynx', group: 'Mouth & throat', c: '#ff9aa6', tag: 'The throat — shared by food and air',
    about: `A muscular funnel about 13 cm long behind the nose and mouth. At its lower end it divides into the esophagus (for food) behind and the larynx (for air) in front.`,
    fn: `Swallowing is a reflex: as the bolus touches the back of the throat, the soft palate seals off the nose, the epiglottis folds over the airway and the throat muscles squeeze the food down into the esophagus.`,
    clin: `When this reflex fails, food can “go down the wrong way” into the airway (aspiration). Swallowing problems (dysphagia) are common after a stroke.`,
    facts: [['≈ 13 cm', 'Length'], ['≈ 1 s', 'Swallow reflex'], ['Epiglottis', 'Covers the airway'], ['3', 'Parts']],
    view: 'neck', cut: null },
  esophagus: { name: 'Esophagus', group: 'Esophagus & stomach', c: '#ff7a85', tag: 'Muscular tube to the stomach', related: 'gerd',
    about: `A collapsible tube about 25 cm long that runs behind the windpipe and heart, then through an opening in the diaphragm to the stomach. Its wall has rings and lengthwise bands of muscle.`,
    fn: `Waves of muscle contraction — <b>peristalsis</b> — push food down in about 8 seconds, even if you are upside down. The lower esophageal sphincter at the bottom opens to let food in, then closes to keep stomach acid out.`,
    clin: `If the lower sphincter is weak, acid leaks back up and causes heartburn (GERD). Years of reflux can change the lining (Barrett’s esophagus), which raises the risk of cancer.`,
    facts: [['≈ 25 cm', 'Length'], ['≈ 8 s', 'Food transit'], ['2', 'Sphincters'], ['Peristalsis', 'Muscle waves']],
    view: 'esophagus', cut: null },
  stomach: { name: 'Stomach', group: 'Esophagus & stomach', c: '#ff9f6e', tag: 'A muscular bag that churns food with acid', related: 'ulcer',
    about: `A J-shaped bag under the left ribs with four regions: the <b>cardia</b> where food enters, the dome-shaped <b>fundus</b>, the main <b>body</b> and the <b>antrum</b>, which narrows to the pylorus. When empty, its lining lies in folds called rugae — choose <b>Opened</b> to see them.`,
    fn: `Three layers of muscle churn food with gastric juice — hydrochloric acid and the enzyme pepsin — turning it into a soupy mix called <b>chyme</b>. The pyloric sphincter lets a little chyme into the small intestine at a time. Food stays 2–4 hours.`,
    clin: `A thick layer of mucus stops the acid from digesting the stomach itself. When it is damaged — often by <i>H. pylori</i> bacteria or anti-inflammatory painkillers — a peptic ulcer can form.`,
    facts: [['≈ 1–1.5 L', 'Holds after a meal'], ['pH 1.5–3.5', 'Acid strength'], ['2–4 h', 'Food stays'], ['Rugae', 'Stretchy folds']],
    view: 'stomach', cut: null },
  duodenum: { name: 'Duodenum', group: 'Small intestine', c: '#ffc36e', tag: 'Where bile and pancreatic juice join in',
    about: `The first 25 cm of the small intestine curves in a C-shape around the head of the pancreas. Halfway along, the common bile duct and the pancreatic duct open into it together at the <b>ampulla of Vater</b>.`,
    fn: `Neutralizes stomach acid with alkaline juice, and mixes chyme with bile (to break up fat) and pancreatic enzymes (to digest protein, fat and carbohydrate). It is also the main place iron is absorbed.`,
    clin: `Most peptic ulcers are in fact duodenal ulcers. A gallstone stuck at the ampulla can block both bile and pancreatic juice, causing jaundice and pancreatitis.`,
    facts: [['≈ 25 cm', 'Length'], ['C-shaped', 'Wraps the pancreas'], ['Ampulla', 'Where ducts open'], ['Iron', 'Mainly absorbed here']],
    view: 'duodenum', cut: null },
  jejunum: { name: 'Jejunum', group: 'Small intestine', c: '#f6a58c', tag: 'The main absorbing section',
    about: `The middle part of the small intestine, about 2.5 m long, coiled in the upper belly. Its lining is folded into tall circular folds covered in millions of finger-like <b>villi</b>.`,
    fn: `Absorbs most of the sugars, amino acids and fats from digested food. Folds, villi and microvilli together give the small intestine an absorbing surface of around 30 square metres.`,
    clin: `In celiac disease, gluten triggers an immune reaction that flattens the villi, so nutrients are poorly absorbed. The jejunum’s thick wall and rich blood supply make it redder than the ileum.`,
    facts: [['≈ 2.5 m', 'Length'], ['≈ 30 m²', 'Absorbing surface'], ['Villi', 'Finger-like folds'], ['Most', 'Nutrients absorbed here']],
    view: 'small', cut: null },
  ileum: { name: 'Ileum', group: 'Small intestine', c: '#e98f7e', tag: 'The last part of the small intestine', related: 'crohns',
    about: `The last and longest part of the small intestine, about 3.5 m, coiled in the lower belly. It ends at the <b>ileocecal valve</b>, which opens into the cecum.`,
    fn: `Absorbs vitamin B12 and the bile salts that are recycled back to the liver, plus nutrients left over from the jejunum. Patches of immune tissue (Peyer’s patches) guard against germs.`,
    clin: `The end of the ileum (terminal ileum) is the most common site of Crohn’s disease. If it is diseased or removed, vitamin B12 has to be given by injection.`,
    facts: [['≈ 3.5 m', 'Length'], ['B12', 'Absorbed only here'], ['Peyer’s patches', 'Immune tissue'], ['≈ 6 m', 'Whole small intestine']],
    view: 'small', cut: null },
  liver: { name: 'Liver', group: 'Liver, gallbladder & pancreas', c: '#c0573f', tag: 'The body’s chemical factory', related: 'cirrhosis',
    about: `The largest internal organ, weighing about 1.5 kg, tucked under the right ribs and the diaphragm. It has a large right lobe and a smaller left lobe, and receives blood from both the hepatic artery and the portal vein, which brings everything absorbed from the gut.`,
    fn: `Makes bile to digest fat, stores sugar as glycogen, builds proteins such as albumin and clotting factors, and breaks down alcohol, medicines and toxins — more than 500 jobs in all.`,
    clin: `The liver can regrow after part of it is removed. But long-term damage — from fatty liver disease, alcohol or hepatitis viruses — replaces healthy tissue with scar, ending in cirrhosis.`,
    facts: [['≈ 1.5 kg', 'Weight'], ['500+', 'Jobs'], ['≈ 0.8 L', 'Bile made a day'], ['Regrows', 'After surgery']],
    view: 'liver', cut: null },
  gallbladder: { name: 'Gallbladder', group: 'Liver, gallbladder & pancreas', c: '#7ed957', tag: 'Stores and concentrates bile', related: 'gallstones',
    about: `A pear-shaped sac about 8 cm long tucked under the right lobe of the liver. Its narrow neck drains through the cystic duct into the bile duct.`,
    fn: `Between meals it stores bile and concentrates it up to 10 times. When fatty food reaches the duodenum, the hormone CCK makes it squeeze its bile into the intestine.`,
    clin: `Gallstones form when bile holds too much cholesterol or bilirubin. You can live normally without a gallbladder — bile then trickles straight from the liver into the gut.`,
    facts: [['≈ 8 cm', 'Length'], ['30–50 mL', 'Holds'], ['10×', 'Concentrates bile'], ['CCK', 'Hormone that empties it']],
    view: 'gall', cut: null },
  bileduct: { name: 'Bile Ducts', group: 'Liver, gallbladder & pancreas', c: '#a3e35b', tag: 'Carry bile from the liver to the intestine', related: 'gallstones',
    about: `The hepatic ducts leave the liver and join as the common hepatic duct. Once the cystic duct from the gallbladder joins it, it becomes the <b>common bile duct</b>, which runs behind the duodenum and through the pancreas to the ampulla.`,
    fn: `Carry bile — a green-yellow fluid of bile salts, cholesterol and the pigment bilirubin — to the duodenum, where bile salts break fat into tiny droplets that enzymes can digest. The green dots show bile flowing.`,
    clin: `A stone blocking the common bile duct causes jaundice: bilirubin backs up into the blood and turns the skin and eyes yellow. Stones can often be removed with a camera passed through the mouth (ERCP).`,
    facts: [['≈ 7 cm', 'Common bile duct'], ['< 6 mm', 'Normal width'], ['Bilirubin', 'Gives bile its color'], ['ERCP', 'Clears blocked ducts']],
    view: 'gall', cut: null },
  pancreas: { name: 'Pancreas', group: 'Liver, gallbladder & pancreas', c: '#ffd27a', tag: 'Makes digestive enzymes and insulin', related: 'pancreatitis',
    about: `A soft, lobed gland about 15 cm long lying behind the stomach — this view is from behind. Its head sits in the curve of the duodenum and its tail reaches toward the spleen. A main duct runs its whole length.`,
    fn: `Its digestive part makes about 1.5 L a day of juice rich in enzymes — amylase, lipase and proteases — plus bicarbonate to neutralize acid (the blue dots). Its hormone part, the islets, releases insulin and glucagon to control blood sugar.`,
    clin: `If its enzymes switch on inside the gland, they start digesting it: acute pancreatitis. Pancreatic cancer often causes no symptoms until late, sometimes just painless jaundice.`,
    facts: [['≈ 15 cm', 'Length'], ['≈ 1.5 L', 'Juice a day'], ['Islets', 'Make insulin'], ['Behind', 'The stomach']],
    view: 'pancreas', cut: null },
  cecum: { name: 'Cecum', group: 'Large intestine', c: '#d6a27a', tag: 'The pouch where the large intestine begins',
    about: `A wide pouch in the lower right of the belly, just below where the ileum joins the large intestine. The appendix hangs from it.`,
    fn: `Receives liquid waste from the ileum through the one-way ileocecal valve and starts absorbing water and salt from it.`,
    clin: `Pain in the lower right of the belly can come from the cecum or the appendix. Cancers on the right side of the colon can grow here quietly and first show up as anemia.`,
    facts: [['≈ 6 cm', 'Long'], ['Widest', 'Part of the colon'], ['Ileocecal valve', 'One-way door'], ['Appendix', 'Hangs from it']],
    view: 'cecum', cut: null },
  appendix: { name: 'Appendix', group: 'Large intestine', c: '#ff8f6b', tag: 'A narrow, worm-shaped tube', related: 'appendicitis',
    about: `A blind-ended tube about 8–10 cm long attached to the cecum, usually in the lower right of the belly. Its position varies — it can point behind the cecum or down into the pelvis.`,
    fn: `Once thought useless, it holds immune tissue and may act as a safe store of good gut bacteria that can repopulate the colon after an illness.`,
    clin: `If its opening gets blocked, it can become infected and swollen — appendicitis — and may burst. It is the most common reason for emergency belly surgery.`,
    facts: [['8–10 cm', 'Length'], ['≈ 7 mm', 'Width'], ['Lymphoid', 'Immune tissue'], ['McBurney’s point', 'Classic tender spot']],
    view: 'cecum', cut: null },
  ascending: { name: 'Ascending Colon', group: 'Large intestine', c: '#c99472', tag: 'Rises up the right side',
    about: `Climbs about 15 cm up the right side of the belly from the cecum to the underside of the liver, where it turns at the hepatic flexure. Its wall bulges into pouches called <b>haustra</b>.`,
    fn: `Absorbs water and salts, turning liquid waste into a soft paste. Trillions of bacteria ferment leftover fiber here, making vitamin K and short-chain fatty acids.`,
    clin: `Polyps and cancers on the right side often bleed slowly without changing bowel habits, so they may first show up as tiredness from anemia.`,
    facts: [['≈ 15 cm', 'Length'], ['Haustra', 'Pouches'], ['Hepatic flexure', 'Turns at the liver'], ['Fixed', 'To the back wall']],
    view: 'colonR', cut: null },
  transverse: { name: 'Transverse Colon', group: 'Large intestine', c: '#d49b78', tag: 'Hangs across the upper belly',
    about: `The longest and most mobile part of the colon, about 45 cm, draped across the belly from the liver to the spleen on a fold of tissue (the transverse mesocolon). It often sags down in a U-shape.`,
    fn: `Keeps absorbing water. Strong “mass movements” a few times a day — often after meals — sweep its contents onward.`,
    clin: `The urge to open your bowels soon after eating comes from the gastrocolic reflex, which triggers these mass movements.`,
    facts: [['≈ 45 cm', 'Length'], ['Mobile', 'Hangs on a mesentery'], ['Splenic flexure', 'Turns near the spleen'], ['After meals', 'Mass movements']],
    view: 'colon', cut: null },
  descending: { name: 'Descending Colon', group: 'Large intestine', c: '#bf8a6a', tag: 'Runs down the left side',
    about: `Runs about 25 cm down the left side of the belly from the splenic flexure to the pelvis, fixed to the back wall.`,
    fn: `Stores the stool and dries it further, so it is firmer here.`,
    clin: `Small pouches (diverticula) often form in the left colon with age, especially with a low-fiber diet. When they become inflamed, it is called diverticulitis.`,
    facts: [['≈ 25 cm', 'Length'], ['Left side', 'Of the belly'], ['Firmer', 'Stool'], ['Diverticula', 'Common here']],
    view: 'colonL', cut: null },
  sigmoid: { name: 'Sigmoid Colon', group: 'Large intestine', c: '#b07a5e', tag: 'S-shaped loop before the rectum', related: 'crc',
    about: `An S-shaped loop about 40 cm long in the lower left of the belly and pelvis, joining the descending colon to the rectum.`,
    fn: `Holds stool until the rectum is ready for it, and absorbs the last of the water.`,
    clin: `A common site of diverticular disease and colorectal cancer. Screening with stool tests or colonoscopy finds polyps early, before they turn into cancer.`,
    facts: [['≈ 40 cm', 'Length'], ['S-shaped', 'Hence “sigmoid”'], ['Common', 'Site of cancer'], ['Screening', 'Finds polyps early']],
    view: 'sigmoid', cut: null },
  rectum: { name: 'Rectum', group: 'Large intestine', c: '#a8705a', tag: 'Stores stool until it is time to go',
    about: `The last 12–15 cm of the large intestine, lying in the pelvis in front of the tailbone. Its lower part widens into the rectal ampulla.`,
    fn: `When stool stretches the rectum, nerves send the urge to go. The rectum can relax and hold on until a convenient time.`,
    clin: `Bleeding from the bottom can come from hemorrhoids, small tears, inflammation or cancer — always get it checked. A rectal exam is quick and simple.`,
    facts: [['12–15 cm', 'Length'], ['Ampulla', 'Wide storage part'], ['Stretch', 'Triggers the urge'], ['Pelvis', 'Where it lies']],
    view: 'rectum', cut: null },
  anus: { name: 'Anal Canal', group: 'Large intestine', c: '#8f5c4c', tag: 'The exit, guarded by two sphincters',
    about: `A short canal about 4 cm long ringed by two muscles: the <b>internal sphincter</b>, which works automatically, and the <b>external sphincter</b>, which you control.`,
    fn: `Keeps stool in until you choose to let it out. The whole journey from mouth to here takes about 1–3 days.`,
    clin: `Hemorrhoids are swollen cushions of blood vessels in the canal. Weak sphincters — after childbirth or with age — can cause leakage (incontinence).`,
    facts: [['≈ 4 cm', 'Length'], ['2', 'Sphincter muscles'], ['Voluntary', 'External sphincter'], ['24–72 h', 'Mouth to exit']],
    view: 'rectum', cut: null },
  diaphragm: { name: 'Diaphragm', group: 'Supporting structures', c: '#ff8a9a', tag: 'The breathing muscle the esophagus passes through',
    about: `A dome-shaped sheet of muscle that separates the chest from the belly — shown here as a frosted dome. The esophagus passes through an opening in it, the <b>hiatus</b>, just before it reaches the stomach.`,
    fn: `The main muscle of breathing. Its fibers around the hiatus also pinch the esophagus closed, helping the lower sphincter keep acid out.`,
    clin: `In a hiatal hernia, part of the stomach slides up through the hiatus into the chest, which makes reflux more likely.`,
    facts: [['Dome', 'Shape'], ['Hiatus', 'Opening for the esophagus'], ['T10', 'Level of the hiatus'], ['Breathing', 'Main muscle']],
    view: 'diaphragm', cut: null },
};

/* Jobs of digestion: share of normal function lost at full severity */
const JOBS = [['swallow', 'Swallowing'], ['acid', 'Stomach & reflux'], ['digest', 'Breaking down food'], ['absorb', 'Absorbing nutrients'], ['bile', 'Bile flow'], ['liver', 'Liver processing'], ['bowel', 'Bowel habits']];

/* pain: [x, y, r, text, mode] on the body map (150 × 190, viewer's left = patient's right); mode 1 = early, 2 = later
   test: one key test — healthy value lo, value at full severity hi, warn / bad thresholds, low = lower is worse */
const DISEASES = {
  gerd: { name: 'Acid Reflux (GERD)', short: 'GERD', c: '#ffd60a', part: 'esophagus', where: 'Lower esophagus', tag: 'Stomach acid flows back up into the esophagus',
    stages: ['Occasional', 'Frequent', 'Esophagitis'],
    overview: `Gastro-esophageal reflux disease (GERD) happens when the lower esophageal sphincter — the valve between the esophagus and the stomach — relaxes when it shouldn’t. Stomach acid splashes back up and burns the lining of the esophagus, which, unlike the stomach, has no protective mucus.`,
    model: ['The lower esophageal sphincter loosens', 'Acid (yellow-green dots) splashes up into the esophagus', 'The lower esophagus turns red and inflamed'],
    symptoms: ['Heartburn after meals', 'Sour taste in the mouth', 'Worse when lying down', 'Chronic cough or hoarse voice', 'Difficulty swallowing'],
    risks: ['Obesity', 'Pregnancy', 'Hiatal hernia', 'Smoking', 'Large or late meals', 'Alcohol, coffee, fatty food'],
    treatment: `Smaller meals, not eating within 3 hours of bedtime, raising the head of the bed and losing weight often help. Antacids give quick relief; acid-reducing medicines (H2 blockers and proton pump inhibitors) let the lining heal. Trouble swallowing, weight loss or vomiting blood needs a doctor promptly.`,
    facts: [['≈ 1 in 5', 'Adults affected'], ['LES', 'The faulty valve'], ['PPIs', 'Main medicine'], ['Barrett’s', 'Long-term risk']],
    pain: [[75, 80, 15, 'Burning behind the breastbone — <b>heartburn</b>'], [75, 41, 7, 'Sour taste and sore throat when acid reaches the mouth', 2]], painMax: 5,
    test: { n: 'Acid time', u: '%', lo: 2.5, hi: 14, warn: 4.5, bad: 6, dp: 1, note: 'share of a 24-hour day the lower esophagus is acidic (pH below 4), measured with a thin probe' },
    loss: { swallow: 0.45, acid: 0.85, digest: 0.1 },
    view: 'esoLow', cut: 'none' },
  ulcer: { name: 'Peptic Ulcer', short: 'Ulcer', c: '#ff6b3d', part: 'stomach', where: 'Stomach lining', tag: 'An open sore in the lining of the stomach',
    stages: ['Erosion', 'Ulcer', 'Deep ulcer'],
    overview: `A peptic ulcer is an open sore where acid has eaten through the protective mucus and lining of the stomach or duodenum. Most are caused by <i>Helicobacter pylori</i> bacteria or by regular use of anti-inflammatory painkillers (NSAIDs) such as ibuprofen and aspirin.`,
    model: ['<i>H. pylori</i> bacteria (pink specks) settle on the lining', 'A crater opens in the back wall of the stomach — choose Opened to look inside', 'The lining around it turns red; deep ulcers can bleed'],
    symptoms: ['Burning or gnawing upper-belly pain', 'Pain eased or worsened by eating', 'Bloating and nausea', 'Black, tarry stools (bleeding)', 'Vomiting blood (emergency)'],
    risks: ['<i>H. pylori</i> infection', 'NSAID painkillers', 'Smoking', 'Heavy alcohol use', 'Severe illness'],
    treatment: `Proton pump inhibitors cut acid production so the ulcer heals in 4–8 weeks. If <i>H. pylori</i> is found, 1–2 weeks of antibiotics plus acid-reducers clears it and usually stops ulcers coming back. Stopping NSAIDs helps. A bleeding ulcer is treated through an endoscope.`,
    facts: [['H. pylori', 'Main cause'], ['NSAIDs', 'Second main cause'], ['4–8 weeks', 'To heal'], ['2005', 'Nobel Prize for H. pylori']],
    pain: [[75, 104, 15, 'Burning or gnawing pain in the upper middle belly']], painMax: 6,
    test: { n: 'Hemoglobin', u: 'g/dL', lo: 14, hi: 9, warn: 12, bad: 10, dp: 1, low: true, note: 'falls if the ulcer bleeds slowly — the blood cells that carry oxygen are lost' },
    loss: { acid: 0.7, digest: 0.35, absorb: 0.1 },
    view: 'stomach', cut: 'open' },
  gallstones: { name: 'Gallstones', short: 'Gallstones', c: '#7ed957', part: 'gallbladder', where: 'Gallbladder', tag: 'Hard stones form from bile',
    stages: ['Silent stones', 'Biliary colic', 'Cholecystitis'],
    overview: `Gallstones form when bile holds more cholesterol or bilirubin than it can dissolve, so crystals clump into stones from grain-sized to golf-ball-sized. Most cause no trouble. But when the gallbladder squeezes after a fatty meal, a stone can jam in its neck and cause severe pain — and if it stays stuck, the gallbladder becomes inflamed (cholecystitis).`,
    model: ['The gallbladder turns see-through to show the stones inside', 'Stones grow larger and more numerous', 'A stone lodges in the cystic duct; the gallbladder swells and reddens'],
    symptoms: ['Sudden pain under the right ribs', 'Pain spreading to the right shoulder', 'Pain after fatty meals', 'Nausea and vomiting', 'Fever (if infected)', 'Yellow skin or eyes (blocked bile duct)'],
    risks: ['Female sex', 'Age over 40', 'Obesity', 'Pregnancy', 'Rapid weight loss', 'Family history'],
    treatment: `Silent stones are usually left alone. Repeated attacks are treated by removing the gallbladder — usually by keyhole (laparoscopic) surgery, often with a same-day discharge. Stones in the bile duct can be removed with ERCP.`,
    facts: [['≈ 10–15%', 'Of adults have them'], ['≈ 80%', 'Never cause symptoms'], ['Cholesterol', 'Most common type'], ['Keyhole', 'Usual surgery']],
    pain: [[56, 108, 14, 'Severe pain under the right ribs, often after a fatty meal'], [27, 55, 8, 'Pain spreading to the right shoulder blade', 2]], painMax: 8,
    test: { n: 'Bilirubin', u: 'mg/dL', lo: 0.7, hi: 4.2, warn: 1.2, bad: 2, dp: 1, note: 'the yellow pigment in bile; it builds up in the blood when a stone blocks the bile duct' },
    loss: { bile: 0.85, digest: 0.35, liver: 0.15 },
    view: 'gall', cut: 'none' },
  cirrhosis: { name: 'Fatty Liver & Cirrhosis', short: 'Liver disease', c: '#e0a040', part: 'liver', where: 'Liver', tag: 'Long-term damage turns the liver to scar',
    stages: ['Fatty liver', 'Fibrosis', 'Cirrhosis'],
    overview: `Long-term liver injury — most often fatty liver disease linked to excess weight and diabetes, heavy alcohol use, or hepatitis B or C — first fills liver cells with fat, then inflames them. Scar tissue (fibrosis) builds up. In cirrhosis, bands of scar divide the liver into hard nodules, and it shrinks and stops working well.`,
    model: ['Fat builds up: the liver swells and turns pale yellow', 'Pale streaks of scar tissue spread through it', 'Cirrhosis: the surface turns knobbly and the liver shrinks'],
    symptoms: ['Often none at first', 'Tiredness', 'Yellow skin and eyes (jaundice)', 'Swollen belly and legs', 'Easy bruising', 'Confusion (late)'],
    risks: ['Heavy alcohol use', 'Obesity and type 2 diabetes', 'Hepatitis B or C', 'High cholesterol', 'Some medicines'],
    treatment: `Fatty liver can reverse completely with weight loss, exercise and avoiding alcohol. Treating hepatitis and stopping alcohol can halt scarring. Cirrhosis cannot be undone, so care focuses on complications; a liver transplant is an option for end-stage disease.`,
    facts: [['≈ 1 in 4', 'Adults have fatty liver'], ['Reversible', 'Before cirrhosis'], ['Nodules', 'Sign of cirrhosis'], ['Transplant', 'For liver failure']],
    pain: [[56, 106, 15, 'Dull ache or fullness under the right ribs'], [75, 146, 26, 'Swollen belly from fluid (ascites)', 2]], painMax: 3,
    test: { n: 'Albumin', u: 'g/dL', lo: 4.4, hi: 2.5, warn: 3.5, bad: 3, dp: 1, low: true, note: 'a protein made by the liver; levels fall as the liver fails' },
    loss: { liver: 0.9, bile: 0.55, digest: 0.3, absorb: 0.3 },
    view: 'liver', cut: 'none' },
  pancreatitis: { name: 'Acute Pancreatitis', short: 'Pancreatitis', c: '#ff8a3d', part: 'pancreas', where: 'Pancreas', tag: 'The pancreas starts digesting itself',
    stages: ['Mild', 'Moderate', 'Severe'],
    overview: `Normally the pancreas’s enzymes switch on only once they reach the intestine. In acute pancreatitis they activate inside the gland and start digesting it, causing swelling, inflammation and leaking fluid. The two most common causes are a gallstone blocking the duct and heavy alcohol use.`,
    model: ['The pancreas swells and turns angry red', 'Activated enzymes (orange haze) leak into the tissue around it', 'This view is from behind, where the pancreas lies'],
    symptoms: ['Severe upper-belly pain', 'Pain boring through to the back', 'Nausea and vomiting', 'Fever and fast heart rate', 'Tender, swollen belly'],
    risks: ['Gallstones', 'Heavy alcohol use', 'Very high triglycerides', 'Some medicines', 'After ERCP'],
    treatment: `Hospital care: fluids through a drip, pain relief and a short rest for the gut, then eating again as soon as it is tolerated. Most mild cases settle within a week. Treating the cause — removing gallstones or the gallbladder, stopping alcohol — prevents repeat attacks.`,
    facts: [['≈ 80%', 'Are mild'], ['Lipase', 'Key blood test'], ['Gallstones', 'Leading cause'], ['Back', 'Where pain spreads']],
    pain: [[75, 106, 16, 'Severe pain in the upper middle belly'], [75, 120, 9, 'Boring straight through to the back', 2]], painMax: 9,
    test: { n: 'Lipase', u: '× normal', lo: 0.5, hi: 12, warn: 1, bad: 3, dp: 1, note: 'a pancreatic enzyme that leaks into the blood; more than 3 times the upper limit of normal points to pancreatitis' },
    loss: { digest: 0.85, absorb: 0.5, bile: 0.25 },
    view: 'pancreas', cut: 'none' },
  appendicitis: { name: 'Appendicitis', short: 'Appendicitis', c: '#ff453a', part: 'appendix', where: 'Appendix', tag: 'The appendix becomes blocked and infected',
    stages: ['Early', 'Inflamed', 'Near rupture'],
    overview: `When the opening of the appendix gets blocked — by hard stool, swollen lymph tissue or, rarely, a tumor — bacteria multiply inside it. The appendix swells, becomes inflamed and fills with pus, and can burst within 48–72 hours, spreading infection through the belly (peritonitis).`,
    model: ['The appendix swells as it fills with pus', 'Its wall turns red and inflamed', 'On the body map, pain moves from the navel to the lower right belly'],
    symptoms: ['Pain starting around the navel', 'Pain moving to the lower right belly', 'Worse when moving or coughing', 'Loss of appetite', 'Nausea and vomiting', 'Low fever'],
    risks: ['Age 10–30', 'Family history', 'Can affect anyone'],
    treatment: `Usually an operation to remove the appendix (appendectomy), most often by keyhole surgery. Some mild cases can be treated with antibiotics alone. A burst appendix needs urgent surgery. Belly pain that keeps getting worse should always be checked.`,
    facts: [['≈ 1 in 13', 'Lifetime risk'], ['48–72 h', 'Before it may burst'], ['Keyhole', 'Usual surgery'], ['McBurney’s point', 'Classic tender spot']],
    pain: [[75, 133, 12, 'Vague pain around the navel', 1], [56, 157, 12, 'Sharp pain in the lower right belly (McBurney’s point)', 2]], painMax: 8,
    test: { n: 'White cells', u: '×10⁹/L', lo: 7, hi: 17, warn: 11, bad: 14, dp: 1, note: 'infection-fighting blood cells; they rise as the infection grows' },
    loss: { bowel: 0.5, digest: 0.25, absorb: 0.1 },
    view: 'cecum', cut: 'none' },
  crohns: { name: 'Crohn’s Disease', short: 'Crohn’s', c: '#bf5af2', part: 'ileum', where: 'Ileum & colon', tag: 'Patchy inflammation along the gut',
    stages: ['Mild', 'Moderate', 'Severe'],
    overview: `Crohn’s disease is a long-term inflammatory bowel disease (IBD) in which the immune system attacks the gut wall. It can affect anywhere from mouth to anus, but most often the end of the ileum and the colon. Inflamed patches are separated by healthy gut (“skip lesions”), and the inflammation runs through the whole thickness of the wall.`,
    model: ['The end of the ileum turns red and thickens', 'Separate inflamed patches appear along the colon — skip lesions', 'The thickened wall narrows the gut'],
    symptoms: ['Cramping belly pain, often lower right', 'Diarrhea', 'Weight loss', 'Tiredness', 'Mouth ulcers', 'Blood or mucus in stool'],
    risks: ['Family history', 'Smoking', 'Age 15–35', 'Living in industrialized countries'],
    treatment: `There is no cure, but medicines can calm flares and keep the disease quiet: short courses of steroids, immune-modulating drugs and biologic injections or infusions. Stopping smoking helps a lot. Some people need surgery to remove a narrowed section.`,
    facts: [['IBD', 'Type of disease'], ['Skip lesions', 'Patchy pattern'], ['Terminal ileum', 'Most common site'], ['Lifelong', 'With flares and calm spells']],
    pain: [[57, 154, 14, 'Cramping pain in the lower right belly'], [75, 134, 10, 'Cramps around the navel, worse after meals']], painMax: 6,
    test: { n: 'CRP', u: 'mg/L', lo: 2, hi: 70, warn: 10, bad: 30, dp: 0, note: 'C-reactive protein, a blood marker of inflammation that rises during a flare' },
    loss: { absorb: 0.75, bowel: 0.8, digest: 0.3 },
    view: 'crohn', cut: 'none' },
  crc: { name: 'Colorectal Cancer', short: 'Colon cancer', c: '#ff375f', part: 'sigmoid', where: 'Sigmoid colon', tag: 'A polyp slowly turns into a tumor',
    stages: ['Polyp', 'Early cancer', 'Advanced'],
    overview: `Most colorectal cancers start as a small, harmless growth on the lining — a polyp. Over about 10 years, some polyps pick up genetic changes and become cancer, which can grow through the wall, narrow the bowel and spread to lymph nodes and the liver. Found early, it is very treatable.`,
    model: ['A small polyp on a stalk grows from the inner lining of the sigmoid colon — the colon is shown opened', 'It becomes a broad tumor that bulges into the bowel and narrows it', 'Advanced: dark spots of spread (metastases) appear in the cut liver'],
    symptoms: ['Change in bowel habit', 'Blood in or on the stool', 'Belly pain or bloating', 'Unexplained weight loss', 'Tiredness from anemia'],
    risks: ['Age over 50', 'Family history', 'Red and processed meat', 'Low-fiber diet', 'Smoking and alcohol', 'Inflammatory bowel disease'],
    treatment: `Polyps can be removed during a colonoscopy, before they become cancer. Cancer is treated with surgery to remove the affected bowel, often with chemotherapy and sometimes radiotherapy. Screening from age 45–50 saves lives.`,
    facts: [['≈ 10 years', 'Polyp to cancer'], ['45–50', 'Screening starts'], ['≈ 90%', '5-year survival if caught early'], ['Liver', 'Most common spread']],
    pain: [[94, 157, 12, 'Cramps or bloating in the lower left belly', 2], [75, 180, 6, 'Bleeding from the bottom; a change in bowel habit']], painMax: 4,
    test: { n: 'CEA', u: 'ng/mL', lo: 1.5, hi: 30, warn: 3, bad: 5, dp: 1, note: 'a tumor marker in the blood, used mostly to follow treatment rather than to diagnose' },
    loss: { bowel: 0.75, absorb: 0.2, liver: 0.2 },
    view: 'crc', cut: 'open' },
};

const GROUPS = [
  ['Mouth & throat', ['mouth', 'teeth', 'salivary', 'pharynx']],
  ['Esophagus & stomach', ['esophagus', 'stomach']],
  ['Small intestine', ['duodenum', 'jejunum', 'ileum']],
  ['Liver, gallbladder & pancreas', ['liver', 'gallbladder', 'bileduct', 'pancreas']],
  ['Large intestine', ['cecum', 'appendix', 'ascending', 'transverse', 'descending', 'sigmoid', 'rectum', 'anus']],
  ['Supporting structures', ['diaphragm']],
];

const VIEWS = {
  hero: { p: [3.4, 1.5, 10.2], t: [0, 0.38, 0] },
  mouth: { p: [1.5, 2.8, 2.3], t: [0, 2.36, 0.12] },
  neck: { p: [2.3, 2.3, 2.4], t: [0, 2.0, -0.12] },
  esophagus: { p: [2.6, 1.7, 3.9], t: [0.06, 1.3, -0.1] },
  esoLow: { p: [1.9, 1.35, 3.3], t: [0.3, 0.72, 0] },
  diaphragm: { p: [2.6, 2.5, 4.6], t: [0, 0.75, 0] },
  stomach: { p: [1.8, 0.95, 3.4], t: [0.38, 0.32, 0.05] },
  liver: { p: [-2.2, 1.4, 3.7], t: [-0.3, 0.5, 0.1] },
  gall: { p: [-1.4, 0.15, 2.9], t: [-0.36, 0.28, 0.12] },
  pancreas: { p: [0.5, 0.35, -3.4], t: [0.18, 0.0, -0.15] },
  duodenum: { p: [-1.3, -0.1, -3.0], t: [-0.12, -0.15, -0.05] },
  small: { p: [1.1, -0.3, 4.4], t: [0.02, -0.92, 0.05] },
  crohn: { p: [-0.9, -0.4, 5.0], t: [-0.15, -0.85, 0] },
  colon: { p: [1.5, 0.1, 6.0], t: [0, -0.65, 0] },
  colonR: { p: [-2.7, -0.2, 3.4], t: [-0.75, -0.55, 0] },
  colonL: { p: [2.9, -0.2, 3.3], t: [0.85, -0.5, 0] },
  cecum: { p: [-1.9, -1.25, 2.8], t: [-0.66, -1.38, 0.05] },
  sigmoid: { p: [1.4, -1.25, 3.2], t: [0.42, -1.5, 0.05] },
  crc: { p: [0.98, -1.02, 1.85], t: [0.56, -1.48, 0.1] },
  rectum: { p: [2.9, -1.75, 0.5], t: [0.05, -1.85, -0.08] },
};

const LAYERS = [
  ['body', 'Body outline & diaphragm', '#9fb4d8', true], ['liver', 'Liver & gallbladder', '#c0573f', true],
  ['small', 'Small intestine', '#f6a58c', true], ['colon', 'Large intestine', '#c99472', true],
  ['food', 'Food journey', '#ffd60a', true], ['peri', 'Peristalsis (muscle waves)', '#ff9f0a', true], ['juices', 'Bile & pancreatic juice', '#7ed957', true],
];

Object.assign(ICONS.d, {
  gerd: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20c4.5-2 11.5-2 16 0"/><path d="M8.5 16V5.5M8.5 5.5 6 8M8.5 5.5 11 8M15.5 16V8.5M15.5 8.5 13 11M15.5 8.5 18 11"/></svg>',
  ulcer: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><ellipse cx="12" cy="12" rx="9" ry="5.5"/><ellipse cx="12" cy="12" rx="3.6" ry="2" fill="currentColor" opacity=".7"/></svg>',
  gallstones: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3.5c0 3 .9 4.6 2.8 6 2.8 2 5 3.8 5 7a4.8 4.8 0 0 1-9.6.2C7.2 13 8.4 9.5 9 3.5Z"/><circle cx="11.2" cy="16.4" r="1.6" fill="currentColor"/><circle cx="14.2" cy="14.2" r="1.1" fill="currentColor"/></svg>',
  cirrhosis: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2.8 9.5C5.5 5.8 15.5 4.6 21.2 6.4c-.8 5.4-6.2 10.8-11.4 11.3C5.8 18 2.6 13.6 2.8 9.5Z"/><circle cx="8.5" cy="11" r="1.2" fill="currentColor"/><circle cx="12.8" cy="9.6" r="1.2" fill="currentColor"/><circle cx="10.8" cy="14" r="1.2" fill="currentColor"/></svg>',
  pancreatitis: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 15.5c1.6-2.6 4.6-2.4 7.4-3.4 2.8-1 4.8-3.6 8.4-2.6 1.6.5 1.4 2.5-.2 2.9-3 .8-5.4 3-8.4 3.8-2.6.7-5.6 1.4-7.2-.7Z"/><path d="M7.5 9 6.6 6.5M12 8V5.2M16.4 6.6l1-2.4"/></svg>',
  appendicitis: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 3.5v6.5a4 4 0 0 0 4 4h2"/><path d="M10 14c0 3.2 1.6 6 4.6 6.5 2.2.3 3.4-1.4 2.6-3.2-1.2-2.6-4.2-2-5.2-4.6"/><path d="M19.5 4.5v4M19.5 11v.2"/></svg>',
  crohns: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6.5h12.5a3.2 3.2 0 0 1 0 6.4H8.5a3.2 3.2 0 0 0 0 6.4H21"/><circle cx="10" cy="6.5" r="1.7" fill="currentColor"/><circle cx="14" cy="19.3" r="1.7" fill="currentColor"/></svg>',
  crc: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M2.5 7.5h19M2.5 16.5h19"/><path d="M8.5 16.5c0-3.2 1.6-5.2 3.6-5.2s3.4 2 3.4 5.2" fill="currentColor" opacity=".7"/></svg>',
});


/* =====================================================================
   Building blocks
   ===================================================================== */
const gut = model;
const TIME = { value: 0 };
const PERI = { value: 1 }; // peristalsis on/off (eased)
const OPEN = { value: 0 }; // 0 = whole, 1 = every organ opened along its own midline

/* Tube along a curve with twist-free (parallel-transport) frames. One frame
   set can be shared by several meshes (one per part), so seams line up. */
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
/* rFn(t, angle) → radius; t is the curve parameter 0..1 (also stored as attribute aT) */
function tubeGeo(F, i0, i1, rFn, radial = 24) {
  const pos = [], at = [], side = [], idx = [], R = radial + 1, fw = new THREE.Vector3();
  for (let i = i0; i <= i1; i++) {
    const t = i / F.n, p = F.P[i], N = F.N[i], B = F.B[i], T = F.T[i];
    // "front" for this ring: the viewer's axis (z) with the tube's own direction removed
    fw.set(0, 0, 1).addScaledVector(T, -T.z);
    if (fw.lengthSq() < 0.04) fw.set(0, 1, 0).addScaledVector(T, -T.y);
    fw.normalize();
    const fn = N.dot(fw), fb = B.dot(fw);
    for (let j = 0; j <= radial; j++) {
      const a = j / radial * TAU, c = Math.cos(a), s = Math.sin(a), r = rFn(t, a);
      pos.push(p.x + r * (c * N.x + s * B.x), p.y + r * (c * N.y + s * B.y), p.z + r * (c * N.z + s * B.z)); at.push(t);
      side.push(c * fn + s * fb);
    }
  }
  for (let i = 0; i < i1 - i0; i++) for (let j = 0; j < radial; j++) { const a = i * R + j, b = a + 1, c = a + R, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aT', new THREE.Float32BufferAttribute(at, 1));
  g.setAttribute('aSide', new THREE.Float32BufferAttribute(side, 1));
  g.setIndex(idx); g.computeVertexNormals();
  const nr = g.attributes.normal, v = new THREE.Vector3(), w = new THREE.Vector3();
  for (let i = 0; i <= i1 - i0; i++) { // weld the normals along the seam
    v.fromBufferAttribute(nr, i * R); w.fromBufferAttribute(nr, i * R + radial); v.add(w).normalize();
    nr.setXYZ(i * R, v.x, v.y, v.z); nr.setXYZ(i * R + radial, v.x, v.y, v.z);
  }
  return g;
}
const capR = (t, len) => Math.sqrt(Math.max(0, 1 - (1 - Math.min(t / len, 1)) ** 2));
const idxOf = (F, t) => Math.round(clamp(t, 0, 1) * F.n);
function nearestI(F, p) { let best = 0, bd = 1e9; F.P.forEach((q, i) => { const d = q.distanceToSquared(p); if (d < bd) { bd = d; best = i; } }); return best; }
function withT(geo, t = 0.5) { geo.setAttribute('aT', new THREE.Float32BufferAttribute(new Float32Array(geo.attributes.position.count).fill(t), 1)); return geo; }
const ductGeo = (crv, r, segs = 50, radial = 10) => tubeGeo(tubeFrames(crv, segs), 0, segs, () => r, radial);
/* aSide for meshes that are not tubes: -1 at the back, +1 at the front of the mesh, measured in model space */
function setSideFromBox(mesh) {
  mesh.updateMatrix();
  const g = mesh.geometry, P = g.attributes.position, v = new THREE.Vector3(), zs = new Float32Array(P.count);
  let lo = 1e9, hi = -1e9;
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(mesh.matrix); zs[i] = v.z; lo = Math.min(lo, v.z); hi = Math.max(hi, v.z); }
  const c = (lo + hi) / 2, h = Math.max(1e-4, (hi - lo) / 2);
  for (let i = 0; i < P.count; i++) zs[i] = (zs[i] - c) / h;
  g.setAttribute('aSide', new THREE.BufferAttribute(zs, 1));
}
function smoothGeo(geo) { geo.deleteAttribute('uv'); geo.deleteAttribute('normal'); const g = mergeVertices(geo, 1e-5); g.computeVertexNormals(); return g; }

/* Gut material: wet tissue, lining color on the inside (back faces), a flat
   cut face for solid organs, and a shared inflammation effect along aT. */
/* Peristalsis: narrow rings of contraction that travel along each tube's aT.
   phase = aT * uPeriF - time * uPeriS  (uPeriF = tube length / wavelength, uPeriS = speed / wavelength) */
const GLSL_PERI = `
uniform float uTime, uPeri, uPeriF, uPeriS, uPeriA, uPeriLo, uPeriHi;
float periW(float t) {
  if (uPeriA <= 0.0) return 0.0;
  float w = pow(max(0.0, sin(6.2831853 * (t * uPeriF - uTime * uPeriS))), 6.0);
  return w * smoothstep(uPeriLo, uPeriLo + 0.06, t) * (1.0 - smoothstep(uPeriHi - 0.04, uPeriHi, t)) * uPeri;
}`;
const GLSL_INFL = `
uniform float uSwell, uInfA, uInfB, uInfAmt, uPatch;
float inflW(float t) {
  float w = smoothstep(uInfA - 0.025, uInfA + 0.005, t) * (1.0 - smoothstep(uInfB - 0.005, uInfB + 0.025, t));
  if (uPatch > 0.5) w *= smoothstep(0.58, 0.86, 0.5 + 0.5 * sin(t * 61.0) * cos(t * 17.0 + 1.3) + 0.22);
  return w;
}`;
function gutMat(color, { inner = null, cut = null, clip = CLIP_ALL, extra = {}, infl = '#e0182c' } = {}) {
  const base = new THREE.Color(color);
  const m = mat({ color: base, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.32, sheen: 0.22, sheenRoughness: 0.5,
    sheenColor: base.clone().lerp(new THREE.Color('#ffffff'), 0.2), side: THREE.DoubleSide, ...extra }, clip);
  const U = {
    uPeriF: { value: 0 }, uPeriS: { value: 0 }, uPeriA: { value: 0 }, uPeriLo: { value: 0 }, uPeriHi: { value: 1 },
    uSwell: { value: 0 }, uInfA: { value: 0 }, uInfB: { value: 1 }, uInfAmt: { value: 0 }, uPatch: { value: 0 }, uSolid: { value: cut ? 1 : 0 },
    uInner: { value: new THREE.Color(inner || color) }, uInfC: { value: new THREE.Color(infl) }, uCutC: { value: new THREE.Color(cut || color) },
  };
  m.userData.U = U;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U, { uTime: TIME, uOpen: OPEN, uPeri: PERI });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aT;\nattribute float aSide;\nvarying float vT;\nvarying float vSide;\nvarying float vPeri;' + GLSL_PERI + GLSL_INFL)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvT = aT;\nvSide = aSide;\nvPeri = periW(aT);\ntransformed -= objectNormal * uPeriA * vPeri;\ntransformed += objectNormal * uSwell * uInfAmt * inflW(aT);');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vT;\nvarying float vSide;\nvarying float vPeri;\nuniform float uSolid, uTime, uOpen;\nuniform vec3 uInner, uInfC, uCutC;' + GLSL_INFL)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
  if (vSide > 1.03 - 1.03 * uOpen) discard;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
  float iw = inflW(vT) * uInfAmt;
  if (!gl_FrontFacing) diffuseColor.rgb = uInner * (uSolid > 0.5 ? 1.0 : 0.9 + 0.1 * sin(vT * 400.0));
  diffuseColor.rgb = mix(diffuseColor.rgb, uInfC, iw * 0.72);
  diffuseColor.rgb *= 1.0 - 0.22 * vPeri; // the squeezing ring of muscle looks a little darker`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  totalEmissiveRadiance += uInfC * iw * (0.14 + 0.07 * sin(uTime * 3.0));`)
      .replace('#include <opaque_fragment>', `if (uSolid > 0.5 && !gl_FrontFacing) outgoingLight = mix(uCutC, uInfC, iw * 0.6) * (0.8 + 0.08 * sin(vT * 90.0 + vViewPosition.y * 40.0));
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'gut';
  return m;
}
/* Wave settings for one tube: its curve, wavelength and speed (model units), squeeze depth, active range of t */
function setPeri(mats, crv, wl, speed, amp, lo = 0, hi = 1) {
  const L = crv.getLength(); setU(mats, { uPeriF: L / wl, uPeriS: speed / wl, uPeriA: amp, uPeriLo: lo, uPeriHi: hi });
}
const setU = (mats, o) => mats.forEach(m => { const U = m.userData.U; for (const k in o) { if (U[k].value.isColor) U[k].value.set(o[k]); else U[k].value = o[k]; } });

/* Frosted glass shell: faint in the middle, brighter at the silhouette */
function shellMat(color, a0, a1) {
  const m = mat({ color, roughness: 0.35, transparent: true, depthWrite: false, side: THREE.FrontSide, envMapIntensity: 0.7 });
  m.onBeforeCompile = sh => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `
  float fr = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.4);
  diffuseColor.a = mix(${a0.toFixed(3)}, ${a1.toFixed(3)}, fr);
  outgoingLight += vec3(0.5, 0.65, 1.0) * fr * 0.22;
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `shell-${a0}-${a1}`;
  return m;
}


/* =====================================================================
   Body outline and diaphragm
   ===================================================================== */
const BODY_PROFILE = [[0, -2.32], [0.55, -2.27], [0.95, -2.02], [1.1, -1.62], [1.08, -1.1], [1.02, -0.5], [1.02, 0.1], [1.08, 0.7], [1.16, 1.25], [1.23, 1.6], [1.02, 1.84], [0.5, 1.97], [0.28, 2.03], [0.26, 2.2], [0.22, 2.32], [0, 2.36]];
const bodyGeo = new THREE.LatheGeometry(BODY_PROFILE.map(([r, y]) => new THREE.Vector2(r, y)), 72);
{
  const p = bodyGeo.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = smooth(1.75, 2.0, y); p.setZ(i, p.getZ(i) * lerp(0.62, 1.0, k) - 0.05 * k); }
  bodyGeo.computeVertexNormals();
}
const bodyMat = shellMat('#9fb4d8', 0.015, 0.2);
const bodyShell = new THREE.Mesh(bodyGeo, bodyMat); bodyShell.renderOrder = 20; gut.add(bodyShell); addLayer('body', bodyShell);
const head = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 44), bodyMat); head.position.set(0, 2.6, 0.03); head.scale.set(0.46, 0.58, 0.54); head.renderOrder = 20; gut.add(head); addLayer('body', head);

/* Diaphragm: a double dome, higher on the right (over the liver), lower at the back */
const DIA_A = 1.05, DIA_B = 0.62;
function diaY(x, z) {
  const rho2 = (x / DIA_A) ** 2 + (z / DIA_B) ** 2;
  return 0.5 + 0.5 * Math.pow(Math.max(0, 1 - rho2), 0.6) + 0.06 * Math.exp(-((x + 0.45) ** 2) / 0.1) + 0.02 * Math.exp(-((x - 0.45) ** 2) / 0.1) - 0.15 * smooth(0, -0.6, z);
}
const diaGeo = new THREE.RingGeometry(0.001, 1, 72, 26);
{
  const p = diaGeo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) * DIA_A, z = -p.getY(i) * DIA_B; p.setXYZ(i, x, diaY(x, z), z); }
  diaGeo.computeVertexNormals();
}
const diaMat = mat({ color: '#e0707c', transparent: true, opacity: 0.16, roughness: 0.5, clearcoat: 0.3, sheen: 0.4, sheenColor: new THREE.Color('#ffc0c8'), depthWrite: false, side: THREE.DoubleSide });
const diaphragm = new THREE.Mesh(diaGeo, diaMat); diaphragm.renderOrder = 8; gut.add(diaphragm); addPart('diaphragm', diaphragm, 'body');


/* =====================================================================
   Mouth: tongue, palate, teeth, salivary glands
   ===================================================================== */
const tongueMat = gutMat('#d05a64', { cut: '#b0404c', extra: { roughness: 0.6, sheen: 0.45 } });
const tongueGeo = smoothGeo(new THREE.SphereGeometry(1, 48, 32));
{
  const p = tongueGeo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i); let y = p.getY(i);
    if (y > 0) y *= 0.62 + 0.25 * (1 - Math.abs(x));             // flatter upper surface
    y -= 0.36 * Math.exp(-x * x / 0.05) * Math.max(0, y);         // midline groove
    y -= 0.25 * smooth(0.1, -1, z);                               // back of the tongue curves down
    p.setXYZ(i, x * 0.12, y * 0.075, z * 0.22);
  }
  tongueGeo.computeVertexNormals(); withT(tongueGeo);
}
const tongue = new THREE.Mesh(tongueGeo, tongueMat); tongue.position.set(0, 2.3, 0.13); gut.add(tongue); addPart('mouth', tongue);
const palateMat = gutMat('#e68c93', { inner: '#e2858c' });
const palate = new THREE.Mesh(withT(new THREE.SphereGeometry(1, 40, 14, 0, TAU, 0, Math.PI / 2)), palateMat);
palate.position.set(0, 2.39, 0.14); palate.scale.set(0.15, 0.06, 0.25); gut.add(palate); addPart('mouth', palate);

const toothMat = mat({ color: '#f4efe2', roughness: 0.22, clearcoat: 0.9, clearcoatRoughness: 0.12, sheen: 0.25, sheenColor: new THREE.Color('#ffffff') });
for (const yc of [2.372, 2.288]) {
  for (let i = 0; i < 14; i++) {
    const th = lerp(-1.3, 1.3, i / 13), k = Math.abs(th) / 1.3, w = lerp(0.015, 0.029, smooth(0.3, 0.8, k));
    const tooth = new THREE.Mesh(new THREE.CapsuleGeometry(w, 0.02 + 0.01 * (1 - k), 4, 10), toothMat);
    tooth.position.set(0.16 * Math.sin(th), yc, 0.11 + 0.3 * Math.cos(th));
    tooth.rotation.set(0, th, 0); tooth.scale.set(1, 1, lerp(0.55, 1, smooth(0.2, 0.7, k)));
    gut.add(tooth); addPart('teeth', tooth);
  }
}

const glandMat = gutMat('#e29e7c', { cut: '#cc8466', extra: { roughness: 0.55 } });
function gland(c, r, seed) {
  const g = withT(smoothGeo(lumpy(new THREE.IcosahedronGeometry(1, 4), 0.09, seed)));
  const m = new THREE.Mesh(g, glandMat); m.position.set(...c); m.scale.set(...r); gut.add(m); addPart('salivary', m); return m;
}
for (const sx of [-1, 1]) {
  gland([0.36 * sx, 2.45, -0.02], [0.065, 0.13, 0.1], 3 + sx);       // parotid
  gland([0.2 * sx, 2.2, 0.16], [0.07, 0.05, 0.085], 6 + sx);         // submandibular
  gland([0.08 * sx, 2.255, 0.32], [0.026, 0.02, 0.06], 9 + sx);      // sublingual
  const duct = curve([[0.33 * sx, 2.43, 0.08], [0.26 * sx, 2.41, 0.17], [0.17 * sx, 2.38, 0.22]]);
  const d = new THREE.Mesh(ductGeo(duct, 0.011, 20, 8), glandMat); gut.add(d); addPart('salivary', d);
}


/* =====================================================================
   Pharynx and esophagus: one curve, two parts
   ===================================================================== */
const upperCurve = curve([[0, 2.52, -0.06], [0, 2.38, -0.1], [0, 2.2, -0.13], [0, 2.0, -0.15], [0, 1.8, -0.165], [0, 1.5, -0.18], [0.04, 1.1, -0.18], [0.14, 0.86, -0.13], [0.3, 0.7, -0.08], [0.48, 0.6, -0.04]]);
const UF = tubeFrames(upperCurve, 220);
const PHX_END = nearestI(UF, V3(0, 1.93, -0.155));
const upperR = t => { const tp = PHX_END / UF.n; return t < tp ? lerp(0.085, 0.058, smooth(0, tp, t)) : 0.055 + 0.012 * smooth(0.8, 0.97, t); };
const pharynxMat = gutMat('#d6707a', { inner: '#b84c5a' }), esoMat = gutMat('#cf6068', { inner: '#b4404e', infl: '#ff2a1a' });
const pharynx = new THREE.Mesh(tubeGeo(UF, 0, PHX_END, t => upperR(t), 28), pharynxMat); gut.add(pharynx); addPart('pharynx', pharynx);
const esophagus = new THREE.Mesh(tubeGeo(UF, PHX_END, UF.n, (t, a) => upperR(t) * (1 + 0.04 * Math.cos(a * 6)), 28), esoMat); gut.add(esophagus); addPart('esophagus', esophagus);


/* =====================================================================
   Stomach: a J-shaped bag (closed fundus) narrowing to the pylorus
   ===================================================================== */
const stomachCurve = curve([[0.6, 0.79, -0.12], [0.72, 0.6, -0.04], [0.72, 0.35, 0.06], [0.6, 0.12, 0.14], [0.38, -0.02, 0.2], [0.12, 0.0, 0.2], [-0.06, 0.08, 0.16]]);
const SF = tubeFrames(stomachCurve, 220);
const stomachBase = t => lerp(0.3, 0.07, smooth(0.38, 1.0, t)) * capR(t, 0.14);
const stomachR = (t, a) => stomachBase(t) * (1 + 0.035 * Math.sin(a * 13 + t * 9) * smooth(0.12, 0.3, t) * (1 - smooth(0.85, 1, t)));
const stomachMat = gutMat('#de7a68', { inner: '#b53a48' });
const stomach = new THREE.Mesh(tubeGeo(SF, 0, SF.n, stomachR, 40), stomachMat); gut.add(stomach); addPart('stomach', stomach);
const pylorus = new THREE.Mesh(withT(new THREE.TorusGeometry(0.072, 0.02, 12, 36), 1), stomachMat);
pylorus.position.copy(SF.P[SF.n - 4]); pylorus.lookAt(SF.P[SF.n - 4].clone().add(SF.T[SF.n - 4])); gut.add(pylorus); addPart('stomach', pylorus);

/* Peptic ulcer: a crater on the back wall (decals inside and out) */
function ulcerTexture() {
  const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d');
  const gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  gr.addColorStop(0, 'rgba(70,16,14,1)'); gr.addColorStop(0.28, 'rgba(120,32,24,1)'); gr.addColorStop(0.42, 'rgba(226,206,140,1)');
  gr.addColorStop(0.56, 'rgba(200,40,40,1)'); gr.addColorStop(0.8, 'rgba(220,60,60,.55)'); gr.addColorStop(1, 'rgba(220,60,60,0)');
  g.fillStyle = gr; g.fillRect(0, 0, S, S); return canvasTex(cv);
}
const ulcerMat = new THREE.MeshStandardMaterial({ map: ulcerTexture(), transparent: true, depthWrite: false, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -4, side: THREE.DoubleSide });
ulcerMat.clippingPlanes = CLIP_ALL;
const ULC_I = idxOf(SF, 0.56), ULC_DIR = V3(-0.45, 0.4, -0.8);
ULC_DIR.addScaledVector(SF.T[ULC_I], -ULC_DIR.dot(SF.T[ULC_I])).normalize();
const ULC_P = SF.P[ULC_I].clone().addScaledVector(ULC_DIR, stomachBase(ULC_I / SF.n));
const ulcers = [1, -1].map(side => {
  const m = new THREE.Mesh(new THREE.CircleGeometry(1, 48), ulcerMat);
  m.position.copy(ULC_P).addScaledVector(ULC_DIR, 0.006 * side); m.lookAt(m.position.clone().addScaledVector(ULC_DIR, side));
  m.visible = false; m.renderOrder = 4; gut.add(m); return m;
});


/* =====================================================================
   Duodenum (C-loop) and pancreas
   ===================================================================== */
const duoCurve = curve([[-0.06, 0.08, 0.16], [-0.24, 0.09, 0.1], [-0.37, 0.0, 0.02], [-0.41, -0.22, -0.01], [-0.33, -0.41, -0.04], [-0.08, -0.46, -0.08], [0.16, -0.4, -0.1], [0.28, -0.24, -0.1]]);
const DF = tubeFrames(duoCurve, 160);
const duoMat = gutMat('#e39a6c', { inner: '#c05a5c' });
const duodenum = new THREE.Mesh(tubeGeo(DF, 0, DF.n, t => (0.072 + 0.014 * (1 - smooth(0, 0.12, t))) * (1 + 0.03 * Math.cos(t * 160)), 26), duoMat);
gut.add(duodenum); addPart('duodenum', duodenum);
const AMPULLA = V3(-0.38, -0.2, -0.03);

const pancCurve = curve([[-0.25, -0.32, -0.06], [-0.24, -0.12, -0.02], [-0.08, -0.04, -0.1], [0.15, 0.02, -0.2], [0.42, 0.1, -0.25], [0.7, 0.22, -0.3]]);
const PF = tubeFrames(pancCurve, 140);
const pancR = (t, a) => lerp(0.12, 0.075, smooth(0.25, 0.5, t)) * lerp(1, 0.75, smooth(0.7, 1, t)) * capR(t, 0.08) * capR(1 - t, 0.06)
  * (1 + 0.07 * Math.sin(a * 7 + t * 40) * Math.sin(t * 57 + a * 3));
const pancMat = gutMat('#e8b468', { cut: '#d89a52', extra: { roughness: 0.58 }, infl: '#ff3a1a' });
const pancreas = new THREE.Mesh(tubeGeo(PF, 0, PF.n, pancR, 28), pancMat); gut.add(pancreas); addPart('pancreas', pancreas);
const pancDuctCurve = curve([...[1, 0.85, 0.7, 0.55, 0.4, 0.3].map(t => pancCurve.getPointAt(t)), V3(-0.3, -0.17, -0.05), AMPULLA]);
const pancDuct = new THREE.Mesh(ductGeo(pancDuctCurve, 0.012, 60, 8), gutMat('#f7dca0')); gut.add(pancDuct); addPart('pancreas', pancDuct);


/* =====================================================================
   Liver: a wedge under the right dome of the diaphragm
   ===================================================================== */
const liverTop = X => 0.93 - 0.32 * (X + 0.45) ** 2;
const liverThick = X => lerp(0.92, 0.12, smooth(-0.85, 0.5, X));
const liverDepth = X => lerp(0.42, 0.22, smooth(-0.6, 0.5, X));
const liverZc = X => lerp(0.0, 0.2, smooth(-0.5, 0.5, X));
const liverGeo = smoothGeo(new THREE.SphereGeometry(1, 110, 72));
{
  const p = liverGeo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const sx = p.getX(i), q = Math.sqrt(Math.max(1e-6, 1 - sx * sx));
    const ny = p.getY(i) / q, nz = p.getZ(i) / q;                       // direction around the cross-section
    const prof = Math.pow(Math.max(0, 1 - Math.abs(sx) ** 3), 1 / 3);  // blunt, rounded ends
    const X = lerp(-0.98, 0.5, (sx + 1) / 2);
    const th = liverThick(X) * (0.8 + 0.2 * (1 - Math.max(0, nz)) + 0.1 * Math.max(0, -nz));
    const top = liverTop(X) + 0.03 * nz;
    let y = top - th / 2 + ny * prof * th / 2;
    y += 0.05 * Math.exp(-(((X + 0.12) / 0.06) ** 2)) * Math.max(0, nz) * Math.max(0, -ny);  // notch between the lobes
    y += 0.05 * (1 - ny * ny) * Math.max(0, -ny) * smooth(-0.9, -0.2, X);                    // hollow underside
    const z = liverZc(X) + nz * prof * liverDepth(X);
    const n = 0.008 * Math.sin(X * 9 + 1) * Math.sin(y * 11 + 2) * Math.sin(z * 8);
    p.setXYZ(i, X + n, y + n, z + n);
  }
  liverGeo.computeVertexNormals(); withT(liverGeo);
}
{
  const p = liverGeo.attributes.position, side = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i); side[i] = (p.getZ(i) - liverZc(x)) / liverDepth(x); }
  liverGeo.setAttribute('aSide', new THREE.BufferAttribute(side, 1));
}
const LV_P0 = liverGeo.attributes.position.array.slice(), LV_N0 = liverGeo.attributes.normal.array.slice();
liverGeo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(LV_P0.length).fill(1), 3));
const LIVER_C = V3(-0.35, 0.55, 0.05);
const liverMat = gutMat('#7a2a1e', { cut: '#6a2218', extra: { vertexColors: true, roughness: 0.38, clearcoat: 0.55, sheen: 0.35 } });
const liver = new THREE.Mesh(liverGeo, liverMat); gut.add(liver); addPart('liver', liver, 'liver');
const nodAt = (x, y, z) => Math.pow(Math.abs(Math.sin(x * 27 + 1.3) * Math.sin(y * 29 + 0.4) * Math.sin(z * 26 + 2.1)), 0.6);
const fibAt = (x, y, z) => Math.exp(-((Math.sin(x * 11 + Math.sin(z * 7) * 2) + Math.sin(y * 13 + x * 4)) ** 2) * 6);

/* Liver metastases (advanced colorectal cancer): dark nodules just behind the cut plane */
const metMat = gutMat('#4a2a2e', { cut: '#3d2228' });
const mets = [[-0.72, 0.6, 0.01, 0.06], [-0.46, 0.45, -0.02, 0.07], [-0.2, 0.72, 0.0, 0.05], [-0.62, 0.8, -0.04, 0.045], [0.05, 0.6, 0.06, 0.04]].map(([x, y, z, r]) => {
  const m = new THREE.Mesh(withT(smoothGeo(lumpy(new THREE.IcosahedronGeometry(1, 3), 0.12, x * 9))), metMat);
  m.position.set(x, y, z); m.userData.r = r; m.scale.setScalar(0.001); m.visible = false; gut.add(m); addLayer('liver', m); return m;
});


/* =====================================================================
   Gallbladder and bile ducts
   ===================================================================== */
const gbCurve = curve([[-0.5, 0.2, 0.36], [-0.45, 0.28, 0.28], [-0.4, 0.36, 0.19], [-0.36, 0.42, 0.12]]);
const GF = tubeFrames(gbCurve, 80);
const gbR = t => 0.085 * capR(t, 0.22) * lerp(1, 0.38, smooth(0.45, 1, t));
const gbMat = gutMat('#5aa53e', { cut: '#3f7f2a', infl: '#ff3a1a', extra: { transparent: true, roughness: 0.3, clearcoat: 0.8 } });
const gallbladder = new THREE.Mesh(tubeGeo(GF, 0, GF.n, gbR, 32), gbMat); gallbladder.renderOrder = 6; gut.add(gallbladder); addPart('gallbladder', gallbladder, 'liver');
const ductMat = gutMat('#8ccf4d', { infl: '#ff3a1a' });
const CYSTIC = curve([[-0.36, 0.42, 0.12], [-0.32, 0.46, 0.07], [-0.28, 0.43, 0.02], [-0.27, 0.38, 0.0]]);
const HEPATIC = curve([[-0.32, 0.6, 0.0], [-0.29, 0.5, 0.0], [-0.27, 0.38, 0.0]]);
const CBD = curve([[-0.27, 0.38, 0.0], [-0.28, 0.22, -0.04], [-0.31, 0.06, -0.08], [-0.34, -0.08, -0.07], [-0.36, -0.16, -0.05], AMPULLA]);
for (const [c, r] of [[CYSTIC, 0.016], [HEPATIC, 0.02], [CBD, 0.022]]) { const d = new THREE.Mesh(ductGeo(c, r), ductMat); gut.add(d); addPart('bileduct', d, 'liver'); }

/* Gallstones */
const stoneMat = mat({ color: '#c9a24a', roughness: 0.55, clearcoat: 0.6, clearcoatRoughness: 0.3, emissive: '#3a2a08', emissiveIntensity: 0.4 });
const STONES = [[0.12, 0.034, 0.3, 0.0], [0.2, 0.03, -0.4, 0.05], [0.28, 0.027, 1.6, 0.12], [0.36, 0.024, -1.2, 0.22], [0.16, 0.022, 2.6, 0.32], [0.44, 0.02, 0.8, 0.42], [0.25, 0.02, -2.3, 0.5]].map(([t, r, a, on], i) => {
  const i0 = idxOf(GF, t), off = Math.max(0, Math.min(gbR(t) - r - 0.006, 0.035));
  const p = GF.P[i0].clone().addScaledVector(GF.N[i0], off * Math.cos(a)).addScaledVector(GF.B[i0], off * Math.sin(a));
  const m = new THREE.Mesh(lumpy(new THREE.IcosahedronGeometry(1, 2), 0.12, i * 3 + 1), stoneMat);
  m.position.copy(p); m.userData = { r, on }; m.scale.setScalar(0.001); m.visible = false; gut.add(m); addLayer('liver', m); return m;
});
const ductStone = new THREE.Mesh(lumpy(new THREE.IcosahedronGeometry(1, 2), 0.1, 17), stoneMat);
ductStone.position.copy(CYSTIC.getPointAt(0.2)); ductStone.visible = false; gut.add(ductStone); addLayer('liver', ductStone);


/* =====================================================================
   Small intestine: jejunum and ileum coiled in rows in the belly
   ===================================================================== */
function smallPath() {
  const pts = [V3(0.28, -0.24, -0.1), V3(0.4, -0.36, 0.0)];
  const rows = [-0.64, -0.8, -0.96, -1.12, -1.28], XL = -0.5, XR = 0.6, H = 0.08;
  rows.forEach((y0, i) => {
    const dir = i % 2 ? 1 : -1, xa = dir < 0 ? XR : XL, xb = dir < 0 ? XL : XR, n = 26;
    for (let k = 0; k <= n; k++) {
      const s = k / n, x = lerp(xa, xb, s) + 0.03 * Math.sin(s * 17 + i);
      pts.push(V3(x, y0 + 0.016 * Math.sin(s * 13 + i * 2.1), 0.06 + 0.16 * Math.sin(s * TAU * 2.1 + i * 1.9)));
    }
    if (i < rows.length - 1) pts.push(V3(xb + dir * 0.075, y0 - H, 0.06 + 0.16 * Math.sin(TAU * 2.1 + i * 1.9) * 0.6));
  });
  pts.push(V3(-0.6, -1.22, 0.06), V3(-0.68, -1.2, 0.06));
  return pts;
}
const smallCurve = curve(smallPath());
const IF = tubeFrames(smallCurve, 1500);
const JEJ_END = Math.round(IF.n * 0.4);
const smallR = t => 0.068 * (1 + 0.025 * Math.cos(t * 2600)) * (t < 0.4 ? 1.05 : lerp(1, 0.92, smooth(0.4, 1, t)));
const jejMat = gutMat('#e3826f', { inner: '#c24f5a' }), ileMat = gutMat('#d97c6e', { inner: '#bd4e5a' });
const jejunum = new THREE.Mesh(tubeGeo(IF, 0, JEJ_END, smallR, 18), jejMat); gut.add(jejunum); addPart('jejunum', jejunum, 'small');
const ileum = new THREE.Mesh(tubeGeo(IF, JEJ_END, IF.n, smallR, 18), ileMat); gut.add(ileum); addPart('ileum', ileum, 'small');


/* =====================================================================
   Large intestine: cecum → colon → rectum → anal canal, with haustra
   ===================================================================== */
const COLON_PTS = [[-0.8, -1.42, 0.06], [-0.82, -1.2, 0.05], [-0.84, -0.8, 0.02], [-0.84, -0.35, 0.0], [-0.8, 0.02, 0.06], [-0.62, 0.08, 0.2], [-0.38, -0.3, 0.36],
  [0.0, -0.46, 0.38], [0.38, -0.32, 0.36], [0.66, -0.04, 0.16], [0.9, -0.02, -0.2], [0.9, -0.3, -0.1], [0.9, -0.7, -0.06], [0.86, -1.08, 0.0],
  [0.72, -1.42, 0.12], [0.45, -1.52, 0.22], [0.22, -1.45, 0.16], [0.1, -1.6, 0.0], [0.04, -1.74, -0.17], [0.0, -1.94, -0.14], [0.0, -2.07, -0.03], [0.0, -2.2, 0.02]];
const colonCurve = curve(COLON_PTS);
const CF = tubeFrames(colonCurve, 900);
const cI = k => nearestI(CF, V3(...COLON_PTS[k]));
const SEG = { cecum: cI(1), ascending: cI(4), transverse: cI(10), descending: cI(13), sigmoid: cI(17), rectum: cI(20) }; // end index of each part
const segT = k => SEG[k] / CF.n;
const COLON_LEN = colonCurve.getLength();
const COLON_RK = [[0, 0.16], [segT('cecum'), 0.15], [segT('ascending'), 0.135], [segT('transverse'), 0.125], [segT('descending'), 0.115], [segT('sigmoid') - 0.03, 0.105], [segT('sigmoid') + 0.03, 0.14], [segT('rectum') - 0.02, 0.13], [segT('rectum') + 0.03, 0.05], [1, 0.045]];
function colonBase(t) {
  let r = COLON_RK[0][1];
  for (let i = 1; i < COLON_RK.length; i++) if (t >= COLON_RK[i - 1][0]) r = lerp(COLON_RK[i - 1][1], COLON_RK[i][1], smooth(COLON_RK[i - 1][0], COLON_RK[i][0], t));
  return r * capR(t, 0.025);
}
const colonR = (t, a) => {
  const L = t * COLON_LEN, h = (0.5 + 0.5 * Math.cos(L * TAU / 0.13)) ** 1.5;
  const taenia = 1 - Math.pow(0.5 + 0.5 * Math.cos(a * 3 + 0.4), 10);
  const hw = 1 - smooth(segT('sigmoid'), segT('sigmoid') + 0.03, t);
  return colonBase(t) * (0.93 + 0.13 * h * taenia * hw - 0.05 * (1 - taenia) * hw);
};
const COLON_KEYS = ['cecum', 'ascending', 'transverse', 'descending', 'sigmoid', 'rectum', 'anus'];
const COLON_C = { cecum: '#c48a62', ascending: '#c0865e', transverse: '#c68c64', descending: '#bb825c', sigmoid: '#b47a58', rectum: '#a86e54', anus: '#9c644e' };
const colonMats = {};
COLON_KEYS.forEach((k, i) => {
  const i0 = i === 0 ? 0 : SEG[COLON_KEYS[i - 1]], i1 = k === 'anus' ? CF.n : SEG[k];
  colonMats[k] = gutMat(COLON_C[k], { inner: '#a8505a' });
  const m = new THREE.Mesh(tubeGeo(CF, i0, i1, colonR, 30), colonMats[k]); gut.add(m); addPart(k, m, 'colon');
});
const sphincter = new THREE.Mesh(withT(new THREE.TorusGeometry(0.06, 0.024, 14, 40), 1), colonMats.anus);
sphincter.position.copy(CF.P[CF.n - 8]); sphincter.lookAt(CF.P[CF.n - 8].clone().add(CF.T[CF.n - 8])); gut.add(sphincter); addPart('anus', sphincter, 'colon');

/* Appendix hangs from the base of the cecum */
const appCurve = curve([[-0.74, -1.4, 0.0], [-0.69, -1.52, 0.02], [-0.61, -1.61, 0.08], [-0.5, -1.63, 0.15]]);
const AF = tubeFrames(appCurve, 50);
const appMat = gutMat('#cf8a64', { inner: '#a8505a', infl: '#ff2a1a' });
const appendix = new THREE.Mesh(tubeGeo(AF, 0, AF.n, t => 0.03 * capR(1 - t, 0.15), 18), appMat); gut.add(appendix); addPart('appendix', appendix, 'colon');
const COLON_ALL = Object.values(colonMats);

/* Colorectal polyp → tumor: grows from the lining of the back wall into the lumen of the
   sigmoid colon. It sits in the back half, so it stays whole and in view when Opened. */
const TUM_I = Math.round(lerp(SEG.descending, SEG.sigmoid, 0.45));
const TUM_DIR = V3(0, 0, -1); TUM_DIR.addScaledVector(CF.T[TUM_I], -TUM_DIR.dot(CF.T[TUM_I])).normalize(); // back wall, outward
const tumorMat = gutMat('#7c1c3c', { cut: '#5a1428', extra: { roughness: 0.75, clearcoat: 0.15, sheen: 0.1, emissive: new THREE.Color('#3a0616'), emissiveIntensity: 0.6 } });
const backSide = g => { g.setAttribute('aSide', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(-1), 1)); return g; };
const tumor = new THREE.Mesh(backSide(withT(smoothGeo(lumpy(new THREE.IcosahedronGeometry(1, 5), 0.26, 4)))), tumorMat);
const stalkGeo = backSide(withT(new THREE.CylinderGeometry(0.45, 0.7, 1, 14, 1, true)));
stalkGeo.translate(0, 0.5, 0); // base at the wall, growing along +y
const tumorStalk = new THREE.Mesh(stalkGeo, tumorMat);
tumorStalk.quaternion.setFromUnitVectors(V3(0, 1, 0), TUM_DIR.clone().negate());
tumor.visible = tumorStalk.visible = false; gut.add(tumor, tumorStalk); addLayer('colon', tumor); addLayer('colon', tumorStalk);


/* Peristalsis per tube: fast single waves down the esophagus, churning waves over the lower stomach,
   short quick waves in the small intestine and slow, gentle waves in the colon */
setPeri([pharynxMat, esoMat], upperCurve, 1.1, 0.75, 0.032, 0.2, 0.99);
setPeri([stomachMat], stomachCurve, 0.5, 0.16, 0.045, 0.35, 0.97);
setPeri([duoMat], duoCurve, 0.3, 0.22, 0.03);
setPeri([jejMat, ileMat], smallCurve, 0.38, 0.3, 0.03);
setPeri(COLON_ALL, colonCurve, 0.75, 0.1, 0.042, 0.02, 0.9);

/* Every gut-shader mesh that is not a tube is opened through the middle of its own depth */
gut.children.forEach(o => { if (o.isMesh && o.material.userData && o.material.userData.U && !o.geometry.attributes.aSide) setSideFromBox(o); });


/* =====================================================================
   Particles: the meal's journey, bile and pancreatic juice, disease effects
   ===================================================================== */
function pointCloud(n, size, layer) {
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const m = new THREE.PointsMaterial({ size, map: DOT, vertexColors: true, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const p = new THREE.Points(g, m); p.frustumCulled = false; p.renderOrder = 30; gut.add(p); if (layer) addLayer(layer, p);
  return { p, pos, col, n, g };
}
/* A route is a list of legs; each leg is evenly spaced points with a duration and two colors */
function route(legs) {
  let T = 0; const L = legs.map(l => { const o = { ...l, t0: T }; T += l.dur; return o; });
  return { legs: L, total: T };
}
const _c = new THREE.Color(), _c2 = new THREE.Color();
function routeAt(R, tau, outP, outC) {
  tau = ((tau % R.total) + R.total) % R.total;
  let leg = R.legs[R.legs.length - 1];
  for (const l of R.legs) if (tau < l.t0 + l.dur) { leg = l; break; }
  const f = clamp((tau - leg.t0) / leg.dur, 0, 1), x = f * (leg.pts.length - 1), i = Math.min(Math.floor(x), leg.pts.length - 2);
  outP.lerpVectors(leg.pts[i], leg.pts[i + 1], x - i);
  outC.set(leg.c0).lerp(_c2.set(leg.c1), f);
  return f;
}
const pathPts = (pts, n) => curve(pts).getSpacedPoints(n);
const fromCurve = (crv, t0, t1, n) => Array.from({ length: n + 1 }, (_, i) => crv.getPointAt(lerp(t0, t1, i / n)));
const MEAL = route([
  { pts: pathPts([[0, 2.31, 0.4], [0, 2.36, 0.24], [0, 2.37, 0.06], [0, 2.32, -0.08], [0, 2.2, -0.13]], 40), dur: 2.6, c0: '#ffb347', c1: '#ffb347' },
  { pts: fromCurve(upperCurve, 0.28, 1, 80), dur: 1.5, c0: '#ffb347', c1: '#ffc65a' },
  { pts: pathPts([[0.48, 0.6, -0.04], [0.62, 0.56, 0.0], [0.68, 0.36, 0.06], [0.56, 0.2, 0.1], [0.67, 0.44, 0.03], [0.57, 0.14, 0.13], [0.38, 0.02, 0.19], [0.13, 0.02, 0.2], [-0.06, 0.08, 0.16]], 120), dur: 7, c0: '#ffd45e', c1: '#f3e48c' },
  { pts: fromCurve(duoCurve, 0, 1, 60), dur: 1.8, c0: '#eeea80', c1: '#d9ec6e' },
  { pts: fromCurve(smallCurve, 0, 1, 500), dur: 9, c0: '#d9ec6e', c1: '#b4c254' },
  { pts: fromCurve(colonCurve, 0.03, 1, 400), dur: 11, c0: '#c49a52', c1: '#8a5a30' },
]);
const food = pointCloud(34, 0.075, 'food');
const BILE = route([{ pts: fromCurve(HEPATIC, 0, 1, 20).concat(fromCurve(CBD, 0, 1, 50)), dur: 4.2, c0: '#9be15d', c1: '#7fd44a' }]);
const BILE_GB = route([{ pts: fromCurve(CYSTIC, 0, 1, 20).concat(fromCurve(CBD, 0, 1, 50)), dur: 3.6, c0: '#b6f27a', c1: '#7fd44a' }]);
const PANC = route([{ pts: fromCurve(pancDuctCurve, 0, 1, 70), dur: 4.6, c0: '#64d2ff', c1: '#4ab8f0' }]);
const juices = pointCloud(40, 0.05, 'juices');
const fx = pointCloud(110, 0.055, null);
const frac = v => v - Math.floor(v);
const FX_SEED = Array.from({ length: fx.n }, (_, i) => [frac(Math.sin(i * 12.9898) * 43758.5453), frac(Math.sin(i * 78.233) * 12543.123), frac(Math.sin(i * 39.425) * 24634.633)]);


/* =====================================================================
   Labels
   ===================================================================== */
const LABEL_DEFS = [
  { k: 'mouth', p: [-0.02, 2.33, 0.34], mid: true, left: true },
  { minor: true, k: 'teeth', p: [0.16, 2.37, 0.25] },
  { k: 'salivary', p: [0.42, 2.5, 0.02] },
  { minor: true, k: 'pharynx', p: [0, 2.12, -0.22], left: true },
  { k: 'esophagus', p: [0.03, 1.38, -0.14] },
  { k: 'diaphragm', p: [-0.72, 0.9, 0.08], layer: 'body', left: true },
  { k: 'liver', p: [-0.82, 0.46, 0.4], layer: 'liver', left: true },
  { k: 'gallbladder', p: [-0.52, 0.18, 0.42], layer: 'liver', left: true },
  { minor: true, k: 'bileduct', p: [-0.29, 0.22, -0.02], layer: 'liver', left: true },
  { k: 'stomach', p: [0.98, 0.42, 0.1] },
  { minor: true, k: 'pancreas', p: [0.62, 0.21, -0.32] },
  { mid: true, k: 'duodenum', p: [-0.48, -0.24, 0.0], left: true },
  { k: 'jejunum', p: [0.45, -0.82, 0.24], layer: 'small' },
  { k: 'ileum', p: [0.1, -1.27, 0.24], layer: 'small' },
  { k: 'ascending', p: [-0.98, -0.6, 0.06], layer: 'colon', left: true },
  { k: 'transverse', p: [0.0, -0.47, 0.52], layer: 'colon' },
  { k: 'descending', p: [1.02, -0.3, -0.06], layer: 'colon' },
  { mid: true, k: 'cecum', p: [-0.96, -1.34, 0.08], layer: 'colon', left: true },
  { minor: true, k: 'appendix', p: [-0.48, -1.66, 0.17], layer: 'colon' },
  { k: 'sigmoid', p: [0.76, -1.33, 0.2], layer: 'colon' },
  { mid: true, k: 'rectum', p: [0.18, -1.85, -0.2], layer: 'colon' },
  { minor: true, k: 'anus', p: [0.05, -2.22, 0.06], layer: 'colon' },
];


/* =====================================================================
   Disease effects (3D)
   ===================================================================== */
const LV_BASE = new THREE.Color('#7a2a1e'), LV_FAT = new THREE.Color('#d6a868'), LV_CIRR = new THREE.Color('#a7743c');
let liverApplied = -1;
function updateLiver(s) {
  if (Math.abs(s - liverApplied) < 0.004) return; liverApplied = s;
  const fat = smooth(0, 0.42, s) * (1 - 0.45 * smooth(0.6, 1, s)), fib = smooth(0.3, 0.7, s), nod = smooth(0.55, 0.95, s);
  const sc = 1 + 0.06 * fat - 0.13 * nod;
  liverMat.color.copy(LV_BASE).lerp(LV_FAT, fat).lerp(LV_CIRR, nod * 0.7);
  liverMat.userData.U.uCutC.value.set('#6a2218').lerp(LV_FAT, fat * 0.8).lerp(LV_CIRR, nod * 0.6);
  const P = liverGeo.attributes.position, C = liverGeo.attributes.color;
  for (let i = 0; i < P.count; i++) {
    const x = LV_P0[i * 3], y = LV_P0[i * 3 + 1], z = LV_P0[i * 3 + 2];
    const b = nodAt(x, y, z), d = nod * (0.026 * b - 0.012), f = fibAt(x, y, z) * fib * (1 - 0.5 * nod);
    P.setXYZ(i, LIVER_C.x + (x - LIVER_C.x) * sc + LV_N0[i * 3] * d, LIVER_C.y + (y - LIVER_C.y) * sc + LV_N0[i * 3 + 1] * d, LIVER_C.z + (z - LIVER_C.z) * sc + LV_N0[i * 3 + 2] * d);
    const k = (1 - 0.4 * nod * (1 - b)) * (1 + 0.55 * f);
    C.setXYZ(i, k, k * (1 + 0.08 * f), k * (1 + 0.15 * f));
  }
  P.needsUpdate = true; C.needsUpdate = true; liverGeo.computeVertexNormals();
}
function updateDiseaseVisuals() {
  const g = sev.gerd, u = sev.ulcer, gs = sev.gallstones, ci = sev.cirrhosis, pa = sev.pancreatitis, ap = sev.appendicitis, cr = sev.crohns, cc = sev.crc;

  setU([esoMat], { uInfA: 0.72, uInfB: 1.1, uInfAmt: g * 0.95, uSwell: 0.006 });
  setU([stomachMat], { uInfA: 0.46, uInfB: 0.66, uInfAmt: u * 0.55, uSwell: 0 });
  ulcers.forEach(m => { m.visible = u > 0.01; m.scale.setScalar(0.02 + 0.07 * smooth(0, 0.8, u)); });

  // gallstones: the gallbladder turns see-through, stones grow, one lodges in the cystic duct
  const see = smooth(0, 0.15, gs);
  gbMat.opacity = 1 - 0.58 * see; gbMat.depthWrite = see < 0.05;
  setU([gbMat], { uInfA: 0, uInfB: 1, uInfAmt: smooth(0.62, 1, gs), uSwell: 0.022 });
  STONES.forEach(m => { const k = smooth(m.userData.on, m.userData.on + 0.25, gs); m.visible = k > 0.01; m.scale.setScalar(Math.max(0.001, m.userData.r * k)); });
  const ds = smooth(0.55, 0.75, gs); ductStone.visible = ds > 0.01; ductStone.scale.setScalar(Math.max(0.001, 0.024 * ds));
  setU([ductMat], { uInfA: 0, uInfB: 1, uInfAmt: 0.6 * smooth(0.7, 1, gs), uSwell: 0.004 });

  updateLiver(ci);
  setU([pancMat], { uInfA: 0, uInfB: 1, uInfAmt: pa, uSwell: 0.035 });
  setU([appMat], { uInfA: 0, uInfB: 1, uInfAmt: ap, uSwell: 0.03 });

  // Crohn's: terminal ileum plus patchy colon; colorectal cancer: redness around the tumor
  setU([ileMat], { uInfA: 0.82, uInfB: 1.1, uInfAmt: cr, uSwell: 0.016 });
  setU([jejMat], { uInfA: 0.3, uInfB: 0.4, uInfAmt: cr * 0.7, uSwell: 0.01, uPatch: 1 });
  if (cr > 0.001) setU(COLON_ALL, { uInfA: 0.04, uInfB: 0.8, uInfAmt: cr * 0.9, uSwell: 0.012, uPatch: 1 });
  else {
    const tt = TUM_I / CF.n; setU(COLON_ALL, { uInfA: tt - 0.025, uInfB: tt + 0.025, uInfAmt: cc * 0.6, uSwell: 0.004, uPatch: 0 });
    if (ap > 0.001) setU([colonMats.cecum], { uInfA: 0, uInfB: 0.03, uInfAmt: ap * 0.5, uSwell: 0 });
  }
  tumor.visible = cc > 0.01; if (!tumor.visible) tumorStalk.visible = false;
  if (tumor.visible) {
    // early: a small polyp on a stalk; later: a broad tumor that fills and narrows the bowel
    const rr = colonBase(TUM_I / CF.n), r = lerp(0.022, 0.068, smooth(0.2, 0.8, cc));
    const stalk = 0.03 * (1 - smooth(0.3, 0.6, cc)), wall = rr * 0.93;
    tumor.position.copy(CF.P[TUM_I]).addScaledVector(TUM_DIR, wall - stalk - r * lerp(0.85, 0.55, smooth(0.4, 0.9, cc)));
    tumor.scale.set(r * lerp(1, 1.5, smooth(0.4, 0.9, cc)), r * lerp(1, 1.35, smooth(0.4, 0.9, cc)), r);
    tumor.quaternion.copy(tumorStalk.quaternion);
    tumorStalk.visible = stalk > 0.002;
    if (tumorStalk.visible) { tumorStalk.position.copy(CF.P[TUM_I]).addScaledVector(TUM_DIR, wall + 0.004); tumorStalk.scale.set(r * 0.45, stalk + r * 0.5, r * 0.45); }
  }
  const mk = smooth(0.66, 0.95, cc);
  mets.forEach(m => { m.visible = mk > 0.01; m.scale.setScalar(Math.max(0.001, m.userData.r * mk)); });
}

/* Particles each frame */
const _p = new THREE.Vector3();
const ULC_E1 = V3(0, 1, 0).cross(ULC_DIR).normalize(), ULC_E2 = ULC_DIR.clone().cross(ULC_E1);
function updateParticles(time) {
  // the meal
  for (let i = 0; i < food.n; i++) {
    const tau = time + i * MEAL.total / food.n + 0.37 * Math.sin(i * 7.1);
    routeAt(MEAL, tau, _p, _c);
    const ft = frac(tau / MEAL.total), fade = smooth(0, 0.03, ft) * (1 - smooth(0.985, 1, ft));
    const wob = 0.016 * Math.sin(time * 5 + i * 3.1);
    food.pos.set([_p.x + wob, _p.y + 0.6 * wob, _p.z - wob], i * 3);
    food.col.set([_c.r * fade, _c.g * fade, _c.b * fade], i * 3);
  }
  food.g.attributes.position.needsUpdate = true; food.g.attributes.color.needsUpdate = true;

  // bile (held back by a stone in the duct) and pancreatic juice
  const block = smooth(0.55, 0.8, sev.gallstones);
  for (let i = 0; i < juices.n; i++) {
    let R, tau, k = 1;
    if (i < 14) { R = BILE; tau = time * (1 - 0.6 * block) + i * R.total / 14; }
    else if (i < 22) { R = BILE_GB; tau = time + (i - 14) * R.total / 8; k = 1 - block; }
    else { R = PANC; tau = time * (1 - 0.5 * sev.pancreatitis) + (i - 22) * R.total / 18; }
    const f = routeAt(R, tau, _p, _c), fade = smooth(0, 0.08, f) * (1 - smooth(0.9, 1, f)) * k;
    juices.pos.set([_p.x, _p.y, _p.z], i * 3); juices.col.set([_c.r * fade, _c.g * fade, _c.b * fade], i * 3);
  }
  juices.g.attributes.position.needsUpdate = true; juices.g.attributes.color.needsUpdate = true;

  // disease effects: reflux acid, H. pylori, leaking pancreatic enzymes
  const g = sev.gerd, u = sev.ulcer, pa = sev.pancreatitis;
  for (let i = 0; i < fx.n; i++) {
    const [a, b, c] = FX_SEED[i]; let x = 0, y = 0, z = 0, r = 0, gg = 0, bb = 0;
    if (g > 0.01 && i < 40) {
      const ph = frac(time * 0.35 + a), t = 1 - ph * 0.42 * g;
      upperCurve.getPointAt(clamp(t, 0, 1), _p);
      x = _p.x + 0.03 * Math.sin(b * 40 + time * 3); y = _p.y; z = _p.z + 0.03 * Math.cos(c * 40 + time * 3);
      const k = g * Math.sin(Math.PI * ph); r = 0.75 * k; gg = 0.95 * k; bb = 0.12 * k;
    } else if (u > 0.01 && i >= 40 && i < 72) {
      const ang = a * TAU + time * 0.2, rad = 0.03 + 0.12 * b;
      _p.copy(ULC_P).addScaledVector(ULC_E1, rad * Math.cos(ang)).addScaledVector(ULC_E2, rad * Math.sin(ang)).addScaledVector(ULC_DIR, -0.02);
      x = _p.x; y = _p.y; z = _p.z;
      const k = smooth(0, 0.4, u) * (0.6 + 0.4 * Math.sin(time * 4 + i)); r = 1 * k; gg = 0.35 * k; bb = 0.75 * k;
    } else if (pa > 0.01 && i >= 72) {
      pancCurve.getPointAt(a, _p);
      const ang = b * TAU + time * 0.4, rad = 0.12 + 0.14 * c * (0.6 + 0.4 * Math.sin(time * 1.3 + i));
      x = _p.x + rad * Math.cos(ang) * 0.6; y = _p.y + rad * Math.sin(ang); z = _p.z + rad * Math.cos(ang * 1.3);
      const k = pa * (0.5 + 0.5 * Math.sin(time * 2 + i * 1.7)); r = 1 * k; gg = 0.45 * k; bb = 0.08 * k;
    }
    fx.pos.set([x, y, z], i * 3); fx.col.set([r, gg, bb], i * 3);
  }
  fx.g.attributes.position.needsUpdate = true; fx.g.attributes.color.needsUpdate = true;
}


/* =====================================================================
   Condition panel: where it hurts, a key test, jobs of digestion
   ===================================================================== */
const testVal = (D, s) => D.test.lo + (D.test.hi - D.test.lo) * Math.pow(s, 1.15);
const testCls = (T, v) => T.low ? (v <= T.bad ? 'bad' : v < T.warn ? 'warn' : '') : (v >= T.bad ? 'bad' : v > T.warn ? 'warn' : '');
const fmtV = (T, v) => v.toFixed(T.dp);
const jobs = (D, s) => JOBS.map(([k]) => 1 - (D.loss[k] || 0) * s);
const digestPct = (D, s) => { const a = jobs(D, s); return Math.round(a.reduce((x, y) => x + y, 0) / a.length * 100); };
const spotW = (sp, s) => sp[4] === 1 ? 1 - smooth(0.3, 0.7, s) : sp[4] === 2 ? smooth(0.3, 0.7, s) : 1;
const PAIN_MODE = ['', 'Early', 'Later'];
let panelOn = false, painCv = null, panelAt = 0;

function drawPain(cv, D, s, time) {
  const g = cv.getContext('2d'), W = 150, H = 190;
  g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, W, H);
  g.lineJoin = 'round'; g.lineCap = 'round';
  // silhouette, front view (the patient's right is on the viewer's left)
  g.fillStyle = 'rgba(255,255,255,.045)'; g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 1.2;
  g.beginPath(); g.ellipse(75, 20, 12.5, 15, 0, 0, TAU); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(68, 34); g.lineTo(68, 41); g.quadraticCurveTo(34, 43, 25, 56); g.quadraticCurveTo(29, 82, 31, 102);
  g.quadraticCurveTo(35, 122, 31, 150); g.quadraticCurveTo(28, 170, 36, 186); g.lineTo(114, 186); g.quadraticCurveTo(122, 170, 119, 150);
  g.quadraticCurveTo(115, 122, 119, 102); g.quadraticCurveTo(121, 82, 125, 56); g.quadraticCurveTo(116, 43, 82, 41); g.lineTo(82, 34); g.closePath(); g.fill(); g.stroke();
  // rib margin, navel and the nine belly regions
  g.strokeStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.moveTo(40, 96); g.quadraticCurveTo(75, 72, 110, 96); g.stroke();
  g.setLineDash([2.5, 3]); g.strokeStyle = 'rgba(255,255,255,.14)';
  g.beginPath(); g.moveTo(59, 92); g.lineTo(59, 182); g.moveTo(91, 92); g.lineTo(91, 182); g.moveTo(34, 120); g.lineTo(116, 120); g.moveTo(33, 152); g.lineTo(117, 152); g.stroke();
  g.setLineDash([]); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.arc(75, 136, 1.6, 0, TAU); g.fill();
  g.font = '600 9px -apple-system, system-ui, sans-serif'; g.fillStyle = 'rgba(255,255,255,.38)'; g.textAlign = 'center';
  g.fillText('R', 12, 182); g.fillText('L', 138, 182);
  // pain spots
  if (s > 0.01) {
    const c = new THREE.Color(D.c), rgb = `${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)}`;
    g.globalCompositeOperation = 'lighter';
    D.pain.forEach((sp, i) => {
      const a = spotW(sp, s) * (0.3 + 0.7 * s); if (a < 0.02) return;
      const pr = sp[2] * (0.75 + 0.35 * s) * (1 + 0.1 * Math.sin(time * 4 + i * 1.7));
      const gr = g.createRadialGradient(sp[0], sp[1], 0, sp[0], sp[1], pr * 1.5);
      gr.addColorStop(0, `rgba(255,255,255,${0.75 * a})`); gr.addColorStop(0.25, `rgba(${rgb},${0.9 * a})`); gr.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = gr; g.beginPath(); g.arc(sp[0], sp[1], pr * 1.5, 0, TAU); g.fill();
    });
    g.globalCompositeOperation = 'source-over';
  }
}
function diseaseExtras(D) {
  const T = D.test;
  return `
      <div class="sec"><h3>Where it hurts · Key test</h3><div class="box">
        <div class="vitals"><div><b id="vTest">–</b><span>${T.n}</span></div><div><b id="vPain">–</b><span>Pain level</span></div><div><b id="vFn">–</b><span>Digestion</span></div></div>
        <div class="pain-wrap"><canvas id="painCv" width="300" height="380" aria-label="Body map showing where ${esc(D.short)} hurts"></canvas>
          <div class="pain-list">${D.pain.map(sp => `<div><i style="--lc:${D.c}"></i><span>${sp[4] ? `<b>${PAIN_MODE[sp[4]]}:</b> ` : ''}${sp[3]}</span></div>`).join('')}</div></div>
        <div class="callout">${ICONS.info}<span><b>${T.n}</b> — ${T.note}. Healthy: about ${fmtV(T, T.lo)} ${T.u}.</span></div>
      </div></div>
      <div class="sec"><h3>Jobs of digestion</h3><div class="box">
        <div class="abil" id="abil">${JOBS.map(([, n]) => `<div class="abil-row"><span>${n}</span><div class="abil-bar"><i style="--c:${D.c};width:100%"></i></div><em>100%</em></div>`).join('')}</div>
        <div class="abil-legend"><span><i style="--lc:${D.c}"></i>${D.short}</span><span><i style="--lc:rgba(255,255,255,.2)"></i>Healthy = 100%</span></div>
      </div></div>`;
}
function updatePanel() {
  if (!panelOn) return;
  const D = DISEASES[state.disease], s = state.mode === 'disease' ? state.severity : 0, T = D.test, v = testVal(D, s);
  const vt = $('#vTest'); vt.innerHTML = `${fmtV(T, v)}<small>${T.u}</small>`; vt.className = testCls(T, v);
  const pain = Math.round(D.painMax * Math.min(1, s * 1.15)), vp = $('#vPain'); vp.innerHTML = `${pain}<small>/ 10</small>`; vp.className = pain >= 7 ? 'bad' : pain >= 4 ? 'warn' : '';
  const f = digestPct(D, s), vf = $('#vFn'); vf.innerHTML = `${f}<small>%</small>`; vf.className = f < 70 ? 'bad' : f < 88 ? 'warn' : '';
  const a = jobs(D, s);
  $$('#abil .abil-row').forEach((r, i) => { const p = Math.round(a[i] * 100); $('i', r).style.width = p + '%'; $('em', r).textContent = p + '%'; });
}
function diseaseMount() { panelOn = true; painCv = $('#painCv'); updatePanel(); }
function diseaseSync() { updatePanel(); }
function diseaseLeave() { panelOn = false; painCv = null; }
function hudMetric(D) {
  const T = D.test, v = testVal(D, state.mode === 'disease' ? state.severity : 0), cls = testCls(T, v);
  return `<span class="iop ${cls === 'bad' ? 'high' : cls}">${T.n} ${fmtV(T, v)} ${T.u}</span>`;
}


/* =====================================================================
   Which layers to reveal when a part or condition opens
   ===================================================================== */
const PART_LAYERS = { liver: ['liver'], gallbladder: ['liver'], bileduct: ['liver', 'juices'], pancreas: ['juices'], jejunum: ['small'], ileum: ['small'], diaphragm: ['body'] };
COLON_KEYS.concat('appendix').forEach(k => { PART_LAYERS[k] = ['colon']; });
for (const k in PART_LAYERS) PARTS[k].layers = PART_LAYERS[k];
const D_LAYERS = { gallstones: ['liver', 'juices'], cirrhosis: ['liver'], pancreatitis: ['juices'], appendicitis: ['colon'], crohns: ['small', 'colon'], crc: ['colon', 'liver'] };
for (const k in D_LAYERS) DISEASES[k].layers = D_LAYERS[k];


/* =====================================================================
   Kit hooks
   ===================================================================== */
const TRIP = {
  mouth: { v: 'mouth', part: 'mouth', note: '<b>Mouth</b> · 5–30 seconds. Teeth grind the food and saliva starts digesting starch.' },
  esophagus: { v: 'esophagus', part: 'esophagus', note: '<b>Esophagus</b> · about 8 seconds. Waves of muscle push each swallow down to the stomach.' },
  stomach: { v: 'stomach', part: 'stomach', note: '<b>Stomach</b> · 2–4 hours. Acid and churning turn food into a soupy chyme.' },
  small: { v: 'small', part: 'jejunum', note: '<b>Small intestine</b> · 2–6 hours. Enzymes and bile finish digestion and nutrients are absorbed.' },
  large: { v: 'colon', part: 'transverse', note: '<b>Large intestine</b> · 10–59 hours. Water is absorbed and stool forms.' },
};
const TRIP_DEFAULT = 'The glowing dots are a meal moving through. Tap a stop to fly there and see how long food stays.';
function setTrip(k) {
  state.trip = k;
  $$('#tripChips button').forEach(b => b.classList.toggle('on', b.dataset.t === k));
  $('#tripNote').innerHTML = k ? TRIP[k].note : TRIP_DEFAULT;
  if (!k) return;
  const T = TRIP[k];
  setLayer('food', true); if (k === 'small') setLayer('small', true); if (k === 'large') setLayer('colon', true);
  setCut('none'); flyTo(T.v);
  flash.key = T.part; flash.color.set('#ffd60a'); flash.until = performance.now() + 1800;
}
function labelHidden() { return false; }
function onLayer() {}
function organHighlight() {}
function organInit() {
  $$('#tripChips button').forEach(b => b.addEventListener('click', () => setTrip(state.trip === b.dataset.t ? null : b.dataset.t)));
}
function organFrame(dt, time) {
  TIME.value = time;
  OPEN.value += ((state.cut === 'open' ? 1 : 0) - OPEN.value) * (1 - Math.exp(-dt * 4));
  PERI.value += ((state.layers.peri ? 1 : 0) - PERI.value) * (1 - Math.exp(-dt * 3));
  if (Math.abs(OPEN.value - (state.cut === 'open' ? 1 : 0)) < 0.002) OPEN.value = state.cut === 'open' ? 1 : 0;
  updateDiseaseVisuals();
  updateParticles(time);
  if (panelOn && painCv) {
    drawPain(painCv, DISEASES[state.disease], state.mode === 'disease' ? state.severity : 0, time);
    if (time - panelAt > 0.15) { panelAt = time; updatePanel(); }
  }
}
