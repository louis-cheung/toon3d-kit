// real-stairwell (Personal Best, 2026-12-01): the stairwell of your apartment building, in the current realistic style (PLAYBOOK 15).
// One full storey of a switchback stair: flight 1 up the right half from the ground landing to a mid landing at the back, flight 2 up
// the left half to the upper landing (your floor: a painted 4 and your door, 4B). Painted block walls (sage dado, cream above), concrete
// steps with dark rubber nosings, black steel handrails on the walls and an open balustrade up the middle (cameras see across it).
//
// Planned around the sun first (RULES L15): this building's sun comes from behind and above ([-4, 7, -10], late afternoon) through a tall
// window in the back wall over the mid landing; it lays a barred patch across the landing, the top of flight 1 and the bottom of flight 2,
// where the neighbour stands and where you arrive. The rest sits in the fill and the round ceiling lights.
//
// Layout (x right, z toward the camera, y up; risers .175, treads .27, storey 3.5):
//   ground landing y 0, z .5 .. 2.6 (the camera side; the unseen front wall at z 2.6)
//   flight 1: x .05 .. 1.55, nine treads from z .5 back to z -1.93, rising to the mid landing (y 1.75, z -1.93 .. -3.2)
//   flight 2: x -1.55 .. -.05, nine treads from z -1.93 forward to z .5, rising to the upper landing (y 3.5, z .5 .. 2.6), door 4B on the left wall
import { THREE, toon, toonGloss, glow, G, put, group, ctex } from '../core.js';
import { register } from '../registry.js';
import { preloadRealLiving, seg, wall, outside, ROOM } from './real-living.js';
import { part, rb, realInk, GRAD } from '../props/real-home.js';

