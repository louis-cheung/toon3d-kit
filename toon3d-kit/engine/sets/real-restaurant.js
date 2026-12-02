// real-restaurant (2026-11-23): a street-front restaurant in a Downtown kit building, in the style of real-living and real-bedroom
// (same cream paint, oak floor, kit door, kit street, scale, cel material and ink). Accent: wine red. The channel's most used place.
//
// Planned around the sun first (RULES L15): the same low sun as the flat, from the front left. The street front is the left wall:
// two tall iron-framed shop windows and the kit's glass door. The sun comes through the windows and lands, with the window bars'
// shadows, across the window tables, the four-top and the booth; the bar, the kitchen door and the right half sit in the fill.
//
// Needs its models before the first frame:  import { preloadRealRestaurant } from '../../engine/sets/real-restaurant.js';  await preloadRealRestaurant();
//
// Layout (x right, z toward the camera; floor 0, ceiling 3.5; furniture x1.1, tall things x1.25):
//   left wall x -4.5 (the street): shop window W1 (z -3.3 .. -1.1), shop window W2 (z -.8 .. 1.5), the entrance (kit door, z 2.75).
//   by the windows: two-tops T2 (z -2.75) and T1 (z -.5, the hero date table); T3 by the door (background diners).
//   middle: the four-top (x -.6, z -.9); the booth bay against the back wall (x -.5).
//   back wall z -3.5: the kit's brick (feature wall), the specials board, the kitchen swing door (x 2.6).
//   right wall x 4.5: the bar with stools and the back bar (bottles, espresso machine); a two-top T4 (x 1.3, z 1.6) for extras.
//   front: the host stand and the coat stand by the entrance, plants.
import { THREE, toon, G, put, group, lightPool } from '../core.js';
import { register, raw } from '../registry.js';
import { preloadRealLiving, kit, seg, creamMat, wall, skirting, cove, outside, WALL, TRIM, ROOM, SCALE } from './real-living.js';
import { part, rb, boxUV, realInk } from '../props/real-home.js';
import { RST } from '../props/real-restaurant.js';

const PI = Math.PI, A = SCALE.arch, F = SCALE.furn, { CH, WT } = ROOM;
const BZ = -3.5, LX = -4.5, RX = 4.5, FZ = 4.0;
const SHOP = [{ z0: -3.3, z1: -1.1 }, { z0: -.8, z1: 1.5 }], SY0 = .55, SY1 = 3.25;   // shop windows in the left wall
const DOOR = { z: 2.75, s: 1.0 };                                                           // the entrance (kit DoorFrame_Wooden + Door_2)
const KD = { x: 2.6, w: 1.06, h: 2.3 };                                                     // the kitchen door opening in the back wall
export const preloadRealRestaurant = preloadRealLiving;
const IRON = () => toon(RST.black);
const OPEN = .8;   // how far each table chair (and booth seat) is turned from facing its table toward the room, radians

/** A tall shop window in the left wall, iron framed: outer frame, mullions about every .75 m, a transom, a walnut sill inside, faint glass. Local: faces +z (into the room). */
function shopWindow(p, o) {
  const g = group(p, o), w = o.w, h = SY1 - SY0, fw = .06, n = Math.max(2, Math.round(w / .75)), y0 = SY0, y1 = SY1, cy = (y0 + y1) / 2;
  wall(g, .01, h, WT, [-w / 2 - .005, cy, -WT / 2]); wall(g, .01, h, WT, [w / 2 + .005, cy, -WT / 2]); wall(g, w, .01, WT, [0, y1 + .005, -WT / 2]); wall(g, w, .01, WT, [0, y0 - .005, -WT / 2]);
  const z = -.05, iron = o.iron || IRON();
  for (const [ww, hh, x, y] of [[w, fw, 0, y1 - fw / 2], [w, fw * 1.5, 0, y0 + fw * .75], [fw, h, -w / 2 + fw / 2, cy], [fw, h, w / 2 - fw / 2, cy]]) put(g, rb(ww, hh, .06, .004), iron, { x, y, z });
  for (let i = 1; i < n; i++) put(g, rb(.035, h, .05, .003), iron, { x: -w / 2 + w * i / n, y: cy, z, noInk: true });
  put(g, rb(w, .04, .05, .003), iron, { y: y0 + h * .78, z, noInk: true });
  part(g, rb(w + .12, .04, .3, .006), 'walnut', RST.walnut, { y: y0 - .02, z: .1 });
  const gl = put(g, G.plane(w, h), new THREE.MeshBasicMaterial({ color: 0xcfe2f0, transparent: true, opacity: .1, depthWrite: false, side: THREE.DoubleSide }), { y: cy, z: z - .01, noInk: true, shadow: false });
  return g;
}

