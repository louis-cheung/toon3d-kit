// Small 2D extras for "Her Family Laughed At His $40 Engagement Ring" (2026-11-14), all drawn in code:
//   paintSpeedboat     the family group-chat photo: her husband waving from a speedboat, sailing off (phone-chat message photo: 'speedboat')
//   paintBeachAlone    the sister's story photo: alone on a beach, sunglasses, holding up a bare ring finger with a tan line (story photo: 'beach-alone')
//   paintDiamondAd     the retro 1980s diamond ad, "2 MONTHS' SALARY" (poster style: 'ad')
//   study-page         the study page sliding in, one line blurred out and a magnifier hovering over it
// No logos, no brand names, no real ad copy.
import { THREE, toon, toonGloss, glow, G, put, group, ctex } from '../core.js';
import { register } from '../registry.js';
const INK = '#241726', F = 'Helvetica, Arial';
function rr(x, X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }
function inked(x, fill, lw = 6) { if (fill) { x.fillStyle = fill; x.fill(); } if (lw) { x.lineWidth = lw; x.strokeStyle = INK; x.stroke(); } }
function ell(x, cx, cy, rx, ry, fill, lw = 6, rot = 0) { x.beginPath(); x.ellipse(cx, cy, Math.max(.1, rx), Math.max(.1, ry), rot, 0, Math.PI * 2); inked(x, fill, lw); }
function limb(x, pts, w, col = INK) { x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.lineWidth = w; x.strokeStyle = col; x.lineCap = 'round'; x.lineJoin = 'round'; x.stroke(); }
/** A flat bean head (white egg, plum ink) with simple hair and a face. hair: 'swoop' | 'long' | 'short'; face: 'grin' | 'smug' | 'calm'. */
function bean2D(x, cx, cy, r, o = {}) {
  const lw = Math.max(2, r * .09);
  if (o.hair === 'long') { rr(x, cx - r * 1.05, cy - r * 1.05, r * 2.1, r * 2.2, [r, r, r * .3, r * .3]); inked(x, o.hairColor || '#3a2418', lw); }
  ell(x, cx, cy, r * .9, r, '#fbf8f2', lw);
  if (o.hair === 'swoop' || o.hair === 'short') { x.beginPath(); x.moveTo(cx - r * .9, cy - r * .1); x.quadraticCurveTo(cx - r * 1.0, cy - r * 1.15, cx + r * .1, cy - r * 1.05); x.quadraticCurveTo(cx + r * .95, cy - r * 1.0, cx + r * .88, cy - r * .2);
    x.quadraticCurveTo(cx + r * .4, cy - r * .55, cx - r * .2, cy - r * .45); x.quadraticCurveTo(cx - r * .6, cy - r * .4, cx - r * .9, cy - r * .1); x.closePath(); inked(x, o.hairColor || '#5a3a24', lw); }
  if (o.hair === 'long') { x.beginPath(); x.moveTo(cx - r * .85, cy - r * .2); x.quadraticCurveTo(cx - r * .7, cy - r * 1.05, cx, cy - r * 1.02); x.quadraticCurveTo(cx + r * .7, cy - r * 1.05, cx + r * .85, cy - r * .2); x.quadraticCurveTo(cx + r * .3, cy - r * .7, cx - r * .85, cy - r * .2); inked(x, o.hairColor || '#3a2418', lw); }
  if (o.shades) { rr(x, cx - r * .66, cy - r * .2, r * .55, r * .32, r * .12); inked(x, '#1c1a2e', lw * .7); rr(x, cx + r * .1, cy - r * .2, r * .55, r * .32, r * .12); inked(x, '#1c1a2e', lw * .7); limb(x, [[cx - r * .11, cy - r * .1], [cx + r * .1, cy - r * .1]], lw * .6);
    x.fillStyle = 'rgba(255,255,255,.7)'; x.fillRect(cx - r * .55, cy - r * .15, r * .12, r * .06); x.fillRect(cx + r * .21, cy - r * .15, r * .12, r * .06); }
  else { for (const s of [-1, 1]) ell(x, cx + s * r * .3, cy + r * .02, r * .09, r * .12, INK, 0); }
  x.lineWidth = r * .07; x.strokeStyle = INK; x.beginPath();
  if (o.face === 'grin') { x.arc(cx, cy + r * .3, r * .3, .15 * Math.PI, .85 * Math.PI); x.stroke(); }
  else if (o.face === 'smug') { x.moveTo(cx - r * .16, cy + r * .44); x.quadraticCurveTo(cx + r * .06, cy + r * .54, cx + r * .22, cy + r * .36); x.stroke(); }
  else { x.moveTo(cx - r * .12, cy + r * .46); x.lineTo(cx + r * .12, cy + r * .46); x.stroke(); }
}

