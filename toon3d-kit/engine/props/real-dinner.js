// =====================================================================================================================
// No Phones at the Table (2026-12-13, asset builder owns this file and sets/real-dining.js). Christmas dinner props in the current
// realistic style (STYLE 12: real textures on the cel material, size-matched ink from realInk). All built in code, no images, no downloads.
//
//   phone-jail       the toy jail cell for phones (25 cm): black powder-coat bars, a PHONE JAIL sign plate (our own design), a padlock,
//                    four phones standing on their edges inside. buzz, gravy (flood), empty, take, n, you.
//   phone-stack      the wiped phones Mom stacks by her plate: count (or keys) appear one by one, lying flat.
//   turkey-tongs     steel kitchen tongs (30 cm), open 0..1 or keys, holdable (origin at the grip).
//   dish-mountain    a tottering tower of dirty plates, bowls, pots and pans (2.35 m on a counter), a ladle and a pan handle sticking out, wobble.
//   turkey-slice     your untouched plate: a thick slice of turkey, peas, mash with gravy, cranberry, a clean fork and knife beside it.
//   real-dining-long a long oak dining table (2.3 x 1.05 m) with a linen tablecloth and a red runner (cloth / runner options).
//   roast-turkey     NEW opt-in options on the existing prop (feast.js is not edited; its build is wrapped here): real: true = the
//                    current-style bird (crispy skin texture, glossy), carved: true = partly carved, slices fanned on the platter.
//   gravy-boat       NEW opt-in options on the existing prop (grandma.js is not edited): tip (it falls over toward its spout), pour (a
//                    gravy stream, then a glossy river that runs to `to` and pools there).
//   phone screen     'driver' on phone-chat (EXTRA_SCREENS, home.js is not edited): page 'chat' (DRIVER's two texts, the second slides in)
//                    and page 'lock' (lock screen: incoming call from DRIVER, 29 missed calls).
// Every option on an older asset is off by default, so older episodes build exactly as before.
// =====================================================================================================================
import { THREE, toon, toonGloss, glow, G, put, group, ctex, rng, hex } from '../core.js';
import { register, find } from '../registry.js';
import { realInk, rmat, part, rb, boxUV } from './real-home.js';
import { EXTRA_SCREENS } from './home.js';

