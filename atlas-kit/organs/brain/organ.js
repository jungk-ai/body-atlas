/* =====================================================================
   Brain Atlas — organ module for the Atlas kit (see atlas-kit/README.md)
   Frame: +x = the patient's left, +y = up, +z = forward (1 unit ≈ 5 cm)
   ===================================================================== */
const CONFIG = {
  id: 'brain', heroView: 'hero', introCut: 'none', resetCut: 'none', quizCut: 'none',
  defaultDisease: 'stroke', glass: ['skull'], minorDist: 5.2,
  quizPool: ['frontal', 'parietal', 'temporal', 'occipital', 'motor', 'sensory', 'cerebellum', 'pons', 'medulla', 'cord', 'corpus', 'thalamus', 'hippocampus', 'ventricles', 'pituitary', 'basal'],
  quizLayers: ['cortex', 'deep', 'hind'],
  conditionGroups: [
    ['Blood supply & injury', ['stroke', 'concussion', 'tumor']],
    ['Nerve cells wearing out', ['alzheimers', 'parkinsons', 'ms']],
    ['Electrical storms', ['epilepsy']],
  ],
  state: { task: null },
};
const CUTS = { none: {}, section: { x: 0 }, slice: { z: -0.16 } };


/* ---------- Content ---------- */
const PARTS = {
  frontal: { name: 'Frontal Lobe', group: 'Cerebrum · Lobes', c: '#4f9dff', tag: 'Planning, decisions and personality', layers: ['lobes'], related: 'tumor',
    about: `The largest lobe, filling the front of each half of the brain behind the forehead. It runs back to the central sulcus, the deep groove that separates it from the parietal lobe, and down to the lateral (Sylvian) fissure above the temporal lobe.`,
    fn: `The “control centre”: planning, decision-making, attention, self-control, problem-solving and personality. Its back strip, the primary motor cortex, starts voluntary movement, and Broca’s area (usually on the left) produces speech.`,
    clin: `Frontal damage — from injury, stroke, tumour or dementia — can change personality and judgment, or cause weakness on the opposite side of the body. It is the last part of the brain to mature, in the mid-20s.`,
    facts: [['≈ 1/3', 'Of the cortex'], ['Mid-20s', 'When it finishes maturing'], ['Broca’s', 'Speech area (left)'], ['Opposite', 'Side of the body it moves']],
    view: 'frontal', cut: null },
  parietal: { name: 'Parietal Lobe', group: 'Cerebrum · Lobes', c: '#ffd60a', tag: 'Touch, body sense and space', layers: ['lobes'],
    about: `The top-back part of each hemisphere, between the central sulcus in front and the occipital lobe behind. Its front strip is the primary somatosensory cortex.`,
    fn: `Receives touch, temperature, pain and position sense from the body and builds a map of where you are in space. It helps with reading, maths, judging distances and combining what you see with how you move.`,
    clin: `Right parietal damage can cause “neglect”, where a person ignores the left side of space — even eating only the right half of a plate. Left parietal damage can affect reading, writing and calculation.`,
    facts: [['Touch map', 'Somatosensory cortex'], ['Space', 'Where things are'], ['Neglect', 'Sign of right-side damage'], ['Opposite', 'Side of the body it feels']],
    view: 'parietal', cut: null },
  temporal: { name: 'Temporal Lobe', group: 'Cerebrum · Lobes', c: '#30d158', tag: 'Hearing, memory and language', layers: ['lobes'], related: 'epilepsy',
    about: `The lower side of each hemisphere, behind the temples, separated from the frontal and parietal lobes by the lateral (Sylvian) fissure. The hippocampus and amygdala are tucked inside its inner (medial) side.`,
    fn: `Processes sound (primary auditory cortex), understands language (Wernicke’s area, usually left), recognises faces and objects, and — with the hippocampus — stores new memories and links them with emotion.`,
    clin: `The temporal lobe is the most common place for seizures to start in adults. Damage can cause memory loss, trouble understanding speech, or difficulty recognising faces.`,
    facts: [['Hearing', 'Auditory cortex'], ['Memory', 'With the hippocampus'], ['Faces', 'Recognition'], ['#1', 'Seizure origin in adults']],
    view: 'temporal', cut: null },
  occipital: { name: 'Occipital Lobe', group: 'Cerebrum · Lobes', c: '#ff6b81', tag: 'The brain’s vision centre', layers: ['lobes'],
    about: `The smallest lobe, at the very back of the brain above the cerebellum. The primary visual cortex lines the calcarine fissure on its inner surface.`,
    fn: `Receives signals from the eyes (via the thalamus) and decodes them into shape, colour, motion and depth. The left occipital lobe sees the right half of the world, and the right lobe the left half.`,
    clin: `Damage — often from a stroke of the posterior cerebral artery — causes loss of the same half of vision in both eyes (homonymous hemianopia). A blow to the back of the head can make you “see stars”.`,
    facts: [['Vision', 'Primary visual cortex'], ['Opposite', 'Half of the visual field'], ['V1', 'First stop for sight'], ['30+', 'Visual areas in total']],
    view: 'occipital', cut: null },
  motor: { name: 'Primary Motor Cortex', group: 'Cerebrum · Key areas', c: '#ff9f0a', tag: 'Starts voluntary movement', layers: ['lobes'], related: 'stroke',
    about: `A strip of cortex (the precentral gyrus) at the back edge of the frontal lobe, just in front of the central sulcus. Its cells form a map of the body — the “motor homunculus” — with huge areas for the hands, lips and tongue.`,
    fn: `Sends commands down the corticospinal tract, through the brainstem and spinal cord, to the muscles. The tract crosses over in the medulla, so the left motor cortex moves the right side of the body.`,
    clin: `A stroke here causes weakness or paralysis on the opposite side of the body (hemiparesis). Mapping this strip helps surgeons avoid it during brain surgery.`,
    facts: [['Opposite', 'Side it controls'], ['Hands & face', 'Biggest areas on the map'], ['Medulla', 'Where the pathway crosses'], ['≈ 1 m', 'Longest nerve cells to the legs']],
    view: 'top', cut: null },
  sensory: { name: 'Primary Somatosensory Cortex', group: 'Cerebrum · Key areas', c: '#64d2ff', tag: 'Feels touch, pain and position', layers: ['lobes'],
    about: `The strip of cortex (the postcentral gyrus) at the front of the parietal lobe, just behind the central sulcus, mirroring the motor strip in front of it.`,
    fn: `Receives touch, pressure, vibration, temperature, pain and joint position from the opposite side of the body, relayed through the thalamus. Like the motor cortex, it holds a body map with big areas for the fingers and lips.`,
    clin: `Damage causes numbness or loss of position sense on the opposite side. “Phantom limb” sensations after amputation come partly from this map reorganising.`,
    facts: [['Opposite', 'Side it feels'], ['Thalamus', 'Relays the signals'], ['Fingertips', 'Most sensitive area'], ['Homunculus', 'Its body map']],
    view: 'top', cut: null },
  auditory: { name: 'Primary Auditory Cortex', group: 'Cerebrum · Key areas', c: '#5ee6c9', tag: 'Where sound is first heard', layers: ['lobes'],
    about: `A patch on the upper surface of the temporal lobe, tucked into the lateral (Sylvian) fissure (Heschl’s gyrus).`,
    fn: `Receives sound signals from both ears via the brainstem and thalamus. Different pitches map to different places along it, just as they do along the cochlea.`,
    clin: `Because each ear sends signals to both sides, damage to one auditory cortex rarely causes deafness — but it can make it hard to locate sounds or follow speech in noise.`,
    facts: [['Both ears', 'Feed each side'], ['Pitch map', 'Low to high'], ['Heschl’s', 'Gyrus'], ['Temporal', 'Lobe']],
    view: 'temporal', cut: null },
  broca: { name: 'Broca’s Area', group: 'Cerebrum · Key areas', c: '#bf5af2', tag: 'Producing speech', layers: ['lobes'], related: 'stroke',
    about: `A region of the left frontal lobe (in most people), just in front of the motor areas for the face and mouth. Named after Paul Broca, who described it in 1861.`,
    fn: `Plans the movements needed for speech and helps build grammatical sentences. It is linked to Wernicke’s area by a bundle of fibres called the arcuate fasciculus.`,
    clin: `Damage causes Broca’s (expressive) aphasia: the person understands well but speaks slowly, with great effort, in short phrases.`,
    facts: [['Left', 'Side in ≈ 95% of right-handers'], ['1861', 'Described'], ['Speech', 'Production'], ['Aphasia', 'When damaged']],
    view: 'lateral', cut: null },
  wernicke: { name: 'Wernicke’s Area', group: 'Cerebrum · Key areas', c: '#ff7ad9', tag: 'Understanding language', layers: ['lobes'],
    about: `A region at the back of the left temporal lobe (in most people), where it meets the parietal lobe, next to the auditory cortex.`,
    fn: `Makes sense of spoken and written words and chooses the right words when we speak.`,
    clin: `Damage causes Wernicke’s (receptive) aphasia: speech flows easily but makes little sense, and the person has trouble understanding others.`,
    facts: [['Left', 'Side in most people'], ['Meaning', 'Of words'], ['1874', 'Described'], ['Fluent', 'But muddled speech when damaged']],
    view: 'lateral', cut: null },
  corpus: { name: 'Corpus Callosum', group: 'Cerebrum · Key areas', c: '#f2e8dc', tag: 'The bridge between the hemispheres', related: 'ms',
    about: `A thick, C-shaped band of white matter at the bottom of the deep groove between the two hemispheres. It is about 10 cm long and holds roughly 200 million nerve fibres.`,
    fn: `Lets the left and right halves of the brain share information, so both sides of the body and both halves of what you see work together.`,
    clin: `It is often damaged in multiple sclerosis. Rarely, it is surgically cut to stop severe seizures spreading — producing the famous “split-brain” effects.`,
    facts: [['≈ 200 M', 'Nerve fibres'], ['≈ 10 cm', 'Long'], ['White', 'Matter'], ['Split-brain', 'If it is cut']],
    view: 'medial', cut: 'section' },
  thalamus: { name: 'Thalamus', group: 'Deep brain', c: '#a78bfa', tag: 'The brain’s relay station',
    about: `Two egg-shaped masses of grey matter deep in the centre of the brain, one on each side of the thin third ventricle.`,
    fn: `Almost every sense (except smell) passes through the thalamus on its way to the cortex. It also helps control alertness, sleep and attention.`,
    clin: `A small stroke in the thalamus can cause numbness of one whole side of the body, and sometimes long-lasting pain.`,
    facts: [['2', 'One per side'], ['All senses', 'Except smell'], ['Sleep', 'And alertness'], ['Relay', 'To the cortex']],
    view: 'medial', cut: 'section', layers: ['deep'] },
  hypothalamus: { name: 'Hypothalamus', group: 'Deep brain', c: '#f472b6', tag: 'Controls hunger, temperature and hormones',
    about: `A small region, about the size of an almond, just below the thalamus and above the pituitary gland, which hangs from it on a thin stalk.`,
    fn: `Keeps the body in balance: body temperature, hunger and thirst, sleep cycles and the stress response. It controls the pituitary gland, linking the nervous system to the hormone system.`,
    clin: `Problems here can disturb temperature, appetite, sleep and growth or puberty.`,
    facts: [['≈ 4 g', 'Weight'], ['Almond', 'Size'], ['Hormones', 'Via the pituitary'], ['Thermostat', 'Of the body']],
    view: 'medial', cut: 'section', layers: ['deep'] },
  pineal: { name: 'Pineal Gland', group: 'Deep brain', c: '#e9b872', tag: 'Makes melatonin, the sleep hormone',
    about: `A tiny pine-cone-shaped gland in the middle of the brain, tucked behind the thalamus and just above the midbrain. With the thalamus and hypothalamus it is part of the diencephalon.`,
    fn: `Releases melatonin when it gets dark, helping to set the body’s daily sleep–wake rhythm (the body clock).`,
    clin: `It often collects specks of calcium with age, which show up on X-rays and scans. Rarely, a tumour here can block the flow of fluid in the brain.`,
    facts: [['≈ 8 mm', 'Long'], ['Melatonin', 'Hormone'], ['Night', 'When it is most active'], ['1', 'In the midline']],
    view: 'medial', cut: 'section', layers: ['deep'] },
  pituitary: { name: 'Pituitary Gland', group: 'Deep brain', c: '#fb7185', tag: 'The “master gland”',
    about: `A pea-sized gland hanging from the hypothalamus by a thin stalk, sitting in a bony pocket (the sella turcica) at the base of the skull.`,
    fn: `Releases hormones that control growth, the thyroid, the adrenal glands, reproduction and the body’s water balance.`,
    clin: `Pituitary tumours are usually benign but can upset hormone levels or press on the nearby optic chiasm, causing loss of side vision.`,
    facts: [['Pea', 'Size'], ['≈ 0.5 g', 'Weight'], ['8+', 'Hormones'], ['Optic chiasm', 'Just above it']],
    view: 'medial', cut: 'section', layers: ['deep'] },
  basal: { name: 'Basal Ganglia', group: 'Deep brain', c: '#f59e6b', tag: 'Smooth, well-chosen movement', related: 'parkinsons',
    about: `Clusters of grey matter deep in each hemisphere: the curved caudate nucleus, which follows the ventricle, and the lens-shaped putamen and globus pallidus.`,
    fn: `Work with the cortex and the substantia nigra to start wanted movements, stop unwanted ones and form habits. They rely on the chemical messenger dopamine.`,
    clin: `Parkinson’s disease (too little dopamine) and Huntington’s disease both affect the basal ganglia, causing movement problems.`,
    facts: [['Dopamine', 'Key messenger'], ['Caudate', 'C-shaped'], ['Putamen', 'Lens-shaped'], ['Habits', 'Help form them']],
    view: 'slice', cut: 'slice', layers: ['deep'] },
  nigra: { name: 'Substantia Nigra', group: 'Deep brain', c: '#b07a8c', tag: 'The dopamine-making “black substance”', related: 'parkinsons',
    about: `A thin band of dark-pigmented nerve cells in the midbrain — its name means “black substance” in Latin. The pigment, neuromelanin, is a by-product of making dopamine.`,
    fn: `Sends dopamine up to the basal ganglia, which lets them run movement smoothly.`,
    clin: `In Parkinson’s disease these cells die; by the time symptoms appear, more than half are lost and the band looks pale.`,
    facts: [['Dopamine', 'Made here'], ['Dark', 'Neuromelanin pigment'], ['> 50%', 'Lost before Parkinson’s symptoms'], ['Midbrain', 'Location']],
    view: 'slice', cut: 'slice', layers: ['deep'] },
  hippocampus: { name: 'Hippocampus', group: 'Deep brain', c: '#fbbf24', tag: 'Turns experiences into memories', related: 'alzheimers',
    about: `A curved ridge of grey matter on the inner side of each temporal lobe, along the floor of the ventricle. Its name means “seahorse”, after its shape.`,
    fn: `Forms new long-term memories and maps places so you can find your way. It is one of the few areas where new nerve cells keep being made in adults.`,
    clin: `It is one of the first areas damaged in Alzheimer’s disease — which is why recent memories go first. It is also sensitive to lack of oxygen and is often the source of temporal lobe seizures.`,
    facts: [['Seahorse', 'Its shape'], ['New', 'Memories'], ['Maps', 'Places'], ['Early', 'In Alzheimer’s']],
    view: 'slice', cut: 'slice', layers: ['deep'] },
  amygdala: { name: 'Amygdala', group: 'Deep brain', c: '#fb923c', tag: 'Fear and emotion',
    about: `An almond-shaped cluster of nerve cells deep in each temporal lobe, just in front of the hippocampus.`,
    fn: `Detects threats and triggers fear, adds emotion to memories and helps read emotions in faces.`,
    clin: `It is overactive in anxiety disorders and PTSD. Seizures that start nearby often begin with a sudden feeling of fear.`,
    facts: [['Almond', 'Its shape'], ['Fear', 'And threat'], ['Emotional', 'Memories'], ['2', 'One per side']],
    view: 'temporal', cut: null, layers: ['deep'] },
  ventricles: { name: 'Ventricles', group: 'Deep brain', c: '#5ac8fa', tag: 'Fluid-filled spaces that cushion the brain', related: 'alzheimers',
    about: `Four connected cavities filled with cerebrospinal fluid (CSF): two C-shaped lateral ventricles, one in each hemisphere, the thin third ventricle in the midline and the fourth ventricle in front of the cerebellum.`,
    fn: `They make about 500 ml of CSF a day, which cushions the brain, removes waste and keeps its chemical environment steady.`,
    clin: `If CSF cannot drain, the ventricles swell (hydrocephalus). They also enlarge as brain tissue shrinks, as in Alzheimer’s disease.`,
    facts: [['4', 'Ventricles'], ['≈ 500 ml', 'CSF made per day'], ['≈ 150 ml', 'In the system at once'], ['Cushion', 'For the brain']],
    view: 'slice', cut: 'slice', layers: ['deep'] },
  cerebellum: { name: 'Cerebellum', group: 'Brainstem & cerebellum', c: '#c084fc', tag: 'The “little brain” for balance and coordination',
    about: `Sits under the occipital lobes, behind the brainstem. Its surface is folded into fine parallel ridges (folia), and when cut it shows a branching pattern of white matter called the arbor vitae, “tree of life”.`,
    fn: `Fine-tunes movement, balance and posture, and helps you learn skills such as riding a bike or typing. It compares what you meant to do with what actually happened and corrects it.`,
    clin: `Damage — from stroke, alcohol or MS — causes clumsiness, unsteady walking, tremor when reaching and slurred speech (ataxia).`,
    facts: [['≈ 10%', 'Of brain weight'], ['≈ 80%', 'Of its nerve cells'], ['Arbor vitae', '“Tree of life”'], ['Same side', 'Of the body it coordinates']],
    view: 'back', cut: null, layers: ['hind'] },
  midbrain: { name: 'Midbrain', group: 'Brainstem & cerebellum', c: '#e9a0b5', tag: 'Eye movement and reflexes',
    about: `The top part of the brainstem, joining it to the thalamus. It contains the substantia nigra and the nerve centres for eye movements, and carries the big motor pathways down from the cortex.`,
    fn: `Controls eye movements and pupil size and runs quick reflexes, such as turning toward a sudden sound or flash.`,
    clin: `Pressure on the midbrain from a swollen brain can cause a dilated pupil and drowsiness — an emergency warning sign.`,
    facts: [['≈ 2 cm', 'Long'], ['Eyes', 'Movement and pupils'], ['Nigra', 'Lives here'], ['Reflexes', 'Sight and sound']],
    view: 'medial', cut: 'section', layers: ['hind'] },
  pons: { name: 'Pons', group: 'Brainstem & cerebellum', c: '#d98aa6', tag: 'The bridge to the cerebellum',
    about: `The bulging middle part of the brainstem. Its name means “bridge”: thick bands of fibres cross it to connect the cortex with the cerebellum.`,
    fn: `Relays signals between the cerebrum and cerebellum, helps control breathing rhythm and sleep (including dreaming), and houses nerves for face sensation, chewing and eye movement.`,
    clin: `A stroke in the pons can cause “locked-in syndrome”: the person is fully awake but can move only their eyes.`,
    facts: [['Bridge', 'Its name'], ['≈ 2.5 cm', 'Long'], ['Breathing', 'Rhythm'], ['REM', 'Dream sleep']],
    view: 'medial', cut: 'section', layers: ['hind'] },
  medulla: { name: 'Medulla Oblongata', group: 'Brainstem & cerebellum', c: '#c97a96', tag: 'Breathing and heartbeat control',
    about: `The lowest part of the brainstem, joining the spinal cord at the base of the skull. The motor pathways cross to the other side here.`,
    fn: `Runs automatic life support: breathing, heart rate, blood pressure, and reflexes such as swallowing, coughing, sneezing and vomiting.`,
    clin: `Damage to the medulla is life-threatening because it controls breathing. Swelling that pushes it down through the skull opening (herniation) is a medical emergency.`,
    facts: [['≈ 3 cm', 'Long'], ['Breathing', 'And heart rate'], ['Crossover', 'Of motor pathways'], ['Vital', 'Life support']],
    view: 'medial', cut: 'section', layers: ['hind'] },
  cord: { name: 'Spinal Cord', group: 'Brainstem & cerebellum', c: '#f3c6a5', tag: 'The information highway to the body',
    about: `A cable of nerve tissue about 45 cm long, continuing from the medulla down through the spine. In cross-section it has a butterfly of grey matter wrapped in white matter.`,
    fn: `Carries movement commands down to the body and sensations back up to the brain, and handles fast reflexes, like pulling your hand from something hot, on its own.`,
    clin: `Injury cuts off signals below the damage, causing weakness and numbness. It is also a common site for MS plaques.`,
    facts: [['≈ 45 cm', 'Long'], ['31', 'Pairs of spinal nerves'], ['Reflexes', 'Without the brain'], ['≈ 1 cm', 'Wide']],
    view: 'medial', cut: null, layers: ['hind'] },
  arteries: { name: 'Cerebral Arteries', group: 'Protection & blood supply', c: '#ff4d4d', tag: 'The brain’s blood supply', related: 'stroke',
    about: `Four arteries enter the skull — two internal carotids in front and two vertebrals behind (joining as the basilar artery). They link up in a ring under the brain, the circle of Willis, which feeds the anterior, middle and posterior cerebral arteries.`,
    fn: `The brain is only 2% of body weight but uses about 20% of the body’s oxygen and blood flow. The circle of Willis gives a back-up route if one supply is narrowed.`,
    clin: `A blocked artery causes an ischaemic stroke; a burst artery causes a haemorrhagic stroke. The middle cerebral artery is the most often blocked.`,
    facts: [['≈ 20%', 'Of the body’s oxygen'], ['≈ 750 ml', 'Blood per minute'], ['Circle', 'Of Willis'], ['MCA', 'Most common stroke site']],
    view: 'base', cut: null, layers: ['vessels'] },
  skull: { name: 'Skull & Meninges', group: 'Protection & blood supply', c: '#e9dcc6', tag: 'Bony armour and protective wrappings', related: 'concussion',
    about: `The cranium is a hard shell of fused bones. Under it, three membranes called the meninges (dura, arachnoid and pia mater) wrap the brain, with cerebrospinal fluid between them.`,
    fn: `Protects the brain from blows. The fluid lets the brain float, so it weighs only about 50 g instead of 1.4 kg in place.`,
    clin: `Because the brain floats, a sudden stop can make it hit the inside of the skull — concussion. Infection of the meninges (meningitis) is a medical emergency.`,
    facts: [['22', 'Skull bones'], ['3', 'Meninges'], ['≈ 50 g', 'Brain’s weight when floating'], ['1.4 kg', 'Actual weight']],
    view: 'hero', cut: null, layers: ['skull'] },
};

