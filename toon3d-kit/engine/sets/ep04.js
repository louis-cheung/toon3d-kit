// Rich System Ep 4 "Spend It All" (2026-11-15): three new sets. New file; nothing else in the engine changes.
//   ethan-kitchen   Ethan's cramped kitchen at 6 PM: the kitchen-nook run on the back wall, a tiny two-seat table under a pendant lamp
//                   (a visible warm beam and a pool on the table), a window onto the dusk city, a door with his EATS bag on a hook.
//                   Dressed x -5..5 so a 16:9 re-render has room (rule 15).
//   mall-hall       a huge bright two-storey mall hall under a glass roof: a glossy cream-and-white marble floor with light streaks (it
//                   reads as a reflection), shopfronts both sides (the KICKS sneaker store first on the right), a glass balcony upstairs,
//                   palms in planters, benches, hanging banners, sun shafts with dust. The hall runs along -z from z 6 to z -44.
//                   Behind the KICKS front (x 5..13) is the store inside: a lit wall of sneakers, a glass display case with the gold watch,
//                   the counter with the card terminal.
//   marina-night    marina-yacht at night (11 PM): the same yacht and dock under a starry navy sky with the city lit across the water,
//                   dark water with long light reflections, cool moonlight, warm deck light. Everything else as marina-yacht.
import { THREE, toon, toonGloss, glow, G, put, group, ctex, rng, pointLight, lightBeam, lightPool, dustMotes } from '../core.js';
import { register, raw, find } from '../registry.js';

// =====================================================================================================================
// ethan-kitchen
// =====================================================================================================================
const lino = () => ctex(512, 512, (x, w) => { const n = 8, s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = (i + j) % 2 ? '#e8dcc4' : '#b84a3c'; x.fillRect(i * s, j * s, s, s); }
  x.fillStyle = 'rgba(0,0,0,.06)'; for (let i = 0; i < 40; i++) x.fillRect((i * 97) % w, (i * 53) % w, 30, 3); }, { key: 'k4-lino', repeat: [6, 5] });
const kWall = () => ctex(512, 512, (x, w, h) => { x.fillStyle = '#f0b84a'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.16)'; for (let i = 0; i < 16; i++) x.fillRect(i * 32 + 10, 0, 8, h);
  x.fillStyle = '#c9862a'; x.fillRect(0, h * .78, w, h * .22); x.fillStyle = '#fff2d8'; x.fillRect(0, h * .77, w, 8); }, { key: 'k4-wall', repeat: [3, 1] });
