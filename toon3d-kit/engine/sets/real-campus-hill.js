// real-campus-hill (Bows and Toes, 2026-12-24; asset builder E owns this file): the long steep campus hill, from the crosswalk's kerb down to the DINING HALL.
// Built from real-quad's pieces (imported, never edited). A pure function of the shot second.
//
// THE HILL. d = metres travelled down the middle of the path (0 = the kerb at the top), side = metres to HIS left (+x) or right (-x); downhill is +z.
//   d 0..0.5 the flat sidewalk; 3..38 steep (18 deg); 45..54 a gentler terrace (8.6 deg) with the fountain at d 50; 60..64 steep; 73..80 flat; the doors at d 80.
//   path: smooth concrete, |side| < 1.5 (brick edges), a brick circle r 4.6 round the fountain (go round it at side +-2.75); mown grass out to |side| 14.
//   hillPoint(d, side, up)  -> [x, y, z], `up` metres off the ground along the ground's normal (a skateboard's deck height)
//   hillSlope(d)            -> the slope there in radians, + = down
// A BODY ON IT: cast entry { at: hillPoint(d, side), ry: 0, rx: hillSlope(d) }. rx = +slope is right for EVERY ry (the hill falls along world +z).
// THE RIDE: ride = [[sec, d, side?], ...] (smooth through the keys, never backwards). hillRide(ride, {...}) spreads into a cast entry, hillCam(ride, marks)
//   is a camera that rides along, hillSplit(ride) makes the two halves that pass the fountain on both sides, hillJumpers(ride) the students who leap clear.
import { THREE, toon, toonGloss, glow, G, put, group, rng, ctex, timeHook, clamp01 } from '../core.js';
import { register, raw } from '../registry.js';
import { addPoses } from '../character.js';
import { boxUV } from '../props/real-home.js';
import { preloadQuad, once, tm, tint, M, place, hall, clockTower, lawnTree, grassTex, lampPost, bench, hedge, far, QUAD_LIGHT } from './real-quad.js';

const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), ss = (k) => { k = clamp01(k); return k * k * (3 - 2 * k); };