/* Abilities chart: share of normal function lost at full severity */
const ABIL = [['move', 'Movement'], ['feel', 'Sensation'], ['speech', 'Speech & language'], ['memory', 'Memory'], ['vision', 'Vision'], ['balance', 'Balance'], ['think', 'Thinking & mood']];
const DISEASES = {
  stroke: { name: 'Stroke', short: 'Stroke', c: '#ff453a', part: 'arteries', where: 'Cerebral arteries', tag: 'A blocked artery starves the brain of blood', side: 'Left',
    stages: ['Minor (TIA)', 'Moderate', 'Major'], eeg: 'Slow “delta” waves over the damaged area',
    loss: { move: 0.8, feel: 0.6, speech: 0.85, memory: 0.15, vision: 0.3, balance: 0.3, think: 0.3 },
    overview: `In an ischaemic stroke — about 85% of strokes — a clot blocks an artery and the brain tissue it feeds starts to die within minutes. Here the left middle cerebral artery is blocked, the most common site. It feeds the left motor and sensory strips and the language areas, so the right side of the body is weak and speech is affected.`,
    model: ['A clot lodges in the left middle cerebral artery', 'Downstream branches lose their blood flow', 'The cortex they feed turns dusky and stops working', 'The EEG slows over the damaged area'],
    symptoms: ['Face drooping', 'Arm or leg weakness on one side', 'Slurred or muddled speech', 'Sudden vision loss', 'Sudden dizziness or severe headache'],
    risks: ['High blood pressure', 'Atrial fibrillation', 'Smoking', 'Diabetes', 'High cholesterol', 'Older age'],
    treatment: `Time is brain: about 1.9 million nerve cells die every minute. Remember <b>F.A.S.T.</b> — Face, Arms, Speech, Time to call emergency services. Clot-busting medicine within 4.5 hours, or removing the clot with a catheter (thrombectomy), can restore blood flow. Rehabilitation helps the brain rewire.`,
    facts: [['1.9 M', 'Neurons lost per minute'], ['4.5 h', 'Window for clot-busters'], ['≈ 85%', 'Are ischaemic'], ['F.A.S.T.', 'Warning signs']],
    view: 'lateral', cut: 'none', layers: ['vessels'] },
  concussion: { name: 'Concussion', short: 'Concussion', c: '#64d2ff', part: 'skull', where: 'Whole brain', tag: 'The brain is jolted inside the skull', side: 'Both',
    stages: ['Mild', 'Moderate', 'Severe'], eeg: 'Mild slowing with extra theta waves',
    loss: { move: 0.1, feel: 0.1, speech: 0.15, memory: 0.55, vision: 0.35, balance: 0.55, think: 0.6 },
    overview: `A concussion is a mild traumatic brain injury. A blow or sudden jolt makes the soft brain slam into the inside of the skull — first at the point of impact, then on the opposite side as it rebounds (“coup–contrecoup”). Nerve fibres are stretched and the brain’s chemistry is upset for days to weeks.`,
    model: ['The skull is shown so you can see the brain inside', 'The brain jolts forward, then rebounds backward', 'Bruising appears at the front and back where it hits', 'Brain waves slow slightly'],
    symptoms: ['Headache', 'Confusion or fogginess', 'Dizziness and poor balance', 'Nausea', 'Sensitivity to light and noise', 'Memory gaps'],
    risks: ['Contact sports', 'Falls', 'Car and bike accidents', 'Not wearing a helmet', 'Previous concussion'],
    treatment: `Rest for a day or two, then a gradual return to school, work and sport as symptoms allow. Never return to play the same day. Seek emergency care for worsening headache, repeated vomiting, unusual drowsiness, seizures or weakness.`,
    facts: [['Coup–contrecoup', 'Two impact sites'], ['Most', 'Recover in 2–4 weeks'], ['Helmets', 'Reduce the risk'], ['No', 'Same-day return to play']],
    view: 'lateral', cut: 'none', layers: ['skull'] },
  tumor: { name: 'Brain Tumour', short: 'Glioblastoma', c: '#ff375f', part: 'frontal', where: 'Left hemisphere', tag: 'An abnormal mass of cells grows in the brain', side: 'Left',
    stages: ['Small', 'Growing', 'Large'], eeg: 'Slow, irregular delta waves near the tumour',
    loss: { move: 0.5, feel: 0.3, speech: 0.45, memory: 0.35, vision: 0.15, balance: 0.2, think: 0.7 },
    overview: `A glioblastoma is the most common aggressive tumour that starts in the brain itself. It grows from glial (support) cells deep in a hemisphere. As it grows, it crushes nearby tissue, its centre dies off, and fluid builds up around it (oedema), raising the pressure inside the skull.`,
    model: ['A tumour grows deep in the left hemisphere', 'Its centre dies (dark core) inside a living rim', 'A halo of swelling surrounds it', 'Nearby brain waves slow'],
    symptoms: ['Headaches, often worse in the morning', 'Seizures', 'Weakness on one side', 'Personality or behaviour changes', 'Nausea and vomiting', 'Speech problems'],
    risks: ['Older age', 'Previous radiation to the head', 'Rare inherited syndromes'],
    treatment: `Surgery removes as much of the tumour as is safely possible, followed by radiotherapy and chemotherapy (temozolomide). Steroids reduce swelling, and anti-seizure medicine prevents fits.`,
    facts: [['MRI', 'Main scan for diagnosis'], ['Glial', 'Cells it grows from'], ['Oedema', 'Swelling around it'], ['Surgery', 'Plus radio- and chemotherapy']],
    view: 'slice', cut: 'slice', layers: ['deep'] },
  alzheimers: { name: 'Alzheimer’s Disease', short: 'Alzheimer’s', c: '#bf5af2', part: 'hippocampus', where: 'Cortex & hippocampus', tag: 'The most common cause of dementia', side: 'Both',
    stages: ['Early', 'Middle', 'Late'], eeg: 'Slower “theta” rhythm replaces alpha',
    loss: { move: 0.15, feel: 0.05, speech: 0.55, memory: 0.95, vision: 0.2, balance: 0.25, think: 0.8 },
    overview: `In Alzheimer’s disease, sticky amyloid plaques build up between nerve cells and tangles of tau protein form inside them. The cells stop working and die, starting in the hippocampus and spreading across the cortex. Over years the brain visibly shrinks: the folds thin, the grooves widen and the ventricles enlarge.`,
    model: ['The gyri thin and the sulci widen as the cortex shrinks', 'The hippocampus shrinks first', 'The fluid-filled ventricles enlarge to fill the space', 'Brain waves slow from alpha to theta'],
    symptoms: ['Forgetting recent events', 'Repeating questions', 'Getting lost in familiar places', 'Trouble finding words', 'Mood and personality changes', 'Needing help with daily tasks'],
    risks: ['Older age', 'Family history', 'APOE-ε4 gene', 'High blood pressure', 'Diabetes', 'Physical inactivity'],
    treatment: `There is no cure yet. Medicines such as donepezil can ease symptoms for a time, and newer antibody drugs remove amyloid and slow early disease a little. Exercise, social contact, good sleep and controlling blood pressure support brain health.`,
    facts: [['60–70%', 'Of dementia cases'], ['Hippocampus', 'Hit first'], ['Up to 1/3', 'Brain volume lost'], ['Years', 'Before symptoms']],
    view: 'slice', cut: 'slice', layers: ['deep'] },
  parkinsons: { name: 'Parkinson’s Disease', short: 'Parkinson’s', c: '#ff9f0a', part: 'nigra', where: 'Substantia nigra', tag: 'Loss of dopamine-making cells', side: 'Both',
    stages: ['Early', 'Moderate', 'Advanced'], eeg: 'Mostly normal, with slight slowing',
    loss: { move: 0.8, feel: 0.1, speech: 0.4, memory: 0.25, vision: 0.05, balance: 0.7, think: 0.35 },
    overview: `Parkinson’s disease happens when the dopamine-making cells of the substantia nigra die. Without enough dopamine, the basal ganglia cannot run movement smoothly. Symptoms appear once more than half of these cells are lost.`,
    model: ['The dark substantia nigra fades as its cells die', 'Fewer dopamine signals reach the basal ganglia (the orange sparks)', 'Movement becomes slow, stiff and shaky'],
    symptoms: ['Tremor at rest', 'Slow movement', 'Stiff muscles', 'Shuffling walk and poor balance', 'Small handwriting', 'Soft voice', 'Loss of smell'],
    risks: ['Older age', 'Male sex', 'Family history', 'Pesticide exposure', 'Head injury'],
    treatment: `Levodopa, which the brain turns into dopamine, is the main treatment; other drugs mimic dopamine or slow its breakdown. Exercise, physiotherapy and speech therapy help. For some people, deep brain stimulation reduces symptoms.`,
    facts: [['> 50%', 'Nigra cells lost at diagnosis'], ['Levodopa', 'Main medicine'], ['≈ 60', 'Typical age at onset'], ['Exercise', 'Helps']],
    view: 'slice', cut: 'slice', layers: ['deep', 'signals'] },
  ms: { name: 'Multiple Sclerosis', short: 'MS', c: '#30d158', part: 'corpus', where: 'White matter', tag: 'The immune system attacks nerve insulation', side: 'Both',
    stages: ['Relapsing', 'Active', 'Progressive'], eeg: 'Usually near-normal',
    loss: { move: 0.55, feel: 0.6, speech: 0.2, memory: 0.3, vision: 0.6, balance: 0.65, think: 0.35 },
    overview: `In multiple sclerosis the immune system attacks myelin, the fatty insulation around nerve fibres. Patches of damage (plaques or lesions) form in the white matter — often around the ventricles, in the corpus callosum, brainstem, spinal cord and optic nerves — so signals slow down or get blocked.`,
    model: ['Plaques appear in the white matter around the ventricles', 'More plaques form in the corpus callosum, brainstem and spinal cord', 'Nerve signals (the sparks) travel more slowly and stutter'],
    symptoms: ['Blurred vision or eye pain', 'Numbness or tingling', 'Weakness', 'Fatigue', 'Poor balance', 'Bladder problems'],
    risks: ['Women (3×)', 'Age 20–40', 'Low vitamin D', 'Smoking', 'Epstein–Barr virus', 'Family history'],
    treatment: `Disease-modifying medicines calm the immune system and reduce new attacks. Steroids shorten relapses. Physiotherapy and other therapies help with symptoms. Many people live full lives with MS.`,
    facts: [['3×', 'More common in women'], ['20–40', 'Typical age at diagnosis'], ['MRI', 'Shows the plaques'], ['Myelin', 'What is attacked']],
    view: 'slice', cut: 'slice', layers: ['deep', 'signals'] },
  epilepsy: { name: 'Epilepsy', short: 'Epilepsy', c: '#ffd60a', part: 'temporal', where: 'Temporal lobe', tag: 'Repeated seizures from bursts of electrical activity', side: 'Left',
    stages: ['Rare seizures', 'Frequent', 'Very frequent'], eeg: 'Spikes, then rhythmic spike-and-wave during a seizure',
    loss: { move: 0.45, feel: 0.3, speech: 0.35, memory: 0.4, vision: 0.2, balance: 0.3, think: 0.35 },
    overview: `In epilepsy, groups of nerve cells sometimes fire together in a sudden, uncontrolled burst — a seizure. Here the seizures start in the left temporal lobe, the most common origin in adults, and can spread across the brain. Between seizures the brain usually works normally.`,
    model: ['A wave of electrical activity starts in the left temporal lobe', 'It spreads across the cortex during a seizure', 'The EEG shows spikes, then rhythmic spike-and-wave', 'Abilities drop during each seizure, then recover'],
    symptoms: ['Staring spells', 'Strange smells or a feeling of déjà vu (aura)', 'Jerking of the arms and legs', 'Loss of awareness', 'Confusion afterwards'],
    risks: ['Brain injury', 'Stroke', 'Infection of the brain', 'Family history', 'Birth complications'],
    treatment: `Anti-seizure medicines control seizures in about 70% of people. If they don’t, surgery to remove the seizure focus, nerve stimulation or a special diet may help. In a seizure: keep the person safe, time it, never put anything in their mouth, and call an ambulance if it lasts over 5 minutes.`,
    facts: [['≈ 1 in 100', 'People'], ['≈ 70%', 'Controlled by medicine'], ['5 min', 'Call an ambulance'], ['Aura', 'Can warn of a seizure']],
    view: 'lateral', cut: 'none', layers: ['signals'] },
};

