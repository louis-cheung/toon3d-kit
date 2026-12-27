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

// ---------- the numbers (table space: +z his head, y up, HER side is -x, Tanner's side is +x) ----------
export const HUMAN_TABLE = {
  top: .62, w: .86, z0: -1.06, z1: .45,
  her: [-.23, .62, .12], glass: [-.21, .62, -.17], pat: [-.34, .62, -.04], tower: [.1, .62, -.5], bread: [.24, .62, -.02], candles: [[.02, .62, .24], [-.16, .62, -.82]],
  hems: { L: [-.49, .28], R: [.49, .28], Rmid: [.49, -.1], Rback: [.49, -.7], Lmid: [-.49, -.1], Lback: [-.49, -.7] },
  elbows: { L: [-.262, 0, .36], R: [.262, 0, .36] },   // as PLANK in cast-plank.js: R is +x (screen right from the front)
  cushion: [-.88, 0, .14], kissCushion: [-.97, 0, .74],
};
/** Table space to world: at and ry are the prop's own. */
export function tableToWorld(at, ry, p) { const c = Math.cos(ry), s = Math.sin(ry); return [at[0] + p[0] * c + p[2] * s, at[1] + p[1], at[2] - p[0] * s + p[2] * c]; }
/** The hem's lifted edge (table space) for hem: { at, lift }: where a finger holds it. */
export function hemPoint(at, lift = 0, o = {}) {
  const hw = (o.w ?? HUMAN_TABLE.w) / 2, z0 = o.z0 ?? HUMAN_TABLE.z0, z1 = o.z1 ?? HUMAN_TABLE.z1, dx = hw - Math.abs(at[0]), dz = Math.min(z1 - at[1], at[1] - z0);
  const out = FLARE + liftOut(lift), y = .008 + lift * .96;
  return dx < dz ? [Math.sign(at[0]) * (hw + out), y, at[1]] : [at[0], y, at[1] > (z0 + z1) / 2 ? z1 + out : z0 - out];
}
/** Where Tanner's fingertip goes for lift_hem so the fingers close on the lifted edge: hem: tableToWorld(at, ry, hemFinger([.43, .38], .24)). */
export const hemFinger = (at, lift = .24, o) => { const p = hemPoint(at, lift, o), s = Math.sign(at[0]) || 1; return [p[0] + s * .02, p[1] + .05, p[2] + .03]; };
const FLARE = .06, liftOut = (h) => (h <= 0 ? 0 : .05 * Math.min(1, h / .05) + .42 * h);

