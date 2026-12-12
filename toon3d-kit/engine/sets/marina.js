// Rich System Ep 3 v2 (2026-11-15): marina-yacht, a white superyacht at a marina at dusk with a party on its aft deck.
// No reference from Louis (PLAYBOOK 12.1): designed from the thought-cloud picture (engine/props/dreams.js, 'yacht') so the real one matches it.
// Layout (1 unit = 1 m). The yacht lies along x, bow toward +x, stern at x -12. Its MAIN DECK is the floor, y 0. The water is at y -2.
//   Aft party deck: x -11.6..-3.2, z -2.7..2.7 (teak, glass rail round the stern and sides, a white U sofa at the stern, a bar against the
//   cabin's aft wall, a DJ table on the port side (-z), an overhang with downlights over the bar end, festoon lights from the radar arch to
//   the stern rail). Cabin x -3.2..8 (glass sliding doors aft, a long tinted window band), upper deck on it at y 2.5 with a rail and the arch.
//   The dock runs along x at z -6.6 (the port side), with lamp posts, bollards and two more yachts moored along it; across the water at -z
//   the marina lights and the city. The sky backdrop glows pink and orange on the horizon, strongest astern (-x), deep navy overhead.
// Animated through the same time hook as the dealership (the player's spinner clock): water shimmer, twinkling lights, a slow bob.
import { THREE, toon, glow, G, put, group, ctex, rng, pointLight } from '../core.js';
import { register, raw } from '../registry.js';

const c01 = (t) => Math.max(0, Math.min(1, t));
const WATER = -2, DECK = 0, STERN = -12, BOW = 13;
/** Same clock as engine/sets/dealer.js (not exported there): the player sets rotation.y = sec * .4 on every userData.spin object. */
function timeHook(root, fn) {
  const clock = new THREE.Object3D(); clock.userData.spin = true; root.add(clock); let last = null;
  clock.rotation._onChange(() => { clock.quaternion.setFromEuler(clock.rotation, false); const sec = clock.rotation.y / .4; if (sec !== last) { last = sec; fn(sec); } });
  fn(0);
}

