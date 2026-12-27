// Rich System Ep 5 "Mom's Setup" (2026-11-15): Mom's kitchen at night. Small, warm, lived in.
// Layout (1 unit = 1 m). Back wall at z -3 (x -4..4), side walls x -4 / +4 running to z 6 so a 16:9 wide still has walls; ceiling 2.7.
//   Back wall, left to right: the stove (x -3.25) with a red kettle and a hood light, the sink under the window (window x -1.5, night garden
//   outside), a counter with clutter (x -.6..0.6), the fridge (x 1.25) covered in magnets, photos and a kid's crayon drawing, the back door
//   (x 2.7, glass upper half, swings into the room), coat hooks and a radio shelf (x 3.6).
//   The table (x 0, z .25, top .76, 1.3 x .8) under a pendant with a visible warm beam, two mismatched chairs BEHIND it (z -.37) facing the
//   camera (+z), so the toast reads face to camera. Left wall: calendar, clock, a dresser with plates; right wall: a dish towel rail, photos.
//   Foreground: the end of a counter run at the front left (x -3.2, z 2.3) with a fruit bowl and a plant, and a step stool front right.
import { THREE, toon, toonGloss, glow, G, put, group, ctex, rng, pointLight, lightBeam, lightPool, timeHook } from '../core.js';
import { register, raw } from '../registry.js';

const BACK = -3, H = 2.85, XL = -4, XR = 4, ZF = 6;
const DOOR = { x: 2.7, w: .95, h: 2.32 };
const TABLE = { x: 0, z: .25, top: .76, w: 1.3, d: .8 };
const c01 = (t) => Math.max(0, Math.min(1, t));

// ---------- textures ----------
const wallTex = () => ctex(256, 256, (x, w) => { x.fillStyle = '#b89a86'; x.fillRect(0, 0, w, w); const r = rng(3);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const cx = i * 64 + 32 + (j % 2) * 32, cy = j * 64 + 32; x.strokeStyle = '#6a8a5a'; x.lineWidth = 3; x.beginPath(); x.moveTo(cx, cy + 12); x.quadraticCurveTo(cx + 4, cy, cx, cy - 10); x.stroke();
    x.fillStyle = j % 2 ? '#c06a5a' : '#c8864a'; for (let k = 0; k < 4; k++) { x.beginPath(); x.arc(cx + Math.cos(k * 1.57) * 5, cy - 12 + Math.sin(k * 1.57) * 5, 4.5, 0, 7); x.fill(); } }
  x.fillStyle = 'rgba(160,110,60,.06)'; for (let i = 0; i < 30; i++) x.fillRect(r() * w, r() * w, 20, 2); }, { key: 'mkWall', repeat: [5, 2] });
const floorTex = () => ctex(256, 256, (x, w) => { const n = 4, c = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = (i + j) % 2 ? '#8e9a7c' : '#cbbf9e'; x.fillRect(i * c, j * c, c, c); }
  const r = rng(7); x.fillStyle = 'rgba(70,40,30,.10)'; for (let i = 0; i < 90; i++) x.fillRect(r() * w, r() * w, 2 + r() * 4, 2 + r() * 3); x.fillStyle = 'rgba(255,240,210,.08)'; for (let i = 0; i < 12; i++) { x.beginPath(); x.ellipse(r() * w, r() * w, 14 + r() * 20, 6 + r() * 8, r() * 3, 0, 7); x.fill(); } x.strokeStyle = 'rgba(90,50,40,.25)'; x.lineWidth = 2; for (let i = 0; i <= n; i++) { x.beginPath(); x.moveTo(i * c, 0); x.lineTo(i * c, w); x.stroke(); x.beginPath(); x.moveTo(0, i * c); x.lineTo(w, i * c); x.stroke(); } }, { key: 'mkFloor', repeat: [20, 22] });
const tileTex = () => ctex(256, 128, (x, w, h) => { x.fillStyle = '#f6f1e6'; x.fillRect(0, 0, w, h); const c = 32; for (let i = 0; i < w / c; i++) for (let j = 0; j < h / c; j++) { x.fillStyle = (i * 3 + j * 5) % 7 === 0 ? '#3c8fb0' : (i + j) % 2 ? '#e9f3f2' : '#f9f6ee'; x.fillRect(i * c + 2, j * c + 2, c - 4, c - 4); }
  x.fillStyle = '#3c8fb0'; for (let i = 0; i < w / c; i++) if (i % 3 === 1) { x.beginPath(); x.arc(i * c + c / 2, h / 2, 6, 0, 7); x.fill(); } }, { key: 'mkTile', repeat: [6, 1] });
