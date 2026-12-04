// backyard (2026-11-15, "He Spent $40 On Her Engagement Ring" v2): the uncle's backyard turned into a $400 wedding.
// Layout (metres; the camera mostly looks toward -z):
//   the house's back wall at z -8.5 (x -7.5..4.5): lap siding, a red back door on a concrete stoop (x -3.2) with a porch lamp, a lit window
//   with a flower box (x 1.5), a small kitchen window (x -6), gutters, a shingled roof; patio, grill, hose reel, spare chairs against the wall.
//   cedar fences: left x -9 (a gate at z 1.25 onto the street), right x +8, front z +8.6, back-right z -8.6. A big shade tree at (5.4, -6.3).
//   the ceremony: a wedding-arch at (0, -5.4), an aisle runner along x 0, rows of white folding chairs either side facing the arch,
//   string lights from the eaves to the tree and two poles, a folding table with a party cloth on the right (x 4.6, z -1.8).
//   the street (street: true): the gate open, a sidewalk, curb and road on the left (x < -9), a bus stop, houses across the road.
// Dressed wide (PLAYBOOK §14): fences, neighbours' houses, trees and bushes all round, so a 16:9 lens from any camera sees a finished world.
import { THREE, toon, toonGloss, glow, G, put, group, ctex, rng, hex, pointLight, lightPool, lightBeam, dustMotes, timeHook } from '../core.js';
import { register, raw } from '../registry.js';

const PI = Math.PI;
const css = (c) => '#' + new THREE.Color(hex(c)).getHexString();

