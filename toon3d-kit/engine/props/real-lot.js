// real-lot (2026-12-09, Saving It for My Sister): the dressing of a mall parking lot on a snowy Christmas Eve, in the realistic
// Downtown City look (textured cel, size-following ink). All built in code; no download, no logo, no brand.
//   real-lot-lamp      a tall lot light: square steel pole on a concrete base, a sodium-orange head on an arm, its own shadow-casting
//                      spot light pointing down (light: 'shadow' | 'plain' | false); wreath, the PEDESTRIANS sign, a HAPPY HOLIDAYS banner
//   real-cart-corral   a steel cart return with a few carts nosed in (carts: n)
//   real-shopping-cart one cart
//   real-snowbank      a ploughed snow bank (len, h, depth), dirty at the foot
//   real-xmas-tree     a big lit tree with bulbs and a star (h)
//   real-string-lights a sagging string of warm bulbs from `from` to `to` (world-free: local points)
//   real-wreath        a wreath with a red bow (r)
//   real-sleet         falling sleet streaks in a box (box, n, amount, wind), cheap and lamp-catching; a pure function of time
//   real-snow-blanket  a lumpy sheet of snow over whatever lies under it (w, d, amount, amountAt [t0, t1])
import { THREE, toon, toonGloss, glow, G, put, group, ctex, rng, timeHook, clamp01, ease, lightPool } from '../core.js';
import { register } from '../registry.js';
import { part, rb, rmat, realInk } from './real-home.js';

const PI = Math.PI;
const STEEL = () => toonGloss(0x8d949b, { cut: .93, gloss: .5 }), DARK = () => toon(0x2c3036);
// fix round 1: snow carries a cool self-light so it reads white under the sodium lamps (it read tan)
let _snow = null; const SNOW = () => (_snow ??= Object.assign(toon(0xeef2f7).clone(), { emissive: new THREE.Color(0x5a6576) })), SLUSHY = () => toon(0xb9bec6);
const sm = (t) => ease.smooth(clamp01(t));

