// Armrest Dibs (2026-12-02, episode builder): the plane cast on the flat rig with the rich finish (shade + detail), like the Red Flag Tea
// family. New presets only; nothing in character.js changes (this file registers them, so a concurrent session editing character.js is safe).
//   bean-kevin              KEVIN, the recurring sane one (first voiced in Armrest Dibs): calm, plain, polite, literal. A dusty-blue crewneck
//                           sweater (ribbed cuffs and hem), neat short brown hair, khaki trousers, brown shoes. Default
//                           face calm; flat (a level stare), polite (closed smile), mild (one brow up, a little impressed).
//   bean-flight-attendant   the flight attendant: real, tired, silent. A navy fitted uniform jacket and skirt, a red neck scarf, a gold wing
//                           pin, a CREW name tag, a tight dark bun, lashes, heavy eye bags. Default face done (half-lidded, flat mouth).
// Poses (every flat bean; arms [out, forward, elbow]): sit_armrestR / sit_armrestL (the forearm along the armrest on that side), sit_hug
// (hugging something big to the chest), sit_spread (both arms out wide on both armrests), sit_asleep (head tipped, mouth open), sit_squirm
// (knees together, bouncing), sit_stretch, sit_sneeze, sit_scratch, sit_drink, sit_yank (both hands gripping low on the right, leaning
// back), stand_hug, stand_pass (the boarding pass held up high), stand_slap (palm flat out to the front), stand_stiff (arms rigid at the
// sides, a suitcase), stand_reachUp (one arm straight up, the bin), stand_pat, stand_cart (both hands forward on a cart), lie_bin (lying on
// the back, arms in, for the overhead bin), stand_point (pointing up the aisle).
import { THREE, G, put, group, ctex, hex } from './core.js';
import { register } from './registry.js';
import { makeBean, EXPRESSIONS, RICH_FLAT_POSES, addPoses, flatMat, inkPart } from './character.js';

