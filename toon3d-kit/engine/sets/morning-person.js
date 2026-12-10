// Morning Person (2026-12-07, set builder owns this file): the episode's sets. Modular on purpose: the script does not exist yet,
// so every location is its own set with a time-of-day option, built on the approved realistic sets wherever one fits.
//   mp-your-room    your bedroom (real-bedroom, approved) at night: the desk swapped for gaming-desk, the chair turned to face it,
//                   the monitor's glow on whoever sits there. time: 'night' (9 p.m. to 3 a.m.) | 'predawn' (5 to 5:30 a.m.).
//   mp-apartment    the flat you share with Kevin (real-living, approved: living room, kitchen, hallway door). time: 'night' | 'predawn'.
// Props: engine/props/morning-person.js.
import { THREE } from '../core.js';
import { register, raw, find } from '../registry.js';
import { preloadRealLiving } from './real-living.js';
import '../props/morning-person.js';

const PI = Math.PI;
const near = (a, b, e = .03) => Math.abs(a - b) < e;
/** The pre-dawn light (5 to 5:30 a.m.): the sun still under the horizon, so no patch; a cool blue sky light through the window with a
 *  first warm band low on the sky. */
const PREDAWN = { base: 'bedroomNight', hemi: [0x8a9ad8, 0x3a3250, 1.0], sun: [0xc8b8e8, .08, [-12, 2.2, 7.0]], fill: [0x8a98d8, .45],
  sky: [[0, '#1c2a64'], [.55, '#5a6aa8'], [.85, '#d89aa0'], [1, '#ffc89a']] };

