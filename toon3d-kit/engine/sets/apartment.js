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
  const c = w / 2; const cols = ['#e0a82e', '#f4ead2', '#c7362c', '#f4ead2', '#2f8f86', '#f4ead2', '#e0a82e'];
  cols.forEach((col, i) => { x.fillStyle = col; x.beginPath(); x.arc(c, c, c - i * 34, 0, 7); x.fill(); });
  x.fillStyle = '#c7362c'; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; x.beginPath(); x.arc(c + Math.cos(a) * 150, c + Math.sin(a) * 150, 10, 0, 7); x.fill(); }
}, { key: 'aptrug' });
const cityTex = () => ctex(512, 512, (x, w, h) => {
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#16205e'); g.addColorStop(.6, '#3a3a96'); g.addColorStop(1, '#8a5aa8'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = '#fff6d8'; x.beginPath(); x.arc(390, 90, 34, 0, 7); x.fill(); x.fillStyle = '#16205e'; x.beginPath(); x.arc(376, 80, 30, 0, 7); x.fill();   // crescent moon
  const r = rng(21); for (let i = 0; i < 7; i++) { const bw = 60 + r() * 50, bh = 160 + r() * 220, bx = i * 76 - 10; x.fillStyle = i % 2 ? '#2a2a6a' : '#33307a'; x.fillRect(bx, h - bh, bw, bh);
    for (let j = 0; j < 24; j++) if (r() < .45) { x.fillStyle = r() < .7 ? '#ffd98a' : '#9fd6ff'; x.fillRect(bx + 8 + (j % 3) * 18, h - bh + 14 + Math.floor(j / 3) * 26, 10, 14); } }
}, { key: 'aptcity' });
function corkTex() {
  return ctex(512, 384, (x, w, h) => { x.fillStyle = '#c8955a'; x.fillRect(0, 0, w, h); const r = rng(8); for (let i = 0; i < 900; i++) { x.fillStyle = r() < .5 ? 'rgba(120,70,30,.35)' : 'rgba(255,230,180,.3)'; x.fillRect(r() * w, r() * h, 3, 3); }
    // a plan sheet, sticky notes and two photos (the empty space at the right is where the new ticket goes)
    x.save(); x.translate(84, 120); x.rotate(-.05); x.fillStyle = '#fbf8f0'; x.fillRect(-60, -80, 120, 160); x.fillStyle = '#2a2233'; x.font = '900 22px Helvetica'; x.textAlign = 'center'; x.fillText('DATE PLAN', 0, -54);
    x.fillStyle = '#c9c1cf'; for (let i = 0; i < 6; i++) x.fillRect(-46, -34 + i * 18, 92 - (i % 3) * 18, 6); x.restore();
    for (const [nx, ny, c, rot, t] of [[220, 70, '#ffe36a', .08, 'BE\nEARLY'], [196, 190, '#ff9ec0', -.1, 'NO\n2ND\nDATES?'], [70, 300, '#9ff0c0', .06, 'TRACK\nIT']]) { x.save(); x.translate(nx, ny); x.rotate(rot); x.fillStyle = c; x.fillRect(-46, -46, 92, 92);
      x.fillStyle = '#2a2233'; x.font = '900 18px Helvetica'; x.textAlign = 'center'; t.split('\n').forEach((l, i, a) => x.fillText(l, 0, (i - (a.length - 1) / 2) * 20 + 6)); x.restore(); }
    for (const [px, py, rot, bg] of [[310, 300, .1, '#7fd0ff'], [196, 320, -.06, '#ffb07a']]) { x.save(); x.translate(px, py); x.rotate(rot); x.fillStyle = '#ffffff'; x.fillRect(-42, -36, 84, 72); x.fillStyle = bg; x.fillRect(-36, -30, 72, 50); x.fillStyle = '#2a2233'; x.beginPath(); x.arc(-8, -2, 10, 0, 7); x.arc(12, 2, 10, 0, 7); x.fill(); x.restore(); }
    for (const [px, py] of [[84, 46], [220, 32], [196, 150], [70, 262], [310, 268], [196, 290]]) { x.fillStyle = '#e2463b'; x.beginPath(); x.arc(px, py, 7, 0, 7); x.fill(); } }, { key: 'aptcork' });
}
function duvetTex() {
  return ctex(256, 256, (x, w) => { x.fillStyle = '#2c3a78'; x.fillRect(0, 0, w, w); x.strokeStyle = '#f4ead2'; x.lineWidth = 3; for (let i = 0; i <= w; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, w); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); }
    x.fillStyle = '#e0a82e'; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 3 === 0) x.fillRect(i * 32 + 12, j * 32 + 12, 8, 8); }, { key: 'aptduvet', repeat: [2, 2] });
}
function gameTex() {   // a racing game on the TV: a red car on a sunset track, a speed readout (no logos)
