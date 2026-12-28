// Free Birthday Cake (2026-12-27). Owner: set builder D, see episodes/free-birthday-cake/ASSET-BRIEF.md. Pure function of the shot second.
// cake-diner and cake-italian: the two rooms of the first 15 seconds. Both are re-dressed current-style pieces (the diner booth, counter, stools,
// jukebox and globes of real-diner; the wine booth, swing door and coat stand of real-restaurant; the shell parts and kit street of real-living).
//
// One plan for both, metres, x right, z toward the lens, so cameras and acting carry over:
//   hero table centre 0, 0, 0 (top .78, 1.1 x .8) · the booth bench along its far side (seat edge z -.42, back z -.97, 1.1 high)
//   YOU x -.42, KEVIN x .42, both on the far side, turned .6 rad toward each other from the lens
//   behind the booth a step .24 m high, hidden by the backrest: waiters on it (waiterB1, waiterB2) show whole heads above YOU's · back wall z -2.1 · open side +z, floor to z 6
import { THREE, toon, G, put, group, ctex, timeHook, lightPool } from '../core.js';
import { register, raw, list } from '../registry.js';
import { preloadRealLiving, seg, outside } from './real-living.js';
import { part, rb, rmat, realInk, BRASS } from '../props/real-home.js';
import { DIN, CHROME } from '../props/real-diner.js';
import { RST } from '../props/real-restaurant.js';
import { candleLive } from '../props/human-table.js';

const PI = Math.PI, BZ = -2.1, LX = -4.4, RX = 4.4, FZ = 6, CH = 3.5, WT = .12;
const RED = 0xa81a28, REDDARK = 0x74101a, GREEN = 0x1f5c41, GREENDARK = 0x133c2c, WINE = 0x761c30;
const GRAD = () => toon(0xffffff).gradientMap, N0 = { noInk: true, shadow: false };

