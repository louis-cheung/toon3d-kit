// shake-shop-lot (The Shake Machine, 2026-12-02 overnight): EXT. THE SHAKE SHOP - NIGHT. The outside of the shake-shop: its own
// storefront (glass door, big shop windows, a SHAKES & CONES fascia sign) on the right, the service side on the left (painted block
// wall, a flood light over the dumpster spot, an outdoor outlet by the door, milk crates and a grease drum), a concrete apron, and the
// parking lot in front (asphalt, white stripes, a tall lot light, trees and low buildings beyond). Built in code in the look of the
// shop interior (same cream, wood and red); Louis's reference for the back lot is still pending (STYLE 12), so this is a rough-reel set.
// Not imported by engine/index.js yet (another session may be editing it): a boards or episode file imports this file.
//
// Layout (x right, z toward the lot; facade at z 0 facing +z): the door x 0 .. 1 (spots door/doorK), shop windows x 1.2 .. 6.2,
// the service wall x -7 .. -.2 with the dumpster spot at x -3, z .9 under the flood light, the outlet at x -.3. The apron z 0 .. 1.4,
// the lot beyond, parking rows z 7 .. 11.5, the lot light at x 8.5, z 8.5.
//
// setOpts: store: 'lit' (default: windows, sign and flood on) | 'dark' (after the breaker: all three off); pole: true (the lot
// light, default on; it is the town's, not the store's).
import { THREE, toon, toonGloss, glow, G, put, group, ctex, lightPool } from '../core.js';
import { register } from '../registry.js';
import { part, rb, realInk } from '../props/real-home.js';
import '../props/shake-shop.js';

const PI = Math.PI, FH = 4.0;

