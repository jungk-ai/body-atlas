// Muscular Atlas: which BodyParts3D elements make up each muscle group.
// [partKey, layer ('superficial' | 'deep'), regex on the element name with its side word removed]
// Elements are named e.g. "Long head of left biceps brachii" or "Left sartorius"; the side is read from the name.
'use strict';
const MUSCLES = [
  // head and neck
  ['sternocleidomastoid', 'superficial', /^sternocleidomastoid$/],
  ['trapezius', 'superficial', /trapezius$/],
  ['splenius', 'deep', /^splenius (capitis|cervicis)$/],
  ['levatorScapulae', 'deep', /^levator scapulae$/],
  ['scalenes', 'deep', /^scalenus (anterior|medius|posterior)$/],
  ['neckStrap', 'superficial', /^(sternohyoid|omohyoid|sternothyroid|thyrohyoid|mylohyoid|digastric|stylohyoid)$/],
  // shoulder and back
  ['deltoid', 'superficial', /part of deltoid$/],
  ['rotatorCuff', 'deep', /^(supraspinatus|infraspinatus muscle|infraspinatus|teres minor|subscapularis)$/],
  ['teresMajor', 'superficial', /^teres major$/],
  ['rhomboids', 'deep', /^rhomboid (major|minor)$/],
  ['serratusAnterior', 'superficial', /^serratus anterior$/],
  ['erectorSpinae', 'deep', /^(iliocostalis|longissimus|spinalis|semispinalis) /],
  // chest and abdomen
  ['pectoralisMajor', 'superficial', /part of pectoralis major$/],
  ['pectoralisMinor', 'deep', /^pectoralis minor$/],
  ['externalOblique', 'superficial', /^external oblique$/],
  // upper limb
  ['biceps', 'superficial', /head of biceps brachii$/],
  ['brachialis', 'deep', /^(brachialis|coracobrachialis)$/],
  ['triceps', 'superficial', /head of triceps brachii$|^anconeus$/],
  ['forearmFlexors', 'superficial', /(flexor carpi radialis|flexor carpi ulnaris|palmaris longus|flexor digitorum superficialis|flexor digitorum profundus|flexor pollicis longus|pronator teres|pronator quadratus)$/],
  ['forearmExtensors', 'superficial', /^(brachioradialis|extensor carpi radialis (longus|brevis)|extensor carpi ulnaris|extensor digitorum|extensor digiti minimi|extensor indicis|extensor pollicis (longus|brevis)|abductor pollicis longus|supinator)$/],
  ['handMuscles', 'superficial', /(abductor pollicis brevis|flexor pollicis brevis|opponens pollicis|adductor pollicis|abductor digiti minimi of hand|flexor digiti minimi brevis of hand|opponens digiti minimi|interossei of hand|lumbricals of hand|palmaris brevis)$/],
  // hip and thigh
  ['gluteusMaximus', 'superficial', /^gluteus maximus$/],
  ['gluteusMedius', 'deep', /^gluteus (medius|minimus)$|^tensor fasciae latae$/],
  ['hipRotators', 'deep', /^(piriformis|gemellus superior|gemellus inferior|obturator internus|obturator externus|quadratus femoris)$/],
  ['iliopsoas', 'deep', /^(psoas major|iliacus)$/],
  ['quadriceps', 'superficial', /^(rectus femoris|vastus lateralis|vastus medialis|vastus intermedius)$/],
  ['sartorius', 'superficial', /^sartorius$/],
  ['adductors', 'superficial', /^(adductor (longus|brevis|magnus|minimus)|gracilis|pectineus)$/],
  ['hamstrings', 'superficial', /head of biceps femoris$|^(semitendinosus|semimembranosus)$/],
  // leg and foot
  ['gastrocnemius', 'superficial', /head of gastrocnemius$/],
  ['soleus', 'superficial', /^(soleus|plantaris)$/],
  ['achilles', 'superficial', /^calcaneal tendon$/],
  ['tibialisAnterior', 'superficial', /^(tibialis anterior|extensor digitorum longus|extensor hallucis longus|fibularis tertius)$/],
  ['fibularis', 'superficial', /^fibularis (longus|brevis)$/],
  ['deepCalf', 'deep', /^(tibialis posterior|flexor digitorum longus|flexor hallucis longus|popliteus)$/],
  ['footMuscles', 'superficial', /(abductor hallucis|flexor digitorum brevis|extensor digitorum brevis|extensor hallucis brevis|flexor accessorius|lumbrical of foot|interosseous of foot|adductor hallucis|flexor hallucis brevis|abductor digiti minimi of foot|flexor digiti minimi brevis of foot)$/],
];
const NOSIDE = [   // elements without a side in their name: [partKey, layer, regex]
  ['diaphragm', 'deep', /^Diaphragm$/],
  ['intercostals', 'deep', /^(External|Internal) intercostal muscle$/],
];
module.exports = { MUSCLES, NOSIDE };
