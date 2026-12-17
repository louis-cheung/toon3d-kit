// Realistic bedroom props (2026-11-23), the second room of the real-living flat: same helpers, textures (Poly Haven CC0 + code-made),
// cel material and part-sized ink as engine/props/real-home.js. Real metres, front toward +z, standing on y 0, centred on x.
// Bedding is built as soft shapes: a puffed, draped duvet with folds, squircle pillows, a folded throw that drapes over the edges.
import { THREE, toon, toonGloss, G, put, group, rng } from '../core.js';
import { register } from '../registry.js';
import { part, rb, rmat, boxUV, realInk, leg, shaker, barHandle, knob, BRASS, GRAD, REAL } from './real-home.js';

const PI = Math.PI;
/** The bedroom palette: cream walls (the set), oat and white bedding, deep teal accent, warm grey upholstery, plus walnut and oak. */
export const BED = { teal: 0x3f6f7a, tealLight: 0x6f9aa0, oat: 0xe2d8c6, white: 0xf3f0ea, grey: 0x9a948c, walnut: 0x6e4a32, oak: 0xc49a6a, paint: 0xe9e4da };

/** A soft box: subdivided, then each vertex pushed so the shape bulges like a stuffed cushion (puff: how much the middle swells). */
function softBox(w, h, d, puff = .35, seg = [16, 6, 12]) {
  const g = new THREE.BoxGeometry(w, h, d, ...seg), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i) / (w / 2), y = P.getY(i) / (h / 2), z = P.getZ(i) / (d / 2);
    const k = (1 - x * x * x * x) * (1 - z * z * z * z);                    // 1 in the middle, 0 at the edges
    P.setY(i, P.getY(i) * (1 + puff * k * Math.sign(y) * Math.abs(y)));
    const e = 1 - .12 * Math.pow(Math.abs(y), 3);                            // edges pinched toward the seam
    P.setX(i, P.getX(i) * e); P.setZ(i, P.getZ(i) * e);
  }
  g.computeVertexNormals(); return g;
}