const duskCity = () => ctex(512, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3a2a8a'); g.addColorStop(.55, '#ff6a8a'); g.addColorStop(.8, '#ffb36a'); g.addColorStop(1, '#ffd88a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  const r = rng(4); for (let i = 0; i < 9; i++) { const bw = 40 + r() * 60, bh = 140 + r() * 240, bx = i * 60 - 20; x.fillStyle = i % 2 ? '#2a1f5a' : '#33276a'; x.fillRect(bx, h - bh, bw, bh); for (let j = 0; j < 18; j++) if (r() < .5) { x.fillStyle = '#ffd88a'; x.fillRect(bx + 6 + (j % 3) * 12, h - bh + 10 + Math.floor(j / 3) * 22, 7, 10); } } }, { key: 'k4-city' });
register('ethan-kitchen', {
  kind: 'set', tags: ['kitchen', 'apartment', 'home', 'evening', 'rich-system'], aliases: ['tiny-kitchen-set'],
  desc: "Ethan's cramped kitchen at 6 PM (Rich System Ep 4). Back wall z -2.4 (the kitchen-nook run on it, x -2.6..0.8), left wall x -3.2 with a dusk-city window, right wall x 3.2 with the front door and his orange EATS bag on a hook; mustard striped walls, a red-and-cream checker lino floor, ceiling 2.7. A tiny two-seat table at the origin (top .74, 70 cm) under a pendant lamp that throws a visible warm beam and a pool on the table; a wall clock (6:00), a calendar. Spots: chairL (Ethan's chair, facing +x), chairR, table [0, .74, 0]. Cameras: hook (low medium-wide on the table), high (high wide of the whole room), main.",
  opts: {},
  build: () => {
    const g = new THREE.Group(), H = 2.7, ZB = -2.4, XL = -3.2, XR = 3.2;
    put(g, G.plane(12, 10), toon(0xffffff, { map: lino() }), { rx: -Math.PI / 2, z: 1, noInk: true, shadow: false }).receiveShadow = true;
    put(g, G.box(12, H, .2), toon(0xffffff, { map: kWall() }), { y: H / 2, z: ZB - .1 });
    put(g, G.box(.2, H, 10), toon(0xffffff, { map: kWall() }), { x: XL - .1, y: H / 2, z: 1 }); put(g, G.box(.2, H, 10), toon(0xffffff, { map: kWall() }), { x: XR + .1, y: H / 2, z: 1 });
    put(g, G.plane(12, 10), toon(0xf6ecd8), { rx: Math.PI / 2, y: H, z: 1, noInk: true });
    const nook = raw('kitchen-nook'); nook.position.set(-.9, 0, ZB); g.add(nook);
    // the window on the left wall (dusk city), a frame, a little plant on the sill
    put(g, G.plane(1.5, 1.1), new THREE.MeshBasicMaterial({ map: duskCity(), toneMapped: false }), { x: XL + .02, y: 1.6, z: -.6, ry: Math.PI / 2, noInk: true, shadow: false });
    for (const [w, h, y, z] of [[.08, 1.2, 1.6, -1.38], [.08, 1.2, 1.6, .18], [.08, .08, 2.18, -.6], [.08, .08, 1.02, -.6]]) put(g, G.box(.12, h, w === .08 && h === .08 ? 1.64 : w), toon(0xfbf6ee), { x: XL + .05, y, z });
    put(g, G.box(.24, .05, 1.7), toon(0xfbf6ee), { x: XL + .12, y: 1.02, z: -.6 }); g.add(raw('plant', { at: [XL + .15, 1.05, -.2], size: .35 }));
    // the door on the right wall, his bag on a hook, a little mat
    put(g, G.box(.06, 2.1, 1.0), toon(0x8a4a2a), { x: XR - .03, y: 1.05, z: .6 }); put(g, G.sph(.04, 10, 8), toon(0xf2c230), { x: XR - .08, y: 1.0, z: .22 });
    const bag = raw('delivery-bag'); bag.position.set(XR - .25, 1.62, 1.55); bag.rotation.y = -Math.PI / 2; g.add(bag);
    put(g, G.plane(.9, .55), toon(0x3a5a8a), { rx: -Math.PI / 2, x: XR - .6, y: .01, z: .6, noInk: true });
    // wall clock (6:00) and a calendar on the back wall right of the nook
    const clk = group(g, { x: 1.7, y: 2.05, z: ZB + .03 }); put(clk, G.cyl(.22, .22, .05, 28), toon(0xffffff), { rx: Math.PI / 2 }); put(clk, G.torus(.22, .025, 28), toon(0xe2463b), {});
    put(clk, G.plane(.38, .38), new THREE.MeshBasicMaterial({ transparent: true, map: ctex(256, 256, (x) => { x.strokeStyle = '#241726'; x.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; x.lineWidth = 6; x.beginPath(); x.moveTo(128 + Math.cos(a) * 100, 128 + Math.sin(a) * 100); x.lineTo(128 + Math.cos(a) * 115, 128 + Math.sin(a) * 115); x.stroke(); }
      x.lineWidth = 12; x.beginPath(); x.moveTo(128, 128); x.lineTo(128, 200); x.stroke(); x.lineWidth = 8; x.beginPath(); x.moveTo(128, 128); x.lineTo(128, 40); x.stroke(); }, { key: 'k4-clock' }) }), { z: .03, noInk: true });
    put(g, G.plane(.5, .62), new THREE.MeshBasicMaterial({ toneMapped: false, map: ctex(200, 248, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#e2463b'; x.fillRect(0, 0, w, 56); x.fillStyle = '#fff'; x.font = '900 34px Helvetica'; x.textAlign = 'center'; x.fillText('NOV', w / 2, 40);
      x.fillStyle = '#b8b0c4'; for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) x.fillRect(12 + j * 26, 70 + i * 34, 20, 26); x.strokeStyle = '#e2463b'; x.lineWidth = 4; x.beginPath(); x.arc(12 + 3 * 26 + 10, 70 + 2 * 34 + 13, 16, 0, 7); x.stroke(); }, { key: 'k4-cal' }) }), { x: 2.55, y: 1.45, z: ZB + .02, noInk: true });
    // the table and two chairs
    const T = group(g, {}); put(T, G.rbox(.72, .045, .72, .02), toon(0xf4f0e6), { y: .74 }); put(T, G.box(.74, .015, .74), toon(0x2f8f86), { y: .712, noInk: true });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) put(T, G.cyl(.022, .022, .72, 8), toon(0x9aa0b0), { x: sx * .3, z: sz * .3, y: .36 });
    for (const [cx, ry] of [[-.62, Math.PI / 2], [.62, -Math.PI / 2]]) { const c = group(g, { x: cx, ry }); put(c, G.rbox(.42, .05, .42, .02), toon(0xe2463b), { y: .46 }); put(c, G.rbox(.42, .46, .04, .02), toon(0xe2463b), { y: .72, z: -.2 });
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) put(c, G.cyl(.018, .018, .46, 8), toon(0x9aa0b0), { x: sx * .17, z: sz * .17, y: .23 }); }
    // the pendant lamp over the table, its beam and pool
    const lamp = group(g, { y: H }); put(lamp, G.cyl(.008, .008, .5, 6), toon(0x241726), { y: -.25 }); put(lamp, new THREE.ConeGeometry(.2, .18, 24, 1, true), toon(0x2f8f86, { side: THREE.DoubleSide }), { y: -.56 });
    put(lamp, G.sph(.055, 12, 10), glow(0xfff2c8), { y: -.62, noInk: true });
    const beam = lightBeam({ from: [0, H - .62, 0], to: [0, .76, 0], r0: .16, r1: .62, color: 0xffd9a0, strength: .22, dust: 18 }); g.add(beam);
    g.add(lightPool({ at: [0, .766, 0], r: .55, color: 0xffd08a, strength: .6 })); g.add(lightPool({ at: [0, .006, .2], r: 1.6, color: 0xffc070, strength: .25 }));
    const lights = [(s) => pointLight(s, 0, H - .7, 0, 0xffd9a0, 9, 6), (s) => pointLight(s, XL + .5, 1.6, -.6, 0xff9ab0, 3, 4)];
    return { root: g, shadowSize: 6, lights,
      light: { base: 'night', hemi: [0xffe6c8, 0x5a3a6a, 1.35], sun: [0xffd8a8, 1.4, [-3, 6, 4]], fill: [0xa8b4ff, .6], sky: [[0, '#2a1f5a'], [1, '#ff8a6a']] },
      cameras: { main: { pos: [0, 1.5, 4.2], look: [0, 1.0, 0], fov: 46 }, hook: { pos: [.3, .95, 2.6], look: [0, 1.2, 0], fov: 44 }, high: { pos: [1.9, 2.55, 3.1], look: [-.3, .6, -.6], fov: 54 } },
      spots: { chairL: [-.62, 0, 0], chairR: [.62, 0, 0], table: [0, .74, 0], door: [2.6, 0, .6], stove: [-.9, 0, -1.6] },
      keys: { default: { kind: 'lamp', at: [0, H - .62, 0], color: 0xffd9a0, power: 14, reach: 2.6, dist: 8 } } };
  },
});

