// Rich System Ep 3 v2 (2026-11-15): what the lies buy, drawn flat in 2D (the same look as the cast: egg heads, plum ink, stick limbs).
//   car    (thought-cloud picture, 800 x 520): Ethan in a red convertible, top down, sunglasses, hair blowing, bills flying out behind
//   yacht  (thought-cloud picture, 800 x 520): a white yacht at sunset, a party on the top deck, Ethan in the middle in sunglasses,
//          good-looking people dancing round him, string lights and confetti
//   paintYachtStory (story photo 'ethan-yacht', 600 x 1080): his selfie on the yacht deck at sunset, the party behind him
// Pure canvas painters, functions of t (seconds since the picture appeared), so frames render in any order. No real logos anywhere.
import { THREE, toon, glow, G, put } from '../core.js';
import { register } from '../registry.js';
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
  else if (o.face === 'smile' || o.face === 'kiss') { x.beginPath(); x.arc(cx + look, my - r * .12, r * .2, .2 * Math.PI, .8 * Math.PI); x.stroke(); }
  else { x.beginPath(); x.moveTo(cx - r * .3 + look, my - r * .06); x.quadraticCurveTo(cx + look, my + r * .36, cx + r * .32 + look, my - r * .08); x.closePath(); x.fillStyle = '#ffffff'; x.fill(); x.stroke(); }   // grin: a white toothy D
  if (o.blush !== false) { x.fillStyle = 'rgba(255,120,150,.35)'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(cx + s * r * .55 + look, cy + r * .32, r * .13, r * .07, 0, 0, 7); x.fill(); } }
  // hair in front
  const blow = o.blow || 0;
  if (o.hair === 'shag') {   // Ethan's mop: a fringe of soft points and three loose licks off the crown (they stream back with blow)
    x.beginPath(); x.moveTo(...P(-.95, .12));
    x.bezierCurveTo(...P(-1.22 - blow * .3, -.95), ...P(-.5, -1.32), ...P(.08, -1.2)); x.bezierCurveTo(...P(.78, -1.2), ...P(1.24, -.7), ...P(.95, .12));
    const fr = [[.84, -.08], [.74, -.34], [.58, -.2], [.44, -.5], [.24, -.3], [.04, -.56], [-.16, -.33], [-.36, -.52], [-.56, -.27], [-.72, -.44], [-.86, -.1]];
    for (let i = 0; i < fr.length - 1; i += 2) x.quadraticCurveTo(...P(...fr[i]), ...P((fr[i][0] + fr[i + 1][0]) / 2, (fr[i][1] + fr[i + 1][1]) / 2)), x.lineTo(...P(...fr[i + 1]));
    x.closePath(); inked(x, hc, lw);
    for (const [a, b, c, d] of [[-.3, -1.16, -.48, -1.5], [.02, -1.2, .06, -1.56], [.3, -1.16, .5, -1.44]]) { const cc = c - blow * 1.1, dd = d + blow * .55;
      x.beginPath(); x.moveTo(...P(a - .1, b + .04)); x.quadraticCurveTo(...P(cc - .06 + blow * .3, dd + .1 - blow * .2), ...P(cc, dd)); x.quadraticCurveTo(...P(a + .12, b - .12), ...P(a + .14, b + .04)); x.closePath(); inked(x, hc, lw * .8); }
    if (blow) for (const [a, b, l] of [[-.85, -.7, .7], [-.95, -.35, .55], [-.75, -1.0, .6]]) { x.beginPath(); x.moveTo(...P(a + .1, b - .08)); x.quadraticCurveTo(...P(a - l * .5, b - .12), ...P(a - l, b + .05)); x.quadraticCurveTo(...P(a - l * .4, b + .08), ...P(a + .1, b + .1)); x.closePath(); inked(x, hc, lw * .7); }
    x.lineWidth = lw * .55; x.strokeStyle = 'rgba(255,230,200,.45)'; x.beginPath(); x.moveTo(...P(-.45, -.95)); x.quadraticCurveTo(...P(-.2, -1.08), ...P(.15, -1.05)); x.stroke();   // a hair shine
  } else if (o.hair === 'quiff' || o.hair === 'short') {
    const tall = o.hair === 'quiff' ? .55 : .2;
    x.beginPath(); x.moveTo(...P(-.92, -.05)); x.quadraticCurveTo(...P(-1.0, -.9 - tall * .4), ...P(-.3, -1.05 - tall)); x.quadraticCurveTo(...P(.4, -1.2 - tall), ...P(.85, -.8 - tall * .3));
    x.quadraticCurveTo(...P(1.02, -.45), ...P(.9, -.05)); x.quadraticCurveTo(...P(.75, -.45), ...P(.4, -.48)); x.quadraticCurveTo(...P(-.1, -.4), ...P(-.5, -.5)); x.quadraticCurveTo(...P(-.8, -.4), ...P(-.92, -.05)); x.closePath(); inked(x, hc, lw);
  } else if (o.hair === 'long' || o.hair === 'bob') {
    x.beginPath(); x.moveTo(...P(-.92, .1)); x.quadraticCurveTo(...P(-1.0, -1.05), ...P(.05, -1.08)); x.quadraticCurveTo(...P(1.0, -1.05), ...P(.92, .1)); x.quadraticCurveTo(...P(.7, -.5), ...P(.1, -.5)); x.quadraticCurveTo(...P(-.3, -.38), ...P(-.6, -.62)); x.quadraticCurveTo(...P(-.85, -.3), ...P(-.92, .1)); x.closePath(); inked(x, hc, lw);
    x.lineWidth = lw * .7; x.strokeStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.arc(cx - r * .1, cy - r * .5, r * .55, -2.6, -1.8); x.stroke();
  } else if (o.hair === 'bun') {
    x.beginPath(); x.moveTo(...P(-.9, -.1)); x.quadraticCurveTo(...P(-.95, -1.0), ...P(0, -1.05)); x.quadraticCurveTo(...P(.95, -1.0), ...P(.9, -.1)); x.quadraticCurveTo(...P(.5, -.6), ...P(0, -.62)); x.quadraticCurveTo(...P(-.5, -.6), ...P(-.9, -.1)); x.closePath(); inked(x, hc, lw);
  } else if (o.hair === 'curly') { for (let i = 0; i < 8; i++) { const a = Math.PI * (1.0 + i * .143); ell(x, cx + Math.cos(a) * r * .9, cy + Math.sin(a) * r * .92, r * .3, r * .3, hc, lw * .8); } }
  if (o.earrings) for (const s of [-1, 1]) { x.lineWidth = r * .06; x.strokeStyle = o.earrings; x.beginPath(); x.arc(cx + s * r * .86, cy + r * .42, r * .13, 0, 7); x.stroke(); }
}
/** A whole flat person. o: head opts plus body (colour), kind 'hoodie' | 'tee' | 'dress' | 'shirt' | 'tank', pattern (stripe colour), hood, strings,
 *  arms [[[hx, hy], [ex, ey]?], [...]] (left, right; elbow optional), legs [[fx, fy], [fx, fy]] or null (hidden), r = head half-height. */
