// real-gym (Personal Best, 2026-12-01): a commercial gym in the current realistic style (PLAYBOOK 15, STYLE 12), code-built in the
// Quaternius Downtown City manner: textured cel materials, part-sized ink, the kit street outside the windows. No free gym models
// were on disk, so the equipment is built in engine/props/real-gym.js.
//
// Planned around the sun first (RULES L15): time 'evening' (5 p.m., the default) has the flat's sun lowered and warmer, from the front
// left ([-12, 3, 7], about 12 degrees up). It comes in through a long storefront of windows in the left wall and lays long warm patches
// with mullion shadows across the floor, the bench and the lifter (trace from the bench at .8 m: it leaves the room through the left
// window at z 2.6, 2.5 m up). time 'dawn' (6 a.m.): no sun, a deep blue sky in the windows, the ceiling strips on, the room cool and empty.
//
// Layout (x right, z toward the camera, y up; floor 0, ceiling 4.2; furniture x1.1, tall things x1.25 like the other real sets):
//   middle: the bench press station (pad along z, head end toward the back) at z -1.2, the tape-square spot round it,
//           the walkway (clear, z .9 .. 2.2) running left to right in front of it, the phone tripod spot at z 2.9.
//   left wall x -7: the window band (z -4.6 .. 5.2), kettlebells along it at the back.
//   back wall z -5.5: slate-blue paint over a black kick band; the squat rack (back left), plate trees, a second bench, a water fountain,
//           a wall clock, the glass entrance door (back right).
//   right wall x 7: the mirror wall (real reflections) with the dumbbell racks in front of it.
import { THREE, toon, toonGloss, glow, G, put, group, ctex } from '../core.js';
import { register, raw } from '../registry.js';
import { preloadRealLiving, seg, creamMat, wall, skirting, outside, ROOM } from './real-living.js';
import { part, rb, realInk, GRAD } from '../props/real-home.js';
import { BENCH, GYM, STEELM } from '../props/real-gym.js';
import { mirrorSurface } from '../props/real-bath.js';

