// real-plank-hall (Bows and Toes, 2026-12-24; asset builder E owns this file): the HARTWELL dining hall at its fullest. real-cafeteria (imported, never edited)
// plus a third row of tables, every seat taken, a dozen people standing with trays and nowhere to sit, and a clear lane from the double doors to the middle.
//
// Layout (x right, z toward the windows with the drinks counter; metres). Doors: right wall x 9.8, centre z 2.2, 2.3 wide. THE LANE: x 9.5 .. -5, z 1.75 .. 3.55, clear.
//   He comes in along -x (ry -PI/2) and stops at `middle` = (-.6, 0, 2.4): his head is then at x -1.3. HIS LEFT IS +z (the girl's side), his right -z.
//   Rows of tables: B z -3.1, A z 0 (both the cafeteria's own), C z 5.35 (new). Seats An0..19, Af.., Bn.., Bf.., Cn.., Cf.. (120).
//   Standing people: spots stand0..stand11 along both edges of the lane; ring0..ring7 close round the middle (top down shot, trays).
import { THREE, toon, toonGloss, G, put, group, ctex, timeHook, lightPool, clamp01, rng } from '../core.js';
import { register, raw, asset } from '../registry.js';
import { addPoses } from '../character.js';
import { defSeats } from '../acting.js';
import { rb, part, realInk } from '../props/real-home.js';
import { mirrorSurface } from '../props/real-bath.js';
import { outsideTex, mapMat } from './real-lecture.js';
import { grassTex } from './real-quad.js';
import { buildCrowdBaked, crowdKey } from '../crowd-baked.js';
import { preloadRealCafeteria } from './real-cafeteria.js';