function person(x, o) {
  const { r } = o, cx = o.x, cy = o.y, bw = r * 1.3, bh = r * 1.6, by = cy + r * .86, lw = r * .11;
  const sh = [[cx - bw * .4, by + bh * .2], [cx + bw * .4, by + bh * .2]], hip = [[cx - bw * .22, by + bh * .92], [cx + bw * .22, by + bh * .92]];
  if (o.legs) o.legs.forEach((f, i) => { limb(x, [hip[i], f], lw); ell(x, f[0] + (i ? 1 : -1) * r * .1, f[1], r * .22, r * .12, INK, 0); });
  const body = o.body || '#3c7be0';
  if (o.kind === 'dress') { x.beginPath(); x.moveTo(cx - bw * .42, by + r * .1); x.quadraticCurveTo(cx - bw * .5, by + bh * .5, cx - bw * .72, by + bh * 1.05); x.lineTo(cx + bw * .72, by + bh * 1.05); x.quadraticCurveTo(cx + bw * .5, by + bh * .5, cx + bw * .42, by + r * .1); x.quadraticCurveTo(cx, by - r * .1, cx - bw * .42, by + r * .1); x.closePath(); inked(x, body, lw); }
  else { x.beginPath(); x.roundRect(cx - bw / 2, by, bw, bh, bw * .46); inked(x, body, lw); }
  x.save(); x.beginPath(); if (o.kind === 'dress') { x.rect(cx - bw, by, bw * 2, bh * 1.1); } else x.roundRect(cx - bw / 2, by, bw, bh, bw * .46); x.clip();
  if (o.pattern) { x.fillStyle = o.pattern; for (let i = 0; i < 6; i++) x.fillRect(cx - bw, by + bh * (.12 + i * .18), bw * 2, bh * .06); }
  if (o.kind === 'shirt') { x.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { x.beginPath(); x.arc(cx - bw / 2 + i * bw / 5, by + j * bh / 5, r * .06, 0, 7); x.fill(); } }
  if (o.kind === 'hoodie') { x.fillStyle = 'rgba(0,0,0,.12)'; x.beginPath(); x.roundRect(cx - bw * .3, by + bh * .55, bw * .6, bh * .25, r * .1); x.fill(); }
  x.fillStyle = 'rgba(30,18,40,.16)'; x.fillRect(cx + bw * .18, by, bw, bh * 1.2);   // the drawn shade on the side away from the key
  x.restore();
  if (o.kind === 'hoodie') { ell(x, cx, by + r * .08, bw * .46, r * .24, o.hood || '#ef7d2a', lw * .8); ell(x, cx, by + r * .08, bw * .28, r * .12, '#c95d18', 0);
    for (const s of [-1, 1]) limb(x, [[cx + s * r * .16, by + r * .16], [cx + s * r * .2, by + r * .7]], r * .07, o.strings || '#f6f2e8'); }
  if (o.necklace) { x.lineWidth = r * .06; x.strokeStyle = o.necklace; x.beginPath(); x.arc(cx, by - r * .1, r * .32, .3, Math.PI - .3); x.stroke(); }
  const arms = o.arms || [[[cx - bw * .7, by + bh * .9]], [[cx + bw * .7, by + bh * .9]]];
  arms.forEach((a, i) => { if (!a) return; const [h, e] = a; limb(x, e ? [sh[i], e, h] : [sh[i], h], lw); ell(x, h[0], h[1], r * .2, r * .2, INK, 0); });
  head(x, cx, cy, r, o);
}

