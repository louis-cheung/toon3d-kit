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
  // face
  const f = o.face || 'calm';
  x.lineCap = 'round';
  if (f === 'panic') {
    for (const s of [-1, 1]) { ell(x, cx + s * r * .33, cy - r * .02, r * .19, r * .22, '#ffffff', lw * .8); ell(x, cx + s * r * .3, cy + r * .02, r * .07, r * .08, INK, 0); }
    x.lineWidth = r * .09; x.strokeStyle = INK; x.beginPath(); x.moveTo(cx - r * .55, cy - r * .36); x.quadraticCurveTo(cx - r * .35, cy - r * .55, cx - r * .14, cy - r * .42); x.moveTo(cx + r * .55, cy - r * .36); x.quadraticCurveTo(cx + r * .35, cy - r * .55, cx + r * .14, cy - r * .42); x.stroke();
    ell(x, cx, cy + r * .5, r * .2, r * .24, '#5a1f33', lw * .8); x.save(); x.beginPath(); x.ellipse(cx, cy + r * .5, r * .2, r * .24, 0, 0, 7); x.clip(); ell(x, cx, cy + r * .7, r * .15, r * .1, '#ef5a6e', 0); x.restore();
    teardrop(x, cx + r * .78, cy - r * .36, r * .13, 0);   // sweat
  } else if (f === 'tired') {
    for (const s of [-1, 1]) { const ex = cx + s * r * .32, ey = cy + r * .04;
      ell(x, ex, ey, r * .1, r * .13, INK, 0);
      x.fillStyle = SKIN; x.fillRect(ex - r * .14, ey - r * .2, r * .28, r * .17);                                      // heavy lids
      x.lineWidth = r * .055; x.strokeStyle = INK; x.beginPath(); x.moveTo(ex - r * .15, ey - r * .03); x.lineTo(ex + r * .15, ey - r * .03); x.stroke();
      x.lineWidth = r * .035; x.strokeStyle = '#9b8aa8'; x.beginPath(); x.arc(ex, ey + r * .06, r * .13, .35, Math.PI - .35); x.stroke(); }   // bags
    x.lineWidth = r * .08; x.strokeStyle = INK; x.beginPath(); x.moveTo(cx - r * .5, cy - r * .2); x.lineTo(cx - r * .17, cy - r * .25); x.moveTo(cx + r * .5, cy - r * .2); x.lineTo(cx + r * .17, cy - r * .25); x.stroke();
    x.lineWidth = r * .06; x.beginPath(); x.moveTo(cx - r * .12, cy + r * .5); x.quadraticCurveTo(cx, cy + r * .46, cx + r * .12, cy + r * .51); x.stroke();
  } else {
    for (const s of [-1, 1]) ell(x, cx + s * r * .3, cy + r * .04, r * .09, r * .12, INK, 0);
    x.lineWidth = r * .08; x.strokeStyle = INK; x.beginPath(); x.moveTo(cx - r * .48, cy - r * .24); x.lineTo(cx - r * .16, cy - r * .26); x.moveTo(cx + r * .48, cy - r * .3); x.lineTo(cx + r * .16, cy - r * .24); x.stroke();
    x.lineWidth = r * .065; x.beginPath(); if (f === 'smug') { x.moveTo(cx - r * .14, cy + r * .44); x.quadraticCurveTo(cx + r * .06, cy + r * .54, cx + r * .2, cy + r * .38); } else { x.moveTo(cx - r * .12, cy + r * .46); x.lineTo(cx + r * .12, cy + r * .46); } x.stroke();
  }
  // hair in front
  if (o.hair === 'shag') {
    x.beginPath(); x.moveTo(...P(-.95, .12));
    x.bezierCurveTo(...P(-1.22, -.95), ...P(-.5, -1.32), ...P(.08, -1.2)); x.bezierCurveTo(...P(.78, -1.2), ...P(1.24, -.7), ...P(.95, .12));
    const fr = [[.84, -.08], [.74, -.34], [.58, -.2], [.44, -.5], [.24, -.3], [.04, -.56], [-.16, -.33], [-.36, -.52], [-.56, -.27], [-.72, -.44], [-.86, -.1]];
    for (let i = 0; i < fr.length - 1; i += 2) x.quadraticCurveTo(...P(...fr[i]), ...P((fr[i][0] + fr[i + 1][0]) / 2, (fr[i][1] + fr[i + 1][1]) / 2)), x.lineTo(...P(...fr[i + 1]));
    x.closePath(); inked(x, hc, lw);
    for (const [a, b, c, d] of [[-.3, -1.16, -.48, -1.5], [.02, -1.2, .06, -1.56], [.3, -1.16, .5, -1.44]]) { x.beginPath(); x.moveTo(...P(a - .1, b + .04)); x.quadraticCurveTo(...P(c - .06, d + .1), ...P(c, d)); x.quadraticCurveTo(...P(a + .12, b - .12), ...P(a + .14, b + .04)); x.closePath(); inked(x, hc, lw * .8); }
    x.lineWidth = lw * .55; x.strokeStyle = 'rgba(36,23,38,.55)'; x.beginPath(); x.moveTo(...P(-.5, -.9)); x.quadraticCurveTo(...P(-.3, -.7), ...P(-.36, -.5)); x.moveTo(...P(.3, -.95)); x.quadraticCurveTo(...P(.42, -.7), ...P(.42, -.5)); x.stroke();
  } else if (o.hair === 'quiff') {
    x.beginPath(); x.moveTo(...P(-.9, -.1)); x.quadraticCurveTo(...P(-.95, -.55), ...P(-.7, -.7));
    x.quadraticCurveTo(...P(-.85, -1.25), ...P(-.42, -1.42)); x.quadraticCurveTo(...P(-.3, -1.2), ...P(-.18, -1.18));
    x.quadraticCurveTo(...P(-.12, -1.72), ...P(.28, -1.7)); x.quadraticCurveTo(...P(.2, -1.4), ...P(.3, -1.3));
    x.quadraticCurveTo(...P(.62, -1.62), ...P(.92, -1.38)); x.quadraticCurveTo(...P(.8, -1.1), ...P(.78, -.95));
    x.quadraticCurveTo(...P(1.02, -.62), ...P(.88, -.1)); x.quadraticCurveTo(...P(.8, -.45), ...P(.55, -.52));
    x.quadraticCurveTo(...P(0, -.42), ...P(-.5, -.55)); x.quadraticCurveTo(...P(-.78, -.45), ...P(-.9, -.1)); x.closePath(); inked(x, hc, lw);
    x.lineWidth = lw * .6; x.strokeStyle = 'rgba(36,23,38,.6)'; x.beginPath(); x.moveTo(...P(-.3, -.6)); x.quadraticCurveTo(...P(-.35, -1), ...P(-.2, -1.15)); x.moveTo(...P(.25, -.6)); x.quadraticCurveTo(...P(.2, -1), ...P(.32, -1.25)); x.stroke();
  } else if (o.hair === 'bob') {
    x.beginPath(); x.moveTo(...P(-.92, .3)); x.quadraticCurveTo(...P(-1.0, -1.05), ...P(0, -1.06)); x.quadraticCurveTo(...P(1.0, -1.05), ...P(.92, .3)); x.lineTo(...P(.78, .3)); x.lineTo(...P(.78, -.36)); x.lineTo(...P(-.78, -.36)); x.lineTo(...P(-.78, .3)); x.closePath(); inked(x, hc, lw);
    x.lineWidth = lw * .9; x.strokeStyle = '#5b78d8'; x.beginPath(); x.arc(cx - r * .15, cy - r * .4, r * .55, -2.5, -1.7); x.stroke();
  }
}