const GROUPS = [
  ['Cerebrum · Lobes', ['frontal', 'parietal', 'temporal', 'occipital']],
  ['Cerebrum · Key areas', ['motor', 'sensory', 'auditory', 'broca', 'wernicke', 'corpus']],
  ['Deep brain', ['thalamus', 'hypothalamus', 'pineal', 'pituitary', 'basal', 'nigra', 'hippocampus', 'amygdala', 'ventricles']],
  ['Brainstem & cerebellum', ['cerebellum', 'midbrain', 'pons', 'medulla', 'cord']],
  ['Protection & blood supply', ['arteries', 'skull']],
];

const VIEWS = {
  hero: { p: [6.4, 3.0, 4.9], t: [0, -0.2, 0] },
  lateral: { p: [8.3, 0.9, 0.5], t: [0, -0.15, 0] },
  frontal: { p: [5.2, 2.6, 6.4], t: [0.3, 0.05, 0.4] },
  parietal: { p: [4.6, 6.6, -2.2], t: [0.3, 0.2, -0.3] },
  temporal: { p: [7.6, -1.2, 1.6], t: [0.5, -0.25, 0] },
  occipital: { p: [4.4, 2.0, -6.6], t: [0.2, -0.1, -0.6] },
  top: { p: [2.6, 8.0, 1.2], t: [0, 0.2, 0] },
  medial: { p: [7.6, 0.5, 0.2], t: [0, -0.35, -0.15] },
  slice: { p: [1.3, 0.8, 7.4], t: [0, -0.3, -0.16] },
  base: { p: [2.4, -7.2, 2.6], t: [0, -0.4, 0] },
  back: { p: [4.2, 0.6, -7.2], t: [0, -0.5, -0.6] },
};

const LAYERS = [
  ['cortex', 'Cerebrum', '#f0b8ad', true], ['lobes', 'Lobe colours', '#4f9dff', false], ['deep', 'Deep structures', '#a78bfa', true],
  ['hind', 'Cerebellum & brainstem', '#c084fc', true], ['vessels', 'Arteries', '#ff4d4d', false], ['signals', 'Nerve signals', '#64d2ff', true],
  ['skull', 'Skull', '#e9dcc6', false],
];

Object.assign(ICONS.d, {
  stroke: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 8h7.5M14 8h7"/><path d="M3 16h7.5M14 16h7" opacity=".5"/><ellipse cx="12.3" cy="8" rx="2.2" ry="2.6" fill="currentColor" opacity=".7"/><path d="M15 12.5c1.6 0 3 1.2 3 3s-1.4 3-3 3" opacity=".6"/></svg>',
  concussion: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><ellipse cx="12" cy="12" rx="9" ry="7.5"/><ellipse cx="13.6" cy="12" rx="5.2" ry="4.4" fill="currentColor" opacity=".35"/><path d="M1.5 5.5 4 8M1 11h2.5" /></svg>',
  tumor: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 4.5C8.5 3 4 5 4 9.5c-1.5 2 -.8 5 1.6 6 .7 2.5 4 3.5 6.4 2 2.4 1.5 5.7.5 6.4-2 2.4-1 3.1-4 1.6-6C20 5 15.5 3 12 4.5Z"/><circle cx="15" cy="11" r="2.8" fill="currentColor" opacity=".6"/></svg>',
  alzheimers: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 4.5C8.5 3 4 5 4 9.5c-1.5 2 -.8 5 1.6 6 .7 2.5 4 3.5 6.4 2 2.4 1.5 5.7.5 6.4-2 2.4-1 3.1-4 1.6-6C20 5 15.5 3 12 4.5Z" stroke-dasharray="2.5 2"/><path d="M12 7v9"/></svg>',
  parkinsons: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12c1-2 2-2 3 0s2 2 3 0 2-2 3 0 2 2 3 0 2-2 3 0 2 2 3 0"/><path d="M7 6.5h10M7 17.5h10" opacity=".55"/></svg>',
  ms: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M2.5 12h4.5M10 12h4M17 12h4.5"/><rect x="2.5" y="8.5" width="19" height="7" rx="3.5" opacity=".45"/></svg>',
  epilepsy: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M13.5 2.5 5.5 13.5h6l-1 8 8-11h-6l1-8Z"/></svg>',
});


/* =====================================================================
   Shape tools: Perlin noise, signed distance fields, surface nets
   ===================================================================== */
