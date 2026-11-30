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
