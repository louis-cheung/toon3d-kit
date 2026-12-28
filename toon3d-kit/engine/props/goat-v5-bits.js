// props/goat-v5-bits (Goat Pledge v5, 2026-12-27; the episode builder owns this file): pizza-box, jar-arm, khaki-flag, frat-front-door, and two addons:
//   pizzaBox({ at, tilt, ry })   the open box beside him, as part of him: { addon, slice }: slice goes into letGo({ slice }), so his slice starts IN the box.
//   softBlur()                   addon for bean-toby-bare: the same patch, the same size, always on, but one plain soft blur in place of the mosaic.
// Everything that moves is a pure function of the shot second. Tracks are a number or [[sec, value], ...].
import { THREE, toon, toonGloss, G, put, group, ctex, clamp01 } from '../core.js';
import { register, find } from '../registry.js';
import { inkPart, addPoses } from '../character.js';
import { track } from './rush-bits.js';

const PI = Math.PI, TAU = PI * 2, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), mix = (a, b, k) => a + (b - a) * k, INK = 0x171024, DS = THREE.DoubleSide;
const bare = (m) => { m.userData.noInk = true; m.userData.noClip = true; m.castShadow = false; return m; };
const inked = (m, w) => { inkPart(m, w, INK); m.userData.noClip = true; return m; };
const sst = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
const castIn = (node, id) => { let s = node; while (s.parent) s = s.parent; let hit = null; s.traverse((c) => { if (!hit && c.userData.opts && c.userData.rig && c.userData.opts.id === id) hit = c; }); return hit; };
/** keys of points, eased */
const trackV = (K, t) => { if (!Array.isArray(K[0])) return K; if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const k = sst((t - K[i - 1][0]) / Math.max(1e-4, K[i][0] - K[i - 1][0])); return K[i - 1][1].map((v, j) => mix(v, K[i][1][j], k)); } return K.at(-1)[1]; };

