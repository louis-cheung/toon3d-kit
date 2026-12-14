// Seven Inches (2026-11-23, asset builder): the places, as Louis approved them. New sets are built on the existing realistic sets
// (never edited): each wrapper builds the approved set, then adds what this story needs. All of them preload preloadSeven() too, so
// the moon, sun, sand and the three models are ready on the first frame.
//
//   real-bedroom-house     real-bedroom with the house next door filling the window (neighbour-house, houseSlideAt), the over-the-shoulder
//                          window camera, and spots for the hero, the tally board, the tape and the tripod
//   neighbour-kitchen      his small kitchen (new room, the flat's style): butter walls, a beige kitchen run, a table with the mug-smash mug,
//                          a pendant that swings and a picture that goes crooked on the lurch (lurchAt)
//   real-restaurant-morning the same restaurant next morning as the diner: the window two-top swapped for a booth by the window (sit side by
//                          side, facing the back wall), the news-tv on the brick, brown water seeping under the front door (seepAt)
//   real-street-day        the street outside it by day (real-restaurant-front relit for morning), optional knee-deep floodwater (flood) that
//                          drains (drainAt), the pale morning moon
//   beach-hot              beach-resort re-dressed: real sand (Poly Haven), crowded with towels and umbrellas, the sun where the light comes from
import { THREE, toon, G, put, group, ease } from '../core.js';
import { register, raw, find } from '../registry.js';
import { preloadRealLiving, kit, seg, creamMat, wall, skirting, cove, windowUnit, outside, ROOM, SCALE } from './real-living.js';
import { preloadRealRestaurant } from './real-restaurant.js';
import { part, rb, rmat, boxUV, realInk, kitchenRun, wallCabinets, worktopThings } from '../props/real-home.js';
import { preloadSeven, SEVEN_FILES } from '../props/seven.js';
import '../props/seven.js';
import '../cast-seven.js';

