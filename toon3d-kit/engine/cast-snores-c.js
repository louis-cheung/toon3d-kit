// The Girlfriend Who Snores (2026-12-31): THE LOT, shots 11 to 15. Shot builder C. Imported by the episode file directly, never through engine/index.js.
//   sn-c-bed         real-bed without duvet and throw (scale it 1.1 like the bedroom's) plus two turned walnut posts at the head: what YOU hold on to in shot 11
//   sn-police-car    the officer's car: the kit's own white sedan with a navy door band, a star, POLICE and a roof bar (lights off)
//   sn-c-dust        dirt thrown up along a w x d slab that lands flat at sec `hit`
//   snPlant(pose, root, feet)   a pose whose two shoes stand on given WORLD points; with atKeys on the same seconds as poseKeys the shoes never slide
//   snCuffs({ who, ... })       a hand target: the officer's fist over the middle of somebody's two wrists, so the open pair hangs round them
//   poses sn_c_*, faces SN_C_YOU / SN_C_MIA / SN_C_COP (give them to the cast entry: faces: SN_C_YOU)
import { THREE, toon, toonGloss, G, put, group, ctex, rng } from './core.js';
import { register, raw } from './registry.js';
import { addPoses } from './character.js';
import { snPoint } from './cast-snores.js';
import { part, realInk, rmat } from './props/real-home.js';
import { chainLinks } from './props/snores-bits.js';

const PI = Math.PI, V3 = THREE.Vector3, cl = (x) => Math.max(0, Math.min(1, x));
const Hp = (x, y, z) => [x, y <= .478 ? (y + .16) / .76 - .16 : y + .202, z], two = (a, b) => ({ L: a, R: b });   // real hips metres, as in cast-snores.js
const TAGS = ['snores', 'real', 'lot'], NOW = 'CURRENT STYLE (The Girlfriend Who Snores, 2026-12-31): ';

