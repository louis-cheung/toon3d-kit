// Outdoor, city and landscape props.
import { THREE, toon, glow, G, put, group, PAL, windowsTex, textTex, ctex, rng } from '../core.js';
import { register, find } from '../registry.js';
import { neonSignTex } from './extras.js';   // storefront gas: true (2026-11-14)
import { toonGloss, lightPool } from '../core.js';
const g0 = () => new THREE.Group();

register('tree', { tags: ['nature', 'outdoor', 'park'], aliases: ['tree-round'], desc: 'Round low-poly tree (park/aerial shots). Use small scale for aerial.', opts: { h: 'height (3)', color: 'leaf color', seed: '' },
  build: ({ h = 3, color = PAL.leaf, seed = 1 } = {}) => { const g = g0(), r = rng(seed); put(g, G.cyl(.08 * h / 3, .12 * h / 3, h * .45, 8), toon(0x7a5232), { y: h * .22 });
    const m = toon(color); put(g, new THREE.IcosahedronGeometry(h * .28, 1), m, { y: h * .62 }); put(g, new THREE.IcosahedronGeometry(h * .2, 1), m, { x: h * .14 * (r() - .5) * 2, y: h * .8, z: h * .08 }); return g; } });

register('pine', { tags: ['nature', 'outdoor', 'forest', 'winter'], aliases: ['tree-pine', 'christmas-tree'], desc: 'Stacked-cone pine tree.', opts: { h: '', color: '' },
  build: ({ h = 3.5, color = PAL.leafDark } = {}) => { const g = g0(); put(g, G.cyl(.1, .12, h * .25, 8), toon(0x6a4528), { y: h * .12 }); for (let i = 0; i < 3; i++) put(g, G.cone(h * (.3 - i * .07), h * .38, 10), toon(color), { y: h * (.35 + i * .2) }); return g; } });

register('car', { tags: ['vehicle', 'street', 'city', 'road'], aliases: ['sedan'], desc: 'Rounded cartoon car.', opts: { color: '' },
  build: ({ color = PAL.red } = {}) => { const g = g0(), m = toon(color); put(g, G.rbox(1.9, .45, .9, .14), m, { y: .42 }); put(g, G.rbox(1.05, .4, .82, .14), m, { x: -.1, y: .78 });
    put(g, G.rbox(1.0, .3, .84, .08), toon(0x9fd6ff), { x: -.1, y: .8 }); for (const [a, b] of [[-.6, -1], [.6, -1], [-.6, 1], [.6, 1]]) put(g, G.cyl(.2, .2, .14, 18), toon(PAL.black), { x: a, y: .2, z: b * .42, rx: Math.PI / 2 });
    put(g, G.box(.04, .1, .18), glow(0xfff3c0), { x: .96, y: .48, z: .28, noInk: true }); put(g, G.box(.04, .1, .18), glow(0xfff3c0), { x: .96, y: .48, z: -.28, noInk: true }); return g; } });

register('truck', { tags: ['vehicle', 'delivery', 'logistics'], aliases: ['lorry', 'box-truck'], desc: 'Box truck.', opts: { color: 'cab color', label: 'side text' },
  build: ({ color = PAL.offwhite, label = '' } = {}) => { const g = g0(); put(g, G.rbox(2.6, 1.5, 1.2, .06), toon(0xf0f0f4), { x: -.5, y: 1.15 }); put(g, G.rbox(1, 1.1, 1.15, .12), toon(color), { x: 1.35, y: .9 });
    put(g, G.box(.04, .45, 1), toon(0x9fd6ff), { x: 1.86, y: 1.15 }); for (const x of [-1.3, -.2, 1.35]) for (const s of [-1, 1]) put(g, G.cyl(.26, .26, .16, 18), toon(PAL.black), { x, y: .26, z: s * .58, rx: Math.PI / 2 });
    if (label) put(g, G.plane(2.2, .6), glow(0xffffff, { map: textTex(label, { fg: '#2b3a8a', key: 'tr' + label }) }), { x: -.5, y: 1.2, z: .61, noInk: true }); return g; } });

