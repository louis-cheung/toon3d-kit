// gift-box (2026-12-09, Fine, You Brake build): a wrapped Christmas present. Gold paper with a soft diamond emboss and a few shiny
// glints, a red satin ribbon crossed over every face, a big red bow on top (two loops, two forked tails, a knot). Code-built, nothing
// downloaded. Origin at the bottom centre; w x h x d metres (default .34 x .2 x .26). Imported by engine/sets/real-highway-night.js.
import { THREE, toon, toonGloss, put, group, ctex } from '../core.js';
import { register } from '../registry.js';
import { realInk } from './real-home.js';

const PI = Math.PI;
function paperTex(col) {
  return ctex(512, 512, (x, w, h) => {
    x.fillStyle = col; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(140,96,20,.28)'; x.lineWidth = 3;   // the diamond emboss
    for (let i = -8; i < 16; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64 + h, h); x.stroke(); x.beginPath(); x.moveTo(i * 64, h); x.lineTo(i * 64 + h, 0); x.stroke(); }
    x.fillStyle = 'rgba(255,248,214,.75)';   // little stars in the diamonds
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const cx = i * 64 + 32, cy = j * 64 + (i % 2 ? 0 : 32); x.beginPath(); for (let k = 0; k < 8; k++) { const r = k % 2 ? 4 : 11, a = k * PI / 4; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.closePath(); x.fill(); }
  }, { key: 'gift-paper-' + col, repeat: [1, 1] });
}