// ---------- the speedboat (a chat photo, w x h px, animated by sec) ----------
/** He went big: her husband waving from a speedboat, sailing off. Draws into x at (0, 0, w, h). sec drives the bob, the wave and the wake. */
export function paintSpeedboat(x, w, h, sec = 0) {
  x.save(); x.beginPath(); x.rect(0, 0, w, h); x.clip();
  const sky = x.createLinearGradient(0, 0, 0, h * .55); sky.addColorStop(0, '#5fb4f0'); sky.addColorStop(1, '#c8ecff'); x.fillStyle = sky; x.fillRect(0, 0, w, h * .55);
  ell(x, w * .82, h * .16, w * .07, w * .07, '#ffe27a', 0); for (const [cx, cy, s] of [[.2, .14, 1], [.55, .1, .7]]) { x.fillStyle = '#ffffff'; for (const [dx, dy, r] of [[0, 0, 22], [24, -8, 26], [50, 0, 20]]) { x.beginPath(); x.arc(w * cx + dx * s, h * cy + dy * s, r * s, 0, 7); x.fill(); } }
  x.fillStyle = '#5e9c55'; x.beginPath(); x.moveTo(0, h * .5); x.quadraticCurveTo(w * .15, h * .42, w * .32, h * .5); x.fill();   // a far island
  const sea = x.createLinearGradient(0, h * .5, 0, h); sea.addColorStop(0, '#2f8fcf'); sea.addColorStop(1, '#1a5a9a'); x.fillStyle = sea; x.fillRect(0, h * .5, w, h * .5);
  x.strokeStyle = 'rgba(255,255,255,.45)'; x.lineWidth = 4; for (let i = 0; i < 7; i++) { const yy = h * (.58 + i * .06), off = (sec * 40 + i * 37) % 80; x.beginPath(); for (let X = -off; X < w; X += 80) { x.moveTo(X, yy); x.quadraticCurveTo(X + 20, yy - 6, X + 40, yy); } x.stroke(); }
  // the boat: sailing right, bobbing
  const bx = w * .38 + Math.sin(sec * .8) * 6, by = h * .7 + Math.sin(sec * 3.1) * 4, s = w / 520, tilt = Math.sin(sec * 2.3) * .03;
  x.save(); x.translate(bx, by); x.rotate(tilt - .04); x.scale(s, s);
  x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.moveTo(-170, 14); x.quadraticCurveTo(-320, 4, -420, 30); x.quadraticCurveTo(-300, 30, -170, 34); x.fill();   // wake
  x.beginPath(); x.moveTo(-160, -10); x.lineTo(150, -16); x.quadraticCurveTo(210, -14, 230, 2); x.quadraticCurveTo(150, 40, -140, 34); x.closePath(); inked(x, '#ffffff', 7);   // hull
  x.fillStyle = '#e2463b'; x.beginPath(); x.moveTo(-150, 6); x.lineTo(196, 0); x.lineTo(186, 12); x.lineTo(-146, 18); x.closePath(); x.fill();
  x.beginPath(); x.moveTo(10, -14); x.lineTo(60, -60); x.lineTo(80, -60); x.lineTo(60, -15); x.closePath(); inked(x, 'rgba(180,230,255,.85)', 5);   // windshield
  // him: standing in the back, one arm waving big
  const hx = -70, hy = -60; rr(x, hx - 30, hy - 6, 60, 60, 24); inked(x, '#2f8f86', 6);
  const wave = Math.sin(sec * 9) * .45; limb(x, [[hx + 22, hy + 6], [hx + 52, hy - 30], [hx + 52 + Math.sin(wave) * 34, hy - 64 - Math.cos(wave) * 6]], 7); ell(x, hx + 52 + Math.sin(wave) * 34, hy - 66 - Math.cos(wave) * 6, 9, 9, INK, 0);
  limb(x, [[hx - 22, hy + 6], [hx - 30, hy + 36]], 7);
