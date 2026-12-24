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
import { preloadRealLiving, seg, wall, creamMat } from './real-living.js';
import { part, rb, realInk, GRAD } from '../props/real-home.js';
import { tilePart } from '../props/real-bath.js';
import { bakeStatic, keyAt, exitTex, outsideTex, crestTex, mapMat, clock } from './real-lecture.js';

const PI = Math.PI;
export const preloadRealCampusHall = preloadRealLiving;
const W = 2.1, Z0 = -11, Z1 = 8, CH = 3.4, WT = .2, DW = 1.25, DH = 2.5;
const C = { stripe: 0x7c3440, gold: 0xe0b04a, locker: 0x44748c, door: 0xa8683a, floor: 0xe4dccb, teal: 0x5d8f92 };

