// Bows and Toes (Pledge series episode 5, 2026-12-24), asset builder D owns this file. Brief: episodes/bows-and-toes/ASSET-BRIEF.md section D2.
// real-date-street: the pretty sidewalk to the restaurant. One option, `hour`, runs the whole light from white noon to orange to blue night in one take.
//
// Layout (metres; the same axes as real-restaurant-front, whose building stands here unchanged at x -11..11):
//   facades on z 0 facing +z · SIDEWALK z 0..3, top y 0 · road z 3..9, top y -.15 · far sidewalk z 9..12, shops on z 12
//   he walks toward +x (ry PI/2): WARM BUNS BAKERY x -33..-21, STEMS FLOWERS x -21..-11, THE GOLDEN LOBSTER with its door at x 0
//   his lane z 1.8, Tanner's lane z 2.55 (kerb side), the old couple's lane z .5..1.1 (his left, the shop side): keep props out of all three
//   lamps on the kerb at x -24.5, -17.6, -8, 4.3, 6.5
// The clock of the light (HOURS): shops 18.1 to 18.9, street lamps 18.75 to 19.1, the restaurant's windows 19.3, its sign last, 20.2.
// Everything is a pure function of the shot second.
import { THREE, toon, toonGloss, G, put, group, rng, ctex, skyTex, inkAll, timeHook, lightPool, clamp01, lerp, ease } from '../core.js';
import { register, find, raw } from '../registry.js';
import { preloadMainStreet } from './real-main-street.js';
import { preloadRealRestaurant } from './real-restaurant.js';
import { preloadCars } from '../props/real-cars.js';
import { rb, realInk } from '../props/real-home.js';
import { flat, far, bench, lawnTree, M as Q } from './real-quad.js';
import { asphaltTex } from './real-crosswalk.js';

