// Guest in Your Own House (2026-12-27): owner in episodes/guest-in-your-own-house/ASSET-BRIEF.md (section B, builder B)
// real-guest-living: the family living room, one evening the week before Christmas, snow outside. Built on real-living's shell parts and textures.
//
// Light: amber lamps. One soft amber key stands for them all, from the FRONT LEFT of the camera in use (opts.key: 'front' for every camera that
// looks at the back wall, 'later' for the ones that look at the fireplace, 'door' for the ones that look away from the front door). Walls and
// ceiling cast nothing, so the key reaches the whole room. The window and the open front door are the only blue things in it.
//
// Layout (x right, z toward the main camera, y up; floor 0, ceiling 3.3):
//   couch       at the origin, faces +z, 2.75 wide, seat top .517, arm tops .68, back top 1.0. YOU lie on it, head toward -x.
//   back wall   z -2.6: a wide window (x -1.45..1.05) on the snowy street, a garland over it, sage curtains; the lit tree in the left corner; coat hooks at the right.
//   right wall  x 3.9: the red front door, opening z -1.86..-.74, hinged at its far edge (z -1.86), opens inward; open, its wreath faces the room.
//   recliner    [2.5, 0, .9] turned to the couch, the lamp and the chip table behind its far arm.
//   loveseat    [0, 0, 2.7] faces -z; behind it the wall z 4.2: a raised hearth, the fireplace, the clock over it, family pictures.
//   left wall   x -3.35: bookshelf, pictures, a second lamp.
import { THREE, toon, glow, G, put, group, timeHook, lightPool, rng } from '../core.js';
import { register, raw } from '../registry.js';
import { preloadRealLiving, skirting, windowUnit, seg, SCALE } from './real-living.js';
import { part, rb, rmat, boxUV, realInk } from '../props/real-home.js';
import { makeSnow } from '../props/laundry.js';
import { smoothLook } from '../models.js';
import { guestKey } from '../props/guest-living.js';

