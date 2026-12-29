// Office and interior props. Units: meters, origin at floor center of the object, front faces +z.
import { THREE, toon, glow, G, put, group, PAL, screenTex, textTex, ctex, rng } from '../core.js';
import { register, find } from '../registry.js';
import { paintDiamondAd } from './extras.js';   // poster style 'ad' (2026-11-14)

const g0 = () => new THREE.Group();

register('desk', {
  tags: ['office', 'furniture', 'table'], aliases: ['table', 'office-desk'], desc: 'Office desk, wood top, dark legs.',
  opts: { w: 'width (1.8)', d: 'depth (0.85)', color: 'top color' },
  build: ({ w = 1.8, d = .85, color = PAL.wood } = {}) => {
    const g = g0(); put(g, G.rbox(w, .08, d, .02), toon(color), { y: .76 }); put(g, G.box(w - .06, .04, d - .06), toon(PAL.woodDark), { y: .7 });
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(g, G.box(.06, .7, .06), toon(PAL.black), { x: a * (w / 2 - .08), y: .35, z: b * (d / 2 - .08) });
    return g;
  },
});

register('monitor', {
  tags: ['office', 'tech', 'screen'], aliases: ['screen', 'display'], desc: 'Desktop monitor on a stand. Screen content preset.',
  opts: { screen: 'code|dashboard|chart|chat|logo:TEXT', seed: 'content variation', w: 'width (0.95)' },
  build: ({ screen = 'code', seed = 1, w = .95 } = {}) => {
    const g = g0(), h = w * .6; put(g, G.box(.32, .02, .2), toon(PAL.black), { y: .01 }); put(g, G.box(.06, .3, .05), toon(PAL.black), { y: .16, z: -.04 });
    const f = put(g, G.rbox(w, h, .05, .015), toon(PAL.black), { y: .3 + h / 2, z: -.02 });
    put(f, G.plane(w - .07, h - .07), glow(0xffffff, { map: screenTex(screen, seed) }), { z: .032, noInk: true }); return g;
  },
});

register('computer', {
  tags: ['office', 'tech', 'workstation'], aliases: ['pc', 'workstation'], desc: 'Monitor + keyboard + mouse (sits on a desk top, y=0 is desk surface).',
  opts: { screen: 'see monitor', seed: '' },
  build: (o = {}) => {
    const g = g0(); const m = buildOf('monitor', o); m.position.z = -.15; g.add(m);
    put(g, G.rbox(.5, .03, .16, .01), toon(0x33354a), { y: .015, z: .18 }); put(g, G.rbox(.07, .03, .1, .015), toon(0x33354a), { x: .36, y: .015, z: .18 }); return g;
  },
});

register('laptop', {
  tags: ['office', 'tech'], desc: 'Open laptop.', opts: { screen: 'code|dashboard|chart|chat' },
  build: ({ screen = 'dashboard', seed = 2 } = {}) => {
    const g = g0(); put(g, G.rbox(.42, .02, .3, .008), toon(0xb8bcc8), { y: .01 }); put(g, G.box(.36, .005, .16), toon(0x55586a), { y: .022, z: .03 });
    const lid = group(g, { y: .02, z: -.15, rx: -.25 }); put(lid, G.rbox(.42, .28, .015, .008), toon(0xb8bcc8), { y: .14 });
    put(lid, G.plane(.38, .24), glow(0xffffff, { map: screenTex(screen, seed) }), { y: .14, z: .009, noInk: true }); return g;
  },
});

register('office-chair', {
  tags: ['office', 'furniture', 'chair'], aliases: ['chair'], desc: 'Swivel office chair. Seat "seat" (cast seat: { prop }).', opts: { color: 'seat color' },
  build: ({ color = 0x2b2e44 } = {}) => {
    const g = g0(), m = toon(color), k = toon(PAL.black);
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; put(g, G.box(.32, .03, .05), k, { x: Math.cos(a) * .16, y: .06, z: Math.sin(a) * .16, ry: -a }); put(g, G.sph(.035, 10, 8), k, { x: Math.cos(a) * .3, y: .035, z: Math.sin(a) * .3 }); }
    put(g, G.cyl(.03, .03, .38, 10), k, { y: .25 }); put(g, G.rbox(.5, .08, .48, .03), m, { y: .47 }); put(g, G.rbox(.48, .55, .07, .04), m, { y: .8, z: -.22, rx: -.1 });
    g.userData.seats = { seat: { at: [0, .52, .24], depth: .42, backH: .56, width: .5 } }; return g;
  },
});