// ---------- the red convertible (side view, nose to the RIGHT) ----------
function convertible(x, cx, gy, L, t, driver) {
  const s = L / 320; x.save(); x.translate(cx, gy); x.scale(s, s); const lw = 6;
  const bob = Math.sin(t * 22) * 1.5;
  x.fillStyle = 'rgba(30,20,40,.3)'; x.beginPath(); x.ellipse(0, 4, 170, 14, 0, 0, 7); x.fill();   // its shadow on the road
  x.translate(0, bob);
  // the driver sits in the cockpit (behind the windshield), drawn before the body so the door hides his legs
  if (driver) driver(x);
  // body
  x.beginPath(); x.moveTo(-160, -36); x.quadraticCurveTo(-164, -74, -128, -78); x.lineTo(-40, -82); x.quadraticCurveTo(10, -84, 40, -80); x.lineTo(110, -74);
  x.quadraticCurveTo(160, -70, 164, -44); x.quadraticCurveTo(166, -22, 146, -20); x.lineTo(-142, -20); x.quadraticCurveTo(-162, -20, -160, -36); x.closePath(); inked(x, '#e0352d', lw);
  x.save(); x.clip(); x.fillStyle = '#b8242a'; x.fillRect(-170, -40, 340, 24); x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.moveTo(-130, -72); x.quadraticCurveTo(0, -80, 120, -66); x.lineTo(120, -62); x.quadraticCurveTo(0, -74, -130, -66); x.closePath(); x.fill(); x.restore();
  limb(x, [[-140, -50], [140, -48]], 3, '#ffffff');                                              // chrome side line
  limb(x, [[-40, -82], [-40, -24]], 3, '#8a1a22'); ell(x, -60, -56, 8, 3, '#d9dce6', 2);            // door seam and handle
  poly(x, [[20, -80], [52, -124], [62, -122], [36, -80]], 'rgba(191,230,242,.75)', 5);              // windshield, raked back
  ell(x, 156, -54, 7, 9, '#ffe36a', 3); x.fillStyle = 'rgba(255,240,170,.5)'; x.beginPath(); x.moveTo(160, -58); x.lineTo(230, -78); x.lineTo(230, -30); x.lineTo(160, -50); x.fill();   // headlight beam
  rr(x, -164, -64, 10, 14, 3, '#ff5a4a', 3);                                                         // tail light
  // wheels with spinning spokes
  for (const wx of [-100, 104]) { ell(x, wx, -20, 30, 30, '#221a2c', lw); ell(x, wx, -20, 15, 15, '#d9dce6', 4);
    x.save(); x.translate(wx, -20); x.rotate(t * 30); x.lineWidth = 3; x.strokeStyle = '#7a7f96'; for (let i = 0; i < 5; i++) { x.rotate(Math.PI * 2 / 5); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, 13); x.stroke(); } x.restore(); }
  // exhaust puffs behind
  for (let i = 0; i < 3; i++) { const q = (t * 2.5 + i / 3) % 1; x.globalAlpha = .7 * (1 - q); ell(x, -170 - q * 120, -26 - q * 20, 8 + q * 18, 6 + q * 14, '#ffffff', 0); } x.globalAlpha = 1;
  x.restore();
}

