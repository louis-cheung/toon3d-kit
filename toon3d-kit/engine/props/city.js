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

register('house', { tags: ['home', 'village', 'suburb', 'outdoor'], aliases: ['cottage'], desc: 'Small house with pitched roof, door and windows.', opts: { color: 'wall', roof: 'roof color' },
  build: ({ color = 0xe8d6b8, roof = 0x9a4a32 } = {}) => { const g = g0(); put(g, G.box(4, 2.8, 3.4), toon(color), { y: 1.4 });
    const rf = new THREE.CylinderGeometry(2.6, 2.6, 4.4, 3, 1); put(g, rf, toon(roof), { y: 3.35, rz: Math.PI / 2, s: [1, 1, .62] });
    put(g, G.box(.9, 1.8, .06), toon(0x5a2e22), { y: .9, z: 1.72 }); for (const s of [-1, 1]) { put(g, G.box(.8, .7, .06), glow(0xfff0b8), { x: s * 1.3, y: 1.6, z: 1.72, noInk: true }); put(g, G.box(.9, .08, .1), toon(PAL.offwhite), { x: s * 1.3, y: 1.22, z: 1.75 }); }
    put(g, G.box(.4, 1, .4), toon(0x8a4a32), { x: 1.2, y: 3.6, z: -.5 }); return g; } });

register('warehouse', {
  tags: ['factory', 'industry', 'datacenter', 'campus', 'aerial'], aliases: ['factory', 'data-center', 'plant'], desc: 'Huge flat-roof building with rooftop units (aerial campus shots). Optional roof logo text.',
  opts: { w: '(14)', d: '(9)', h: '(2.4)', roofText: 'text painted on roof', glowDoor: 'true' },
  build: ({ w = 14, d = 9, h = 2.4, roofText = '', glowDoor = true, color = 0xf0f1f6 } = {}) => {
    const g = g0(); put(g, G.box(w, h, d), toon(color), { y: h / 2 });
    for (let i = 0; i < Math.floor(w / 1.2); i++) for (let j = 0; j < Math.floor(d / 1.5); j++) put(g, G.box(.35, .22, .35), toon(0xd6d9e4), { x: -w / 2 + .8 + i * 1.2, y: h + .11, z: -d / 2 + .9 + j * 1.5, noInk: true });
    if (roofText) put(g, G.plane(w * .3, w * .18), glow(0xffffff, { map: textTex(roofText, { bg: '#16161c', fg: '#e8e8ee', w: 512, h: 300, font: 'bold 150px Helvetica', key: 'roof' + roofText }) }), { y: h + .25, rx: -Math.PI / 2, noInk: true });
    for (let i = 0; i < 4; i++) put(g, G.box(.9, 1.4, .05), toon(0x9aa0b4), { x: -w / 3 + i * w / 4.5, y: .7, z: d / 2 + .02, noInk: true });
    if (glowDoor) put(g, G.box(1.2, 1.6, .06), glow(0xd9ff9a), { y: .8, z: d / 2 + .03, noInk: true }); return g;
  },
});