register('mug', { tags: ['office', 'kitchen', 'small'], aliases: ['coffee', 'cup'], desc: 'Coffee mug.', opts: { color: '' },
  build: ({ color = PAL.offwhite } = {}) => { const g = g0(); put(g, G.cyl(.05, .045, .11, 18), toon(color), { y: .055 }); put(g, G.torus(.032, .013, 12), toon(color), { x: .055, y: .06, ry: Math.PI / 2 }); put(g, G.cyl(.044, .044, .005, 18), toon(0x4a2a18), { y: .1 }); return g; } });

register('plant', {
  tags: ['office', 'decor', 'nature'], aliases: ['potted-plant', 'houseplant'], desc: 'Potted leafy plant (like the one in the cafe/office shots).',
  opts: { size: '1 = 1 m tall', pot: 'pot color' },
  build: ({ size = 1, pot = PAL.terracotta, seed = 3 } = {}) => {
    const g = g0(), r = rng(seed); put(g, G.cyl(.2, .15, .36, 20), toon(pot), { y: .18 }); put(g, G.cyl(.19, .19, .02, 20), toon(0x4a3020), { y: .35 });
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + r() * .4, t = .5 + r() * .5; const lf = put(g, G.sph(.16, 12, 8), toon(i % 3 ? PAL.leaf : PAL.leafDark), { x: Math.cos(a) * .14, y: .55 + t * .35, z: Math.sin(a) * .14, s: [.55, 1.6, .25], ry: -a, rz: Math.cos(a) * .5, rx: Math.sin(a) * .5 }); }
    g.scale.setScalar(size); return g;
  },
});

register('pendant-lamp', { tags: ['office', 'light', 'ceiling'], aliases: ['lamp', 'ceiling-lamp'], desc: 'Hanging cone lamp with a glowing bulb. Pair with pointLight for real light.',
  opts: { drop: 'cord length (1.2)', color: 'shade color' },
  build: ({ drop = 1.2, color = 0x343448 } = {}) => { const g = g0(); put(g, G.cyl(.006, .006, drop, 6), toon(PAL.black), { y: -drop / 2, noInk: true });
    const s = new THREE.ConeGeometry(.3, .28, 28, 1, true); put(g, s, toon(color, { side: THREE.DoubleSide }), { y: -drop - .1 }); put(g, G.sph(.09, 12, 8), glow(0xfff2c0), { y: -drop - .2, noInk: true }); return g; } });

register('whiteboard', {
  tags: ['office', 'school', 'explain', 'board'], aliases: ['board', 'chalkboard'], desc: 'Board on legs or wall. Content: chart|plan|blank|text:...', opts: { content: 'chart|plan|blank|text:YOUR TEXT', chalk: 'true for green chalkboard', wall: 'true = no legs' },
  build: ({ content = 'chart', chalk = false, wall = false, w = 2.2, h = 1.3 } = {}) => {
    const g = g0(), y0 = wall ? 0 : 1.0; put(g, G.rbox(w + .1, h + .1, .06, .02), toon(chalk ? PAL.wood : 0xc9ccd8), { y: y0 + h / 2 });
    const bg = chalk ? '#2f4a3a' : '#f6f7fb', ink = chalk ? '#eef2e8' : '#2b3a8a';
    const t = ctex(1024, 600, (x, W, H) => { x.fillStyle = bg; x.fillRect(0, 0, W, H); x.strokeStyle = ink; x.fillStyle = ink; x.lineWidth = 10;
      if (content === 'chart') { x.beginPath(); x.moveTo(90, 520); x.lineTo(90, 80); x.moveTo(90, 520); x.lineTo(950, 520); x.stroke(); x.strokeStyle = '#e2463b'; x.lineWidth = 14; x.beginPath(); x.moveTo(110, 480); x.bezierCurveTo(400, 470, 700, 400, 930, 90); x.stroke(); }
      if (content === 'plan') { [[160, 300], [500, 160], [500, 440], [840, 300]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 60, 0, 7); x.stroke(); }); x.beginPath(); x.moveTo(220, 290); x.lineTo(440, 180); x.moveTo(220, 310); x.lineTo(440, 420); x.moveTo(560, 180); x.lineTo(780, 290); x.moveTo(560, 420); x.lineTo(780, 310); x.stroke(); }
      if (content.startsWith('text:')) { x.font = 'bold 120px Helvetica'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(content.slice(5), W / 2, H / 2); }
    }, { key: 'board' + content + chalk });
    put(g, G.plane(w, h), toon(0xffffff, { map: t }), { y: y0 + h / 2, z: .032, noInk: true });
    if (!wall) for (const s of [-1, 1]) { put(g, G.box(.05, y0 + .1, .05), toon(PAL.black), { x: s * w * .42, y: (y0 + .1) / 2 }); put(g, G.box(.05, .03, .5), toon(PAL.black), { x: s * w * .42, y: .015 }); }
    return g;
  },
});

