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

