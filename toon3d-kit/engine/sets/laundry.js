// =====================================================================================================================
// I Love It, Babe (2026-12-09, asset builder owns this file): the laundry nook, and winter / Christmas options on older sets.
//
//   real-laundry-nook   CURRENT STYLE: a small laundry room by the stairs, in the real-living flat's materials. light 'night' (3 a.m.:
//                       one warm bare bulb, deep blue window) or 'day'. Cameras main, washer, door, drum, stairs, pegboard.
//
//   Options added to existing sets WITHOUT editing their files (this module wraps their build; every option is off by default, so
//   older episodes build exactly as before):
//     bus-street    snow: true    overcast winter light, snow on the sidewalks, the road, the shelter roof and the curb, falling snow
//     bus-interior  snow: true    overcast winter light, a snowy street outside every window, falling snow outside, frost in the glass corners
//     city-bus      snow: true    snow on the roof and the front cap (city-bus-doors passes it through)
//     real-living   christmas: true   a lit tree in the back corner (the floor lamp goes, the bookshelf slides right), a garland on the
//                                     bookshelf, a wall-calendar by the kitchen; fireplace: true puts a lit fireplace (stockings, garland)
//                                     on the left wall where the TV unit was, and moves the armchair beside it; snow: true = snow outside
//                                     the window. Adds cameras tree, fireside, calendar and spots tree, fireside, calendar.
// =====================================================================================================================
import { THREE, toon, glow, G, put, group, ctex, rng, timeHook, lightPool } from '../core.js';
import { register, raw, find } from '../registry.js';
import { preloadRealLiving, kit, seg, creamMat, wall, skirting, cove, windowUnit, WALL, TRIM, ROOM } from './real-living.js';
import { part, rb, realInk } from '../props/real-home.js';
import { makeSnow } from '../props/laundry.js';

const PI = Math.PI, { WT } = ROOM;

