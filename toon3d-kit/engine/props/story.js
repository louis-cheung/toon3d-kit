// Rich System Ep 2 (2026-11-14): paper and small story props (the loan paper with its stamp, the free dealership coffee),
// plus the Instagram-style story screen that phone-chat draws for screen: 'story' (drawStory / storyKey, imported by home.js).
// Everything that changes over a shot is a pure function of time: update(sec), so frames render in any order.
import { THREE, toon, glow, G, put, group, ctex, rng } from '../core.js';
import { register, find, raw } from '../registry.js';
import { paintBeachAlone } from './extras.js';
import { paintYachtStory } from './dreams.js';   // Rich System Ep 3 v2: the 'ethan-yacht' photo
const g0 = () => new THREE.Group();
const c01 = (t) => Math.max(0, Math.min(1, t));
const backOut = (t) => { const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const INK = '#241726', SKIN = '#fbf8f2', F = 'Helvetica, Arial';

// =====================================================================================================================
// 1. The story screen (phone-chat screen: 'story'). Logical screen 600 x 1200 like the other phone screens.
//    The photo (0..PH) is drawn once per preset into its own canvas and cached; the UI is redrawn on top every frame.
// =====================================================================================================================
const SW = 600, SH = 1200, PH = 1080;
function rr(x, X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }
function inked(x, fill, lw = 6) { if (fill) { x.fillStyle = fill; x.fill(); } if (lw) { x.lineWidth = lw; x.strokeStyle = INK; x.stroke(); } }
function ell(x, cx, cy, rx, ry, fill, lw = 6, rot = 0) { x.beginPath(); x.ellipse(cx, cy, Math.max(.1, rx), Math.max(.1, ry), rot, 0, Math.PI * 2); inked(x, fill, lw); }
function poly(x, pts, fill, lw = 6) { x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); inked(x, fill, lw); }
/** A closed, smooth blob through pts (quadratic curves through the midpoints). */
function blob(x, pts, fill, lw = 6) {
  const n = pts.length, mid = (i) => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2];
  x.beginPath(); const m0 = mid(n - 1); x.moveTo(m0[0], m0[1]); for (let i = 0; i < n; i++) { const m = mid(i); x.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]); } x.closePath(); inked(x, fill, lw);
}
/** A stick limb with an ink edge: pts [[x, y], ...]. */
function limb(x, pts, w, col = INK) { x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.lineWidth = w; x.strokeStyle = col; x.stroke(); }