register('storefront', {
  tags: ['street', 'shop', 'cafe', 'store', 'city'], aliases: ['shop', 'cafe', 'store'], desc: 'Shop facade with striped awning, sign, glowing window, OPEN sign. gas: true (2026-11-14) makes it a corner gas station with a mini-mart: a white canopy out front on two posts with a glowing underside, two pumps, a tall pylon sign with a glowing GAS & SNACKS neon face (it stays full brightness in mood shots), a price board, and real orange and white light under the sign and canopy.',
  opts: { name: 'sign text', awning: 'stripe color', wall: 'facade color', gas: 'true = the GAS & SNACKS gas station (off by default)', neon: "gas: the pylon lines [[text, colour], ...] ([['GAS &', '#ff8a2a'], ['SNACKS', '#ffd34a']])", price: "gas: price board text ('REGULAR 3.49')" },
  build: ({ name = 'CORNER SHOP', awning = PAL.orange, wall = 0x2f5a52, gas = false, neon, price = 'REGULAR  3.49' } = {}) => {
    if (gas) return gasStation({ name: name === 'CORNER SHOP' ? 'GAS & SNACKS' : name, wall, neon, price });
    const g = g0(); put(g, G.box(6, 3.6, .4), toon(wall), { y: 1.8 }); put(g, G.box(6.4, 3.6, .3), toon(0xffffff, { map: windowsTex(21, { base: '#6a6cc0', lit: ['#fbe9c0', '#cfe3ff'], density: .9, cols: 5, rows: 3 }) }), { y: 5.4 });
    put(g, G.plane(4.2, 1.9), glow(0xffd9a0), { x: -.5, y: 1.35, z: .21, noInk: true }); put(g, G.box(.1, 1.9, .1), toon(PAL.black), { x: -.5, y: 1.35, z: .24 });
    put(g, G.box(1.1, 2.4, .08), toon(0x223030), { x: 2.3, y: 1.2, z: .22 });
    put(g, G.plane(4.6, .7), glow(0xffffff, { map: textTex(name, { fg: '#f7ecd4', bg: '#22413b', font: 'bold 130px Helvetica', key: 'sf' + name }) }), { y: 3.25, z: .21, noInk: true });
    const st = ctex(512, 64, (x, W, H) => { for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#fbf3e6' : new THREE.Color(awning).getStyle(); x.fillRect(i * W / 16, 0, W / 16, H); } }, { key: 'aw' + awning });
    const aw = new THREE.CylinderGeometry(.5, .5, 5.6, 16, 1, true, 0, Math.PI); put(g, aw, toon(0xffffff, { map: st, side: THREE.DoubleSide }), { y: 2.55, z: .45, rz: Math.PI / 2, rx: -.5, noInk: true });
    put(g, G.plane(.8, .35), glow(0xffffff, { map: textTex('OPEN', { fg: '#ff6a9a', bg: '#00000000', font: 'bold 180px Helvetica', key: 'open' }), transparent: true }), { x: .6, y: 1.8, z: .23, noInk: true });
    return g;
  },
});

/** The gas-station variant of storefront (built by storefront gas: true). Origin at the facade's ground centre, front +z. */
function gasStation({ name, wall, neon, price }) {
  const g = g0(); put(g, G.box(6, 3.6, .4), toon(wall), { y: 1.8 }); put(g, G.box(6.4, .5, .5), toon(0x22413b), { y: 3.85 });
  put(g, G.plane(4.2, 1.9), glow(0xffe9b0), { x: -.5, y: 1.35, z: .21, noInk: true }); put(g, G.box(.1, 1.9, .1), toon(PAL.black), { x: -.5, y: 1.35, z: .24 });
  for (let i = 0; i < 4; i++) put(g, G.box(.5, .9, .02), toon([0xe2463b, 0x3c7be0, 0xf5c84a, 0x5e9c55][i]), { x: -2.2 + i * .55, y: .7, z: .22, noInk: true });   // snack shelves in the window
  put(g, G.box(1.1, 2.4, .08), toon(0x223030), { x: 2.3, y: 1.2, z: .22 }); put(g, G.plane(.9, 2.0), glow(0xfff2c8), { x: 2.3, y: 1.15, z: .27, noInk: true });
  const sg = put(g, G.plane(4.6, .7), glow(0xffffff, { map: textTex(name, { fg: '#ffe7a8', bg: '#22413b', font: 'bold 120px Helvetica', key: 'sfgas' + name }) }), { y: 3.25, z: .21, noInk: true }); sg.userData.practical = true;
  // the canopy over the pumps, glowing underneath
  const cz = 3.0; put(g, G.box(6.6, .45, 3.2), toon(0xf2f0f8), { y: 3.45, z: cz }); put(g, G.box(6.62, .14, 3.22), toon(0xe2463b), { y: 3.32, z: cz });
  const under = put(g, G.plane(6.2, 2.9), glow(0xfff6e0), { y: 3.2, z: cz, rx: Math.PI / 2, noInk: true, shadow: false }); under.userData.practical = true;
  for (const x of [-2.6, 2.6]) put(g, G.box(.28, 3.2, .28), toon(0xd9dce6), { x, y: 1.6, z: cz });
  for (const x of [-1.3, 1.3]) { const p = group(g, { x, z: cz }); put(p, G.box(.7, .25, .5), toon(0x9a9ab0), { y: .12 }); put(p, G.rbox(.55, 1.4, .4, .06), toonGloss(0xe2463b, { cut: .9 }), { y: .95 });
    const sc = put(p, G.plane(.38, .3), glow(0xbfe6ff), { y: 1.25, z: .205, noInk: true }); sc.userData.practical = true; put(p, G.box(.06, .5, .06), toon(0x2a2233), { x: .32, y: .9, z: .1, rz: .3 }); }
  g.add(lightPool({ at: [0, .01, cz], r: 3, sx: 1.3, color: 0xfff1d0, strength: .45 }));
  // the pylon sign at the right edge: a tall post and the glowing neon face, a halo behind it
  const py = group(g, { x: 3.9, z: 1.2 }); put(py, G.box(.3, 5.2, .3), toon(0x2a2450), { y: 2.6 }); put(py, G.box(2.4, 1.3, .3), toon(0x16123a), { y: 5.8 });
  for (const sz of [1, -1]) { const f = put(py, G.plane(2.3, 1.15), glow(0xffffff, { map: neonSignTex(neon) }), { y: 5.8, z: sz * .16, ry: sz < 0 ? Math.PI : 0, noInk: true, shadow: false }); f.userData.practical = true; }
  const halo = put(py, G.plane(4.4, 2.8), new THREE.MeshBasicMaterial({ map: ctex(128, 128, (x, W) => { const r = x.createRadialGradient(W / 2, W / 2, 4, W / 2, W / 2, W / 2); r.addColorStop(0, 'rgba(255,170,80,.75)'); r.addColorStop(1, 'rgba(255,150,60,0)'); x.fillStyle = r; x.fillRect(0, 0, W, W); }, { key: 'gas-halo' }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }), { y: 5.8, z: .2, noInk: true, shadow: false }); halo.userData.practical = true;
  put(py, G.box(1.6, .5, .12), toon(0xf2f0f8), { y: 4.8, z: .22 }); const pb = put(py, G.plane(1.5, .42), glow(0xffffff, { map: textTex(price, { fg: '#e2463b', bg: '#fbf8f1', font: 'bold 110px Helvetica', key: 'gasprice' + price }) }), { y: 4.8, z: .285, noInk: true }); pb.userData.practical = true;
  const L1 = new THREE.PointLight(0xffa04a, 6, 9, 1.6); L1.position.set(3.9, 5.2, 2.2); const L2 = new THREE.PointLight(0xfff1d6, 7, 8, 1.6); L2.position.set(0, 2.8, cz); g.add(L1, L2);
  return g;
}

register('road', { tags: ['street', 'city', 'outdoor', 'ground'], aliases: ['road-segment'], desc: 'Straight road segment with lane dashes and sidewalks.', opts: { len: '(30)', lanes: '(2)' },
  build: ({ len = 30, lanes = 2 } = {}) => { const g = g0(), w = lanes * 3.4; put(g, G.box(w, .02, len), toon(0x3a3d4a), { y: .01, noInk: true });
    for (let i = 0; i < len / 3; i++) put(g, G.box(.15, .022, 1.4), toon(0xf2f2f2), { y: .012, z: -len / 2 + i * 3 + 1, noInk: true });
    for (const s of [-1, 1]) put(g, G.box(2.4, .15, len), toon(0xb8b4c4), { x: s * (w / 2 + 1.2), y: .075, noInk: true }); return g; } });

register('fence', { tags: ['outdoor', 'village', 'yard'], desc: 'Picket fence segment.', opts: { len: '(4)' },
  build: ({ len = 4, color = 0xd8c8a8 } = {}) => { const g = g0(), m = toon(color); for (let i = 0; i <= len / .3; i++) put(g, G.box(.1, .9, .05), m, { x: -len / 2 + i * .3, y: .45 }); for (const y of [.3, .7]) put(g, G.box(len, .08, .04), m, { y, z: -.04 }); return g; } });

register('hill', { tags: ['nature', 'landscape', 'background'], desc: 'Half-buried green sphere hill for horizons.', opts: { r: '(8)', color: '' },
  build: ({ r = 8, color = PAL.grass } = {}) => { const g = g0(); put(g, G.sph(r, 32, 16), toon(color), { y: -r * .55, s: [1.6, 1, 1], noInk: true }); return g; } });

register('mountain', { tags: ['nature', 'landscape', 'background', 'snow'], desc: 'Cone mountain with snow cap.', opts: { h: '(14)' },
  build: ({ h = 14 } = {}) => { const g = g0(); put(g, G.cone(h * .6, h, 7), toon(0x6a7a9a), { y: h / 2, noInk: true }); put(g, G.cone(h * .18, h * .3, 7), toon(0xffffff), { y: h * .86, noInk: true }); return g; } });

register('bridge', { tags: ['city', 'landmark', 'background', 'river'], desc: 'Arch bridge for skylines.', opts: { len: '(20)' },
  build: ({ len = 20 } = {}) => { const g = g0(), m = toon(0xc8ccd8); put(g, G.box(len, .4, 2), m, { y: 2 }); for (const x of [-len / 4, len / 4]) put(g, G.torus(len / 4, .15, 32, Math.PI), m, { x, y: 2 }); return g; } });
