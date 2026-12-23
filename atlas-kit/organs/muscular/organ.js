/* =====================================================================
   Muscular Atlas — organ module for the Atlas kit (see atlas-kit/README.md)
   Model space: metres, feet at y = 0, x → patient's left, z → front,
   inside the group `sk` (scaled ×2), the same frame as the Skeletal Atlas.
   The muscles and bones are BodyParts3D models (© The Database Center for
   Life Science, CC BY 4.0) baked into organ.data — see tools/README.md.
   ===================================================================== */
const CONFIG = {
  id: 'muscular', heroView: 'hero', introCut: 'none', resetCut: 'none', quizCut: 'none',
  defaultDisease: 'strain', glass: [], minorDist: 3.4,
  quizPool: ['sternocleidomastoid', 'trapezius', 'deltoid', 'latissimusDorsi', 'pectoralisMajor', 'serratusAnterior', 'rectusAbdominis', 'externalOblique', 'bicepsBrachii', 'tricepsBrachii', 'brachioradialis', 'brachialis', 'flexorCarpiUlnaris', 'extensorDigitorum', 'gluteusMaximus', 'gluteusMedius', 'rectusFemoris', 'vastusLateralis', 'vastusMedialis', 'sartorius', 'gracilis', 'adductorLongus', 'bicepsFemoris', 'semitendinosus', 'gastrocnemius', 'soleus', 'calcanealTendon', 'tibialisAnterior', 'fibularisLongus', 'supraspinatus', 'infraspinatus', 'teresMajor', 'masseter', 'temporalis', 'diaphragm', 'psoasMajor'],
  quizLayers: ['superficial', 'deep'],
  conditionGroups: [
    ['Injuries', ['strain', 'rotatorCuff', 'achilles']],
    ['Muscle diseases', ['dmd', 'sarcopenia']],
  ],
  state: { tour: null, coded: false },
};
/* "Deep" fades away the superficial muscles so the deep layer shows */
const CUTS = { none: {}, deep: {} };


/* =====================================================================
   Content
   ===================================================================== */
/* Every muscle on its own, as anatomy textbooks teach them:
   [key, name, region, view, tag, origin, insertion, action, main action (short), nerve supply, clinical note, mesh-name match] */