// ---------- drawn emoji (used when emoji: 'drawn'; the native font renders them in the headless Chromium too) ----------
function teardrop(x, cx, cy, s, rot, col = '#4fb3ff') { x.save(); x.translate(cx, cy); x.rotate(rot); x.beginPath(); x.moveTo(0, -s); x.bezierCurveTo(s * .62, -s * .2, s * .62, s * .6, 0, s * .6); x.bezierCurveTo(-s * .62, s * .6, -s * .62, -s * .2, 0, -s); inked(x, col, Math.max(2, s * .14)); x.restore(); }
function laughEmoji(x, cx, cy, s) {   // s = height in px: yellow face, squeezed eyes, open grin, blue tears squirting out
  const r = s * .46, lw = Math.max(2, s * .05); x.save(); x.translate(cx, cy);
  teardrop(x, -r * .98, -r * .02, r * .36, Math.PI / 2 + .35); teardrop(x, r * .98, -r * .02, r * .36, -Math.PI / 2 - .35);
  ell(x, 0, 0, r, r, '#ffc93a', lw);
  x.lineWidth = s * .07; x.strokeStyle = INK; x.beginPath(); x.moveTo(-r * .62, -r * .42); x.lineTo(-r * .26, -r * .24); x.lineTo(-r * .62, -r * .06); x.moveTo(r * .62, -r * .42); x.lineTo(r * .26, -r * .24); x.lineTo(r * .62, -r * .06); x.stroke();
  x.beginPath(); x.moveTo(-r * .64, r * .06); x.lineTo(r * .64, r * .06); x.bezierCurveTo(r * .62, r * .86, -r * .62, r * .86, -r * .64, r * .06); x.closePath(); x.fillStyle = '#6a2238'; x.fill();
  x.save(); x.clip(); x.fillStyle = '#ffffff'; x.fillRect(-r, r * .02, 2 * r, r * .2); ell(x, 0, r * .74, r * .34, r * .2, '#ef5a6e', 0); x.restore();
  x.lineWidth = lw; x.strokeStyle = INK; x.stroke(); x.restore();
}
function skullEmoji(x, cx, cy, s) {   // a white cartoon skull with dark sockets
  const r = s * .42, lw = Math.max(2, s * .05); x.save(); x.translate(cx, cy);
  rr(x, -r * .56, r * .3, r * 1.12, r * .62, r * .2); inked(x, '#f4f0e8', lw);
  ell(x, 0, -r * .1, r * .98, r * .86, '#f4f0e8', lw); x.fillStyle = '#f4f0e8'; x.fillRect(-r * .5, r * .45, r, r * .3);
  ell(x, -r * .38, r * .0, r * .27, r * .3, '#2a1e30', 0); ell(x, r * .38, r * .0, r * .27, r * .3, '#2a1e30', 0);
  poly(x, [[0, r * .3], [-r * .12, r * .5], [r * .12, r * .5]], '#2a1e30', 0);
  x.lineWidth = lw * .8; x.strokeStyle = INK; x.beginPath(); for (const k of [-.3, 0, .3]) { x.moveTo(r * k, r * .66); x.lineTo(r * k, r * .9); } x.stroke();
  x.restore();
}
const DRAWN = { '😂': laughEmoji, '💀': skullEmoji };
const EMO = /(\p{Extended_Pictographic}️?)/u;
const emoKey = (t) => t.replace(/️/g, '');
const pieces = (text) => String(text).split(EMO).filter(Boolean).map((t) => ({ t, emo: EMO.test(t) }));
/** Width of a line with emoji (x.font must be set; px = font size). */
function richW(x, text, px, mode) { let w = 0; for (const p of pieces(text)) w += p.emo && mode === 'drawn' && DRAWN[emoKey(p.t)] ? px * 1.12 : x.measureText(p.t).width; return w; }
function richDraw(x, text, X, cy, px, mode, color) {
  x.textAlign = 'left'; x.textBaseline = 'middle'; let cx = X;
  for (const p of pieces(text)) { const f = p.emo && mode === 'drawn' && DRAWN[emoKey(p.t)];
    if (f) { f(x, cx + px * .56, cy, px * 1.02); cx += px * 1.12; } else { x.fillStyle = color; x.fillText(p.t, cx, cy + px * .04); cx += x.measureText(p.t).width; } }
}
function wrapRich(x, text, maxW, px, mode) { const out = []; let cur = ''; for (const w of String(text).split(' ')) { const t = cur ? cur + ' ' + w : w; if (richW(x, t, px, mode) > maxW && cur) { out.push(cur); cur = w; } else cur = t; } if (cur) out.push(cur); return out; }

// ---------- the flat cast drawn in 2D (same people as the 3D beans: egg head, plum ink, stick limbs) ----------
const CAST2D = {
  ethan: { hair: 'shag', hairColor: '#5a3c28', body: '#7b808c', hood: '#ef7d2a', face: 'tired' },
  tyler: { hair: 'quiff', hairColor: '#c9a25e', body: '#e0352d', inner: '#fbf6ee', face: 'smug' },
  madison: { hair: 'bob', hairColor: '#1e1a30', body: '#2b2440', face: 'smug' },
};
const whoOf = (name) => { const n = String(name || '').toLowerCase(); for (const k in CAST2D) if (n.includes(k)) return k; return null; };
/** Egg head with hair and a face. r = head half-height (the head is .9 r wide). face: tired | panic | smug | calm. */
function beanHead(x, cx, cy, r, o) {
  const lw = Math.max(2, r * .085), hc = o.hairColor, P = (a, b) => [cx + a * r, cy + b * r];
  if (o.hair === 'bob') { rr(x, cx - r * 1.02, cy - r * 1.08, r * 2.04, r * 1.68, [r * .95, r * .95, r * .16, r * .16]); inked(x, hc, lw); }   // the bob behind the head
  ell(x, cx, cy, r * .9, r, SKIN, lw);
