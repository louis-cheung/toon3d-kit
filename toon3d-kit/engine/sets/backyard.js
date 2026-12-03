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
