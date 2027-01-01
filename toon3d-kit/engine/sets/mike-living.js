// Big Day for Mike (2027-01-01): asset builder C owns this file (episodes/big-day-for-mike/ASSET-BRIEF.md, part C).
// mike-living: the red-haired family's living room at night, warm lamps, one storey up on a hill. Built on real-living's and real-guest-living's parts.
//
// Layout (x right, z toward the camera, y up; floor 0, ceiling 3.5):
//   left wall   x -3.3: the old piano against it (its local +z is world +x): keys at x -2.62, the player sits at x -2.2 facing -x, centre z .3.
//   right wall  x 3.6: the front door, opening z 0 .. 1.12, hinged at its far edge, opens inward. Door, bench and player are one straight line: they run in along -x.
//   back wall   z -2.9: a wide picture window x -1.55 .. 1.05 (one pane, nothing across the view), the sofa right of it under the photos.
//   the rug     [-.35, 0, -.1], 3.0 x 2.2: the pile lands here. The front wall z 3.5 has the bookshelf, an armchair and photos; it hides for a lens outside it, and so do the left wall and the ceiling.
//   outside     dark roofs below, a hill, and on it ONE white point lit from below (POINT). It sits left of the middle of the window in 'pile' and 'window'.
import { THREE, toon, glow, G, put, group, timeHook, lightPool, rng, ctex } from '../core.js';
import { register, raw } from '../registry.js';
import { preloadRealLiving, skirting, seg, SCALE } from './real-living.js';
import { part, rb, rmat, boxUV, realInk, GRAD } from '../props/real-home.js';
import { smoothLook } from '../models.js';
import { guestKey } from '../props/guest-living.js';
import { drawMikePhoto } from '../props/mike-sign.js';
import { PIANO } from '../props/mike-piano.js';