function lawnTex() {
  return ctex(1024, 1024, (x, w, h) => {
    x.fillStyle = '#6cae4c'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? 'rgba(255,255,210,.07)' : 'rgba(20,60,10,.07)'; x.fillRect(0, i * h / 4, w, h / 4); }   // mowing stripes
    const R = rng(21);
    for (let i = 0; i < 2600; i++) { const px = R() * w, py = R() * h, l = 6 + R() * 10; x.strokeStyle = R() < .5 ? 'rgba(40,100,30,.35)' : 'rgba(160,215,110,.35)'; x.lineWidth = 2; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (R() - .5) * 4, py - l); x.stroke(); }   // blades
    for (let i = 0; i < 60; i++) { const px = R() * w, py = R() * h; x.fillStyle = 'rgba(70,140,50,.5)'; for (let k = 0; k < 3; k++) { x.beginPath(); x.arc(px + Math.cos(k * 2.1) * 5, py + Math.sin(k * 2.1) * 5, 5, 0, 7); x.fill(); } }   // clover
    for (let i = 0; i < 40; i++) { const px = R() * w, py = R() * h; x.fillStyle = '#ffffff'; for (let k = 0; k < 6; k++) { x.beginPath(); x.arc(px + Math.cos(k) * 3.5, py + Math.sin(k) * 3.5, 2.4, 0, 7); x.fill(); } x.fillStyle = '#ffd23f'; x.beginPath(); x.arc(px, py, 2.2, 0, 7); x.fill(); }   // daisies
  }, { key: 'lawn1', repeat: [7, 6] });
}
function patchTex() {   // a trampled patch: flattened, yellowed grass with soft edges (alpha)
  return ctex(256, 256, (x, w, h) => { const R = rng(7);
    const g = x.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(176,160,84,.75)'); g.addColorStop(.55, 'rgba(160,150,80,.5)'); g.addColorStop(1, 'rgba(150,150,80,0)');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) { const a = R() * 6.3, d = R() * w * .42, px = w / 2 + Math.cos(a) * d, py = h / 2 + Math.sin(a) * d; x.strokeStyle = `rgba(120,110,50,${.25 + R() * .25})`; x.lineWidth = 2; x.beginPath(); x.moveTo(px, py); x.lineTo(px + 10 + R() * 8, py + (R() - .5) * 5); x.stroke(); }   // grass pressed flat one way
    for (let i = 0; i < 18; i++) { const px = w * (.2 + R() * .6), py = h * (.2 + R() * .6); x.fillStyle = 'rgba(110,80,50,.35)'; x.beginPath(); x.ellipse(px, py, 9, 5, R() * 3, 0, 7); x.fill(); }   // muddy shoe prints
  }, { key: 'trampled' });
}
function runnerTex() {
  return ctex(128, 1024, (x, w, h) => { x.fillStyle = '#fbf9f4'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8e2d6'; for (let i = 0; i < 64; i++) { x.beginPath(); x.arc(4, i * 16 + 8, 6, -PI / 2, PI / 2); x.fill(); x.beginPath(); x.arc(w - 4, i * 16 + 8, 6, PI / 2, PI * 1.5); x.fill(); }
    x.strokeStyle = 'rgba(200,190,170,.5)'; x.lineWidth = 2; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(10, i * 120 + 30); x.lineTo(w - 10, i * 120 + 40); x.stroke(); }   // wrinkles
    const R = rng(3); for (let i = 0; i < 70; i++) { x.fillStyle = R() < .5 ? '#ff8fa8' : '#e2463b'; x.beginPath(); x.ellipse(14 + R() * (w - 28), R() * h, 4, 2.6, R() * 3, 0, 7); x.fill(); }   // petals
  }, { key: 'aisle-runner' });
}
function sidingTex(col, trim) {
  return ctex(512, 512, (x, w, h) => { const base = new THREE.Color(hex(col)); x.fillStyle = css(col); x.fillRect(0, 0, w, h);
    for (let j = 0; j < 16; j++) { const y = j * 32; x.fillStyle = '#' + base.clone().multiplyScalar(.8).getHexString(); x.fillRect(0, y + 26, w, 6); x.fillStyle = '#' + base.clone().lerp(new THREE.Color(1, 1, 1), .18).getHexString(); x.fillRect(0, y, w, 4); }
    x.fillStyle = 'rgba(80,60,40,.06)'; for (let i = 0; i < 30; i++) x.fillRect((i * 97) % w, 0, 3, h); }, { key: 'siding' + col + trim, repeat: [4, 2] });
}
function shingleTex() {
  return ctex(512, 256, (x, w, h) => { x.fillStyle = '#4a4f63'; x.fillRect(0, 0, w, h); const R = rng(5);
    for (let j = 0; j < 8; j++) for (let i = 0; i < 17; i++) { const sx = i * 32 + (j % 2) * 16, sy = j * 32; x.fillStyle = `hsl(228, 12%, ${26 + R() * 10}%)`; x.fillRect(sx + 1, sy + 1, 30, 30); x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(sx, sy + 28, 32, 4); } }, { key: 'shingles', repeat: [6, 3] });
}
function concreteTex(seams = 128) {
  return ctex(256, 256, (x, w, h) => { x.fillStyle = '#c9c6c0'; x.fillRect(0, 0, w, h); const R = rng(8); for (let i = 0; i < 500; i++) { x.fillStyle = R() < .5 ? 'rgba(0,0,0,.06)' : 'rgba(255,255,255,.08)'; x.fillRect(R() * w, R() * h, 2, 2); }
    x.strokeStyle = 'rgba(70,70,70,.45)'; x.lineWidth = 3; for (let i = 0; i <= w; i += seams) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); } }, { key: 'concrete' + seams, repeat: [1, 8] });
}
function asphaltTex() {
  return ctex(512, 512, (x, w, h) => { x.fillStyle = '#4e5264'; x.fillRect(0, 0, w, h); const R = rng(4); for (let i = 0; i < 1400; i++) { x.fillStyle = R() < .5 ? 'rgba(0,0,0,.12)' : 'rgba(255,255,255,.07)'; x.fillRect(R() * w, R() * h, 2, 2); }
    x.strokeStyle = 'rgba(30,30,40,.5)'; x.lineWidth = 3; x.beginPath(); x.moveTo(60, 0); x.bezierCurveTo(90, 160, 30, 300, 80, 512); x.stroke(); }, { key: 'asphalt', repeat: [2, 8] });
}
function curtainWindowTex(lit) {
  return ctex(256, 192, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, lit ? '#ffe2a8' : '#8fb4d8'); g.addColorStop(1, lit ? '#ffc070' : '#5a7aa8'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(90,50,30,.55)'; x.fillRect(w * .55, h * .45, 40, 60); x.fillStyle = '#fff2c8'; x.beginPath(); x.moveTo(w * .55 - 10, h * .45); x.lineTo(w * .55 + 50, h * .45); x.lineTo(w * .55 + 34, h * .3); x.lineTo(w * .55 + 6, h * .3); x.closePath(); x.fill();   // a lamp inside
    for (const s of [0, 1]) { x.fillStyle = '#e8706a'; x.beginPath(); x.moveTo(s ? w : 0, 0); x.quadraticCurveTo(s ? w - 70 : 70, h * .5, s ? w - 30 : 30, h); x.lineTo(s ? w : 0, h); x.closePath(); x.fill(); x.fillStyle = 'rgba(255,255,255,.25)'; for (let k = 0; k < 4; k++) { x.beginPath(); x.arc(s ? w - 20 - k * 12 : 20 + k * 12, 30 + k * 40, 5, 0, 7); x.fill(); } } }, { key: 'curtwin' + lit });
}
function hydrangea(parent, at, s, col, seed) { const g = group(parent, { x: at[0], y: 0, z: at[2] }), R = rng(seed);
  put(g, G.sph(.55 * s, 14, 10), toon(0x3f8a45), { y: .4 * s, s: [1.3, .8, 1] });
  for (let i = 0; i < 9; i++) { const a = R() * 6.3, d = R() * .5 * s; put(g, G.sph(.17 * s, 12, 8), toon(col), { x: Math.cos(a) * d, y: (.55 + R() * .25) * s, z: Math.sin(a) * d * .7 + .15 * s }); }
  return g; }
