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
      x.fillStyle = 'rgba(245,250,255,.9)'; x.beginPath(); x.ellipse(sx + wob * .5, sy + len + 4, 4 + r() * 3, 6 + r() * 3, 0, 0, 7); x.fill();
      x.strokeStyle = 'rgba(60,80,120,.5)'; x.lineWidth = 1.5; x.stroke(); }
    for (let i = 0; i < 36; i++) { x.fillStyle = 'rgba(240,248,255,.6)'; x.beginPath(); x.arc(r() * w, r() * h, 1.5 + r() * 2.5, 0, 7); x.fill(); } }, { key: 'rain' + seed });
}
function rainGlass(parent, w, h, o = {}) {   // a glass pane (faces +z) with rain on it; returns {mesh, tex}
  const t = rainTex(o.seed || 3).clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(Math.max(1, w / 1.2), Math.max(1, h / 1.6));
  const m = put(parent, G.plane(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }), { ...o, noInk: true, shadow: false }); m.renderOrder = 5;
  return { mesh: m, tex: t };
}

register('bus-street', {
  kind: 'set', tags: ['street', 'city', 'outdoor', 'day', 'bus', 'road', 'rich-system'], aliases: ['bus-stop'],
  desc: 'Sunny city street with a bus stop. The road runs along x; the curb is at z 0 with the sidewalk toward +z, the near lane centre at z -1.7 (the bus or the red car pulls in there) and the far lane at z -5. Shops and towers on both sides, a bus shelter, a traffic light at x 9, lane dashes, a crosswalk, lamps and trees.',
  opts: { light: "'day' | 'dusk' | 'rain' (grey-blue overcast, wet road)", lightState: "the traffic light: 'red' | 'green'", lightScreens: '[{at, state}] traffic light timeline',
    building: "true = Madison's apartment building (THE WILLOWS, 220) on the sidewalk side at x 0", busZone: 'true = red curb, BUS ONLY road paint and a NO PARKING / BUS ZONE sign along the stop', bikeRack: 'true = the empty bike rack with the cut lock on the sidewalk at x 2.6', busOnly: '{x, rot} where the BUS ONLY paint sits ({x: 8.4, rot: 0}); rot PI/2 reads upright from a camera in the lane looking back (-x)', showroom: 'true = the car-showroom on the sidewalk side at x 9 (the ending)' },
  build: ({ light = 'day', lightState = 'red', lightScreens = null, building = false, busZone = false, bikeRack = false, busOnly = {}, showroom = false } = {}) => {
    const g = new THREE.Group();
    put(g, G.plane(140, 12), toon(0x4a4d5e), { rx: -Math.PI / 2, y: .005, z: -3.3, noInk: true, shadow: false }).receiveShadow = true;   // road
    for (let i = 0; i < 24; i++) put(g, G.box(1.6, .012, .14), toon(0xf2f2f2), { x: -40 + i * 3.6, y: .012, z: -3.4, noInk: true });
    put(g, G.box(140, .012, .12), toon(YEL), { y: .012, z: -.35, noInk: true });
    for (let i = 0; i < 8; i++) put(g, G.box(.5, .013, 5.6), toon(0xf2f2f2), { x: 12 + i * .9, y: .013, z: -3.3, noInk: true });   // crosswalk past the light
    for (const [z, ry] of [[.2, 0], [-6.8, Math.PI]]) { put(g, G.box(140, .16, .3), toon(0xb8b4c4), { y: .08, z: ry ? -6.6 : .15, noInk: true });
      put(g, G.plane(140, 8.4), toon(0xcfcbd8, { map: tileTex('#cfcbd8', '#b9b4c6', 4, 28) }), { rx: -Math.PI / 2, y: .16, z: ry ? -9.2 : 4.4, noInk: true, shadow: false }).receiveShadow = true; }
    cityRow(g, 8.2, Math.PI, 3, ['NOODLE BAR', 'LAUNDRY', 'COFFEE'], [...(building || showroom ? [4] : []), ...(showroom ? [2, 3] : [])]);
    if (building) { const b = raw('apartment-entrance'); b.position.set(0, .16, 7.6); b.rotation.y = Math.PI; g.add(b);
