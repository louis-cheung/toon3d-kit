// Rich System Ep 3 ("Every Lie Pays", 2026-11-14): the date booth and the things on it.
// booth-table (two facing booth benches, his cool and hers warm, a candle that flickers, a table that can shake), steak-plate,
// lobster-claw (one claw to hold), check-folder (the bill in a black folder), wine-glass, napkin-arm (the waiter's folded towel).
// Everything animates as a pure function of the shot clock (userData.update(sec)).
import { THREE, toon, glow, G, put, group, ctex, rng } from '../core.js';
import { register, raw } from '../registry.js';
import { flame } from './dating.js';

const INK_W = .005;   // table-sized things get a thin outline
const c01 = (t) => Math.max(0, Math.min(1, t));

/** Channel-tufted upholstery: vertical channels with a darker seam, a lighter highlight down each channel and a button row. */
function tuftTex(base, seam, hi, key) {
  return ctex(512, 256, (x, w, h) => {
    x.fillStyle = base; x.fillRect(0, 0, w, h); const n = 8, cw = w / n;
    for (let i = 0; i < n; i++) { const g = x.createLinearGradient(i * cw, 0, (i + 1) * cw, 0); g.addColorStop(0, 'rgba(0,0,0,.18)'); g.addColorStop(.35, hi); g.addColorStop(.6, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.22)');
      x.fillStyle = g; x.fillRect(i * cw, 0, cw, h); x.fillStyle = seam; x.fillRect(i * cw - 3, 0, 6, h); }
    x.fillStyle = seam; for (let i = 0; i <= n; i++) for (const y of [h * .3, h * .72]) { x.beginPath(); x.arc(i * cw, y, 7, 0, 7); x.fill(); }
  }, { key });
}
/** Walnut top with grain and a cream runner down the middle (across the benches) with a red stripe border. */
function topTex() {
  return ctex(512, 512, (x, w, h) => {
    x.fillStyle = '#5a3424'; x.fillRect(0, 0, w, h); const r = rng(4);
    for (let i = 0; i < 46; i++) { x.strokeStyle = i % 3 ? 'rgba(40,20,12,.35)' : 'rgba(150,96,60,.35)'; x.lineWidth = 2 + r() * 3; x.beginPath(); const y0 = r() * h; x.moveTo(0, y0); x.bezierCurveTo(w * .3, y0 + (r() - .5) * 30, w * .7, y0 + (r() - .5) * 30, w, y0 + (r() - .5) * 20); x.stroke(); }