const cabTex = (col) => ctex(128, 128, (x, w, h) => { x.fillStyle = col; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(40,60,40,.45)'; x.lineWidth = 6; x.strokeRect(14, 14, w - 28, h - 28); x.strokeStyle = 'rgba(255,255,255,.25)'; x.lineWidth = 3; x.strokeRect(20, 20, w - 40, h - 40); }, { key: 'mkCab' + col });
const outsideTex = () => ctex(1024, 512, (x, w, h) => {
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0c1244'); g.addColorStop(.6, '#1a2270'); g.addColorStop(1, '#30307a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  const r = rng(12); x.fillStyle = '#fff'; for (let i = 0; i < 70; i++) { x.globalAlpha = .3 + r() * .6; x.fillRect(r() * w, r() * h * .5, 2, 2); } x.globalAlpha = 1;
  x.fillStyle = '#f6f0d6'; x.beginPath(); x.arc(w * .28, h * .2, 34, 0, 7); x.fill(); x.fillStyle = 'rgba(246,240,214,.18)'; x.beginPath(); x.arc(w * .28, h * .2, 70, 0, 7); x.fill();
  x.fillStyle = '#2a2266'; x.fillRect(w * .52, h * .38, w * .3, h * .5); x.beginPath(); x.moveTo(w * .49, h * .4); x.lineTo(w * .67, h * .2); x.lineTo(w * .85, h * .4); x.fill();   // the neighbour's house
  for (const [px, py] of [[.57, .5], [.7, .5], [.57, .66], [.76, .66]]) { x.fillStyle = '#ffd98a'; x.fillRect(w * px, h * py, 40, 46); x.fillStyle = '#c98a4a'; x.fillRect(w * px + 18, h * py, 4, 46); }
  x.fillStyle = '#1c3a4a'; for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(w * (.05 + i * .08), h * .82, 60 + r() * 30, 0, 7); x.fill(); }   // hedge
  x.fillStyle = '#5a3a2a'; for (let i = 0; i < 40; i++) x.fillRect(i * 28, h * .78, 18, h * .22); x.fillStyle = '#7a5038'; x.fillRect(0, h * .8, w, 8);   // fence
  x.fillStyle = '#1a3048'; x.fillRect(0, h * .9, w, h * .1);
}, { key: 'mkOutside' });
const drawingTex = () => ctex(256, 200, (x, w, h) => {   // the kid's crayon drawing on the fridge: a house, a sun, two bean people, ME + MOM
  x.fillStyle = '#fbfaf2'; x.fillRect(0, 0, w, h); x.lineWidth = 5; x.lineCap = 'round';
  x.fillStyle = '#f5c84a'; x.beginPath(); x.arc(212, 38, 22, 0, 7); x.fill(); x.strokeStyle = '#f5a82a'; for (let i = 0; i < 8; i++) { const a = i * .785; x.beginPath(); x.moveTo(212 + Math.cos(a) * 28, 38 + Math.sin(a) * 28); x.lineTo(212 + Math.cos(a) * 38, 38 + Math.sin(a) * 38); x.stroke(); }
  x.strokeStyle = '#e2463b'; x.beginPath(); x.moveTo(20, 110); x.lineTo(70, 62); x.lineTo(120, 110); x.stroke(); x.strokeStyle = '#3c7be0'; x.strokeRect(30, 110, 80, 64); x.strokeStyle = '#8a5a2a'; x.strokeRect(60, 140, 20, 34);
  for (const [cx, col, tall] of [[150, '#3c7be0', 0], [196, '#e86aa0', 10]]) { x.strokeStyle = '#222'; x.lineWidth = 4; x.beginPath(); x.arc(cx, 112 - tall, 15, 0, 7); x.stroke(); x.strokeStyle = col; x.lineWidth = 9; x.beginPath(); x.moveTo(cx, 128 - tall); x.lineTo(cx, 160); x.stroke();
    x.lineWidth = 4; x.strokeStyle = '#222'; x.beginPath(); x.moveTo(cx - 14, 142); x.lineTo(cx + 14, 142); x.moveTo(cx, 160); x.lineTo(cx - 8, 180); x.moveTo(cx, 160); x.lineTo(cx + 8, 180); x.stroke(); x.beginPath(); x.arc(cx, 114 - tall, 6, .2, 2.9); x.stroke(); }
  x.strokeStyle = '#3fae5a'; x.lineWidth = 6; x.beginPath(); x.moveTo(0, 190); for (let i = 0; i < 12; i++) x.lineTo(i * 24, 186 + (i % 2) * 8); x.stroke();
  x.fillStyle = '#7a3ab0'; x.font = 'bold 26px "Comic Sans MS", "Chalkboard SE", sans-serif'; x.fillText('ME + MOM', 132, 30);
}, { key: 'mkDrawing' });
const calTex = () => ctex(160, 220, (x, w, h) => { x.fillStyle = '#fbfaf2'; x.fillRect(0, 0, w, h); x.fillStyle = '#7fb0e0'; x.fillRect(0, 0, w, 90); x.fillStyle = '#f5c84a'; x.beginPath(); x.arc(50, 50, 22, 0, 7); x.fill(); x.fillStyle = '#5e9c55'; x.fillRect(0, 70, w, 20);
  x.fillStyle = '#26337e'; x.font = 'bold 20px Helvetica'; x.textAlign = 'center'; x.fillText('NOVEMBER', w / 2, 112); x.strokeStyle = '#c8c4d8'; x.lineWidth = 1; for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) x.strokeRect(8 + i * 20.5, 124 + j * 18, 20, 18);
  x.strokeStyle = '#e2463b'; x.lineWidth = 3; x.beginPath(); x.arc(8 + 5 * 20.5 + 10, 124 + 2 * 18 + 9, 12, 0, 7); x.stroke(); x.fillStyle = '#e2463b'; x.font = 'bold 11px Helvetica'; x.fillText('date!', 8 + 5 * 20.5 + 10, 124 + 2 * 18 + 30); }, { key: 'mkCal' });
const photoTex = (seed) => ctex(128, 128, (x, w, h) => { const r = rng(seed); x.fillStyle = '#fbfaf4'; x.fillRect(0, 0, w, h); const sky = ['#9fd2ff', '#f0a07c', '#b79cf0', '#7ed3a0'][seed % 4]; x.fillStyle = sky; x.fillRect(8, 8, w - 16, h - 30);
  x.fillStyle = '#5e9c55'; x.fillRect(8, 70, w - 16, 28); for (let i = 0; i < 2; i++) { const cx = 42 + i * 44; x.fillStyle = '#fff'; x.beginPath(); x.arc(cx, 52 - i * 8, 13, 0, 7); x.fill(); x.fillStyle = ['#3c7be0', '#e86aa0'][i]; x.fillRect(cx - 9, 64 - i * 8, 18, 30); x.fillStyle = '#222'; x.fillRect(cx - 4, 50 - i * 8, 3, 3); x.fillRect(cx + 2, 50 - i * 8, 3, 3); } }, { key: 'mkPhoto' + seed });

