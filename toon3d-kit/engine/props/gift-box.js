// gift-box (2026-12-09, Fine, You Brake build): a wrapped Christmas present. Gold paper with a soft diamond emboss and a few shiny
// glints, a red satin ribbon crossed over every face, a big red bow on top (two loops, two forked tails, a knot). Code-built, nothing
// downloaded. Origin at the bottom centre; w x h x d metres (default .34 x .2 x .26). Imported by engine/sets/real-highway-night.js.
import { THREE, toon, toonGloss, put, group, ctex } from '../core.js';
import { register } from '../registry.js';
import { realInk } from './real-home.js';

const PI = Math.PI;
function paperTex(col) {
  return ctex(512, 512, (x, w, h) => {
    x.fillStyle = col; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(140,96,20,.28)'; x.lineWidth = 3;   // the diamond emboss
    for (let i = -8; i < 16; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64 + h, h); x.stroke(); x.beginPath(); x.moveTo(i * 64, h); x.lineTo(i * 64 + h, 0); x.stroke(); }
    x.fillStyle = 'rgba(255,248,214,.75)';   // little stars in the diamonds
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const cx = i * 64 + 32, cy = j * 64 + (i % 2 ? 0 : 32); x.beginPath(); for (let k = 0; k < 8; k++) { const r = k % 2 ? 4 : 11, a = k * PI / 4; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.closePath(); x.fill(); }
  }, { key: 'gift-paper-' + col, repeat: [1, 1] });
}

register('gift-box', { kind: 'prop', tags: ['prop', 'gift', 'present', 'christmas', 'wrapped', 'box', 'bow'], aliases: ['present', 'christmas-present', 'wrapped-gift'],
  desc: 'A wrapped Christmas present (Fine, You Brake, 2026-12-09): gold paper with a diamond emboss and little stars, a red satin ribbon crossed over every face, a big red bow on top (two loops, two forked tails, a knot). Origin at the bottom centre.',
  opts: { w: 'width m (.34)', h: 'height m (.2)', d: 'depth m (.26)', paper: 'paper colour (gold 0xe2b33c)', ribbon: 'ribbon colour (red 0xc8202c)' },
  build: (o = {}) => {
    const g = new THREE.Group(), w = o.w ?? .34, h = o.h ?? .2, d = o.d ?? .26, rib = o.ribbon ?? 0xc8202c, paper = '#' + new THREE.Color(o.paper ?? 0xe2b33c).getHexString();
    const pm = toonGloss(0xffffff, { map: paperTex(paper), gloss: .8, cut: .93 });
    put(g, new THREE.BoxGeometry(w, h, d), pm, { y: h / 2 });
    const rm = toonGloss(rib, { gloss: 1, cut: .9 }), t = .006, bw = Math.min(w, d) * .16;
    put(g, new THREE.BoxGeometry(bw, h + 2 * t, d + 2 * t), rm, { y: h / 2, noInk: true });   // the ribbon round the box both ways
    put(g, new THREE.BoxGeometry(w + 2 * t, h + 2 * t, bw), rm, { y: h / 2, noInk: true });
    const bow = group(g, { y: h + t });
    for (const s of [-1, 1]) {   // the loops: flattened torus halves leaning out
      const lp = put(bow, new THREE.TorusGeometry(bw * 1.05, bw * .32, 10, 24), rm, { x: s * bw * 1.05, y: bw * .7, rz: s * .5, s: [1, .78, .55] });
      lp.rotation.y = s * .25;
      const tail = put(bow, new THREE.BoxGeometry(bw * .8, .004, bw * 2.4), rm, { x: s * bw * .9, y: .002, z: s * bw * 1.4, ry: s * .5 });   // the tails lying on the lid
      tail.userData.noInk = true;
    }
    put(bow, new THREE.SphereGeometry(bw * .45, 14, 10), rm, { y: bw * .3, s: [1, .8, 1] });   // the knot
    realInk(g);
    g.userData.asset = 'gift-box';
    return g;
  } });