register('street-lamp', { tags: ['street', 'city', 'light', 'night'], aliases: ['lamppost', 'streetlight'], desc: 'Curved street lamp with glowing head.', opts: { h: '' },
  build: ({ h = 3.6 } = {}) => { const g = g0(), k = toon(0x2e3040); put(g, G.cyl(.06, .09, h, 10), k, { y: h / 2 }); put(g, G.torus(.35, .05, 16, Math.PI), k, { x: .35, y: h });
    put(g, G.cone(.22, .22, 16), k, { x: .7, y: h - .1 }); put(g, G.sph(.11, 12, 8), glow(0xfff0b8), { x: .7, y: h - .22, noInk: true }); return g; } });

register('bench', { tags: ['street', 'park', 'furniture'], desc: 'Park bench. Seats left / mid / right (cast seat: { prop, name }).', opts: {},
  build: () => { const g = g0(), w = toon(PAL.wood), k = toon(PAL.black); for (let i = 0; i < 3; i++) put(g, G.box(1.6, .05, .12), w, { y: .45, z: -.12 + i * .13 }); for (let i = 0; i < 2; i++) put(g, G.box(1.6, .12, .04), w, { y: .65 + i * .16, z: -.24, rx: -.15 });
    for (const s of [-1, 1]) { put(g, G.box(.05, .45, .4), k, { x: s * .7, y: .22 }); put(g, G.box(.05, .5, .05), k, { x: s * .7, y: .7, z: -.24 }); }
    g.userData.seats = { left: { at: [-.42, .475, .2], depth: .42, width: .6 }, mid: { at: [0, .475, .2], depth: .42, width: .6 }, right: { at: [.42, .475, .2], depth: .42, width: .6 } }; return g; } });

register('building', {
  tags: ['city', 'skyline', 'tower', 'office'], aliases: ['tower', 'skyscraper', 'office-building'], desc: 'Box tower with lit windows texture. Background or hero.',
  opts: { w: '', h: '', d: '', base: 'facade color hex string', seed: '', lit: 'window density 0..1', sign: 'rooftop text' },
  build: ({ w = 3, h = 12, d = 3, base = '#2a3a8a', seed = 1, lit = .35, sign = '' } = {}) => {
    const g = g0(), t = windowsTex(seed, { base, density: lit, cols: Math.max(3, Math.round(w * 2)), rows: Math.max(4, Math.round(h * 1.4)) });
    const m = toon(0xffffff, { map: t }); put(g, G.box(w, h, d), m, { y: h / 2 }); put(g, G.box(w + .1, .2, d + .1), toon(0x3a3f5a), { y: h + .1 });
    if (sign) put(g, G.plane(w * .9, w * .25), glow(0xffffff, { map: textTex(sign, { fg: '#ffffff', bg: '#111522', key: 'bs' + sign }) }), { y: h + .5, z: d / 2, noInk: true }); return g;
  },
});

register('skyline', { tags: ['city', 'background', 'night'], aliases: ['city-backdrop'], desc: 'Row of towers for backgrounds (unlit, cheap). Put it 10-30 m away.', opts: { n: 'count (18)', seed: '', spread: 'width (28)', dim: 'color multiplier (1)' },
  build: ({ n = 18, seed = 3, spread = 28, base = '#232a6e', dim = 1, minH = 4, maxH = 16 } = {}) => { const g = g0(), r = rng(seed);
    for (let i = 0; i < n; i++) { const h = minH + r() * (maxH - minH), w = 1.4 + r() * 2.2; const m = new THREE.MeshBasicMaterial({ map: windowsTex(i + seed * 31, { base, cols: 5, rows: 18 }), color: new THREE.Color(dim, dim, dim) });
      const b = put(g, G.box(w, h, 2), m, { x: -spread / 2 + i * spread / n + r() * .6, y: h / 2, z: -r() * 8, noInk: true, shadow: false }); } return g; } });

