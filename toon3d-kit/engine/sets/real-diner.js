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

