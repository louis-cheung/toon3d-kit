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

