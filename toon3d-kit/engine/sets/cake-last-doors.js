// Free Birthday Cake v5 (2026-12-27), set cake-last-doors. Asset builder D owns this file. Brief: episodes/free-birthday-cake/ASSET-BRIEF-v5.md part D.
// The cinema end of the street: two yellow family places side by side, a menu stand by each door, and three running steps to the right the cinema's
// open-air ticket counter. One continuous sidewalk, so one camera follows him from the last door to the counter.
//
// Layout (metres; the lens side is +z; SIDEWALK TOP y 0, the road starts at z 3.6 and lies .15 lower):
//   HAPPY PLATE    x -6.6..-2.2, its door at x -4.05, its menu stand at x -2.88
//   THE LAST BITE  x -2.2..2.2, its door at x .35, its menu stand at x 1.52      (the last door on the street)
//   the cinema     x 2.2..15.4: a gold and velvet counter that runs OUT from the wall (x 4.4, z .35 to 2.2, top 1.0). Customers on its left (-x), the usher on its right (+x),
//                  so somebody running right arrives facing it and both faces read from the street. Our DOOMSDAY poster with the big 13 on the wall behind, between them
// The rest of the street is real-main-street at night, turned a quarter and mounted behind the kerb (its rows run along x). Pure function of the shot second.
import { THREE, toon, toonGloss, G, put, group, ctex, rng, lightPool, timeHook } from '../core.js';
import { register, raw, find } from '../registry.js';
import { addPoses } from '../character.js';
import { preloadMainStreet } from './real-main-street.js';
import { preloadRealLiving, seg } from './real-living.js';
import { part, rb, realInk, BRASS, CHROME } from '../props/real-home.js';
import { trackAt } from '../props/plank-bits.js';
import { doomsdayPoster, fitText } from '../props/cake-tickets-13.js';