/** Thought-cloud picture: the car. 800 x 520, t = seconds since it appeared. */
export function paintCarDream(x, t, W = 800, H = 520) {
  // golden-hour coast: sky, sun, sea, a far headland, palms whipping past, the road
  x.fillStyle = grad(x, 0, H * .62, ['#2f7fe8', '#6fb8ff', '#ffd2a0']); x.fillRect(0, 0, W, H);
  x.save(); x.globalAlpha = .35; x.translate(640, 90); x.rotate(t * .25); for (let i = 0; i < 12; i++) { x.rotate(Math.PI / 6); x.fillStyle = '#fff4c0'; x.beginPath(); x.moveTo(0, 0); x.lineTo(-24, 420); x.lineTo(24, 420); x.fill(); } x.restore();
  ell(x, 640, 90, 46, 46, '#fff1a0', 6); ell(x, 640, 90, 30, 30, '#ffe066', 0);
  for (const [a, b, s] of [[120, 70, 1], [360, 120, .7]]) { const dx = (-t * 30 * s) % 900; for (const [px, py, pr] of [[0, 0, 26], [30, -10, 32], [64, 2, 24]]) ell(x, ((a + dx + px + 900) % 900) - 50, b + py * s, pr * s, pr * s * .8, '#ffffff', 0); }
  x.fillStyle = '#9a6ad0'; x.beginPath(); x.moveTo(0, 300); x.quadraticCurveTo(120, 230, 260, 290); x.lineTo(260, 330); x.lineTo(0, 330); x.fill();   // headland
  x.fillStyle = grad(x, 290, 340, ['#2a9ee0', '#1f6fd0']); x.fillRect(0, 300, W, 40);   // the sea
  x.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 9; i++) { const sx = ((i * 97 - t * 60) % W + W) % W; x.fillRect(sx, 312 + (i % 3) * 8, 26, 3); }
  x.fillStyle = '#e8c48a'; x.fillRect(0, 336, W, 30); x.fillStyle = '#c99a5a'; x.fillRect(0, 360, W, 8);   // sand verge
  // palms (parallax, fast)
  for (let i = 0; i < 4; i++) { const px = ((i * 260 - t * 520) % 1040 + 1040) % 1040 - 120, base = 372;
    limb(x, [[px, base], [px + 8, base - 70], [px + 22, base - 140]], 14, INK); limb(x, [[px, base], [px + 8, base - 70], [px + 22, base - 140]], 8, '#a0683a');
    for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * .55 + Math.sin(t * 6 + k) * .08; x.save(); x.translate(px + 22, base - 140); x.rotate(a); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(40, -18, 78, 6); x.quadraticCurveTo(40, 4, 0, 0); inked(x, '#2fae5a', 4); x.restore(); } }
  // road
  x.fillStyle = '#4a4458'; x.fillRect(0, 366, W, H - 366); x.fillStyle = '#5a5470'; x.fillRect(0, 366, W, 10);
  x.fillStyle = '#ffd23f'; for (let i = 0; i < 8; i++) { const dx = ((i * 140 - t * 900) % 1120 + 1120) % 1120 - 160; x.fillRect(dx, 452, 80, 9); }
  // speed lines
  x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 5; x.lineCap = 'round'; for (let i = 0; i < 6; i++) { const yy = 150 + i * 42, xx = ((i * 211 - t * 700) % 900 + 900) % 900 - 100; x.beginPath(); x.moveTo(xx, yy); x.lineTo(xx + 70 + (i % 3) * 30, yy); x.stroke(); }
  // the car and Ethan in it
  const carX = 400 + Math.sin(t * 1.3) * 10;
  convertible(x, carX, 448, 430, t, (c) => {
    const wave = Math.sin(t * 7) * 10;
    person(c, { x: 14, y: -146, r: 40, ...ETHAN, kind: 'hoodie', shades: true, face: 'grin', blow: .9, legs: null,
      arms: [[[-46, -228 + wave], [-58, -170]], [[68, -96], [52, -98]]] });   // left arm up waving, right hand on the wheel
    limb(c, [[52, -110], [60, -88]], 7, INK); ell(c, 56, -100, 14, 14, null, 5);                 // the wheel
  });
  // bills flying out behind
  const r = prng(4);
  for (let i = 0; i < 9; i++) { const ph = r(), sp = .6 + r() * .6, q = (t * sp + ph) % 1, bx = carX - 30 - q * 520, by = 260 - Math.sin(q * Math.PI) * 120 + r() * 60;
    x.save(); x.translate(bx, by); x.rotate(t * 5 + i); x.scale(Math.cos(t * 7 + i) * .3 + .8, 1); rr(x, -22, -12, 44, 24, 3, '#6fcf6a', 3); x.fillStyle = '#2f7a3a'; x.font = '900 18px Helvetica, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('$', 0, 1); x.restore(); }
}