// ---------- photo: ethan-door (Tyler's snap of Ethan outside the showroom glass) ----------
function smallCar(x, cx, gy, L, o = {}) {   // the red convertible in side view, nose to the left; gy = ground under the wheels, L = length
  const s = L / 300, lw = Math.max(2, 5 * s); x.save(); x.translate(cx, gy); x.scale(s, s);
  // body
  x.beginPath(); x.moveTo(-150, -40); x.quadraticCurveTo(-152, -78, -110, -80); x.lineTo(-40, -84); x.lineTo(70, -88); x.quadraticCurveTo(150, -90, 152, -60); x.quadraticCurveTo(154, -26, 130, -24); x.lineTo(-130, -24); x.quadraticCurveTo(-150, -24, -150, -40); x.closePath(); inked(x, '#e0352d', lw / s);
  x.lineWidth = 4; x.strokeStyle = '#ffffff'; x.beginPath(); x.moveTo(-120, -54); x.lineTo(120, -58); x.stroke();                      // side stripe
  poly(x, [[-30, -84], [-6, -126], [4, -124], [-14, -84]], '#bfe6f2', lw / s);                                                              // windshield
  rr(x, 10, -112, 32, 30, 8); inked(x, '#efe2c4', lw / s); rr(x, 50, -110, 32, 28, 8); inked(x, '#efe2c4', lw / s);                         // seats
  ell(x, -146, -60, 9, 7, '#ffd36a', 3 / s); rr(x, 140, -70, 12, 12, 3); inked(x, '#ff6a5a', 3 / s);
  for (const wx of [-95, 95]) { ell(x, wx, -24, 26, 26, '#2a2233', lw / s); ell(x, wx, -24, 11, 11, '#d9dce6', 3 / s); }
  x.restore();
}
function paintEthanDoor(x) {
  // sky strip and the dealership fascia
  x.fillStyle = '#8fd0ff'; x.fillRect(0, 0, SW, 120); x.fillStyle = '#26337e'; x.fillRect(0, 60, SW, 80); x.fillStyle = '#e6c25a'; x.fillRect(0, 136, SW, 10);
  for (let i = 0; i < 8; i++) { x.fillStyle = ['#e2463b', '#e6c25a', '#3c7be0', '#ffffff'][i % 4]; poly(x, [[i * 80 + 10, 60], [i * 80 + 60, 60], [i * 80 + 35, 96]], x.fillStyle, 3); }   // bunting
  // inside the showroom (seen through the glass): back wall, spotlights, a checker floor, the turntable with the car
  x.fillStyle = '#f3e9d6'; x.fillRect(0, 146, SW, 470); for (let i = 0; i < 6; i++) { x.fillStyle = 'rgba(214,190,150,.45)'; x.fillRect(i * 110 + 20, 146, 40, 470); }
  x.fillStyle = 'rgba(255,240,180,.55)'; for (const sx of [130, 300]) { x.beginPath(); x.moveTo(sx - 18, 146); x.lineTo(sx + 18, 146); x.lineTo(sx + 120, 640); x.lineTo(sx - 120, 640); x.closePath(); x.fill(); }
  for (let r = 0; r < 5; r++) for (let c = 0; c < 9; c++) { x.fillStyle = (r + c) % 2 ? '#d9dde8' : '#ffffff'; x.fillRect(c * 70 - 10, 610 + r * 56, 70, 56); }
  for (const [bx, by, col] of [[520, 260, '#e2463b'], [552, 236, '#e6c25a'], [540, 290, '#e2463b']]) { x.lineWidth = 2; x.strokeStyle = INK; x.beginPath(); x.moveTo(bx, by + 30); x.lineTo(530, 420); x.stroke(); ell(x, bx, by, 26, 32, col, 4); }   // balloons
  ell(x, 215, 690, 240, 52, '#c9c1cf', 6); ell(x, 215, 682, 226, 44, '#efeaf3', 4);   // turntable
  x.lineWidth = 4; x.strokeStyle = '#a59cb0'; x.beginPath(); x.ellipse(215, 682, 160, 30, 0, 0, 7); x.stroke();
  smallCar(x, 215, 680, 330);
  // the glass: tint, reflections, mullions, the door with its handle and an OPEN sign
  x.fillStyle = 'rgba(127,227,255,.2)'; x.fillRect(0, 146, SW, 760);
  x.fillStyle = 'rgba(255,255,255,.4)'; for (const [a, w] of [[-60, 60], [40, 22], [330, 70], [450, 26]]) { x.beginPath(); x.moveTo(a, 900); x.lineTo(a + w, 900); x.lineTo(a + w + 300, 146); x.lineTo(a + 300, 146); x.closePath(); x.fill(); }
  x.fillStyle = '#26337e'; for (const mx of [40, 300]) x.fillRect(mx - 9, 146, 18, 760); x.fillRect(0, 892, SW, 16);
  x.lineWidth = 4; x.strokeStyle = INK; for (const mx of [40, 300]) x.strokeRect(mx - 9, 146, 18, 760);
  rr(x, 262, 470, 14, 230, 7); inked(x, '#d9dce6', 4);   // door handle bar
  // gold vinyl letters on the glass
  x.font = `900 84px ${F}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 12; x.strokeStyle = INK; x.lineJoin = 'round'; x.strokeText('HALE MOTORS', SW / 2, 222, 510); x.fillStyle = '#f2c94c'; x.fillText('HALE MOTORS', SW / 2, 222, 510);
  x.fillStyle = 'rgba(255,255,255,.55)'; x.fillRect(60, 200, 480, 5);
  // the sidewalk outside
  x.fillStyle = '#c9c3d6'; x.fillRect(0, 908, SW, 200); x.strokeStyle = '#a59cb0'; x.lineWidth = 4; for (let i = 0; i < 7; i++) { x.beginPath(); x.moveTo(i * 110 - 40, 908); x.lineTo(i * 130 - 120, PH); x.stroke(); } x.beginPath(); x.moveTo(0, 990); x.lineTo(SW, 990); x.stroke();
  // Ethan, standing by the door: tired, hood up round his neck, the delivery bag on his back
  const cx = 440, cy = 622, r = 96;
  rr(x, cx - r * 1.5, cy + r * .78, r * 1.5, r * 1.4, r * .16); inked(x, '#f0702a', 7);   // the bag, slung on his back, sticking out on the left
  rr(x, cx - r * 1.5, cy + r * .78, r * 1.5, r * .3, [r * .16, r * .16, 0, 0]); inked(x, '#d65a1c', 7);
  rr(x, cx - r * 1.38, cy + r * 1.3, r * .7, r * .34, 8); inked(x, '#ffffff', 4); x.fillStyle = '#f0702a'; x.font = `900 ${Math.round(r * .26)}px ${F}`; x.textAlign = 'center'; x.fillText('EATS', cx - r * 1.03, cy + r * 1.48);
  limb(x, [[cx - r * .45, cy + r * 1.95], [cx - r * .45, cy + r * 2.9]], 14); limb(x, [[cx + r * .2, cy + r * 1.95], [cx + r * .26, cy + r * 2.9]], 14);   // legs
  ell(x, cx - r * .52, cy + r * 2.95, r * .2, r * .1, INK, 0); ell(x, cx + r * .32, cy + r * 2.95, r * .2, r * .1, INK, 0);
  limb(x, [[cx + r * .5, cy + r * 1.15], [cx + r * .72, cy + r * 1.6], [cx + r * .66, cy + r * 2.02]], 11); ell(x, cx + r * .66, cy + r * 2.04, r * .13, r * .13, INK, 0);   // arm hanging
  rr(x, cx - r * .62, cy + r * .78, r * 1.24, r * 1.4, r * .6); inked(x, CAST2D.ethan.body, 7);                                                                       // hoodie
  rr(x, cx - r * .38, cy + r * 1.55, r * .76, r * .36, r * .12); inked(x, '#686d79', 5);                                                                               // pocket
  limb(x, [[cx - r * .55, cy + r * .95], [cx - r * .42, cy + r * 1.95]], r * .15, '#3a2a3a');                                                                           // bag strap
  limb(x, [[cx - r * .5, cy + r * 1.15], [cx - r * .45, cy + r * 1.42]], 11); ell(x, cx - r * .45, cy + r * 1.42, r * .13, r * .13, INK, 0);                              // hand on the strap
  ell(x, cx, cy + r * .9, r * .78, r * .3, '#ef7d2a', 7); ell(x, cx, cy + r * .9, r * .5, r * .17, '#c95d18', 0);                                                       // hood round the neck
  for (const s of [-1, 1]) { limb(x, [[cx + s * r * .16, cy + r * 1.0], [cx + s * r * .18, cy + r * 1.45]], 11); limb(x, [[cx + s * r * .16, cy + r * 1.0], [cx + s * r * .18, cy + r * 1.45]], 6, '#f6f2e8'); }
  beanHead(x, cx, cy, r, CAST2D.ethan);
}

// ---------- photo: tyler-chase (Ethan's snap: the tow truck pulling Tyler's car out of the lot, Tyler running after it) ----------
function towTruck(x, tx, gy, s) {   // side view, driving left; returns the boom tip
  x.save(); x.translate(tx, gy); x.scale(s, s); const lw = 6;
  rr(x, 100, -112, 200, 62, 10); inked(x, '#e8701e', lw);                                                             // bed
  for (let i = 0; i < 6; i++) { x.save(); x.beginPath(); x.rect(104, -108, 192, 54); x.clip(); x.fillStyle = i % 2 ? '#ffffff' : '#241726'; x.beginPath(); x.moveTo(110 + i * 34, -54); x.lineTo(130 + i * 34, -108); x.lineTo(147 + i * 34, -108); x.lineTo(127 + i * 34, -54); x.fill(); x.restore(); }
  rr(x, -40, -110, 80, 66, [18, 6, 6, 18]); inked(x, '#ef7d2a', lw);                                                     // hood
  rr(x, 10, -196, 110, 150, [26, 14, 8, 8]); inked(x, '#ef7d2a', lw);                                                   // cab
  rr(x, 24, -180, 62, 54, 10); inked(x, '#bfe6f2', 5); x.fillStyle = 'rgba(255,255,255,.7)'; x.fillRect(32, -176, 10, 44);
  x.fillStyle = '#ffffff'; x.font = `900 32px ${F}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('TOW', 66, -96);
  rr(x, 22, -214, 86, 18, 6); inked(x, '#f5c84a', 4); ell(x, 44, -205, 8, 6, '#e2463b', 0); ell(x, 86, -205, 8, 6, '#e2463b', 0);
  ell(x, -40, -84, 8, 10, '#ffd36a', 3);
  limb(x, [[200, -110], [292, -168]], 18, INK); limb(x, [[200, -110], [292, -168]], 10, '#6d7896');                     // boom
  for (const wx of [10, 230]) { ell(x, wx, -34, 34, 34, '#2a2233', lw); ell(x, wx, -34, 14, 14, '#c9c1cf', 4); }
  x.fillStyle = 'rgba(255,255,255,.75)'; for (const [a, b, rr2] of [[290, -22, 18], [318, -36, 13], [270, -10, 12]]) { x.beginPath(); x.arc(a, b, rr2, 0, 7); x.fill(); }   // dust
  x.restore(); return [tx + 292 * s, gy - 168 * s];
}
function coffee2D(x, cx, cy, s, rot) {   // the cup in a hand, tilted; coffee sloshing out of the lid
  x.save(); x.translate(cx, cy); x.rotate(rot);
  poly(x, [[-s * .3, -s * .55], [s * .3, -s * .55], [s * .22, s * .5], [-s * .22, s * .5]], '#f6f3ee', 5);
  poly(x, [[-s * .28, -s * .18], [s * .28, -s * .18], [s * .25, s * .2], [-s * .25, s * .2]], '#b98552', 4);
  ell(x, 0, 0, s * .1, s * .1, '#e6c25a', 2);
  rr(x, -s * .36, -s * .7, s * .72, s * .18, s * .06); inked(x, '#ffffff', 5);
  x.restore();
}
function splash2D(x, cx, cy, s) {   // brown splash crown and drops flung up and back
  x.save(); x.translate(cx, cy);
  blob(x, [[-s * .2, 0], [-s * .45, -s * .5], [-s * .15, -s * .25], [0, -s * .75], [s * .15, -s * .3], [s * .55, -s * .6], [s * .3, 0]], '#7a4424', 4);
  for (const [a, b, r] of [[.55, -.95, .1], [.15, -1.3, .08], [.85, -.55, .09], [-.35, -1.0, .07], [.9, -1.15, .06], [.5, -1.5, .05]]) teardrop(x, a * s, b * s, r * s * 1.4, .9, '#7a4424');
  x.restore();
}
function paintTylerChase(x) {
  // sky, clouds, the showroom across the lot with bunting
  const sky = x.createLinearGradient(0, 0, 0, 470); sky.addColorStop(0, '#5fb4f2'); sky.addColorStop(1, '#bfe6ff'); x.fillStyle = sky; x.fillRect(0, 0, SW, 470);
  x.fillStyle = '#ffffff'; for (const [a, b, s] of [[90, 140, 1], [470, 90, .8], [330, 230, .6]]) { for (const [dx, dy, r] of [[0, 0, 40], [40, -14, 46], [84, 0, 38]]) { x.beginPath(); x.arc(a + dx * s, b + dy * s, r * s, 0, 7); x.fill(); } }
  rr(x, -20, 330, 640, 170, 0); inked(x, '#f3e9d6', 6); x.fillStyle = '#26337e'; x.fillRect(-20, 330, 640, 44);
  x.fillStyle = '#f2c94c'; x.font = `900 34px ${F}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('HALE MOTORS', 300, 353);
  for (let i = 0; i < 5; i++) { rr(x, 10 + i * 122, 390, 100, 110, 4); inked(x, 'rgba(127,227,255,.55)', 4); }
  x.lineWidth = 3; x.strokeStyle = INK; x.beginPath(); x.moveTo(0, 312); x.quadraticCurveTo(300, 352, 600, 312); x.stroke();
  for (let i = 0; i < 12; i++) { const px2 = i * 52 + 14, py = 314 + 34 * Math.sin(Math.PI * px2 / 600) * .9; poly(x, [[px2 - 12, py], [px2 + 12, py + 1], [px2, py + 24]], ['#e2463b', '#f2c94c', '#3c7be0'][i % 3], 2); }
  // the lot: blue-grey asphalt with white bay lines, a lamp post
  x.fillStyle = '#5c6488'; x.fillRect(0, 500, SW, 600);
  x.strokeStyle = '#eef0f6'; x.lineWidth = 7; for (let i = -2; i < 9; i++) { x.beginPath(); x.moveTo(i * 90 + 20, 520); x.lineTo(i * 150 - 80, PH); x.stroke(); }
  x.fillStyle = '#4c5376'; x.fillRect(0, 500, SW, 18);
  limb(x, [[560, 520], [560, 250]], 14); limb(x, [[560, 520], [560, 250]], 8, '#9aa3bf'); rr(x, 520, 236, 70, 22, 10); inked(x, '#9aa3bf', 5);
  // the tow truck (driving left) dragging the red car by its nose, a little way off across the lot
  x.save(); x.translate(8, 652); x.scale(.68, .68);
  const th = .34, L = 330, rearX = 560, fx = rearX - L * Math.cos(th) + 52 * Math.sin(th), fy = -L * Math.sin(th) - 52 * Math.cos(th);
  const tip = towTruck(x, fx - 240 + 6, -30, .8);
  x.save(); x.translate(rearX, 0); x.rotate(th); smallCar(x, -L / 2 + 30, 0, L); x.restore();
  limb(x, [tip, [fx + 4, fy + 4]], 6, INK); ell(x, fx + 4, fy + 6, 8, 8, '#6d7896', 4);
  x.restore();
  // Tyler, running after it (to the left), arm out, coffee flying
  const hx = 470, hy = 868, r = 72, a = -.24;
  const S = (px2, py) => [hx + px2 * Math.cos(a) - py * Math.sin(a), hy + px2 * Math.sin(a) + py * Math.cos(a)];
  for (const [b2, l] of [[-150, 70], [-95, 95], [-40, 60]]) limb(x, [[hx + 70, hy + b2], [hx + 70 + l, hy + b2]], 6, 'rgba(255,255,255,.85)');   // speed lines
  limb(x, [[hx + 8, hy - 8], [hx + r * .7, hy + r * .5], [hx + r * 1.3, hy + r * .78]], 13); ell(x, hx + r * 1.38, hy + r * .76, r * .24, r * .12, INK, 0, -.5);     // back leg, kicked up
  limb(x, [[hx - 8, hy - 8], [hx - r * .85, hy + r * .25], [hx - r * .78, hy + r * 1.0]], 13); ell(x, hx - r * .92, hy + r * 1.03, r * .26, r * .12, INK, 0);        // front leg, reaching
  limb(x, [S(r * .5, -r * 1.35), [hx + r * .95, hy - r * .8], [hx + r * 1.2, hy - r * .35]], 11); ell(x, hx + r * 1.22, hy - r * .33, r * .13, r * .13, INK, 0);      // back arm
  x.save(); x.translate(hx, hy); x.rotate(a);
  rr(x, -r * .62, -r * 1.75, r * 1.24, r * 1.75, r * .6); inked(x, CAST2D.tyler.body, 7);                       // red jacket
  x.save(); rr(x, -r * .62, -r * 1.75, r * 1.24, r * 1.75, r * .6); x.clip(); x.fillStyle = '#fbf6ee'; x.fillRect(-r * .26, -r * 1.8, r * .52, r * 1.9); x.restore();   // the white tee down the open front
  x.lineWidth = 4; x.strokeStyle = INK; x.beginPath(); x.moveTo(-r * .26, -r * 1.72); x.lineTo(-r * .26, -r * .04); x.moveTo(r * .26, -r * 1.72); x.lineTo(r * .26, -r * .04); x.stroke();
  x.lineWidth = 3; x.strokeStyle = '#ffffff'; x.setLineDash([5, 6]); x.beginPath(); x.moveTo(-r * .34, -r * 1.5); x.lineTo(-r * .34, -r * .15); x.moveTo(r * .34, -r * 1.5); x.lineTo(r * .34, -r * .15); x.stroke(); x.setLineDash([]);
  poly(x, [[-r * .26, -r * 1.74], [-r * .02, -r * 1.74], [-r * .26, -r * 1.3]], CAST2D.tyler.body, 4); poly(x, [[r * .26, -r * 1.74], [r * .02, -r * 1.74], [r * .26, -r * 1.3]], CAST2D.tyler.body, 4);   // collar flaps
  x.restore();
  const hd = S(0, -r * 2.5), hand = [hx - r * 2.25, hy - r * 1.8];
  limb(x, [S(-r * .45, -r * 1.4), [hx - r * 1.45, hy - r * 1.55], hand], 11);
  beanHead(x, hd[0], hd[1], r, { ...CAST2D.tyler, face: 'panic' });
  coffee2D(x, hand[0] + r * .04, hand[1] - r * .46, r * .98, .22); ell(x, hand[0], hand[1], r * .14, r * .14, INK, 0);
  splash2D(x, hand[0] + r * .26, hand[1] - r * 1.1, r * 1.0);
}
const PHOTOS = { 'ethan-door': { paint: paintEthanDoor, tilt: -.035, zoom: 1.065, captionY: .32 }, 'tyler-chase': { paint: paintTylerChase, tilt: .03, zoom: 1.06, captionY: .275 },
  'beach-alone': { paint: paintBeachAlone, tilt: .02, zoom: 1.04, captionY: .2 },
  'ethan-yacht': { paint: (x) => paintYachtStory(x), tilt: -.02, zoom: 1.04, captionY: .2 } };   // Ep 3 v2 (2026-11-15): his selfie on the yacht at sunset (dreams.js)   // $40 ring (2026-11-14): the sister's "new chapter" story (extras.js)
const photoCache = new Map();
/** The photo preset painted once into its own canvas (logical 600 x PH, supersampled by ss). */
function photoCanvas(name, ss) {
  const k = name + '@' + ss; if (photoCache.has(k)) return photoCache.get(k);
  const P = PHOTOS[name] || PHOTOS['ethan-door'], c = document.createElement('canvas'); c.width = SW * ss; c.height = PH * ss; const x = c.getContext('2d');
  x.setTransform(ss, 0, 0, ss, 0, 0); x.lineCap = x.lineJoin = 'round'; x.fillStyle = '#5c6488'; x.fillRect(0, 0, SW, PH);
  x.translate(SW / 2, PH / 2); x.rotate(P.tilt); x.scale(P.zoom, P.zoom); x.translate(-SW / 2, -PH / 2);   // a little crooked, like a quick phone snap
  P.paint(x); photoCache.set(k, c); return c;
}

function avatarRing(x, cx, cy, r, name, ring = true) {
  if (ring) { const g = x.createLinearGradient(cx - r, cy + r, cx + r, cy - r); g.addColorStop(0, '#f5c84a'); g.addColorStop(.45, '#ef5a3c'); g.addColorStop(1, '#a04ad8'); x.beginPath(); x.arc(cx, cy, r + r * .2, 0, 7); x.fillStyle = g; x.fill(); }
  x.save(); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fillStyle = '#ffffff'; x.fill(); x.clip();
  const w = whoOf(name);
  if (w) { const C = CAST2D[w]; x.fillStyle = w === 'madison' ? '#f6b6c8' : w === 'tyler' ? '#8fd0ff' : '#ffd9a8'; x.fillRect(cx - r, cy - r, 2 * r, 2 * r); rr(x, cx - r * .62, cy + r * .58, r * 1.24, r, r * .5); inked(x, C.body, r * .07); beanHead(x, cx, cy + r * .12, r * .52, { ...C, face: 'calm' }); }
  else { x.fillStyle = '#8a6ad8'; x.fillRect(cx - r, cy - r, 2 * r, 2 * r); x.fillStyle = '#ffffff'; x.font = `900 ${Math.round(r * 1.1)}px ${F}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(name || '?')[0].toUpperCase(), cx, cy + r * .05); }
  x.restore(); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.lineWidth = Math.max(2, r * .08); x.strokeStyle = '#ffffff'; x.stroke();
}
function heartIcon(x, cx, cy, s, fill) { x.save(); x.translate(cx, cy); x.scale(s / 40, s / 40); x.beginPath(); x.moveTo(0, 14); x.bezierCurveTo(-34, -8, -22, -36, 0, -18); x.bezierCurveTo(22, -36, 34, -8, 0, 14); x.closePath(); if (fill) { x.fillStyle = fill; x.fill(); } x.lineWidth = 5; x.strokeStyle = '#ffffff'; x.stroke(); x.restore(); }
function planeIcon(x, cx, cy, s) { x.save(); x.translate(cx, cy); x.scale(s / 40, s / 40); x.lineWidth = 5; x.strokeStyle = '#ffffff'; x.beginPath(); x.moveTo(-20, -4); x.lineTo(20, -18); x.lineTo(6, 20); x.lineTo(0, 2); x.closePath(); x.moveTo(0, 2); x.lineTo(20, -18); x.stroke(); x.restore(); }
function shadowText(x, text, X, Y, font, col = '#ffffff', align = 'left', maxW) { x.font = font; x.textAlign = align; x.textBaseline = 'middle'; x.fillStyle = 'rgba(20,12,30,.55)'; x.fillText(text, X + 2, Y + 3, maxW); x.fillStyle = col; x.fillText(text, X, Y, maxW); }

