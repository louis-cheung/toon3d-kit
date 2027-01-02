// What's His Name (2027-01-01, asset builder B owns this file). Brief: episodes/whats-his-name/ASSET-BRIEF.md section B. Test: episodes/_test-whn-b.
//   whn-cup  whn-cake  whn-marker  whn-cloth  whn-horn  whn-knife  whn-balloons  whn-streamer
// Everything is a pure function of the shot second. The handwriting and the icing are the same single-stroke alphabet (STROKES), so a word can be
// written on stroke by stroke and needs no font. No logos, no shapes: BATMAN is only the word.
import { THREE, toon, toonGloss, G, put, group, rng, ctex } from '../core.js';
import { register } from '../registry.js';
import { part, rb, realInk } from './real-home.js';

const PI = Math.PI, TAU = PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z);
const cl = (x) => Math.max(0, Math.min(1, x)), S01 = (x) => { x = cl(x); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
const NOW = 'CURRENT STYLE (What\'s His Name, 2027-01-01): ';
/** a number, or [[sec, value], ...] eased between keys */
export const keyed = (K, sec, d = 0) => { if (K == null) return d; if (typeof K === 'number') return K; if (sec <= K[0][0]) return K[0][1];
  for (let i = 1; i < K.length; i++) if (sec < K[i][0]) return mix(K[i - 1][1], K[i][1], S01((sec - K[i - 1][0]) / Math.max(1e-3, K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; };
/** pop: 0 before t, a quick overshoot, 1 after about .2 s */
export const popAt = (sec, t, d = .2) => { const u = (sec - t) / d; if (u < 0) return 0; if (u >= 1) return 1; const c = 2.2; return Math.max(.3, 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2)); };
const lathe = (pts, n = 32) => new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), n);