// ---------- the yacht ----------
/** Side view, bow to the RIGHT. cx = midships, wy = waterline, L = length. dancers: [{...person opts, dx, phase}] on the top deck. */
function yacht(x, cx, wy, L, t, o = {}) {
  const s = L / 600; x.save(); x.translate(cx, wy); x.scale(s, s); const lw = 6 / Math.max(.6, s);
  const bob = Math.sin(t * 1.6) * 3; x.translate(0, bob); x.rotate(Math.sin(t * 1.2) * .006);
  // wake and bow spray
  x.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 6; i++) { const q = (t * .8 + i / 6) % 1; x.globalAlpha = .8 * (1 - q); ell(x, -300 - q * 220, 6 + q * 6, 30 + q * 40, 6 + q * 4, '#ffffff', 0); } x.globalAlpha = 1;
  for (let i = 0; i < 4; i++) { const q = (t * 1.6 + i / 4) % 1; x.globalAlpha = 1 - q; ell(x, 300 + q * 40, -10 - q * 26, 10 + q * 8, 8 + q * 6, '#ffffff', 0); } x.globalAlpha = 1;
  // hull: a long sleek white wedge, navy boot stripe, a gold pinstripe, portholes
  x.beginPath(); x.moveTo(-300, -70); x.lineTo(250, -78); x.quadraticCurveTo(320, -80, 340, -66); x.quadraticCurveTo(300, -10, 240, 10); x.lineTo(-270, 10); x.quadraticCurveTo(-298, 0, -300, -70); x.closePath(); inked(x, '#fbfbff', lw);
  x.save(); x.clip(); x.fillStyle = '#1c2a6a'; x.fillRect(-320, -6, 680, 30); x.fillStyle = '#e6c25a'; x.fillRect(-320, -14, 680, 5); x.fillStyle = 'rgba(160,170,210,.35)'; x.fillRect(-320, -40, 680, 26); x.restore();
  for (let i = 0; i < 9; i++) ell(x, -220 + i * 50, -42, 7, 7, '#6fc8ff', 3);
  // main deck cabin with a long dark window band
  x.beginPath(); x.moveTo(-250, -70); x.lineTo(-250, -138); x.lineTo(150, -138); x.quadraticCurveTo(210, -134, 240, -76); x.closePath(); inked(x, '#ffffff', lw);
  x.beginPath(); x.moveTo(-230, -88); x.lineTo(-230, -120); x.lineTo(140, -120); x.quadraticCurveTo(178, -116, 196, -88); x.closePath(); inked(x, '#26337e', lw * .7);
  x.save(); x.clip(); x.fillStyle = 'rgba(255,200,120,.75)'; for (let i = 0; i < 7; i++) x.fillRect(-214 + i * 56, -114, 30, 22); x.fillStyle = 'rgba(255,255,255,.45)'; x.beginPath(); x.moveTo(-180, -120); x.lineTo(-140, -120); x.lineTo(-170, -88); x.lineTo(-210, -88); x.fill(); x.restore();
  // upper deck: the party deck with a glass rail, a radar arch
  x.beginPath(); x.moveTo(-200, -138); x.lineTo(-200, -176); x.lineTo(60, -176); x.quadraticCurveTo(110, -172, 130, -138); x.closePath(); inked(x, '#ffffff', lw);
  x.beginPath(); x.moveTo(-180, -146); x.lineTo(-180, -166); x.lineTo(56, -166); x.quadraticCurveTo(86, -162, 100, -146); x.closePath(); inked(x, '#26337e', lw * .6);
  limb(x, [[-40, -176], [-20, -232], [40, -232], [70, -176]], 10, INK); limb(x, [[-40, -176], [-20, -232], [40, -232], [70, -176]], 5, '#e9ecf6');   // the arch
  ell(x, 10, -238, 14, 6, '#e9ecf6', 4);
  // string lights from the arch to the bow and the stern
  const bulbs = (pts, n, ph) => { x.lineWidth = 2; x.strokeStyle = INK; x.beginPath(); x.moveTo(...pts[0]); x.quadraticCurveTo(...pts[1], ...pts[2]); x.stroke();
    for (let i = 1; i < n; i++) { const u = i / n, px = (1 - u) ** 2 * pts[0][0] + 2 * u * (1 - u) * pts[1][0] + u * u * pts[2][0], py = (1 - u) ** 2 * pts[0][1] + 2 * u * (1 - u) * pts[1][1] + u * u * pts[2][1];
      const on = .6 + .4 * Math.sin(t * 6 + i * 1.7 + ph); x.fillStyle = `rgba(255,220,120,${.35 * on})`; x.beginPath(); x.arc(px, py + 6, 11, 0, 7); x.fill(); ell(x, px, py + 6, 5, 6, ['#fff1a0', '#ff8ac0', '#8ff0ff'][i % 3], 2); } };
  bulbs([[10, -232], [180, -170], [330, -84]], 9, 0); bulbs([[10, -232], [-160, -180], [-290, -76]], 9, 2);
  // the party on the upper deck (people stand on y -176)
  for (const d of o.dancers || []) { const b = Math.abs(Math.sin(t * 5.2 + (d.phase || 0))) * 8, sway = Math.sin(t * 2.6 + (d.phase || 0)) * 6;
    const hy = -176 - (d.r || 26) * 3.2 - b, arms = d.up ? [[[d.dx - 30 + sway, hy - 30]], [[d.dx + 30 + sway, hy - 34]]] : [[[d.dx - 34, hy + 10 - b]], [[d.dx + 36, hy - 18]]];
    person(x, { r: 26, ...d, x: d.dx + sway * .4, y: hy, arms, legs: [[d.dx - 10, -176], [d.dx + 12, -176]] }); }
  x.restore();
}
const SUNSET = ['#3a1a7a', '#a02a8a', '#ff4f8a', '#ff9a4a', '#ffd06a'];
function sunsetSea(x, W, H, horizon, t, sunX) {
  x.fillStyle = grad(x, 0, horizon, SUNSET); x.fillRect(0, 0, W, horizon);
  for (const [a, b, s] of [[90, horizon * .3, 1], [W - 160, horizon * .18, .8], [W * .45, horizon * .5, .6]]) { x.fillStyle = 'rgba(255,170,190,.85)'; for (const [px, py, pr] of [[0, 0, 30], [36, -10, 36], [74, 2, 26], [110, 6, 18]]) { x.beginPath(); x.ellipse(a + px * s, b + py * s, pr * s, pr * s * .5, 0, 0, 7); x.fill(); } }
  // the sun, half set, with stripes
  x.save(); x.beginPath(); x.rect(0, 0, W, horizon); x.clip(); ell(x, sunX, horizon, 70, 70, '#ffe36a', 0); x.fillStyle = '#ff9a4a'; for (let i = 0; i < 4; i++) x.fillRect(sunX - 80, horizon - 14 - i * 16, 160, 4 + i); x.restore();
  // birds
  x.strokeStyle = INK; x.lineWidth = 3; for (let i = 0; i < 3; i++) { const bx = ((i * 230 + t * 40) % (W + 100)) - 50, by = horizon * (.25 + i * .12); x.beginPath(); x.moveTo(bx - 12, by); x.quadraticCurveTo(bx - 6, by - 8, bx, by); x.quadraticCurveTo(bx + 6, by - 8, bx + 12, by); x.stroke(); }
  // the sea with the sun's reflection
  x.fillStyle = grad(x, horizon, H, ['#5a2a8a', '#2a3a9a', '#1a2a6a']); x.fillRect(0, horizon, W, H - horizon);
  for (let i = 0; i < 14; i++) { const yy = horizon + 6 + i * i * 1.6, w = 120 - i * 4 + Math.sin(t * 3 + i) * 16; x.fillStyle = `rgba(255,${190 - i * 6},110,${.85 - i * .05})`; x.fillRect(sunX - w / 2 + Math.sin(t * 2 + i * 1.3) * 10, yy, w, 4); }
  x.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 16; i++) { const sx = ((i * 131 - t * 20) % W + W) % W, sy = horizon + 20 + (i * 37) % (H - horizon - 20); x.fillRect(sx, sy, 20, 2); }
}
const CROWD = [
  { dx: -150, hair: 'long', hairColor: '#f2c94c', body: '#ff4f8a', kind: 'dress', face: 'whoop', lashes: true, earrings: '#ffd23f', phase: .4, up: true },
  { dx: -95, hair: 'quiff', hairColor: '#2a1a14', body: '#3fd0ff', kind: 'shirt', face: 'grin', phase: 1.6 },
  { dx: 95, hair: 'bob', hairColor: '#1e1a30', body: '#ffd23f', kind: 'dress', face: 'open', lashes: true, earrings: '#ffd23f', phase: 2.3, up: true },
  { dx: 150, hair: 'curly', hairColor: '#4a2a1a', body: '#7bd65a', kind: 'shirt', face: 'whoop', phase: .9 },
  { dx: -42, hair: 'bun', hairColor: '#b4442a', body: '#b48ae0', kind: 'dress', face: 'grin', lashes: true, phase: 3.1, up: true, r: 24 },
  { dx: 44, hair: 'long', hairColor: '#6a3d22', body: '#ff8a3c', kind: 'dress', face: 'whoop', lashes: true, earrings: '#ffffff', phase: 1.1, r: 24 },
];
/** Thought-cloud picture: the yacht party at sunset. 800 x 520. */
export function paintYachtDream(x, t, W = 800, H = 520) {
  sunsetSea(x, W, H, 300, t, 600);
  // Ethan in the middle of the deck, bigger, sunglasses, arms up; the crowd dancing round him
  yacht(x, 400, 410, 560, t, { dancers: [...CROWD, { dx: 0, r: 32, ...ETHAN, kind: 'hoodie', shades: true, face: 'grin', phase: 0, up: true }] });
  // confetti
  const r = prng(3), C = ['#ff4f7a', '#ffd23f', '#3fd0ff', '#7bd65a', '#b48ae0', '#ffffff']; for (let i = 0; i < 46; i++) { const px = r() * W, sp = 50 + r() * 70, py = (r() * H + t * sp) % (H + 20) - 10;
    x.save(); x.translate(px + Math.sin(t * 3 + i) * 10, py); x.rotate(t * 4 + i); x.fillStyle = C[i % C.length]; x.fillRect(-6, -3, 12, 6); x.restore(); }
  for (let i = 0; i < 6; i++) { const k = (t * .9 + i / 6) % 1; star4(x, 200 + i * 80, 120 + Math.sin(i * 2.1) * 50, 12 * Math.sin(k * Math.PI), '#ffffff'); }
}

