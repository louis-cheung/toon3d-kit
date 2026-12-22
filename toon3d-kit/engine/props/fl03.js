// Red Flag Tea FL-03 "When he has a girl best friend vs when she has a guy best friend" (2026-11-15). New props only:
//   suspect-board: Mia's full detective board about Jessica over one lunch text (cork, red string, pinned photos, a printed profile,
//                  sticky notes), free-standing on an easel or flat on a wall. Items pop in and the string draws on, both animatable.
//   house-key:     a brass house key on a ring with a pink heart keychain, sized for the flat cast's ball hand (attach to 'holdR' / 'holdL').
// Nothing here changes an older asset. All on-screen text is our own (no logos, no brand UI, no em dashes).
import { THREE, toon, toonGloss, glow, G, put, group, ctex, inkAll } from '../core.js';
import { register } from '../registry.js';

const INK = '#1d1324', PLUM = 0x241726;
const c01 = (t) => Math.max(0, Math.min(1, t));
const back = (t) => { const c = 1.70158, u = c01(t) - 1; return 1 + (c + 1) * u * u * u + c * u * u; };
const MARKER = '"Marker Felt", "Comic Sans MS", "Arial Black", Helvetica';
const PRINT = 'Helvetica, Arial';
function rr(x, X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }
/** a value that is either a number (static) or a [t0, t1] span (0 -> 1 over the span) */
const span = (v, sec) => (Array.isArray(v) ? c01((sec - v[0]) / Math.max(.01, v[1] - v[0])) : c01(v ?? 1));
/** write `text` centred at (cx, cy), shrinking the font so it fits maxW */
function fit(x, text, cx, cy, maxW, px, font = MARKER, weight = '900') {
  x.font = `${weight} ${px}px ${font}`; const w = x.measureText(text).width; if (w > maxW) { px = Math.floor(px * maxW / w); x.font = `${weight} ${px}px ${font}`; }
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, cx, cy); return px;
}
function star4(x, cx, cy, r, col = '#ffffff') { x.save(); x.fillStyle = col; x.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, q = i % 2 ? r * .28 : r; x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } x.closePath(); x.fill(); x.lineWidth = r * .14; x.strokeStyle = INK; x.stroke(); x.restore(); }