export const STORY_DEFAULTS = { handle: 'tyler.drives', time: '2m', photo: 'ethan-door', caption: "look who's car shopping 😂", bars: 3, current: 2, emoji: 'native' };

/** Draws the story screen into the phone's context x (transform already at the phone's logical 600 x 1200 units). */
/** phone-chat screen 'camera' (Ep 2 v2, 2026-11-14): the phone's camera recording. The photo preset fills the screen (no caption),
 *  white corner brackets, a blinking red REC dot with a running timer, a big red record button. landscape: true draws it for a phone held
 *  sideways (the picture upright when the phone is turned 90 degrees, rz -PI/2). recFrom: seconds already on the timer (3). */
export function drawCamera(x, st, ss = 1.25) {
  const sec = st.sec, ph = photoCanvas(st.photo || 'ethan-door', ss);
  x.fillStyle = '#111018'; x.fillRect(0, 0, SW, SH);
  x.save();
  if (st.landscape) { x.translate(SW / 2, SH / 2); x.rotate(Math.PI / 2); x.translate(-SH / 2, -SW / 2); const W = SH, H = SW, s2 = Math.max(W / SW, H / PH); x.drawImage(ph, (W - SW * s2) / 2, (H - PH * s2) / 2, SW * s2, PH * s2); drawRecUI(x, W, H, sec, st); }
  else { const s2 = Math.max(SW / SW, SH / PH); x.drawImage(ph, (SW - SW * s2) / 2, (SH - PH * s2) / 2, SW * s2, PH * s2); drawRecUI(x, SW, SH, sec, st); }
  x.restore();
}
function drawRecUI(x, W, H, sec, st) {
  const m = Math.min(W, H) * .07, L = Math.min(W, H) * .12; x.strokeStyle = 'rgba(255,255,255,.92)'; x.lineWidth = Math.min(W, H) * .012; x.lineCap = 'round';
  for (const [cx, cy, sx, sy] of [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]]) { x.beginPath(); x.moveTo(cx, cy + sy * L); x.lineTo(cx, cy); x.lineTo(cx + sx * L, cy); x.stroke(); }
  const t = Math.floor((st.recFrom ?? 3) + sec), on = Math.floor(sec * 2.2) % 2 === 0, u = Math.min(W, H);
  x.fillStyle = 'rgba(20,12,30,.55)'; rr(x, m * 1.4, m * 1.25, u * .5, u * .12, u * .06); x.fill();
  if (on) { x.fillStyle = '#ff2d3c'; x.beginPath(); x.arc(m * 1.4 + u * .07, m * 1.25 + u * .06, u * .032, 0, 7); x.fill(); }
  x.fillStyle = '#ffffff'; x.font = `900 ${Math.round(u * .075)}px ${F}`; x.textAlign = 'left'; x.textBaseline = 'middle';
  x.fillText(`REC 00:${String(t % 60).padStart(2, '0')}`, m * 1.4 + u * .125, m * 1.25 + u * .062);
  const bx = st.landscape ? W - m * 2.2 : W / 2, by = st.landscape ? H / 2 : H - m * 2.2, R = u * .085;   // the record button
  x.beginPath(); x.arc(bx, by, R * 1.3, 0, 7); x.lineWidth = u * .014; x.strokeStyle = '#ffffff'; x.stroke(); x.beginPath(); x.arc(bx, by, R * .62, 0, 7); x.fillStyle = '#ff2d3c'; x.fill();
}
export function drawStory(x, st, ss = 1.25) {
  const sec = st.sec, post = st.postAt;
  const posting = post != null && sec < post, mode = st.emoji === 'drawn' ? 'drawn' : 'native';
  const ph = photoCanvas(st.photo || 'ethan-door', ss);
  x.fillStyle = '#1d1530'; x.fillRect(0, 0, SW, SH);
  if (posting) {   // the upload: the photo dim and soft behind a big avatar with a filling ring
    x.save(); x.filter = 'blur(10px)'; x.drawImage(ph, 0, 0, SW, PH); x.restore(); x.fillStyle = 'rgba(29,21,48,.62)'; x.fillRect(0, 0, SW, SH);
    const k = c01(sec / Math.max(.01, post)), cx = SW / 2, cy = 500, R = 118;
    x.lineCap = 'round'; x.lineWidth = 18; x.strokeStyle = 'rgba(255,255,255,.25)'; x.beginPath(); x.arc(cx, cy, R + 34, 0, 7); x.stroke();
    const g = x.createLinearGradient(cx - R, cy + R, cx + R, cy - R); g.addColorStop(0, '#f5c84a'); g.addColorStop(.45, '#ef5a3c'); g.addColorStop(1, '#a04ad8');
    x.strokeStyle = g; x.beginPath(); x.arc(cx, cy, R + 34, -Math.PI / 2 + sec * 1.5, -Math.PI / 2 + sec * 1.5 + Math.PI * 2 * Math.max(.04, k)); x.stroke();
    avatarRing(x, cx, cy, R, st.poster || st.handle, false);
    shadowText(x, 'Your story', cx, cy + 230, `900 64px ${F}`, '#ffffff', 'center');
    shadowText(x, 'Posting' + '...'.slice(0, 1 + Math.floor(sec * 3) % 3), cx - 120, cy + 310, `bold 44px ${F}`, '#e7e1f0', 'left');
    x.fillStyle = 'rgba(255,255,255,.25)'; rr(x, 60, cy + 380, SW - 120, 16, 8); x.fill(); x.fillStyle = '#ffffff'; rr(x, 60, cy + 380, (SW - 120) * Math.max(.03, k), 16, 8); x.fill();
    return;
  }
  const t0 = post ?? 0, appear = post != null ? c01((sec - post) / .3) : 1;
  x.save(); if (appear < 1) { const z = 1 + .08 * (1 - easeOut(appear)); x.translate(SW / 2, PH / 2); x.scale(z, z); x.translate(-SW / 2, -PH / 2); }
  x.save(); rr(x, 0, 0, SW, PH, [0, 0, 26, 26]); x.clip(); x.drawImage(ph, 0, 0, SW, PH); x.restore(); x.restore();
  // top shade, progress bars, header
  const sh = x.createLinearGradient(0, 0, 0, 230); sh.addColorStop(0, 'rgba(20,12,30,.6)'); sh.addColorStop(1, 'rgba(20,12,30,0)'); x.fillStyle = sh; x.fillRect(0, 0, SW, 230);
  shadowText(x, st.clock || '9:41', 34, 30, `900 28px ${F}`); x.fillStyle = '#ffffff'; for (let i = 0; i < 4; i++) x.fillRect(470 + i * 11, 40 - (i + 1) * 6, 7, (i + 1) * 6); x.lineWidth = 3; x.strokeStyle = '#ffffff'; rr(x, 520, 20, 44, 22, 6); x.stroke(); x.fillRect(524, 24, 28, 14);
  const n = Math.max(1, st.bars | 0), cur = Math.min(n - 1, st.current ?? n - 1), gap = 8, bw = (SW - 32 - gap * (n - 1)) / n;
  const pr = st.progress || [t0, t0 + 5], pk = c01((sec - pr[0]) / Math.max(.01, pr[1] - pr[0]));
  for (let i = 0; i < n; i++) { const bx = 16 + i * (bw + gap); x.fillStyle = 'rgba(255,255,255,.4)'; rr(x, bx, 58, bw, 8, 4); x.fill(); const f = i < cur ? 1 : i === cur ? pk : 0; if (f > 0) { x.fillStyle = '#ffffff'; rr(x, bx, 58, Math.max(8, bw * f), 8, 4); x.fill(); } }
  avatarRing(x, 62, 122, 36, st.poster || st.handle);
  x.font = `900 38px ${F}`; const hw = Math.min(300, x.measureText(st.handle).width);
  shadowText(x, st.handle, 118, 122, `900 38px ${F}`, '#ffffff', 'left', 300); shadowText(x, st.time, 132 + hw, 123, `bold 34px ${F}`, '#e4dcec');
  x.lineWidth = 7; x.lineCap = 'round'; x.strokeStyle = '#ffffff'; x.beginPath(); x.moveTo(546, 104); x.lineTo(578, 136); x.moveTo(578, 104); x.lineTo(546, 136); x.stroke();
  // the caption sticker: white rounded line pills, big bold black type
  if (st.caption) {
    const px = st.captionPx || 74; x.font = `900 ${px}px ${F}`;
    const lines = wrapRich(x, st.caption, SW - 120, px, mode), lh = px * 1.24, cy0 = SH * (st.captionY ?? (PHOTOS[st.photo] || PHOTOS['ethan-door']).captionY) - (lines.length - 1) * lh / 2;
    lines.forEach((l, i) => { const w = richW(x, l, px, mode) + 44, y = cy0 + i * lh; rr(x, SW / 2 - w / 2, y - lh / 2 - 2, w, lh + 4, 22); inked(x, '#ffffff', 5); });
    lines.forEach((l, i) => { const w = richW(x, l, px, mode), y = cy0 + i * lh; rr(x, SW / 2 - w / 2 - 20, y - lh / 2 + 1, w + 40, lh - 2, 20); x.fillStyle = '#ffffff'; x.fill(); });   // hide the seams between pills
    lines.forEach((l, i) => { x.font = `900 ${px}px ${F}`; richDraw(x, l, SW / 2 - richW(x, l, px, mode) / 2, cy0 + i * lh, px, mode, '#14101c'); });
  }
  // bottom bar: someone else's story = Send message + heart + plane; my own = Activity + Seen by row
  const own = st.own ?? st.seen != null;
  x.fillStyle = '#1d1530'; x.fillRect(0, PH, SW, SH - PH);
  if (!own) { rr(x, 22, PH + 26, 400, 72, 36); x.lineWidth = 4; x.strokeStyle = 'rgba(255,255,255,.85)'; x.stroke(); shadowText(x, 'Send message', 50, PH + 63, `bold 34px ${F}`); heartIcon(x, 476, PH + 64, 46); planeIcon(x, 548, PH + 62, 44); }
  else { x.lineWidth = 5; x.strokeStyle = '#ffffff'; x.beginPath(); x.ellipse(52, PH + 62, 22, 14, 0, 0, 7); x.stroke(); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(52, PH + 62, 7, 0, 7); x.fill(); shadowText(x, 'Activity', 88, PH + 63, `bold 34px ${F}`); planeIcon(x, 548, PH + 62, 44); heartIcon(x, 476, PH + 64, 46); }
  if (st.seen) { const s = st.seen, k = c01((sec - (s.at ?? 0)) / .35); if (k > 0) {
    const y = PH - 108 + (1 - backOut(k)) * 140; x.save(); x.globalAlpha = c01(k * 3);
    x.font = `900 42px ${F}`; const tw = x.measureText('Seen by ' + s.name).width; rr(x, 20, y, tw + 120, 86, 43); inked(x, '#ffffff', 5);
    avatarRing(x, 64, y + 43, 30, s.avatar || s.name, false); x.beginPath(); x.arc(64, y + 43, 30, 0, 7); x.lineWidth = 4; x.strokeStyle = INK; x.stroke();
    x.fillStyle = '#14101c'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.font = `bold 42px ${F}`; x.fillText('Seen by ', 106, y + 45); const sw = x.measureText('Seen by ').width; x.font = `900 42px ${F}`; x.fillText(s.name, 106 + sw, y + 45);
    x.restore(); } }
  // the reply: a DM card pops in over the lower photo with a bounce
  if (st.reply) { const R = st.reply, k = c01((sec - (R.at ?? 0)) / .32); if (k > 0) {
    const sc = .2 + .8 * backOut(k), Y = Math.round(SH * (R.y ?? .575)), Hh = 330; x.save(); x.translate(SW / 2, Y + Hh / 2); x.scale(sc, sc); x.rotate(-.03 * (1 - k)); x.translate(-SW / 2, -(Y + Hh / 2));
    x.shadowColor = 'rgba(20,12,30,.45)'; x.shadowBlur = 30; rr(x, 24, Y, SW - 48, Hh, 40); x.fillStyle = '#ffffff'; x.fill(); x.shadowBlur = 0; x.lineWidth = 6; x.strokeStyle = INK; x.stroke();
    avatarRing(x, 82, Y + 64, 36, R.avatar || R.from, false); x.beginPath(); x.arc(82, Y + 64, 36, 0, 7); x.lineWidth = 4; x.strokeStyle = INK; x.stroke();
    x.fillStyle = '#14101c'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.font = `900 36px ${F}`; x.fillText(R.from || 'madison', 134, Y + 48, 420); x.fillStyle = '#7d7488'; x.font = `bold 30px ${F}`; x.fillText(R.label || 'replied to your story', 134, Y + 88, 420);
    rr(x, 56, Y + 130, SW - 112, 170, 85); inked(x, '#efe8f5', 5);
    let px = R.px || 120; x.font = `900 ${px}px ${F}`; const txt = R.text || '💀💀💀';
    if (R.fit && richW(x, txt, px, mode) > SW - 150) {   // fit: true (2026-11-14, off by default): a long reply wraps to two lines and shrinks until it fits the pill
      let L = wrapRich(x, txt, SW - 150, px, mode); while ((L.length > 2 || L.some((l) => richW(x, l, px, mode) > SW - 150)) && px > 24) { px -= 3; x.font = `900 ${px}px ${F}`; L = wrapRich(x, txt, SW - 150, px, mode); }
      L.forEach((l, i) => { const w = richW(x, l, px, mode); richDraw(x, l, SW / 2 - w / 2, Y + 216 + (i - (L.length - 1) / 2) * px * 1.08, px, mode, '#14101c'); }); }
    else { const w = richW(x, txt, px, mode); richDraw(x, txt, SW / 2 - w / 2, Y + 216, px, mode, '#14101c'); }
    x.restore(); } }
}
/** Cache key part for the story: the UI moves every frame while the bars fill, so redraw at the frame rate. */
export function storyKey(st) { return Math.floor(st.sec * 30); }

