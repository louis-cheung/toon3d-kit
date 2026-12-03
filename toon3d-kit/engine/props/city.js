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