/** Story photo 'ethan-yacht' (600 x 1080): his selfie on the yacht deck at sunset, peace sign, the party behind him. */
export function paintYachtStory(x, W = 600, H = 1080) {
  const t = 0;
  sunsetSea(x, W, H, 560, t, 420);
  // a second yacht far off, the marina lights on the far shore
  x.fillStyle = '#2a1a5a'; x.fillRect(0, 548, W, 12); x.fillStyle = '#ffd98a'; for (let i = 0; i < 30; i++) x.fillRect(i * 21 + 4, 550 + (i % 3) * 3, 6, 4);
  yacht(x, 120, 600, 220, .7, {});
  // the deck he is standing on: teak boards and a glass rail, close
  x.fillStyle = grad(x, 760, H, ['#c98a52', '#9a5e34']); x.fillRect(0, 760, W, H - 760); x.strokeStyle = 'rgba(60,30,20,.45)'; x.lineWidth = 3; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(i * 90 - 200, H); x.lineTo(W / 2 + (i - 4) * 30, 760); x.stroke(); }
  x.fillStyle = 'rgba(160,220,255,.25)'; x.fillRect(0, 640, W, 120); limb(x, [[0, 640], [W, 640]], 10, INK); limb(x, [[0, 640], [W, 640]], 5, '#e9ecf6'); for (let i = 0; i < 6; i++) limb(x, [[i * 120 + 20, 640], [i * 120 + 20, 760]], 6, '#e9ecf6');
  // the party behind him, dancing (smaller, on the deck behind the rail)
  const party = [{ x: 70, hair: 'long', hairColor: '#f2c94c', body: '#ff4f8a', kind: 'dress', face: 'whoop', lashes: true }, { x: 170, hair: 'quiff', hairColor: '#2a1a14', body: '#3fd0ff', kind: 'shirt', face: 'grin' },
    { x: 470, hair: 'bob', hairColor: '#1e1a30', body: '#ffd23f', kind: 'dress', face: 'open', lashes: true }, { x: 545, hair: 'curly', hairColor: '#4a2a1a', body: '#7bd65a', kind: 'shirt', face: 'whoop' }];
  party.forEach((p, i) => person(x, { ...p, y: 600 - (i % 2) * 14, r: 34, arms: [[[p.x - 40, 540 - (i % 2) * 20]], [[p.x + 42, 534]]], legs: null }));
  // string lights across the top of the frame
  x.lineWidth = 3; x.strokeStyle = INK; x.beginPath(); x.moveTo(-10, 120); x.quadraticCurveTo(300, 260, 610, 110); x.stroke();
  for (let i = 1; i < 12; i++) { const u = i / 12, px = (1 - u) ** 2 * -10 + 2 * u * (1 - u) * 300 + u * u * 610, py = (1 - u) ** 2 * 120 + 2 * u * (1 - u) * 260 + u * u * 110;
    x.fillStyle = 'rgba(255,220,120,.35)'; x.beginPath(); x.arc(px, py + 12, 18, 0, 7); x.fill(); ell(x, px, py + 12, 8, 10, ['#fff1a0', '#ff8ac0', '#8ff0ff'][i % 3], 3); }
  // Ethan, big, selfie: sunglasses, a huge grin, peace sign
  const cx = 300, cy = 780, r = 118;
  person(x, { x: cx, y: cy, r, ...ETHAN, kind: 'hoodie', shades: true, face: 'grin', legs: null, arms: [[[cx - r * 1.5, cy + r * 2.6]], [[cx + r * 1.15, cy - r * .15], [cx + r * 1.35, cy + r * 1.2]]] });
  // the peace sign: two fingers up from the raised fist
  const hx = cx + r * 1.15, hy = cy - r * .15;
  for (const a of [-.25, .2]) { x.save(); x.translate(hx, hy); x.rotate(a); x.beginPath(); x.roundRect(-r * .07, -r * .5, r * .14, r * .45, r * .07); inked(x, INK, 0); x.restore(); }
  // sparkles
  for (const [sx, sy, ss] of [[80, 330, 16], [520, 260, 12], [470, 420, 10]]) star4(x, sx, sy, ss, '#ffffff');
}