// =====================================================================================================================
// mall-hall
// =====================================================================================================================
const marble = () => ctex(1024, 1024, (x, w) => {
  x.fillStyle = '#f4efe6'; x.fillRect(0, 0, w, w); const n = 4, s = w / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = (i + j) % 2 ? '#f6f2ea' : '#e9dfd0'; x.fillRect(i * s, j * s, s, s); }
  const r = rng(12); x.strokeStyle = 'rgba(150,130,120,.35)'; x.lineWidth = 2;
  for (let k = 0; k < 30; k++) { x.beginPath(); let a = r() * w, b = r() * w; x.moveTo(a, b); for (let q = 0; q < 6; q++) { a += (r() - .5) * 120; b += (r() - .3) * 90; x.lineTo(a, b); } x.stroke(); }
  x.strokeStyle = '#c9a24a'; x.lineWidth = 6; for (let i = 0; i <= n; i++) { x.beginPath(); x.moveTo(i * s, 0); x.lineTo(i * s, w); x.stroke(); x.beginPath(); x.moveTo(0, i * s); x.lineTo(w, i * s); x.stroke(); }
}, { key: 'mall-marble', repeat: [4, 20] });
function shopFront(name, wall, sign, glowCol, art) {   // a facade texture: a lit window, a sign band
  return ctex(1024, 768, (x, w, h) => {
    x.fillStyle = wall; x.fillRect(0, 0, w, h);
    x.fillStyle = sign; x.fillRect(0, 0, w, 150); x.fillStyle = '#ffffff'; x.font = '900 104px Helvetica, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(name, w / 2, 80, w - 60);
    const gr = x.createLinearGradient(0, 200, 0, h); gr.addColorStop(0, glowCol); gr.addColorStop(1, '#ffffff'); x.fillStyle = gr; x.fillRect(60, 200, w - 120, h - 200);
    x.strokeStyle = '#2a2236'; x.lineWidth = 14; x.strokeRect(60, 200, w - 120, h - 200); x.beginPath(); x.moveTo(w / 2, 200); x.lineTo(w / 2, h); x.stroke();
    art && art(x, w, h);
  }, { key: 'mall-front-' + name });
}
const ARTS = {
  kicks: (x, w, h) => { for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { const cx = 130 + c * 150, cy = 280 + r * 120; x.fillStyle = ['#e2463b', '#3f8ee0', '#2fae5a', '#ffd23f', '#141220', '#c06aff'][(r + c) % 6];
    x.beginPath(); x.moveTo(cx - 50, cy + 20); x.quadraticCurveTo(cx - 40, cy - 20, cx, cy - 10); x.quadraticCurveTo(cx + 30, cy + 5, cx + 50, cy + 20); x.closePath(); x.fill(); x.fillStyle = '#ffffff'; x.fillRect(cx - 52, cy + 18, 104, 10); } },
  time: (x, w, h) => { for (let c = 0; c < 5; c++) { const cx = 160 + c * 175, cy = 480; x.strokeStyle = '#c9a24a'; x.lineWidth = 16; x.beginPath(); x.arc(cx, cy, 50, 0, 7); x.stroke(); x.fillStyle = '#1e3a2e'; x.beginPath(); x.arc(cx, cy, 40, 0, 7); x.fill(); } },
  bags: (x, w, h) => { for (let c = 0; c < 4; c++) { const cx = 190 + c * 210, cy = 520; x.fillStyle = ['#e2463b', '#141220', '#ffb6c8', '#c9a24a'][c]; x.beginPath(); x.roundRect(cx - 60, cy - 50, 120, 100, 20); x.fill(); x.strokeStyle = x.fillStyle; x.lineWidth = 10; x.beginPath(); x.arc(cx, cy - 50, 34, Math.PI, 0); x.stroke(); } },
  toys: (x, w, h) => { for (let c = 0; c < 6; c++) { x.fillStyle = ['#ffd23f', '#3fd0ff', '#ff6ad5', '#7dff6a', '#ff8a2a', '#c06aff'][c]; x.beginPath(); x.arc(140 + c * 150, 500 + (c % 2) * 60, 46, 0, 7); x.fill(); } },
  cafe: (x, w, h) => { for (let c = 0; c < 4; c++) { x.fillStyle = '#6a3a2a'; x.beginPath(); x.roundRect(170 + c * 210, 470, 90, 110, 14); x.fill(); x.fillStyle = '#ffffff'; x.fillRect(170 + c * 210, 470, 90, 20); } },
};
register('mall-hall', {
  kind: 'set', tags: ['mall', 'shopping', 'interior', 'bright', 'store', 'sneakers', 'rich-system'], aliases: ['shopping-mall'],
  desc: 'A huge bright two-storey mall hall under a glass roof (Rich System Ep 4). Hall x -6..6 along -z (z 6..-44), floor y 0: glossy cream marble with gold seams and soft light streaks; shopfronts both sides every 8 m (right: KICKS at z -2, TIME at z -18, TOYS at z -34; left: BAGS, CAFE, KICKS 2); a glass balcony upstairs at y 5; palms in round planters and benches down the middle; banners; sun shafts with dust from the skylights. The KICKS store inside is behind the right wall (x 6.3..13, z -6..2): a lit wall of sneakers on the back (x 12.9), a glass display case with the gold watch, the counter at x 9.2 with a card terminal. Spots: hallStart [0, 0, 4], hallKicks [4.2, 0, -2], counter [9.2, 0, -2], buyer [8.4, 0, -2], case [10.2, 0, -4.6]. Cameras: follow (behind, low), hallWide, storeCounter, storeWall.',
  opts: {},
  build: () => {
    const g = new THREE.Group(), H = 10, X = 6, Z0 = 6, Z1 = -44;
    const fl = put(g, G.plane(2 * X, Z0 - Z1), toonGloss ? toonGloss(0xffffff, { map: marble(), cut: .9, gloss: 1.0 }) : toon(0xffffff, { map: marble() }), { rx: -Math.PI / 2, z: (Z0 + Z1) / 2, noInk: true, shadow: false }); fl.receiveShadow = true;
    // fake reflections: soft vertical light streaks on the floor under each lit shopfront and down the middle
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) g.add(lightPool({ at: [s * 4.6, .008, -2 - i * 8], r: 1.4, sx: .7, sz: 2.2, color: s > 0 ? 0xffe6c0 : 0xd8e8ff, strength: .35 }));
    for (let i = 0; i < 7; i++) g.add(lightPool({ at: [0, .007, 4 - i * 7], r: 1.6, sx: 1.2, sz: 1.6, color: 0xffffff, strength: .3 }));
    // the two side walls: shopfronts at street level, a band, the balcony and upper shops
    const fronts = [['KICKS', '#2a3a8a', '#e2463b', '#ffe6c0', ARTS.kicks], ['BAGS', '#5a2a5a', '#d8336a', '#ffe0f0', ARTS.bags], ['TIME', '#1e3a2e', '#c9a24a', '#fff2c8', ARTS.time], ['CAFE', '#4a2a1e', '#2fae5a', '#ffe8c8', ARTS.cafe], ['TOYS', '#2a4a8a', '#ffb21e', '#e8f4ff', ARTS.toys], ['KICKS 2', '#3a2a6a', '#3f8ee0', '#e8f0ff', ARTS.kicks]];
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) {
      const k = (i * 2 + (s > 0 ? 0 : 1)) % fronts.length, [name, wall, sign, gl, art] = s > 0 ? fronts[[0, 2, 4, 1, 3, 5][i]] : fronts[[1, 3, 5, 0, 2, 4][i]], z = -2 - i * 8;
      if (!(s > 0 && i === 0)) put(g, G.plane(7.6, 5.7), new THREE.MeshBasicMaterial({ map: shopFront(name, wall, sign, gl, art), toneMapped: false }), { x: s * (X - .02), y: 2.85, z, ry: -s * Math.PI / 2, noInk: true, shadow: false });
      put(g, G.box(.3, 5.7, .4), toon(0xf4efe6), { x: s * X, y: 2.85, z: z - 4 });   // pilasters between shops
    }
    // the KICKS front on the right at z -2 is a real opening: glass panes either side of a wide door, the store behind
    const kz = -2;
    put(g, G.box(.3, 1.5, 8), toon(0xf4efe6), { x: X, y: 6.0, z: kz });
    put(g, G.plane(7.6, 1.2), new THREE.MeshBasicMaterial({ map: ctex(1024, 160, (x, w, h) => { x.fillStyle = '#e2463b'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = '900 120px Helvetica, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('KICKS', w / 2, h / 2 + 6); }, { key: 'mall-kicks-sign' }), toneMapped: false }), { x: X - .17, y: 5.6, z: kz, ry: -Math.PI / 2, noInk: true });
    for (const dz of [-2.9, 2.9]) put(g, G.box(.06, 4.4, 1.8), new THREE.MeshBasicMaterial({ color: 0xcfeaff, transparent: true, opacity: .25 }), { x: X, y: 2.2, z: kz + dz, noInk: true });
    for (const dz of [-3.8, -2.0, 2.0, 3.8]) put(g, G.box(.12, 4.4, .12), toon(0x2a2236), { x: X, y: 2.2, z: kz + dz });
    put(g, G.box(.3, 1.3, 8), toon(0xf4efe6), { x: X, y: 5.0, z: kz });
    // upper level: a balcony slab on both sides with glass rails, upper shop fronts
    for (const s of [-1, 1]) { put(g, G.box(2.4, .4, Z0 - Z1), toon(0xf4efe6), { x: s * (X - 1.2), y: 5.6, z: (Z0 + Z1) / 2 });
      put(g, G.box(.04, 1.0, Z0 - Z1), new THREE.MeshBasicMaterial({ color: 0xbfe6ff, transparent: true, opacity: .3 }), { x: s * (X - 2.4), y: 6.3, z: (Z0 + Z1) / 2, noInk: true });
      put(g, G.box(.08, .06, Z0 - Z1), toonGloss ? toonGloss(0xd9a441, { cut: .85, gloss: 1 }) : toon(0xd9a441), { x: s * (X - 2.4), y: 6.82, z: (Z0 + Z1) / 2 });
      for (let i = 0; i < 6; i++) put(g, G.plane(7.6, 3.4), new THREE.MeshBasicMaterial({ map: shopFront(['SPORT', 'GLOW', 'HOME', 'TECH', 'BEAUTY', 'BOOKS'][(i + (s > 0 ? 0 : 3)) % 6], ['#3a2a6a', '#1e4a5a', '#5a3a2a', '#22304e', '#6a2a4a', '#2a4a3a'][i], ['#ff6ad5', '#3fd0ff', '#ffb21e', '#7dff6a', '#ff8a8a', '#ffd23f'][(i + 2) % 6], '#fff4e8', null), toneMapped: false }), { x: s * (X - .02), y: 7.7, z: -2 - i * 8, ry: -s * Math.PI / 2, noInk: true, shadow: false });
      put(g, G.box(.3, H, Z0 - Z1), toon(0xf4efe6), { x: s * (X + .2), y: H / 2, z: (Z0 + Z1) / 2 }); }
    // the glass roof: frames and a bright sky; sun shafts with dust
    put(g, G.plane(2 * X, Z0 - Z1), new THREE.MeshBasicMaterial({ color: 0xcfeaff, toneMapped: false, side: THREE.DoubleSide }), { rx: Math.PI / 2, y: H, z: (Z0 + Z1) / 2, noInk: true });
    for (let i = 0; i <= 25; i++) put(g, G.box(2 * X, .12, .12), toon(0xf4efe6), { y: H - .1, z: Z0 - i * 2 });
    put(g, G.box(.12, .12, Z0 - Z1), toon(0xf4efe6), { y: H - .1, z: (Z0 + Z1) / 2 });
    for (let i = 0; i < 6; i++) g.add(lightBeam({ from: [(i % 2 ? 1 : -1) * 1.4, H, 2 - i * 8], to: [(i % 2 ? 1 : -1) * 2.6, 0, -1 - i * 8], r0: 1.0, r1: 1.7, color: 0xfff2d8, strength: .1, shape: 'shaft', dust: 22, dustSize: .03, nearFade: 3 }));
    // down the middle: palms in planters, benches, a kiosk, hanging banners
    for (let i = 0; i < 6; i++) { const z = -6 - i * 8; put(g, G.cyl(.7, .6, .55, 24), toon(0xffffff), { x: 0, y: .27, z }); put(g, G.cyl(.68, .68, .05, 24), toon(0x6a4a2a), { x: 0, y: .55, z, noInk: true });
      g.add(raw('palm-tree', { at: [0, .5, z], scale: .55 }));
      for (const s of [-1, 1]) { const b = group(g, { x: s * 1.5, z }); put(b, G.rbox(.5, .08, 1.6, .03), toon(0xc98a4a), { y: .45 }); put(b, G.rbox(.08, .4, 1.6, .03), toon(0xc98a4a), { x: s * .25, y: .7 }); for (const dz of [-.65, .65]) put(b, G.box(.4, .45, .06), toon(0x2a2236), { y: .22, z: dz }); } }
    for (let i = 0; i < 5; i++) { const z = -4 - i * 9, col = ['#e2463b', '#3f8ee0', '#ffb21e', '#2fae5a', '#c06aff'][i];
      put(g, G.plane(1.4, 3.2), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false, map: ctex(128, 300, (x, w, h) => { x.fillStyle = col; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = '900 40px Helvetica'; x.textAlign = 'center'; x.save(); x.translate(w / 2, h / 2); x.rotate(-Math.PI / 2); x.fillText('SALE', 0, 14); x.restore(); }, { key: 'mall-banner' + i }) }), { x: (i % 2 ? 2.6 : -2.6), y: 7.4, z, ry: Math.PI / 2 * 0, noInk: true }); }
    // ---- the KICKS store inside (behind the right wall at z -2): x 6.3..13, z -6..2, ceiling 4.4
    const S = group(g, {}), sx0 = 6.3, sx1 = 13, sz0 = -6, sz1 = 2, SH = 4.4;
    put(S, G.plane(sx1 - sx0, sz1 - sz0), toon(0xffffff, { map: ctex(512, 512, (x, w) => { x.fillStyle = '#2a2236'; x.fillRect(0, 0, w, w); x.strokeStyle = '#3a3050'; x.lineWidth = 6; for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, w); x.stroke(); } }, { key: 'kicks-floor', repeat: [3, 3] }) }), { rx: -Math.PI / 2, x: (sx0 + sx1) / 2, y: .005, z: (sz0 + sz1) / 2, noInk: true });
    put(S, G.box(.2, SH, sz1 - sz0), toon(0xe9e2f4), { x: sx1 + .1, y: SH / 2, z: (sz0 + sz1) / 2 });
    for (const zz of [sz0 - .1, sz1 + .1]) put(S, G.box(sx1 - sx0, SH, .2), toon(0xe2463b), { x: (sx0 + sx1) / 2, y: SH / 2, z: zz });
    put(S, G.box(sx1 - sx0, .2, sz1 - sz0), toon(0x2a2236), { x: (sx0 + sx1) / 2, y: SH, z: (sz0 + sz1) / 2 });
    // the sneaker wall: lit shelves, rows of shoes
    const r = rng(9), SC = [0xe2463b, 0x3f8ee0, 0x2fae5a, 0xffd23f, 0x141220, 0xc06aff, 0xffffff, 0xff8a2a];
    for (let row = 0; row < 5; row++) { const y = .7 + row * .62; put(S, G.box(.3, .04, sz1 - sz0 - .6), toon(0xfbf6ee), { x: sx1 - .16, y, z: (sz0 + sz1) / 2 });
      put(S, G.box(.02, .02, sz1 - sz0 - .6), glow(0xfff2d0), { x: sx1 - .03, y: y + .5, z: (sz0 + sz1) / 2, noInk: true });
      for (let k = 0; k < 11; k++) { const z = sz0 + .55 + k * .66, c = SC[Math.floor(r() * SC.length)], sh = group(S, { x: sx1 - .22, y: y + .02, z, ry: -Math.PI / 2 + .25, s: 1.7 });
        put(sh, G.rbox(.1, .03, .26, .012), toon(0xffffff), { y: .015 }); put(sh, G.sph(.06, 14, 10), toon(c), { y: .06, z: -.02, s: [.85, .75, 1.9] }); } }
    S.add(lightPool({ normal: [-1, 0, 0], at: [sx1 - .01, 2.0, (sz0 + sz1) / 2], r: 3.0, sx: 1.4, color: 0xfff0d0, strength: .25 }));
    // the counter and the glass case with the gold watch
    const cz = -2; put(S, G.rbox(.9, 1.0, 2.6, .04), toon(0x141220), { x: 9.2, y: .5, z: cz }); put(S, G.box(.95, .04, 2.66), toonGloss ? toonGloss(0xf4efe6, { cut: .9, gloss: 1 }) : toon(0xf4efe6), { x: 9.2, y: 1.02, z: cz });
    put(S, G.box(.92, .05, 2.62), glow(0xe2463b), { x: 9.2, y: .1, z: cz, noInk: true });
    const caseG = group(S, { x: 10.2, z: -4.6 }); put(caseG, G.box(.8, .9, .8), toon(0x141220), { y: .45 }); put(caseG, G.box(.76, .5, .76), new THREE.MeshBasicMaterial({ color: 0xcfeaff, transparent: true, opacity: .22 }), { y: 1.15, noInk: true });
    const w1 = raw('gold-watch', { size: 2.2 }); w1.position.set(0, .9, .05); caseG.add(w1); caseG.add(lightPool({ at: [0, .905, 0], r: .4, color: 0xfff0b0, strength: .7 }));
    for (let i = 0; i < 3; i++) put(S, G.cyl(.25, .25, .05, 24), glow(0xfff2d0), { x: 8.4 + i * 1.6, y: SH - .12, z: cz, noInk: true });
    S.add(lightBeam({ from: [9.2, SH - .15, cz], to: [9.2, 1.05, cz], r0: .2, r1: .7, color: 0xfff0d0, strength: .14, dust: 12 }));
    const lights = [(s) => pointLight(s, 9.2, 3.6, cz, 0xfff0d8, 10, 8), (s) => pointLight(s, 11.5, 2.4, -2, 0xffe6c8, 6, 6), (s) => pointLight(s, 0, 7, -4, 0xffffff, 6, 18)];
    return { root: g, shadowSize: 18, lights, fog: [0xf6efe4, 26, 70],
      light: { base: 'white', hemi: [0xffffff, 0xd8c8b8, 1.65], sun: [0xfff2dc, 2.2, [4, 12, 6]], fill: [0xe0e8ff, .7], sky: [[0, '#bfe6ff'], [1, '#ffffff']] },
      cameras: { main: { pos: [0, 1.7, 9], look: [0, 1.6, -10], fov: 48 }, follow: { pos: [-.6, 1.3, 9.5], look: [.4, 1.5, -6], fov: 46 }, hallWide: { pos: [-4.5, 6.8, 8], look: [1, 1, -12], fov: 52 },
        storeCounter: { pos: [7.2, 1.55, .6], look: [9.4, 1.1, -2.4], fov: 44 }, storeWall: { pos: [7.0, 1.5, -.5], look: [12.9, 1.6, -2.5], fov: 50 } },
      spots: { hallStart: [0, 0, 4], hallKicks: [4.2, 0, -2], counter: [9.2, 0, -2], buyer: [8.4, 0, -2], case: [10.2, 0, -4.6], clerk: [9.9, 0, -2] },
      keys: { default: { kind: 'window', at: [0, 9, -4], color: 0xffffff, power: 40, reach: 12, dist: 30 } } };
  },
});

