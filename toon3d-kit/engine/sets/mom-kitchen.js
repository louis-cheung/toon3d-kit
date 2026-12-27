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
