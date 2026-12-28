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
    x.fillStyle = '#f4ead6'; x.fillRect(0, h * .3, w, h * .4); x.fillStyle = '#c7362c'; x.fillRect(0, h * .32, w, 8); x.fillRect(0, h * .68 - 8, w, 8);
    x.fillStyle = 'rgba(199,54,44,.35)'; for (let X = 10; X < w; X += 34) { x.beginPath(); x.arc(X, h / 2, 5, 0, 7); x.fill(); }
  }, { key: 'boothTop' });
}

register('wine-glass', { inkWidth: INK_W,
  tags: ['restaurant', 'drink', 'glass', 'date', 'rich-system'], desc: 'A wine glass (about 20 cm tall) with red wine in the bowl. Origin at the foot.',
  opts: { fill: 'wine level 0..1 (.5)', wine: 'wine colour (deep red)' },
  build: ({ fill = .5, wine = 0x5a0a22 } = {}) => {
    const g = new THREE.Group(), gl = toon(0xdfe8f0, { transparent: true, opacity: .55 });
    put(g, G.cyl(.032, .04, .006, 18), gl, { y: .003 }); put(g, G.cyl(.005, .005, .09, 8), gl, { y: .05, noInk: true });
    put(g, G.cyl(.05, .03, .09, 20), gl, { y: .14 }); if (fill > 0) put(g, G.cyl(.03 + .016 * fill, .028, .07 * fill, 20), toon(wine), { y: .1 + .035 * fill, noInk: true });
    return g;
  } });

register('booth-table', { inkWidth: .008,
  tags: ['restaurant', 'booth', 'table', 'date', 'dinner', 'candle', 'rich-system'], aliases: ['diner-booth', 'date-booth'],
  desc: 'Seats his / hers (cast seat: { prop, name }). A restaurant booth for two: a walnut table (top .76 m, .66 m across between the benches (across), 1.2 m long in z, a cream runner with a red stripe) on a pedestal, and two high-backed channel-tufted benches facing each other across x. His bench on -x (cool navy-teal), hers on +x (warm coral). A candle in an amber glass flickers in the middle (put a mood key at [x, .86, z]), two wine glasses. Seated bean of height h: root at [±(across / 2 + .25), .5 - .3 h, z] (±.58 by default), ry +PI/2 on the -x bench (faces +x), -PI/2 on the +x bench; turn them a little toward the camera (cheat) so both faces read. shake: [t0, t1] rattles everything on the table (the glasses jump, the candle wobbles).',
  opts: { his: 'his bench colour (0x2f6f9a cool teal-blue)', hers: 'her bench colour (0xe0604a warm coral)', candle: 'true (default)', glasses: 'true (default) = two wine glasses', shake: '[t0, t1] the table top rattles', len: 'bench length in z (1.3)', across: 'table depth between the benches (.66)' },
  build: ({ his = 0x2f6f9a, hers = 0xe0604a, candle = true, glasses = true, shake = null, len = 1.3, across = .66 } = {}) => {
    const g = new THREE.Group(), top = .76, frame = toon(0x3a2218), brass = toon(0xd9a441), bx = across / 2 + .31;
    // the table: pedestal, a thick top with a brass edge
    put(g, G.cyl(.06, .06, top - .06, 14), frame, { y: (top - .06) / 2 }); put(g, G.cyl(.3, .34, .05, 28), frame, { y: .025 });
    const T = group(g, { y: top });   // everything on the table rides on T (shakes)
    put(g, G.rbox(across, .05, 1.2, .015), toon(0x5a3424), { y: top - .025 });
