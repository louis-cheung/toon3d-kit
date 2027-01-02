// Red Flag Tea (2026-11-13, The 37% Rule): the dating hack guy's apartment. One room, human scale (ceiling 2.9 m): a living corner
// (slate-blue sofa, brass floor lamp, round rug, coffee table) and a bed nook (his bed, nightstand, door to the hall on the right wall),
// a window onto the lit city between them, and his wall: a cork board with notes, photos and a ROLLER COASTER ticket already pinned.
// Deep teal walls with a small cream diamond print (Leo's room is cold blue stripes; this must never read as Leo's room).
// Back wall at z -3.5, the room open toward +z, x from -5 to 5. Animated pieces (his door) are props, not set parts.
import { THREE, toon, glow, G, put, group, ctex, rng, pointLight } from '../core.js';
import { register, raw } from '../registry.js';

const wallTex = () => ctex(512, 512, (x, w, h) => {
  x.fillStyle = '#1f6470'; x.fillRect(0, 0, w, h);
  x.fillStyle = 'rgba(246,232,200,.22)'; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const cx = i * 64 + (j % 2 ? 32 : 0) + 16, cy = j * 52 + 18; x.beginPath(); x.moveTo(cx, cy - 8); x.lineTo(cx + 6, cy); x.lineTo(cx, cy + 8); x.lineTo(cx - 6, cy); x.fill(); }
  x.fillStyle = '#17505a'; x.fillRect(0, h * .74, w, h * .26); x.fillStyle = 'rgba(0,0,0,.16)'; for (let i = 0; i < 8; i++) x.fillRect(i * 64, h * .76, 6, h * .24);
  x.fillStyle = '#f2e2c0'; x.fillRect(0, h * .725, w, 12);
}, { key: 'aptwall', repeat: [3, 1] });
// owner 'tyler' (Rich System Ep 3 v2, 2026-11-15): an ordinary guy's living room. Warm terracotta walls with a faint vertical stripe.
const wallTexTyler = () => ctex(512, 512, (x, w, h) => {
  x.fillStyle = '#c4643e'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,214,170,.12)'; for (let i = 0; i < 16; i++) x.fillRect(i * 32 + 6, 0, 10, h * .74);
  x.fillStyle = '#7a3a2a'; x.fillRect(0, h * .74, w, h * .26); x.fillStyle = 'rgba(0,0,0,.14)'; for (let i = 0; i < 8; i++) x.fillRect(i * 64, h * .76, 6, h * .24);
  x.fillStyle = '#f2dcc0'; x.fillRect(0, h * .725, w, 12);
}, { key: 'aptwall-tyler', repeat: [3, 1] });
const floorTex = () => ctex(512, 512, (x, w) => {   // herringbone
  x.fillStyle = '#7a4c30'; x.fillRect(0, 0, w, w); const C = ['#94603e', '#8a5836', '#9c6844', '#865434'], r = rng(3);
  for (let j = -2; j < 18; j++) for (let i = -2; i < 10; i++) { x.save(); x.translate(i * 64 + (j % 2) * 32, j * 32); x.rotate(j % 2 ? Math.PI / 4 : -Math.PI / 4); x.fillStyle = C[Math.floor(r() * 4)]; x.fillRect(-30, -9, 60, 18); x.strokeStyle = '#4a2c1a'; x.lineWidth = 2.5; x.strokeRect(-30, -9, 60, 18); x.restore(); }
}, { key: 'aptfloor2', repeat: [10, 9] });
const rugTex = () => ctex(512, 512, (x, w) => {
