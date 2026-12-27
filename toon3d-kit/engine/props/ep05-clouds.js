// Rich System Ep 5 "Mom's Setup" (2026-11-15): two thought-cloud pictures, drawn flat in 2D like dreams.js (egg heads, plum ink, stick limbs).
//   twoyachts  (row 5, "I have two."): two white yachts moored side by side at a marina at sunset, I and II in gold on the hulls, Ethan on the
//              dock between them in sunglasses, pointing at both
//   toast      (row 10, "Best champagne, huh."): Mom and Ethan at her kitchen table under the pendant lamp, clinking two mismatched mugs,
//              the gold ROYAL RESERVE bottle open between them, sparkles; Mom laughing in her reading glasses
// Registered with addCloudPicture (engine/props/cloud.js); thought-cloud { picture: 'twoyachts' | 'toast' }. The drawing helpers are copied from
// dreams.js (not exported there) so this file changes nothing else. Pure functions of t, no real logos.
import { addCloudPicture } from './cloud.js';
const INK = '#241726', SKIN = '#fbfbfd';
const ETHAN = { hair: 'shag', hairColor: '#5a3c28', body: '#7b808c', hood: '#ef7d2a', strings: '#f6f2e8' };
function prng(seed) { let s = seed % 2147483647 || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function inked(x, fill, lw = 6) { if (fill) { x.fillStyle = fill; x.fill(); } if (lw) { x.lineWidth = lw; x.strokeStyle = INK; x.stroke(); } }
function ell(x, cx, cy, rx, ry, fill, lw = 6, rot = 0) { x.beginPath(); x.ellipse(cx, cy, Math.max(.1, rx), Math.max(.1, ry), rot, 0, Math.PI * 2); inked(x, fill, lw); }
function poly(x, pts, fill, lw = 6) { x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); inked(x, fill, lw); }
function rr(x, X, Y, w, h, r, fill, lw = 6) { x.beginPath(); x.roundRect(X, Y, w, h, r); inked(x, fill, lw); }
function limb(x, pts, w, col = INK) { x.lineCap = x.lineJoin = 'round'; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.lineWidth = w; x.strokeStyle = col; x.stroke(); }
function grad(x, y0, y1, stops) { const g = x.createLinearGradient(0, y0, 0, y1); stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c)); return g; }
function star4(x, cx, cy, s, col = '#ffffff') { x.fillStyle = col; x.beginPath(); x.moveTo(cx, cy - s); x.lineTo(cx + s * .28, cy - s * .28); x.lineTo(cx + s, cy); x.lineTo(cx + s * .28, cy + s * .28); x.lineTo(cx, cy + s); x.lineTo(cx - s * .28, cy + s * .28); x.lineTo(cx - s, cy); x.lineTo(cx - s * .28, cy - s * .28); x.closePath(); x.fill(); }

// ---------- a flat person ----------
/** Egg head with hair and a face. r = head half-height. o: hair shag | quiff | long | bun | bob | curly | short, hairColor, face grin | whoop | smile | open | kiss,
 *  shades (black sunglasses with a white glint), look (-1..1 eyes sideways), blow (0..1 hair streaming to the left), lashes. */
function head(x, cx, cy, r, o = {}) {
  const lw = Math.max(2, r * .085), hc = o.hairColor || '#4a2a1a', P = (a, b) => [cx + a * r, cy + b * r], look = (o.look || 0) * r * .1;
  if (o.hair === 'long') { x.beginPath(); x.moveTo(...P(-.95, -.3)); x.quadraticCurveTo(...P(-1.15, .8), ...P(-.9, 1.5)); x.lineTo(...P(.9, 1.5)); x.quadraticCurveTo(...P(1.15, .8), ...P(.95, -.3)); x.closePath(); inked(x, hc, lw); }
  if (o.hair === 'bob') { x.beginPath(); x.roundRect(cx - r * 1.04, cy - r * 1.06, r * 2.08, r * 1.72, [r * .95, r * .95, r * .2, r * .2]); inked(x, hc, lw); }
  if (o.hair === 'bun') ell(x, cx + r * .2, cy - r * 1.1, r * .38, r * .34, hc, lw);
  ell(x, cx, cy, r * .9, r, SKIN, lw);
  // face
  x.lineCap = 'round'; const ey = cy + r * .02;
  if (o.shades) {
    for (const s of [-1, 1]) { x.beginPath(); x.roundRect(cx + s * r * .36 - r * .3 + look, ey - r * .2, r * .6, r * .38, [r * .08, r * .08, r * .2, r * .2]); inked(x, '#17121f', lw * .7); }
    limb(x, [[cx - r * .08 + look, ey - r * .1], [cx + r * .08 + look, ey - r * .1]], lw * .8);
    x.fillStyle = '#ffffff'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(cx + s * r * .36 - r * .1 + look, ey - r * .08, r * .1, r * .045, -.5, 0, 7); x.fill(); }
    x.fillStyle = 'rgba(255,140,200,.55)'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(cx + s * r * .36 + r * .1 + look, ey + r * .08, r * .07, r * .03, -.5, 0, 7); x.fill(); }
  } else if (o.face === 'whoop' || o.face === 'grin' && o.happyEyes) {
    x.lineWidth = r * .08; x.strokeStyle = INK; for (const s of [-1, 1]) { x.beginPath(); x.arc(cx + s * r * .32 + look, ey + r * .06, r * .12, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); }
  } else {
    for (const s of [-1, 1]) ell(x, cx + s * r * .3 + look, ey, r * .085, r * .115, INK, 0);
    if (o.lashes) { x.lineWidth = r * .05; x.strokeStyle = INK; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(cx + s * r * .38 + look, ey - r * .08); x.lineTo(cx + s * r * .5 + look, ey - r * .16); x.stroke(); } }
  }
  if (!o.shades) { x.lineWidth = r * .07; x.strokeStyle = INK; x.beginPath(); x.moveTo(cx - r * .48 + look, ey - r * .3); x.lineTo(cx - r * .16 + look, ey - r * .34); x.moveTo(cx + r * .48 + look, ey - r * .3); x.lineTo(cx + r * .16 + look, ey - r * .34); x.stroke(); }
  const my = cy + r * .48; x.lineWidth = r * .065; x.strokeStyle = INK;
  if (o.face === 'whoop' || o.face === 'open') { ell(x, cx + look, my, r * .2, r * (o.face === 'whoop' ? .22 : .16), '#6a2238', lw * .8); x.save(); x.beginPath(); x.ellipse(cx + look, my, r * .2, r * .22, 0, 0, 7); x.clip(); ell(x, cx + look, my + r * .16, r * .14, r * .08, '#ef5a6e', 0); x.restore(); }