export const DREAMS = { car: paintCarDream, yacht: paintYachtDream };

// ---------- face-shades: black sunglasses worn on a flat head (attach to the head) ----------
register('face-shades', {
  kind: 'prop', tags: ['sunglasses', 'shades', 'glasses', 'rich', 'cool', 'rich-system', 'wearable'], aliases: ['sunglasses', 'shades'],
  desc: 'Black sunglasses worn over the eyes of a flat Rich System bean (Ethan on the yacht). Two rounded dark lenses that curve with the egg head, a bridge, thin arms back to the ears, a hard white glint and a pink sunset sheen on each lens. Attach to the head: { attach: { cast, hand: \'headPt\' }, at: [0, .03, 0] } (origin = the head centre; the lenses sit on the face surface at R .42). pop [t0, t1]: they drop onto the face from above.',
  opts: { color: 'lens colour (0x17121f)', frame: 'frame colour (0x17121f)', size: 'scale (1)', glint: 'false = no glint', drop: '[t0, t1] seconds: they slide down onto the face from above the head (null = on)' },
  build: ({ color = 0x17121f, frame = 0x17121f, size = 1, glint = true, drop = null } = {}) => {
    const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner); inner.scale.setScalar(size);
    const R = .432, lens = toon(color), fr = toon(frame);
    for (const s of [-1, 1]) {
      const a = s * .37, piv = new THREE.Group(); piv.rotation.y = a; piv.rotation.x = -.06; inner.add(piv);
      const shape = new THREE.Shape(), w = .1, h = .068; shape.moveTo(-w, h * .2); shape.quadraticCurveTo(-w, h, -w * .3, h); shape.lineTo(w * .7, h); shape.quadraticCurveTo(w, h, w, h * .1); shape.quadraticCurveTo(w * .9, -h, 0, -h * 1.05); shape.quadraticCurveTo(-w * .95, -h, -w, h * .2);
      const m = put(piv, new THREE.ExtrudeGeometry(shape, { depth: .01, bevelEnabled: true, bevelSize: .005, bevelThickness: .005, bevelSegments: 2 }), lens, { z: R - .004, x: 0 }); m.scale.x = s;
      if (glint) { put(piv, new THREE.PlaneGeometry(.05, .012), glow(0xffffff), { x: -s * .035, y: .03, z: R + .018, rz: s * .5, noInk: true, shadow: false }); put(piv, new THREE.PlaneGeometry(.035, .009), glow(0xff9ac8), { x: s * .04, y: -.035, z: R + .018, rz: s * .5, noInk: true, shadow: false }); }
      put(piv, G.box(.01, .012, .3), fr, { x: s * .1, y: .045, z: R - .15, ry: s * -.1 });   // arm back to the ear
    }
    put(inner, G.box(.06, .014, .014), fr, { y: .05, z: R + .006 });   // bridge
    if (drop) g.userData.update = (sec) => { const k = Math.max(0, Math.min(1, (sec - drop[0]) / Math.max(.001, drop[1] - drop[0]))); const e = 1 - Math.pow(1 - k, 3); inner.position.y = (1 - e) * .5; inner.visible = sec >= drop[0] - .001 || k > 0; };
    return g;
  },
});