const MUSCLE_TABLE = [
  ['temporalis', 'Temporalis', 'Head & neck', 'head', 'Fan-shaped jaw closer on the side of the skull', 'Temporal fossa and temporal fascia', 'Coronoid process and front of the ramus of the mandible', 'Elevates the mandible to close the jaw; its back fibres pull the jaw backward', 'Closes the jaw', 'Mandibular nerve (V3)', 'You can feel it bulge at the temple when you clench your teeth; tension here causes temple headaches. (Shaped for this atlas.)', '^temporalis$'],
  ['masseter', 'Masseter', 'Head & neck', 'head', 'The powerful chewing muscle over the angle of the jaw', 'Zygomatic arch', 'Lateral surface of the ramus and angle of the mandible', 'Elevates the mandible, closing the jaw with great force', 'Closes the jaw', 'Mandibular nerve (V3)', 'For its size one of the strongest muscles; it enlarges in people who grind their teeth. (Shaped for this atlas.)', '^masseter$'],
  ['sternocleidomastoid', 'Sternocleidomastoid', 'Head & neck', 'neck', 'The long strap on each side of the neck', 'Manubrium of the sternum and medial third of the clavicle', 'Mastoid process of the temporal bone', 'One side turns the face to the opposite side and tilts the head to its own side; both together flex the neck', 'Turns the head', 'Accessory nerve (CN XI)', 'A shortened sternocleidomastoid in babies causes torticollis (wry neck).', '^sternocleidomastoid$'],
  ['sternohyoid', 'Sternohyoid', 'Head & neck', 'neck', 'Strap muscle from the sternum to the hyoid', 'Back of the manubrium and medial clavicle', 'Body of the hyoid bone', 'Depresses the hyoid after swallowing', 'Lowers the hyoid', 'Ansa cervicalis (C1–C3)', 'One of the infrahyoid "strap" muscles that surgeons move aside to reach the thyroid gland.', '^sternohyoid$'],
  ['sternothyroid', 'Sternothyroid', 'Head & neck', 'neck', 'Strap muscle from the sternum to the thyroid cartilage', 'Back of the manubrium', 'Oblique line of the thyroid cartilage', 'Depresses the larynx', 'Lowers the larynx', 'Ansa cervicalis (C1–C3)', 'Lies under the sternohyoid, directly on the thyroid gland.', '^sternothyroid$'],
  ['thyrohyoid', 'Thyrohyoid', 'Head & neck', 'neck', 'Short strap from the thyroid cartilage to the hyoid', 'Oblique line of the thyroid cartilage', 'Body and greater horn of the hyoid', 'Depresses the hyoid, or raises the larynx when the hyoid is fixed', 'Raises the larynx', 'C1 fibres running with the hypoglossal nerve', 'Raises the larynx in swallowing to help close the airway.', '^thyrohyoid$'],
  ['omohyoid', 'Omohyoid', 'Head & neck', 'neck', 'Two-bellied strap from the scapula to the hyoid', 'Upper border of the scapula', 'Body of the hyoid (via an intermediate tendon)', 'Depresses the hyoid', 'Lowers the hyoid', 'Ansa cervicalis (C1–C3)', 'Its intermediate tendon crosses the internal jugular vein — a landmark in neck surgery.', '^omohyoid$'],
  ['mylohyoid', 'Mylohyoid', 'Head & neck', 'neck', 'The muscular floor of the mouth', 'Mylohyoid line on the inside of the mandible', 'Hyoid bone and a midline raphe', 'Raises the floor of the mouth and the hyoid in swallowing', 'Raises the mouth floor', 'Nerve to mylohyoid (V3)', 'Tooth infections spread above or below it depending on where the roots end.', '^mylohyoid$'],
  ['digastric', 'Digastric', 'Head & neck', 'neck', 'Two-bellied muscle under the jaw', 'Mastoid notch (posterior belly) and inside of the chin (anterior belly)', 'Intermediate tendon held to the hyoid', 'Opens the jaw and raises the hyoid', 'Opens the jaw', 'Facial nerve (posterior belly) and V3 (anterior belly)', 'Its two bellies have different nerves because they grow from different pharyngeal arches.', '^digastric$'],
  ['stylohyoid', 'Stylohyoid', 'Head & neck', 'neck', 'Thin muscle from the styloid process to the hyoid', 'Styloid process of the temporal bone', 'Body of the hyoid', 'Pulls the hyoid up and back in swallowing', 'Raises the hyoid', 'Facial nerve (CN VII)', 'It splits around the digastric tendon.', '^stylohyoid$'],
  ['scalenusAnterior', 'Scalenus Anterior', 'Head & neck', 'neck', 'Deep neck muscle to the first rib', 'Transverse processes of C3–C6', 'Scalene tubercle of the first rib', 'Lifts the first rib; bends and turns the neck', 'Lifts rib 1', 'Cervical nerves C4–C6', 'The subclavian vein passes in front of it and the artery behind — a key landmark.', '^scalenus anterior$'],
  ['scalenusMedius', 'Scalenus Medius', 'Head & neck', 'neck', 'The largest scalene muscle', 'Transverse processes of C2–C7', 'Upper surface of the first rib', 'Lifts the first rib; bends the neck sideways', 'Lifts rib 1', 'Cervical nerves C3–C8', 'The brachial plexus runs between it and scalenus anterior, where it can be squeezed (thoracic outlet syndrome).', '^scalenus medius$'],
  ['scalenusPosterior', 'Scalenus Posterior', 'Head & neck', 'neck', 'The smallest, deepest scalene', 'Transverse processes of C4–C6', 'Outer surface of the second rib', 'Lifts the second rib; bends the neck sideways', 'Lifts rib 2', 'Cervical nerves C6–C8', 'Like the other scalenes it works hard in breathless patients.', '^scalenus posterior$'],
  ['spleniusCapitis', 'Splenius Capitis', 'Back', 'back', 'Bandage-like muscle at the back of the neck', 'Ligamentum nuchae and spines of C7–T3', 'Mastoid process and the occipital bone', 'Extends the head and turns it to the same side', 'Extends the head', 'Posterior rami of cervical nerves', 'Commonly strained in whiplash injuries.', '^splenius capitis$'],
  ['spleniusCervicis', 'Splenius Cervicis', 'Back', 'back', 'The neck part of the splenius', 'Spines of T3–T6', 'Transverse processes of C1–C3', 'Extends the neck and turns it to the same side', 'Extends the neck', 'Posterior rami of cervical nerves', 'Lies below and to the side of splenius capitis.', '^splenius cervicis$'],
  ['levatorScapulae', 'Levator Scapulae', 'Back', 'back', 'Lifts the shoulder blade', 'Transverse processes of C1–C4', 'Superior angle and upper medial border of the scapula', 'Elevates the scapula and tilts it downward; bends the neck', 'Shrugs the scapula', 'Dorsal scapular nerve (C5) and C3–C4', 'A frequent source of the stiff "crick in the neck".', '^levator scapulae$'],
  ['trapezius', 'Trapezius', 'Back', 'back', 'The diamond-shaped muscle of the upper back', 'Occipital bone, ligamentum nuchae and spines of C7–T12', 'Lateral third of the clavicle, acromion and spine of the scapula', 'Elevates, retracts and depresses the scapula and rotates it upward so the arm can go overhead', 'Moves the scapula', 'Accessory nerve (CN XI)', 'A shoulder shrug tests the accessory nerve; tension in its upper part is a common cause of neck pain.', '^trapezius$'],
  ['latissimusDorsi', 'Latissimus Dorsi', 'Back', 'back', 'The broadest muscle of the back', 'Spines of T7–L5, thoracolumbar fascia, iliac crest and lower ribs', 'Floor of the intertubercular groove of the humerus', 'Extends, adducts and medially rotates the arm', 'Pulls the arm down', 'Thoracodorsal nerve (C6–C8)', 'The main muscle for pull-ups and swimming; surgeons use it as a flap to rebuild the breast. (Shaped for this atlas.)', '^latissimus dorsi$'],
  ['rhomboidMajor', 'Rhomboid Major', 'Back', 'back', 'Pulls the shoulder blade toward the spine', 'Spines of T2–T5', 'Medial border of the scapula below its spine', 'Retracts and steadies the scapula; rotates it downward', 'Retracts the scapula', 'Dorsal scapular nerve (C5)', 'Weakness lets the shoulders round forward.', '^rhomboid major$'],
  ['rhomboidMinor', 'Rhomboid Minor', 'Back', 'back', 'The smaller rhomboid, above the major', 'Ligamentum nuchae and spines of C7–T1', 'Medial border of the scapula at its spine', 'Retracts and steadies the scapula', 'Retracts the scapula', 'Dorsal scapular nerve (C5)', 'Works with rhomboid major and the middle trapezius to squeeze the shoulder blades together.', '^rhomboid minor$'],
  ['iliocostalis', 'Iliocostalis', 'Back', 'back', 'The outer column of the erector spinae', 'Iliac crest, sacrum and the ribs', 'Angles of the ribs and cervical transverse processes', 'Extends the spine and bends it to the side', 'Extends the spine', 'Posterior rami of spinal nerves', 'Its lumbar part is often strained in acute low back pain. Shown as one muscle (lumborum, thoracis and cervicis parts).', '^iliocostalis'],
  ['longissimus', 'Longissimus', 'Back', 'back', 'The middle and longest column of the erector spinae', 'Sacrum, iliac crest and transverse processes', 'Transverse processes, ribs and the mastoid process', 'Extends the spine and head and bends them to the side', 'Extends the spine', 'Posterior rami of spinal nerves', 'Forms most of the bulge on each side of the spine in the lower back. Shown as one muscle (thoracis, cervicis and capitis parts).', '^longissimus'],
  ['spinalis', 'Spinalis', 'Back', 'back', 'The inner column of the erector spinae', 'Spinous processes of the upper lumbar and lower thoracic vertebrae', 'Spinous processes of the upper thoracic vertebrae', 'Extends the spine', 'Extends the spine', 'Posterior rami of spinal nerves', 'The smallest of the three erector spinae columns.', '^spinalis'],
  ['semispinalis', 'Semispinalis', 'Back', 'back', 'Deep muscle from transverse to spinous processes', 'Transverse processes of C7–T10', 'Spinous processes higher up and the occipital bone', 'Extends the head and spine and turns them to the opposite side', 'Extends the head', 'Posterior rami of spinal nerves', 'Semispinalis capitis forms the thick ridge on each side of the back of the neck. Shown as one muscle (capitis, cervicis and thoracis parts).', '^semispinalis'],
  ['deltoid', 'Deltoid', 'Shoulder', 'shoulder', 'The rounded cap of the shoulder', 'Lateral third of the clavicle, acromion and spine of the scapula', 'Deltoid tuberosity of the humerus', 'Abducts the arm (15–90°); its front fibres flex and its back fibres extend the arm', 'Lifts the arm', 'Axillary nerve (C5–C6)', 'A common vaccine site; the axillary nerve can be injured when the shoulder dislocates.', '^deltoid$'],
  ['supraspinatus', 'Supraspinatus', 'Shoulder', 'shoulderBack', 'Rotator cuff muscle above the spine of the scapula', 'Supraspinous fossa of the scapula', 'Top facet of the greater tubercle of the humerus', 'Starts abduction of the arm and holds the humeral head in its socket', 'Starts lifting the arm', 'Suprascapular nerve (C5)', 'The most often torn rotator cuff tendon — see Rotator Cuff Tear.', '^supraspinatus$'],
  ['infraspinatus', 'Infraspinatus', 'Shoulder', 'shoulderBack', 'Rotator cuff muscle below the spine of the scapula', 'Infraspinous fossa of the scapula', 'Middle facet of the greater tubercle', 'Laterally rotates the arm and steadies the shoulder', 'Rotates the arm out', 'Suprascapular nerve (C5–C6)', 'Tested by pushing outward against resistance with the elbow at the side.', '^infraspinatus$'],
  ['teresMinor', 'Teres Minor', 'Shoulder', 'shoulderBack', 'Small rotator cuff muscle', 'Upper lateral border of the scapula', 'Lower facet of the greater tubercle', 'Laterally rotates the arm and steadies the shoulder', 'Rotates the arm out', 'Axillary nerve (C5)', 'The only rotator cuff muscle supplied by the axillary nerve.', '^teres minor$'],
  ['subscapularis', 'Subscapularis', 'Shoulder', 'shoulderBack', 'The rotator cuff muscle on the front of the scapula', 'Subscapular fossa (front of the scapula)', 'Lesser tubercle of the humerus', 'Medially rotates the arm and steadies the shoulder', 'Rotates the arm in', 'Upper and lower subscapular nerves (C5–C6)', 'The largest and strongest rotator cuff muscle; tested with the "lift-off" test.', '^subscapularis$'],
  ['teresMajor', 'Teres Major', 'Shoulder', 'shoulderBack', 'The "little helper" of the latissimus dorsi', 'Inferior angle of the scapula', 'Medial lip of the intertubercular groove', 'Adducts, extends and medially rotates the arm', 'Pulls the arm in', 'Lower subscapular nerve (C5–C7)', 'Forms part of the back fold of the armpit.', '^teres major$'],
  ['pectoralisMajor', 'Pectoralis Major', 'Chest', 'chest', 'The large fan-shaped chest muscle', 'Medial clavicle, sternum, upper six costal cartilages and the abdominal sheath', 'Lateral lip of the intertubercular groove of the humerus', 'Adducts and medially rotates the arm; the clavicular part flexes it', 'Pulls the arm across', 'Medial and lateral pectoral nerves (C5–T1)', 'Can tear in heavy bench pressing; absent from birth in Poland syndrome.', '^pectoralis major$'],
  ['pectoralisMinor', 'Pectoralis Minor', 'Chest', 'chest', 'Thin triangle under the pectoralis major', 'Ribs 3–5 near their cartilages', 'Coracoid process of the scapula', 'Draws the scapula forward and down; lifts the ribs in deep breathing', 'Pulls the scapula forward', 'Medial pectoral nerve (C8–T1)', 'A landmark that divides the axillary artery into three parts.', '^pectoralis minor$'],
  ['serratusAnterior', 'Serratus Anterior', 'Chest', 'chest', 'The saw-toothed muscle on the side of the chest', 'Outer surfaces of ribs 1–8 or 9', 'Front of the medial border of the scapula', 'Protracts the scapula and rotates it upward; holds it flat on the chest wall', 'Holds the scapula on', 'Long thoracic nerve (C5–C7)', 'Damage to its nerve causes a "winged scapula".', '^serratus anterior$'],
  ['externalIntercostals', 'External Intercostals', 'Chest', 'chest', 'Outer muscles between the ribs', 'Lower border of each rib', 'Upper border of the rib below (fibres run down and forward)', 'Lift the ribs when breathing in', 'Lift the ribs', 'Intercostal nerves (T1–T11)', 'Their fibres run in the same direction as the external oblique\u2019s.', '^external intercostal'],
  ['internalIntercostals', 'Internal Intercostals', 'Chest', 'chest', 'Middle layer between the ribs', 'Upper border of each rib', 'Lower border of the rib above (fibres run down and back)', 'Pull the ribs down in forced breathing out', 'Lower the ribs', 'Intercostal nerves (T1–T11)', 'The intercostal nerve and vessels run just under each rib, deep to this layer.', '^internal intercostal'],
  ['diaphragm', 'Diaphragm', 'Chest', 'chest', 'The dome-shaped muscle of breathing', 'Xiphoid process, lower six costal cartilages and lumbar vertebrae (crura)', 'Central tendon', 'Contracts and flattens to enlarge the chest — the main muscle of breathing in', 'Breathing in', 'Phrenic nerve (C3–C5)', '"C3, 4, 5 keeps the diaphragm alive"; hiccups are spasms of it.', '^diaphragm$'],
  ['rectusAbdominis', 'Rectus Abdominis', 'Abdomen', 'abdomen', 'The "six-pack" down the front of the abdomen', 'Pubic crest and pubic symphysis', 'Xiphoid process and costal cartilages 5–7', 'Flexes the trunk and braces the abdominal wall', 'Bends the trunk', 'Thoracoabdominal nerves (T7–T12)', 'The two sides can separate in pregnancy (diastasis recti). (Shaped for this atlas.)', '^rectus abdominis$'],
  ['externalOblique', 'External Oblique', 'Abdomen', 'abdomen', 'The outer flat muscle of the side of the abdomen', 'Outer surfaces of ribs 5–12', 'Linea alba, pubic tubercle and front half of the iliac crest', 'Flexes the trunk and rotates it to the opposite side; compresses the abdomen', 'Twists the trunk', 'Thoracoabdominal nerves (T7–T11) and subcostal nerve', 'Its lower edge forms the inguinal ligament. Hide it to see the internal oblique.', '^external oblique$'],
  ['internalOblique', 'Internal Oblique', 'Abdomen', 'abdomen', 'The middle layer of the abdominal wall', 'Thoracolumbar fascia, iliac crest and inguinal ligament', 'Ribs 10–12, linea alba and pubic crest', 'Flexes the trunk and rotates it to the same side; compresses the abdomen', 'Twists the trunk', 'T7–L1 nerves', 'Its fibres run at right angles to the external oblique\u2019s. (Shaped for this atlas.)', '^internal oblique$'],
  ['transversusAbdominis', 'Transversus Abdominis', 'Abdomen', 'abdomen', 'The deepest abdominal muscle — a natural corset', 'Costal cartilages 7–12, thoracolumbar fascia, iliac crest and inguinal ligament', 'Linea alba and pubic crest', 'Compresses the abdomen and steadies the spine', 'Braces the core', 'T7–L1 nerves', 'Physiotherapists train it ("drawing in" the belly) to support the back. (Shaped for this atlas.)', '^transversus abdominis$'],
  ['bicepsBrachii', 'Biceps Brachii', 'Arm', 'arm', 'The two-headed muscle at the front of the arm', 'Long head: supraglenoid tubercle; short head: coracoid process', 'Radial tuberosity and the bicipital aponeurosis', 'Flexes the elbow and supinates the forearm; helps flex the shoulder', 'Bends the elbow', 'Musculocutaneous nerve (C5–C6)', 'A ruptured long-head tendon leaves a "Popeye" bulge; tapping its tendon tests the C5–C6 reflex.', '^biceps brachii$'],
  ['brachialis', 'Brachialis', 'Arm', 'arm', 'The workhorse elbow flexor under the biceps', 'Lower half of the front of the humerus', 'Coronoid process and tuberosity of the ulna', 'Flexes the elbow in every position', 'Bends the elbow', 'Musculocutaneous nerve (C5–C6)', 'Bleeding into it after an elbow injury can turn to bone (myositis ossificans).', '^brachialis$'],
  ['coracobrachialis', 'Coracobrachialis', 'Arm', 'arm', 'Small muscle from the coracoid to the humerus', 'Coracoid process of the scapula', 'Middle of the medial humerus', 'Flexes and adducts the arm', 'Pulls the arm forward', 'Musculocutaneous nerve (C5–C7)', 'The musculocutaneous nerve pierces it — a surgical landmark.', '^coracobrachialis$'],
  ['tricepsBrachii', 'Triceps Brachii', 'Arm', 'armBack', 'The three-headed muscle at the back of the arm', 'Long head: infraglenoid tubercle; lateral and medial heads: back of the humerus', 'Olecranon of the ulna', 'Extends the elbow; the long head also extends the arm', 'Straightens the elbow', 'Radial nerve (C6–C8)', 'Tapping its tendon tests the C7 reflex.', '^triceps brachii$'],
  ['anconeus', 'Anconeus', 'Arm', 'armBack', 'Small muscle at the back of the elbow', 'Lateral epicondyle of the humerus', 'Olecranon and upper ulna', 'Helps extend the elbow and steadies the joint', 'Helps straighten the elbow', 'Radial nerve (C7–C8)', 'Often treated as a continuation of the triceps.', '^anconeus$'],
  ['pronatorTeres', 'Pronator Teres', 'Forearm', 'forearm', 'Turns the palm down', 'Medial epicondyle and coronoid process', 'Middle of the lateral radius', 'Pronates the forearm and helps flex the elbow', 'Turns the palm down', 'Median nerve (C6–C7)', 'The median nerve passes between its two heads and can be compressed there.', '^pronator teres$'],
  ['flexorCarpiRadialis', 'Flexor Carpi Radialis', 'Forearm', 'forearm', 'Wrist flexor on the thumb side', 'Medial epicondyle (common flexor origin)', 'Bases of the 2nd and 3rd metacarpals', 'Flexes and abducts the wrist', 'Bends the wrist', 'Median nerve (C6–C7)', 'Its tendon is a guide to the radial pulse just beside it.', '^flexor carpi radialis$'],
  ['palmarisLongus', 'Palmaris Longus', 'Forearm', 'forearm', 'Thin muscle with a long tendon to the palm', 'Medial epicondyle', 'Flexor retinaculum and palmar aponeurosis', 'Tenses the palm and flexes the wrist', 'Tenses the palm', 'Median nerve (C7–C8)', 'Missing in about 1 in 7 people; its tendon is used for grafts.', '^palmaris longus$'],
  ['flexorCarpiUlnaris', 'Flexor Carpi Ulnaris', 'Forearm', 'forearm', 'Wrist flexor on the little-finger side', 'Medial epicondyle and olecranon', 'Pisiform, hamate and 5th metacarpal', 'Flexes and adducts the wrist', 'Bends the wrist', 'Ulnar nerve (C7–T1)', 'The ulnar nerve enters the forearm between its two heads (cubital tunnel).', '^flexor carpi ulnaris$'],
  ['flexorDigitorumSuperficialis', 'Flexor Digitorum Superficialis', 'Forearm', 'forearm', 'Bends the middle joints of the fingers', 'Medial epicondyle, coronoid process and radius', 'Middle phalanges of the four fingers', 'Flexes the fingers at their middle joints and the wrist', 'Bends the fingers', 'Median nerve (C7–T1)', 'Tested by bending one finger at the middle joint while the others are held straight.', '^flexor digitorum superficialis$'],
  ['flexorDigitorumProfundus', 'Flexor Digitorum Profundus', 'Forearm', 'forearm', 'Bends the fingertips', 'Front of the ulna and interosseous membrane', 'Distal phalanges of the four fingers', 'Flexes the fingertips, fingers and wrist', 'Bends the fingertips', 'Median (index, middle) and ulnar (ring, little) nerves', 'Its tendon can tear off a fingertip ("jersey finger") in rugby tackles.', '^flexor digitorum profundus$'],
  ['flexorPollicisLongus', 'Flexor Pollicis Longus', 'Forearm', 'forearm', 'Bends the tip of the thumb', 'Front of the radius and interosseous membrane', 'Distal phalanx of the thumb', 'Flexes the thumb, especially its tip', 'Bends the thumb tip', 'Anterior interosseous nerve (median, C7–C8)', 'The only muscle that bends the thumb tip — tested in nerve injuries.', '^flexor pollicis longus$'],
  ['pronatorQuadratus', 'Pronator Quadratus', 'Forearm', 'forearm', 'Square muscle near the wrist', 'Lower front of the ulna', 'Lower front of the radius', 'Pronates the forearm — the main pronator', 'Turns the palm down', 'Anterior interosseous nerve (C7–C8)', 'The deepest muscle at the front of the forearm.', '^pronator quadratus$'],
  ['brachioradialis', 'Brachioradialis', 'Forearm', 'forearm', 'Elbow flexor on the thumb side of the forearm', 'Lateral supracondylar ridge of the humerus', 'Base of the styloid process of the radius', 'Flexes the elbow, strongest with the thumb pointing up', 'Bends the elbow', 'Radial nerve (C5–C6)', 'Tapping its tendon near the wrist tests the C6 reflex.', '^brachioradialis$'],
  ['extensorCarpiRadialisLongus', 'Extensor Carpi Radialis Longus', 'Forearm', 'forearm', 'Long wrist extensor on the thumb side', 'Lateral supracondylar ridge', 'Base of the 2nd metacarpal', 'Extends and abducts the wrist', 'Lifts the wrist', 'Radial nerve (C6–C7)', 'Steadies the wrist when you make a fist.', '^extensor carpi radialis longus$'],
  ['extensorCarpiRadialisBrevis', 'Extensor Carpi Radialis Brevis', 'Forearm', 'forearm', 'Short wrist extensor on the thumb side', 'Lateral epicondyle (common extensor origin)', 'Base of the 3rd metacarpal', 'Extends and abducts the wrist', 'Lifts the wrist', 'Deep branch of the radial nerve (C7–C8)', 'Its origin is the usual site of tennis elbow.', '^extensor carpi radialis brevis$'],
  ['extensorDigitorum', 'Extensor Digitorum', 'Forearm', 'forearm', 'Straightens the fingers', 'Lateral epicondyle', 'Extensor expansions of the four fingers', 'Extends the fingers and wrist', 'Straightens the fingers', 'Posterior interosseous nerve (C7–C8)', 'Its tendons are linked on the back of the hand, so the fingers can\u2019t straighten fully on their own.', '^extensor digitorum$'],
  ['extensorDigitiMinimi', 'Extensor Digiti Minimi', 'Forearm', 'forearm', 'Straightens the little finger', 'Lateral epicondyle', 'Extensor expansion of the little finger', 'Extends the little finger', 'Straightens the little finger', 'Posterior interosseous nerve (C7–C8)', 'Lets the little finger lift on its own.', '^extensor digiti minimi$'],
  ['extensorCarpiUlnaris', 'Extensor Carpi Ulnaris', 'Forearm', 'forearm', 'Wrist extensor on the little-finger side', 'Lateral epicondyle and back of the ulna', 'Base of the 5th metacarpal', 'Extends and adducts the wrist', 'Lifts the wrist', 'Posterior interosseous nerve (C7–C8)', 'Its tendon can slip out of its groove in tennis players.', '^extensor carpi ulnaris$'],
  ['supinator', 'Supinator', 'Forearm', 'forearm', 'Wraps around the radius to turn the palm up', 'Lateral epicondyle, elbow ligaments and supinator crest of the ulna', 'Upper third of the radius', 'Supinates the forearm', 'Turns the palm up', 'Deep branch of the radial nerve (C6)', 'The radial nerve passes through it and can be trapped there.', '^supinator$'],
  ['abductorPollicisLongus', 'Abductor Pollicis Longus', 'Forearm', 'forearm', 'Moves the thumb away from the hand', 'Back of the ulna, radius and interosseous membrane', 'Base of the 1st metacarpal', 'Abducts and extends the thumb', 'Moves the thumb out', 'Posterior interosseous nerve (C7–C8)', 'Inflammation of its tendon sheath causes de Quervain\u2019s tenosynovitis.', '^abductor pollicis longus$'],
  ['extensorPollicisBrevis', 'Extensor Pollicis Brevis', 'Forearm', 'forearm', 'Straightens the base of the thumb', 'Back of the radius and interosseous membrane', 'Proximal phalanx of the thumb', 'Extends the thumb at its base', 'Straightens the thumb', 'Posterior interosseous nerve (C7–C8)', 'Forms the front border of the "anatomical snuffbox".', '^extensor pollicis brevis$'],
  ['extensorPollicisLongus', 'Extensor Pollicis Longus', 'Forearm', 'forearm', 'Straightens the tip of the thumb', 'Back of the ulna and interosseous membrane', 'Distal phalanx of the thumb', 'Extends the thumb', 'Straightens the thumb', 'Posterior interosseous nerve (C7–C8)', 'Its tendon can rupture weeks after a wrist fracture.', '^extensor pollicis longus$'],
  ['extensorIndicis', 'Extensor Indicis', 'Forearm', 'forearm', 'Straightens the index finger', 'Back of the ulna and interosseous membrane', 'Extensor expansion of the index finger', 'Extends the index finger (pointing)', 'Points the finger', 'Posterior interosseous nerve (C7–C8)', 'Lets you point while the other fingers stay bent.', '^extensor indicis$'],
  ['abductorPollicisBrevis', 'Abductor Pollicis Brevis', 'Hand', 'hand', 'Thenar muscle that lifts the thumb', 'Flexor retinaculum, scaphoid and trapezium', 'Proximal phalanx of the thumb', 'Abducts the thumb (moves it away from the palm)', 'Lifts the thumb', 'Recurrent branch of the median nerve', 'It wastes first in carpal tunnel syndrome.', '^abductor pollicis brevis$'],
  ['flexorPollicisBrevis', 'Flexor Pollicis Brevis', 'Hand', 'hand', 'Thenar muscle that bends the thumb', 'Flexor retinaculum and trapezium', 'Proximal phalanx of the thumb', 'Flexes the thumb at its base', 'Bends the thumb', 'Median nerve (recurrent branch); deep head ulnar', 'One of the three muscles of the ball of the thumb.', '^flexor pollicis brevis$'],
  ['opponensPollicis', 'Opponens Pollicis', 'Hand', 'hand', 'Swings the thumb across the palm', 'Flexor retinaculum and trapezium', 'Lateral side of the 1st metacarpal', 'Opposes the thumb to the fingertips', 'Opposes the thumb', 'Recurrent branch of the median nerve', 'Opposition makes the human precision grip possible.', '^opponens pollicis$'],
  ['adductorPollicis', 'Adductor Pollicis', 'Hand', 'hand', 'Pulls the thumb toward the palm', 'Capitate and the 2nd and 3rd metacarpals', 'Proximal phalanx of the thumb', 'Adducts the thumb (the key pinch)', 'Pinches', 'Deep branch of the ulnar nerve', 'Weakness shows in Froment\u2019s sign: the thumb tip bends to hold a sheet of paper.', '^adductor pollicis$'],
  ['abductorDigitiMinimiHand', 'Abductor Digiti Minimi (hand)', 'Hand', 'hand', 'Spreads the little finger', 'Pisiform bone', 'Proximal phalanx of the little finger', 'Abducts the little finger', 'Spreads the little finger', 'Deep branch of the ulnar nerve', 'Part of the hypothenar eminence.', '^abductor digiti minimi of hand$'],
  ['flexorDigitiMinimiHand', 'Flexor Digiti Minimi Brevis (hand)', 'Hand', 'hand', 'Bends the little finger', 'Hook of the hamate', 'Proximal phalanx of the little finger', 'Flexes the little finger at its base', 'Bends the little finger', 'Deep branch of the ulnar nerve', 'Part of the hypothenar eminence.', '^flexor digiti minimi brevis of hand$'],
  ['lumbricalsHand', 'Lumbricals (hand)', 'Hand', 'hand', 'Four small worm-like muscles of the palm', 'Tendons of flexor digitorum profundus', 'Extensor expansions of the fingers', 'Flex the knuckles while straightening the finger joints (the "table-top" position)', 'Table-top fingers', 'Median (1st, 2nd) and ulnar (3rd, 4th) nerves', 'Unusual: they arise from tendons rather than bone.', 'lumbricals of hand$'],
  ['dorsalInterosseiHand', 'Dorsal Interossei (hand)', 'Hand', 'hand', 'Spread the fingers', 'Sides of neighbouring metacarpals', 'Proximal phalanges and extensor expansions', 'Abduct the fingers ("DAB") and help flex the knuckles', 'Spread the fingers', 'Deep branch of the ulnar nerve', 'Ulnar nerve damage wastes them, leaving hollows between the metacarpals.', 'dorsal interossei of hand$'],
  ['palmarInterossei', 'Palmar Interossei', 'Hand', 'hand', 'Bring the fingers together', 'Palm side of the metacarpals', 'Proximal phalanges and extensor expansions', 'Adduct the fingers ("PAD")', 'Close the fingers', 'Deep branch of the ulnar nerve', 'Test: hold a card between straight fingers.', 'palmar interossei of hand$'],
  ['gluteusMaximus', 'Gluteus Maximus', 'Hip', 'glutes', 'The largest muscle of the body', 'Back of the ilium, sacrum, coccyx and sacrotuberous ligament', 'Iliotibial tract and gluteal tuberosity of the femur', 'Extends and laterally rotates the hip — climbing, rising from a chair', 'Straightens the hip', 'Inferior gluteal nerve (L5–S2)', 'Injections go in the upper outer quarter of the buttock to avoid the sciatic nerve.', '^gluteus maximus$'],
  ['gluteusMedius', 'Gluteus Medius', 'Hip', 'hip', 'Keeps the pelvis level when you walk', 'Outer surface of the ilium', 'Greater trochanter of the femur', 'Abducts and medially rotates the hip; holds the pelvis level on one leg', 'Steadies the pelvis', 'Superior gluteal nerve (L4–S1)', 'Weakness causes the Trendelenburg sign: the pelvis drops on the other side.', '^gluteus medius$'],
  ['gluteusMinimus', 'Gluteus Minimus', 'Hip', 'hip', 'The smallest and deepest gluteal muscle', 'Outer surface of the ilium, below gluteus medius', 'Front of the greater trochanter', 'Abducts and medially rotates the hip', 'Steadies the pelvis', 'Superior gluteal nerve (L4–S1)', 'Works with gluteus medius on every step.', '^gluteus minimus$'],
  ['tensorFasciaeLatae', 'Tensor Fasciae Latae', 'Hip', 'hip', 'Tightens the iliotibial band', 'Anterior superior iliac spine and iliac crest', 'Iliotibial tract', 'Flexes, abducts and medially rotates the hip; steadies the knee', 'Tenses the IT band', 'Superior gluteal nerve (L4–S1)', 'Tightness contributes to iliotibial band syndrome in runners.', '^tensor fasciae latae$'],
  ['piriformis', 'Piriformis', 'Hip', 'glutes', 'Pear-shaped deep hip rotator', 'Front of the sacrum', 'Top of the greater trochanter', 'Laterally rotates the extended hip; abducts the flexed hip', 'Rotates the hip out', 'Nerve to piriformis (S1–S2)', 'The sciatic nerve passes below (sometimes through) it — piriformis syndrome.', '^piriformis$'],
  ['gemellusSuperior', 'Gemellus Superior', 'Hip', 'glutes', 'Small deep hip rotator', 'Ischial spine', 'Obturator internus tendon, to the greater trochanter', 'Laterally rotates the hip', 'Rotates the hip out', 'Nerve to obturator internus (L5–S1)', '"Gemellus" means twin — it pairs with gemellus inferior.', '^gemellus superior$'],
  ['gemellusInferior', 'Gemellus Inferior', 'Hip', 'glutes', 'Small deep hip rotator', 'Ischial tuberosity', 'Obturator internus tendon, to the greater trochanter', 'Laterally rotates the hip', 'Rotates the hip out', 'Nerve to quadratus femoris (L4–S1)', 'Lies just above quadratus femoris.', '^gemellus inferior$'],
  ['obturatorInternus', 'Obturator Internus', 'Hip', 'glutes', 'Deep rotator from inside the pelvis', 'Inner surface of the obturator membrane and the bone around it', 'Greater trochanter', 'Laterally rotates the hip and steadies the femoral head', 'Rotates the hip out', 'Nerve to obturator internus (L5–S1)', 'Its tendon turns a right angle around the lesser sciatic notch.', '^obturator internus$'],
  ['obturatorExternus', 'Obturator Externus', 'Hip', 'glutes', 'Deep rotator on the outside of the obturator membrane', 'Outer surface of the obturator membrane', 'Trochanteric fossa of the femur', 'Laterally rotates the hip', 'Rotates the hip out', 'Obturator nerve (L3–L4)', 'The only hip rotator supplied by the obturator nerve.', '^obturator externus$'],
  ['quadratusFemoris', 'Quadratus Femoris', 'Hip', 'glutes', 'Square deep hip rotator', 'Ischial tuberosity', 'Quadrate tubercle of the femur', 'Laterally rotates the hip', 'Rotates the hip out', 'Nerve to quadratus femoris (L4–S1)', 'Covers vessels that supply the head of the femur.', '^quadratus femoris$'],
  ['psoasMajor', 'Psoas Major', 'Hip', 'hip', 'Hip flexor from the lumbar spine', 'Bodies and transverse processes of T12–L5', 'Lesser trochanter of the femur', 'Flexes the hip (with iliacus) and bends the trunk forward', 'Lifts the thigh', 'Lumbar nerves L1–L3', 'Pain on stretching it (psoas sign) can point to an inflamed appendix.', '^psoas major$'],
  ['iliacus', 'Iliacus', 'Hip', 'hip', 'Hip flexor lining the inside of the pelvis', 'Iliac fossa', 'Lesser trochanter, with psoas major', 'Flexes the hip', 'Lifts the thigh', 'Femoral nerve (L2–L3)', 'Together with psoas major it forms the iliopsoas.', '^iliacus$'],
  ['rectusFemoris', 'Rectus Femoris', 'Thigh', 'thigh', 'The quadriceps muscle that crosses the hip', 'Anterior inferior iliac spine and above the acetabulum', 'Patella and, through the patellar ligament, the tibial tuberosity', 'Extends the knee and flexes the hip — kicking', 'Straightens the knee', 'Femoral nerve (L2–L4)', 'Often strained in sprinting and kicking. One of the four quadriceps.', '^rectus femoris$'],
  ['vastusLateralis', 'Vastus Lateralis', 'Thigh', 'thigh', 'The largest quadriceps muscle', 'Greater trochanter and linea aspera', 'Patella through the quadriceps tendon', 'Extends the knee', 'Straightens the knee', 'Femoral nerve (L2–L4)', 'A common site for muscle biopsies and, in babies, injections.', '^vastus lateralis$'],
  ['vastusMedialis', 'Vastus Medialis', 'Thigh', 'thigh', 'The "teardrop" above the inner knee', 'Intertrochanteric line and linea aspera', 'Patella through the quadriceps tendon', 'Extends the knee and keeps the patella tracking straight', 'Straightens the knee', 'Femoral nerve (L2–L4)', 'Wastes quickly after a knee injury; rehabilitation focuses on it.', '^vastus medialis$'],
  ['vastusIntermedius', 'Vastus Intermedius', 'Thigh', 'thigh', 'Deep quadriceps muscle lying on the femur', 'Front and side of the femoral shaft', 'Patella through the quadriceps tendon', 'Extends the knee', 'Straightens the knee', 'Femoral nerve (L2–L4)', 'Hidden under rectus femoris — see it with Deep.', '^vastus intermedius$'],
  ['sartorius', 'Sartorius', 'Thigh', 'thigh', 'The longest muscle of the body', 'Anterior superior iliac spine', 'Upper medial tibia (pes anserinus)', 'Flexes, abducts and laterally rotates the hip and flexes the knee — sitting cross-legged', 'Cross-legged sitting', 'Femoral nerve (L2–L3)', 'Named after the tailor (sartor) who sat cross-legged.', '^sartorius$'],
  ['gracilis', 'Gracilis', 'Thigh', 'thigh', 'Slender muscle of the inner thigh', 'Body and inferior ramus of the pubis', 'Upper medial tibia (pes anserinus)', 'Adducts the hip and flexes the knee', 'Pulls the leg in', 'Obturator nerve (L2–L3)', 'Surgeons often borrow it as a graft or flap.', '^gracilis$'],
  ['pectineus', 'Pectineus', 'Thigh', 'thigh', 'Flat muscle at the top of the inner thigh', 'Pectineal line of the pubis', 'Pectineal line of the femur', 'Adducts and flexes the hip', 'Pulls the leg in', 'Femoral nerve (L2–L3), sometimes obturator', 'Forms part of the floor of the femoral triangle.', '^pectineus$'],
  ['adductorLongus', 'Adductor Longus', 'Thigh', 'thigh', 'The front adductor of the thigh', 'Body of the pubis', 'Middle third of the linea aspera', 'Adducts and flexes the hip', 'Pulls the leg in', 'Obturator nerve (L2–L4)', 'The muscle usually torn in a "groin strain".', '^adductor longus$'],
  ['adductorBrevis', 'Adductor Brevis', 'Thigh', 'thigh', 'Short adductor under the adductor longus', 'Body and inferior ramus of the pubis', 'Upper linea aspera', 'Adducts the hip', 'Pulls the leg in', 'Obturator nerve (L2–L4)', 'The obturator nerve divides around it.', '^adductor brevis$'],
  ['adductorMagnus', 'Adductor Magnus', 'Thigh', 'thigh', 'The largest adductor', 'Inferior pubic ramus, ischial ramus and ischial tuberosity', 'Linea aspera and adductor tubercle', 'Adducts the hip; its hamstring part also extends the hip', 'Pulls the leg in', 'Obturator and sciatic (tibial) nerves', 'The femoral artery passes through a gap in it (the adductor hiatus).', '^adductor magnus$'],
  ['adductorMinimus', 'Adductor Minimus', 'Thigh', 'thigh', 'The upper part of adductor magnus', 'Inferior pubic ramus', 'Upper linea aspera', 'Adducts the hip', 'Pulls the leg in', 'Obturator nerve (L2–L4)', 'Often described as the upper part of adductor magnus.', '^adductor minimus$'],
  ['bicepsFemoris', 'Biceps Femoris', 'Thigh', 'thighBack', 'The outer hamstring', 'Long head: ischial tuberosity; short head: linea aspera', 'Head of the fibula', 'Flexes the knee and extends the hip; turns the bent knee outward', 'Bends the knee', 'Sciatic nerve: tibial (long head), common fibular (short head)', 'The hamstring strained most often — see Hamstring Strain.', '^biceps femoris$'],
  ['semitendinosus', 'Semitendinosus', 'Thigh', 'thighBack', 'Hamstring with a long tendon', 'Ischial tuberosity', 'Upper medial tibia (pes anserinus)', 'Flexes the knee and extends the hip; turns the bent knee inward', 'Bends the knee', 'Tibial part of the sciatic nerve (L5–S2)', 'Its tendon is a common graft for rebuilding the ACL.', '^semitendinosus$'],
  ['semimembranosus', 'Semimembranosus', 'Thigh', 'thighBack', 'The broad, deep inner hamstring', 'Ischial tuberosity', 'Back of the medial tibial condyle', 'Flexes the knee and extends the hip; turns the bent knee inward', 'Bends the knee', 'Tibial part of the sciatic nerve (L5–S2)', 'A swelling behind the knee (Baker\u2019s cyst) often sits beside its tendon.', '^semimembranosus$'],
  ['gastrocnemius', 'Gastrocnemius', 'Leg', 'calf', 'The two-headed calf muscle', 'Medial and lateral condyles of the femur', 'Calcaneus, through the calcaneal (Achilles) tendon', 'Plantarflexes the foot and flexes the knee', 'Points the foot', 'Tibial nerve (S1–S2)', '"Tennis leg" is a tear of its medial head. It enlarges but weakens in Duchenne muscular dystrophy.', '^gastrocnemius$'],
  ['soleus', 'Soleus', 'Leg', 'calf', 'The flat calf muscle under the gastrocnemius', 'Upper back of the tibia and fibula', 'Calcaneus, through the calcaneal tendon', 'Plantarflexes the foot and keeps you upright when standing', 'Points the foot', 'Tibial nerve (S1–S2)', 'Its veins pump blood up the leg; idle calves on long flights favour clots (DVT).', '^soleus$'],
  ['plantaris', 'Plantaris', 'Leg', 'calf', 'Small muscle with a very long tendon', 'Lateral supracondylar line of the femur', 'Calcaneus, beside the Achilles tendon', 'Weakly helps plantarflex the foot and flex the knee', 'Helps point the foot', 'Tibial nerve (S1–S2)', 'Absent in about 1 in 10 people; its tendon is used for grafts.', '^plantaris$'],
  ['calcanealTendon', 'Achilles (Calcaneal) Tendon', 'Leg', 'calf', 'The strongest tendon of the body', 'Gastrocnemius and soleus', 'Back of the calcaneus', 'Carries the pull of the calf to the heel', 'Lifts the heel', 'A tendon (its muscles: tibial nerve)', 'It can rupture on a sudden push-off — see Achilles Tendon Rupture.', '^calcaneal tendon$'],
  ['popliteus', 'Popliteus', 'Leg', 'calf', 'Small muscle behind the knee', 'Lateral condyle of the femur', 'Back of the upper tibia', 'Unlocks the straightened knee by rotating it', 'Unlocks the knee', 'Tibial nerve (L4–S1)', 'Lies in the floor of the popliteal fossa behind the knee.', '^popliteus$'],
  ['tibialisPosterior', 'Tibialis Posterior', 'Leg', 'calf', 'The deepest calf muscle, holding up the arch', 'Back of the tibia, fibula and interosseous membrane', 'Navicular, cuneiforms and bases of metatarsals 2–4', 'Inverts and plantarflexes the foot; supports the arch', 'Supports the arch', 'Tibial nerve (L4–L5)', 'Failure of its tendon is a common cause of adult flat foot.', '^tibialis posterior$'],
  ['flexorDigitorumLongus', 'Flexor Digitorum Longus', 'Leg', 'calf', 'Curls the four lesser toes', 'Back of the tibia', 'Distal phalanges of toes 2–5', 'Flexes the lesser toes and helps plantarflex the foot', 'Curls the toes', 'Tibial nerve (S2–S3)', 'Its tendons cross those of flexor hallucis longus in the sole.', '^flexor digitorum longus$'],
  ['flexorHallucisLongus', 'Flexor Hallucis Longus', 'Leg', 'calf', 'Bends the big toe for push-off', 'Back of the fibula', 'Distal phalanx of the big toe', 'Flexes the big toe and helps plantarflex the foot', 'Bends the big toe', 'Tibial nerve (S2–S3)', 'Key for push-off in walking and for dancing on the toes.', '^flexor hallucis longus$'],
  ['tibialisAnterior', 'Tibialis Anterior', 'Leg', 'shin', 'The muscle beside the shin bone', 'Lateral surface of the tibia and interosseous membrane', 'Medial cuneiform and base of the 1st metatarsal', 'Dorsiflexes and inverts the foot', 'Lifts the foot', 'Deep fibular nerve (L4–L5)', 'Weakness causes foot drop; overuse causes shin splints.', '^tibialis anterior$'],
  ['extensorDigitorumLongus', 'Extensor Digitorum Longus', 'Leg', 'shin', 'Lifts the four lesser toes', 'Lateral tibial condyle, fibula and interosseous membrane', 'Extensor expansions of toes 2–5', 'Extends the toes and dorsiflexes the foot', 'Lifts the toes', 'Deep fibular nerve (L5–S1)', 'Its tendons fan out over the top of the foot.', '^extensor digitorum longus$'],
  ['extensorHallucisLongus', 'Extensor Hallucis Longus', 'Leg', 'shin', 'Lifts the big toe', 'Middle of the fibula and interosseous membrane', 'Distal phalanx of the big toe', 'Extends the big toe and dorsiflexes the foot', 'Lifts the big toe', 'Deep fibular nerve (L5)', 'Testing big-toe lift checks the L5 nerve root.', '^extensor hallucis longus$'],
  ['fibularisTertius', 'Fibularis Tertius', 'Leg', 'shin', 'Small muscle at the front of the outer leg', 'Lower fibula', 'Base of the 5th metatarsal', 'Dorsiflexes and everts the foot', 'Lifts the foot outward', 'Deep fibular nerve (L5–S1)', 'Often merged with extensor digitorum longus, and missing in some people.', '^fibularis tertius$'],
  ['fibularisLongus', 'Fibularis Longus', 'Leg', 'shin', 'Long muscle on the outside of the leg', 'Head and upper fibula', 'Medial cuneiform and base of the 1st metatarsal, crossing the sole', 'Everts and plantarflexes the foot; supports the arch', 'Turns the sole out', 'Superficial fibular nerve (L5–S2)', 'Its tendon and tibialis anterior\u2019s form a "stirrup" under the foot.', '^fibularis longus$'],
  ['fibularisBrevis', 'Fibularis Brevis', 'Leg', 'shin', 'Short muscle on the outside of the leg', 'Lower fibula', 'Base of the 5th metatarsal', 'Everts the foot', 'Turns the sole out', 'Superficial fibular nerve (L5–S2)', 'A twisted ankle can pull its insertion off the 5th metatarsal.', '^fibularis brevis$'],
  ['extensorHallucisBrevis', 'Extensor Hallucis Brevis', 'Foot', 'foot', 'Short extensor of the big toe', 'Calcaneus', 'Proximal phalanx of the big toe', 'Extends the big toe', 'Lifts the big toe', 'Deep fibular nerve (S1–S2)', 'Often counted as the big-toe part of extensor digitorum brevis.', '^extensor hallucis brevis$'],
  ['abductorHallucis', 'Abductor Hallucis', 'Foot', 'foot', 'Along the inner edge of the sole', 'Calcaneus and plantar aponeurosis', 'Proximal phalanx of the big toe', 'Abducts the big toe and supports the arch', 'Supports the arch', 'Medial plantar nerve (S1–S2)', 'The tibial nerve can be trapped beneath it (tarsal tunnel syndrome).', '^abductor hallucis$'],
  ['flexorDigitorumBrevis', 'Flexor Digitorum Brevis', 'Foot', 'foot', 'In the middle of the sole', 'Calcaneus and plantar aponeurosis', 'Middle phalanges of toes 2–5', 'Flexes the lesser toes', 'Curls the toes', 'Medial plantar nerve (S1–S2)', 'Lies just above the plantar fascia (plantar fasciitis).', '^flexor digitorum brevis$'],
  ['abductorDigitiMinimiFoot', 'Abductor Digiti Minimi (foot)', 'Foot', 'foot', 'Along the outer edge of the sole', 'Calcaneus', 'Proximal phalanx of the little toe', 'Abducts and flexes the little toe', 'Spreads the little toe', 'Lateral plantar nerve (S1–S3)', 'Supports the outer arch.', '^abductor digiti minimi of foot$'],
  ['quadratusPlantae', 'Quadratus Plantae', 'Foot', 'foot', 'Straightens the pull of the long toe flexor', 'Two heads from the calcaneus', 'Tendon of flexor digitorum longus', 'Helps flex the toes by lining up the long flexor\u2019s pull', 'Assists toe flexion', 'Lateral plantar nerve (S1–S3)', 'Also called flexor accessorius.', '^flexor accessorius$'],
  ['lumbricalsFoot', 'Lumbricals (foot)', 'Foot', 'foot', 'Four small muscles between the toe tendons', 'Tendons of flexor digitorum longus', 'Extensor expansions of toes 2–5', 'Flex the toes at their base and straighten the joints beyond', 'Steady the toes', 'Medial (1st) and lateral (2nd–4th) plantar nerves', 'Help keep the toes flat on the ground when walking.', 'lumbrical of foot$'],
  ['flexorHallucisBrevis', 'Flexor Hallucis Brevis', 'Foot', 'foot', 'Bends the big toe at its base', 'Cuboid and lateral cuneiform', 'Proximal phalanx of the big toe, through two sesamoid bones', 'Flexes the big toe', 'Bends the big toe', 'Medial plantar nerve (S1–S2)', 'Its two tendons hold the sesamoid bones under the big toe.', '^flexor hallucis brevis$'],
  ['adductorHallucis', 'Adductor Hallucis', 'Foot', 'foot', 'Pulls the big toe toward the others', 'Bases of metatarsals 2–4 (oblique head) and toe joints (transverse head)', 'Proximal phalanx of the big toe', 'Adducts the big toe and supports the arches', 'Pulls the big toe in', 'Lateral plantar nerve (S2–S3)', 'An overactive adductor hallucis contributes to bunions.', '^adductor hallucis$'],
  ['flexorDigitiMinimiFoot', 'Flexor Digiti Minimi Brevis (foot)', 'Foot', 'foot', 'Bends the little toe', 'Base of the 5th metatarsal', 'Proximal phalanx of the little toe', 'Flexes the little toe', 'Bends the little toe', 'Lateral plantar nerve (S2–S3)', 'In the deepest layer at the outer side of the sole.', '^flexor digiti minimi brevis of foot$'],
  ['plantarInterossei', 'Plantar Interossei', 'Foot', 'foot', 'Bring the toes together', 'Metatarsals 3–5', 'Proximal phalanges of toes 3–5', 'Adduct the toes toward the second toe', 'Close the toes', 'Lateral plantar nerve (S2–S3)', 'The deepest layer of the sole.', 'plantar interosseous of foot$'],
];
const REGIONS = ['Head & neck', 'Back', 'Shoulder', 'Chest', 'Abdomen', 'Arm', 'Forearm', 'Hand', 'Hip', 'Thigh', 'Leg', 'Foot'];
const MUSCLE_MATCH = MUSCLE_TABLE.map(r => [new RegExp(r[11]), r[0]]);
const muscleKeyOf = name => (MUSCLE_MATCH.find(([re]) => re.test(name)) || [null, null])[1];
/* a distinct teaching colour for each muscle (golden-angle hues) */
const hueHex = i => { const h = (i * 137.508) % 360, s = 0.62, l = 0.62, k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = n => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)); return '#' + [f(0), f(8), f(4)].map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join(''); };
const P_ = (name, group, c, tag, about, fn, clin, facts, view) => ({ name, group, c, tag, about, fn, clin, facts, view, cut: null });
const PARTS = {};
MUSCLE_TABLE.forEach(([key, name, region, view, tag, origin, insertion, action, short, nerve, note], i) => {
  PARTS[key] = P_(name, region, hueHex(i), tag,
    `<b>Origin:</b> ${origin}.<br><b>Insertion:</b> ${insertion}.<br><b>Nerve supply:</b> ${nerve}.`, action + '.', note,
    [[short, 'Main action'], [nerve.replace(/ \(.*\)$/, ''), 'Nerve supply'], [region, 'Region'], [key === 'diaphragm' ? 'Single' : 'Left & right', key === 'diaphragm' ? 'Muscle' : 'Paired']], view);
});
Object.assign(PARTS, {
  fascicle: P_('Fascicles', 'Inside a muscle', '#ffb3a6', 'Bundles of muscle fibres',
    `A muscle is wrapped in connective tissue (epimysium) and divided into bundles called <b>fascicles</b>, each wrapped in perimysium and holding tens to hundreds of fibres.`,
    `The wrappings carry blood vessels and nerves into the muscle and gather the pull of every fibre into the tendon.`,
    `Fascicles give meat its "grain". Their arrangement (parallel, fan-shaped, feathered) decides whether a muscle is fast or strong.`,
    [['Epimysium', 'Wraps the muscle'], ['Perimysium', 'Wraps a fascicle'], ['Grain', 'Of meat'], ['Pennate', 'Feathered shape']], 'zoom'),
  fiber: P_('Muscle Fibres', 'Inside a muscle', '#ff9f8f', 'Long cells that contract',
    `Each fibre is one long cell — up to several centimetres — with many nuclei, packed with myofibrils that give it its stripes (striations).`,
    `Contracts when its nerve fires: calcium is released inside the fibre and its myofibrils shorten.`,
    `Fibres can't divide; damaged ones are repaired by stem (satellite) cells. In muscular dystrophy repair can't keep up.`,
    [['≈ 0.1 mm', 'Wide'], ['Many', 'Nuclei'], ['Striated', 'Look'], ['Satellite cells', 'Repair']], 'zoom'),
  sarcomere: P_('Sarcomeres', 'Inside a muscle', '#c69cff', 'The contracting units of a myofibril',
    `Myofibrils are chains of sarcomeres, each about 2.5 µm long between two Z-discs, with thick filaments (myosin, purple) in the middle and thin filaments (actin, red) attached to the Z-discs.`,
    `Myosin heads pull the actin filaments toward the centre (the sliding-filament mechanism), so every sarcomere — and the whole muscle — shortens. Watch them slide in the close-up.`,
    `Rigor mortis happens because without energy (ATP) the myosin heads can't let go of the actin.`,
    [['≈ 2.5 µm', 'Long'], ['Myosin', 'Thick filament'], ['Actin', 'Thin filament'], ['ATP', 'Needed to release']], 'zoom'),
  skeleton: P_('Skeleton', 'Bones', '#e9dcbc', 'The bones the muscles pull on',
    `Muscles attach to bones by tendons; when a muscle shortens it pulls one bone toward another across a joint. See the Skeletal Atlas for the bones in detail.`,
    `Bones act as levers and the joints as pivots; muscles provide the force.`,
    `Hide the skeleton in Layers to see the muscles on their own.`,
    [['206', 'Bones'], ['≈ 600', 'Muscles'], ['Levers', 'Bones'], ['Tendons', 'Join them']], 'front'),
});

