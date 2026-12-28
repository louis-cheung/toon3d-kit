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

// =====================================================================================================================
// twoyachts: the marina at sunset, two yachts side by side, Ethan on the dock pointing at both
// =====================================================================================================================
function goldText(x, s, cx, cy, px) { x.font = `900 ${px}px Georgia, serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = px * .16; x.strokeStyle = INK; x.strokeText(s, cx, cy); x.fillStyle = '#ffd23f'; x.fillText(s, cx, cy); }
export function paintTwoYachts(x, t, W = 800, H = 520) {
  sunsetSea(x, W, H, 250, t, 400);
  // the far shore: marina lights
  x.fillStyle = '#2a1a5a'; x.fillRect(0, 242, W, 10); x.fillStyle = '#ffd98a'; for (let i = 0; i < 40; i++) x.fillRect(i * 20 + 4, 244 + (i % 3) * 2, 5, 3);
  // the two yachts, moored, bows to the right; the left one has a few guests on the deck
  const guests = [{ dx: -90, hair: 'long', hairColor: '#f2c94c', body: '#ff4f8a', kind: 'dress', face: 'whoop', lashes: true, phase: .4, up: true }, { dx: 60, hair: 'bob', hairColor: '#1e1a30', body: '#3fd0ff', kind: 'dress', face: 'open', lashes: true, phase: 1.9 }];
  yacht(x, 205, 372, 330, t * .6, { dancers: guests });
  yacht(x, 590, 380, 350, t * .6 + 1.3, {});
  goldText(x, 'I', 120, 352, 34); goldText(x, 'II', 505, 360, 34);
  // the dock: teak planks across the bottom, two pilings, a rope
  x.fillStyle = grad(x, 418, H, ['#c98a52', '#8a522c']); x.beginPath(); x.moveTo(0, 430); x.lineTo(W, 418); x.lineTo(W, H); x.lineTo(0, H); x.closePath(); x.fill();
  x.strokeStyle = 'rgba(60,30,20,.5)'; x.lineWidth = 3; for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(i * 72, 428 - i); x.lineTo(i * 72 - 40, H); x.stroke(); }
  limb(x, [[0, 430], [W, 418]], 6, INK);
  for (const px of [60, 740]) { rr(x, px - 14, 360, 28, 80, 6, '#7a4a2a', 5); ell(x, px, 360, 14, 5, '#9a6a3a', 4); }
  x.lineWidth = 4; x.strokeStyle = '#f2e6c8'; x.beginPath(); x.moveTo(60, 380); x.quadraticCurveTo(110, 400, 150, 372); x.stroke(); x.beginPath(); x.moveTo(740, 380); x.quadraticCurveTo(700, 402, 660, 378); x.stroke();
  // Ethan on the dock, sunglasses and a grin, an arm out to each yacht (a little bob)
  const b = Math.sin(t * 3) * 3, cx = 400, cy = 318 + b, r = 40;
  person(x, { x: cx, y: cy, r, ...ETHAN, kind: 'hoodie', shades: true, face: 'grin', arms: [[[cx - r * 2.2, cy + r * .9], [cx - r * 1.2, cy + r * 1.3]], [[cx + r * 2.2, cy + r * .7], [cx + r * 1.2, cy + r * 1.2]]], legs: [[cx - r * .3, cy + r * 3.15], [cx + r * .3, cy + r * 3.15]] });
  for (let i = 0; i < 6; i++) { const k = (t * .9 + i / 6) % 1; star4(x, 90 + i * 125, 90 + Math.sin(i * 2.1) * 40, 12 * Math.sin(k * Math.PI), '#ffffff'); }
}

// =====================================================================================================================
// toast: Mom's kitchen, the two of them clinking mugs over the gold bottle
// =====================================================================================================================
const MOM = { hair: 'bun', hairColor: '#8a7a6e', body: '#d9663a' };
function glasses(x, cx, cy, r) { const ey = cy + r * .02; x.lineWidth = r * .07; x.strokeStyle = '#7a4a24'; for (const s of [-1, 1]) { x.beginPath(); x.arc(cx + s * r * .3, ey, r * .2, 0, 7); x.stroke(); }
  x.beginPath(); x.moveTo(cx - r * .1, ey); x.lineTo(cx + r * .1, ey); x.stroke(); x.fillStyle = 'rgba(255,255,255,.35)'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(cx + s * r * .3 - r * .07, ey - r * .07, r * .06, r * .03, -.6, 0, 7); x.fill(); } }
function mug(x, cx, cy, s, body, rot = 0) { x.save(); x.translate(cx, cy); x.rotate(rot); rr(x, -18 * s, -22 * s, 36 * s, 44 * s, 6 * s, body, 4); x.lineWidth = 6 * s; x.strokeStyle = INK; x.beginPath(); x.arc(20 * s, 0, 9 * s, -1.4, 1.4); x.stroke();
  ell(x, 0, -22 * s, 18 * s, 5 * s, '#ffe08a', 3); x.restore(); }
function bottle(x, cx, by, s, t) { x.save(); x.translate(cx, by); x.scale(s, s);
  x.beginPath(); x.moveTo(-26, 0); x.lineTo(-26, -96); x.quadraticCurveTo(-26, -124, -10, -138); x.lineTo(-10, -178); x.lineTo(10, -178); x.lineTo(10, -138); x.quadraticCurveTo(26, -124, 26, -96); x.lineTo(26, 0); x.closePath(); inked(x, '#1f5a3a', 5);
  rr(x, -12, -186, 24, 30, 4, '#ffd23f', 4); rr(x, -22, -84, 44, 50, 4, '#fbf2dc', 4); x.fillStyle = '#c0392b'; x.font = '900 11px Georgia, serif'; x.textAlign = 'center'; x.fillText('ROYAL', 0, -66); x.fillText('RESERVE', 0, -52);
  x.fillStyle = '#ffd23f'; x.beginPath(); x.moveTo(-8, -80); x.lineTo(-4, -74); x.lineTo(0, -80); x.lineTo(4, -74); x.lineTo(8, -80); x.lineTo(8, -72); x.lineTo(-8, -72); x.closePath(); x.fill();
  x.fillStyle = 'rgba(255,255,255,.6)'; x.fillRect(-18, -120, 5, 100);
  for (let i = 0; i < 5; i++) { const k = (t * 1.2 + i / 5) % 1; x.globalAlpha = 1 - k; ell(x, Math.sin(i * 2 + t * 3) * 8, -190 - k * 60, 4 + k * 6, 4 + k * 6, '#fff6c8', 0); } x.globalAlpha = 1;
  x.restore(); }
export function paintToast(x, t, W = 800, H = 520) {
  // the wall: warm cream wallpaper with little red sprigs, a window onto the night on the left, the fridge edge on the right
  x.fillStyle = grad(x, 0, H, ['#ffe2b8', '#f6c890']); x.fillRect(0, 0, W, H);
  x.fillStyle = 'rgba(200,80,60,.35)'; for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) { const px = i * 96 + (j % 2) * 48 + 20, py = j * 80 + 30; x.beginPath(); x.ellipse(px, py, 5, 8, .4, 0, 7); x.fill(); }
  rr(x, 40, 70, 150, 130, 6, '#2a3a7a', 6); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(150, 104, 16, 0, 7); x.fill(); limb(x, [[115, 70], [115, 200]], 5); limb(x, [[40, 135], [190, 135]], 5);
  rr(x, 690, 40, 140, 380, 18, '#f6ead2', 6); x.fillStyle = '#e2463b'; x.fillRect(720, 120, 30, 22); x.fillStyle = '#3f7aba'; x.fillRect(760, 160, 22, 30);
  // the pendant lamp and its warm cone
  limb(x, [[400, 0], [400, 40]], 4); x.fillStyle = 'rgba(255,220,140,.35)'; x.beginPath(); x.moveTo(370, 70); x.lineTo(430, 70); x.lineTo(620, 470); x.lineTo(180, 470); x.closePath(); x.fill();
  poly(x, [[350, 74], [450, 74], [425, 38], [375, 38]], '#e2463b', 5); ell(x, 400, 76, 22, 8, '#fff2b0', 3);
  // the two of them behind the table: Mom left, Ethan right, mugs clinking over the middle
  const b = Math.sin(t * 4) * 2, clink = Math.max(0, Math.sin(t * 2.4)) * 10;
  const mx = 270, my = 230 + b, ex = 530, eyy = 222 - b, r = 52;
  person(x, { x: mx, y: my, r, ...MOM, kind: 'tee', face: 'grin', happyEyes: true, legs: null, arms: [[[mx - r * .9, my + r * 2.6]], [[388 - clink, 196], [mx + r * 1.4, my + r * 1.6]]] });
  glasses(x, mx, my, r);
  person(x, { x: ex, y: eyy, r, ...ETHAN, body: '#f08a2a', kind: 'hoodie', hood: '#8a8f9a', face: 'grin', happyEyes: true, legs: null, arms: [[[412 + clink, 192], [ex - r * 1.4, eyy + r * 1.6]], [[ex + r * .9, eyy + r * 2.6]]] });
  mug(x, 388 - clink, 180, 1.1, '#f6efe0', -.15); x.fillStyle = '#e2463b'; x.font = '900 13px Helvetica, Arial'; x.textAlign = 'center'; x.fillText('#1 MOM', 386 - clink, 186);
  mug(x, 412 + clink, 176, 1.1, '#ffffff', .15); x.fillStyle = '#e2463b'; for (const [a, c] of [[-6, -6], [8, 4], [-2, 12]]) { x.beginPath(); x.arc(412 + clink + a, 176 + c, 3.5, 0, 7); x.fill(); }
  // the clink: a little burst and golden drops over the mugs
  const k = (t * 2.4 / Math.PI) % 1; if (k < .5) { x.globalAlpha = 1 - k * 2; for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * .45; star4(x, 400 + Math.cos(a) * (20 + k * 120), 150 + Math.sin(a) * (20 + k * 90), 10, '#fff1a0'); } x.globalAlpha = 1; }
  // the table: a red gingham cloth across the bottom, the bottle in the middle
  x.fillStyle = '#fbf6ea'; x.fillRect(0, 400, W, H - 400); x.fillStyle = 'rgba(226,70,59,.5)'; for (let i = 0; i < 20; i++) { x.fillRect(i * 44, 400, 20, H - 400); } for (let j = 0; j < 4; j++) x.fillRect(0, 410 + j * 30, W, 14);
  limb(x, [[0, 400], [W, 400]], 6);
  bottle(x, 400, 452, .9, t);
  for (let i = 0; i < 7; i++) { const q = (t * .9 + i / 7) % 1; star4(x, 120 + i * 95, 300 + Math.sin(i * 1.7) * 60, 14 * Math.sin(q * Math.PI), '#ffffff'); }
  // hearts floating up
  for (let i = 0; i < 3; i++) { const q = (t * .5 + i / 3) % 1; x.globalAlpha = 1 - q; x.fillStyle = '#ff5a7a'; const hx = 300 + i * 100, hy = 140 - q * 110, s = 12; x.beginPath(); x.moveTo(hx, hy + s); x.bezierCurveTo(hx - s * 1.6, hy, hx - s, hy - s * 1.2, hx, hy - s * .4); x.bezierCurveTo(hx + s, hy - s * 1.2, hx + s * 1.6, hy, hx, hy + s); x.fill(); } x.globalAlpha = 1;
}

addCloudPicture('twoyachts', paintTwoYachts);
addCloudPicture('toast', paintToast);