register('poster', { tags: ['office', 'decor', 'wall', 'sign', 'ad', 'retro'], aliases: ['frame', 'wall-art'], desc: 'Framed wall poster with a title and a line chart (THE PLAN style). Hang on walls. style "ad" (2026-11-14): a retro 1980s diamond print ad instead: cream halftone paper, sunset stripes, a huge sparkling diamond, a chunky serif headline (title, \\n splits lines; default "2 MONTHS\' SALARY"), a sub line and a year badge.',
  opts: { title: 'text', frame: 'frame color', style: "'chart' (default) | 'ad' (the retro diamond ad)", sub: "ad: line under the headline ('THE RING SHE DESERVES')", year: "ad: the badge ('1985')" },
  build: ({ title = 'THE PLAN', frame = PAL.gold, w = 1.1, h = 1.4, style = 'chart', sub, year } = {}) => { const g = g0(); put(g, G.box(w + .08, h + .08, .04), toon(frame), {});
    if (style === 'ad') { const t = ctex(800, 1020, (x, W, H) => paintDiamondAd(x, W, H, { title: title === 'THE PLAN' ? undefined : title, sub, year }), { key: 'poster-ad' + title + sub + year });
      put(g, G.plane(w, h), glow(0xffffff, { map: t }), { z: .022, noInk: true }); return g; }
    const t = ctex(400, 510, (x, W, H) => { x.fillStyle = '#14182e'; x.fillRect(0, 0, W, H); x.fillStyle = '#e6c25a'; x.font = 'bold 54px Helvetica'; x.textAlign = 'center'; x.fillText(title, W / 2, 80); x.fillRect(60, 100, W - 120, 5);
      x.strokeStyle = '#e6c25a'; x.lineWidth = 7; x.beginPath(); x.moveTo(60, 430); x.lineTo(150, 320); x.lineTo(230, 360); x.lineTo(340, 170); x.stroke(); }, { key: 'poster' + title });
    put(g, G.plane(w, h), glow(0xffffff, { map: t }), { z: .022, noInk: true }); return g; } });

register('bookshelf', { tags: ['office', 'furniture', 'library', 'home'], aliases: ['shelf', 'books'], desc: 'Shelf with colorful books.', opts: { w: 'width', shelves: 'count' },
  build: ({ w = 1.4, shelves = 4, seed = 4 } = {}) => { const g = g0(), r = rng(seed), H = shelves * .42 + .1, wd = toon(PAL.woodDark);
    put(g, G.box(.05, H, .35), wd, { x: -w / 2, y: H / 2 }); put(g, G.box(.05, H, .35), wd, { x: w / 2, y: H / 2 }); put(g, G.box(w, H, .03), wd, { y: H / 2, z: -.16 });
    const C = [PAL.red, PAL.blue, PAL.yellow, PAL.teal, PAL.purple, PAL.orange, PAL.offwhite];
    for (let s = 0; s <= shelves; s++) { put(g, G.box(w, .04, .35), wd, { y: s * .42 + .02 }); if (s < shelves) { let x = -w / 2 + .05; while (x < w / 2 - .1) { const bw = .04 + r() * .05, bh = .26 + r() * .1; put(g, G.box(bw, bh, .26), toon(C[(r() * C.length) | 0]), { x: x + bw / 2, y: s * .42 + .04 + bh / 2, rz: r() < .1 ? .15 : 0 }); x += bw + .005; } } }
    return g; } });

register('sofa', { tags: ['home', 'furniture', 'couch'], aliases: ['couch'], desc: 'Two-seat sofa. Seats left / right / mid (cast seat: { prop, name }).', opts: { color: '' },
  build: ({ color = 0x5a6ad0 } = {}) => { const g = g0(), m = toon(color); put(g, G.rbox(1.8, .4, .85, .08), m, { y: .3 }); put(g, G.rbox(1.8, .55, .22, .08), m, { y: .65, z: -.32 });
    for (const s of [-1, 1]) put(g, G.rbox(.22, .55, .85, .08), m, { x: s * .9, y: .4 }); put(g, G.rbox(.8, .14, .6, .06), toon(0x6f7ee0), { x: -.4, y: .55, z: .05 }); put(g, G.rbox(.8, .14, .6, .06), toon(0x6f7ee0), { x: .42, y: .55, z: .05 });
    g.userData.seats = { left: { at: [-.42, .645, .425], depth: .63, width: .8 }, right: { at: [.42, .645, .425], depth: .63, width: .8 }, mid: { at: [0, .645, .425], depth: .63, width: .8 } };   // cushion top, front of the base (2026-11-16)
    return g; } });