function neighbour(parent, at, ry, col, roofCol, seed, o = {}) {   // a neighbour's house seen over the fence (simple, readable, lit windows)
  const g = group(parent, { x: at[0], z: at[2], ry }), W = o.w ?? 8, H = o.h ?? 3.2, D = 6;
  put(g, G.box(W, H, D), toon(0xffffff, { map: sidingTex(col) }), { y: H / 2 });
  const rf = new THREE.CylinderGeometry(D * .62, D * .62, W + .4, 3, 1); put(g, rf, toon(roofCol), { y: H + D * .3, rz: PI / 2, s: [1, .9, 1] });
  for (const wx of [-W * .3, W * .1, W * .32]) { put(g, G.box(1, 1.1, .06), glow(seed % 2 ? 0xffe6a8 : 0xcfe4ff), { x: wx, y: 1.7, z: D / 2 + .02, noInk: true }); put(g, G.box(1.14, .1, .1), toon(0xfbf8f2), { x: wx, y: 1.1, z: D / 2 + .05 }); }
  return g;
}

register('backyard', {
  kind: 'set', tags: ['backyard', 'yard', 'garden', 'outdoor', 'wedding', 'suburb', 'house', 'red-flag-tea'], aliases: ['backyard-wedding', 'yard-wedding'],
  desc: 'The uncle\'s backyard dressed as a $400 wedding, late afternoon. The house\'s back wall (lap siding, red back door on a stoop with a porch lamp, a lit window with a flower box, gutters, shingled roof), patio, grill, hose reel, spare chairs leaning on the wall; ' +
    'cedar fences on every side with a gate on the left, a big shade tree back right, hydrangeas, neighbours\' houses over the fences; a lawn with mowing stripes, daisies and trampled patches; ' +
    'a white wedding-arch with roses at (0, -5.4), an aisle runner with petals, rows of white folding chairs either side facing the arch, warm string lights from the eaves to the tree and two poles, a folding table with a party cloth (cake goes on spot tableTop). ' +
    'street: true opens the gate onto a sidewalk, curb and road with a bus stop and houses across (spot bus + set.busRy for a city-bus-doors that pulls up; guests walk set.guestPath). Dressed wide for 16:9.',
  opts: { chairs: 'number of folding chairs (32; 8 a row, front rows first; 0 = none)', arch: 'true (default) | false', street: 'true = the gate open onto the street and the curb (default false: the fence closed)', time: "'afternoon' (default, warm low sun) | 'day' | 'dusk' | 'night'",
    cake: 'true = the sheet-cake and its 300 forks on the table (default false: place it yourself on spot tableTop)', runner: 'false = no aisle runner', practical: 'true (default) = the visible practical light: string light halos, the porch lamp pool, a sun shaft with dust', table: 'false = no folding table', gateOpen: '0..1 or [t0, t1] the gate (default 1 with street, 0 without)' },
  build: (o = {}) => {
    const g = new THREE.Group(), time = o.time || 'afternoon', street = !!o.street, practical = o.practical !== false;
    const night = time === 'night', dusk = time === 'dusk';
    // ---- ground: the lawn, trampled patches, the aisle runner, the patio ----
    const lawn = put(g, G.plane(80, 60), toon(0xffffff, { map: lawnTex() }), { rx: -PI / 2, z: -2, noInk: true, shadow: false }); lawn.receiveShadow = true;
    const pm = new THREE.MeshToonMaterial({ map: patchTex(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    for (const [x, z, sx, sz, r] of [[0, 4.9, 2.2, 1.6, 0], [-4.3, 6.8, 3.2, 2.2, .4], [-.4, 8.8, 2, 1.4, .1], [0, -3.9, 2.4, 1.3, .3], [-.1, .4, 1.5, 5, 0], [-7.2, 1.5, 2.8, 1.4, .2], [-5, 2.9, 2.6, 1.3, -.5], [2.7, 5.4, 2.4, 1.6, .6], [3.5, 4.4, 1.2, .9, 1.2], [3.9, -1.7, 1.6, 2.4, 0], [-2.2, -6.9, 2, 1.2, 0], [1.8, 6.6, 1.4, 1, .2]])
      { const p = put(g, G.plane(sx, sz), pm, { rx: -PI / 2, ry: 0, y: .006, x, z, noInk: true, shadow: false }); p.rotation.z = r; p.receiveShadow = true; p.renderOrder = 1; }
    if (o.runner !== false) { const r = put(g, G.plane(1.0, 8.6), toon(0xffffff, { map: runnerTex() }), { rx: -PI / 2, y: .012, z: -.15, noInk: true, shadow: false }); r.receiveShadow = true; }
    const patio = put(g, G.box(5.2, .06, 2.0), toon(0xffffff, { map: concreteTex(64) }), { x: -3.4, y: .03, z: -7.45 }); patio.receiveShadow = true;
    // ---- the house's back wall ----
    const HX0 = -7.5, HX1 = 4.5, HW = HX1 - HX0, HC = (HX0 + HX1) / 2, HZ = -8.5, HH = 3.0, trim = toon(0xfbf8f2);
    const wallM = toon(0xffffff, { map: sidingTex(0x9cc4c8) });
    const DOOR = { x: -3.2, w: 1.0, h: 2.15 }, WIN = { x: 1.4, w: 1.9, h: 1.3, y: 1.0 }, KWIN = { x: -6.0, w: .9, h: .9, y: 1.35 };
    // the wall in pieces round the door and the two windows (holes so the lit glass sits inside)
    const holes = [DOOR, WIN, KWIN].map((q) => [q.x - q.w / 2, q.x + q.w / 2, q.y ?? 0, (q.y ?? 0) + q.h]).sort((a, b) => a[0] - b[0]);
    let cx = HX0; for (const [a, b, y0, y1] of holes) { put(g, G.box(a - cx, HH, .3), wallM, { x: (cx + a) / 2, y: HH / 2, z: HZ }); if (y0 > 0) put(g, G.box(b - a, y0, .3), wallM, { x: (a + b) / 2, y: y0 / 2, z: HZ }); put(g, G.box(b - a, HH - y1, .3), wallM, { x: (a + b) / 2, y: (HH + y1) / 2, z: HZ }); cx = b; }
    put(g, G.box(HX1 - cx, HH, .3), wallM, { x: (cx + HX1) / 2, y: HH / 2, z: HZ });
    put(g, G.box(HW + .2, .25, .32), toon(0xe9e4da), { x: HC, y: .12, z: HZ + .02 });   // foundation
    for (const x of [HX0, HX1]) put(g, G.box(.16, HH, .36), trim, { x, y: HH / 2, z: HZ });   // corner boards
    // roof, fascia, gutter, downspout
    const roof = put(g, G.box(HW + .8, .16, 4.4), toon(0xffffff, { map: shingleTex() }), { x: HC, y: HH + 1.05, z: HZ - 1.85, rx: -.5 });
    put(g, G.box(HW + .8, .22, .1), trim, { x: HC, y: HH + .05, z: HZ + .2 });
    put(g, G.box(HW + .9, .14, .16), toonGloss(0xf4f2ee, { cut: .93 }), { x: HC, y: HH - .02, z: HZ + .32 });
    put(g, G.box(.09, HH, .09), toonGloss(0xf4f2ee, { cut: .93 }), { x: HX1 - .3, y: HH / 2, z: HZ + .3 });
    // back door: red with four panes, white trim, a step, a porch lamp
    put(g, G.box(DOOR.w + .2, DOOR.h + .14, .14), trim, { x: DOOR.x, y: (DOOR.h + .14) / 2, z: HZ + .05 });
    const door = put(g, G.box(DOOR.w - .04, DOOR.h - .04, .08), toonGloss(0xc8423a, { cut: .9, gloss: .6 }), { x: DOOR.x, y: DOOR.h / 2 + .02, z: HZ + .1 });
    for (let i = 0; i < 4; i++) put(g, G.box(.32, .32, .02), glow(night || dusk ? 0xffd89a : 0xbfe0ff), { x: DOOR.x - .18 + (i % 2) * .36, y: 1.55 + Math.floor(i / 2) * .36, z: HZ + .15, noInk: true });
    put(g, G.sph(.04, 10, 8), toonGloss(0xe6c25a), { x: DOOR.x + .38, y: 1.0, z: HZ + .17 });
    put(g, G.box(1.6, .18, .8), toon(0xbfbcb6), { x: DOOR.x, y: .09, z: HZ + .55 }); put(g, G.box(1.6, .18, .5), toon(0xbfbcb6), { x: DOOR.x, y: .27, z: HZ + .4 });   // concrete steps
    const lampX = DOOR.x + .85; put(g, G.box(.16, .26, .12), toon(0x2a2430), { x: lampX, y: 2.25, z: HZ + .2 }); const lampGlass = put(g, G.box(.12, .18, .1), glow(0xffd08a), { x: lampX, y: 2.24, z: HZ + .24, noInk: true }); lampGlass.userData.practical = true;
    // the big window with a flower box, and the small kitchen window
    for (const q of [WIN, KWIN]) { put(g, G.plane(q.w, q.h), new THREE.MeshBasicMaterial({ map: curtainWindowTex(true), toneMapped: false }), { x: q.x, y: q.y + q.h / 2, z: HZ - .02, noInk: true, shadow: false }).userData.practical = true;
      for (const [w, h, dx, dy] of [[q.w + .2, .1, 0, q.h + .05], [q.w + .3, .1, 0, -.05], [.1, q.h, -q.w / 2 - .05, q.h / 2], [.1, q.h, q.w / 2 + .05, q.h / 2], [.05, q.h, 0, q.h / 2]]) put(g, G.box(w, h, .14), trim, { x: q.x + dx, y: q.y + dy, z: HZ + .08 }); }
    put(g, G.box(WIN.w + .1, .24, .3), toon(0x7a4a2a), { x: WIN.x, y: WIN.y - .2, z: HZ + .3 });
    { const R = rng(12); for (let i = 0; i < 9; i++) { put(g, G.sph(.1, 10, 8), toon(0x3f8a45), { x: WIN.x - .85 + i * .21, y: WIN.y - .02, z: HZ + .32, s: [1, .8, .8] }); put(g, G.sph(.065, 10, 8), toon(i % 3 ? 0xe2463b : 0xff8fb0), { x: WIN.x - .85 + i * .21 + (R() - .5) * .06, y: WIN.y + .07, z: HZ + .4 }); } }
    // patio clutter: a kettle grill, a hose reel, two pots, spare chairs against the wall, a cooler
    { const k = group(g, { x: -6.3, z: -7.2 }); put(k, new THREE.SphereGeometry(.32, 20, 12, 0, PI * 2, PI / 2, PI / 2), toonGloss(0x22232b, { cut: .9 }), { y: .78 }); put(k, new THREE.SphereGeometry(.32, 20, 10, 0, PI * 2, 0, PI / 2), toonGloss(0x22232b, { cut: .9 }), { y: .8, s: [1, .8, 1] });
      put(k, G.cyl(.03, .03, .06, 8), toon(0xb9bfcc), { y: 1.08 }); for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; put(k, G.cyl(.018, .018, .8, 6), toon(0x2a2a30), { x: Math.cos(a) * .2, y: .4, z: Math.sin(a) * .2, rz: Math.cos(a) * .12, rx: -Math.sin(a) * .12 }); } }
    { const h = group(g, { x: 3.75, z: -8.0, ry: -.3 }); put(h, G.torus(.26, .06, 24), toon(0x3faa4a), { y: .45 }); put(h, G.torus(.2, .05, 24), toon(0x3faa4a), { y: .45, z: .02 }); put(h, G.box(.62, .06, .3), toon(0x5a6070), { y: .03 }); for (const s of [-1, 1]) put(h, G.box(.04, .5, .04), toon(0x5a6070), { x: s * .3, y: .27 }); }
    for (const [x, c] of [[-4.2, 0xe2463b], [-2.2, 0xffd23f]]) { put(g, G.cyl(.2, .15, .34, 14), toon(0xc8763f), { x, y: .17 + .06, z: -7.9 }); for (let i = 0; i < 5; i++) put(g, G.sph(.1, 10, 8), i % 2 ? toon(0x3f8a45) : toon(c), { x: x + Math.cos(i * 1.3) * .1, y: .48 + (i % 2) * .05, z: -7.9 + Math.sin(i * 1.3) * .08 }); }
    for (let i = 0; i < 4; i++) { const c = raw('folding-chair', { folded: 1 }); c.position.set(2.9 + i * .07, .02, -8.15); c.rotation.x = -.18; g.add(c); }   // the rented spares
    { const c = group(g, { x: 4.2, z: .6, ry: -.4 }); put(c, G.rbox(.6, .36, .4, .04), toonGloss(0x2f6fe0, { cut: .9 }), { y: .2 }); put(c, G.rbox(.62, .07, .42, .03), toonGloss(0xf6f3ec, { cut: .9 }), { y: .41 }); }   // cooler
    // ---- fences, gate, the tree, bushes, the neighbours ----
    const gateOpen = o.gateOpen ?? (street ? 1 : 0);
    const fl = raw('wood-fence', { len: 20.2, gate: { at: 0, w: 1.2, open: gateOpen } }); fl.position.set(-9, 0, 1.25); fl.rotation.y = PI / 2; g.add(fl);
    const fr = raw('wood-fence', { len: 20.2 }); fr.position.set(8, 0, 1.45); fr.rotation.y = -PI / 2; g.add(fr);
    const ff = raw('wood-fence', { len: 17 }); ff.position.set(-.5, 0, 11.55); ff.rotation.y = PI; g.add(ff);
    const fb = raw('wood-fence', { len: 3.5 }); fb.position.set(6.25, 0, -8.6); g.add(fb);
    const fbl = raw('wood-fence', { len: 1.5 }); fbl.position.set(-8.25, 0, -8.6); g.add(fbl);
    const tree = raw('yard-tree', { h: 6.6, seed: 5 }); tree.position.set(5.4, 0, -6.3); g.add(tree);
    for (const [at, s, c, sd] of [[[7.3, 0, -3.6], 1.1, 0x7fa8ff, 1], [[7.3, 0, 1.6], 1, 0xff9ad0, 2], [[7.3, 0, 6.2], 1.15, 0x9a8aff, 3], [[7.3, 0, 10.6], 1, 0xff9ad0, 8], [[-8.3, 0, 9.6], 1, 0xff9ad0, 4], [[-8.3, 0, -5.6], 1.05, 0x7fa8ff, 5], [[3.6, 0, 10.8], .95, 0xffffff, 6], [[-4.8, 0, 10.8], 1.1, 0x7fa8ff, 7]]) hydrangea(g, at, s, c, sd);
    neighbour(g, [14, 0, -1], -PI / 2, 0xf0d6a8, 0x8a4a3a, 1, { w: 10 }); neighbour(g, [3, 0, 20], PI, 0xd8b8e0, 0x4a4f63, 2, { w: 9 }); neighbour(g, [-6, 0, -17], 0, 0xc8dcb0, 0x6a3a2a, 3, { w: 10 }); neighbour(g, [12, 0, -14], -PI / 4, 0xf2c4b0, 0x4a4f63, 4);
    for (const [x, z, h, sd] of [[11, -7, 7.5, 11], [12.5, 6, 6.5, 12], [-3, 16.5, 7, 13], [9, 17, 6, 14], [-12, -11, 7, 15], [4, -14, 8, 16], [-14, 12, 6.5, 17]]) { const t = raw('yard-tree', { h, seed: sd, color: sd % 2 ? 0x4f9a46 : 0x62ab50 }); t.position.set(x, 0, z); g.add(t); }
    if (!street) { neighbour(g, [-16, 0, 0], PI / 2, 0xb8d0e8, 0x8a4a3a, 5, { w: 12 }); }
    // ---- the street (left of the gate) ----
    if (street) {
      const sw = put(g, G.box(2.2, .08, 60), toon(0xffffff, { map: concreteTex(128) }), { x: -10.1, y: .04, z: 0 }); sw.receiveShadow = true;
      put(g, G.box(.18, .14, 60), toon(0xdedbd4), { x: -11.25, y: .07, z: 0 });   // the curb
      const road = put(g, G.plane(11, 60), toon(0xffffff, { map: asphaltTex() }), { rx: -PI / 2, x: -16.8, y: .004, z: 0, noInk: true, shadow: false }); road.receiveShadow = true;
      for (let i = 0; i < 12; i++) put(g, G.plane(.14, 2.2), toon(0xf2c230), { rx: -PI / 2, x: -16.9, y: .008, z: -26 + i * 5, noInk: true, shadow: false });
      put(g, G.plane(.12, 60), toon(0xf4f2ee), { rx: -PI / 2, x: -11.6, y: .008, noInk: true, shadow: false });
      const ss = raw('bus-zone-sign'); ss.position.set(-9.35, .08, -2.4); ss.rotation.y = PI / 2; g.add(ss);
      const lp = raw('street-lamp'); lp.position.set(-10.8, .08, -9.5); g.add(lp);
      { const mb = group(g, { x: -9.55, z: 8.5 }); put(mb, G.cyl(.04, .04, 1.0, 8), toon(0x5a4a3a), { y: .5 }); put(mb, G.rbox(.22, .24, .46, .08), toonGloss(0x2f5fd8, { cut: .9 }), { y: 1.1 }); put(mb, G.box(.03, .14, .04), toon(0xe2463b), { x: .12, y: 1.2, z: -.1 }); }   // mailbox
      neighbour(g, [-26, 0, -6], PI / 2, 0xf6e0b0, 0x4a4f63, 6, { w: 9 }); neighbour(g, [-26, 0, 7], PI / 2, 0xc8b0e0, 0x8a4a3a, 7, { w: 9 }); neighbour(g, [-25, 0, 20], PI / 2, 0xb8e0d0, 0x6a3a2a, 8, { w: 8 });
      for (const [z, sd] of [[-14, 21], [1, 22], [14, 23]]) { const t = raw('yard-tree', { h: 6, seed: sd }); t.position.set(-21.5, 0, z); g.add(t); }
    }
    // ---- the ceremony: arch, chairs, the table ----
    if (o.arch !== false) { const a = raw('wedding-arch', { lights: practical }); a.position.set(0, 0, -5.4); g.add(a); }
    const cols = [-2.6, -2.0, -1.4, -.8, .8, 1.4, 2.0, 2.6], rows = [-3.0, -2.0, -1.0, 0, 1.0, 2.0, 3.0], seats = [];
    const nCh = o.chairs ?? 32; for (let i = 0; i < Math.min(nCh, cols.length * rows.length); i++) { const r = Math.floor(i / cols.length), c = i % cols.length, R = rng(i + 3); const x = cols[c] + (R() - .5) * .05, z = rows[r] + (R() - .5) * .06, ry = PI + (R() - .5) * .12;
      const ch = raw('folding-chair'); ch.position.set(x, 0, z); ch.rotation.y = ry; g.add(ch); seats.push([+x.toFixed(3), .08, +z.toFixed(3), +ry.toFixed(3)]); }
    if (o.table !== false) { const t = raw('folding-table', { cloth: { color: 0xffffff, alt: 0xff8fb0, kind: 'dots' } }); t.position.set(4.6, 0, -1.8); t.rotation.y = -PI / 2; g.add(t);
      put(g, G.cyl(.11, .11, .06, 20), toon(0xffffff), { x: 4.55, y: .78, z: -2.45 }); for (let i = 0; i < 5; i++) put(g, G.cyl(.045, .035, .12, 12), toonGloss(0xe2463b, { cut: .9 }), { x: 4.3, y: .8 + i * .025, z: -2.5 });   // paper plates, a stack of red cups
      put(g, G.cyl(.05, .05, .3, 12), toonGloss(0x3faa4a, { cut: .9, gloss: .9 }), { x: 4.75, y: .9, z: -1.05 }); put(g, G.cyl(.02, .02, .05, 8), toon(0xe2463b), { x: 4.75, y: 1.07, z: -1.05 });   // a 2-litre soda
      if (o.cake) { const c = raw('sheet-cake', { forks: 300, forkAt: [-.47, .03] }); c.position.set(4.6, .745, -1.95); c.rotation.y = -PI / 2; g.add(c); } }
    // ---- string lights: eaves to the poles and the tree, a cross run over the back row ----
    const poleM = toon(0x8a5a36);
    for (const [x, z] of [[-8.5, 4.6], [7.5, 4.6]]) { put(g, G.cyl(.07, .09, 3.5, 10), poleM, { x, y: 1.75, z }); put(g, G.box(.3, .05, .05), poleM, { x, y: 3.42, z }); }
    const EY = 2.86, EZ = HZ + .3, PL = [-8.5, 3.38, 4.6], PR = [7.5, 3.38, 4.6], cross = (x) => { const t = (x - PL[0]) / (PR[0] - PL[0]); return [x, 3.38 - .2 * (PR[0] - PL[0]) / 4 * 4 * t * (1 - t), 4.6]; };
    const SL = (points, sag = .35) => { const s = raw('string-lights', { points, sag, spacing: .55, halo: .34, strength: practical ? (night || dusk ? 1 : .75) : .45 }); g.add(s); };
    SL([[-6.6, EY, EZ], PL]); SL([[3.6, EY, EZ], [4.9, 3.95, -6.1], PR]); SL([PL, PR], .2); SL([[-2.4, EY, EZ], cross(-1.3)], .3); SL([[1.6, EY, EZ], cross(1.6)], .3);
    // ---- practical light you can see ----
    if (practical) {
      g.add(lightPool({ at: [lampX, 2.0, HZ + .17], r: .7, color: 0xffc070, strength: night || dusk ? .65 : .3, normal: [0, 0, 1] }));
      if (!night) { const sb = lightBeam({ from: [-14, 11, 11], to: [0, 0, -4.6], r0: .9, r1: 2.4, color: 0xffd9a0, strength: dusk ? .06 : .08, dust: 60, dustSize: .028, falloff: .7, nearFade: 6, streaks: .5 }); g.add(sb); }   // a soft golden shaft over the chairs
      g.add(lightPool({ at: [0, .02, -4.6], r: 1.6, color: 0xffd6a0, strength: .18, sx: 1.3 }));
    }
    // ---- light ----
    const SKY = { afternoon: [[0, '#4f86d6'], [.42, '#9cc2ec'], [.74, '#ffd6a6'], [1, '#ffbf8c']], day: [[0, '#5ea8ef'], [.6, '#a8d6ff'], [1, '#e8f5ff']], dusk: [[0, '#2a3a8a'], [.5, '#a07ab0'], [.8, '#f0a07c'], [1, '#ffd39a']], night: [[0, '#141c55'], [.55, '#3a3a86'], [1, '#6a5a9a']] };
    const LIGHT = {
      afternoon: { base: 'day', hemi: [0xffe9cc, 0x5e7a3e, 1.25], sun: [0xffc890, 2.9, [-9, 7.5, 7]], fill: [0xb8c8ff, .5], sky: SKY.afternoon },
      day: { base: 'day', sky: SKY.day }, dusk: { base: 'dusk', sun: [0xff9a7a, 2.0, [-9, 4, -6]], sky: SKY.dusk }, night: { base: 'night', hemi: [0x8a9aff, 0x2a2a50, .9], sun: [0xa8b8ff, 1.0, [4, 8, -6]], sky: SKY.night } }[time] || null;
    const fog = { afternoon: 0xffd8b0, day: 0xdcecff, dusk: 0xf3c0a0, night: 0x4a4a86 }[time] ?? 0xffd8b0;
    const warm = night ? 1.6 : dusk ? 1.2 : .6;
    const lights = [(s) => pointLight(s, lampX, 2.2, HZ + .7, 0xffc070, 3 * warm, 5), (s) => pointLight(s, WIN.x, 1.6, HZ + .8, 0xffc890, 2 * warm, 4),
      (s) => pointLight(s, 0, 2.8, 1.2, 0xffd08a, 3 * warm, 8), (s) => pointLight(s, 4.4, 2.6, -2.6, 0xffd08a, 2 * warm, 5)];
    // where the bus pulls up (street: true): a city-bus-doors at spots.bus with ry busRy drives in along -z; its doorway lands at spots.busDoor
    const BUS = [-12.6, 0, 4.0], busRy = PI / 2, busDoor = [+(BUS[0] + 1.3 + .2).toFixed(2), .3, +(BUS[2] - 4.45).toFixed(2)];
    const spots = { hero: [0, 0, 1], groom: [-.5, 0, -4.6], bride: [.5, 0, -4.6], officiant: [0, 0, -5.25], aisleTop: [0, 0, -3.9], aisleBack: [0, 0, 4.4], aisle: [0, 0, 0],
      lawn: [2.7, 0, 5.6], table: [3.7, 0, -1.8], tableTop: [4.6, .745, -1.95], door: [-3.2, .36, -7.85], stoop: [-3.2, 0, -7.2], patio: [-4.6, .06, -6.9], grill: [-5.7, 0, -6.6],
      gate: [-9, 0, 1.25], gateIn: [-7.9, 0, 1.25], gateOut: [-9.9, .08, 1.25], sidewalk: [-10.3, .08, .3], curb: [-11, .08, -.4], bus: BUS, busDoor,
      dance0: [-6.4, 0, 5.6], dance1: [-5.2, 0, 6.5], dance2: [-4.0, 0, 5.7], dance3: [-2.9, 0, 6.8], dance4: [-6.8, 0, 7.3], dance5: [-4.6, 0, 7.8], dance6: [-1.9, 0, 5.9], dance7: [-3.5, 0, 8.2],
      cornerL: [-6.5, 0, 3.6], cornerR: [5.6, 0, 3.8] };
    seats.forEach((s, i) => { spots['seat' + i] = s.slice(0, 3); });
    return { root: g, light: LIGHT, shadowSize: 16, fog: [fog, 26, 90], lights,
      cameras: {
        main: { pos: [0, 2.1, 9.4], look: [0, 1.25, -4], fov: 44 },               // behind the chairs: the aisle to the arch
        wide: { pos: [0, 4.6, 11.0], look: [0, .8, -3], fov: 52 },                 // the whole yard (and the 16:9 establishing frame)
        arch: { pos: [.25, 1.55, -1.6], look: [0, 1.35, -4.9], fov: 38 },        // the couple at the arch
        aisle: { pos: [0, 1.35, 4.8], look: [0, 1.2, -4], fov: 40 },
        table: { pos: [3.15, 1.25, -.85], look: [4.55, .8, -2.15], fov: 34 },    // the cake and the forks
        lawn: { pos: [1.0, 1.6, 9.0], look: [2.7, .95, 5.3], fov: 40 },         // the uncle and his trampled lawn
        gate: { pos: [-4.6, 1.7, 4.9], look: [-11, 1.3, -.6], fov: 44 },         // from the yard out of the gate (street: true)
        street: { pos: [-10.0, 1.5, 13.5], look: [-12.3, 1.6, 1.4], fov: 44 },   // down the curb as the bus pulls up
        stop: { pos: [-9.75, 1.6, -6.6], look: [-11.9, 1.45, 2.4], fov: 46 },        // at the bus stop, the bus coming at us, its doors on our side
        reverse: { pos: [0, 1.85, -4.3], look: [0, 1.2, 6], fov: 46 },           // from the arch over the guests
        dance: { pos: [-2.2, 1.55, 10.6], look: [-4.6, 1.1, 6.4], fov: 42 },
        aerial: { pos: [7, 11, 10.5], look: [-1.5, 0, -1.5], fov: 50 } },
      spots, seats, busRy, guestPath: ['busDoor', 'sidewalk', 'gateOut', 'gateIn', [-5.6, 0, 2.7], 'aisleBack'],
      keys: { default: { kind: 'spot', at: [-10, 12, 10], target: [0, 0, -1], color: 0xffcf96, power: 2400, reach: 12, dist: 50, angle: .5, penumbra: .7, shadow: true },
        arch: { kind: 'spot', at: [2, 7, 1], target: [0, .8, -4.8], color: 0xffd9a8, power: 900, reach: 3.2, dist: 20, angle: .3, penumbra: .6, shadow: true },
        table: { kind: 'lamp', at: [4.2, 2.3, -1.9], color: 0xffc070, power: 6, reach: 2.4, dist: 7 },
        lights: { kind: 'lamp', at: [0, 2.8, 4.4], color: 0xffc888, power: 8, reach: 5, dist: 10 },
        porch: { kind: 'lamp', at: [lampX, 2.2, HZ + .6], color: 0xffb860, power: 5, reach: 1.4, dist: 6 },
        gate: { kind: 'spot', at: [-6, 7, 5], target: [-9.6, 0, 1], color: 0xffcf96, power: 1200, reach: 5, dist: 25, angle: .45, penumbra: .7, shadow: true },
        lawn: { kind: 'spot', at: [-3, 8, 10], target: [2.7, 0, 5.4], color: 0xffcf96, power: 1400, reach: 4, dist: 25, angle: .4, penumbra: .7, shadow: true },
        street: { kind: 'spot', at: [-6, 9, 9], target: [-11.5, 0, 2], color: 0xffcf96, power: 1800, reach: 6, dist: 30, angle: .5, penumbra: .7, shadow: true } },
      mood: { shadow: 'blue' } };   // outdoors: the unlit side falls cool blue, never plum
  },
});