/* Jobs of the muscles: share of normal function lost at full severity */
const JOBS = [['move', 'Moving the body'], ['posture', 'Posture & balance'], ['breath', 'Breathing'], ['joints', 'Steadying joints'], ['heat', 'Making heat'], ['pump', 'Pumping blood back to the heart']];

const DISEASES = {
  strain: { name: 'Hamstring Strain', short: 'Hamstring strain', c: '#ff6b6b', part: 'bicepsFemoris', where: 'Left thigh · biceps femoris', tag: 'A tear in the muscles at the back of the thigh',
    stages: ['Grade 1 · overstretch', 'Grade 2 · partial tear', 'Grade 3 · complete tear'],
    overview: `A strain is a tear of muscle fibres, usually where the muscle joins its tendon. The hamstrings are strained when they are stretched while contracting hard — late in the swing of a sprint, or when kicking. A few fibres may be torn (grade 1), many (grade 2), or the whole muscle (grade 3). Bleeding inside the muscle leaves a bruise that tracks down the leg.`,
    model: ['The torn part of the biceps femoris is inflamed and swollen', 'A gap opens in the muscle and a bruise spreads below it', 'The tear goes right across the muscle'],
    symptoms: ['Sudden sharp pain at the back of the thigh', 'A "pop" or pulling feeling', 'Swelling and bruising', 'Pain on bending the knee or stretching', 'Limping'],
    risks: ['Sprinting and kicking sports', 'A previous hamstring strain', 'Tight or tired muscles', 'Not warming up', 'Age over 25'],
    treatment: `Protect the muscle first (rest, ice, compression, elevation), then start gentle movement within days and build up strength with a physiotherapist, especially lengthening (eccentric) exercises that prevent re-injury. Most grade 1–2 strains heal in 2–8 weeks; a complete tear from the bone may need surgery.`,
    facts: [['≈ 12–16%', 'Of football injuries'], ['3', 'Grades'], ['≈ 1 in 3', 'Re-injure'], ['Eccentric', 'Exercises prevent']],
    mrc: 3, pain: [1, 8], third: ['Tear length', 'cm', 0, 6, 1], loss: { move: 0.55, posture: 0.2, joints: 0.3, pump: 0.15 },
    find: 'Tenderness and a gap felt at the back of the thigh, pain when the knee is bent against resistance; ultrasound or MRI shows the size of the tear.',
    view: 'thighBack', cut: 'none', layers: ['superficial'] },
  rotatorCuff: { name: 'Rotator Cuff Tear', short: 'Rotator cuff tear', c: '#64d2ff', part: 'supraspinatus', where: 'Right shoulder · supraspinatus', tag: 'A torn shoulder tendon that makes lifting the arm weak',
    stages: ['Tendinopathy', 'Partial tear', 'Full-thickness tear'],
    overview: `The supraspinatus tendon runs through a narrow space under the bony roof of the shoulder (the acromion). With age, overuse or a fall it frays, then tears. A large tear lets the muscle pull back (retract), and the unused muscle shrinks and fills with fat. Lifting the arm out to the side becomes painful and weak. The model fades the surface muscles (<b>Deep</b>) so you can see the rotator cuff under the deltoid and trapezius.`,
    model: ['The supraspinatus tendon is inflamed where it is pinched', 'A tear opens in the tendon near the humerus', 'The tear widens; the muscle retracts, shrinks and turns fatty'],
    symptoms: ['Aching shoulder, worse at night', 'Pain lifting the arm sideways or overhead', 'Weakness lifting the arm', 'Clicking or catching', 'Trouble sleeping on that side'],
    risks: ['Age over 40', 'Overhead work or sports (painting, tennis, swimming)', 'Falls on the arm', 'Smoking', 'Bone spurs under the acromion'],
    treatment: `Most people improve with physiotherapy to strengthen the remaining cuff and shoulder-blade muscles, pain relief and sometimes a steroid injection. Larger tears in active people may be repaired by keyhole surgery, stitching the tendon back to the bone; recovery takes months.`,
    facts: [['≈ 1 in 4', 'Over 60s have a tear'], ['Supraspinatus', 'Most torn'], ['Night pain', 'Typical'], ['MRI / ultrasound', 'Shows the tear']],
    mrc: 3, pain: [1, 7], third: ['Arm lift', '°', 180, 70, 0], loss: { move: 0.45, joints: 0.5, posture: 0.05 },
    find: 'Pain in an arc of lifting the arm (painful arc), weakness resisting the arm held out to the side; an ultrasound or MRI shows the tear and how far the muscle has retracted.',
    view: 'shoulderR', cut: 'deep', layers: ['deep'] },
  achilles: { name: 'Achilles Tendon Rupture', short: 'Achilles rupture', c: '#ffd60a', part: 'calcanealTendon', where: 'Right heel cord', tag: 'The heel cord snaps and the calf muscles bunch up',
    stages: ['Tendinopathy', 'Partial tear', 'Complete rupture'],
    overview: `The Achilles tendon can snap during a sudden push-off — a sprint start, a jump, a lunge in racquet sports — often in people who exercise only occasionally. Many hear a pop and feel as if kicked in the heel. With the tendon broken, the calf muscles pull up and the foot can't push off, so walking becomes flat-footed.`,
    model: ['The tendon is thickened and inflamed a few centimetres above the heel', 'Part of the tendon tears through', 'The tendon snaps; the gastrocnemius and soleus bunch up the leg'],
    symptoms: ['A pop and sudden pain at the back of the heel', 'Feeling of being kicked', 'Can\u2019t stand on tiptoe', 'A gap above the heel', 'Swelling and bruising'],
    risks: ['Age 30–50', 'Weekend sports (squash, badminton, football)', 'Previous tendinopathy', 'Steroid injections', 'Some antibiotics (fluoroquinolones)'],
    treatment: `Treatment is either a boot with the foot pointed down so the tendon ends heal together, or surgery to stitch them; both are followed by months of rehabilitation. Return to sport usually takes 6–12 months.`,
    facts: [['Strongest', 'Tendon in the body'], ['≈ 2–6 cm', 'Above the heel'], ['Thompson', 'Test'], ['6–12 months', 'Back to sport']],
    mrc: 1, pain: [1, 7], third: ['Push-off strength', '%', 100, 10, 0], loss: { move: 0.7, posture: 0.4, joints: 0.25, pump: 0.3 },
    find: 'A gap above the heel and a positive Thompson test: squeezing the calf does not make the foot point down. Ultrasound confirms the rupture.',
    view: 'achillesR', cut: 'none', layers: ['superficial'] },
  dmd: { name: 'Duchenne Muscular Dystrophy', short: 'Duchenne MD', c: '#bf5af2', part: 'gluteusMaximus', where: 'Hips, thighs and shoulders first', tag: 'An inherited disease in which muscle fibres break down',
    stages: ['Early childhood', 'Losing walking', 'Advanced'],
    overview: `Duchenne muscular dystrophy is caused by a faulty gene for <b>dystrophin</b>, a protein that protects muscle fibres as they contract. Without it, fibres tear and die faster than they can be repaired, and are replaced by fat and scar tissue. It affects about 1 in 3,500–5,000 boys (the gene is on the X chromosome). Weakness starts in the hips and thighs in early childhood; the calves look big because fat and scar replace the muscle.`,
    model: ['Hip and thigh muscles weaken and pale; the calves look bulky', 'Shoulder and trunk muscles waste; fat replaces muscle (yellow)', 'Most muscles are thin and fatty, including those for breathing'],
    symptoms: ['Late walking, frequent falls', 'Trouble running, jumping and climbing stairs', 'Using hands to "climb up" the legs to stand (Gowers\u2019 sign)', 'Big calves', 'Walking on the toes, waddling gait'],
    risks: ['Inherited on the X chromosome — almost always boys', 'Mother may carry the gene', 'About 1 in 3 cases are new mutations'],
    treatment: `There is no cure. Steroids slow the weakness; physiotherapy, braces and wheelchairs keep children active; breathing and heart support extend life. Newer gene-based treatments help some children with particular mutations.`,
    facts: [['1 in 3,500–5,000', 'Boys'], ['Dystrophin', 'Missing protein'], ['Gowers\u2019', 'Sign'], ['× 50–100', 'CK in blood']],
    mrc: 2, pain: [0, 3], third: ['CK level', 'U/L', 150, 15000, 0], loss: { move: 0.85, posture: 0.7, breath: 0.6, joints: 0.6, heat: 0.4, pump: 0.5 },
    find: 'A very high creatine kinase (CK) in the blood from leaking muscle fibres; genetic testing finds the dystrophin mutation. A muscle biopsy shows missing dystrophin.',
    view: 'front', cut: 'none', layers: ['superficial', 'deep'] },
  sarcopenia: { name: 'Sarcopenia', short: 'Sarcopenia', c: '#ffad66', part: 'vastusLateralis', where: 'Whole body · legs most', tag: 'Loss of muscle size and strength with age',
    stages: ['Low muscle', 'Sarcopenia', 'Severe'],
    overview: `From middle age we lose a little muscle every year, faster after 65, especially the fast fibres used for power. When it goes far enough to weaken grip, slow walking and cause falls, it is called sarcopenia. Fat seeps in between the remaining fibres. Inactivity, illness and poor nutrition speed it up; exercise slows and partly reverses it.`,
    model: ['The leg and hip muscles thin first', 'All muscles shrink and fat marbles through them', 'Thin, weak muscles with much fat between the fibres'],
    symptoms: ['Weaker grip', 'Slower walking', 'Trouble rising from a chair or climbing stairs', 'Falls', 'Tiring easily'],
    risks: ['Age over 65', 'Inactivity and bed rest', 'Low protein intake', 'Chronic illness', 'Low vitamin D', 'Smoking'],
    treatment: `Resistance (strength) training at least twice a week is the most effective treatment, together with enough protein and vitamin D. Balance exercises and preventing falls protect independence.`,
    facts: [['≈ 1% a year', 'Muscle loss after 50'], ['< 27 kg', 'Grip (men) suggests it'], ['Strength training', 'Best treatment'], ['Falls', 'Main danger']],
    mrc: 4, pain: [0, 2], third: ['Grip strength', 'kg', 42, 18, 0], loss: { move: 0.5, posture: 0.45, joints: 0.35, heat: 0.3, breath: 0.15, pump: 0.3 },
    find: 'Low grip strength, slow walking speed and low muscle mass on a body scan (DEXA or bioimpedance).',
    view: 'front', cut: 'none', layers: ['superficial'] },
};