// =====================================================================================================================
// Little drawings used on the board (canvas, flat colour + plum-black ink, like the fast-lane icons)
// =====================================================================================================================
/** Jessica: a flat white cartoon head with a high chestnut ponytail, lashes, a smile and blush. Centred on (cx, cy), head radius r. */
function girlHead(x, cx, cy, r, o = {}) {
  const hair = o.hair || '#6b3424', hairHi = o.hairHi || '#a8603a', lw = Math.max(3, r * .09);
  x.save(); x.translate(cx, cy); x.lineJoin = x.lineCap = 'round'; x.strokeStyle = INK; x.lineWidth = lw;
  // the ponytail swinging out to the right behind the head, with a pink scrunchie
  x.fillStyle = hair; x.beginPath(); x.moveTo(r * .55, -r * .78); x.quadraticCurveTo(r * 1.75, -r * .9, r * 1.55, r * .15); x.quadraticCurveTo(r * 1.45, r * .75, r * 1.05, r * 1.05);
  x.quadraticCurveTo(r * 1.15, r * .45, r * .95, r * .05); x.quadraticCurveTo(r * .85, -r * .3, r * .5, -r * .38); x.closePath(); x.fill(); x.stroke();
  x.strokeStyle = hairHi; x.lineWidth = lw * .7; x.beginPath(); x.moveTo(r * 1.05, -r * .62); x.quadraticCurveTo(r * 1.45, -r * .45, r * 1.3, r * .2); x.stroke(); x.strokeStyle = INK; x.lineWidth = lw;
  x.fillStyle = '#ff5fa2'; x.beginPath(); x.ellipse(r * .78, -r * .66, r * .17, r * .12, .5, 0, 7); x.fill(); x.stroke();
  // the head
  x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(0, 0, r, r * .96, 0, 0, 7); x.fill(); x.stroke();
  // the hair cap: a clean side part swept back to the tie
  x.fillStyle = hair; x.beginPath(); x.moveTo(-r * .98, r * .1); x.quadraticCurveTo(-r * 1.05, -r * .95, r * .1, -r * .98); x.quadraticCurveTo(r * .9, -r * .95, r * .98, -r * .05);
  x.quadraticCurveTo(r * .7, -r * .55, r * .05, -r * .5); x.quadraticCurveTo(-r * .55, -r * .45, -r * .98, r * .1); x.closePath(); x.fill(); x.stroke();
  x.strokeStyle = hairHi; x.lineWidth = lw * .8; x.beginPath(); x.moveTo(-r * .55, -r * .68); x.quadraticCurveTo(-r * .1, -r * .86, r * .35, -r * .8); x.stroke(); x.strokeStyle = INK; x.lineWidth = lw;
  // face: lashes, eyes, smile, blush
  x.fillStyle = INK; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(s * r * .34, r * .04, r * .1, r * .14, 0, 0, 7); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(s * r * .34 + r * .03, -r * .03, r * .035, 0, 7); x.fill(); x.fillStyle = INK;
    x.lineWidth = lw * .6; x.beginPath(); x.moveTo(s * r * .42, -r * .08); x.lineTo(s * r * .52, -r * .16); x.stroke(); x.lineWidth = lw; }
  x.fillStyle = 'rgba(255,110,140,.55)'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(s * r * .55, r * .3, r * .15, r * .09, 0, 0, 7); x.fill(); }
  x.fillStyle = '#d5322c'; x.beginPath(); x.moveTo(-r * .22, r * .36); x.quadraticCurveTo(0, r * .62, r * .22, r * .36); x.closePath(); x.fill(); x.lineWidth = lw * .8; x.stroke();
  x.restore();
}
/** a polaroid-style photo: white border, the picture drawn by fn(x, w, h) inside, a glossy white glare streak. w, h in px. */
function photo(x, w, h, fn) {
  const b = w * .07, ph = h - b * 3.2;
  x.fillStyle = '#fbfaf6'; x.fillRect(0, 0, w, h);
  x.save(); x.beginPath(); x.rect(b, b, w - 2 * b, ph); x.clip(); x.translate(b, b); fn(x, w - 2 * b, ph);
  // glare: a hard white diagonal streak across the top left (glossy print)
  x.globalAlpha = .38; x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(-10, ph * .32); x.lineTo(w * .32, -10); x.lineTo(w * .44, -10); x.lineTo(-10, ph * .46); x.closePath(); x.fill();
  x.globalAlpha = .25; x.beginPath(); x.moveTo(-10, ph * .55); x.lineTo(w * .5, -10); x.lineTo(w * .54, -10); x.lineTo(-10, ph * .6); x.closePath(); x.fill(); x.restore();
  x.lineWidth = 3; x.strokeStyle = 'rgba(29,19,36,.55)'; x.strokeRect(b, b, w - 2 * b, ph);
  x.lineWidth = 6; x.strokeStyle = INK; x.strokeRect(0, 0, w, h);
  // the drawn shadow side of the paper: a darker band along the bottom and right edge (the key light is upper left)
  x.fillStyle = 'rgba(80,60,90,.16)'; x.fillRect(w - b * .55, 4, b * .55 - 3, h - 8); x.fillRect(4, h - b * .55, w - 8, b * .55 - 3);
}
const PHOTOS = {
  // Jessica's face: a selfie on a pink backdrop with confetti dots
  face: (x, w, h) => { x.fillStyle = '#ff9ec7'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd1e4'; for (let i = 0; i < 14; i++) { x.beginPath(); x.arc((i * 61) % w, (i * 97) % h, 6 + (i % 3) * 3, 0, 7); x.fill(); }
    x.fillStyle = '#ffffff'; x.strokeStyle = INK; x.lineWidth = 7; x.beginPath(); x.moveTo(w * .12, h * 1.02); x.quadraticCurveTo(w * .5, h * .7, w * .88, h * 1.02); x.fill(); x.stroke();   // shoulders
    x.fillStyle = '#3a6ee0'; x.beginPath(); x.moveTo(w * .14, h * 1.02); x.quadraticCurveTo(w * .5, h * .74, w * .86, h * 1.02); x.closePath(); x.fill(); x.stroke();
    girlHead(x, w * .44, h * .48, w * .3); },
  // the lunch: a top-down plate (pasta, tomatoes, basil) on a red gingham table, a fork
  lunch: (x, w, h) => { x.fillStyle = '#f4ead2'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(213,50,44,.55)'; for (let i = 0; i < w; i += 36) x.fillRect(i, 0, 18, h); for (let j = 0; j < h; j += 36) x.fillRect(0, j, w, 18);
    x.strokeStyle = INK; x.lineWidth = 7; x.fillStyle = '#ffffff'; x.beginPath(); x.arc(w * .46, h * .52, w * .38, 0, 7); x.fill(); x.stroke(); x.lineWidth = 4; x.strokeStyle = '#c9bfe6'; x.beginPath(); x.arc(w * .46, h * .52, w * .29, 0, 7); x.stroke();
    x.lineWidth = 6; x.strokeStyle = INK; x.fillStyle = '#f6c84a'; x.beginPath(); x.arc(w * .46, h * .52, w * .22, 0, 7); x.fill(); x.stroke(); x.strokeStyle = '#c9901e'; x.lineWidth = 4; for (const [a, b, r] of [[-.08, -.04, .07], [.06, -.06, .08], [0, .06, .07], [.1, .05, .05]]) { x.beginPath(); x.arc(w * (.46 + a), h * (.52 + b), w * r, .3, 5.6); x.stroke(); }
    x.strokeStyle = INK; x.lineWidth = 5; x.fillStyle = '#d5322c'; for (const [a, b] of [[-.07, .02], [.08, -.02], [.0, -.09]]) { x.beginPath(); x.arc(w * (.46 + a), h * (.52 + b), w * .045, 0, 7); x.fill(); x.stroke(); }
    x.fillStyle = '#3aa35a'; for (const [a, b, r] of [[.03, .08, .4], [-.1, -.08, -.6]]) { x.save(); x.translate(w * (.46 + a), h * (.52 + b)); x.rotate(r); x.beginPath(); x.ellipse(0, 0, w * .05, w * .025, 0, 0, 7); x.fill(); x.stroke(); x.restore(); }