const PERM = (() => { const a = [...Array(256).keys()]; let s = 1234567; for (let i = 255; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } const p = new Uint8Array(512); for (let i = 0; i < 512; i++) p[i] = a[i & 255]; return p; })();
const fade = t => t * t * t * (t * (t * 6 - 15) + 10);
const grad = (h, x, y, z) => { h &= 15; const u = h < 8 ? x : y, v = h < 4 ? y : (h === 12 || h === 14 ? x : z); return ((h & 1) ? -u : u) + ((h & 2) ? -v : v); };
function noise3(x, y, z) {
  const fx = Math.floor(x), fy = Math.floor(y), fz = Math.floor(z), X = fx & 255, Y = fy & 255, Z = fz & 255;
  x -= fx; y -= fy; z -= fz; const u = fade(x), v = fade(y), w = fade(z);
  const A = PERM[X] + Y, AA = PERM[A] + Z, AB = PERM[A + 1] + Z, B = PERM[X + 1] + Y, BA = PERM[B] + Z, BB = PERM[B + 1] + Z;
  return lerp(lerp(lerp(grad(PERM[AA], x, y, z), grad(PERM[BA], x - 1, y, z), u), lerp(grad(PERM[AB], x, y - 1, z), grad(PERM[BB], x - 1, y - 1, z), u), v),
    lerp(lerp(grad(PERM[AA + 1], x, y, z - 1), grad(PERM[BA + 1], x - 1, y, z - 1), u), lerp(grad(PERM[AB + 1], x, y - 1, z - 1), grad(PERM[BB + 1], x - 1, y - 1, z - 1), u), v), w);
}
function sdEll(x, y, z, cx, cy, cz, rx, ry, rz) {
  const px = (x - cx) / rx, py = (y - cy) / ry, pz = (z - cz) / rz, k0 = Math.sqrt(px * px + py * py + pz * pz);
  const k1 = Math.sqrt((px / rx) ** 2 + (py / ry) ** 2 + (pz / rz) ** 2);
  return k1 > 1e-9 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry, rz);
}
const smin = (a, b, k) => { const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1); return lerp(b, a, h) - k * h * (1 - h); };
const smax = (a, b, k) => -smin(-a, -b, k);
function segDist(x, y, z, ax, ay, az, bx, by, bz) {
  const ux = bx - ax, uy = by - ay, uz = bz - az, t = clamp(((x - ax) * ux + (y - ay) * uy + (z - az) * uz) / (ux * ux + uy * uy + uz * uz), 0, 1);
  return Math.hypot(x - ax - ux * t, y - ay - uy * t, z - az - uz * t);
}
/* A tube with varying radius through [x, y, z, r] points (smoothed with a spline) */
function tubeSDF(pts, n = 16) {
  const c = curve(pts.map(p => p.slice(0, 3))), P = [];
  for (let i = 0; i <= n; i++) { const t = i / n, p = c.getPoint(t), f = t * (pts.length - 1), k = Math.min(pts.length - 2, Math.floor(f)); P.push([p.x, p.y, p.z, lerp(pts[k][3], pts[k + 1][3], f - k)]); }
  return (x, y, z) => {
    let best = 1e9;
    for (let i = 0; i < n; i++) {
      const a = P[i], b = P[i + 1], ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      const t = clamp(((x - a[0]) * ux + (y - a[1]) * uy + (z - a[2]) * uz) / (ux * ux + uy * uy + uz * uz + 1e-12), 0, 1);
      const d = Math.hypot(x - a[0] - ux * t, y - a[1] - uy * t, z - a[2] - uz * t) - lerp(a[3], b[3], t);
      if (d < best) best = d;
    }
    return best;
  };
}
function sampleGrid(f, bmin, bmax, h) {
  const nx = Math.ceil((bmax[0] - bmin[0]) / h), ny = Math.ceil((bmax[1] - bmin[1]) / h), nz = Math.ceil((bmax[2] - bmin[2]) / h);
  const NX = nx + 1, NY = ny + 1, NZ = nz + 1;
  const CX = (nx >> 1) + 2, CY = (ny >> 1) + 2, CZ = (nz >> 1) + 2, FC = new Float32Array(CX * CY * CZ), h2 = 2 * h;
  let o = 0;
  for (let k = 0; k < CZ; k++) for (let j = 0; j < CY; j++) for (let i = 0; i < CX; i++) FC[o++] = f(bmin[0] + i * h2, bmin[1] + j * h2, bmin[2] + k * h2);
  const F = new Float32Array(NX * NY * NZ), far = 5 * h;
  o = 0;
  for (let k = 0; k < NZ; k++) { const z = bmin[2] + k * h, ck = (k + 1) >> 1; for (let j = 0; j < NY; j++) { const y = bmin[1] + j * h, cj = (j + 1) >> 1; for (let i = 0; i < NX; i++) {
    const c = FC[((i + 1) >> 1) + CX * (cj + CY * ck)];
    F[o++] = Math.abs(c) > far ? c : f(bmin[0] + i * h, y, z);
  } } }
  return { F, nx, ny, nz, bmin, h };
}
function gridMesh(G, f, colorFn, off = 0, project = true, relax = 0) {
  const { nx, ny, nz, bmin, h } = G, NX = nx + 1, NY = ny + 1;
  const F = off ? G.F.map(v => v + off) : G.F;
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
  // winding comes only from which side is inside, so the mesh stays consistently oriented even where it folds
  const quad = (a, b, c, d, axis, pos) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    if (axis === 1 ? !pos : pos) I.push(a, b, c, a, c, d); else I.push(a, c, b, a, d, c);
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
  // relax: pull each vertex toward its neighbours, then snap back onto the surface (trilinear field), to undo grid staircasing
  if (relax) {
    const tri = (x, y, z) => {
      const fx = clamp((x - bmin[0]) / h, 0, nx - 1e-3), fy = clamp((y - bmin[1]) / h, 0, ny - 1e-3), fz = clamp((z - bmin[2]) / h, 0, nz - 1e-3);
      const i = fx | 0, j = fy | 0, k = fz | 0, tx = fx - i, ty = fy - j, tz = fz - k, o = gi(i, j, k);
      const L = (a, b, t) => a + (b - a) * t;
      return L(L(L(F[o], F[o + 1], tx), L(F[o + NX], F[o + NX + 1], tx), ty), L(L(F[o + NX * NY], F[o + NX * NY + 1], tx), L(F[o + NX * NY + NX], F[o + NX * NY + NX + 1], tx), ty), tz);
    };
    const nv = P.length / 3, S = new Float64Array(P.length), cnt = new Float32Array(nv), ee = h * 0.5;
    for (let it = 0; it < relax; it++) {
      S.fill(0); cnt.fill(0);
      for (let t = 0; t < I.length; t += 3) for (let u = 0; u < 3; u++) {
        const a = I[t + u], b = I[t + (u + 1) % 3];
        S[a * 3] += P[b * 3]; S[a * 3 + 1] += P[b * 3 + 1]; S[a * 3 + 2] += P[b * 3 + 2]; cnt[a]++;
        S[b * 3] += P[a * 3]; S[b * 3 + 1] += P[a * 3 + 1]; S[b * 3 + 2] += P[a * 3 + 2]; cnt[b]++;
      }
      for (let q = 0, vi = 0; vi < nv; vi++, q += 3) {
        if (!cnt[vi]) continue;
        let x = lerp(P[q], S[q] / cnt[vi], 0.6), y = lerp(P[q + 1], S[q + 1] / cnt[vi], 0.6), z = lerp(P[q + 2], S[q + 2] / cnt[vi], 0.6);
        for (let r = 0; r < 2; r++) {
          const f0 = tri(x, y, z), gx = (tri(x + ee, y, z) - tri(x - ee, y, z)) / (2 * ee), gy = (tri(x, y + ee, z) - tri(x, y - ee, z)) / (2 * ee), gz = (tri(x, y, z + ee) - tri(x, y, z - ee)) / (2 * ee);
          const g2 = gx * gx + gy * gy + gz * gz; if (g2 < 1e-8) break;
          const st = clamp(f0 / g2, -h * 0.6, h * 0.6);
          x -= gx * st; y -= gy * st; z -= gz * st;
        }
        P[q] = x; P[q + 1] = y; P[q + 2] = z;
      }
    }
  }
  const N = new Float32Array(P.length), e = h * 0.35;
  if (project) for (let q = 0; q < P.length; q += 3) {
    let x = P[q], y = P[q + 1], z = P[q + 2];
    const f0 = f(x, y, z) + off, gx = f(x + e, y, z) + off - f0, gy = f(x, y + e, z) + off - f0, gz = f(x, y, z + e) + off - f0;
    const gl = Math.hypot(gx, gy, gz) / e || 1, s = clamp(f0 / gl, -h * 0.35, h * 0.35) / (gl * e);
    x -= gx * s; y -= gy * s; z -= gz * s;
    const l = Math.hypot(gx, gy, gz) || 1;
    P[q] = x; P[q + 1] = y; P[q + 2] = z; N[q] = gx / l; N[q + 1] = gy / l; N[q + 2] = gz / l;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  if (project) geo.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  if (colorFn) {
    const extra = colorFn(P, N);
    for (const k in extra) geo.setAttribute(k, extra[k]);
  }
  geo.setIndex(P.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(I, 1) : new THREE.Uint16BufferAttribute(I, 1));
  if (!project) geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}
function surfaceNets(f, bmin, bmax, h, colorFn) { return gridMesh(sampleGrid(f, bmin, bmax, h), f, colorFn); }
/* Mesh an SDF over the box around its points */
function sdfGeo(f, bmin, bmax, h = 0.016, attrs) { return surfaceNets(f, bmin, bmax, h, attrs); }
function boundsOf(pts, pad) {
  const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  for (const p of pts) for (let a = 0; a < 3; a++) { mn[a] = Math.min(mn[a], p[a] - (p[3] || 0) - pad); mx[a] = Math.max(mx[a], p[a] + (p[3] || 0) + pad); }
  return [mn, mx];
}


/* =====================================================================
   Cerebral hemisphere (left, x > 0; the right one is its mirror image)
   ===================================================================== */
const SYL = z => -0.1 + (0.62 - z) * 0.3;                         // lateral (Sylvian) fissure height
const CEN = (y, x = 1.1) => 0.3 - 0.5 * (y - 0.05) + 0.14 * (x - 1.1) * smooth(0.5, 1.0, y) + 0.04 * Math.sin(y * 13 + x * 4); // central sulcus (z)
const POC = y => -1.02 + 0.22 * (y - 0.3);                         // parieto-occipital boundary (z)
const hemiCarve = (x, y, z) => Math.min(sdEll(x, y, z, 0, -0.3, -0.24, 0.36, 0.3, 0.5), sdEll(x, y, z, 0, -0.03, -0.14, 0.13, 0.3, 0.52));
function hemiBase(x, y, z) {
  let d = sdEll(x, y, z, 0.3, 0.28, -0.04, 1.08, 0.9, 1.62);
  d = smin(d, sdEll(x, y, z, 0.3, 0.02, 0.78, 0.98, 0.6, 0.84), 0.2);
  d = smin(d, sdEll(x, y, z, 0.4, -0.02, -1.05, 0.7, 0.5, 0.6), 0.3);
  d = smax(d, -0.3 - 0.24 * smooth(-0.62, -1.2, z) * (1 - 0.55 * smooth(0.55, 1.05, x)) - y, 0.12);
  d = smin(d, sdEll(x, y, z, 0.86, -0.3, 0.1, 0.52, 0.36, 0.86), 0.12);
  d = smax(d, -Math.min(sdEll(x, y, z, 0.42, -0.64, -0.86, 0.6, 0.39, 0.58), sdEll(x, y, z, 0, -0.62, -0.88, 0.28, 0.41, 0.52)), 0.06);
  d = smax(d, 0.03 - x, 0.04);
  d = smax(d, -hemiCarve(x, y, z), 0.06);
  return d;
}
let lastSul = 0, explicitG = 0;
function hemiExplicit(x, y, z) {
  const ys = SYL(z), zc = CEN(y, x), above = smooth(ys - 0.02, ys + 0.12, y) * (1 - (1 - smooth(0.06, 0.24, x)) * (1 - smooth(0.62, 0.82, y)));
  let g = 0.13 * Math.exp(-(((y - ys) / 0.04) ** 2)) * smooth(-0.72, -0.5, z) * (1 - smooth(0.75, 0.98, z)) * smooth(0.5, 0.9, x);
  g += 0.11 * Math.exp(-(((z - zc) / 0.03) ** 2)) * above;
  g += 0.08 * (Math.exp(-(((z - zc - 0.2) / 0.03) ** 2)) * (0.65 + 0.35 * Math.sin(y * 4 + x * 2)) + Math.exp(-(((z - zc + 0.2) / 0.03) ** 2)) * (0.65 + 0.35 * Math.sin(y * 3.5 - x * 2.5 + 1))) * above;
  g += 0.1 * Math.exp(-(((z - POC(y)) / 0.03) ** 2)) * (1 - smooth(0.12, 0.4, x)) * smooth(-0.1, 0.1, y);
  explicitG = g;
  return g;
}
const wrapP = p => p - TAU * Math.round(p / TAU);
const sulcusAt = p => 1 - smooth(0.1, 1.35, Math.abs(wrapP(p)));   // 1 at the floor of a sulcus, 0 on a gyrus
const crownAt = p => (Math.abs(wrapP(p)) / Math.PI) ** 2;        // 1 on the crown of a gyrus
function hemiGrooves(x, y, z) {
  const ys = SYL(z), zc = CEN(y, x), above = smooth(ys - 0.02, ys + 0.12, y);
  let g = hemiExplicit(x, y, z);
  const n1 = noise3(x * 2.3 + 3.1, y * 2.3 + 7.4, z * 2.0 + 1.7), n2 = noise3(x * 4.6 + 11, y * 4.6, z * 4.2 + 5);
  const back = smooth(0.1, -1.0, z), pole = smooth(0.8, 1.3, Math.abs(z + 0.05));
  // lateral surface: two families of long meandering sulci, spaced evenly (~1.2 cm apart), joined by noise so they branch
  const rx = x - 0.45, ry = y - 0.25, th = Math.atan2(rx, ry), rr = Math.hypot(rx, ry);
  const pA = th * 20 * clamp(rr / 0.85, 0.65, 1.25) + (lerp(3.5, 5, pole) + 2.2 * smooth(0.55, 1.0, y)) * n1 + 0.8 * n2;
  const pB = (z * 0.72 - th * 0.6) * 25 + 3.6 * n1 - 0.8 * n2;          // helical, crosses family A
  const pC = (y * 0.95 + x * 0.3) * 24 + 2.4 * n1 + 0.8 * n2;            // front and back poles
  const m = clamp(0.5 + 1.8 * noise3(x * 1.25 + 21, y * 1.25 + 2, z * 1.25 + 8) + 0.6 * back - 0.6 * (1 - smooth(ys - 0.1, ys + 0.05, y)), 0, 1);
  const wC = smooth(0.95, 1.4, Math.abs(z + 0.05) + 0.25 * (n1 + 0.3)), wB = smooth(0.38, 0.62, m) * (1 - wC) * (1 - 0.45 * smooth(0.65, 0.95, y)) * smooth(0.25, 0.45, Math.abs(z - zc)), wA = 1 - wB - wC;
  let sul = Math.max(wA * sulcusAt(pA), wB * sulcusAt(pB), wC * sulcusAt(pC)), crown = wA * crownAt(pA) + wB * crownAt(pB) + wC * crownAt(pC);
  // medial wall: cingulate gyrus arching over the corpus callosum, gyri radiating above it, calcarine sulcus at the back
  const wm = 1 - smooth(0.08, 0.3, x);
  if (wm > 0) {
    const ec = Math.hypot((y - 0.02) / 0.56, z / 0.95) - 1;
    const outer = smooth(0.03, 0.12, ec);
    const pM = Math.atan2(y - 0.02, z * 0.6) * 13 + 3 * n1 + 1.2 * n2;
    sul = lerp(sul, sulcusAt(pM) * outer, wm); crown = lerp(crown, lerp(1, crownAt(pM), outer), wm);
    const cing = Math.exp(-(((ec * 0.6) / 0.026) ** 2)) * smooth(-0.2, -0.05, y) * smooth(-0.75, -0.6, z);
    const calc = Math.exp(-(((y - (0.0 - 0.06 * (z + 0.7))) / 0.026) ** 2)) * smooth(-0.66, -0.82, z);
    g += wm * 0.11 * Math.max(cing, calc);
  }
  const brk = 0.45 + 0.55 * smooth(-0.55, -0.25, noise3(x * 2.3 + 9.2, y * 2.3 + 1.1, z * 2.3 + 4.4));
  const strip = Math.min(1, smooth(0.21, 0.28, Math.abs(z - zc)) + (1 - above));
  g += (0.088 * sul * brk + 0.03 * (1 - crown)) * strip;
  lastSul = Math.min(1, g / 0.095);
  return g;
}
function hemiField(x, y, z) { const d = hemiBase(x, y, z); if (d > 0.03 || d < -0.22) return d; const k = smooth(0.02, 0.1, hemiCarve(x, y, z)); return k > 0 ? d + k * hemiGrooves(x, y, z) : d; }

/* Regions: 1 frontal, 2 parietal, 3 temporal, 4 occipital, 5 motor, 6 sensory, 7 Broca, 8 Wernicke, 9 auditory */
const REG_PART = [null, 'frontal', 'parietal', 'temporal', 'occipital', 'motor', 'sensory', 'broca', 'wernicke', 'auditory'];
const REG_LOBE = [0, 1, 2, 3, 4, 1, 2, 1, 3, 3];
const PART_REG = Object.fromEntries(REG_PART.map((k, i) => [k, i]));
function regionAt(x, y, z, left = true) {
  const ys = SYL(z), zc = CEN(y);
  if (z < POC(y) - (x > 0.9 ? 0.06 : 0)) return 4;
  const zcx = CEN(y, x);
  const temporal = sdEll(x, y, z, 0.86, -0.3, 0.1, 0.52, 0.36, 0.86) < 0.07 && y < ys + 0.01;
  if (temporal) {
    if (x > 0.85 && y > ys - 0.13 && z > -0.2 && z < 0.3) return 9;
    if (left && x > 0.85 && Math.hypot(y - (ys - 0.07), z + 0.42) < 0.17) return 8;
    return 3;
  }
  if (z > zcx) {
    if (z - zcx < 0.17 && y > ys + 0.03) return 5;
    if (left && x > 0.85 && Math.hypot(y - 0.04, z - 0.6) < 0.17) return 7;
    return 1;
  }
  if (zcx - z < 0.17 && y > ys + 0.03) return 6;
  return 2;
}
const HEMI_MIN = [0.02, -0.72, -1.78], HEMI_MAX = [1.44, 1.24, 1.7];
const hemiAttrs = (P, N) => {
  const n = P.length / 3, reg = new Float32Array(n), sul = new Float32Array(n), col = new Float32Array(P.length);
  const crown = new THREE.Color('#c98a7e'), deep = new THREE.Color('#5a2630'), c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
    hemiGrooves(x, y, z); sul[i] = lastSul; reg[i] = regionAt(x, y, z);
    c.copy(crown).lerp(deep, Math.pow(smooth(0.25, 1.0, lastSul), 1.15) * 0.95);
    const v = 0.04 * noise3(x * 3 + 7, y * 3, z * 3);
    col[i * 3] = c.r + v; col[i * 3 + 1] = c.g + v * 0.6; col[i * 3 + 2] = c.b + v * 0.6;
  }
  return { aReg: new THREE.BufferAttribute(reg, 1), aSulc: new THREE.BufferAttribute(sul, 1), color: new THREE.BufferAttribute(col, 3) };
};
/* Point on the lateral surface of the left hemisphere at height y, depth z (sits `off` above it) */
function surfacePt(y, z, off = 0.02) {
  let a = 1.7, b = 1.7;
  for (let x = 1.7; x > 0.04; x -= 0.02) { if (hemiField(x, y, z) < off) { b = x; a = x + 0.02; break; } }
  if (a === b) return null;
  for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (hemiField(m, y, z) < off) b = m; else a = m; }
  return [(a + b) / 2, y, z];
}


