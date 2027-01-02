// whn-cafe (What's His Name, 2027-01-01, asset builder B): one small warm corner coffee shop for the first 43 seconds. Brief: episodes/whats-his-name/ASSET-BRIEF.md B.
//
// Planned around one picture, the camera `locked`: straight on at the counter, a long lens from outside the unseen front wall. Behind JESS the walnut
// shelf (left) and the street window (right). `season` 0..1 turns the summer morning into a snowy afternoon in front of the lens; `cups` fills the shelf.
//
// Layout (x right, z toward the camera, metres): the counter runs along x at z -.34 .. .36, top 1.05; customers at +z; JESS at -z on a duckboard .16 high.
//   back wall z -1.9 (a street): open shelf x -1.15 .. -.02, window x .17 .. 2.35, menu board x -2.4, the back counter under all of it.
//   left wall x -3.4 (a street): the big window the morning sun comes in through.   right wall x 3.4: coat hooks, a picture.
//   front wall z 4.8 (a street): shop window and glass door; seen only from inside, a camera beyond it looks straight through.
import { THREE, toon, toonGloss, G, put, group, rng, ctex, lightPool } from '../core.js';
import { register, raw } from '../registry.js';
import { preloadRealLiving, kit, seg, creamMat, wall, skirting, cove, TRIM, ROOM } from './real-living.js';
import { part, rb, rmat, boxUV, realInk, shaker, knob, BRASS, STEEL } from '../props/real-home.js';
import { terrazzoMat } from '../props/real-diner.js';
import { makeSnow } from '../props/laundry.js';
import { cupMesh, keyed, popAt, CUP } from '../props/whn-cafe-bits.js';