const GROUPS = [
  ...REGIONS.map(r => [r, MUSCLE_TABLE.filter(m => m[2] === r).map(m => m[0])]),
  ['Inside a muscle', ['fascicle', 'fiber', 'sarcomere']],
  ['Bones', ['skeleton']],
];

const LAYERS = [
  ['superficial', 'Surface muscles', '#e8584f', true], ['deep', 'Deep muscles', '#b8433c', true],
  ['skeleton', 'Skeleton', '#e9dcbc', true], ['zoom', 'Inside-a-muscle close-up', '#ffb3a6', true],
];

Object.assign(ICONS.d, {
  strain: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3c-2 4-2 7 0 9s2 6 0 9"/><path d="M15 3c2 4 2 7 0 9s-2 6 0 9"/><path d="M8.5 12.5 11 11l1.5 2 2-1.5" opacity=".8"/></svg>',
  rotatorCuff: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="13" cy="9" r="4"/><path d="M4 6c3-1 6-1 9 3M13 13v8"/><path d="M8.5 7.6l1.4 1.2" opacity=".7"/></svg>',
  achilles: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3c1 3 1 5 0 7"/><path d="M10 14c-.5 2-.4 3.5 0 5 1.5 1.2 5 1.2 8 1"/><path d="M8.5 11.5l3 1M8.5 13l3-1" opacity=".75"/></svg>',
  dmd: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 18c3-7 11-7 14 0"/><path d="M7 12h10M8 9h8" opacity=".55"/><circle cx="12" cy="5" r="1.6"/></svg>',
  sarcopenia: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4c-2 5-2 11 0 16M17 4c2 5 2 11 0 16" opacity=".4"/><path d="M10 4c-1 5-1 11 0 16M14 4c1 5 1 11 0 16"/></svg>',
});