// ---------- pieces ----------
function cabinetRun(g, x0, x1, { z = BACK + .3, top = .92, col = '#8fbf9a' } = {}) {   // base cabinets with a butcher-block top
  const w = x1 - x0, cx = (x0 + x1) / 2, cab = toon(0xffffff, { map: cabTex(col) }), knob = toonGloss(0xd9a441, { cut: .9 });
  put(g, G.box(w, top - .1, .6), toon(col), { x: cx, y: (top - .1) / 2 + .1, z });
  put(g, G.box(w, .1, .54), toon(0x3a3046), { x: cx, y: .05, z: z - .02 });   // toe kick
  const n = Math.max(1, Math.round(w / .5)); for (let i = 0; i < n; i++) { const px = x0 + (i + .5) * w / n; put(g, G.plane(w / n - .04, top - .16), cab, { x: px, y: (top - .1) / 2 + .12, z: z + .302, noInk: true }); put(g, G.sph(.022, 10, 8), knob, { x: px + (i % 2 ? -1 : 1) * (w / n / 2 - .07), y: top - .22, z: z + .32 }); }
  put(g, G.box(w + .04, .05, .66), toon(0xc9955a), { x: cx, y: top + .025, z: z + .02 });
}
function upperCab(g, x, w, { y = 1.95, h = .7, col = '#8fbf9a' } = {}) {
  put(g, G.box(w, h, .36), toon(col), { x, y, z: BACK + .18 }); const n = Math.max(1, Math.round(w / .45)), cab = toon(0xffffff, { map: cabTex(col) });
  for (let i = 0; i < n; i++) { const px = x - w / 2 + (i + .5) * w / n; put(g, G.plane(w / n - .04, h - .06), cab, { x: px, y, z: BACK + .362, noInk: true }); put(g, G.sph(.02, 10, 8), toonGloss(0xd9a441, { cut: .9 }), { x: px + (i % 2 ? -1 : 1) * (w / n / 2 - .06), y: y - h / 2 + .1, z: BACK + .38 }); }
}
function chair(g, x, z, ry, col, style) {
  const c = group(g, { x, z, ry }), w = toon(col);
  put(c, G.rbox(.46, .05, .44, .02), w, { y: .46 }); for (const sx of [-1, 1]) for (const sz of [-1, 1]) put(c, G.cyl(.022, .02, .46, 8), w, { x: sx * .19, y: .23, z: sz * .18 });
  if (style === 'spindle') { for (let i = 0; i < 5; i++) put(c, G.cyl(.013, .013, .5, 6), w, { x: -.16 + i * .08, y: .74, z: -.2 }); put(c, G.rbox(.48, .08, .05, .02), w, { y: 1.0, z: -.2 }); }
  else { put(c, G.rbox(.44, .34, .05, .03), w, { y: .82, z: -.2 }); for (const sx of [-1, 1]) put(c, G.cyl(.02, .02, .4, 8), w, { x: sx * .19, y: .65, z: -.2 }); }
  put(c, G.rbox(.4, .04, .38, .02), toon(style === 'spindle' ? 0xe2463b : 0xf0b43a), { y: .5, noInk: false });   // seat cushion
  return c;
}