// ---------- textures ----------
const skyWall = (glowDir) => ctex(2048, 512, (x, w, h) => {   // the far backdrop, wrapped round the cylinder: u = azimuth, v = height; the horizon at v .62
  const hz = h * .62; const g = x.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, '#141a52'); g.addColorStop(.22, '#33288a'); g.addColorStop(.46, '#8a3a9e'); g.addColorStop(.7, '#ff5a8a'); g.addColorStop(.88, '#ff9a6a'); g.addColorStop(1, '#ffd08a');
  x.fillStyle = g; x.fillRect(0, 0, w, hz);
  // the afterglow is strongest astern: a warm wash centred on glowDir (u 0..1)
  for (const off of [-1, 0, 1]) { const cx = (glowDir + off) * w, rg = x.createRadialGradient(cx, hz, 10, cx, hz, w * .22); rg.addColorStop(0, 'rgba(255,214,120,.95)'); rg.addColorStop(.35, 'rgba(255,120,110,.55)'); rg.addColorStop(1, 'rgba(255,120,110,0)'); x.fillStyle = rg; x.fillRect(0, 0, w, hz); }
  const r = rng(11); x.fillStyle = '#ffffff'; for (let i = 0; i < 160; i++) { const sy = r() * hz * .35; x.globalAlpha = .3 + r() * .7; x.fillRect(r() * w, sy, 2, 2); } x.globalAlpha = 1;   // first stars
  x.fillStyle = 'rgba(255,170,200,.55)'; for (let i = 0; i < 14; i++) { const cx = r() * w, cy = hz * (.55 + r() * .3), cw = 80 + r() * 160; x.beginPath(); x.ellipse(cx, cy, cw, 6 + r() * 6, 0, 0, 7); x.fill(); }   // thin lit clouds
  // below the horizon: the far shore, a dark band with the tiny lights of houses
  x.fillStyle = '#2a1e5a'; x.fillRect(0, hz, w, h - hz); x.fillStyle = '#ffd98a'; for (let i = 0; i < 400; i++) { x.globalAlpha = .5 + r() * .5; x.fillRect(r() * w, hz + 2 + r() * 8, 3, 2); } x.globalAlpha = 1;
}, { key: 'marina-sky-' + glowDir });
const waterTex = () => ctex(512, 512, (x, w, h) => {
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2c2f8a'); g.addColorStop(1, '#24287a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  const r = rng(5); for (let i = 0; i < 220; i++) { const y = r() * h, len = 20 + r() * 70; x.fillStyle = r() < .55 ? 'rgba(120,140,255,.35)' : 'rgba(255,150,190,.28)'; x.fillRect(r() * w, y, len, 3); }
  x.fillStyle = 'rgba(20,18,70,.45)'; for (let i = 0; i < 90; i++) x.fillRect(r() * w, r() * h, 30 + r() * 50, 4);
}, { key: 'marina-water', repeat: [26, 26] });
const hullTex = (name) => ctex(2048, 256, (x, w, h) => {   // u = x from STERN to BOW (25 m), v = y from -2.6 (bottom) to .6 (top)
  const Y = (y) => h - (y + 2.6) / 3.2 * h, X = (xx) => (xx - STERN) / (BOW - STERN) * w;
  x.fillStyle = '#fbfbff'; x.fillRect(0, 0, w, h);
  x.fillStyle = 'rgba(150,160,210,.35)'; x.fillRect(0, Y(-.6), w, Y(-1.5) - Y(-.6));                                // drawn shade low on the side
  x.fillStyle = '#1c2a6a'; x.fillRect(0, Y(-1.75), w, h - Y(-1.75));                                                 // navy boot stripe to the keel
  x.fillStyle = '#e6c25a'; x.fillRect(0, Y(-1.55), w, 7);                                                             // gold pinstripe
  x.fillStyle = '#26337e'; x.fillRect(0, Y(.05), w, Y(-.12) - Y(.05));                                                // the rub rail
  for (let i = 0; i < 13; i++) { const px = X(-9 + i * 1.6); x.fillStyle = '#26337e'; x.beginPath(); x.ellipse(px, Y(-.75), 12, 10, 0, 0, 7); x.fill(); x.fillStyle = '#ffd98a'; x.beginPath(); x.ellipse(px, Y(-.75), 8, 6.5, 0, 0, 7); x.fill(); }   // lit portholes
  if (name) { x.fillStyle = '#1c2a6a'; x.font = '900 64px Helvetica, Arial'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(name, X(-11.3), Y(-.95)); }
}, { key: 'marina-hull-' + name });
const deckTex = () => ctex(512, 512, (x, w, h) => {   // teak planks with black caulk lines, along x
  x.fillStyle = '#c4834c'; x.fillRect(0, 0, w, h); const r = rng(9), C = ['#c98a52', '#bb7a44', '#d09458', '#b47240'];
  for (let j = 0; j < 16; j++) { let u = -r() * 200; while (u < w) { const len = 140 + r() * 200; x.fillStyle = C[Math.floor(r() * 4)]; x.fillRect(u, j * 32, len, 32); x.fillStyle = 'rgba(80,40,20,.25)'; x.fillRect(u, j * 32, 3, 32); u += len; } }
  x.fillStyle = '#2a1a14'; for (let j = 0; j <= 16; j++) x.fillRect(0, j * 32 - 2, w, 4);
}, { key: 'marina-deck', repeat: [3, 2] });
const windowBand = () => ctex(1024, 128, (x, w, h) => {   // tinted glass with the warm cabin behind
  x.fillStyle = '#1e2560'; x.fillRect(0, 0, w, h); const r = rng(4);
  for (let i = 0; i < 12; i++) { x.fillStyle = r() < .7 ? 'rgba(255,196,120,.85)' : 'rgba(255,140,170,.7)'; x.fillRect(i * 86 + 10, 22, 54, 84); }
  x.fillStyle = 'rgba(255,255,255,.3)'; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(i * 220, h); x.lineTo(i * 220 + 40, h); x.lineTo(i * 220 + 100, 0); x.lineTo(i * 220 + 60, 0); x.fill(); }
}, { key: 'marina-windows' });
const barTex = () => ctex(512, 256, (x, w, h) => {   // the bar front: glossy black with an LED strip and a gold rim
  x.fillStyle = '#1a1630'; x.fillRect(0, 0, w, h); const g = x.createLinearGradient(0, 0, w, 0); ['#ff4fa0', '#7f5aff', '#3fd0ff', '#7f5aff', '#ff4fa0'].forEach((c, i) => g.addColorStop(i / 4, c));
  x.fillStyle = g; x.fillRect(0, h * .7, w, 14); x.fillStyle = '#e6c25a'; x.fillRect(0, 0, w, 10);
  x.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 6; i++) x.fillRect(i * 90 + 20, 20, 30, h * .6);
}, { key: 'marina-bar' });
const djTex = () => ctex(512, 256, (x, w, h) => {
  x.fillStyle = '#16122a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { x.fillStyle = ['#ff4fa0', '#3fd0ff', '#ffd23f', '#7bd65a'][(i + j) % 4]; x.globalAlpha = .55 + .45 * ((i * 3 + j) % 2); x.beginPath(); x.arc(32 + i * 64, 40 + j * 58, 16, 0, 7); x.fill(); }
  x.globalAlpha = 1;
}, { key: 'marina-dj' });

