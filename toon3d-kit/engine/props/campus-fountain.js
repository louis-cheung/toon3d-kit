// campus-fountain (TikTok Pledge, 2026-12-22; asset builder B owns this file): the classic round stone campus fountain, a prop.
// Origin at the ground centre. On the quad: { asset: 'campus-fountain', at: 'seal' }  (set real-quad, spot seal = [0, 0, -3]).
//
// Sizes (metres): plinth r 2.28; basin outer r 2.2; RIM top y .50, from r 2.2 in to r 1.78 (.42 deep, a man goes over it backwards);
// WATER y .40 (userData.surface), open water from the pedestal (r .42) to r 1.78; lower bowl r .67 at y 1.4, upper bowl r .4 at y 1.94, water top 2.6.
// The water is OPAQUE and writes depth: whatever is under y .40 inside the basin is hidden, also below the ground, so a body may lie as deep as it
// needs. Local +z is the FRONT: no arc of water falls on the axis x 0, z .95..1.78, which is where a man falls in, lies, and sits up.
// Everything is a pure function of the shot second. All positions in options are LOCAL to the fountain: [x, z] or [x, y, z] (y ignored).
//
// The poses for the three water beats are here too (addPoses, tk_ names); root positions in WATER_CAST at the bottom.
import { THREE, toon, G, put, group, rng, ctex, inkAll, timeHook, clamp01 } from '../core.js';
import { register } from '../registry.js';
import { addPoses } from '../character.js';
import { realInk } from './real-home.js';

const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), C = (c) => new THREE.Color(c), GRAD = () => toon(0xffffff).gradientMap;
export const FOUNTAIN = { surface: .40, rimTop: .50, rimOut: 2.2, rimIn: 1.78, plinth: 2.28, pedestal: .42 };
const { surface: WY, rimTop: RT, rimOut: RO, rimIn: RI } = FOUNTAIN;
const xz = (p) => (p ? (p.length > 2 ? [p[0], p[2]] : p) : [0, 1.3]);

// ---------- stone ----------
/** Warm limestone, drawn: cols x rows blocks per repeat with joints, a soft mottle and a few chips. */
function stoneTex(key, w, h, cols, rows, base, rep, joint = '#a08f78') {
  return ctex(w, h, (x) => { const R = rng(key.length * 7 + cols), cw = w / cols, rh = h / rows, c0 = new THREE.Color(base); x.fillStyle = base; x.fillRect(0, 0, w, h);
    for (let r = 0; r < rows; r++) for (let c = -1; c <= cols; c++) { const off = r % 2 ? cw / 2 : 0, k = .955 + .075 * rng(((c + cols) % cols) * 13 + r * 71 + 5)(), q = c0.clone().multiplyScalar(k); x.fillStyle = '#' + q.getHexString(); x.fillRect(c * cw + off, r * rh, cw, rh); }
    for (let i = 0; i < w * h / 2600; i++) { const px = R() * w, py = R() * h, rx = 6 + R() * 26, ry = 3 + R() * 9; x.fillStyle = R() < .55 ? `rgba(150,122,92,${.04 + R() * .07})` : `rgba(255,250,236,${.08 + R() * .12})`; for (const o of [-w, 0, w]) { x.beginPath(); x.ellipse(px + o, py, rx, ry, R() * .4, 0, 7); x.fill(); } }
    for (let i = 0; i < w * h / 9000; i++) { x.fillStyle = 'rgba(120,98,76,.28)'; x.beginPath(); x.arc(R() * w, R() * h, 1 + R() * 2, 0, 7); x.fill(); }
    x.strokeStyle = joint; x.lineWidth = Math.max(3, h / 60); for (let r = 0; r < rows; r++) { const off = r % 2 ? cw / 2 : 0; if (rows > 1 && r) { x.beginPath(); x.moveTo(0, r * rh); x.lineTo(w, r * rh); x.stroke(); } if (cols > 0) for (let c = 0; c <= cols; c++) { x.beginPath(); x.moveTo(c * cw + off, r * rh); x.lineTo(c * cw + off, (r + 1) * rh); x.stroke(); } } }, { key, repeat: rep });
}
const stone = (tex, col = 0xffffff) => new THREE.MeshToonMaterial({ map: tex, color: col, gradientMap: GRAD(), emissive: 0xffe2b8, emissiveMap: tex, emissiveIntensity: .22 });
/** A lathe whose v runs by length along the profile (so joints and mottle do not stretch). pts: [[r, y], ...] */
function lathe(p, pts, mat, seg = 96, o = {}) {
  const g = new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), seg), L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const U = g.attributes.uv, n = pts.length; for (let i = 0; i < U.count; i++) U.setY(i, L[i % n] / L[n - 1]); const m = put(p, g, mat, o); return m;
}
/** Round the corners of a profile a little (each corner becomes a short arc). */
function soft(pts, r = .03, n = 4) { const out = [pts[0]]; for (let i = 1; i < pts.length - 1; i++) { const a = pts[i - 1], b = pts[i], c = pts[i + 1], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), k = Math.min(r, la * .45, lc * .45), P = [b[0] + (a[0] - b[0]) / la * k, b[1] + (a[1] - b[1]) / la * k], Q = [b[0] + (c[0] - b[0]) / lc * k, b[1] + (c[1] - b[1]) / lc * k];
  for (let j = 0; j <= n; j++) { const t = j / n; out.push([(1 - t) ** 2 * P[0] + 2 * t * (1 - t) * b[0] + t * t * Q[0], (1 - t) ** 2 * P[1] + 2 * t * (1 - t) * b[1] + t * t * Q[1]]); } } out.push(pts[pts.length - 1]); return out; }

