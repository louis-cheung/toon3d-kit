// Goat in a Suit (Pledge series, 2027-01-01, asset builder C owns this file): GREG, the goat of Goat Pledge standing up in Tanner's interview suit.
//   goat-greg           the whole head is the one of `goat` (engine/cast-goat.js), driven by it: same faces, chewing, gaze, scream switch. Everything under it is new.
//   poses               greg_stand | greg_stand_L | greg_stand_R | greg_brief | greg_brief_L (GREG_POSES)
//   scream              exactly as on the goat: 0..1 | [[sec, 0..1], ...]
//   tieCrooked          0..1 | [[sec, v], ...]
//   roundArm            addon for any flat bean: a pose with round: 'L' | 'R' lays that arm round Greg's SHOULDERS, like two colleagues in a photo. Nothing else is ever touched.
// Everything is a pure function of the shot second. Metres, root = the floor under her, she faces +z. L = screen left when she faces us.
import { THREE, G, put, group, ctex, toon, hex } from './core.js';
import { register, find } from './registry.js';
import { inkPart, beatAt, EXTRA_POSES } from './character.js';
import { tubeMesh, setTube, evenCurve, noClip } from './cast-pledge.js';

const PI = Math.PI, TAU = PI * 2, V3 = THREE.Vector3, V = (x = 0, y = 0, z = 0) => new V3(x, y, z), INK = '#241726';
const cl = (x) => Math.max(0, Math.min(1, x)), sst = (x) => { x = cl(x); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, frac = (x) => x - Math.floor(x), hash = (n) => frac(Math.sin(n * 127.1 + 11.7) * 43758.5453) * 2 - 1;
function track(K, sec, d = 0) { if (K == null || K === false) return d; if (K === true) return 1; if (!Array.isArray(K)) return +K; if (sec <= K[0][0]) return +K[0][1];
  for (let i = 1; i < K.length; i++) if (sec < K[i][0]) return mix(+K[i - 1][1], +K[i][1], sst((sec - K[i - 1][0]) / Math.max(1e-4, K[i][0] - K[i - 1][0]))); return +K[K.length - 1][1]; }