// ---------- pieces ----------
/** The hull: the side profile extruded across z and pinched to a point at the bow. */
function hullGeo() {
  const s = new THREE.Shape(); s.moveTo(STERN, DECK - .06); s.lineTo(-1, DECK - .06); s.lineTo(4, DECK + .02); s.quadraticCurveTo(10, DECK + .2, BOW, DECK + .6);
  s.quadraticCurveTo(BOW - .8, -1.2, BOW - 2.2, -2.4); s.lineTo(STERN + .6, -2.6); s.quadraticCurveTo(STERN, -2.5, STERN, DECK - .06);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 5.8, bevelEnabled: false, curveSegments: 16 }); geo.translate(0, 0, -2.9);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const xx = p.getX(i), k = xx < 3 ? 1 : Math.max(.03, 1 - Math.pow((xx - 3) / (BOW - 3 + .3), 1.7)); const low = c01((-p.getY(i)) / 2.6); p.setZ(i, p.getZ(i) * k * (1 - .14 * low)); }
  geo.computeVertexNormals(); return geo;
}
function railRun(g, a, b, h = 1.0, n = 6, y0 = DECK) {   // a glass rail: posts, glass panels and a chrome top rail from a to b (standing on y0)
  const glass = new THREE.MeshBasicMaterial({ color: 0x9fdcff, transparent: true, opacity: .22, depthWrite: false, side: THREE.DoubleSide }), chrome = toon(0xe9ecf6);
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), ry = -Math.atan2(dz, dx);
  const m = put(g, G.box(L, h * .82, .03), glass, { x: (a[0] + b[0]) / 2, y: y0 + h * .45, z: (a[1] + b[1]) / 2, ry, noInk: true, shadow: false });
  put(g, G.cyl(.03, .03, L, 8), chrome, { x: (a[0] + b[0]) / 2, y: y0 + h, z: (a[1] + b[1]) / 2, rz: Math.PI / 2, ry, shadow: false }).rotation.order = 'YXZ';
  for (let i = 0; i <= n; i++) { const u = i / n; put(g, G.cyl(.025, .025, h, 8), chrome, { x: a[0] + dx * u, y: y0 + h / 2, z: a[1] + dz * u, shadow: false }); }
  return m;
}
function sofaU(g, x0, z0) {   // a white U lounge sofa across the stern with navy and coral cushions
  const white = toon(0xf6f4ee), navy = toon(0x26337e), coral = toon(0xff6f7a), gold = toon(0xe6c25a);
  put(g, G.rbox(.9, .42, 5.0, .08), white, { x: x0, y: .21, z: z0 }); put(g, G.rbox(.3, .5, 5.0, .08), white, { x: x0 - .45, y: .55, z: z0 });
  for (const s of [-1, 1]) { put(g, G.rbox(1.8, .42, .9, .08), white, { x: x0 + 1.25, y: .21, z: z0 + s * 2.1 }); put(g, G.rbox(1.8, .5, .3, .08), white, { x: x0 + 1.25, y: .55, z: z0 + s * 2.55 }); }
  [[-1.7, navy], [-.9, coral], [0, gold], [.9, coral], [1.7, navy]].forEach(([z, m]) => put(g, G.rbox(.16, .4, .5, .08), m, { x: x0 - .22, y: .66, z: z0 + z, rz: -.15 }));
  put(g, G.cyl(.55, .55, .36, 28), toon(0xe9dcc4), { x: x0 + 1.35, y: .18, z: z0 });   // round cocktail table
  put(g, G.cyl(.14, .1, .26, 18), toon(0xd9dce6), { x: x0 + 1.3, y: .49, z: z0 - .1 });   // ice bucket
  put(g, G.cyl(.04, .04, .32, 10), toon(0x1f5a3a), { x: x0 + 1.33, y: .62, z: z0 - .08, rz: .3 }); put(g, G.cyl(.045, .045, .06, 10), gold, { x: x0 + 1.39, y: .78, z: z0 - .08, rz: .3 });   // the bottle
  for (const [dx, dz] of [[.2, .25], [-.15, .3]]) { put(g, G.cyl(.03, .02, .14, 10), new THREE.MeshBasicMaterial({ color: 0xfff2c0, transparent: true, opacity: .7 }), { x: x0 + 1.35 + dx, y: .43, z: z0 + dz, shadow: false }); }
}
function balloons(g, x, z, seed) {
  const r = rng(seed), cols = [0xffd23f, 0xff4fa0, 0xffd23f, 0x3fd0ff];
  for (let i = 0; i < 4; i++) { const h = 1.6 + r() * .6, ox = (r() - .5) * .4, oz = (r() - .5) * .4; put(g, G.sph(.2, 18, 14), toon(cols[i]), { x: x + ox, y: h, z: z + oz, s: [1, 1.18, 1] });
    put(g, G.cyl(.004, .004, h - 1.0, 4), toon(0x241726), { x: x + ox * .5, y: 1.0 + (h - 1.0) / 2 - .1, z: z + oz * .5, noInk: true, shadow: false }); }
}
function hullMesh(parent, name) {   // the hull with its side texture placed by the shape's own (x, y) UVs
  const m = put(parent, hullGeo(), toon(0xffffff, { map: hullTex(name) }), {}), ht = m.material.map;
  ht.repeat.set(1 / (BOW - STERN), 1 / 3.2); ht.offset.set(-STERN / (BOW - STERN), 2.6 / 3.2); ht.wrapS = ht.wrapT = THREE.ClampToEdgeWrapping; ht.needsUpdate = true; return m;
}
function smallYacht(g, x, z, len, ry, seed) {   // a simpler moored yacht for the background
  const y = group(g, { x, z, ry, s: len / 25 }); const r = rng(seed);
  hullMesh(y, '');
  put(y, G.rbox(8, 2.2, 4.2, .3), toon(0xf4f4fa), { x: 2, y: 1.1 });
  put(y, G.box(8.1, .7, 4.3), toon(0xffffff, { map: windowBand() }), { x: 2, y: 1.3, noInk: true });
  put(y, G.rbox(4.5, 1.4, 3.4, .3), toon(0xf4f4fa), { x: 2.5, y: 2.9 });
  if (r() < .7) { const bulbs = raw('string-lights', { points: [[2.5, 4.2, 0], [-10, .9, 0]], sag: .4, spacing: .9, size: .06, halo: .4 }); y.add(bulbs); }
  return y;
}