// =====================================================================================================================
// marina-night
// =====================================================================================================================
const nightSky = () => ctex(2048, 512, (x, w, h) => {
  const hz = h * .62, g = x.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, '#05081e'); g.addColorStop(.5, '#0e1446'); g.addColorStop(.85, '#26307a'); g.addColorStop(1, '#4a3a8a'); x.fillStyle = g; x.fillRect(0, 0, w, hz);
  const r = rng(31); for (let i = 0; i < 520; i++) { x.globalAlpha = .3 + r() * .7; x.fillStyle = r() < .85 ? '#ffffff' : '#ffe6b0'; const s = r() < .93 ? 2 : 3; x.fillRect(r() * w, r() * hz * .8, s, s); } x.globalAlpha = 1;
  // the moon
  x.fillStyle = '#fff6dc'; x.beginPath(); x.arc(w * .62, hz * .26, 26, 0, 7); x.fill(); x.fillStyle = 'rgba(255,246,220,.12)'; x.beginPath(); x.arc(w * .62, hz * .26, 70, 0, 7); x.fill();
  // the city glow on the horizon
  const cg = x.createLinearGradient(0, hz * .75, 0, hz); cg.addColorStop(0, 'rgba(120,90,200,0)'); cg.addColorStop(1, 'rgba(255,150,200,.35)'); x.fillStyle = cg; x.fillRect(0, hz * .75, w, hz * .25);
  x.fillStyle = '#0a0c26'; x.fillRect(0, hz, w, h - hz);
}, { key: 'marina-night-sky' });
const nightWater = () => ctex(512, 512, (x, w, h) => { x.fillStyle = '#0c1440'; x.fillRect(0, 0, w, h); const r = rng(3);
  for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(${120 + r() * 80},${140 + r() * 60},255,${.08 + r() * .14})`; x.fillRect(r() * w, r() * h, 20 + r() * 50, 2); } }, { key: 'marina-night-water', repeat: [40, 40] });
register('marina-night', {
  kind: 'set', tags: ['yacht', 'marina', 'night', 'dock', 'water', 'rich-system', 'outdoor'], aliases: ['yacht-night', 'dock-night'],
  desc: 'marina-yacht at night (Rich System Ep 4, 11 PM): the same white superyacht, dock and moored boats (all of marina-yacht\'s spots and cameras), under a starry navy sky with a moon and the city glowing across the water; dark navy water with long light reflections; a cool moon key and the warm deck and dock lamps. The dock walkway top is at y -1.33 along x at z -6.6 (2.4 m wide); spots dockMid [-6, -1.33, -6.6], dockFar [16, -1.33, -6.6], dockStern [-12, -1.33, -6.6]. Opts: party (false = a quiet deck).',
  opts: { party: 'true (default) = balloons and festoon lights on the deck' },
  build: (o = {}) => {
    const base = find('marina-yacht').build({ party: o.party ?? true, glow: .5 });
    const g = base.root;
    const sky = new THREE.Mesh(new THREE.CylinderGeometry(140, 140, 120, 64, 1, true), new THREE.MeshBasicMaterial({ map: nightSky(), side: THREE.BackSide, toneMapped: false, fog: false }));
    sky.position.y = -2 + 1 + (120 * .62 - 60); sky.rotation.y = Math.PI / 2; sky.userData.noInk = true; g.add(sky);
    put(g, G.plane(380, 380), new THREE.MeshBasicMaterial({ map: nightWater(), toneMapped: false }), { rx: -Math.PI / 2, y: -1.995, noInk: true, shadow: false });
    // long light reflections from the far city and the yacht's own lights
    const streak = (x0, z0, w, len, col, op) => put(g, G.plane(w, len), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), { rx: -Math.PI / 2, x: x0, y: -1.98, z: z0, noInk: true, shadow: false });
    const r = rng(5); for (let i = 0; i < 26; i++) streak(-60 + i * 5 + r() * 3, -40, .5 + r() * .6, 50, [0xffd88a, 0xff8ad0, 0x8fd0ff][i % 3], .18 + r() * .14);
    for (let i = 0; i < 9; i++) streak(-28 + i * 7, -5.0, .25, 3.0, 0xffe2a0, .35);
    for (let i = 0; i < 8; i++) streak(-10 + i * 2.2, 3.6, .3, 2.0, 0xffd98a, .3);
    // the dock boards get a wet sheen strip
    put(g, G.plane(70, .9), new THREE.MeshBasicMaterial({ color: 0x9ab0ff, transparent: true, opacity: .12, depthWrite: false, toneMapped: false }), { rx: -Math.PI / 2, y: -1.32, z: -6.6, noInk: true, shadow: false });
    base.light = { base: 'night', hemi: [0x9fb0ff, 0x1a1640, 1.05], sun: [0xb8c8ff, 1.3, [-8, 14, 10]], fill: [0x8fa0ff, .55], sky: [[0, '#05081e'], [.6, '#0e1446'], [1, '#26307a']] };
    base.fog = [0x141a4a, 60, 190];
    base.lights = [...(base.lights || []), (s) => pointLight(s, -6, .6, -6.4, 0xffe2a0, 6, 8), (s) => pointLight(s, 8, .6, -6.4, 0xffe2a0, 6, 8)];
    Object.assign(base.spots, { dockMid: [-6, -1.33, -6.6], dockFar: [16, -1.33, -6.6], dockStern: [-12, -1.33, -6.6], dockNear: [-2, -1.33, -6.6] });
    Object.assign(base.cameras, { night: { pos: [-1, 6, 40], look: [-2, 6, 0], fov: 50 }, dock: { pos: [-14, .1, -6.0], look: [0, -.4, -6.6], fov: 46 } });
    return base;
  },
});
