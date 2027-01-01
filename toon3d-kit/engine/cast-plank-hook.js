// Bows and Toes, the new opening (2026-12-27). One owner: the hooks chat. Imported by the episode itself, not by engine/index.js.
// hook-crosswalk: real-crosswalk, unchanged, with two things it could not do: HARTWELL's bus rolls forward (roll), and the driver's side window
// slides open so he can lean out of it (lean; the man himself is the cast entry busDriver()). Every option of real-crosswalk still works.
import { THREE, toon, G, put, group, ctex, timeHook, clamp01, lerp, inkAll } from './core.js';
import { register, find, raw } from './registry.js';
import { addPoses } from './character.js';
import { BUS } from './sets/real-crosswalk.js';
import './cast-plank-extras.js';
import './sets/real-date-street.js';

const PI = Math.PI, smooth = (k) => k * k * (3 - 2 * k);
/** [[sec, metres, 'smooth' | 'out' | 'in' | 'linear'], ...] at sec */
export const rollAt = (K, s) => { if (K == null) return 0; if (!Array.isArray(K)) return +K; if (s <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (s < K[i][0]) { const k = (s - K[i - 1][0]) / Math.max(1e-4, K[i][0] - K[i - 1][0]), e = K[i][2] || 'smooth'; return lerp(K[i - 1][1], K[i][1], e === 'out' ? 1 - (1 - k) ** 2 : e === 'in' ? k * k : e === 'linear' ? k : smooth(k)); } return K[K.length - 1][1]; };
const on = (K, s) => (K == null || K === false ? 0 : K === true ? 1 : typeof K === 'number' ? +(s >= K) : K.reduce((v, q) => (s >= q[0] ? q[1] : v), K[0][1]));

// the side window at the wheel, in the coach's own metres: x 3.31..4.54, y 1.53..2.73, z -1.3 (its left, world -x)
const WIN = { x: 3.92, y: 2.13, z: -1.3, w: 1.17, h: 1.14 };
/** where the middle of the open window is in the world, for a roll of r metres */
export const windowAt = (r = 0) => [BUS.x + WIN.z * BUS.scale, WIN.y * BUS.scale, BUS.nose + (5.46 - WIN.x) * BUS.scale - r];