/* =====================================================================
   Model data: BodyParts3D muscles and bones (gzipped in ORGAN_DATA)
   ===================================================================== */
const MESHES = [];
await (async () => {
  const bin = Uint8Array.from(atob(ORGAN_DATA), c => c.charCodeAt(0));
  let buf;
  try { buf = await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }
  catch (e) { $('#ldMsg').textContent = 'Sorry — this browser is too old to unpack the 3D model. Please update it.'; throw e; }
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
    MESHES.push({ ...m, g });
  }
})();
const LP = a => V3(a[0], a[1], a[2]);
/* each named muscle is its own mesh; BY collects them per muscle group and side (for views, labels, conditions) */
const BY = {};
for (const M of MESHES) { if (M.layer === 'skeleton') continue; (BY[M.part + M.side] ||= { list: [] }).list.push(M); }
for (const k in BY) {
  const G = BY[k], n = G.list.reduce((s, M) => s + M.nv, 0), pos = new Float32Array(n * 3); let o = 0;
  G.lo = [1e9, 1e9, 1e9]; G.hi = [-1e9, -1e9, -1e9]; G.c = [0, 0, 0];
  for (const M of G.list) { pos.set(M.g.attributes.position.array, o); o += M.nv * 3; for (let i = 0; i < 3; i++) { G.lo[i] = Math.min(G.lo[i], M.lo[i]); G.hi[i] = Math.max(G.hi[i], M.hi[i]); G.c[i] += M.c[i] * M.nv / n; } }
  G.g = new THREE.BufferGeometry(); G.g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
}
/* each muscle and side: its mesh (for labels and disease sites) */
const BYK = {}; for (const M of MESHES) if (M.layer !== 'skeleton') { const k = muscleKeyOf(M.name); if (k) BYK[k + M.side] = M; }
function support(g, d, keep) {
  const P = g.attributes.position, v = V3(), dn = d.clone().normalize(); let best = null, bd = -Infinity;
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); if (keep && !keep(v)) continue; const s = v.dot(dn); if (s > bd) { bd = s; best = v.clone(); } }
  return best || V3(0, 0, 0);
}