register('bed', { tags: ['home', 'furniture', 'bedroom'], desc: 'Bed with pillow and blanket.', opts: { color: 'blanket' },
  build: ({ color = PAL.pink } = {}) => { const g = g0(); put(g, G.box(1.1, .35, 2.1), toon(PAL.wood), { y: .18 }); put(g, G.box(1.1, .8, .08), toon(PAL.woodDark), { y: .4, z: -1.05 });
    put(g, G.rbox(1.02, .18, 2, .06), toon(PAL.offwhite), { y: .44 }); put(g, G.rbox(1.06, .12, 1.4, .05), toon(color), { y: .55, z: .3 }); put(g, G.rbox(.6, .14, .32, .07), toon(0xffffff), { y: .58, z: -.78 }); return g; } });

register('door', { tags: ['home', 'building', 'entrance'], desc: 'Door in a frame with a number. open: 0..1', opts: { open: '0..1', number: 'text', color: '' },
  build: ({ open = 0, number = '12', color = 0x5a2e22 } = {}) => { const g = g0(); put(g, G.box(1.1, 2.2, .12), toon(PAL.offwhite), { y: 1.1, z: -.02 });
    put(g, G.box(.92, 2.05, .02), toon(0x0a0810), { y: 1.05, z: .045, noInk: true }); const hinge = group(g, { x: -.46, z: .06, ry: -open * 1.5 });
    put(hinge, G.box(.9, 2.04, .06), toon(color), { x: .45, y: 1.04 }); put(hinge, G.sph(.035), toon(PAL.gold), { x: .8, y: 1.05, z: .05 });
    put(g, G.plane(.3, .2), glow(0xffffff, { map: textTex(number, { w: 256, h: 160, bg: '#f2d79a', fg: '#2b2230', font: 'bold 110px Helvetica', key: 'dn' + number }) }), { y: 2.35, z: .07, noInk: true }); return g; } });

register('window-frame', { tags: ['building', 'wall', 'window'], aliases: ['window'], desc: 'Window frame with cross mullions (put a sky/city behind it).', opts: { w: '', h: '' },
  build: ({ w = 2, h = 1.6, color = PAL.offwhite } = {}) => { const g = g0(), m = toon(color); put(g, G.box(w, .08, .14), m, { y: h }); put(g, G.box(w, .1, .2), m, {}); put(g, G.box(.08, h, .14), m, { x: -w / 2, y: h / 2 }); put(g, G.box(.08, h, .14), m, { x: w / 2, y: h / 2 }); put(g, G.box(.05, h, .1), m, { y: h / 2 }); put(g, G.box(w, .05, .1), m, { y: h / 2 }); return g; } });

register('cafe-table', { tags: ['cafe', 'street', 'furniture', 'table'], aliases: ['bistro-table'], desc: 'Round cafe table.', opts: {},
  build: () => { const g = g0(); put(g, G.cyl(.35, .35, .04, 32), toon(PAL.offwhite), { y: .74 }); put(g, G.cyl(.025, .025, .72, 10), toon(PAL.black), { y: .37 }); put(g, G.cyl(.22, .24, .03, 24), toon(PAL.black), { y: .015 }); return g; } });

register('water-cooler', { tags: ['office', 'kitchen'], desc: 'Office water cooler.', opts: {},
  build: () => { const g = g0(); put(g, G.rbox(.36, .95, .36, .04), toon(PAL.offwhite), { y: .475 }); put(g, G.cyl(.15, .15, .4, 20), toon(0x9fd6ff, { transparent: true, opacity: .8 }), { y: 1.15 }); put(g, G.box(.06, .05, .04), toon(PAL.blue), { x: -.07, y: .7, z: .19 }); put(g, G.box(.06, .05, .04), toon(PAL.red), { x: .07, y: .7, z: .19 }); return g; } });

// helper to build another registered asset without inking twice (props compose props)

export function buildOf(name, o) { const s = find(name); const out = s.build(o); return out.isObject3D ? out : out.root; }