// =====================================================================================================================
// 2. loan-paper: the LOAN ASSIGNMENT with the ETHAN COLE stamp
// =====================================================================================================================
const PAPER = '#f7f3ea', RED = '#d5322c', TW = 840, TH = 1200, TS = 1.5;
function stampBox(x, cx, cy, w, h, small, big, rot) {
  x.save(); x.translate(cx, cy); x.rotate(rot); x.strokeStyle = RED; x.fillStyle = RED;
  x.lineWidth = 16; rr(x, -w / 2, -h / 2, w, h, 26); x.stroke(); x.lineWidth = 6; rr(x, -w / 2 + 20, -h / 2 + 20, w - 40, h - 40, 14); x.stroke();
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `900 38px ${F}`; x.fillText(small, 0, -h / 2 + 58, w - 80);
  x.font = `900 132px ${F}`; x.fillText(big, 0, 30, w - 70);
  x.globalCompositeOperation = 'destination-out'; const R = rng(7); for (let i = 0; i < 70; i++) { x.beginPath(); x.arc((R() - .5) * w, (R() - .5) * h, 1.5 + R() * 4, 0, 7); x.fill(); }   // worn rubber
  x.restore();
}
function drawLoan(x, o, sec) {
  x.setTransform(TS, 0, 0, TS, 0, 0); x.lineCap = x.lineJoin = 'round';
  x.fillStyle = PAPER; x.fillRect(0, 0, TW, TH);
  x.fillStyle = '#26337e'; x.fillRect(0, 0, TW, 64); x.fillStyle = '#e6c25a'; x.fillRect(0, 64, TW, 8);
  x.fillStyle = '#f2c94c'; x.font = `900 30px ${F}`; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText('FINANCE DEPT', 36, 33); x.textAlign = 'right'; x.fillText('NO. 4471', TW - 36, 33);
  x.fillStyle = '#14101c'; x.textAlign = 'center'; x.font = `900 84px ${F}`; x.fillText('LOAN ASSIGNMENT', TW / 2, 140, TW - 70);
  x.fillStyle = '#14101c'; x.fillRect(40, 196, TW - 80, 8);
  const row = (label, value, y, col = '#14101c') => { x.textAlign = 'left'; x.fillStyle = '#7d7488'; x.font = `900 38px ${F}`; x.fillText(label, 44, y + 2); const lw = x.measureText(label + ' ').width;
    x.fillStyle = col; x.font = `900 62px ${F}`; x.fillText(value, 44 + lw, y, TW - 88 - lw); x.fillStyle = '#ddd5c6'; x.fillRect(40, y + 46, TW - 80, 4); };
  row('VEHICLE:', o.vehicle, 258); row('BORROWER:', o.borrower, 348); row('BALANCE:', o.balance, 438);
  let y = 504;
  if (o.pastDue) { rr(x, 40, y - 4, TW - 80, 84, 16); x.fillStyle = '#fde3df'; x.fill(); x.lineWidth = 6; x.strokeStyle = RED; x.stroke(); x.fillStyle = RED; x.textAlign = 'center'; x.font = `900 54px ${F}`; x.fillText(o.pastDueText, TW / 2, y + 40, TW - 120); y += 102; }
  // the big LIENHOLDER box
  const by = y, bh = 230; rr(x, 34, by, TW - 68, bh, 22); x.fillStyle = '#ffffff'; x.fill(); x.lineWidth = 8; x.strokeStyle = '#14101c'; x.stroke();
  x.fillStyle = '#7d7488'; x.textAlign = 'left'; x.font = `900 44px ${F}`; x.fillText('LIENHOLDER', 66, by + 48);
  x.fillStyle = '#14101c'; x.textAlign = 'center'; x.font = `900 112px ${F}`; x.fillText(o.lienholder, TW / 2, by + 152, TW - 120);
  const hw = Math.min(TW - 120, x.measureText(o.lienholder).width);
  // signature line at the bottom
  x.fillStyle = '#14101c'; x.fillRect(60, TH - 54, 380, 5); x.font = `900 30px ${F}`; x.textAlign = 'left'; x.fillText('X', 60, TH - 76); x.fillStyle = '#7d7488'; x.font = `bold 26px ${F}`; x.fillText('AUTHORIZED SIGNATURE', 60, TH - 26);
  x.lineWidth = 5; x.strokeStyle = '#3a6ee0'; x.beginPath(); x.moveTo(110, TH - 66); x.bezierCurveTo(150, TH - 112, 170, TH - 48, 210, TH - 84); x.bezierCurveTo(240, TH - 112, 250, TH - 56, 300, TH - 78); x.lineTo(380, TH - 74); x.stroke();
  x.save(); x.translate(TW - 100, TH - 66); x.fillStyle = '#e6c25a'; x.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, r = i % 2 ? 44 : 52; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill(); x.lineWidth = 4; x.strokeStyle = '#a07a1c'; x.stroke();
  x.fillStyle = '#7a5a10'; x.font = `900 32px ${F}`; x.textAlign = 'center'; x.fillText('HM', 0, 2); x.restore();
  // the strike and the stamp
  const at = o.stamped ? -99 : o.stampAt; if (at == null) return;
  const sk = c01((sec - (at - .42)) / .2); if (sk > 0) { x.strokeStyle = RED; x.lineWidth = 18; x.lineCap = 'round'; x.beginPath(); x.moveTo(TW / 2 - hw / 2 - 20, by + 160); x.lineTo(TW / 2 - hw / 2 - 20 + (hw + 40) * sk, by + 150); x.stroke(); }
  const k = c01((sec - (at - .14)) / .14); if (k <= 0) return;
  const settle = sec > at ? Math.sin(Math.PI * c01((sec - at) / .14)) * .06 : 0, s = 1 + 1.5 * (1 - easeOut(k)) - settle;
  const cy = by + bh + 102;
  x.save(); x.globalAlpha = .35 + .6 * k; x.translate(TW / 2, cy); x.scale(s, s); x.translate(-TW / 2, -cy); stampBox(x, TW / 2 + 8, cy, TW - 90, 250, 'NEW LIENHOLDER', o.newHolder, -.07 - .06 * (1 - k)); x.restore();
  if (sec >= at) { const R = rng(3); x.fillStyle = RED; for (let i = 0; i < 16; i++) { const a = R() * Math.PI * 2, d = 360 + R() * 70; x.beginPath(); x.arc(TW / 2 + Math.cos(a) * d * 1.05, cy + Math.sin(a) * d * .42, 3 + R() * 7, 0, 7); x.fill(); } }   // ink specks
}
register('loan-paper', {
  tags: ['paper', 'document', 'loan', 'contract', 'stamp', 'car', 'dealer', 'rich-system'], aliases: ['loan-document', 'lien-paper'],
  desc: 'The LOAN ASSIGNMENT for Tyler\'s car, a portrait sheet 0.42 x 0.6 m (on a wooden clipboard by default) in big readable type: navy HALE MOTORS FINANCE band, title, VEHICLE: RED CONVERTIBLE, BORROWER: TYLER, BALANCE: $58,000, an optional red 3 PAYMENTS PAST DUE box, then a big boxed LIENHOLDER line reading HALE MOTORS. stampAt: a red line strikes through HALE MOTORS (0.42 to 0.22 s before), then a big red rubber stamp NEW LIENHOLDER / ETHAN COLE slams down under the box at stampAt (drops from 2.5x with a slight turn, settles, ink specks), and the sheet jolts. The stamp is the biggest thing on the page. Faces +z, origin at the sheet centre; the paper is unlit (full brightness, like a sign). Lying flat on a desk: rx -PI/2 (its top then points to -z); rz turns it on the desk (rz PI/2 = top toward -x).',
  opts: { lienholder: "the old lienholder ('HALE MOTORS')", newHolder: "the stamp's big line ('ETHAN COLE')", stampAt: 'sec the stamp lands (the strike-through draws just before); omit = no stamp', stamped: 'true = already struck and stamped (no animation)',
    pastDue: 'true = a red "3 PAYMENTS PAST DUE" box (false)', pastDueText: "('3 PAYMENTS PAST DUE')", borrower: "('TYLER')", balance: "('$58,000')", vehicle: "('RED CONVERTIBLE')", clipboard: 'false = the plain sheet (true)', scale: 'overall scale (1)' },
  inkWidth: .005,
  build: (opts = {}) => {
    const o = { lienholder: 'HALE MOTORS', newHolder: 'ETHAN COLE', borrower: 'TYLER', balance: '$58,000', vehicle: 'RED CONVERTIBLE', pastDue: false, pastDueText: '3 PAYMENTS PAST DUE', clipboard: true, ...opts };
    const g = g0(), body = group(g), sheet = group(body), W = .42, H = .6;   // the root's own transform is the episode's; the jolt moves body
    put(sheet, G.box(W, H, .004), toon(0xf7f3ea), { noInk: false });
    const cv = document.createElement('canvas'); cv.width = TW * TS; cv.height = TH * TS; const x = cv.getContext('2d');
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    put(sheet, G.plane(W, H), glow(0xffffff, { map: tex }), { z: .0026, noInk: true, shadow: false });
    if (o.clipboard) {
      put(body, G.rbox(W + .05, H + .07, .012, .012), toon(0xb98552), { y: -.005, z: -.009 });
      put(body, G.rbox(.15, .055, .022, .008), toon(0xc9ccd6), { y: H / 2 + .005, z: .006 });
      put(body, G.torus(.022, .005, 16), toon(0x9aa0b0), { y: H / 2 + .045, z: .006 });
    }
    let last = null; const key = (sec) => { if (o.stamped || o.stampAt == null) return 0; const u = sec - o.stampAt; return u < -.5 ? 'pre' : u > .3 ? 'post' : Math.round(u * 60); };
    g.userData.update = (sec) => { const k = key(sec); if (k !== last) { last = k; drawLoan(x, o, sec); tex.needsUpdate = true; }
      const j = o.stampAt != null && !o.stamped ? c01(1 - (sec - o.stampAt) / .25) * (sec >= o.stampAt ? 1 : 0) : 0;   // the jolt when the stamp lands
      body.position.z = -.012 * j; body.rotation.z = .025 * j * Math.sin((sec - (o.stampAt || 0)) * 60); };
    g.userData.update(0); return g;
  },
});

