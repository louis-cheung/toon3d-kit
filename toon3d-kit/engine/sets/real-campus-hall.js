// real-campus-hall (Monkey Pledge, 2026-12-22, asset builder `halls` owns this file and real-lecture.js): a university corridor with the
// men's room door in the middle of its long wall, in the current realistic style (PLAYBOOK 15). Built in code.
//
// Layout (x right, y up; the corridor runs along z; metres): x -2.1 .. 2.1, ceiling 3.4
//   far end z -11: a tall window (the daylight and the sun come in here and run down the floor to the door); near end z 8: double doors
//   right wall x 2.1: the MEN door at z 0 (hinge on its far side, swings into the room), the big noticeboard at z 1 .. 3.2, the water
//   fountain at z -1.35, lockers from z -2.2 back. Left wall: a noticeboard across from the door, a classroom door, lockers
//   behind the MEN door: the tiled men's room, x 2.3 .. 6.4, z -2.3 .. 2.3 (sinks and mirror opposite, urinals left, stalls right)
// The tour comes from the far end toward +z; Kevin leads it walking backward, so he faces -z (ry PI) and the door is on the parents' left.
import { THREE, toon, toonGloss, glow, G, put, group, ctex, timeHook, rng, clamp01, lightPool } from '../core.js';
import { register } from '../registry.js';
import { FRAT, FRAT_NAME } from '../frat.js';
import { preloadRealLiving, seg, wall, creamMat } from './real-living.js';
import { part, rb, realInk, GRAD } from '../props/real-home.js';
import { tilePart } from '../props/real-bath.js';
import { bakeStatic, keyAt, exitTex, outsideTex, crestTex, mapMat, clock } from './real-lecture.js';

const PI = Math.PI;
export const preloadRealCampusHall = preloadRealLiving;
const W = 2.1, Z0 = -11, Z1 = 8, CH = 3.4, WT = .2, DW = 1.25, DH = 2.5;
const C = { stripe: 0x7c3440, gold: 0xe0b04a, locker: 0x44748c, door: 0xa8683a, floor: 0xe4dccb, teal: 0x5d8f92 };

// ---------- surfaces ----------
/** Painted block: 40 x 20 cm in running bond, soft joints, a faint roller mottle. Greyscale, 1.6 m per repeat. */
const blockTex = () => { const t = ctex(1024, 1024, (x, S) => { x.fillStyle = '#f4f4f4'; x.fillRect(0, 0, S, S); const R = rng(12), u = S / 4, v = S / 8;
  for (let r = 0; r < 8; r++) for (let c = -1; c < 4; c++) { const px = c * u + (r % 2) * u / 2; x.fillStyle = `rgba(0,0,0,${R() * .035})`; x.fillRect(px, r * v, u, v); }
  for (let i = 0; i < 5000; i++) { x.fillStyle = R() < .5 ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.035)'; x.fillRect(R() * S, R() * S, 3, 3); }
  for (const [w, a] of [[9, .07], [4, .16]]) { x.fillStyle = `rgba(30,24,20,${a})`; for (let r = 0; r < 8; r++) { x.fillRect(0, r * v - w / 2, S, w); for (let c = 0; c < 4; c++) x.fillRect(c * u + (r % 2) * u / 2 - w / 2, r * v, w, v); } } }, { key: 'hallBlock' }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
/** Vinyl tile: 30 cm squares, two close tones, fine flecks. 1.2 m per repeat. */
const vinylTex = () => { const t = ctex(1024, 1024, (x, S) => { const R = rng(3), u = S / 4; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { x.fillStyle = (r + c) % 2 ? '#f6f4ee' : '#e6e2d8'; x.fillRect(c * u, r * u, u, u); }
  for (let i = 0; i < 5200; i++) { const v = R(); x.fillStyle = v < .5 ? 'rgba(120,104,86,.16)' : v < .9 ? 'rgba(255,255,255,.4)' : 'rgba(124,52,64,.14)'; x.fillRect(R() * S, R() * S, 2 + R() * 7, 2 + R() * 3); }
  x.fillStyle = 'rgba(70,58,48,.2)'; for (let i = 0; i < 4; i++) { x.fillRect(i * u - 1.5, 0, 3, S); x.fillRect(0, i * u - 1.5, S, 3); } }, { key: 'hallVinyl' }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
const tiled = (tex, metres, color) => { const m = new THREE.MeshToonMaterial({ map: tex, color, gradientMap: GRAD() }); m.userData.metres = metres; return m; };
/** A box with UVs in metres of its own material. */
function mbox(p, mat, w, h, d, at, o = {}) {
  const g = new THREE.BoxGeometry(w, h, d, seg(w), seg(h), seg(d)).toNonIndexed(), A = g.attributes, k = mat.userData.metres;
  for (let i = 0; i < A.position.count; i++) { const x = A.position.getX(i) + at[0], y = A.position.getY(i) + at[1], z = A.position.getZ(i) + at[2], nx = Math.abs(A.normal.getX(i)), ny = Math.abs(A.normal.getY(i)); A.uv.setXY(i, (nx > .5 ? z : x) / k, (ny > .5 ? z : y) / k); }
  return put(p, g, mat, { x: at[0], y: at[1], z: at[2], ...o });
}

