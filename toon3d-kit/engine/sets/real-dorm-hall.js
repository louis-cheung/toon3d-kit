// Goat Pledge (2026-12-27, asset builder C owns this file): two night sets in the current realistic style (PLAYBOOK 15), built in code.
//   real-dorm-hall   your dorm corridor at 3 a.m. YOUR door is in the middle of the end wall, straight ahead of the lens
//   goat-desk        the corner of your room with the desk lamp on: the wooden desk chair, the clock at 3:07, the moon in the window
//
// real-dorm-hall (metres; x right, y up, the corridor runs along z): x -1.3 .. 1.3, z 0 .. 8.6, ceiling 2.9
//   end wall z 0      YOUR door, x -.55 .. .55, 2.25 high, hinged on the left, flies into the room; a slice of the room behind it (z -3 .. 0)
//   side walls        three neighbours' doors a side at z 1.15, 2.75, 4.35 (name tags, whiteboards), a corkboard, an extinguisher
//   far end z 8.6     the stair doors and the EXIT sign (seen from YOUR door, camera hallFaces)
// THE NIGHT (this file only): every material in the shot, cast and props included, is multiplied per pixel by
//   night blue + the lights that are on (strips under doors, the desk lamp) + the ceiling light + the warm wedge out of YOUR open door. It is off for every other set.
import { THREE, toon, toonGloss, G, put, group, rng, ctex, timeHook, clamp01, lightPool } from '../core.js';
import { register } from '../registry.js';
import { FRAT } from '../frat.js';
import { preloadRealTextures, part, rb, rmat, realInk, GRAD } from '../props/real-home.js';
import { defSeats } from '../acting.js';
import { bakeStatic, keyAt, exitTex } from './real-lecture.js';

const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), V4 = (x = 0, y = 0, z = 0, w = 1) => new THREE.Vector4(x, y, z, w);
const HW = 1.3, L = 8.6, CH = 2.9, DW = 1.1, DH = 2.25, SW = .95, SH = 2.15, SIDE = [1.15, 2.75, 4.35], ROOM = 3;

