// Realistic office props (2026-11-23) for engine/sets/real-office.js: same helpers, textures and part-sized ink as
// engine/props/real-home.js. Real metres, front toward +z, standing on y 0, centred on x. Accent: navy.
import { THREE, toon, toonGloss, G, put, group, rng, ctex } from '../core.js';
import { register } from '../registry.js';
import { part, rb, rmat, realInk, leg, shaker, barHandle, knob, BRASS, GRAD, REAL } from './real-home.js';

const PI = Math.PI;
/** The office palette: cream walls, warm grey carpet, oak, white powder-coated metal, black, navy accent. */
export const OFC = { navy: 0x2f4a78, navyLight: 0x5a76a6, oak: 0xc49a6a, walnut: 0x6e4a32, white: 0xeeeae2, metal: 0xd8d6d0, black: 0x26262a, grey: 0x9a968e };
const lathe = (pts, n = 24) => new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), n);
const AL = () => toonGloss(0xc8ccd0, { cut: .92, gloss: .6 });
let SCREENS = null;
/** Monitor screen pictures (calm UI shapes, no words, no logos). */
function screenTex(k) {
  SCREENS ??= [0, 1, 2, 3].map((i) => ctex(480, 270, (x, w, h) => { const R = rng(i + 3);
    x.fillStyle = ['#eef1f4', '#f4f1ea', '#e9eef3', '#f2f2f2'][i]; x.fillRect(0, 0, w, h); x.fillStyle = '#2f4a78'; x.fillRect(0, 0, w, 20);
    if (i % 2) { x.fillStyle = '#d6dde6'; x.fillRect(0, 20, 90, h); for (let j = 0; j < 8; j++) { x.fillStyle = '#9aa6b4'; x.fillRect(110, 40 + j * 26, 140 + R() * 200, 9); } }
    else { for (let j = 0; j < 5; j++) { x.fillStyle = ['#5a76a6', '#c8a052', '#8fae8a', '#b86a5a', '#9aa6b4'][j]; const bh = 40 + R() * 160; x.fillRect(40 + j * 80, h - 20 - bh, 50, bh); } }
  }, { key: 'office-screen' + i }));
  return SCREENS[k % 4];
}