register('marina-yacht', {
  kind: 'set', tags: ['yacht', 'boat', 'marina', 'party', 'sea', 'water', 'dusk', 'night', 'rich', 'rich-system', 'outdoor'], aliases: ['yacht', 'yacht-party', 'superyacht'],
  desc: 'A white superyacht at a marina at dusk with a party on its aft deck (Rich System Ep 3 v2). The yacht lies along x, bow +x, stern at x -12; its main deck is the floor (y 0) and the water is at y -2. Aft party deck x -11.6..-3.2, z -2.7..2.7: teak planks, a glass rail round the stern and sides, a white U sofa across the stern with navy/coral/gold cushions, a cocktail table with an ice bucket and a bottle, a bar with an LED strip against the cabin\'s aft wall (glass sliding doors, the warm cabin behind), a DJ table with glowing pads and two speakers on the port side, gold and pink balloons, an overhang with downlights over the bar end, festoon lights from the radar arch down to the stern rail. The hull: white with a navy boot stripe, a gold pinstripe, lit portholes and a cyan underwater glow; a tinted window band down the cabin, an upper deck with a rail and the arch. The dock runs along x at z -6.6 (port side) with lamp posts, bollards and two more yachts moored along it; across the water the marina lights, a far shore and a city skyline, all dressed wide for 16:9. The sky glows pink and orange on the horizon astern (-x) and goes deep navy overhead with the first stars. Animated: the water shimmers and the festoon bulbs twinkle. Cameras: main = wide (side view from the water, the whole yacht, like the thought cloud), drone (high, from astern), deck (on the party deck looking aft to the sunset), deckRev (from the stern sofa looking forward at the bar), rail (low by the starboard rail, the sea behind), bow. Spots: deck (mid party deck), dance1..dance6 (round it), bar, barStool, dj, sofa (seated, stern), rail (starboard rail), stern, upper (upper deck).',
  opts: { name: "text on the stern quarter ('' = none)", party: 'false = no balloons and festoon lights (a quiet deck)', glow: 'where the afterglow is strongest, as a fraction of the way round the backdrop (.5 = astern, -x)' },
  build: ({ name = '', party = true, glow: glowAt = .5 } = {}) => {
    const g = new THREE.Group(), anim = [];
    // ---- sky backdrop and the water
    const sky = new THREE.Mesh(new THREE.CylinderGeometry(150, 150, 120, 64, 1, true), new THREE.MeshBasicMaterial({ map: skyWall(glowAt), side: THREE.BackSide, toneMapped: false, fog: false }));
    sky.position.y = WATER + 1 + (120 * .62 - 60); sky.rotation.y = Math.PI / 2; sky.userData.noInk = true; g.add(sky);   // the painted horizon (v .62) just above the water line
    const wt = waterTex(); const water = put(g, G.plane(400, 400), glow(0xffffff, { map: wt }), { rx: -Math.PI / 2, y: WATER, noInk: true, shadow: false });
    // the afterglow's reflection on the water astern, and light streaks under the yacht and the dock lamps
    const streak = (x0, z0, w, len, col, op, ry = 0) => { const m = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
      const s = put(g, G.plane(w, len), m, { rx: -Math.PI / 2, x: x0, y: WATER + .02, z: z0, noInk: true, shadow: false }); s.rotation.z = ry; return s; };
    
    const ripples = []; const rr = rng(3);
    for (let i = 0; i < 110; i++) { const x0 = -14 - rr() * 120, spread = 1.2 + (-x0 - 14) * .07; const s = streak(x0, (rr() - .5) * spread, .25, 1.2 + rr() * 2.6, 0xffb070, .5, 0); ripples.push({ s, ph: rr() * 6, x0 }); }   // the sun's broken reflection astern: dashes across the water, wider far away
    for (let i = 0; i < 9; i++) streak(-9 + i * 1.6, 3.4, .2, 1.6, 0xffd98a, .25);                       // portholes on the water, starboard
    for (let i = 0; i < 9; i++) streak(-9 + i * 1.6, -3.4, .2, 1.6, 0xffd98a, .25);
    const under = [streak(-2, 3.6, 22, 1.6, 0x3fd0ff, .35), streak(-2, -3.6, 22, 1.6, 0x3fd0ff, .35)];   // underwater lights
    anim.push((sec) => { wt.offset.set(sec * .01, sec * .004); ripples.forEach(({ s, ph, x0 }) => { s.material.opacity = .25 + .3 * Math.sin(sec * 2 + ph); s.position.x = x0 + Math.sin(sec * .8 + ph) * .6; }); under.forEach((u, i) => { u.material.opacity = .28 + .08 * Math.sin(sec * 1.5 + i); }); });

    // ---- the yacht
    const Y = group(g);
    hullMesh(Y, name);
    put(Y, G.box(.6, .25, 5.0), toon(0xe9ecf6), { x: STERN - .25, y: -1.7, noInk: false });   // swim platform
    // deck
    const deckM = toon(0xffffff, { map: deckTex() }); put(Y, G.box(11.2, .06, 5.6), deckM, { x: -6.6, y: DECK - .03, noInk: true, shadow: false }).receiveShadow = true;
    put(Y, G.box(6, .06, 4.4), deckM, { x: 4, y: DECK + .04, noInk: true, shadow: false });
    // cabin x -3.2..8: white walls, the tinted window band, glass doors aft
    const white = toon(0xf6f6fa);
    put(Y, G.rbox(9.2, 2.5, 5.0, .12), white, { x: 1.4, y: 1.25 });
    for (const s of [-1, 1]) put(Y, G.box(8.4, .8, .04), toon(0xffffff, { map: windowBand() }), { x: 1.5, y: 1.5, z: s * 2.51, noInk: true });
    put(Y, G.box(.04, 2.0, 3.6), toon(0xffffff, { map: windowBand() }), { x: -3.22, y: 1.1, noInk: true });   // the glass doors
    for (const zz of [-1.8, 0, 1.8]) put(Y, G.box(.08, 2.1, .06), toon(0xd9dce6), { x: -3.24, y: 1.08, z: zz });
    // upper deck (a roof that runs aft over the bar end), its rail and the radar arch
    put(Y, G.rbox(11.0, .2, 5.2, .06), white, { x: .5, y: 2.6 });
    put(Y, G.rbox(5.0, 1.3, 4.0, .2), white, { x: 2.2, y: 3.35 }); put(Y, G.box(5.1, .45, 4.05), toon(0xffffff, { map: windowBand() }), { x: 2.2, y: 3.45, noInk: true });
    for (let i = 0; i < 5; i++) { const dl = put(Y, G.cyl(.09, .09, .03, 14), glow(0xfff0c8), { x: -4.4 + (i % 2) * .4, y: 2.49, z: -1.8 + i * .9, noInk: true, shadow: false }); }   // downlights
    const chrome = toon(0xe9ecf6);
    for (const s of [-1, 1]) { put(Y, G.cyl(.09, .11, 2.2, 12), chrome, { x: 3.9, y: 3.7 + .7, z: s * 1.7, rz: -.25 }); }
    put(Y, G.cyl(.1, .1, 3.6, 12), chrome, { x: 3.62, y: 5.3, rx: Math.PI / 2 }); put(Y, G.cyl(.4, .5, .18, 18), chrome, { x: 3.62, y: 5.55 }); put(Y, G.box(1.2, .08, .2), toon(0x26337e), { x: 3.62, y: 5.75 });   // arch + radar
    // rails round the aft deck
    railRun(Y, [STERN + .3, -2.7], [STERN + .3, 2.7], 1.0, 6); railRun(Y, [STERN + .3, 2.7], [-3.2, 2.7], 1.0, 8); railRun(Y, [STERN + .3, -2.7], [-3.2, -2.7], 1.0, 8);
    for (const s of [-1, 1]) { railRun(Y, [-3.2, s * 2.82], [6, s * 2.6], .9, 8); railRun(Y, [-4.9, s * 2.5], [5.8, s * 2.5], .85, 9, 2.7); }
    railRun(Y, [-4.9, -2.5], [-4.9, 2.5], .85, 4, 2.7);
    // bar against the cabin's aft wall
    put(Y, G.rbox(.7, 1.1, 3.0, .08), toon(0xffffff, { map: barTex() }), { x: -3.65, y: .55, z: .4 }); put(Y, G.rbox(.9, .08, 3.2, .04), toon(0xf4f0e8), { x: -3.65, y: 1.14, z: .4 });
    const bcols = [0x2fae5a, 0xe2463b, 0xe6c25a, 0x3fd0ff, 0x8a5aff];
    for (let i = 0; i < 7; i++) put(Y, G.cyl(.05, .05, .3 + (i % 3) * .06, 10), toon(bcols[i % 5]), { x: -3.5, y: 1.33, z: -.8 + i * .4 });
    for (let i = 0; i < 3; i++) { put(Y, G.cyl(.22, .22, .06, 18), toon(0xff6f7a), { x: -4.5, y: .78, z: -.4 + i * .9 }); put(Y, G.cyl(.04, .04, .75, 8), chrome, { x: -4.5, y: .38, z: -.4 + i * .9 }); }
    // DJ table on the port side, two speakers
    put(Y, G.rbox(1.6, .95, .7, .06), toon(0xffffff, { map: djTex() }), { x: -8.2, y: .48, z: -2.15 });
    for (const dx of [-.4, .4]) put(Y, G.cyl(.22, .22, .04, 24), toon(0x2a2440), { x: -8.2 + dx, y: .98, z: -2.15 });
    for (const dx of [-1.25, 1.25]) { put(Y, G.rbox(.5, 1.2, .5, .05), toon(0x1a1630), { x: -8.2 + dx, y: .6, z: -2.2 }); for (const yy of [.35, .85]) put(Y, G.cyl(.15, .15, .02, 20), glow(0x7f5aff), { x: -8.2 + dx, y: yy, z: -1.94, rx: Math.PI / 2, noInk: true }); }
    sofaU(Y, STERN + .9, 0);
    if (party) {
      balloons(Y, -10.9, 2.45, 2); balloons(Y, -10.9, -2.45, 7); balloons(Y, -4.0, 2.35, 9);
      for (const pts of [[[3.6, 5.6, 1.5], [-11.6, 1.1, 2.6]], [[3.6, 5.6, -1.5], [-11.6, 1.1, -2.6]], [[3.6, 5.6, 0], [-11.6, 1.2, 0]]]) {
        const sl = raw('string-lights', { points: pts, sag: .16, spacing: .55, size: .05, halo: .35, strength: .9 }); Y.add(sl); anim.push((sec) => sl.traverse((o) => o.userData.update?.(sec))); }
    }
    // the party light: a warm glow over the deck, pink and cyan from the DJ
    // ---- the dock (port side), moored yachts, lamp posts, the marina and the city across the water
    const dock = group(g, { z: -6.6 });
    put(dock, G.box(70, .25, 2.4), toon(0x9a6a44), { x: 0, y: WATER + .55 }); for (let i = 0; i < 24; i++) put(dock, G.cyl(.12, .12, 2.2, 10), toon(0x6a4630), { x: -34 + i * 3, y: WATER - .2, z: 1.15 });
    for (let i = 0; i < 9; i++) { const lx = -28 + i * 7, lp = group(dock, { x: lx, y: WATER + .67, z: 1.0 }); put(lp, G.cyl(.05, .07, 2.4, 10), toon(0x1e2440), { y: 1.2 }); put(lp, G.sph(.16, 14, 10), glow(0xfff0c0), { y: 2.45, noInk: true });
      const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: ctex(64, 64, (x) => { const rg = x.createRadialGradient(32, 32, 2, 32, 32, 32); rg.addColorStop(0, 'rgba(255,230,170,.9)'); rg.addColorStop(1, 'rgba(255,230,170,0)'); x.fillStyle = rg; x.fillRect(0, 0, 64, 64); }, { key: 'marina-halo' }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
      h.position.y = 2.45; h.scale.setScalar(1.3); h.userData.noInk = true; lp.add(h); streak(lx, -6.6 + 1.6, .25, 2.2, 0xffe2a0, .35); }
    for (let i = 0; i < 12; i++) put(dock, G.cyl(.1, .12, .3, 10), toon(0x2a2440), { x: -26 + i * 5, y: WATER + .82, z: .9 });
    smallYacht(g, -30, -10.5, 18, 0, 3); smallYacht(g, 28, -10.5, 20, Math.PI, 8); smallYacht(g, 34, 9, 15, Math.PI, 5);
    { const sk = raw('skyline', { n: 30, seed: 21, spread: 200, base: '#3a2f86', minH: 2, maxH: 7, dim: .85 }); sk.position.set(10, WATER, -118); g.add(sk); }   // the city, far across the bay
    { const sk = raw('skyline', { n: 14, seed: 7, spread: 90, base: '#4a3a96', minH: 1.5, maxH: 4 }); sk.position.set(-20, WATER, -62); g.add(sk); }        // low marina buildings
    for (const [x, z, h] of [[-48, -26, 9], [52, -30, 7]]) { const lh = group(g, { x, z, y: WATER }); put(lh, G.cyl(.7, 1.0, h, 16), toon(0xf4f0e8), { y: h / 2 }); put(lh, G.cyl(.75, .75, .8, 16), toon(0xe2463b), { y: h * .7 }); put(lh, G.sph(.6, 14, 10), glow(0xfff2b0), { y: h + .4, noInk: true }); }   // lighthouses
    timeHook(g, (sec) => anim.forEach((f) => f(sec)));
    return { root: g, shadowSize: 14,
      light: { base: 'dusk', hemi: [0xffd0e0, 0x3a2a7a, 1.25], sun: [0xffb088, 2.2, [-14, 6, 4]], fill: [0x9fb0ff, .75], sky: [[0, '#141a52'], [.5, '#3a2a86'], [.82, '#a03a8e'], [1, '#ff7a7a']] },
      fog: [0x6a3a8e, 45, 170],
      lights: [(s) => pointLight(s, -4.3, 2.3, .3, 0xffd9a0, 6, 6), (s) => pointLight(s, -8.2, 1.6, -1.6, 0xff6ad0, 5, 5), (s) => pointLight(s, -9.5, 2.2, 1.5, 0x8fe0ff, 4, 6), (s) => pointLight(s, -7, 3.6, 0, 0xffe0b0, 6, 9)],
      cameras: {
        main: { pos: [-1, 4.2, 34], look: [-1, 2.2, 0], fov: 46 },
        wide: { pos: [-1, 4.2, 34], look: [-1, 2.2, 0], fov: 46 },
        drone: { pos: [-26, 12, 10], look: [-6, .5, 0], fov: 46 },
        deck: { pos: [-3.9, 1.65, 1.6], look: [-9.5, 1.2, -.4], fov: 46 },
        deckRev: { pos: [-10.6, 1.7, 1.0], look: [-4.5, 1.2, 0], fov: 46 },
        rail: { pos: [-6.0, 1.1, 2.4], look: [-7.5, 1.3, -.5], fov: 44 },
        bow: { pos: [16, 1.5, 6], look: [4, 1.2, 0], fov: 46 },
      },
      spots: { deck: [-7.2, 0, 0], dance1: [-6.2, 0, 1.4], dance2: [-8.4, 0, 1.3], dance3: [-6.4, 0, -1.3], dance4: [-8.6, 0, -1.0], dance5: [-9.6, 0, .4], dance6: [-5.4, 0, .2],
        bar: [-4.5, 0, .4], barStool: [-4.5, .5, -.4], dj: [-8.2, 0, -1.55], sofa: [STERN + .95, .45, 0], rail: [-7.0, 0, 2.2], stern: [-10.6, 0, 0], upper: [2.0, 2.7, 0] },
      keys: { default: { kind: 'lamp', at: [-7, 3.2, .4], color: 0xffd9b0, power: 30, reach: 5, dist: 16 }, bar: { kind: 'lamp', at: [-4.3, 2.3, .3], color: 0xffd9a0, power: 10, reach: 2.6, dist: 10 } },
      mood: { ambient: .5, sun: .55, fill: .4, others: .7, glowFloor: .8, sky: .9, vignette: .16, contrast: 1.06, floorAmount: .45 } };
  },
});