/* =====================================================================
   Muscle material: wet red muscle with fibres along the muscle's own
   direction, baked occlusion, and disease effects (fatty replacement,
   wasting or enlargement, inflammation, bruising, tears)
   ===================================================================== */
const TIME = { value: 0 };
const MUSCLE_C = '#8c2a24', TENDON_C = '#e3d5bf', BONE_C = '#e6dac0';
function muscleMat(color, axis, { fib = 1, rough = 0.46 } = {}) {
  const base = new THREE.Color(color);
  const m = mat({ color: base.clone(), roughness: rough, clearcoat: 0.35, clearcoatRoughness: 0.35, sheen: 0.25, sheenColor: new THREE.Color('#ffd0c8'), side: THREE.FrontSide }, NO_CLIP);
  const U = {
    uAxis: { value: axis.clone().normalize() }, uFib: { value: fib },
    uFat: { value: 0 }, uShrink: { value: 0 }, uSwell: { value: 0 }, uSwR: { value: 0.05 }, uSwP: { value: V3() },
    uInf: { value: 0 }, uInfR: { value: 0.05 }, uInfP: { value: V3() }, uInfC: { value: new THREE.Color('#ff2a1a') },
    uBru: { value: 0 }, uBruR: { value: 0.06 }, uBruP: { value: V3() },
    uTear: { value: 0 }, uTearP: { value: V3() }, uTearN: { value: V3(0, 1, 0) }, uTearR: { value: 0.04 },
    uSelC: { value: new THREE.Color('#0a84ff') }, uSelA: { value: 0 },
  };
  m.userData.U = U; m.userData.natural = base.clone();
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U, { uTime: TIME });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aAO;\nvarying float vAO;\nvarying vec3 vP;\nuniform float uShrink, uSwell, uSwR;\nuniform vec3 uSwP;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vAO = aAO; vP = position;
vec3 dq = position - uSwP;
transformed += objectNormal * (uSwell * exp(-dot(dq, dq) / (uSwR * uSwR)) - uShrink);`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
varying float vAO; varying vec3 vP;
uniform vec3 uAxis, uInfP, uInfC, uBruP, uTearP, uTearN, uSelC;
uniform float uFib, uFat, uInf, uInfR, uBru, uBruR, uTear, uTearR, uSelA, uTime;
float h3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float vn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1, 1, 1)), f.x), f.y), f.z); }`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
  if (uTear > 0.0001 && abs(dot(vP - uTearP, uTearN)) < uTear && distance(vP, uTearP) < uTearR) discard;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
  float along = dot(vP, uAxis); vec3 perp = vP - uAxis * along;
  float fib = vn(perp * 700.0 + uAxis * along * 40.0) * 0.62 + vn(perp * 2100.0 + uAxis * along * 110.0) * 0.38;
  diffuseColor.rgb *= mix(1.0, 0.74 + 0.4 * fib, uFib);
  float fm = smoothstep(0.52, 0.72, vn(vP * 160.0 + 3.0));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.92, 0.8, 0.52), uFat * (0.3 + 0.7 * fm));
  float br = uBru * (1.0 - smoothstep(uBruR * 0.4, uBruR, distance(vP, uBruP))) * (0.7 + 0.3 * fib);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.3, 0.1, 0.28), br * 0.75);
  float iw = uInf * (1.0 - smoothstep(uInfR * 0.35, uInfR, distance(vP, uInfP)));
  float edge = uTear > 0.0001 ? (1.0 - smoothstep(uTear, uTear + 0.006, abs(dot(vP - uTearP, uTearN)))) * step(distance(vP, uTearP), uTearR) : 0.0;
  diffuseColor.rgb = mix(diffuseColor.rgb, uInfC, iw * 0.55);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.25, 0.02, 0.02), edge * 0.8);
  diffuseColor.rgb = mix(diffuseColor.rgb, uSelC, uSelA);
  float occ = max(0.28, pow(clamp(vAO, 0.0, 1.0), 1.6));`)
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>
  reflectedLight.indirectDiffuse *= occ; reflectedLight.indirectSpecular *= occ;
  reflectedLight.directDiffuse *= mix(1.0, occ, 0.7); reflectedLight.directSpecular *= occ;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  totalEmissiveRadiance += uInfC * iw * (0.12 + 0.06 * sin(uTime * 3.0));`);
  };
  m.customProgramCacheKey = () => 'muscle';
  return m;
}


/* =====================================================================
   Build: one mesh per muscle group and side, the skeleton by region
   ===================================================================== */
const sk = new THREE.Group(); sk.scale.setScalar(2); model.add(sk);
const U2 = p => (p.isVector3 ? p.toArray() : p).map(v => v * 2);
const MAT = {}, MATK = {}, MESH = {}, MESHG = {}, PART_LAYER = {}, CEN = {}, MUSCLE_MESHES = [];
const boneMat = muscleMat(BONE_C, V3(0, 1, 0), { fib: 0, rough: 0.6 }); boneMat.userData.part = 'skeleton';
/* muscles that lie under another muscle stay in view with Deep, even when the rest of their group is on the surface */
const DEEP_MUSCLES = new Set(['vastus intermedius', 'adductor brevis', 'adductor magnus', 'adductor minimus', 'semimembranosus', 'soleus', 'plantaris',
  'flexor digitorum profundus', 'flexor pollicis longus', 'pronator quadratus', 'supinator', 'extensor indicis', 'extensor pollicis longus', 'extensor pollicis brevis', 'abductor pollicis longus',
  'adductor pollicis', 'opponens pollicis', 'set of dorsal interossei of hand', 'set of palmar interossei of hand', 'set of lumbricals of hand',
  'first lumbrical of foot', 'second lumbrical of foot', 'third lumbrical of foot', 'fourth lumbrical of foot', 'first plantar interosseous of foot', 'second plantar interosseous of foot', 'third plantar interosseous of foot',
  'flexor accessorius', 'adductor hallucis', 'flexor hallucis brevis', 'flexor digiti minimi brevis of foot']);
const PART_LAYERS = {};
for (const M of MESHES) {
  const bone = M.layer === 'skeleton', layer = !bone && DEEP_MUSCLES.has(M.name) ? 'deep' : M.layer;
  const mk = bone ? 'skeleton' : muscleKeyOf(M.name);
  if (!bone && !PARTS[mk]) { console.warn('no entry for muscle', M.name); continue; }
  let m = boneMat;
  if (!bone) {   // each muscle has its own material, so it can be highlighted, coloured and changed on its own
    const tendon = mk === 'calcanealTendon';
    m = MAT[M.id] = muscleMat(tendon ? TENDON_C : MUSCLE_C, LP(M.axis), tendon ? { fib: 0.5, rough: 0.35 } : {});
    m.userData.part = mk; m.userData.group = M.part; MATK[mk + M.side] = m;
  }
  const mesh = new THREE.Mesh(M.g, m); sk.add(mesh);
  addPart(mk, mesh, layer);
  MESH[M.id] = mesh; mesh.userData.layerKey = layer;
  if (!bone) { (PART_LAYERS[mk] ||= new Set()).add(layer); (MESHG[mk + M.side] ||= []).push(mesh); mesh.userData.mname = M.name; mesh.userData.side = M.side; MUSCLE_MESHES.push(mesh); }
}
for (const k in BY) CEN[k] = LP(BY[k].c);
PART_LAYER.skeleton = 'skeleton';
const C = id => CEN[id] ? CEN[id].clone() : V3(0, 1, 0);
contactShadow(1.9, 1.3, 0.004);


/* =====================================================================
   Inside a muscle: a magnified bubble beside the body — a cut muscle with
   its fascicles and fibres, and a myofibril whose sarcomeres slide
   ===================================================================== */
const IC = V3(0.5, 1.02, 0.02), IR = 0.15;
const zoom = new THREE.Group(); sk.add(zoom);
const shell = mat({ color: '#ffd6cc', roughness: 0.35, transparent: true, opacity: 0.09, depthWrite: false, side: THREE.FrontSide }, NO_CLIP);
const bubble = new THREE.Mesh(new THREE.SphereGeometry(IR, 48, 32), shell); bubble.position.copy(IC); bubble.renderOrder = 21; zoom.add(bubble);
const LINK_P = support(BY.quadricepsL.g, V3(1, 0, 0.3), v => Math.abs(v.y - IC.y + 0.12) < 0.03);
const link = new THREE.Mesh(new THREE.TubeGeometry(curve([LINK_P, LINK_P.clone().lerp(IC, 0.5).add(V3(0, 0.03, 0.02)), IC.clone().add(V3(-IR, -0.03, 0))]), 24, 0.0018, 6), mat({ color: '#ffd6cc', transparent: true, opacity: 0.5, depthWrite: false }, NO_CLIP));
const ring = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.0018, 8, 32), mat({ color: '#ffd6cc', transparent: true, opacity: 0.7 }, NO_CLIP)); ring.position.copy(LINK_P); ring.rotation.y = Math.PI / 2;
zoom.add(link, ring);
const tagAO = g => { g.setAttribute('aAO', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(1), 1)); return g; };
const zoomMats = { epi: muscleMat('#a5463c', V3(1, 0, 0), { fib: 0.6 }), fas: muscleMat('#8e2d27', V3(1, 0, 0)), fibre: muscleMat('#b04a41', V3(1, 0, 0), { fib: 0.3 }), cut: mat({ color: '#c9786a', roughness: 0.6 }, NO_CLIP),
  myo: mat({ color: '#8a5cf0', roughness: 0.4, clearcoat: 0.4 }, NO_CLIP), act: mat({ color: '#e0445a', roughness: 0.4 }, NO_CLIP), z: mat({ color: '#2b1d33', roughness: 0.5 }, NO_CLIP) };
for (const k of ['epi', 'fas', 'fibre']) zoomMats[k].userData.part = k === 'fibre' ? 'fiber' : 'fascicle';
/* the muscle: a short cylinder along x, wrapped in epimysium with a window cut out, fascicles inside */
const MC = IC.clone().add(V3(-0.04, 0.04, 0)), ML = 0.13, MR = 0.05;
{
  const epi = new THREE.Mesh(tagAO(new THREE.CylinderGeometry(MR, MR, ML, 40, 1, true, Math.PI * 0.15, Math.PI * 1.55)), zoomMats.epi);
  epi.rotation.z = Math.PI / 2; epi.position.copy(MC); zoom.add(epi); addPart('fascicle', epi, 'zoom');
  const face = new THREE.Mesh(new THREE.CircleGeometry(MR, 40), zoomMats.cut); face.position.copy(MC).add(V3(ML / 2, 0, 0)); face.rotation.y = Math.PI / 2; zoom.add(face); addPart('fascicle', face, 'zoom');
  const FP = [[0, 0], ...Array.from({ length: 6 }, (_, i) => [Math.cos(i * Math.PI / 3) * 0.031, Math.sin(i * Math.PI / 3) * 0.031])];
  FP.forEach(([a, b], i) => {
    const len = ML * (1.02 + 0.06 * (i % 3)), f = new THREE.Mesh(tagAO(new THREE.CylinderGeometry(0.0155, 0.0155, len, 24)), zoomMats.fas);
    f.rotation.z = Math.PI / 2; f.position.copy(MC).add(V3(0.004 * (i % 3), a, b)); zoom.add(f); addPart('fascicle', f, 'zoom');
    for (let k = 0; k < 7; k++) {   // fibres poking out of each fascicle's cut end
      const r = k ? 0.009 : 0, th = k * Math.PI / 3, fl = 0.012 + 0.008 * ((k + i) % 3);
      const fb = new THREE.Mesh(tagAO(new THREE.CylinderGeometry(0.0042, 0.0042, fl, 12)), zoomMats.fibre);
      fb.rotation.z = Math.PI / 2; fb.position.copy(f.position).add(V3(len / 2 + fl / 2 - 0.002, Math.cos(th) * r, Math.sin(th) * r)); zoom.add(fb); addPart('fiber', fb, 'zoom');
    }
  });
}
/* one fibre drawn out to the myofibril strip below */
const strip = { c: IC.clone().add(V3(0, -0.085, 0.01)), n: 3 };
{
  const from = MC.clone().add(V3(ML / 2 + 0.02, -0.031, 0)), to = strip.c.clone().add(V3(-0.07, 0, 0));
  const t = new THREE.Mesh(tagAO(new THREE.TubeGeometry(curve([from, from.clone().add(V3(0.03, -0.02, 0.01)), to.clone().add(V3(-0.02, 0.02, 0)), to]), 24, 0.0042, 10)), zoomMats.fibre);
  zoom.add(t); addPart('fiber', t, 'zoom');
}
/* the myofibril: three sarcomeres — Z-discs with thin actin filaments; thick myosin in the middle */
const SARC = [];
for (let s = 0; s < strip.n; s++) {
  const g = new THREE.Group(); zoom.add(g);
  const zA = new THREE.Mesh(new THREE.BoxGeometry(0.002, 0.03, 0.03), zoomMats.z), zB = zA.clone();
  const actA = new THREE.Group(), actB = new THREE.Group(), myo = new THREE.Group();
  for (let r = 0; r < 4; r++) for (let q = 0; q < 2; q++) {
    const y = (r - 1.5) * 0.0068, z = (q - 0.5) * 0.012;
    const a1 = new THREE.Mesh(new THREE.CylinderGeometry(0.0008, 0.0008, 0.016, 6), zoomMats.act); a1.rotation.z = Math.PI / 2; a1.position.set(0.008, y + 0.0034, z); actA.add(a1);
    const a2 = a1.clone(); a2.position.x = -0.008; actB.add(a2);
    if (r < 3) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.0016, 0.0016, 0.018, 8), zoomMats.myo); m.rotation.z = Math.PI / 2; m.position.set(0, y + 0.0068, z); myo.add(m); }
  }
  g.add(zA, zB, actA, actB, myo);
  g.traverse(o => o.isMesh && addPart('sarcomere', o, 'zoom'));
  SARC.push({ g, zA, zB, actA, actB, myo });
}
function layoutSarcomeres(k) {   // k: 0 relaxed → 1 fully contracted
  const half = lerp(0.021, 0.0135, k), x0 = strip.c.x - strip.n * half;
  SARC.forEach((S, i) => {
    S.g.position.set(x0 + (2 * i + 1) * half, strip.c.y, strip.c.z);
    S.zA.position.x = -half; S.zB.position.x = half;
    S.actA.position.x = -half; S.actB.position.x = half;
  });
}
layoutSarcomeres(0);
for (const o of [zoom, bubble, link, ring]) addLayer('zoom', o);


/* =====================================================================
   Views and labels
   ===================================================================== */
