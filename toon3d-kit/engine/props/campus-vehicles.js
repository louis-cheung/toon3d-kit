// campus-vehicles (Monkey Pledge, 2026-12-22, asset builder `zoo` owns this file): the frat's golf cart, the animal control van with its
// cage, the officer's catch pole and a padlock. Built in code in the Downtown City look (textured or glossy cel, ink sized to the part),
// at the cast's scale like props/real-cars.js (about 1.2 x real height). Vehicles stand on y 0 and face +z; the driver is on +x.
// Everything that moves is a pure function of the shot second.
//
//   golf-cart            1.45 wide, 3.1 long, roof 2.2. Rear deck top CART.deck (.86), roof bar CART.bar (y 2.1): a standing man's face clears the roof
//   animal-control-van   2.3 wide, 5.6 long, 3.0 tall (3.18 with the light bar). Cage floor VAN.floor (.74), opening 1.7 x 1.74 at z -2.72
//   catch-pole           1.55 m along +z, origin at the rear grip; its wire loop is set by size and centre
//   padlock              hangs from its origin (the shackle's top); closed 0..1
import { THREE, toon, toonGloss, G, put, group, ctex, ease, clamp01, lerp, glow } from '../core.js';
import { register } from '../registry.js';
import { part, rb, realInk, GRAD, CHROME } from './real-home.js';
import { defSeats } from '../acting.js';

const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z);
/** Keys [[sec, value], ...]: eased (smooth) between neighbours, held outside. A plain number holds. The same easing as the player's atKeys. */
export const keyed = (K, sec, def = 0) => { if (K == null) return def; if (!Array.isArray(K)) return +K; if (!K.length) return def; let j = 0; while (j < K.length - 1 && sec >= K[j + 1][0]) j++;
  const [ta, a] = K[j], n = K[j + 1]; if (!n || sec <= ta) return a; return a + (n[1] - a) * ease.smooth(clamp01((sec - ta) / Math.max(.001, n[0] - ta))); };
/** Keys that snap: each value takes over at its own second (in .1 s). Before the first key: that key's opposite is not guessed, its value holds. */
export const snapped = (K, sec, def = 0) => { if (K == null) return def; if (!Array.isArray(K)) return +K; if (!K.length) return def; let v = K[0][1]; for (let i = 1; i < K.length; i++) v = lerp(v, K[i][1], ease.smooth(clamp01((sec - K[i][0]) / .1))); return v; };

