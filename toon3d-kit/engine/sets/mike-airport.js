// mike-airport (Big Day for Mike, 2027-01-01): airport arrivals by day. Owner: asset builder B, see episodes/big-day-for-mike/ASSET-BRIEF.md part B.
// Layout (metres; x right, y up, z toward the exit)
//   back wall z -8: the sliding frosted ARRIVALS door in the middle (clear 2.8 x 2.6), the word ARRIVALS over it, flight board on its left (x -4.6), a holiday poster on its right
//   blue lane on the floor from the door to the rail · steel rail at z 0, x -7..3, waist high; THE GAP x 3..5.6 (that is where they run out); then a planter and more rail to x 7
//   hero [0, 0, -1.6] facing +z · family behind the rail, z .6 .. 1.6, facing -z
//   left wall x -7: tall windows, the sun, a parked plane · right wall x 7: a cafe, posters, benches · end z 12: tall windows, a parked plane
// Everything that moves is a pure function of the shot second.
import { THREE, toon, toonGloss, glow, G, put, group, ctex, timeHook, rng, clamp01 } from '../core.js';
import { register, raw } from '../registry.js';
import { part, rb, realInk, GRAD, rmat, preloadRealTextures } from '../props/real-home.js';
import { bakeStatic, keyAt } from './real-lecture.js';

const PI = Math.PI, HX = 7, ZB = -8, ZE = 12, CH = 5.6, DW = 2.8, DH = 2.6, GAP = [3, 5.6];
export const MIKE_AIRPORT = { hx: HX, back: ZB, end: ZE, ceil: CH, door: { w: DW, h: DH, z: ZB }, rail: { z: 0, y: .96, x: [-HX, GAP[0]], gap: GAP } };
const C = { wall: 0xffe9c8, teal: 0x1f8f9c, tealD: 0x14616e, yellow: 0xffc928, ink: 0x1d1a26, white: 0xfbf9f4, steel: 0xc3cad2 };
const seg = (v) => Math.max(1, Math.ceil(v / .6)), mm = (t, o = {}) => new THREE.MeshToonMaterial({ map: t, gradientMap: GRAD(), ...o }), lit = (t, e = .4) => mm(t, { emissive: 0xffffff, emissiveMap: t, emissiveIntensity: e });
const F = (s) => `900 ${s}px "Arial Black", Impact, Arial`, FLAT = { noInk: true, shadow: false };