// =====================================================================================================================
// 3. coffee-cup: the free dealership coffee
// =====================================================================================================================
const _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion();
/** Keep obj level in its holder's (the character's) frame, whatever the arm does. No character: does nothing. */
function levelTo(obj, local) {
  let r = obj.parent; while (r && !r.userData.rig) r = r.parent; if (!r) return;
  obj.parent.updateWorldMatrix(true, false); obj.parent.getWorldQuaternion(_qa); r.getWorldQuaternion(_qb);
  obj.quaternion.copy(_qa.invert().multiply(_qb)); if (local) obj.quaternion.multiply(local);
}
const flatC = (c) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c), toneMapped: false });
register('coffee-cup', {
  tags: ['coffee', 'cup', 'drink', 'dealer', 'hand', 'rich-system'], aliases: ['paper-cup', 'dealership-coffee'],
  desc: 'The free dealership coffee: a white paper cup (0.16 m tall) with a white lid and sip hole, a thin gold stripe, and a kraft sleeve with a small gold HM seal. Origin at the grip: the cup sits just in front of the origin (+z) with the sleeve at hand height, so attach {cast, hand: \'R\'} with at [0, 0, 0] puts it in the fist; it keeps itself upright in the holder\'s frame. Free-standing it faces +z (the HM seal) with its base at y -0.07. splash: true = coffee keeps sloshing out of the lid (looping drops, for a running shot); [t0, t1] = one burst. spill: a brown drip trail down the front.',
  opts: { stride: 'with splash true: bursts per second, all the drops leave together on every running stride (0 = the old even loop)', splash: 'true = looping drops flying up out of the lid and falling | [t0, t1] one burst over that span | false (default)', spill: 'true = brown drip trails down the front (false)', yaw: 'rad: turn the cup in its holder\'s frame (0 = HM seal forward)', grip: '[x, y, z] cup centre from the grip point ([0, 0, .058])', upright: 'true (default) = stays level when held', scale: 'overall scale (1), applied by the registry' },
  inkWidth: .004,
  build: ({ splash = false, spill = false, yaw = 0, grip = [0, 0, .058], upright = true, stride = 0 } = {}) => {
    const g = g0(), lv = group(g), cup = group(lv, { x: grip[0], y: grip[1], z: grip[2] });
    const Hc = .145, rb = .032, rt = .043, yb = -.07, rAt = (h) => rb + (rt - rb) * h / Hc;
    const bodyTex = ctex(256, 128, (x, w, h) => { x.fillStyle = '#f6f3ee'; x.fillRect(0, 0, w, h); x.fillStyle = '#e6c25a'; x.fillRect(0, 10, w, 8); x.fillStyle = '#c9a23e'; x.fillRect(0, 22, w, 3); }, { key: 'coffee-body' });
    put(cup, G.cyl(rt, rb, Hc, 28), toon(0xffffff, { map: bodyTex }), { y: yb + Hc / 2 });
    const sleeveTex = ctex(512, 128, (x, w, h) => { x.fillStyle = '#b98552'; x.fillRect(0, 0, w, h); x.fillStyle = '#a5733f'; for (let i = 0; i < 26; i++) x.fillRect(i * 20, 0, 4, h);
      x.fillStyle = '#e6c25a'; x.beginPath(); x.arc(w / 2, h / 2, 44, 0, 7); x.fill(); x.lineWidth = 6; x.strokeStyle = '#7a5a10'; x.stroke(); x.fillStyle = '#5a3c10'; x.font = '900 46px Helvetica, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('HM', w / 2, h / 2 + 2); }, { key: 'coffee-sleeve' });
    const s0 = .03, s1 = .088; put(cup, new THREE.CylinderGeometry(rAt(s1) + .0016, rAt(s0) + .0016, s1 - s0, 28, 1, true, -Math.PI, Math.PI * 2), toon(0xffffff, { map: sleeveTex, side: THREE.DoubleSide }), { y: yb + (s0 + s1) / 2, noInk: true });   // the body's ink already rings it
    const top = yb + Hc; put(cup, G.cyl(rt + .004, rt + .003, .011, 28), toon(0xffffff), { y: top + .004 });
    put(cup, G.cyl(rt - .004, rt + .002, .012, 28), toon(0xf6f3ee), { y: top + .014 });
    put(cup, G.rbox(.022, .006, .01, .003), toon(0x3a2a30), { y: top + .0205, z: rt * .55, noInk: true });   // sip hole
    const brown = flatC(0x6b3a1e), drip = flatC(0x5a2e16);
    if (spill) for (const [a, len] of [[-.75, .045], [.62, .08], [.9, .03]]) { const h0 = Hc - .002, r0 = rAt(h0 - len / 2) + .001;
      put(cup, G.cap(.0034, len, 8), drip, { x: Math.sin(a) * r0, y: yb + h0 - len / 2, z: Math.cos(a) * r0, s: [1, 1, .45], ry: a, noInk: true });
      put(cup, G.sph(.0058, 12, 10), drip, { x: Math.sin(a) * (rAt(h0 - len) + .002), y: yb + h0 - len - .003, z: Math.cos(a) * (rAt(h0 - len) + .002), s: [1, 1.25, .7], ry: a, noInk: true }); }
    let tick = null;
    if (splash) { const R = rng(11), N = 12, drops = [], loop = splash === true, P = loop && stride ? 1 / stride : .58;   // stride (Ep 2 v2): a burst on every running stride, stride = bursts per second
      const crown = group(cup, { y: top + .022, z: rt * .5 }); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; put(crown, G.sph(.0062, 10, 8), brown, { x: Math.cos(a) * .012, z: Math.sin(a) * .01, y: .007, s: [.7, 2.1, .7], rz: -Math.cos(a) * .6, rx: Math.sin(a) * .6 }); }
      put(crown, G.sph(.011, 12, 10), brown, { s: [1.2, .5, 1.1] });
      for (let i = 0; i < N; i++) drops.push({ m: put(cup, G.sph(.0055 + R() * .0055, 10, 8), brown, { s: [1, 1.3, 1] }), vx: (R() - .5) * .45, vy: .75 + R() * .6, vz: (R() - .5) * .4 - .15, ph: stride ? (i / N) * .3 : i / N, at: (R() - .5) * .02 });
      tick = (sec) => {
        const ck = loop ? 1 : c01((sec - splash[0]) / .08) * c01((splash[1] + .2 - sec) / .2); crown.visible = ck > 0; crown.scale.setScalar(Math.max(.01, ck * (1 + .25 * Math.sin(sec * 23))));
        for (const d of drops) { let u;
          if (loop) u = ((sec / P + d.ph) % 1 + 1) % 1 * P; else u = sec - (splash[0] + (splash[1] - splash[0]) * d.ph);
          const vis = loop || (u > 0 && u < .75); d.m.visible = vis; if (!vis) continue;
          d.m.position.set(d.vx * u, top + .02 + d.vy * u - 3.4 * u * u, rt * .5 + d.vz * u + d.at); d.m.scale.setScalar(loop ? 1 - .45 * (u / P) : 1); } };
    }
    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw); lv.quaternion.copy(q);
    g.userData.update = (sec) => { if (upright) levelTo(lv, q); tick?.(sec); };
    g.userData.update(0); return g;
  },
});
