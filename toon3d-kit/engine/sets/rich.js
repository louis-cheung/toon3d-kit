// Rich System sets (Ep 1, 2026-11-12): the bus-stop street and the inside of the city bus.
import { THREE, toon, glow, G, put, group, ctex, rng, tileTex, pointLight, RENDERER } from '../core.js';
import { register, raw } from '../registry.js';

const YEL = 0xf0b43a;
// A row of shop fronts and towers along x, facing +z (rotate the group to face the other way).
function cityRow(g, z, ry, seed, names, skip = []) {
  const row = group(g, { z, ry }), r = rng(seed), cols = ['#7a6ab8', '#d08a6a', '#4f8fb0', '#c9a24a', '#8a5a9a', '#5aa08a', '#c86a7a'];
  for (let i = 0; i < 9; i++) { const x = -26 + i * 6.5; if (skip.includes(i)) continue;
    const b = raw('building', { w: 6, h: 8 + r() * 10, d: 4, base: cols[(i + seed) % cols.length], seed: seed * 10 + i, lit: .15 }); b.position.set(x, 0, -2.2); row.add(b);
    if (i % 2 === 0) { const s = raw('storefront', { name: names[(i / 2) % names.length] }); s.position.set(x, 0, .1); row.add(s); } }
  return row;
}
/** Set pieces can't get update(sec) from the player (it only updates cast and props), but it does turn every object flagged
 *  userData.spin to rotation.y = sec * .4 before each render. timeHook reads that back, so a set can animate as a pure function of time. */
function timeHook(root, fn) {
  const clock = new THREE.Object3D(); clock.userData.spin = true; root.add(clock);
  const tick = new THREE.Mesh(new THREE.PlaneGeometry(.001, .001), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); tick.frustumCulled = false; tick.userData.noInk = true; root.add(tick);
  let last = null; tick.onBeforeRender = () => { const sec = clock.rotation.y / .4; if (sec !== last) { last = sec; fn(sec); } }; fn(0);
}
/** Rain running down glass: a transparent texture of streaks and beads that scrolls down with time. */
function rainTex(seed = 3) {
  return ctex(256, 512, (x, w, h) => { const r = rng(seed); x.clearRect(0, 0, w, h); x.fillStyle = 'rgba(190,215,245,.10)'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 38; i++) { const sx = r() * w, sy = r() * h, len = 40 + r() * 140, wob = r() * 6;
      x.strokeStyle = 'rgba(235,245,255,.75)'; x.lineWidth = 2 + r() * 2.5; x.beginPath(); x.moveTo(sx, sy); x.bezierCurveTo(sx + wob, sy + len * .3, sx - wob, sy + len * .6, sx + wob * .5, sy + len); x.stroke();