register('mom-kitchen', {
  kind: 'set', tags: ['kitchen', 'home', 'mom', 'night', 'interior', 'warm', 'family', 'rich-system', 'ep05'], aliases: ['moms-kitchen', 'kitchen-night'],
  desc: "Mom's small warm kitchen at night (Rich System Ep 5). Back wall at z -3, side walls at x -4 / +4 dressed to z 6 (wide enough for 16:9). Cream wallpaper with little flower sprigs, terracotta and cream checker floor, sage cabinets with brass knobs, a butcher-block counter, a blue-and-white tile backsplash. Back wall left to right: the stove (x -3.25) with a red kettle and a hood light, the sink under a window onto the night garden (moon, fence, the neighbour's lit house; x -1.5), a counter with a toaster, bread box, cookie jar, utensil crock and herbs (x -.6..0.6), an open shelf of plates, the cream fridge (x 1.25) with magnets, photos, a shopping list and a kid's crayon drawing (ME + MOM), the BACK DOOR (x 2.7, glass upper half with a gingham curtain, a porch light outside) that swings into the room, coat hooks with a cardigan and a radio shelf. " +
    'The table (centre x 0, z .25, top .76, 1.3 x .8, a gingham cloth) under a pendant lamp with a visible warm beam and a pool on the table; two mismatched chairs (a red-cushion spindle chair at chair, a mustard one at chair2) BEHIND it facing the camera (+z), so two people sit side by side, face to camera. Left wall: a calendar (a red circle: date!), a cat clock, a dresser with plates. Foreground: the end of a counter run front left (fruit bowl, a plant) and a step stool front right. ' +
    'Cameras: table (still medium on chair, row 9), door (from the front left: the table mid-frame and the back door behind it, row 18), wide, follow (the two chairs face to camera, end frame), doorIn (from the table side at the door, a walk-in close), window. Spots: chair, chair2 (seat top .5; a seated bean stands at [x, .5 - .3*height, z], ry 0), door (just inside), outside (porch), toFront (beside the table, facing camera), stove, fridge, sink. set.facing gives the ry for each spot.',
  opts: { doorOpen: "0..1 or [t0, t1] (shot seconds): the back door swings into the room (0 = shut, the default)", lamp: 'false = pendant off (the room falls to the window and stove light)', steam: 'true = the kettle steams', mugs: 'true = the two mismatched kitchen-mugs sit on the table (empty)', beam: 'pendant beam strength (.2)' },
  build: ({ doorOpen = 0, lamp = true, steam = false, mugs = false, beam = .2 } = {}) => {
    const g = new THREE.Group(), wall = toon(0xffffff, { map: wallTex() }), trim = toon(0xf6efe0), sage = '#8fbf9a';
    // floor, walls, ceiling
    put(g, G.plane(XR - XL, ZF - BACK), toon(0xffffff, { map: floorTex() }), { rx: -Math.PI / 2, z: (ZF + BACK) / 2, noInk: true, shadow: false }).receiveShadow = true;
    const WIN = { x: -1.5, w: 1.3, y0: 1.25, y1: 2.15 };
    // back wall with the window and door openings
    const segs = [[XL, WIN.x - WIN.w / 2], [WIN.x + WIN.w / 2, DOOR.x - DOOR.w / 2], [DOOR.x + DOOR.w / 2, XR]];
    for (const [a, b] of segs) put(g, G.box(b - a, H, .2), wall, { x: (a + b) / 2, y: H / 2, z: BACK - .1 });
    put(g, G.box(WIN.w, WIN.y0, .2), wall, { x: WIN.x, y: WIN.y0 / 2, z: BACK - .1 }); put(g, G.box(WIN.w, H - WIN.y1, .2), wall, { x: WIN.x, y: (H + WIN.y1) / 2, z: BACK - .1 });
    put(g, G.box(DOOR.w, H - DOOR.h, .2), wall, { x: DOOR.x, y: (H + DOOR.h) / 2, z: BACK - .1 });
    for (const s of [-1, 1]) put(g, G.box(.2, H, ZF - BACK), wall, { x: s > 0 ? XR + .1 : XL - .1, y: H / 2, z: (ZF + BACK) / 2 });
    put(g, G.box(XR - XL + .4, .1, ZF - BACK), toon(0x5e4a5e), { y: H + .05, z: (ZF + BACK) / 2 });
    for (const z of [-1.6, .6, 2.8, 5.0]) put(g, G.box(XR - XL, .14, .16), toon(0x9a6a44), { y: H - .07, z });   // ceiling beams
    // skirting and a picture rail
    for (const s of [-1, 1]) { put(g, G.box(.04, .12, ZF - BACK), trim, { x: s * (XR - .02), y: .06, z: (ZF + BACK) / 2 }); put(g, G.box(.03, .04, ZF - BACK), toon(0xc9955a), { x: s * (XR - .015), y: 2.25, z: (ZF + BACK) / 2 }); }
    // outside: what the window and the door look onto
    put(g, G.plane(14, 7), new THREE.MeshBasicMaterial({ map: outsideTex(), toneMapped: false }), { x: 0, y: 2.4, z: BACK - 4.2, noInk: true, shadow: false });
    put(g, G.plane(10, 4.2), toon(0x24305a), { rx: -Math.PI / 2, y: -.01, z: BACK - 2.1, noInk: true, shadow: false });
    put(g, G.box(1.5, .14, 1.0), toon(0x6a5a7a), { x: DOOR.x, y: .02, z: BACK - .6 });   // the back step
    { const pl = group(g, { x: DOOR.x + .75, y: 2.05, z: BACK - .24 }); put(pl, G.box(.12, .18, .08), toon(0x2a2430), {}); const b = put(pl, G.sph(.07, 14, 10), glow(0xffd98a), { y: -.04, z: -.06, noInk: true }); b.userData.practical = true; }   // porch light
    for (const [x, s] of [[DOOR.x - 1.3, .8], [DOOR.x + 1.4, .9], [-3.0, 1.0]]) { const p = raw('plant', { size: s, seed: Math.round(x * 7) }); p.position.set(x, 0, BACK - 1.1); g.add(p); }
    // window: frame, sill, cafe curtains, herbs, glass
    for (const [w, h, x, y] of [[WIN.w + .16, .08, WIN.x, WIN.y1 + .04], [WIN.w + .22, .06, WIN.x, WIN.y0 - .02], [.08, WIN.y1 - WIN.y0, WIN.x - WIN.w / 2 - .04, (WIN.y0 + WIN.y1) / 2], [.08, WIN.y1 - WIN.y0, WIN.x + WIN.w / 2 + .04, (WIN.y0 + WIN.y1) / 2], [.04, WIN.y1 - WIN.y0, WIN.x, (WIN.y0 + WIN.y1) / 2], [WIN.w, .04, WIN.x, (WIN.y0 + WIN.y1) / 2]]) put(g, G.box(w, h, .12), trim, { x, y, z: BACK - .04 });
    put(g, G.box(WIN.w + .3, .04, .22), trim, { x: WIN.x, y: WIN.y0 - .04, z: BACK + .08 });
    put(g, G.plane(WIN.w, WIN.y1 - WIN.y0), new THREE.MeshBasicMaterial({ color: 0xbfd8ff, transparent: true, opacity: .12, depthWrite: false }), { x: WIN.x, y: (WIN.y0 + WIN.y1) / 2, z: BACK - .05, noInk: true, shadow: false });
    for (const i of [0, 1]) put(g, G.plane(.08, .7), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .14, depthWrite: false }), { x: WIN.x - .35 + i * .5, y: 1.72, z: BACK - .04, rz: -.5, noInk: true, shadow: false });
    const ging = ctex(64, 64, (x, w) => { x.fillStyle = '#fbf6ea'; x.fillRect(0, 0, w, w); x.fillStyle = 'rgba(226,70,59,.55)'; for (let i = 0; i < 4; i++) { x.fillRect(i * 16, 0, 8, w); x.fillRect(0, i * 16, w, 8); } }, { key: 'mkGing', repeat: [3, 2] });
    for (const s of [-1, 1]) put(g, G.box(.42, .42, .02), toon(0xffffff, { map: ging }), { x: WIN.x + s * .44, y: 1.48, z: BACK + .02 });
    put(g, G.cyl(.01, .01, WIN.w + .1, 8), toonGloss(0xd9a441), { x: WIN.x, y: 1.7, z: BACK + .02, rz: Math.PI / 2, noInk: true });
    put(g, G.box(WIN.w + .3, .12, .04), toon(0xffffff, { map: ging }), { x: WIN.x, y: WIN.y1 - .04, z: BACK + .02 });   // valance
    for (let i = 0; i < 3; i++) { put(g, G.cyl(.05, .04, .08, 12), toon(0xc8763f), { x: WIN.x - .35 + i * .35, y: WIN.y0 + .02, z: BACK + .1 }); for (let k = 0; k < 5; k++) put(g, G.sph(.03, 8, 6), toon(0x5e9c55), { x: WIN.x - .35 + i * .35 + (k - 2) * .018, y: WIN.y0 + .1 + (k % 2) * .03, z: BACK + .1, noInk: true }); }
    // base cabinets and counter: left run (stove gap), right run up to the fridge
    cabinetRun(g, XL, -3.65, { col: sage }); cabinetRun(g, -2.85, .7, { col: sage });
    put(g, G.box(4.65, .55, .02), toon(0xffffff, { map: tileTex() }), { x: -1.68, y: 1.22, z: BACK + .01, noInk: true });   // backsplash
    // sink
    put(g, G.box(.7, .04, .44), toonGloss(0xc9ccd8, { cut: .9 }), { x: WIN.x, y: .955, z: BACK + .32 }); put(g, G.box(.62, .02, .36), toon(0x6a7088), { x: WIN.x, y: .975, z: BACK + .32, noInk: true });
    { const fa = group(g, { x: WIN.x, y: .95, z: BACK + .1 }); const ch = toonGloss(0xdfe3ee, { cut: .9 }); put(fa, G.cyl(.018, .022, .26, 10), ch, { y: .13 }); put(fa, G.torus(.08, .014, 10, Math.PI), ch, { y: .26, z: .08, ry: Math.PI / 2 }); for (const s of [-1, 1]) put(fa, G.cyl(.02, .02, .05, 8), ch, { x: s * .1, y: .03 }); }
    { const rk = group(g, { x: WIN.x + .62, y: .95, z: BACK + .3 }); put(rk, G.box(.36, .02, .26), toonGloss(0xdfe3ee), { y: .01 }); for (let i = 0; i < 4; i++) put(rk, G.cyl(.1, .1, .012, 18), toon([0xf6f2ea, 0x3f7aba, 0xf6f2ea, 0xf2a6b3][i]), { x: -.12 + i * .08, y: .11, rz: Math.PI / 2 - .25 }); }   // dish rack with plates
    // stove + hood + kettle
    { const sv = group(g, { x: -3.25, z: BACK + .32 }); put(sv, G.box(.76, .9, .62), toon(0xf4f0e6), { y: .45 }); put(sv, G.box(.78, .04, .64), toon(0x2a2430), { y: .92 });
      for (const [x, z] of [[-.18, -.14], [.18, -.14], [-.18, .14], [.18, .14]]) put(sv, G.torus(.08, .012, 18), toon(0x3a3446), { x, y: .945, z, rx: Math.PI / 2, noInk: true });
      put(sv, G.plane(.6, .36), toon(0x2a2a3e), { y: .45, z: .312, noInk: true }); put(sv, G.box(.62, .03, .02), toonGloss(0xdfe3ee), { y: .66, z: .33 });
      for (let i = 0; i < 4; i++) put(sv, G.cyl(.026, .026, .03, 12), toon(0x2a2430), { x: -.24 + i * .16, y: .82, z: .33, rx: Math.PI / 2 });
      put(sv, G.box(.12, .1, .04), toon(0x3ab08a), { x: 0, y: .82, z: .33, noInk: true }); put(sv, G.plane(.1, .06), glow(0x7fffd0), { y: .82, z: .353, noInk: true });   // clock display
      const kt = raw('kettle', { steam }); kt.position.set(.18, .95, .14); kt.rotation.y = -.6; sv.add(kt);
      put(sv, G.cyl(.12, .11, .14, 20), toonGloss(0x3f7aba, { cut: .9 }), { x: -.18, y: 1.02, z: -.12 }); put(sv, G.cyl(.125, .125, .02, 20), toonGloss(0x3f7aba), { x: -.18, y: 1.1, z: -.12 });   // a pot
      const hd = group(sv, { y: 1.85, z: -.08 }); put(hd, G.box(.82, .3, .5), toon(0xe9e2d2), {}); put(hd, G.box(.86, .06, .54), toon(0xc9955a), { y: -.16 }); put(hd, G.box(.4, .5, .3), toon(0xe9e2d2), { y: .4, z: -.1 });
      const hl = put(hd, G.plane(.5, .2), glow(0xffd8a0), { y: -.195, rx: Math.PI / 2, noInk: true }); hl.userData.practical = true; }
    // counter clutter
    { const c = group(g, { y: .95, z: BACK + .3 });
      put(c, G.rbox(.3, .2, .18, .05), toonGloss(0xe2463b, { cut: .9 }), { x: -.45, y: .1 }); for (const s of [-1, 1]) put(c, G.box(.2, .01, .03), toon(0x2a2430), { x: -.45, y: .205, z: s * .04, noInk: true });   // toaster
      put(c, G.rbox(.4, .24, .26, .05), toon(0xf0b43a), { x: .05, y: .12, z: -.02 }); put(c, G.plane(.3, .08), toon(0xffffff, { map: ctex(128, 32, (x, w, h) => { x.fillStyle = '#f0b43a'; x.fillRect(0, 0, w, h); x.fillStyle = '#7a3a1a'; x.font = 'bold 22px Georgia'; x.textAlign = 'center'; x.fillText('BREAD', w / 2, 23); }, { key: 'mkBread' }) }), { x: .05, y: .14, z: .113, noInk: true });
      put(c, G.cyl(.09, .1, .2, 20), toon(0xf2a6b3), { x: .45, y: .1 }); put(c, G.sph(.09, 16, 8), toon(0xf2a6b3), { x: .45, y: .2, s: [1, .4, 1] }); put(c, G.sph(.025, 10, 8), toon(0xe86a8a), { x: .45, y: .25 });   // cookie jar
      put(c, G.cyl(.07, .06, .16, 16), toon(0x3f7aba), { x: -1.0 - 1.5, y: .08 }); for (let i = 0; i < 5; i++) put(c, G.cyl(.008, .008, .26, 6), toon([0xc9955a, 0xdfe3ee, 0x2a2430][i % 3]), { x: -2.5 + (i - 2) * .02, y: .2, rz: (i - 2) * .12, noInk: true });   // utensil crock
      put(c, G.box(.3, .02, .2), toon(0xc98a52), { x: -2.1, y: .01, rz: 0, ry: .3 });   // cutting board
      }
    upperCab(g, -2.55, .7, { col: sage }); upperCab(g, -.2, .9, { col: sage });
    put(g, G.box(.9, .03, .26), toon(0xc9955a), { x: .45 + .0, y: 1.72 - .1, z: BACK + .13 });   // open plate shelf under the right upper
    // fridge
    { const fx = group(g, { x: 1.25, z: BACK + .36 }); const cream = toonGloss(0xf6ead2, { cut: .9, gloss: .7 });
      put(fx, G.rbox(.82, 1.82, .66, .08), cream, { y: .91 }); put(fx, G.box(.8, .015, .02), toon(0x9a9aa8), { y: 1.26, z: .335, noInk: true });
      for (const y of [1.55, .95]) put(fx, G.rbox(.04, .3, .05, .015), toonGloss(0xdfe3ee), { x: -.33, y, z: .36 });
      put(fx, G.plane(.32, .25), toon(0xffffff, { map: drawingTex() }), { x: .08, y: 1.5, z: .332, rz: .04, noInk: true });
      const MC = [0xe2463b, 0xf5c84a, 0x3c7be0, 0x7bbf5a, 0xe86aa0, 0xef8a3c], r = rng(21);
      for (let i = 0; i < 14; i++) { const mx = -.25 + r() * .55, my = .4 + r() * 1.35; if (my > 1.36 && my < 1.66 && mx > -.1) continue; const k = r(); put(fx, k < .5 ? G.cyl(.025, .025, .015, 12) : G.box(.05, .04, .015), toon(MC[i % 6]), { x: mx, y: my, z: .34, rx: k < .5 ? Math.PI / 2 : 0, noInk: true }); }
      put(fx, G.plane(.14, .18), toon(0xffffff, { map: photoTex(3) }), { x: -.14, y: 1.1, z: .333, rz: -.08, noInk: true }); put(fx, G.plane(.14, .18), toon(0xffffff, { map: photoTex(5) }), { x: .2, y: 1.05, z: .333, rz: .1, noInk: true });
      put(fx, G.plane(.16, .24), toon(0xffffff, { map: ctex(64, 96, (x, w, h) => { x.fillStyle = '#fff9c8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#3c7be0'; x.lineWidth = 2; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(6, 16 + i * 13); x.lineTo(w - 6 - (i * 7) % 20, 16 + i * 13); x.stroke(); } }, { key: 'mkList' }) }), { x: .1, y: .7, z: .333, noInk: true });
      put(fx, G.box(.86, .12, .1), toon(0xc9955a), { y: 1.98, z: -.1 }); put(fx, G.sph(.07, 12, 10), toon(0xf2a6b3), { x: -.2, y: 2.1, z: -.05 }); put(fx, G.cyl(.08, .08, .16, 14), toon(0x7bbf5a), { x: .15, y: 2.12, z: -.05 }); }   // baskets on top
    // the back door: frame, leaf (glass upper half + curtain), knob; hinged on the left, swings into the room
    const frameM = toon(0xf6efe0); for (const [bx, by, bw, bh] of [[DOOR.x - DOOR.w / 2 - .05, DOOR.h / 2, .1, DOOR.h], [DOOR.x + DOOR.w / 2 + .05, DOOR.h / 2, .1, DOOR.h], [DOOR.x, DOOR.h + .05, DOOR.w + .2, .1]]) put(g, G.box(bw, bh, .26), frameM, { x: bx, y: by, z: BACK - .02 });
    const hinge = group(g, { x: DOOR.x + DOOR.w / 2, z: BACK + .02 }), leaf = group(hinge, { ry: Math.PI }); const dcol = toon(0x3f7a8a);   // hinged on the RIGHT, so the open leaf folds against the coat-hook wall, clear of the walk-in
    put(leaf, G.box(DOOR.w, DOOR.h * .5, .05), dcol, { x: DOOR.w / 2, y: DOOR.h * .25 });
    for (const [w, h, x, y] of [[DOOR.w, .1, DOOR.w / 2, DOOR.h - .05], [.1, DOOR.h * .5, .05, DOOR.h * .75], [.1, DOOR.h * .5, DOOR.w - .05, DOOR.h * .75], [DOOR.w - .2, .04, DOOR.w / 2, DOOR.h * .75]]) put(leaf, G.box(w, h, .05), dcol, { x, y });
    for (const [x, y] of [[DOOR.w / 2, DOOR.h * .13], [DOOR.w / 2, DOOR.h * .36]]) put(leaf, G.box(DOOR.w - .26, .3, .02), toon(0x356a78), { x, y, z: .03, noInk: true });
    put(leaf, G.plane(DOOR.w - .2, DOOR.h * .5 - .1), new THREE.MeshBasicMaterial({ color: 0xbfd8ff, transparent: true, opacity: .14, depthWrite: false, side: THREE.DoubleSide }), { x: DOOR.w / 2, y: DOOR.h * .75, noInk: true, shadow: false });
    put(leaf, G.plane(DOOR.w - .24, .38), toon(0xffffff, { map: ging, side: THREE.DoubleSide }), { x: DOOR.w / 2, y: DOOR.h * .62 + .2, z: -.04, noInk: true });   // half curtain (top of the glass)
    for (const s of [-1, 1]) { put(leaf, G.sph(.035, 12, 10), toonGloss(0xd9a441, { cut: .9 }), { x: DOOR.w - .1, y: 1.0, z: s * .06 }); put(leaf, G.cyl(.03, .03, .03, 10), toonGloss(0xd9a441), { x: DOOR.w - .1, y: 1.0, z: s * .035, rx: Math.PI / 2 }); }
    put(g, G.box(DOOR.w - .1, .02, .6), toon(0x7a4a5a), { x: DOOR.x, y: .011, z: BACK + .45, noInk: true });   // the door mat
    put(g, G.plane(DOOR.w - .2, .38), toon(0xffffff, { map: ctex(128, 56, (x, w, h) => { x.fillStyle = '#7a4a5a'; x.fillRect(0, 0, w, h); x.fillStyle = '#f6e6c8'; x.font = 'bold 26px Georgia'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('HOME', w / 2, h / 2 + 2); }, { key: 'mkMat' }) }), { x: DOOR.x, y: .023, z: BACK + .45, rx: -Math.PI / 2, noInk: true, shadow: false });
    const setDoor = (sec) => { let k; if (Array.isArray(doorOpen)) { const u = c01((sec - doorOpen[0]) / Math.max(.01, doorOpen[1] - doorOpen[0])); k = u * u * (3 - 2 * u); } else k = +doorOpen || 0; hinge.rotation.y = 1.5 * k; };
    timeHook(g, setDoor);
    // right of the door: coat hooks (a cardigan, a tote), a radio on a little shelf, a broom
    { const w = group(g, { x: 3.6, z: BACK + .02 }); put(w, G.box(.6, .06, .04), toon(0xc9955a), { y: 1.75 }); for (let i = 0; i < 3; i++) put(w, G.cyl(.012, .012, .08, 6), toonGloss(0xd9a441), { x: -.2 + i * .2, y: 1.72, z: .05, rx: Math.PI / 2 });
      put(w, G.rbox(.3, .55, .08, .06), toon(0x2f8f86), { x: -.18, y: 1.45, z: .07 }); put(w, G.rbox(.24, .3, .05, .03), toon(0xf5c84a), { x: .17, y: 1.5, z: .07 }); put(w, G.box(.5, .03, .22), toon(0xc9955a), { y: 1.1, z: .1 });
      put(w, G.rbox(.3, .17, .12, .03), toon(0xe2463b), { x: -.05, y: 1.2, z: .1 }); put(w, G.cyl(.05, .05, .02, 14), toon(0xf6efe0), { x: -.1, y: 1.2, z: .17, rx: Math.PI / 2 }); put(w, G.cyl(.004, .004, .25, 4), toon(0x2a2430), { x: .05, y: 1.36, z: .1, rz: -.3, noInk: true });
      put(w, G.cyl(.015, .015, 1.3, 8), toon(0xc9955a), { x: .2, y: .65, z: .1, rz: .08 }); put(w, G.box(.25, .2, .05), toon(0xf0b43a), { x: .25, y: .1, z: .1 }); }
    // the left wall: calendar, cat clock, a dresser with plates
    { const L = group(g, { x: XL + .01, ry: Math.PI / 2 });
      put(L, G.plane(.34, .46), toon(0xffffff, { map: calTex() }), { x: -1.0, y: 1.6, z: .01, noInk: true });
      const ck = group(L, { x: .9, y: 2.1, z: .03 }); put(ck, G.cyl(.16, .16, .04, 24), toon(0x2a2430), { rx: Math.PI / 2 }); put(ck, G.cyl(.13, .13, .02, 24), toon(0xfbf6ea), { z: .02, rx: Math.PI / 2, noInk: true });
      for (const s of [-1, 1]) put(ck, G.cone(.05, .08, 4), toon(0x2a2430), { x: s * .1, y: .16, rz: -s * .3 }); put(ck, G.box(.012, .09, .01), toon(0x2a2430), { y: .03, z: .035, noInk: true }); put(ck, G.box(.06, .01, .01), toon(0x2a2430), { x: .02, z: .035, noInk: true });
      put(ck, G.cyl(.012, .012, .3, 6), toon(0x2a2430), { y: -.32, rz: .15 });
      const dr = group(L, { x: -2.2 - 0.2, z: .25 }); put(dr, G.box(1.3, .9, .48), toon(0x9a6a44), { y: .45 }); put(dr, G.box(1.36, .04, .52), toon(0xc9955a), { y: .92 }); for (let i = 0; i < 2; i++) put(dr, G.plane(.58, .34), toon(0xffffff, { map: cabTex('#9a6a44') }), { x: -.32 + i * .64, y: .5, z: .242, noInk: true });
      put(dr, G.box(1.3, 1.0, .2), toon(0x9a6a44), { y: 1.45, z: -.14 }); for (const y of [1.25, 1.62]) put(dr, G.box(1.24, .03, .2), toon(0xc9955a), { y, z: -.06 });
      for (let i = 0; i < 5; i++) put(dr, G.cyl(.1, .1, .015, 20), toon([0x3f7aba, 0xf6f2ea, 0xe2463b, 0xf6f2ea, 0x3f7aba][i]), { x: -.48 + i * .24, y: 1.38, z: -.03, rx: Math.PI / 2 - .2 });
      for (let i = 0; i < 4; i++) put(dr, G.cyl(.045, .04, .1, 12), toon([0xf5c84a, 0x7bbf5a, 0xf2a6b3, 0x7fb0e0][i]), { x: -.4 + i * .27, y: 1.69, z: -.05 });
      put(dr, G.plane(.2, .26), toon(0xffffff, { map: photoTex(1) }), { x: .35, y: 1.07, z: .2, noInk: true }); put(dr, G.box(.24, .3, .03), toon(0xc9955a), { x: .35, y: 1.07, z: .18 }); }
    // the right wall: framed photos and a towel rail
    { const R = group(g, { x: XR - .01, ry: -Math.PI / 2 }); [[-1.4, 1.7, 7], [-.9, 1.5, 9], [-1.15, 2.05, 11], [1.0, 1.6, 2]].forEach(([x, y, sd]) => { put(R, G.box(.32, .36, .03), toon(0xc9955a), { x, y }); put(R, G.plane(.26, .3), toon(0xffffff, { map: photoTex(sd) }), { x, y, z: .02, noInk: true }); });
      put(R, G.cyl(.012, .012, .6, 8), toonGloss(0xd9a441), { x: .1, y: 1.0, z: .06, rz: Math.PI / 2 }); put(R, G.box(.3, .4, .015), toon(0xffffff, { map: ging }), { x: .1, y: .82, z: .07 }); }
    // the table, gingham cloth, chairs, the pendant
    { const t = group(g, { x: TABLE.x, z: TABLE.z }); const wd = toon(0xb98552);
      put(t, G.box(TABLE.w, .04, TABLE.d), wd, { y: TABLE.top - .02 }); for (const sx of [-1, 1]) for (const sz of [-1, 1]) put(t, G.cyl(.03, .025, TABLE.top - .04, 10), wd, { x: sx * (TABLE.w / 2 - .08), y: (TABLE.top - .04) / 2, z: sz * (TABLE.d / 2 - .08) });
      const tc = ctex(128, 128, (x, w) => { x.fillStyle = '#fbf6ea'; x.fillRect(0, 0, w, w); x.fillStyle = 'rgba(60,124,200,.5)'; for (let i = 0; i < 8; i++) { x.fillRect(i * 16, 0, 8, w); x.fillRect(0, i * 16, w, 8); } }, { key: 'mkCloth', repeat: [4, 3] });
      put(t, G.box(TABLE.w * .7, .006, TABLE.d + .1), toon(0xffffff, { map: tc }), { y: TABLE.top + .003, noInk: true }); put(t, G.box(TABLE.w * .7, .2, .006), toon(0xffffff, { map: tc }), { y: TABLE.top - .1, z: TABLE.d / 2 + .05, noInk: true });
      put(t, G.cyl(.05, .05, .1, 14), toon(0xf6f2ea), { x: .45, y: TABLE.top + .05, z: -.2 }); for (let i = 0; i < 5; i++) put(t, G.sph(.03, 10, 8), toon([0xf5c84a, 0xf2a6b3, 0xfbfaf4][i % 3]), { x: .45 + Math.cos(i * 1.25) * .035, y: TABLE.top + .14, z: -.2 + Math.sin(i * 1.25) * .035, noInk: true });   // a small jar of flowers
      put(t, G.cyl(.022, .02, .07, 10), toon(0xf6f2ea), { x: -.5, y: TABLE.top + .035, z: -.25 }); put(t, G.cyl(.022, .02, .07, 10), toon(0x2a2430), { x: -.44, y: TABLE.top + .035, z: -.25 });   // salt and pepper
      put(t, G.box(.18, .012, .14), toon(0xdfd8c8), { x: -.15, y: TABLE.top + .008, z: .2, ry: .2, noInk: true });   // a folded newspaper
      put(t, G.box(.12, .1, .02), toon(0x26337e), { x: -.22, y: TABLE.top + .02, z: -.08, rx: -Math.PI / 2 + .02, noInk: true });   // reading-glasses case
      if (mugs) { const m1 = raw('kitchen-mug', { pattern: 'mom' }); m1.position.set(-.3, TABLE.top, .05); m1.rotation.y = -.6; t.add(m1); const m2 = raw('kitchen-mug', { pattern: 'dots', chip: true }); m2.position.set(.3, TABLE.top, .05); m2.rotation.y = -2.4; t.add(m2); } }
    chair(g, TABLE.x - .38, TABLE.z - .62, 0, 0xb98552, 'spindle'); chair(g, TABLE.x + .38, TABLE.z - .62, 0, 0x7fb0a8, 'panel');
    put(g, G.cyl(.6, .6, .01, 40), toon(0xffffff, { map: ctex(256, 256, (x, w) => { const c = w / 2; for (let i = 8; i > 0; i--) { x.fillStyle = ['#8a5a4a', '#b89a78', '#6a7a8a', '#9a7a5a', '#a8806a', '#7a6a7a', '#c4ae8c', '#5a5a72'][i % 8]; x.beginPath(); x.arc(c, c, i * 16, 0, 7); x.fill(); } }, { key: 'mkRug' }) }), { x: TABLE.x, y: .006, z: TABLE.z + .1, s: [1.15, 1, .85], noInk: true, shadow: false });   // small muted braided rug
    if (lamp) { const L = raw('pendant-lamp', { drop: .55, color: 0xe2463b }); L.position.set(TABLE.x, H, TABLE.z); g.add(L);
      g.add(lightBeam({ from: [TABLE.x, 2.12, TABLE.z], to: [TABLE.x, TABLE.top, TABLE.z], r0: .2, r1: .75, color: 0xffcf8a, strength: beam, dust: 36, seed: 5, ends: [.02, .2] }));
      g.add(lightPool({ at: [TABLE.x, TABLE.top + .008, TABLE.z], r: .8, sx: 1.1, color: 0xffc070, strength: .36 })); }
    g.add(lightBeam({ shape: 'shaft', from: [WIN.x, 1.7, BACK + .05], to: [WIN.x + .3, 0, BACK + 1.6], r0: .62, r1: .9, aspect: 1.4, color: 0xa8c0ff, strength: .1, soft: 1.1, streaks: .5, dust: 20, dustColor: 0xdfe6ff, seed: 9, ends: [.05, .15] }));
    g.add(lightPool({ at: [WIN.x + .4, .004, BACK + 1.5], r: .9, sx: 1.3, sz: .7, color: 0x9fb6ff, strength: .3 }));
    // foreground: the end of a counter run front left with a fruit bowl and a plant; a step stool front right
    { const f = group(g, { x: -3.2, z: 2.3 }); put(f, G.box(1.4, .82, .6), toon(sage), { y: .51 }); put(f, G.box(1.44, .05, .66), toon(0xc9955a), { y: .945 }); put(f, G.box(1.36, .1, .54), toon(0x3a3046), { y: .05 });
      for (let i = 0; i < 2; i++) put(f, G.plane(.62, .66), toon(0xffffff, { map: cabTex(sage) }), { x: -.34 + i * .68, y: .5, z: .302, noInk: true });
      const fb = raw('fruit-bowl'); fb.position.set(.25, .97, 0); f.add(fb); const p = raw('plant', { size: .7, seed: 3 }); p.position.set(-.45, .97, -.05); f.add(p);
      put(f, G.box(.04, .3, .6), toon(sage), { x: .72, y: .75 }); }
    { const st = group(g, { x: 3.1, z: 2.6, ry: -.4 }); put(st, G.box(.42, .04, .32), toon(0xe2463b), { y: .5 }); put(st, G.box(.42, .04, .3), toon(0xe2463b), { y: .25, z: .14 }); for (const s of [-1, 1]) put(st, G.box(.03, .52, .4), toon(0xf6efe0), { x: s * .2, y: .26 }); }
    const lights = [(s) => pointLight(s, TABLE.x, 2.0, TABLE.z, 0xffb860, lamp ? 16 : 0, 4.2), (s) => pointLight(s, -3.25, 1.6, BACK + .4, 0xffd0a0, 2.2, 3.5), (s) => pointLight(s, DOOR.x + .75, 1.9, BACK - .5, 0xffd98a, 3, 4), (s) => pointLight(s, -1.0, 2.2, 2.4, 0xffd0a0, .8, 5)];
    const spots = { chair: [TABLE.x - .38, 0, TABLE.z - .62], chair2: [TABLE.x + .38, 0, TABLE.z - .62], door: [DOOR.x, 0, BACK + .55], outside: [DOOR.x, 0, BACK - .8], toFront: [TABLE.x + 1.0, 0, TABLE.z + .1],
      stove: [-3.25, 0, BACK + 1.05], fridge: [1.25, 0, BACK + 1.15], sink: [WIN.x, 0, BACK + 1.0], mid: [1.4, 0, -1.2] };
    const facing = { chair: 0, chair2: 0, door: Math.PI - .35, outside: 0, toFront: -.15, stove: Math.PI, fridge: Math.PI, sink: Math.PI, mid: .3 };
    return { root: g, shadowSize: 8, lights, spots, facing,
      light: { base: 'night', hemi: [0x9aa4e8, 0x2a1a4a, .55], sun: [0x8fa6ff, .55, [-2.5, 5, -9]], fill: [0x8a90e0, .2], sky: [[0, '#141c58'], [1, '#3a3592']] },
      cameras: {
        table: { pos: [TABLE.x - .3, 1.32, 2.05], look: [TABLE.x - .36, 1.12, TABLE.z - .62], fov: 38 },
        door: { pos: [.85, 1.65, 3.4], look: [1.6, 1.12, -2.6], fov: 46 },
        doorIn: { pos: [1.1, 1.55, .4], look: [DOOR.x, 1.3, BACK], fov: 44 },
        wide: { pos: [0, 1.85, 4.9], look: [0, 1.1, -1.4], fov: 50 },
        main: { pos: [0, 1.85, 4.9], look: [0, 1.1, -1.4], fov: 50 },
        follow: { pos: [0, 1.32, 2.95], look: [0, 1.15, TABLE.z - .62], fov: 42 },
        window: { pos: [.8, 1.5, .8], look: [-1.5, 1.4, BACK], fov: 46 },
      },
      keys: { default: { kind: 'spot', at: [TABLE.x, 2.1, TABLE.z], target: [TABLE.x, TABLE.top, TABLE.z], color: 0xffb870, power: 40, angle: .7, penumbra: .8, reach: 1.5 },
        pendant: { kind: 'spot', at: [TABLE.x, 2.1, TABLE.z], target: [TABLE.x, TABLE.top, TABLE.z], color: 0xffb870, power: 40, angle: .7, penumbra: .8, reach: 1.5 },
        window: { kind: 'window', at: [WIN.x, 1.7, BACK + .4], color: 0x9fb6ff, power: 10, reach: 2 }, door: { kind: 'window', at: [DOOR.x, 1.6, BACK + .4], color: 0xffd98a, power: 6, reach: 1.5 } },
      mood: { shadow: 'plum' } };
  },
});
