// real-zoo (Monkey Pledge, 2026-12-22, asset builder `zoo` owns this file): INT. ZOO, THE MONKEY HOUSE, day, in the current realistic
// style (STYLE 12, PLAYBOOK 15). A planted exhibit behind one huge clean pane of glass, and the visitors' walkway in front of it.
//
// Sun first: it comes down through a skylight over the exhibit, from the right and a little behind the glass ([5, 10, -1.6]), so it lays
// a warm patch over the hero rock, the floor and the ledge at the glass, and a hand pressed on the glass from outside catches it too. The
// walkway has no sun: it is the cool, darker side.
//
// Layout (metres; x right, z toward the visitors, the glass is the plane z 0, floors y 0):
//   inside   x -5 .. 5, z -6.6 .. 0, ceiling 5.2 with the skylight. Hero rock left of centre (top .9), stepped rock in the back corners,
//            the dead tree centre back with a long branch over to the left, a tire on a rope, a pool front right, a low ledge at the glass
//            (top .52, spot glassIn).
//   front    glass x -2.1 .. 4.7, y .32 .. 3.15, one pane, no mullions. Left of it, in the same wall, the barred keeper gate (x -3.4 .. -2.3), padlocked
//            from the visitors' side. Header above with the MONKEY HOUSE sign over the gate and the glass.
//   walkway  x -8.4 .. 8.4, z 0 .. 5.2, ceiling 4.3; a lean rail along the glass, a plaque, benches, species panels.
import { THREE, toon, toonGloss, G, put, group, ctex, rng, ease, clamp01, lerp, timeHook, lightBeam, lightPool, dustMotes, glow } from '../core.js';
import { mergeVertices, mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { register } from '../registry.js';
import { part, rb, realInk, boxUV, GRAD, preloadRealTextures } from '../props/real-home.js';
import { seg } from './real-living.js';
import { defSeats } from '../acting.js';
import { padlock, keyed, snapped } from '../props/campus-vehicles.js';