const add = (p, d) => p.clone().add(V3(...d));
const VW = (p, t) => ({ p: U2(p), t: U2(t) });
const around = (id, d, t = [0, 0, 0]) => VW(add(C(id), d), add(C(id), t));
const VIEWS = {
  hero: { p: [2.4, 2.35, 7.2], t: [0.25, 1.75, 0] },
  front: { p: [0.4, 2.1, 6.4], t: [0, 1.75, 0] },
  back: VW(V3(0.3, 1.25, -1.45), V3(0, 1.2, 0)),
  head: around('jawMusclesL', [0.32, 0.05, 0.38], [-0.05, -0.03, 0]),
  neck: around('sternocleidomastoidL', [0.28, 0.03, 0.42], [-0.04, 0, 0]),
  chest: around('pectoralisMajorL', [0.22, 0.05, 0.7], [-0.08, -0.02, 0]),
  abdomen: around('rectusAbdominisL', [0.3, 0.06, 1.0], [-0.04, 0, 0]),
  shoulder: around('deltoidL', [0.36, 0.08, 0.46], [-0.03, -0.02, 0]),
  shoulderBack: around('rotatorCuffL', [0.3, 0.1, -0.5], [-0.02, 0, 0]),
  shoulderR: around('rotatorCuffR', [-0.32, 0.22, -0.32], [0.01, 0.01, 0]),
  arm: around('bicepsL', [0.42, 0.05, 0.55], [0, -0.02, 0]),
  armBack: around('tricepsL', [0.4, 0.05, -0.6], [0, -0.02, 0]),
  forearm: around('forearmFlexorsL', [0.34, 0.03, 0.45], [0, 0, 0]),
  hand: around('handMusclesL', [0.2, 0.04, 0.28], [0, -0.01, 0]),
  hip: around('gluteusMediusL', [0.45, 0.06, 0.5], [-0.04, -0.03, 0]),
  glutes: around('gluteusMaximusL', [0.32, 0.08, -0.7], [-0.06, 0, 0]),
  thigh: around('quadricepsL', [0.42, 0.06, 0.85], [-0.02, 0, 0]),
  thighBack: around('hamstringsL', [0.34, 0.06, -0.82], [0, 0, 0]),
  calf: around('gastrocnemiusL', [0.34, 0.05, -0.62], [0, -0.03, 0]),
  achillesR: around('achillesR', [-0.28, 0.06, -0.42], [0, 0.03, 0]),
  shin: around('tibialisAnteriorL', [0.36, 0.05, 0.6], [0, 0, 0]),
  foot: around('footMusclesL', [0.25, 0.16, 0.32], [0, 0, 0.02]),
  zoom: VW(add(IC, [0.08, 0.03, 0.64]), add(IC, [0, -0.01, 0])),
};
const BYL = id => BYK[id] || BY[id];
const lab = (id, d, keep) => U2(support(BYL(id).g, V3(...d), keep));
const midY = id => { const M = BYL(id); const y = (M.lo[1] + M.hi[1]) / 2, tol = (M.hi[1] - M.lo[1]) * 0.08; return v => Math.abs(v.y - y) < tol; };
const LABEL_DEFS = [
  { k: 'temporalis', p: lab('temporalisL', [1, 0.4, 0]), layer: 'superficial', minor: true },
  { k: 'masseter', p: lab('masseterR', [-1, -0.2, 0.3]), layer: 'superficial', minor: true, left: true },
  { k: 'sternocleidomastoid', p: lab('sternocleidomastoidR', [-0.4, 0, 1], midY('sternocleidomastoidR')), layer: 'superficial', left: true, minor: true },
  { k: 'trapezius', p: lab('trapeziusL', [0.4, 1, -0.3]), layer: 'superficial' },
  { k: 'deltoid', p: lab('deltoidL', [1, 0.2, 0.3]), layer: 'superficial' },
  { k: 'pectoralisMajor', p: lab('pectoralisMajorR', [-0.2, 0, 1]), layer: 'superficial', left: true },
  { k: 'serratusAnterior', p: lab('serratusAnteriorL', [1, -0.2, 0.4]), layer: 'superficial', minor: true },
  { k: 'rectusAbdominis', p: lab('rectusAbdominisR', [-0.3, -0.2, 1]), layer: 'superficial', left: true },
  { k: 'externalOblique', p: lab('externalObliqueR', [-1, -0.3, 0.6]), layer: 'superficial', left: true },
  { k: 'latissimusDorsi', p: lab('latissimusDorsiL', [0.6, -0.2, -1]), layer: 'superficial', minor: true },
  { k: 'bicepsBrachii', p: lab('bicepsBrachiiL', [0.4, 0, 1], midY('bicepsBrachiiL')), layer: 'superficial' },
  { k: 'tricepsBrachii', p: lab('tricepsBrachiiR', [-1, 0, -0.6], midY('tricepsBrachiiR')), layer: 'superficial', left: true },
  { k: 'brachioradialis', p: lab('brachioradialisL', [1, 0, 0.3], midY('brachioradialisL')), layer: 'superficial', minor: true },
  { k: 'flexorCarpiRadialis', p: lab('flexorCarpiRadialisR', [-0.2, 0, 1], midY('flexorCarpiRadialisR')), layer: 'superficial', left: true, minor: true },
  { k: 'extensorDigitorum', p: lab('extensorDigitorumR', [-0.6, 0, -1], midY('extensorDigitorumR')), layer: 'superficial', left: true, minor: true },
  { k: 'gluteusMaximus', p: lab('gluteusMaximusL', [0.4, 0, -1]), layer: 'superficial', minor: true },
  { k: 'tensorFasciaeLatae', p: lab('tensorFasciaeLataeL', [1, 0, 0.6]), layer: 'deep', minor: true },
  { k: 'rectusFemoris', p: lab('rectusFemorisL', [0.2, 0, 1], midY('rectusFemorisL')), layer: 'superficial' },
  { k: 'vastusLateralis', p: lab('vastusLateralisL', [1, 0, 0.2], midY('vastusLateralisL')), layer: 'superficial', minor: true },
  { k: 'vastusMedialis', p: lab('vastusMedialisR', [0.6, -0.4, 1]), layer: 'superficial', left: true, minor: true },
  { k: 'sartorius', p: lab('sartoriusR', [-0.2, 0, 1], midY('sartoriusR')), layer: 'superficial', left: true, minor: true },
  { k: 'adductorLongus', p: lab('adductorLongusR', [0.3, 0, 1], midY('adductorLongusR')), layer: 'superficial', left: true, minor: true },
  { k: 'gracilis', p: lab('gracilisL', [-0.5, 0, 0.6], midY('gracilisL')), layer: 'superficial', minor: true },
  { k: 'bicepsFemoris', p: lab('bicepsFemorisL', [0.6, 0, -1], midY('bicepsFemorisL')), layer: 'superficial', minor: true },
  { k: 'semitendinosus', p: lab('semitendinosusR', [0, 0, -1], midY('semitendinosusR')), layer: 'superficial', left: true, minor: true },
  { k: 'gastrocnemius', p: lab('gastrocnemiusR', [-1, 0.2, -0.3]), layer: 'superficial', left: true },
  { k: 'soleus', p: lab('soleusL', [1, -0.2, -0.2]), layer: 'deep', minor: true },
  { k: 'calcanealTendon', p: lab('calcanealTendonL', [0, 0, -1], midY('calcanealTendonL')), layer: 'superficial', minor: true },
  { k: 'tibialisAnterior', p: lab('tibialisAnteriorL', [0.3, 0, 1], midY('tibialisAnteriorL')), layer: 'superficial' },
  { k: 'fibularisLongus', p: lab('fibularisLongusR', [-1, 0, 0], midY('fibularisLongusR')), layer: 'superficial', left: true, minor: true },
  { k: 'supraspinatus', p: lab('supraspinatusL', [0.2, 1, -0.4]), layer: 'deep', minor: true },
  { k: 'infraspinatus', p: lab('infraspinatusL', [0.3, 0, -1]), layer: 'deep', minor: true },
  { k: 'longissimus', p: lab('longissimusL', [0.2, 0, -1], midY('longissimusL')), layer: 'deep', minor: true },
  { k: 'psoasMajor', p: lab('psoasMajorR', [-0.3, -0.3, 1]), layer: 'deep', left: true, minor: true },
  { k: 'gluteusMedius', p: lab('gluteusMediusL', [1, 0.3, 0]), layer: 'deep', minor: true },
  { k: 'piriformis', p: lab('piriformisR', [-0.4, 0, -1]), layer: 'deep', left: true, minor: true },
  { k: 'brachialis', p: lab('brachialisR', [-0.5, 0, 1], midY('brachialisR')), layer: 'deep', left: true, minor: true },
  { k: 'internalOblique', p: lab('internalObliqueL', [1, -0.2, 0.7]), layer: 'deep', minor: true },
  { k: 'transversusAbdominis', p: lab('transversusAbdominisR', [-0.6, -0.4, 1]), layer: 'deep', left: true, minor: true },
  { k: 'diaphragm', p: lab('diaphragm', [-0.3, 1, 0.6]), layer: 'deep', left: true, minor: true },
  { k: 'vastusIntermedius', p: lab('vastusIntermediusL', [0.3, 0, 1], midY('vastusIntermediusL')), layer: 'deep', minor: true },
  { k: 'adductorMagnus', p: lab('adductorMagnusR', [0, 0, -1], midY('adductorMagnusR')), layer: 'deep', left: true, minor: true },
  { k: 'tibialisPosterior', p: lab('tibialisPosteriorL', [0.3, 0, -1], midY('tibialisPosteriorL')), layer: 'deep', minor: true },
  { k: 'fascicle', p: U2(MC.clone().add(V3(0, MR + 0.012, 0))), layer: 'zoom' },
  { k: 'fiber', p: U2(MC.clone().add(V3(ML / 2 + 0.02, 0.03, 0.01))), layer: 'zoom', minor: true },
  { k: 'sarcomere', p: U2(strip.c.clone().add(V3(0.04, -0.025, 0))), layer: 'zoom', minor: true },
];
for (const l of LABEL_DEFS) l.pW = V3(...l.p);


/* =====================================================================
   Condition effects (3D)
   ===================================================================== */
/* Duchenne: proximal muscles first (weights); the calves enlarge (negative) */
const DMD_W = { gluteusMaximus: 1, gluteusMedius: 1, quadriceps: 1, iliopsoas: 0.9, adductors: 0.8, hamstrings: 0.7, sartorius: 0.7, deltoid: 0.8, pectoralisMajor: 0.7, pectoralisMinor: 0.6, trapezius: 0.6, latissimus: 0.65, biceps: 0.7, brachialis: 0.6, triceps: 0.6, erectorSpinae: 0.65, rotatorCuff: 0.6, serratusAnterior: 0.55, rectusAbdominis: 0.55, externalOblique: 0.55, rhomboids: 0.55, teresMajor: 0.55, tibialisAnterior: 0.5, fibularis: 0.45, deepCalf: 0.4, forearmFlexors: 0.35, forearmExtensors: 0.35, handMuscles: 0.15, footMuscles: 0.2, sternocleidomastoid: 0.45, neckStrap: 0.3, scalenes: 0.4, splenius: 0.4, levatorScapulae: 0.4, jawMuscles: 0.1, diaphragm: 0.5, intercostals: 0.55, hipRotators: 0.7, gastrocnemius: -1, soleus: -0.8, achilles: 0 };
const SARC_W = { quadriceps: 1, gluteusMaximus: 1, gluteusMedius: 0.9, hamstrings: 0.9, adductors: 0.85, iliopsoas: 0.85, gastrocnemius: 0.8, soleus: 0.75, tibialisAnterior: 0.7, sartorius: 0.7, deltoid: 0.7, biceps: 0.65, triceps: 0.65, pectoralisMajor: 0.6, latissimus: 0.55, trapezius: 0.5, erectorSpinae: 0.6, rectusAbdominis: 0.55, externalOblique: 0.5, forearmFlexors: 0.6, forearmExtensors: 0.55, handMuscles: 0.6, achilles: 0 };
/* disease sites, from the real muscles */
const HAM = BY.hamstringsL, hamY = lerp(HAM.lo[1], HAM.hi[1], 0.58);
const STRAIN_P = support(BYK.bicepsFemorisL.g, V3(1, 0, -1), v => Math.abs(v.y - hamY) < 0.012).add(V3(-0.008, 0, 0.012));
const RC_P = support(BYK.supraspinatusR.g, V3(-1, 0.4, 0.1)).add(V3(0.01, -0.006, 0));
const ACH = BYK.calcanealTendonR, ACH_P = V3((ACH.lo[0] + ACH.hi[0]) / 2, lerp(ACH.lo[1], ACH.hi[1], 0.3), (ACH.lo[2] + ACH.hi[2]) / 2);
const CALF_R = [...(MESHG.gastrocnemiusR || []), ...(MESHG.soleusR || []), ...(MESHG.plantarisR || [])];
const PALE = new THREE.Color('#c48b7f');
function updateEffects(time, S) {
  for (const key in MAT) {
    const m = MAT[key], U = m.userData.U, part = m.userData.group;
    const d = DMD_W[part] ?? 0.5, w = SARC_W[part] ?? 0.4;
    const dm = d > 0 ? S.dm * smooth(0.6 - 0.6 * d, 1.05 - 0.3 * d, S.dm) * d : 0;   // proximal muscles go first
    U.uFat.value = 0.9 * dm + (d < 0 ? 0.55 * S.dm : 0) + 0.45 * S.sa * w;
    U.uShrink.value = 0.0055 * dm - (d < 0 ? 0.006 * S.dm * -d : 0) + 0.0045 * S.sa * w;
    const base = state.coded && m.userData.coded ? m.userData.coded : m.userData.natural;
    m.color.copy(base).lerp(PALE, 0.35 * S.sa * w + 0.25 * dm);
    U.uInf.value = 0; U.uTear.value = 0; U.uBru.value = 0; U.uSwell.value = 0;
  }
  // hamstring strain (left biceps femoris)
  const H = MATK.bicepsFemorisL.userData.U, hs = S.st;
  H.uInfP.value.copy(STRAIN_P); H.uInfR.value = 0.07; H.uInf.value = 0.9 * smooth(0, 0.4, hs);
  H.uSwP.value.copy(STRAIN_P); H.uSwR.value = 0.045; H.uSwell.value = 0.006 * smooth(0, 0.6, hs);
  H.uTearP.value.copy(STRAIN_P); H.uTearN.value.set(0, 1, 0); H.uTearR.value = lerp(0.015, 0.05, smooth(0.35, 1, hs)); H.uTear.value = 0.0045 * smooth(0.35, 0.95, hs);
  H.uBruP.value.copy(STRAIN_P).add(V3(0, -0.09, 0)); H.uBruR.value = 0.1; H.uBru.value = 0.8 * smooth(0.3, 0.9, hs);
  // rotator cuff tear (right supraspinatus): inflamed, then torn; the muscle retracts, wastes and turns fatty
  const R = MATK.supraspinatusR.userData.U, rc = S.rc;
  R.uInfP.value.copy(RC_P); R.uInfR.value = 0.05; R.uInf.value = 0.85 * smooth(0, 0.4, rc);
  R.uTearP.value.copy(RC_P); R.uTearN.value.set(1, 0.2, 0).normalize(); R.uTearR.value = lerp(0.008, 0.03, smooth(0.35, 1, rc)); R.uTear.value = 0.004 * smooth(0.35, 0.95, rc);
  R.uShrink.value += 0.003 * smooth(0.6, 1, rc); R.uFat.value += 0.5 * smooth(0.6, 1, rc);
  // Achilles rupture (right): the tendon parts, the calf bunches up
  const A = MATK.calcanealTendonR.userData.U, ac = S.ac;
  A.uInfP.value.copy(ACH_P); A.uInfR.value = 0.05; A.uInf.value = 0.9 * smooth(0, 0.4, ac);
  A.uTearP.value.copy(ACH_P); A.uTearN.value.set(0, 1, 0); A.uTearR.value = 0.03; A.uTear.value = 0.006 * smooth(0.35, 0.95, ac);
  A.uSwP.value.copy(ACH_P); A.uSwR.value = 0.03; A.uSwell.value = 0.004 * smooth(0, 0.5, ac);
  for (const k of ['gastrocnemiusR', 'soleusR']) if (MATK[k]) { const U = MATK[k].userData.U; U.uBruP.value.copy(ACH_P).add(V3(0, 0.03, 0)); U.uBruR.value = 0.09; U.uBru.value = 0.6 * smooth(0.5, 1, ac); }
  const lift = 0.028 * smooth(0.6, 1, ac); for (const m of CALF_R) m.position.y = lift;
  // the close-up: contraction cycle (weaker when the muscles are diseased)
  const amp = 1 - 0.55 * S.dm - 0.35 * S.sa, cyc = 0.5 - 0.5 * Math.cos(time * 2.2);
  layoutSarcomeres(cyc * amp);
  zoomMats.fas.userData.U.uFat.value = zoomMats.epi.userData.U.uFat.value = 0.7 * S.dm + 0.5 * S.sa;
}