/* =====================================================================
   Build the brain
   ===================================================================== */
const brain = new THREE.Group(); model.add(brain);
const t0Build = performance.now();
const HEMI_GRID = sampleGrid(hemiField, HEMI_MIN, HEMI_MAX, 0.018);
const hemiGeo = gridMesh(HEMI_GRID, hemiField, hemiAttrs, 0, true, 2);
const whiteF = (x, y, z) => { const d = hemiBase(x, y, z); if (d > 0.3 || d < -0.35) return d + 0.1; const e = hemiExplicit(x, y, z); return d + e + 0.6 * (hemiGrooves(x, y, z) - e) + 0.1; };
const whiteGeo = gridMesh(sampleGrid(whiteF, HEMI_MIN, HEMI_MAX, 0.028), whiteF, null, 0, false);

/* ---------- Cortex shader: lobe colours, highlights, task glow and disease effects ---------- */
const BU = {
  uLobeAmt: { value: 0 }, uLobeCol: { value: [new THREE.Color('#000'), new THREE.Color(PARTS.frontal.c), new THREE.Color(PARTS.parietal.c), new THREE.Color(PARTS.temporal.c), new THREE.Color(PARTS.occipital.c)] },
  uHLReg: { value: -1 }, uHLLobe: { value: -1 }, uHLCol: { value: new THREE.Color() }, uHLAmt: { value: 0 },
  uTaskA: { value: -1 }, uTaskB: { value: -1 }, uTaskCol: { value: new THREE.Color('#fff') }, uTaskAmt: { value: 0 },
  uTime: { value: 0 }, uAtrophy: { value: 0 },
  uStroke: { value: 0 }, uStrokeC: { value: V3(1.22, 0.24, 0.06) },
  uBruise: { value: 0 }, uSeize: { value: 0 }, uSeizeR: { value: 0 }, uSeizeC: { value: V3(1.05, -0.4, 0.05) },
};
const GLSL_CORTEX_V = `
attribute float aReg; attribute float aSulc;
uniform float uSide, uLobeAmt, uHLReg, uHLLobe, uTaskA, uTaskB, uAtrophy; uniform vec3 uLobeCol[5];
varying vec3 vLobeCol; varying float vHL, vTask, vSulc; varying vec3 vLoc;
float lobeOf(float r) { return r < 4.5 ? r : (r < 5.5 ? 1.0 : (r < 6.5 ? 2.0 : (r < 7.5 ? 1.0 : 3.0))); }`;
const GLSL_CORTEX_F = `
uniform float uSide, uLobeAmt, uHLAmt, uTaskAmt, uTime, uAtrophy, uStroke, uBruise, uSeize, uSeizeR;
uniform vec3 uHLCol, uTaskCol, uStrokeC, uSeizeC;
varying vec3 vLobeCol; varying float vHL, vTask, vSulc; varying vec3 vLoc;`;
function cortexMaterial(side) {
  const m = mat({ vertexColors: true, roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.4, sheen: 0.22, sheenRoughness: 0.55, sheenColor: new THREE.Color('#ff9a8a'), transparent: true, side: THREE.DoubleSide });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, BU, { uSide: { value: side } });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\n' + GLSL_CORTEX_V)
      .replace('#include <begin_vertex>', `
  vec3 transformed = vec3(position) - normal * uAtrophy * (0.008 + 0.034 * aSulc);
  float reg = aReg; if (uSide < 0.5 && reg > 6.5 && reg < 8.5) reg = reg < 7.5 ? 1.0 : 3.0;
  float lb = lobeOf(reg);
  vLobeCol = lb < 1.5 ? uLobeCol[1] : (lb < 2.5 ? uLobeCol[2] : (lb < 3.5 ? uLobeCol[3] : uLobeCol[4]));
  vHL = (abs(reg - uHLReg) < 0.5 || abs(lb - uHLLobe) < 0.5) ? 1.0 : 0.0;
  vTask = (abs(reg - uTaskA) < 0.5 || abs(reg - uTaskB) < 0.5) ? 1.0 : 0.0;
  vSulc = aSulc; vLoc = position;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + GLSL_CORTEX_F)
      .replace('#include <color_fragment>', `#include <color_fragment>
  diffuseColor.rgb = mix(diffuseColor.rgb, vLobeCol * (0.62 + 0.38 * (1.0 - vSulc)), uLobeAmt * 0.78);
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.86, 0.8, 0.72), uAtrophy * 0.5);
  if (uSide > 0.5) { float k = uStroke * smoothstep(0.3 + 0.62 * uStroke, 0.08 + 0.3 * uStroke, distance(vLoc, uStrokeC)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.36, 0.25, 0.32), k * 0.85); }
  { vec3 q = vec3(abs(vLoc.x), vLoc.y, vLoc.z);
    float b = smoothstep(0.42, 0.08, distance(q, vec3(0.42, -0.08, 1.5))) + 0.8 * smoothstep(0.4, 0.08, distance(q, vec3(0.35, 0.12, -1.62)));
    b *= 0.75 + 0.25 * sin(vLoc.x * 40.0) * sin(vLoc.y * 37.0 + vLoc.z * 23.0);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.45, 0.08, 0.12), clamp(b, 0.0, 1.0) * uBruise * 0.85); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  totalEmissiveRadiance += uHLCol * uHLAmt * vHL;
  totalEmissiveRadiance += uTaskCol * vTask * uTaskAmt * (0.55 + 0.25 * sin(uTime * 3.2) + 0.2 * (1.0 - vSulc));
  if (uSeize > 0.0) { float dd = distance(vLoc, uSeizeC) + (uSide > 0.5 ? 0.0 : 1.3);
    float w = smoothstep(uSeizeR, uSeizeR - 0.6, dd) * (0.55 + 0.45 * sin(uTime * 19.0 - dd * 14.0));
    totalEmissiveRadiance += vec3(1.0, 0.82, 0.2) * w * uSeize * 0.75; }`);
  };
  m.customProgramCacheKey = () => 'brain-cortex';
  return m;
}
/* The same shrinking for meshes that must match the cortex (the stencil passes) */
function atrophyPatch(m) {
  m.onBeforeCompile = sh => {
    sh.uniforms.uAtrophy = BU.uAtrophy;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aSulc; uniform float uAtrophy;')
      .replace('#include <begin_vertex>', 'vec3 transformed = vec3(position) - normal * uAtrophy * (0.008 + 0.034 * aSulc);');
  };
  m.customProgramCacheKey = () => 'brain-atrophy-' + m.side;
}
const cortexL = new THREE.Mesh(hemiGeo, cortexMaterial(1)), cortexR = new THREE.Mesh(hemiGeo, cortexMaterial(0));
cortexR.scale.x = -1;
const whiteMat = new THREE.MeshBasicMaterial({ visible: false });
const whiteL = new THREE.Mesh(whiteGeo, whiteMat), whiteR = new THREE.Mesh(whiteGeo, whiteMat); whiteR.scale.x = -1;
const hemiOf = side => p => REG_PART[regionAt(Math.abs(p.x), p.y, p.z, side === 1)];
cortexL.userData.partAt = hemiOf(1); cortexR.userData.partAt = hemiOf(0);
brain.add(cortexL, cortexR, whiteL, whiteR);
addPickable(cortexL, 'cortex'); addPickable(cortexR, 'cortex');


/* ---------- Deep structures (left side built, right side mirrored) ---------- */
const deepLook = c => ({ color: c, roughness: 0.42, clearcoat: 0.45, clearcoatRoughness: 0.35, sheen: 0.3, sheenColor: new THREE.Color('#ffffff') });
const deepMats = {};
function deepPart(key, f, bmin, bmax, opts = {}) {
  const geo = sdfGeo(f, bmin, bmax, opts.h || 0.016);
  const m = deepMats[key] ||= mat(deepLook(opts.color || PARTS[key].c));
  const meshes = [];
  for (const sx of opts.mid ? [1] : [1, -1]) {
    const o = new THREE.Mesh(geo, m); o.scale.x = sx; brain.add(o); addPart(key, o, opts.layer || 'deep'); meshes.push(o);
  }
  return meshes;
}
// The midbrain lies below and behind a slanted border running from the pineal gland down to the mammillary bodies;
// the thalamus and hypothalamus lie above and in front of it, so the two never overlap.
const DI_P = [-0.1, -0.45], DI_N = [0.845, 0.536];                    // point (y, z) on the border and its normal (towards the thalamus)
const diSide = (y, z) => DI_N[0] * (y - DI_P[0]) + DI_N[1] * (z - DI_P[1]);   // > 0: diencephalon side
const STEM = [[0, -0.08, -0.34, 0.15], [0, -0.22, -0.31, 0.19], [0, -0.4, -0.3, 0.2], [0, -0.62, -0.32, 0.19], [0, -0.85, -0.37, 0.16], [0, -1.05, -0.42, 0.14], [0, -1.25, -0.48, 0.115], [0, -1.5, -0.52, 0.105], [0, -1.8, -0.55, 0.1], [0, -2.15, -0.56, 0.1]];
const fStemT = tubeSDF(STEM, 16);
const fStem = (x, y, z) => smax(smin(fStemT(x, y, z), sdEll(x, y, z, 0, -0.6, -0.2, 0.3, 0.25, 0.28), 0.07), diSide(y, z), 0.03);
const fThalRaw = (x, y, z) => smin(sdEll(x, y, z, 0.14, 0.0, -0.06, 0.13, 0.12, 0.2), sdEll(x, y, z, 0.2, -0.04, -0.3, 0.17, 0.15, 0.2), 0.08);
const VENT = [[0.12, 0.1, 0.46, 0.06], [0.14, 0.18, 0.28, 0.075], [0.15, 0.2, 0.0, 0.07], [0.18, 0.18, -0.3, 0.065], [0.28, 0.12, -0.5, 0.09], [0.25, 0.1, -0.82, 0.045]];
const VENT_T = [[0.3, 0.1, -0.52, 0.06], [0.42, -0.08, -0.38, 0.05], [0.5, -0.2, -0.1, 0.045], [0.52, -0.26, 0.18, 0.04]];
const fVentA = tubeSDF(VENT), fVentB = tubeSDF(VENT_T);
const fVent = (x, y, z) => smin(smin(fVentA(x, y, z), fVentB(x, y, z), 0.04), sdEll(x, y, z, 0.17, 0.2, -0.08, 0.11, 0.055, 0.42), 0.04);
const fThal = (x, y, z) => Math.max(fThalRaw(x, y, z), 0.015 - diSide(y, z), 0.01 - fVent(x, y, z));
const fHypoRaw = (x, y, z) => smin(sdEll(x, y, z, 0, -0.25, 0.08, 0.1, 0.1, 0.17), sdEll(Math.abs(x), y, z, 0.035, -0.34, -0.05, 0.04, 0.04, 0.04), 0.03);
const fHypo = (x, y, z) => Math.max(fHypoRaw(x, y, z), 0.012 - fThal(Math.abs(x), y, z), 0.012 - fStem(x, y, z));
const fPit = (x, y, z) => Math.max(smin(sdEll(x, y, z, 0, -0.55, 0.2, 0.1, 0.055, 0.08), segDist(x, y, z, 0, -0.33, 0.14, 0, -0.52, 0.19) - 0.022, 0.03), 0.004 - fHypoRaw(x, y, z));
const fPineal = (x, y, z) => Math.max(sdEll(x, y, z, 0, -0.03, -0.49, 0.032, 0.032, 0.055), 0.01 - fStem(x, y, z));
const CAUD = [[0.22, 0.1, 0.46, 0.1], [0.26, 0.18, 0.25, 0.08], [0.28, 0.2, 0.0, 0.055], [0.3, 0.17, -0.3, 0.04], [0.38, 0.06, -0.5, 0.03]];
const fCaud = tubeSDF(CAUD);
const fBasal = (x, y, z) => Math.min(fCaud(x, y, z), smin(sdEll(x, y, z, 0.5, -0.04, 0.02, 0.09, 0.17, 0.27), sdEll(x, y, z, 0.4, -0.07, -0.02, 0.06, 0.12, 0.17), 0.03));
const HIPP = [[0.52, -0.36, 0.2, 0.065], [0.5, -0.3, -0.05, 0.06], [0.44, -0.2, -0.3, 0.05], [0.33, -0.06, -0.48, 0.04]];
const fHipp = tubeSDF(HIPP);
const fAmyg = (x, y, z) => sdEll(x, y, z, 0.5, -0.33, 0.36, 0.08, 0.075, 0.09);
const NIGRA = [[0.06, -0.355, -0.15, 0.022], [0.12, -0.31, -0.22, 0.026], [0.16, -0.25, -0.3, 0.02]];
const fNigra = tubeSDF(NIGRA, 8);
const CC = [[-0.02, 0.42, 0.045], [0.1, 0.6, 0.065], [0.27, 0.52, 0.05], [0.34, 0.2, 0.042], [0.35, -0.15, 0.042], [0.29, -0.45, 0.05], [0.14, -0.62, 0.075]];
const fCCyz = tubeSDF(CC.map(([y, z, r]) => [0, y, z, r]), 18);
const FORNIX = [[0, 0.12, -0.55, 0.03], [0, 0.21, -0.36, 0.034], [0, 0.235, -0.1, 0.034], [0, 0.19, 0.07, 0.033], [0, 0.07, 0.17, 0.03], [0, -0.07, 0.17, 0.026]];
const fFornix = tubeSDF(FORNIX, 14);
const fCC = (x, y, z) => { const c = smax(fCCyz(0, y, z), Math.abs(x) - 0.42 + 0.1 * smooth(0.2, 0.6, Math.abs(z)), 0.06); return Math.abs(x) > 0.12 || y > 0.32 ? c : Math.min(c, fFornix(Math.abs(x) * 0.8, y, z)); };
const fSeptum = (x, y, z) => Math.max(Math.abs(x) - 0.008, Math.hypot((y - 0.25) / 0.1, (z + 0.06) / 0.43) - 1);

const thal = deepPart('thalamus', fThal, [0.0, -0.22, -0.54], [0.4, 0.16, 0.18]);
const pineal = deepPart('pineal', fPineal, [-0.06, -0.09, -0.57], [0.06, 0.03, -0.41], { mid: true, h: 0.008 });
const hypo = deepPart('hypothalamus', fHypo, [-0.14, -0.4, -0.12], [0.14, -0.13, 0.28], { mid: true, h: 0.012 });
const pit = deepPart('pituitary', fPit, [-0.13, -0.63, 0.08], [0.13, -0.3, 0.3], { mid: true, h: 0.01 });
const basal = deepPart('basal', fBasal, [0.1, -0.24, -0.58], [0.62, 0.3, 0.6]);
const vent = deepPart('ventricles', fVent, [0.04, -0.33, -0.9], [0.6, 0.31, 0.56], { h: 0.015 });
const hipp = deepPart('hippocampus', fHipp, [0.26, -0.45, -0.56], [0.6, 0.0, 0.3], { h: 0.013 });
const amyg = deepPart('amygdala', fAmyg, [0.4, -0.43, 0.25], [0.6, -0.23, 0.47], { h: 0.012 });
const nigra = deepPart('nigra', fNigra, [0.02, -0.4, -0.35], [0.2, -0.21, -0.11], { h: 0.009, color: '#3a2428' });
const corpus = deepPart('corpus', fCC, [-0.46, -0.13, -0.72], [0.46, 0.45, 0.7], { mid: true, h: 0.018, color: '#e6d8cb' });
const septum = new THREE.Mesh(sdfGeo(fSeptum, [-0.03, 0.13, -0.52], [0.03, 0.37, 0.4], 0.01), mat({ color: '#b99486', roughness: 0.5, transparent: true, opacity: 0.8, side: THREE.DoubleSide }));
septum.raycast = () => {}; brain.add(septum); addLayer('deep', septum);
Object.assign(deepMats.ventricles, { roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.08 });
const centroid = (pts) => pts.reduce((a, p) => a.add(V3(p[0], p[1], p[2])), V3(0, 0, 0)).multiplyScalar(1 / pts.length);
const HIPP_C = centroid(HIPP), VENT_C = centroid(VENT.concat(VENT_T));

/* ---------- Brainstem (four segments) and cerebellum ---------- */
const STEM_CUTS = [['midbrain', 0.2, -0.37], ['pons', -0.37, -0.86], ['medulla', -0.86, -1.22], ['cord', -1.22, -2.3]];
const stemMeshes = {}, STEM_COL = { midbrain: '#d6a39a', pons: '#d39b94', medulla: '#d7a69c', cord: '#e2bcae' };
for (const [k, top, bot] of STEM_CUTS) {
  const f = (x, y, z) => Math.max(fStem(x, y, z), y - top, bot - y);
  const geo = sdfGeo(f, [-0.36, bot - 0.03, -0.72], [0.36, Math.min(top, 0.1) + 0.03, 0.1], 0.017);
  const o = new THREE.Mesh(geo, mat(deepLook(STEM_COL[k]))); brain.add(o); addPart(k, o, 'hind'); stemMeshes[k] = o;
}
const CB_F = [-0.5, -0.64], CB_Q = [0.04, -0.82];
const cbBase = (x, y, z) => {
  let d = sdEll(Math.abs(x), y, z, 0.42, -0.64, -0.86, 0.56, 0.35, 0.54);
  d = smin(d, sdEll(x, y, z, 0, -0.62, -0.88, 0.24, 0.37, 0.48), 0.12);
  if (d > 0.14 || Math.abs(x) > 0.5 || z < -0.85) return d;
  return smax(d, -(fStem(x, y, z) - 0.07), 0.06);
};
const cbField = (x, y, z) => {
  const d = cbBase(x, y, z); if (Math.abs(d) > 0.12) return d;
  const r = Math.hypot(x * 0.35, y - CB_Q[0], (z - CB_Q[1]) * 0.55);
  const fis = Math.pow(0.5 + 0.5 * Math.cos(r * 130 + 1.1 * Math.sin(x * 5 + z * 3)), 3);
  return d + 0.014 * fis + 0.045 * Math.exp(-(((r - 0.83) / 0.022) ** 2));
};
const cbGeo = surfaceNets(cbField, [-1.0, -1.04, -1.46], [1.0, -0.2, -0.24], 0.018, (P) => {
  const col = new Float32Array(P.length), a = new THREE.Color('#c48a8e'), b = new THREE.Color('#5a2a38'), c = new THREE.Color();
  for (let i = 0; i < P.length; i += 3) { const r = Math.hypot(P[i] * 0.35, P[i + 1] - CB_Q[0], (P[i + 2] - CB_Q[1]) * 0.55); const fis = Math.pow(0.5 + 0.5 * Math.cos(r * 130 + 1.1 * Math.sin(P[i] * 5 + P[i + 2] * 3)), 2); c.copy(a).lerp(b, fis * 0.7); col[i] = c.r; col[i + 1] = c.g; col[i + 2] = c.b; }
  return { color: new THREE.BufferAttribute(col, 3) };
});
const cbMat = mat({ side: THREE.DoubleSide, vertexColors: true, roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.4, sheen: 0.2, sheenColor: new THREE.Color('#ffb4c8') });
const cerebellum = new THREE.Mesh(cbGeo, cbMat); brain.add(cerebellum); addPart('cerebellum', cerebellum, 'hind');
const buildMs = performance.now() - t0Build;


/* ---------- Disease props: clot, tumour, MS plaques ---------- */
const tumorC = V3(0.62, 0.2, -0.16);
const tumorMat = mat({ color: '#b8336a', roughness: 0.6, clearcoat: 0.3 });
const tumor = new THREE.Mesh(lumpy(new THREE.IcosahedronGeometry(1, 4), 0.12, 3), tumorMat); tumor.position.copy(tumorC); tumor.visible = false; brain.add(tumor);
const edema = new THREE.Mesh(lumpy(new THREE.IcosahedronGeometry(1, 3), 0.1, 5), mat({ color: '#e8d9a0', roughness: 0.7 })); edema.position.copy(tumorC); edema.visible = false; brain.add(edema);
const LESIONS = [[0.2, 0.3, 0.25, 0.05], [0.26, 0.28, -0.16, 0.05], [0.0, 0.38, -0.16, 0.045], [-0.25, 0.3, -0.17, 0.05], [0.4, 0.1, -0.15, 0.04], [-0.45, 0.06, -0.16, 0.045],
  [0.0, 0.37, 0.05, 0.04], [0.3, 0.24, -0.38, 0.05], [-0.22, 0.3, 0.12, 0.045], [-0.36, 0.18, -0.58, 0.05], [0.0, 0.34, -0.38, 0.04], [0.04, -0.65, -0.3, 0.04],
  [0.78, 0.68, 0.2, 0.035], [-0.8, 0.58, -0.4, 0.035], [0.2, 0.2, 0.45, 0.04], [-0.05, -0.3, -0.28, 0.035], [0.35, -0.65, -0.85, 0.04], [0.02, -1.7, -0.52, 0.035], [-0.18, 0.22, 0.42, 0.04], [0.5, 0.35, -0.6, 0.04]];
const lesionMat = mat({ color: '#ffcf5c', roughness: 0.5, emissive: '#5a3a00', emissiveIntensity: 0.4 });
const lesionGeo = lumpy(new THREE.IcosahedronGeometry(1, 2), 0.12, 2);
const lesions = LESIONS.map(([x, y, z]) => { const o = new THREE.Mesh(lesionGeo, lesionMat); o.position.set(x, y, z); o.scale.setScalar(0.001); o.visible = false; brain.add(o); return o; });


/* ---------- Arteries ---------- */
const artMat = mat({ color: '#e5404c', roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.25 });
const mcaLMat = mat({ color: '#e5404c', roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.25 });
const arteries = new THREE.Group(); brain.add(arteries);
function artery(pts, r0, r1 = r0, m = artMat, mirror = true) {
  for (const sx of mirror ? [1, -1] : [1]) {
    const c = curve(pts.map(p => [p[0] * sx, p[1], p[2]]));
    const o = new THREE.Mesh(vtube(c, t => lerp(r0, r1, t), Math.max(24, pts.length * 10), 10), sx === 1 ? m : artMat);
    arteries.add(o); addPart('arteries', o, 'vessels');
  }
}
artery([[0.2, -1.3, 0.0], [0.22, -0.95, 0.04], [0.24, -0.68, 0.16], [0.26, -0.55, 0.2], [0.17, -0.44, 0.14]], 0.045, 0.04);
{ const half = [[0, -0.41, 0.3], [0.09, -0.42, 0.3], [0.17, -0.44, 0.14], [0.16, -0.45, 0.02], [0.08, -0.44, -0.05], [0, -0.43, -0.06]];
  const ring = new THREE.CatmullRomCurve3(half.concat(half.slice(1, -1).reverse().map(p => [-p[0], p[1], p[2]])).map(p => V3(...p)), true, 'centripetal');
  const o = new THREE.Mesh(vtube(ring, () => 0.024, 90, 10), artMat); arteries.add(o); addPart('arteries', o, 'vessels'); }
artery([[0, -0.43, -0.04], [0, -0.56, 0.11], [0, -0.75, 0.11], [0, -0.88, 0.02]], 0.036, 0.036, artMat, false);
artery([[0, -0.88, 0.0], [0.07, -1.05, -0.2], [0.12, -1.35, -0.33], [0.16, -1.95, -0.42]], 0.03);
artery([[0.09, -0.42, 0.3], [0.03, -0.34, 0.45], [0.022, -0.12, 0.66], [0.022, 0.2, 0.8], [0.022, 0.55, 0.55], [0.022, 0.66, 0.05], [0.022, 0.6, -0.45], [0.022, 0.42, -0.85]], 0.024, 0.016);
artery([[0.08, -0.44, -0.05], [0.24, -0.42, -0.2], [0.34, -0.38, -0.5], [0.3, -0.34, -0.85], [0.2, -0.3, -1.2], [0.08, -0.18, -1.45]], 0.026, 0.016);
const SYL_PT = surfacePt(0.02, 0.15, 0.03) || [1.3, 0.02, 0.15];
artery([[0.17, -0.44, 0.14], [0.4, -0.38, 0.2], [0.62, -0.3, 0.2], [0.85, -0.2, 0.18], [1.1, -0.08, 0.16], SYL_PT], 0.034, 0.03, mcaLMat);
for (const [ty, tz] of [[0.3, 0.95], [0.6, 0.66], [0.88, 0.3], [0.96, 0.02], [0.9, -0.36], [0.46, -0.86], [-0.24, -0.66], [-0.34, 0.42]]) {
  const pts = [SYL_PT];
  for (let i = 1; i <= 12; i++) { const t = i / 12, y = lerp(SYL_PT[1], ty, t) + 0.04 * Math.sin(t * 9 + ty * 5), z = lerp(SYL_PT[2], tz, t) + 0.04 * Math.sin(t * 7 + tz * 4); const p = surfacePt(y, z, 0.022); if (p) pts.push(p); }
  if (pts.length > 4) artery(pts, 0.026, 0.012, mcaLMat);
}
const clot = new THREE.Mesh(lumpy(new THREE.IcosahedronGeometry(1, 3), 0.15, 4), mat({ color: '#4a0d16', roughness: 0.55, clearcoat: 0.4, emissive: '#2a0006' }));
clot.position.set(0.66, -0.29, 0.2); clot.visible = false; arteries.add(clot);


/* ---------- Skull (a see-through shell) ---------- */
const skullF = (x, y, z) => {
  const o = sdEll(x, y, z, 0, 0.12, -0.05, 1.62, 1.38, 2.0);
  return smax(smax(o, -(o + 0.09), 0.02), -0.62 - (1.7 - z) * 0.2 - y, 0.04);
};
const skullMat = mat({ color: '#efe3cc', roughness: 0.4, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide, clearcoat: 0.6 });
const skull = new THREE.Mesh(sdfGeo(skullF, [-1.75, -1.4, -2.15], [1.75, 1.6, 2.1], 0.035), skullMat);
skull.renderOrder = 5; model.add(skull); addPart('skull', skull, 'skull');


/* =====================================================================
   Cut faces. Each group of closed meshes marks its cross-section in the
   stencil buffer (back faces +1, front faces −1); a flat cap drawn on the
   cut plane then fills exactly that shape — grey matter, white matter,
   the arbor vitae of the cerebellum and each deep structure.
   ===================================================================== */
const CAP_GEO = { x: new THREE.PlaneGeometry(9, 9).rotateY(Math.PI / 2), z: new THREE.PlaneGeometry(9, 9) };
const CAPU = { uTumC: { value: tumorC }, uTumR: { value: 0.1 }, uOff: { value: V3(0, 0, 0) } };
const capGroups = [];
function capMaterial(color, pattern) {
  const m = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, stencilWrite: true, stencilRef: 0, stencilFunc: THREE.NotEqualStencilFunc, stencilFail: THREE.ReplaceStencilOp, stencilZFail: THREE.ReplaceStencilOp, stencilZPass: THREE.ReplaceStencilOp });
  m.clippingPlanes = NO_CLIP;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, CAPU);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <project_vertex>', '#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    let pat = 'diffuseColor.rgb *= 0.94 + 0.06 * sin(P.x * 90.0 + sin(P.y * 70.0) * 2.0) * sin(P.y * 83.0 + P.z * 61.0);';
    if (pattern === 'cb') pat += `
  { vec2 d = vec2(P.y + 0.5, P.z + 0.64); float th = atan(d.x, d.y), r = length(d);
    float e = length(vec2((P.y + 0.62) / 0.37, (P.z + 0.88) / 0.48));
    float tw = 0.07 * sin(r * 18.0);
    float mainB = smoothstep(0.6 + 0.3 * smoothstep(0.1, 0.5, r), 0.7 + 0.3 * smoothstep(0.1, 0.5, r) + 0.02, cos((th + tw) * 7.0 + 1.3));
    float side = smoothstep(0.55, 0.8, cos((th - tw) * 30.0)) * smoothstep(-0.2, 0.3, cos((th + tw) * 7.0 + 1.3)) * smoothstep(0.16, 0.26, r);
    float w = max(1.0 - smoothstep(0.08, 0.12, r), max(mainB, side * 0.95) * (1.0 - smoothstep(0.74, 0.86, e)));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.96, 0.92, 0.88), w); }`;
    if (pattern === 'tumor') pat += `
  { float dn = distance(P, uTumC) / uTumR;
    vec3 core = vec3(0.32, 0.2, 0.2) * (0.8 + 0.2 * sin(P.x * 140.0) * sin(P.y * 120.0));
    diffuseColor.rgb = mix(core, diffuseColor.rgb, smoothstep(0.5, 0.62, dn)); }`;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; uniform vec3 uTumC, uOff; uniform float uTumR;')
      .replace('#include <color_fragment>', '#include <color_fragment>\nvec3 P = vWP - uOff;\n' + pat);
  };
  m.customProgramCacheKey = () => 'brain-cap-' + (pattern || 'plain');
  return m;
}
function capGroup(meshes, color, pattern, atrophy) {
  const order = 10 + capGroups.length * 3;
  for (const m of meshes) for (const [side, op] of [[THREE.BackSide, THREE.IncrementWrapStencilOp], [THREE.FrontSide, THREE.DecrementWrapStencilOp]]) {
    const sm = new THREE.MeshBasicMaterial({ side, colorWrite: false, depthWrite: false, depthTest: false, stencilWrite: true, stencilFunc: THREE.AlwaysStencilFunc, stencilFail: op, stencilZFail: op, stencilZPass: op });
    sm.clippingPlanes = CLIP_ALL; sm.side_ = side; if (atrophy) atrophyPatch(sm);
    const s = new THREE.Mesh(m.geometry, sm); s.renderOrder = order; s.raycast = () => {}; m.add(s);
  }
  const g = { meshes, caps: {} };
  for (const ax of ['x', 'z']) { const c = new THREE.Mesh(CAP_GEO[ax], capMaterial(color, pattern)); c.renderOrder = order + 1; c.visible = false; c.raycast = () => {}; model.add(c); g.caps[ax] = c; }
  capGroups.push(g); return g;
}
const capOf = {};
capOf.cortex = capGroup([cortexL, cortexR], '#b58a86', null, true);
capGroup([whiteL, whiteR], '#efe5da');
capOf.corpus = capGroup(corpus, '#f7f0e6');
capOf.basal = capGroup(basal, '#c98a6c');
capOf.thalamus = capGroup(thal, '#9f86d6');
capOf.hypothalamus = capGroup(hypo, '#d9739f');
capOf.pituitary = capGroup(pit, '#e86f84');
capOf.pineal = capGroup(pineal, '#d9a35a');
capOf.hippocampus = capGroup(hipp, '#e0aa3a');
capOf.amygdala = capGroup(amyg, '#e0874a');
capOf.ventricles = capGroup(vent, '#3f78a8');
for (const [k] of STEM_CUTS) capOf[k] = capGroup([stemMeshes[k]], new THREE.Color(STEM_COL[k]).lerp(new THREE.Color('#f3e6dc'), 0.35));
capOf.nigra = capGroup(nigra, '#2c1b20');
capOf.cerebellum = capGroup([cerebellum], '#a6736f', 'cb');
capGroup([edema], '#e3cf8f');
capGroup([tumor], '#c2417a', 'tumor');
capGroup(lesions, '#ffcf5c');

/* Clicking a cut face: find the structure under the click on the plane */
function partAtPoint(p) {
  const ax = Math.abs(p.x), x = p.x, y = p.y, z = p.z, L = state.layers;
  if (L.deep) {
    if (fNigra(ax, y, z) < 0) return 'nigra';
    const hs = hipp[0].scale.y, hp = V3(ax, y, z).sub(HIPP_C).multiplyScalar(1 / hs).add(HIPP_C);
    if (fHipp(hp.x, hp.y, hp.z) < 0) return 'hippocampus';
    if (fAmyg(ax, y, z) < 0) return 'amygdala';
    if (fThal(ax, y, z) < 0) return 'thalamus';
    if (fHypo(x, y, z) < 0) return 'hypothalamus';
    if (fPit(x, y, z) < 0) return 'pituitary';
    if (fPineal(x, y, z) < 0) return 'pineal';
    if (fBasal(ax, y, z) < 0) return 'basal';
    const vs = vent[0].scale.y, vp = V3(ax, y, z).sub(VENT_C).multiplyScalar(1 / vs).add(VENT_C);
    if (fVent(vp.x, vp.y, vp.z) < 0) return 'ventricles';
    if (fCC(x, y, z) < 0) return 'corpus';
  }
  if (L.hind) {
    if (fStem(x, y, z) < 0) for (const [k, top, bot] of STEM_CUTS) if (y <= top && y > bot) return k;
    if (cbField(x, y, z) < 0) return 'cerebellum';
  }
  if (L.cortex && hemiField(ax, y, z) < 0) return REG_PART[regionAt(ax, y, z, x > 0)];
  return null;
}
const slicePicker = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ visible: false }));
slicePicker.material.clippingPlanes = NO_CLIP;
{
  const hp = new THREE.Vector3();
  slicePicker.raycast = (rc, out) => {
    const plane = clipCur.x < 1.5 ? planeX : clipCur.z < 1.5 ? planeZ : null; if (!plane) return;
    if (!rc.ray.intersectPlane(plane, hp)) return;
    const k = partAtPoint(brain.worldToLocal(hp.clone())); if (!k) return;
    out.push({ distance: rc.ray.origin.distanceTo(hp), point: hp.clone(), object: slicePicker });
    slicePicker.userData.last = k;
  };
  slicePicker.userData.partAt = () => slicePicker.userData.last;
  model.add(slicePicker); addPickable(slicePicker);
}


/* =====================================================================
   Nerve signals: sparks running along the main pathways
   ===================================================================== */
const PATHS = {
  move: { c: '#ff9f0a', pts: [[0.62, 0.95, 0.14], [0.45, 0.5, 0.06], [0.32, 0.12, -0.02], [0.14, -0.25, -0.14], [0.09, -0.6, -0.12], [0.07, -1.0, -0.34], [0.0, -1.35, -0.45], [-0.06, -1.7, -0.5], [-0.06, -2.1, -0.53]] },
  feel: { c: '#64d2ff', pts: [[-0.05, -2.1, -0.56], [-0.05, -1.6, -0.54], [0.03, -1.25, -0.47], [0.08, -0.8, -0.38], [0.14, -0.35, -0.32], [0.2, -0.06, -0.32], [0.38, 0.32, -0.22], [0.6, 0.88, -0.22]] },
  see: { c: '#ff6b81', pts: [[0.22, -0.44, 1.05], [0.1, -0.42, 0.45], [0.02, -0.4, 0.24], [0.18, -0.33, 0.02], [0.3, -0.18, -0.42], [0.45, 0.0, -0.75], [0.32, 0.06, -1.22], [0.12, 0.08, -1.5]] },
  hear: { c: '#5ee6c9', pts: [[0.2, -0.85, -0.38], [0.22, -0.55, -0.42], [0.2, -0.3, -0.44], [0.27, -0.15, -0.44], [0.55, -0.05, -0.18], [0.92, -0.06, -0.04], [1.15, -0.05, 0.02]] },
  speak: { c: '#bf5af2', left: true, pts: [[1.22, 0.0, -0.44], [1.14, 0.3, -0.36], [1.12, 0.36, 0.05], [1.16, 0.2, 0.42], [1.26, 0.04, 0.62]] },
  remember: { c: '#fbbf24', pts: [[0.5, -0.32, 0.12], [0.45, -0.22, -0.3], [0.3, -0.04, -0.5], [0.14, 0.12, -0.4], [0.06, 0.14, -0.05], [0.04, -0.06, 0.12], [0.05, -0.26, -0.06], [0.16, -0.04, -0.12], [0.1, 0.44, 0.0], [0.1, 0.46, -0.45], [0.32, 0.02, -0.56], [0.46, -0.26, -0.15]] },
  dopa: { c: '#ff9f0a', pts: [[0.12, -0.31, -0.22], [0.22, -0.16, -0.06], [0.36, -0.08, 0.02], [0.48, -0.04, 0.08]] },
  dopa2: { c: '#ff9f0a', pts: [[0.12, -0.31, -0.22], [0.18, -0.08, 0.02], [0.23, 0.08, 0.26]] },
};
const TASKS = {
  move: { paths: ['move', 'dopa', 'dopa2'], a: 5, b: -1, glow: ['cerebellum', 'basal'], c: '#ff9f0a' },
  feel: { paths: ['feel'], a: 6, b: -1, glow: ['thalamus'], c: '#64d2ff' },
  see: { paths: ['see'], a: 4, b: -1, glow: ['thalamus'], c: '#ff6b81' },
  hear: { paths: ['hear'], a: 9, b: -1, glow: ['thalamus'], c: '#5ee6c9' },
  speak: { paths: ['speak'], a: 7, b: 8, glow: [], c: '#bf5af2' },
  remember: { paths: ['remember'], a: -1, b: -1, glow: ['hippocampus', 'amygdala'], c: '#fbbf24' },
};
const tracks = [];
for (const [k, P] of Object.entries(PATHS)) for (const sx of P.left ? [1] : [1, -1]) {
  const c = curve(P.pts.map(p => [p[0] * sx, p[1], p[2]])), lut = c.getSpacedPoints(160);
  tracks.push({ k, sx, lut, len: c.getLength(), col: new THREE.Color(P.c) });
}
const SPARKS = [];
tracks.forEach((tr, ti) => { const n = Math.round(clamp(tr.len * 9, 8, 24)); for (let i = 0; i < n; i++) SPARKS.push({ ti, ph: Math.random(), sp: 0.4 + Math.random() * 0.25 }); });
const sparkPos = new Float32Array(SPARKS.length * 3), sparkCol = new Float32Array(SPARKS.length * 3);
const sparkGeo = new THREE.BufferGeometry();
sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3)); sparkGeo.setAttribute('color', new THREE.BufferAttribute(sparkCol, 3));
const sparkMat = mat({ size: 0.075, map: DOT, vertexColors: true, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }, CLIP_ALL, THREE.PointsMaterial);
const sparks = new THREE.Points(sparkGeo, sparkMat); sparks.frustumCulled = false; sparks.renderOrder = 200; brain.add(sparks); addLayer('signals', sparks);
const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };


/* =====================================================================
   EEG: a healthy rhythm and each condition's version of it
   ===================================================================== */
const eeg = { t: 0, seize: 0, seizePh: 0 };
const G = (x, w) => Math.exp(-(x * x) / (2 * w * w));
const EEG_N = { a: 1, af: 10, th: 0.12, de: 0.06, be: 0.25 };
function eegCore(t, p) {
  const env = 0.72 + 0.28 * Math.sin(t * 1.9) * Math.sin(t * 0.53 + 1);
  let v = p.a * env * Math.sin(TAU * p.af * t + 0.6 * Math.sin(t * 1.1));
  v += p.be * (0.5 * Math.sin(TAU * 19 * t + 0.3) + 0.35 * Math.sin(TAU * 23.5 * t + 1.7));
  v += p.th * (0.8 * Math.sin(TAU * 5.6 * t + 0.4) + 0.5 * Math.sin(TAU * 6.7 * t + 2.1));
  v += p.de * (0.9 * Math.sin(TAU * 1.3 * t + 0.2) + 0.7 * Math.sin(TAU * 2.2 * t + 1.3) + 0.5 * Math.sin(TAU * 3.1 * t + 2.6));
  v += 0.12 * (Math.sin(TAU * 13.3 * t + 0.9) + 0.6 * Math.sin(TAU * 31 * t) + 0.7 * Math.sin(TAU * 8.1 * t + 2.2));
  return v * 0.5;
}
const eegHealthyAt = t => eegCore(t, EEG_N);
function eegParams(k, s) {
  const p = { ...EEG_N };
  if (k === 'stroke' || k === 'tumor') { p.a = 1 - 0.55 * s; p.de = 0.06 + 1.25 * s; p.th = 0.12 + 0.3 * s; }
  else if (k === 'alzheimers') { p.af = 10 - 3.4 * s; p.a = 1 - 0.35 * s; p.th = 0.12 + 0.75 * s; p.de = 0.06 + 0.35 * s; p.be = 0.25 * (1 - 0.6 * s); }
  else if (k === 'parkinsons') { p.af = 10 - 1.4 * s; p.th = 0.12 + 0.2 * s; }
  else if (k === 'concussion') { p.a = 1 - 0.3 * s; p.th = 0.12 + 0.7 * s; p.af = 10 - 1.2 * s; }
  else if (k === 'ms') { p.th = 0.12 + 0.18 * s; p.af = 10 - 0.6 * s; }
  return p;
}
const seizurePeriod = s => lerp(16, 7, s), seizureLen = s => lerp(2.2, 4.6, s);
function eegAt(t) {
  const k = state.disease, s = sev[k] || 0;
  let v = eegCore(t, eegParams(k, s));
  if (k === 'epilepsy' && s > 0.01) {
    const P = seizurePeriod(s), D = seizureLen(s), ph = ((t % P) + P) % P;
    const amp = smooth(0, 0.5, ph) * (1 - smooth(D - 0.5, D, ph));
    const u = ((t * 3) % 1 + 1) % 1, sw = 2.6 * G(u - 0.12, 0.022) - 1.1 * Math.sin(Math.PI * clamp((u - 0.2) / 0.72, 0, 1));
    v = v * (1 - 0.85 * amp) + amp * sw * (0.6 + 0.4 * s);
    const n = Math.floor(t / 1.3), lt = t - n * 1.3;
    if (amp < 0.05 && hash(n, 3) < 0.35 * s) v += (1.7 * G(lt - 0.5, 0.012) - 0.6 * G(lt - 0.6, 0.05)) * s;
  }
  return v;
}
function dominantWave(k, s) {
  if (s < 0.05) return ['Alpha', '10 Hz'];
  if (k === 'epilepsy') return eeg.seize > 0.3 ? ['Spike-wave', '3 Hz'] : ['Alpha', 'spikes'];
  if (k === 'stroke' || k === 'tumor') return s > 0.4 ? ['Delta', '2 Hz'] : ['Alpha', 'slowed'];
  const f = eegParams(k, s).af; return [f < 8 ? 'Theta' : 'Alpha', f.toFixed(f < 10 ? 1 : 0).replace('.0', '') + ' Hz'];
}
let eegCv = null, eegRefCv = null, abilAt = 0;
const EW = 340, EH = 130, ERH = 104, ESPAN = 3, REF = '#d9dee6';
function drawEEG(cv, fn, col, H) {
  const dpr = 2, g = cv.getContext('2d');
  if (cv.width !== EW * dpr || cv.height !== H * dpr) { cv.width = EW * dpr; cv.height = H * dpr; }
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, EW, H);
  const pxs = EW / ESPAN, y0 = H * 0.5, k = H * 0.2;
  for (let i = 0; i <= ESPAN * 5; i++) { const x = Math.round(i * pxs * 0.2) + 0.5; g.strokeStyle = i % 5 ? 'rgba(120,170,255,.07)' : 'rgba(120,170,255,.16)'; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  for (let i = -4; i <= 4; i++) { const y = Math.round(y0 + i * H / 8) + 0.5; g.strokeStyle = i % 2 ? 'rgba(120,170,255,.07)' : 'rgba(120,170,255,.16)'; g.beginPath(); g.moveTo(0, y); g.lineTo(EW, y); g.stroke(); }
  const T = eeg.t, baseT = Math.floor(T / ESPAN) * ESPAN, cursor = (T - baseT) / ESPAN * EW;
  g.strokeStyle = col; g.lineWidth = 1.4; g.lineJoin = 'round'; g.beginPath();
  let pen = false;
  for (let px = 0; px <= EW; px += 0.5) {
    let tt = baseT + px / EW * ESPAN;
    if (tt > T) { tt -= ESPAN; if (tt + ESPAN - T < 0.12) { pen = false; continue; } }
    const y = clamp(y0 - fn(tt) * k, 2, H - 2);
    if (pen) g.lineTo(px, y); else { g.moveTo(px, y); pen = true; }
  }
  g.stroke();
  g.fillStyle = '#fff'; g.shadowColor = col; g.shadowBlur = 10; g.beginPath(); g.arc(cursor, clamp(y0 - fn(T) * k, 2, H - 2), 2.4, 0, TAU); g.fill(); g.shadowBlur = 0;
}
/* Share of normal function kept, per ability */
function abilities(k, s) {
  const D = DISEASES[k], gate = k === 'epilepsy' ? 0.25 + 0.75 * eeg.seize : 1;
  return ABIL.map(([a]) => 1 - (D.loss[a] || 0) * s * gate);
}
const functionPct = (k, s) => { const a = abilities(k, s); return Math.round(a.reduce((x, y) => x + y, 0) / a.length * 100); };


/* =====================================================================
   Labels
   ===================================================================== */
const sp = (y, z, off = 0.035) => surfacePt(y, z, off) || [1.2, y, z];
const LABEL_DEFS = [
  { k: 'frontal', p: sp(0.62, 0.85), layer: 'cortex' },
  { k: 'parietal', p: sp(0.95, -0.55), layer: 'cortex' },
  { k: 'temporal', p: sp(-0.34, 0.08), layer: 'cortex' },
  { k: 'occipital', p: sp(0.24, -1.38), layer: 'cortex', left: true },
  { minor: true, k: 'motor', p: sp(0.9, CEN(0.9) + 0.09), layer: 'cortex' },
  { minor: true, k: 'sensory', p: sp(0.84, CEN(0.84) - 0.1), layer: 'cortex', left: true },
  { minor: true, k: 'broca', p: sp(0.04, 0.6), layer: 'cortex' },
  { minor: true, k: 'wernicke', p: sp(SYL(-0.42) - 0.08, -0.42), layer: 'cortex', left: true },
  { minor: true, k: 'auditory', p: sp(SYL(0.05) - 0.07, 0.05), layer: 'cortex' },
  { k: 'cerebellum', p: [0.79, -0.82, -1.16], layer: 'hind', left: true },
  { mid: true, k: 'pons', p: [0, -0.74, 0.05], pCut: [0, -0.7, -0.2], layer: 'hind' },
  { mid: true, k: 'medulla', p: [0, -1.05, -0.28], pCut: [0, -1.05, -0.42], layer: 'hind' },
  { k: 'cord', p: [0, -1.9, -0.45], layer: 'hind' },
  { mid: true, k: 'midbrain', p: [0, -0.27, -0.33], layer: 'hind', inside: true },
  { k: 'corpus', p: [0, 0.38, -0.16], layer: 'deep', inside: true },
  { k: 'thalamus', p: [-0.06, -0.02, -0.15], layer: 'deep', inside: true, left: true },
  { mid: true, minor: true, k: 'pineal', p: [0, -0.03, -0.5], layer: 'deep', inside: true },
  { mid: true, k: 'hypothalamus', p: [0, -0.26, 0.08], layer: 'deep', inside: true, left: true },
  { mid: true, k: 'pituitary', p: [0, -0.55, 0.2], layer: 'deep', inside: true },
  { k: 'basal', p: [0.5, -0.04, -0.16], layer: 'deep', inside: true },
  { minor: true, k: 'hippocampus', p: [0.47, -0.27, -0.16], layer: 'deep', inside: true },
  { k: 'ventricles', p: [-0.16, 0.21, -0.16], layer: 'deep', inside: true, left: true },
  { minor: true, k: 'nigra', p: [0.12, -0.31, -0.22], layer: 'deep', inside: true },
  { k: 'arteries', p: SYL_PT, layer: 'vessels' },
  { k: 'skull', p: [0.95, 1.05, 0.7], layer: 'skull', whole: true },
];


/* =====================================================================
   Condition panel: live EEG with a healthy reference, abilities chart
   ===================================================================== */
function diseaseExtras(D, key) {
  return `
      <div class="sec"><h3>Live EEG · Brain waves</h3><div class="box">
        <div class="vitals"><div><b id="vWave" class="sm">–</b><span id="vWaveSub">Main rhythm</span></div><div><b id="vFn">–</b><span>Function</span></div><div><b id="vSide" class="sm">–</b><span>Side affected</span></div></div>
        <canvas class="chart" id="eegCv" width="${EW * 2}" height="${EH * 2}" aria-label="Live EEG"></canvas>
        <div class="ecg-meta"><span><i style="--lc:${D.c}"></i>${D.short} · <span id="eegStage"></span></span><span>30 mm/s · 50 µV</span></div>
        <canvas class="chart ecg-ref" id="eegRefCv" width="${EW * 2}" height="${ERH * 2}" aria-label="Healthy EEG for comparison"></canvas>
        <div class="ecg-meta"><span><i style="--lc:${REF}"></i>Healthy brain</span><span>Alpha · 10 Hz</span></div>
        <div class="callout">${ICONS.info}<span>${D.eeg}. The grey strip is a healthy brain at rest, for comparison.</span></div>
      </div></div>
      <div class="sec"><h3>Abilities affected</h3><div class="box">
        <div class="abil" id="abil">${ABIL.map(([, n]) => `<div class="abil-row"><span>${n}</span><div class="abil-bar"><i style="--c:${D.c};width:100%"></i></div><em>100%</em></div>`).join('')}</div>
        <div class="abil-legend"><span><i style="--lc:${D.c}"></i>${D.short}</span><span><i style="--lc:rgba(255,255,255,.2)"></i>Healthy = 100%</span></div>
      </div></div>`;
}
function updatePanel() {
  if (!eegCv) return;
  const k = state.disease, D = DISEASES[k], s = state.mode === 'disease' ? state.severity : 0, w = dominantWave(k, s), f = functionPct(k, s);
  $('#vWave').textContent = w[0]; $('#vWaveSub').textContent = `Rhythm · ${w[1]}`;
  const vf = $('#vFn'); vf.innerHTML = `${f}<small>%</small>`; vf.className = f < 60 ? 'bad' : f < 85 ? 'warn' : '';
  $('#vSide').textContent = s > 0.05 ? D.side : '—';
  $('#eegStage').textContent = state.mode === 'disease' ? stageOf(D, state.severity) : 'Normal';
  const a = abilities(k, s);
  $$('#abil .abil-row').forEach((r, i) => { const p = Math.round(a[i] * 100); $('i', r).style.width = p + '%'; $('em', r).textContent = p + '%'; });
}
function diseaseMount() { eegCv = $('#eegCv'); eegRefCv = $('#eegRefCv'); updatePanel(); }
function diseaseSync() { updatePanel(); }
function diseaseLeave() { eegCv = eegRefCv = null; }
function hudMetric(D) {
  const f = functionPct(state.disease, state.mode === 'disease' ? state.severity : 0);
  return `<span class="iop ${f < 60 ? 'high' : f < 85 ? 'warn' : ''}">Function ${f}%</span>`;
}


/* =====================================================================
   Kit hooks
   ===================================================================== */
function labelHidden(l, pos) { return pos.x > clipCur.x + 0.03 || pos.z > clipCur.z + 0.03; }
function onLayer() {}
function organHighlight(key, col, amt) {
  const r = PART_REG[key] || 0;
  BU.uHLLobe.value = r && r <= 4 ? r : -1; BU.uHLReg.value = r > 4 ? r : -1;
  BU.uHLCol.value.copy(col); BU.uHLAmt.value = r ? amt : 0;
}
function setTask(t) {
  state.task = t; $$('#taskChips button').forEach(b => b.classList.toggle('on', b.dataset.t === t));
  if (t && !state.layers.signals) setLayer('signals', true);
  const T = TASKS[t]; BU.uTaskA.value = T ? T.a : -1; BU.uTaskB.value = T ? T.b : -1; if (T) BU.uTaskCol.value.set(T.c);
}
function organInit() {
  $$('#taskChips button').forEach(b => b.addEventListener('click', () => setTask(state.task === b.dataset.t ? null : b.dataset.t)));
}

const ART_RED = new THREE.Color('#e5404c'), ART_DEAD = new THREE.Color('#4a2a3a'), NIG_D = new THREE.Color('#3a2428'), NIG_P = new THREE.Color('#e3c2b2');
const DEEP_KEYS = new Set(['thalamus', 'hypothalamus', 'pineal', 'pituitary', 'basal', 'nigra', 'hippocampus', 'amygdala', 'ventricles', 'corpus', 'midbrain']);
const cortexMats = [cortexL.material, cortexR.material];
let xray = 0, panelAt = 0;
function pivotScale(meshes, C, s) { for (const o of meshes) { const sx = Math.sign(o.scale.x) || 1; o.scale.set(sx * s, s, s); o.position.set(sx * C.x * (1 - s), C.y * (1 - s), C.z * (1 - s)); } }
function organFrame(dt, time) {
  eeg.t += dt; BU.uTime.value = time;
  const kk = 1 - Math.exp(-dt * 6);

  // epilepsy: seizures come and go
  const se = sev.epilepsy;
  if (se > 0.01) { const P = seizurePeriod(se), D = seizureLen(se), ph = ((eeg.t % P) + P) % P; eeg.seize = smooth(0, 0.5, ph) * (1 - smooth(D - 0.5, D, ph)); BU.uSeizeR.value = 0.2 + ph / D * 3.4; }
  else eeg.seize = 0;
  BU.uSeize.value = eeg.seize * clamp(se * 1.6, 0, 1);

  BU.uLobeAmt.value += ((state.layers.lobes ? 1 : 0) - BU.uLobeAmt.value) * kk;
  BU.uTaskAmt.value += ((state.task ? 0.9 : 0) - BU.uTaskAmt.value) * kk;

  // stroke: clot in the left middle cerebral artery, its branches darken, the cortex turns dusky
  const ss = sev.stroke; BU.uStroke.value = ss;
  clot.visible = ss > 0.02; clot.scale.setScalar(0.042 * (0.55 + 0.45 * ss));
  mcaLMat.color.copy(ART_RED).lerp(ART_DEAD, ss * 0.9);
  // concussion: the brain slams forward and rebounds inside the skull
  const sc = sev.concussion; BU.uBruise.value = sc;
  if (sc > 0.005) { const ph = time % 2.8; brain.position.z = sc * 0.075 * Math.exp(-ph * 2.4) * Math.sin(ph * 9.5); } else brain.position.z = 0;
  CAPU.uOff.value.copy(brain.position);
  // Alzheimer's: shrinking cortex and hippocampus, larger ventricles
  const sa = sev.alzheimers; BU.uAtrophy.value = sa;
  pivotScale(hipp, HIPP_C, 1 - 0.42 * sa); pivotScale(vent, VENT_C, 1 + 0.55 * sa);
  // Parkinson's: the substantia nigra loses its pigment
  deepMats.nigra.color.copy(NIG_D).lerp(NIG_P, sev.parkinsons);
  capOf.nigra.caps.x.material.color.copy(NIG_D).lerp(NIG_P, sev.parkinsons * 0.9); capOf.nigra.caps.z.material.color.copy(capOf.nigra.caps.x.material.color);
  // MS: plaques appear one by one
  const sm = sev.ms;
  lesions.forEach((o, i) => { const a = clamp((sm - i / lesions.length * 0.85) / 0.15, 0, 1); o.visible = a > 0.01; o.scale.setScalar(LESIONS[i][3] * Math.max(a, 0.01)); });
  // tumour: grows, with a swollen halo
  const st = sev.tumor, R = 0.05 + 0.19 * st;
  tumor.visible = edema.visible = st > 0.02; tumor.scale.setScalar(R); edema.scale.setScalar(R * 1.55); CAPU.uTumR.value = R;

  // a task lights up its areas
  const T = TASKS[state.task], pulse = (0.32 + 0.14 * Math.sin(time * 3.2)) * BU.uTaskAmt.value;
  for (const key of ['thalamus', 'basal', 'hippocampus', 'amygdala']) { const m = deepMats[key], on = T && T.glow.includes(key); m.emissive.set(on ? T.c : '#000'); m.emissiveIntensity = on ? pulse : 0; }
  cbMat.emissive.set(T && T.glow.includes('cerebellum') ? T.c : '#000'); cbMat.emissiveIntensity = T && T.glow.includes('cerebellum') ? pulse * 0.8 : 0;

  // x-ray: a deep structure picked in the whole view shows through the cortex
  const deepSel = hlKey && DEEP_KEYS.has(hlKey) && !cutActive();
  xray += ((deepSel ? 1 : 0) - xray) * kk;
  for (const m of cortexMats) { m.opacity = 1 - 0.74 * xray; m.depthWrite = xray < 0.05; }

  // cut faces follow the cut planes
  whiteL.visible = whiteR.visible = state.layers.cortex && cutActive();
  for (const g of capGroups) {
    const vis = g.meshes.some(isShown);
    g.caps.x.visible = vis && clipCur.x < 2.5; g.caps.x.position.x = clipCur.x;
    g.caps.z.visible = vis && clipCur.z < 2.5; g.caps.z.position.z = clipCur.z;
  }

  // nerve signals
  const onDis = state.sel && state.sel.type === 'disease', dopaShow = onDis && state.disease === 'parkinsons' ? 1 : 0, msShow = onDis && state.disease === 'ms';
  for (const tr of tracks) {
    let b = T ? (T.paths.includes(tr.k) ? 1 : 0) : (msShow && !tr.k.startsWith('dopa') ? 0.6 : 0);
    if (tr.k.startsWith('dopa')) b = Math.max(b, dopaShow) * (1 - 0.9 * sev.parkinsons);
    if (tr.sx === 1 && ['move', 'feel', 'speak', 'hear'].includes(tr.k)) b *= 1 - 0.85 * ss;
    tr.b = Math.max(b, BU.uSeize.value * 0.9);
  }
  const v = 0.55 * (1 - 0.6 * sm) * (1 + 1.6 * BU.uSeize.value);
  const tick = Math.floor(time * 4);
  SPARKS.forEach((s, i) => {
    const tr = tracks[s.ti]; s.ph = (s.ph + dt * s.sp * v / tr.len) % 1;
    const f = s.ph * 160, j = Math.floor(f), a = tr.lut[j], c = tr.lut[Math.min(160, j + 1)], u = f - j;
    sparkPos[i * 3] = a.x + (c.x - a.x) * u; sparkPos[i * 3 + 1] = a.y + (c.y - a.y) * u; sparkPos[i * 3 + 2] = a.z + (c.z - a.z) * u;
    let br = tr.b * Math.pow(Math.sin(Math.PI * s.ph), 0.4);
    if (sm > 0.02 && hash(i, tick) < 0.55 * sm) br *= 0.1;
    sparkCol[i * 3] = tr.col.r * br; sparkCol[i * 3 + 1] = tr.col.g * br; sparkCol[i * 3 + 2] = tr.col.b * br;
  });
  sparkGeo.attributes.position.needsUpdate = true; sparkGeo.attributes.color.needsUpdate = true;

  // the condition panel
  if (eegCv) {
    const D = DISEASES[state.disease];
    drawEEG(eegCv, eegAt, state.mode === 'disease' ? D.c : REF, EH);
    if (eegRefCv) drawEEG(eegRefCv, eegHealthyAt, REF, ERH);
    if (time - panelAt > 0.15) { panelAt = time; updatePanel(); }
  }
}
