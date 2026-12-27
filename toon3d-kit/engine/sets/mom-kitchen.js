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

