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

