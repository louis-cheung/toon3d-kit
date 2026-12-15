// real-diner (2026-11-23): an American-style diner on the corner of a Downtown kit building, morning. Same scale, cel material,
// ink, kit door and kit street as the other real sets (real-living, real-restaurant). Accent: mint, with warm white, oat terrazzo,
// cream paint and chrome as the one metal. Its feel is daytime and bright, against the restaurant's dark oak, brick and wine red.
//
// Planned around the sun first (RULES L15). Morning: the flat's sun direction, but lower (elevation about 14 degrees,
// [-12, 3.6, 7]), so the patches are long. It comes in through three booth windows in the street wall (left) and lands, with
// the mullion shadows, on the booth tables, the diners and the floor in front of them. The corner building has windows on its front
// street too (the unseen fourth wall, FWIN): traced from the near end of the counter (x 3.2, z .8, 1.1 m up), that sun comes in
// through FWIN at x about -2.3 and lays a barred patch across the near stools and the end of the counter. The back counter, the
// pass-through and the jukebox corner sit in the fill; the globes glow but cast nothing (practicals by day).
//
// Layout (x right, z toward the camera; floor 0, ceiling 3.5; furniture x1.1, tall things x1.25):
//   left wall x -5 (street): three booth windows (centred z -3.85, -1.75, .35), the entrance (kit glass door, z 2.85) with a bell.
//   along it: booths B1 (far, extras), B2, B3 (the cast's), tables fixed, benches mint.
//   right side: the lunch counter (z -3.4 .. .8, front face x 3.2) with four fixed stools; the back counter on the right wall.
//   back wall z -5: the kitchen pass-through (x 3.0 .. 4.6) with the menu board over it and the kitchen behind; the jukebox, a
//   gumball machine, coat hooks.
import { THREE, toon, G, put, group } from '../core.js';
import { register, raw } from '../registry.js';
import { preloadRealLiving, kit, seg, creamMat, wall, skirting, cove, outside, TRIM, ROOM, SCALE } from './real-living.js';
import { part, rb, boxUV, realInk } from '../props/real-home.js';
import { DIN, CHROME, terrazzoMat } from '../props/real-diner.js';

const PI = Math.PI, A = SCALE.arch, F = SCALE.furn, { CH, WT } = ROOM;
const BZ = -5, LX = -5, RX = 5, FZ = 4;
const BOOTHS = [-3.85, -1.75, .35];                 // booth centres (z) along the street wall, each under a window
const WIN = { w: 1.6, y0: 1.05, y1: 3.0 };          // the booth windows
const DOOR = { z: 2.85, s: 1.0 };                   // the entrance (kit DoorFrame_Wooden + Door_2)
const FWIN = { x0: -3.6, x1: -.8, y0: .9, y1: 3.2 }; // the window in the unseen front wall (the corner building's other street)
const PASS = { x: 3.8, w: 1.6, y0: 1.05, h: .9 };   // the kitchen pass-through in the back wall
const CX = RX - .3 - 1.1 * F - .02, CZ = -1.3, CL = 4.2;   // the counter: centre x, centre z, length
const OPEN = .8;                                     // booth seats are opened toward the room by OPEN * .7 (the restaurant's rule)
const SUN = [-12, 3.6, 7.0];                         // a low morning sun
export const preloadRealDiner = preloadRealLiving;

/** A booth window in the street wall: chrome frame, two mullions and a transom, a sill, faint glass. Local: faces +z (into the room). */
function boothWindow(p, o) {
  const g = group(p, o), w = WIN.w, h = WIN.y1 - WIN.y0, y0 = WIN.y0, y1 = WIN.y1, cy = (y0 + y1) / 2, ch = CHROME(), z = -.05;
  wall(g, .01, h, WT, [-w / 2 - .005, cy, -WT / 2]); wall(g, .01, h, WT, [w / 2 + .005, cy, -WT / 2]); wall(g, w, .01, WT, [0, y1 + .005, -WT / 2]); wall(g, w, .01, WT, [0, y0 - .005, -WT / 2]);
  for (const [ww, hh, x, y] of [[w, .06, 0, y1 - .03], [w, .07, 0, y0 + .035], [.06, h, -w / 2 + .03, cy], [.06, h, w / 2 - .03, cy]]) put(g, rb(ww, hh, .06, .004), ch, { x, y, z });
  put(g, rb(.04, h, .05, .003), ch, { y: cy, z, noInk: true }); put(g, rb(w, .04, .05, .003), ch, { y: y0 + h * .72, z, noInk: true });
  put(g, rb(w + .1, .035, .22, .006), toon(DIN.white), { y: y0 - .02, z: .06 });
  put(g, G.plane(w, h), new THREE.MeshBasicMaterial({ color: 0xcfe2f0, transparent: true, opacity: .1, depthWrite: false, side: THREE.DoubleSide }), { y: cy, z: z - .01, noInk: true, shadow: false });
  return g;
}

