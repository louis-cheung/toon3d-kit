// Bows and Toes (Pledge series episode 5, 2026-12-24). Owner: see episodes/bows-and-toes/ASSET-BRIEF.md. Pure function of the shot second.
// human-table: the picture of the film. A man in a plank under a white tablecloth, laid for dinner, his head out of one end.
//   drapedCloth()   one cloth over a box shaped table: real folds, corner cones, a hem that lifts at a point, ripples, and the snap out and settle
//   human-table     the cloth plus the whole dinner on it (candles, bread, soup, her wine, cutlery, the lobster tower), served, shaken, eaten
//   HUMAN_TABLE     every point an episode needs (table space: origin and axes of the plank's root), hemPoint(), tableToWorld()
import { THREE, toon, toonGloss, G, put, group, ctex, rng, glow, ease, clamp01, lerp } from '../core.js';
import { register, raw } from '../registry.js';
import { part, rb, realInk, BRASS } from './real-home.js';
import { RST } from './real-restaurant.js';

const PI = Math.PI, V3 = THREE.Vector3;
const lathe = (pts, n = 28) => new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), n);
/** A number, or [[sec, value], ...] read in a straight line between keys (held before the first and after the last). */
export function keyAt(k, sec, dflt = 0) {
  if (k == null) return dflt; if (typeof k === 'number') return k; if (sec <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (sec < k[i][0]) { const [a, va] = k[i - 1], [b, vb] = k[i]; return va + (vb - va) * (sec - a) / Math.max(1e-4, b - a); }
  return k[k.length - 1][1];
}