/* =====================================================================
   Condition panel: strength, pain, a key test; jobs of the muscles
   ===================================================================== */
const sevVal = () => ({ st: sev.strain || 0, rc: sev.rotatorCuff || 0, ac: sev.achilles || 0, dm: sev.dmd || 0, sa: sev.sarcopenia || 0 });
const testsOf = (D, s) => {
  const mrc = Math.round(lerp(5, D.mrc, smooth(0.05, 1, s)) * 2) / 2, pain = Math.round(lerp(D.pain[0], D.pain[1], smooth(0.05, 1, s)));
  const [lab, unit, a, b, dp] = D.third, third = lerp(a, b, D === DISEASES.dmd ? Math.pow(s, 0.6) : s);
  return { mrc, pain, lab, unit, third: third >= 10000 ? (third / 1000).toFixed(1) + 'k' : third.toFixed(dp), thirdN: third };
};
let panelOn = false, panelAt = 0;
function diseaseExtras(D) {
  return `
      <div class="sec"><h3>Tests · Strength & key measurement</h3><div class="box">
        <div class="vitals"><div><b id="vS">–</b><span>Strength (0–5)</span></div><div><b id="vP">–</b><span>Pain (0–10)</span></div><div><b id="vX">–</b><span>${D.third[0]}</span></div></div>
        <div class="tscale"><div class="tcap"><span>Muscle strength grade (MRC)</span><b id="tVal">–</b></div><div class="tbar"><i class="z1"></i><i class="z2"></i><i class="z3"></i><b id="tMark"></b></div><div class="tlab"><span>0–2 · not against gravity</span><span>3 · against gravity</span><span>4–5 · against resistance</span></div></div>
        <div class="callout">${ICONS.info}<span><b>What the doctor finds:</b> ${D.find}</span></div>
      </div></div>
      <div class="sec"><h3>Jobs of the muscles</h3><div class="box">
        <div class="abil" id="abil">${JOBS.map(([, n]) => `<div class="abil-row"><span>${n}</span><div class="abil-bar"><i style="--c:${D.c};width:100%"></i></div><em>100%</em></div>`).join('')}</div>
        <div class="abil-legend"><span><i style="--lc:${D.c}"></i>${esc(D.short)}</span><span><i style="--lc:rgba(255,255,255,.2)"></i>Healthy = 100%</span></div>
      </div></div>`;
}
function updatePanel() {
  if (!panelOn) return;
  const D = DISEASES[state.disease], s = state.mode === 'disease' ? state.severity : 0, T = testsOf(D, s);
  const a = $('#vS'); if (!a) return;
  a.innerHTML = `${T.mrc}<small>/5</small>`; a.className = T.mrc <= 2 ? 'bad' : T.mrc < 4 ? 'warn' : '';
  const p = $('#vP'); p.textContent = T.pain; p.className = T.pain >= 7 ? 'bad' : T.pain >= 4 ? 'warn' : '';
  const x = $('#vX'); x.innerHTML = `${T.third}<small>${T.unit}</small>`;
  const frac = Math.abs((T.thirdN - D.third[2]) / ((D.third[3] - D.third[2]) || 1));
  x.className = frac > 0.66 ? 'bad' : frac > 0.25 ? 'warn' : '';
  $('#tVal').textContent = T.mrc + ' / 5'; $('#tMark').style.left = clamp(T.mrc / 5, 0, 1) * 100 + '%';
  $$('#abil .abil-row').forEach((r, i) => { const pc = Math.round((1 - (D.loss[JOBS[i][0]] || 0) * s) * 100); $('i', r).style.width = pc + '%'; $('em', r).textContent = pc + '%'; });
}
function diseaseMount() { panelOn = true; updatePanel(); }
function diseaseSync() { updatePanel(); }
function diseaseLeave() { panelOn = false; }
function hudMetric(D) {
  const T = testsOf(D, state.mode === 'disease' ? state.severity : 0);
  return `<span class="iop ${T.mrc <= 2 ? 'high' : T.mrc < 4 ? 'warn' : ''}">Strength ${T.mrc}/5</span>`;
}


/* =====================================================================
   Layers per part, colour coding, tour
   ===================================================================== */
for (const k in PARTS) PARTS[k].layers = PART_LAYERS[k] ? [...PART_LAYERS[k]] : [k === 'skeleton' ? 'skeleton' : 'zoom'];
for (const m of Object.values(MAT)) { const P = PARTS[m.userData.part]; if (P) m.userData.coded = new THREE.Color(P.c).multiplyScalar(0.78); }
function setColors(coded) {
  state.coded = coded;
  $$('#colorChips button').forEach(b => b.classList.toggle('on', (b.dataset.c === 'coded') === coded));
}
const TOUR = {
  head: { v: 'neck', part: 'sternocleidomastoid', note: '<b>Head & neck</b> · The sternocleidomastoid turns the head; the temporalis and masseter close the jaw.' },
  chest: { v: 'chest', part: 'pectoralisMajor', note: '<b>Chest</b> · The pectoralis major pulls the arm across the body; the serratus anterior holds the shoulder blade on the ribs.' },
  abdomen: { v: 'abdomen', part: 'rectusAbdominis', note: '<b>Abdomen</b> · The rectus abdominis bends the trunk; the obliques twist it. Together they brace the spine.' },
  back: { v: 'back', part: 'trapezius', note: '<b>Back</b> · The trapezius and latissimus dorsi cover the back; choose <b>Deep</b> to see the erector spinae along the spine.' },
  arm: { v: 'arm', part: 'bicepsBrachii', note: '<b>Arm</b> · The biceps bends the elbow and the triceps straightens it — a classic antagonist pair.' },
  hip: { v: 'glutes', part: 'gluteusMaximus', note: '<b>Hip</b> · The gluteus maximus, the body\u2019s largest muscle, straightens the hip when climbing and running.' },
  thigh: { v: 'thigh', part: 'rectusFemoris', note: '<b>Thigh</b> · The quadriceps straightens the knee; the hamstrings behind bend it; the adductors pull the legs together.' },
  leg: { v: 'calf', part: 'gastrocnemius', note: '<b>Leg</b> · The calf muscles lift the heel through the Achilles tendon; the shin muscles lift the toes.' },
  inside: { v: 'zoom', part: 'sarcomere', note: '<b>Inside a muscle</b> · Bundles (fascicles) of long cells (fibres) packed with sarcomeres that slide together as the muscle contracts.' },
};
const TOUR_DEFAULT = 'The body has about 600 skeletal muscles. Tap a stop to fly there, or choose <b>Colour-coded</b> to tell neighbouring muscles apart.';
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
   Hide single muscles: with "Tap to hide" on, each tap removes the one
   muscle under the finger, so the layers can be peeled away one by one
   ===================================================================== */
const titleCase = s => s.replace(/\b([a-z])/g, c => c.toUpperCase()).replace(/\b(Of|And|The)\b/g, w => w.toLowerCase());
const sideWord = m => m.userData.side === 'L' ? 'left' : m.userData.side === 'R' ? 'right' : '';
const muscleName = m => titleCase(m.userData.mname) + (sideWord(m) ? ` (${sideWord(m)})` : '');
const PEEL = { on: false, hidden: [] };
function renderPeel() {
  $$('#peelChips button').forEach(b => b.classList.toggle('on', b.dataset.p === 'tap' && PEEL.on));
  const n = PEEL.hidden.length;
  $('#peelNote').innerHTML = PEEL.on ? `<b>Tap to hide is on</b> — tap a muscle to hide it${n ? ` · ${n} hidden` : ''}.`
    : (n ? `${n} muscle${n > 1 ? 's' : ''} hidden. Tap a name below to bring it back.` : 'Turn on <b>Tap to hide</b>, then tap muscles one by one to peel the layers away — for example the external oblique, then the internal oblique, to reach the transversus abdominis.');
  $('#peelList').innerHTML = PEEL.hidden.map((m, i) => `<button data-i="${i}" title="Show again">${esc(muscleName(m))}</button>`).join('');
  $$('#peelList button').forEach(b => b.addEventListener('click', () => { const m = PEEL.hidden.splice(+b.dataset.i, 1)[0]; if (m) m.userData.userHidden = false; renderPeel(); }));
}
function organTap(hit) {
  if (!PEEL.on || !hit || !hit.object.userData.mname) return false;
  const m = hit.object; m.userData.userHidden = true; PEEL.hidden.push(m); renderPeel();
  toast(`Hid <b>${esc(muscleName(m))}</b> · Undo or Show all in Layers`);
  return true;
}
function organTipName(hit, k) {
  const m = hit && hit.object; if (!m || !m.userData.mname) return null;
  const nm = muscleName(m);
  if (PEEL.on) return 'Hide: ' + nm;
  return PARTS[k].name + (sideWord(m) ? ` (${sideWord(m)})` : '');
}


/* =====================================================================
   Kit hooks
   ===================================================================== */
const DEEP = { value: 0 };
const SURFACE = Object.values(MESH).filter(m => m.userData.layerKey === 'superficial');
const SURF_MATS = [...new Set(SURFACE.map(x => x.material))];
const PART_MESHES = {}; for (const m of MUSCLE_MESHES) (PART_MESHES[m.material.userData.part] ||= []).push(m);
/* a label goes when its muscles have faded (Deep) or have all been hidden by hand */
function labelHidden(l) {
  if (l.layer === 'superficial' && DEEP.value > 0.5) return true;
  const ms = PART_MESHES[l.k]; return !!(ms && ms.length && ms.every(m => m.userData.userHidden));
}
function onLayer() {}
const SEL_COL = new THREE.Color();
function organHighlight(key, col, amt) {
  const on = new Set(key ? matsOf(key) : []);
  for (const m of [...Object.values(MAT), boneMat, zoomMats.epi, zoomMats.fas, zoomMats.fibre]) {
    const U = m.userData.U, a = on.has(m) ? 0.7 + 0.12 * (amt - 0.22) / 0.28 : 0;
    U.uSelA.value = a; if (a) U.uSelC.value.copy(SEL_COL.copy(col).multiplyScalar(0.55));
  }
}
/* clicks pass through surface muscles once they have faded away */
function hitHidden(h) { return DEEP.value > 0.5 && h.object.userData.layerKey === 'superficial'; }
function organInit() {
  $$('#tourChips button').forEach(b => b.addEventListener('click', () => setTour(state.tour === b.dataset.t ? null : b.dataset.t)));
  $$('#colorChips button').forEach(b => b.addEventListener('click', () => setColors(b.dataset.c === 'coded')));
  setColors(false);
  $$('#peelChips button').forEach(b => b.addEventListener('click', () => {
    if (b.dataset.p === 'tap') { PEEL.on = !PEEL.on; if (PEEL.on) toast('<b>Tap to hide</b> is on — tap any muscle to hide it'); }
    else if (b.dataset.p === 'undo') { const m = PEEL.hidden.pop(); if (m) m.userData.userHidden = false; }
    else { for (const m of PEEL.hidden) m.userData.userHidden = false; PEEL.hidden.length = 0; }
    renderPeel();
  }));
  renderPeel();
}
let deepWas = -1;
function organFrame(dt, time) {
  TIME.value = time;
  const tgt = state.cut === 'deep' ? 1 : 0;
  DEEP.value += (tgt - DEEP.value) * (1 - Math.exp(-dt * 4)); if (Math.abs(DEEP.value - tgt) < 0.004) DEEP.value = tgt;
  if (DEEP.value !== deepWas) {
    const was = deepWas; deepWas = DEEP.value;
    const o = 1 - DEEP.value, tr = o < 0.999;
    for (const m of SURF_MATS) { if ((was < 0 || (1 - was) < 0.999) !== tr || was < 0) m.needsUpdate = true; m.transparent = tr; m.opacity = o; m.depthWrite = o > 0.6; }
    for (const x of SURFACE) x.userData.faded = o < 0.02;
  }
  // each muscle: shown if its layer is on, it isn't hidden by hand, and (surface muscles) not faded by Deep
  for (const x of MUSCLE_MESHES) x.visible = state.layers[x.userData.layerKey] !== false && !x.userData.userHidden && !x.userData.faded;
  updateEffects(time, sevVal());
  if (panelOn && time - panelAt > 0.15) { panelAt = time; updatePanel(); }
}
