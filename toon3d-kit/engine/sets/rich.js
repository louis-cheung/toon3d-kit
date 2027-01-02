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
      put(g, G.box(7, 9, 2), toon(0xa84a3a), { y: 4.6, z: 8.7, noInk: true }); }   // its body behind the facade
    if (busZone) {   // red curb along the stop, BUS ONLY painted in the lane ahead of the stop, the sign at the curb
      put(g, G.box(22, .165, .31), toon(0xd5322c), { x: -1, y: .085, z: .15, noInk: true }); put(g, G.box(22, .012, .32), toon(0xf06a5a), { x: -1, y: .168, z: .15, noInk: true });
      const paint = ctex(1024, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = 'rgba(250,250,245,.95)'; x.font = '900 190px Helvetica'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('BUS ONLY', w / 2, h / 2 + 10, w - 40); }, { key: 'busonly' });
      put(g, G.plane(4.4, 1.1), new THREE.MeshBasicMaterial({ map: paint, transparent: true, depthWrite: false }), { x: busOnly.x ?? 8.4, y: .02, z: -1.5, rx: -Math.PI / 2, rz: busOnly.rot ?? 0, noInk: true, shadow: false });
      put(g, G.box(.12, .013, 2.0), toon(0xf2f2f2), { x: -12, y: .014, z: -1.4, noInk: true }); put(g, G.box(.12, .013, 2.0), toon(0xf2f2f2), { x: 6.2, y: .014, z: -1.4, noInk: true });
      const sg = raw('bus-zone-sign'); sg.position.set(5.6, .16, .55); sg.rotation.y = -.25; g.add(sg); }
    if (bikeRack) { const r = raw('bike-rack', { lock: 'cut' }); r.position.set(2.6, .16, .95); g.add(r); }
    if (showroom) { const sr = raw('car-showroom', { decal: true, price: '$148,000', priceAt: [-2.6, -.8] }); sr.position.set(9, .16, 6.2); sr.rotation.y = Math.PI; g.add(sr); }
    cityRow(g, -11.8, 0, 7, ['PHONE REPAIR', 'BAKERY', 'BOOKS']);
    // bus shelter (teal roof: a dark one read as dead black from under it)
    const sh = group(g, { x: -3.2, z: 2.2 }), k = toon(0x2e3040);
    for (const x of [-1.3, 1.3]) put(sh, G.box(.08, 2.3, .08), k, { x, y: 1.15, z: .5 });
    put(sh, G.box(2.9, .1, 1.4), toon(0x23707a), { y: 2.35, z: .1 }); put(sh, G.box(2.7, 1.9, .04), glow(0xcfe8ff, { transparent: true, opacity: .25, depthWrite: false }), { y: 1.25, z: .75, noInk: true });
    put(sh, G.box(.9, 1.6, .06), glow(0xffffff, { map: ctex(256, 450, (x, w, h) => { x.fillStyle = '#1f8f86'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = 'bold 60px Helvetica'; x.textAlign = 'center'; x.fillText('BUS', w / 2, 90); x.font = 'bold 120px Helvetica'; x.fillText('12', w / 2, 230); x.font = 'bold 40px Helvetica'; x.fillText('DOWNTOWN', w / 2, 330); }, { key: 'busstop' }) }), { x: 1.0, y: 1.3, z: .72, noInk: true });
    put(sh, G.box(2.2, .06, .4), toon(0x9a6a4a), { y: .48, z: .45 });
    const pole = group(g, { x: -5.4, z: .6 }); put(pole, G.cyl(.04, .04, 2.8, 10), k, { y: 1.4 }); put(pole, G.cyl(.32, .32, .04, 24), glow(0x1f8f86), { y: 2.6, rx: Math.PI / 2, noInk: true });
    for (const x of [-12, 4, 18]) { const l = raw('street-lamp'); l.position.set(x, .16, .7); l.rotation.y = Math.PI; g.add(l); }
    for (const x of [-16, -8, 4.5, 14]) { const t = raw('tree', { h: 3.6, seed: x + 20 }); t.position.set(x, .16, 1.4); g.add(t); }
    for (const x of [-24, 6, 20]) { const t = raw('tree', { h: 3.6, seed: x + 40 }); t.position.set(x, .16, -7.6); g.add(t); }
    put(g, G.cyl(.16, .2, .55, 14), toon(0xe2463b), { x: 6, y: .43, z: .7 }); put(g, G.cyl(.25, .22, .8, 16), toon(0x3a6a4a), { x: -7.2, y: .56, z: 1.2 });   // hydrant, bin
    const tl = raw('traffic-light', { state: lightState, screens: lightScreens, arm: 2.2 }); tl.position.set(9, .16, .5); tl.rotation.y = Math.PI / 2; g.add(tl);
    const RAIN = { base: 'day', hemi: [0xc8d2ee, 0x4a5276, 1.35], sun: [0xd4dcf2, 1.3, [4, 9, 5]], fill: [0x9fb0e0, .65], sky: [[0, '#5a6c94'], [.6, '#8496bc'], [1, '#b4c0da']] };
    if (light === 'rain') { put(g, G.plane(140, 12), new THREE.MeshBasicMaterial({ map: rainTex(9), transparent: true, opacity: .5, depthWrite: false }), { rx: -Math.PI / 2, y: .009, z: -3.3, noInk: true, shadow: false }); }   // wet sheen on the road
    return { root: g, light: light === 'rain' ? RAIN : light, shadowSize: 18, fog: [{ day: 0xdcecff, dusk: 0xf3c0a0, rain: 0x9eabc8 }[light] ?? 0xdcecff, light === 'rain' ? 18 : 30, light === 'rain' ? 70 : 90],
      cameras: { main: { pos: [0, 1.7, 6.8], look: [0, 1.3, -2], fov: 45 }, road: { pos: [0, 1.5, -6], look: [0, 1.3, 2], fov: 45 }, wide: { pos: [3, 3.6, 7.4], look: [0, 1.2, -3], fov: 55 },
        rack: { pos: [1.7, 1.25, 3.4], look: [2.85, .45, -.9], fov: 42 },               // the empty rack and cut lock low in the foreground, the red car in the bus zone right behind
        crash: { pos: [13.5, 2.1, -2.6], look: [1.5, .9, -1.9], fov: 46 },              // in the lane ahead, looking back: the red car's nose, the bus right behind it; a door torn off the street side flies toward the lens
        crashHigh: { pos: [9.6, 2.3, -6.4], look: [.8, 1.0, -1.4], fov: 50 },          // ahead and out in the road: car in the bus zone, bus behind (the bus covers the car once it pulls out)
        crashSide: { pos: [-.5, 2.6, -11.5], look: [-1.2, 1.4, -.5], fov: 58 } },       // from across the street (wider, the bus side-on)
      spots: { curb: [-1.5, .16, 1.0], lane: [0, 0, -1.7], farLane: [0, 0, -5], shelter: [-3.2, .16, 2.2], light: [9, .16, .5],
        rack: [2.6, .16, .95], parked: [3.0, 0, -1.2], busStop: [-5.5, 0, -1.7], door: [0, .16, 6.4] } };
  },
});

// ---------- inside the bus ----------
function adTex(text, bg, fg) { return ctex(640, 160, (x, w, h) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = fg; x.font = 'bold 54px Helvetica'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, h / 2 + 4, w - 30); x.strokeStyle = '#241726'; x.lineWidth = 8; x.strokeRect(4, 4, w - 8, h - 8); }, { key: 'ad' + text }); }
function seatTex() { return ctex(256, 256, (x, w, h) => { x.fillStyle = '#2f4fa0'; x.fillRect(0, 0, w, h); const C = ['#e2463b', '#f0b43a', '#3fd0c0', '#ffffff']; for (let i = 0; i < 70; i++) { x.fillStyle = C[i % 4]; x.save(); x.translate((i * 53) % w, (i * 97) % h); x.rotate(i); x.fillRect(-9, -3, 18, 6); x.restore(); } }, { key: 'busseat' }); }
register('bus-interior', {
  kind: 'set', tags: ['bus', 'transit', 'interior', 'day', 'rich-system'], aliases: ['inside-bus'],
  desc: 'Inside a city bus by day. The bus runs along z: windshield and driver at the front (z +5.5, driver on the -x side), the door at the front right (+x), the farebox beside the driver, rows of patterned blue seats both sides of an aisle at x 0, yellow poles and rails, ad cards over open windows with the street outside. The tip sign is taped behind the driver. Seat cushions at y .46.',
  opts: { tip: "the driver's handwritten sign text", outside: "'madison' = stopped at the curb outside her building: her entrance, the red bus-zone curb and sign, the empty bike rack, and Tyler's red car parked just ahead, seen through the windshield and the door glass",
    carDoorGone: "with outside 'madison': true = the parked car is shown without its door", rain: 'true = rain streaks running down every window and the windshield (animated), grey-blue rainy light, wet street', mirror: 'true = a wide rear-view mirror over the driver that really reflects (default on with outside or rain)',
    // v3 (2026-11-13)
    signal: "with outside 'light': the traffic light ahead, 'red' (default) | 'green'", signalScreens: "with outside 'light': [{at, state}] traffic light timeline",
    shell: "true = the bus's outside skin on both sides (white with the teal and gold stripes, wheels), for shots from the street looking in through a window; 'curb' = the +x side only" },
  // outside 'light' (v3): stopped in traffic at a red light. The bus is in the general lane; on the +x side (Ethan's window) is a red BUS ONLY lane
  // whose solid white line runs at x 2.5. A car beside him straddles that line: put sports-car at [2.6, -.6, z], ry -PI/2 (front +z), and its
  // passenger seat is the one nearest the bus. The road is y -.6 (the bus floor is y 0). The light is on the +x curb ahead at z 11.
  build: ({ tip = 'TIPS?\n@bigmike_drives', outside = null, carDoorGone = false, rain = false, mirror = !!(outside || rain), signal = 'red', signalScreens = null, shell: skin = false } = {}) => {
    const g = new THREE.Group(), W = 2.5, Z0 = -6, Z1 = 5.6, HH = 2.32, wall = toon(0xe9e6ee), panel = toon(0x8fa3b8), yel = toon(YEL), frame = toon(0x3a3e4e);
    const len = Z1 - Z0, zc = (Z0 + Z1) / 2;
    put(g, G.box(W, .1, len), toon(0x6c7196, { map: tileTex('#6c7196', '#5f6489', 2, 30) }), { y: -.05, z: zc, noInk: true }).receiveShadow = true;   // blue-grey: the floor is always in shade, a grey one went black
    for (const s of [-1, 1]) put(g, G.box(.08, .02, len), yel, { x: s * .26, y: .01, z: zc, noInk: true });
    put(g, G.box(W, .08, len), toon(0xf4f2f6), { y: HH + .04, z: zc, noInk: true });
    for (const s of [-1, 1]) put(g, G.box(.12, .03, len - 1), glow(0xfff8e8), { x: s * .55, y: HH - .01, z: zc, noInk: true });
    // side walls: low panel, open windows with posts, upper panel with ad cards
    const ads = [['NEED A LAWYER? 555-0199', '#f6f2ea', '#1f3c88'], ['EATS  in 20 min', '#ef7d2a', '#fff6e8'], ['CITY COLLEGE: ENROLL NOW', '#3c7be0', '#ffffff'], ['LOST CAT? CALL ANNE', '#f6d36a', '#241726'], ['GYM  $10 / MONTH', '#2f8f86', '#ffffff']];
    for (const s of [-1, 1]) {
      put(g, G.box(.1, .95, len), panel, { x: s * W / 2, y: .47, z: zc, noInk: true });
      put(g, G.box(.1, .45, len), wall, { x: s * W / 2, y: HH - .2, z: zc, noInk: true });
      for (let z = Z0; z <= Z1 - .4; z += 1.45) put(g, G.box(.12, 1.0, .1), frame, { x: s * W / 2, y: 1.42, z, noInk: true });
      put(g, G.box(.13, .07, len), frame, { x: s * W / 2, y: .93, z: zc, noInk: true }); put(g, G.box(.13, .07, len), frame, { x: s * W / 2, y: 1.92, z: zc, noInk: true });
      for (let i = 0; i < 5; i++) put(g, G.plane(1.05, .26), glow(0xffffff, { map: adTex(...ads[(i + (s > 0 ? 2 : 0)) % ads.length]) }), { x: s * (W / 2 - .06), y: 2.1, z: Z0 + 1 + i * 2, ry: -s * Math.PI / 2, noInk: true });
      put(g, G.cyl(.022, .022, len, 8), yel, { x: s * .32, y: 1.95, z: zc, rx: Math.PI / 2 });   // ceiling rails
    }
    put(g, G.box(W, HH, .1), wall, { y: HH / 2, z: Z0 });
    // seats: forward-facing pairs on both sides, a pole at every other row
    const seatM = toon(0xffffff, { map: seatTex() }), shell = toon(0x5a6274);
    for (let z = 2.6, i = 0; z > Z0 + .6; z -= .86, i++) for (const s of [-1, 1]) {
      const sx = s * .74; put(g, G.rbox(.86, .12, .44, .05), seatM, { x: sx, y: .46, z });
      for (const [k, dx] of [['in', -s * .2], ['out', s * .2]]) (g.userData.seats ??= {})[`${s < 0 ? 'L' : 'R'}${i}${k}`] = { at: [sx + dx, .54, z + .22], depth: .39, backH: .5, width: .4 };   // 2026-11-16: seat L0in = left row 0, aisle side (cast seat: { set: true, name }) put(g, G.rbox(.86, .52, .1, .05), seatM, { x: sx, y: .76, z: z - .24, rx: -.12 });
      put(g, G.box(.06, .42, .3), shell, { x: sx, y: .2, z, noInk: true });
      if (i % 2 === 0) put(g, G.cyl(.024, .024, HH, 10), yel, { x: s * .3, y: HH / 2, z: z + .3 });
    }
    // front: windshield frame (open), dashboard, driver seat and wheel, partition with the tip sign, PA mic
    for (const x of [-1.2, 1.2]) put(g, G.box(.14, 1.5, .12), frame, { x, y: 1.55, z: Z1 });
    put(g, G.box(W, .5, .14), frame, { y: HH - .2, z: Z1 }); put(g, G.box(W, .85, .5), toon(0x3a4470), { y: .42, z: Z1 - .1 });
    put(g, G.box(1.3, .36, .06), glow(0x121018), { x: .2, y: 2.06, z: Z1 - .08, noInk: true });
    const dseat = group(g, { x: -.72, z: 4.4 }); put(dseat, G.rbox(.55, .14, .5, .05), toon(0x34407a), { y: .52 }); put(dseat, G.rbox(.55, .7, .12, .05), toon(0x34407a), { y: .95, z: -.25 }); put(dseat, G.cyl(.05, .07, .45, 10), frame, { y: .23 });   // seat in deep blue, not black
    put(g, G.torus(.22, .03, 24), toon(0x1e1b24), { x: -.72, y: 1.02, z: 4.95, rx: -1.0 }); put(g, G.cyl(.04, .04, .5, 8), frame, { x: -.72, y: .82, z: 5.1, rx: -1.0 });
    put(g, G.box(.06, .78, .9), toon(0xc9cfdc), { x: -.38, y: .78, z: 4.1 }); put(g, G.cyl(.02, .02, .9, 8), toon(YEL), { x: -.38, y: 1.17, z: 4.1, rx: Math.PI / 2 });   // partition behind the driver, facing the aisle
    const sign = raw('tip-sign', { text: tip }); sign.position.set(-.33, .95, 4.3); sign.rotation.y = Math.PI / 2; sign.scale.setScalar(1.1); g.add(sign);   // flush on the front end of the partition, so the farebox (z 3.75) never hides it from the aisle
    put(g, G.cyl(.026, .02, .07, 12), toon(0x5a6274), { x: -.42, y: 1.42, z: 4.75, rx: .5 }); put(g, G.cyl(.008, .008, .3, 8), toon(0x3a3e4e), { x: -.42, y: 1.25, z: 4.72 });   // PA mic: small grey head on a gooseneck
    // door well: steps at the front right
    put(g, G.box(.7, .2, 1.1), toon(0x40434f), { x: .95, y: -.1, z: 4.6, noInk: true }); put(g, G.box(.04, 1.9, 1.0), glow(0x9fd0ff, { transparent: true, opacity: .25, depthWrite: false }), { x: W / 2 + .02, y: 1.05, z: 4.6, noInk: true });
    // outside: the street the bus is stopped on
    put(g, G.plane(200, 200), toon(rain ? 0x3e4258 : 0x4a4d5e), { rx: -Math.PI / 2, y: -.6, noInk: true, shadow: false });
    if (outside === 'madison') {   // the curb side (+x) right beside the bus: her building, the bus zone, the rack, Tyler's car ahead in the lane
      put(g, G.box(.3, .17, 60), toon(0xd5322c), { x: 1.75, y: -.515, z: 8, noInk: true });
      put(g, G.plane(9, 60), toon(0xcfcbd8, { map: tileTex('#cfcbd8', '#b9b4c6', 4, 14) }), { rx: -Math.PI / 2, y: -.43, x: 6.4, z: 8, noInk: true, shadow: false });
      const b = raw('apartment-entrance'); b.position.set(7.6, -.43, 4.2); b.rotation.y = -Math.PI / 2; g.add(b);
      put(g, G.box(2, 9, 40), toon(0xa84a3a), { x: 8.8, y: 4, z: 8, noInk: true });
      const row = cityRow(g, 0, -Math.PI / 2, 3, ['COFFEE', 'NOODLE BAR'], [3, 4, 5]); row.position.set(10, -.5, 0);
      const sg = raw('bus-zone-sign'); sg.position.set(2.1, -.43, 7.3); sg.rotation.y = -Math.PI / 2 + .35; g.add(sg);
      const rk = raw('bike-rack', { lock: 'cut' }); rk.position.set(2.7, -.43, 2.2); rk.rotation.y = Math.PI / 2; g.add(rk);
      const paint = ctex(1024, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = 'rgba(250,250,245,.95)'; x.font = '900 190px Helvetica'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('BUS ONLY', w / 2, h / 2 + 10, w - 40); }, { key: 'busonly' });
      put(g, G.plane(2.6, .65), new THREE.MeshBasicMaterial({ map: paint, transparent: true, depthWrite: false }), { x: 0, y: -.585, z: 6.4, rx: -Math.PI / 2, rz: Math.PI / 2 * 0, noInk: true, shadow: false });
      const car = raw('sports-car', { doorGone: carDoorGone, doorSide: -1 }); car.position.set(.35, -.6, 9.6); car.rotation.y = -Math.PI / 2; g.add(car);
      for (let z = -20; z < 30; z += 9) { const t = raw('tree', { h: 3.6, seed: z + 7 }); t.position.set(2.6, -.43, z + 8); g.add(t); }
    }
    if (outside === 'light') {   // v3: at a red light in traffic, the bus lane and the curb on the +x side (Ethan's window)
      put(g, G.plane(3.0, 200), toon(0xb8564a), { rx: -Math.PI / 2, y: -.597, x: 4.0, noInk: true, shadow: false });   // the red-surfaced bus lane
      put(g, G.box(.16, .012, 200), toon(0xf4f2ee), { x: 2.5, y: -.594, noInk: true });                                 // its solid white line
      const paint = ctex(1024, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = 'rgba(250,250,245,.95)'; x.font = '900 190px Helvetica'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('BUS ONLY', w / 2, h / 2 + 10, w - 40); }, { key: 'busonly' });
      for (const z of [-4, 7]) put(g, G.plane(2.6, .65), new THREE.MeshBasicMaterial({ map: paint, transparent: true, depthWrite: false }), { x: 4.0, y: -.59, z, rx: -Math.PI / 2, rz: Math.PI / 2, noInk: true, shadow: false });
      for (let z = -30; z < 40; z += 3.6) put(g, G.box(.14, .012, 1.6), toon(0xf4f2ee), { x: -2.4, y: -.594, z, noInk: true });   // lane dashes on the far side
      put(g, G.box(.3, .17, 200), toon(0xb8b4c4), { x: 5.6, y: -.515, noInk: true });                                     // the curb
      put(g, G.plane(6, 200), toon(0xcfcbd8, { map: tileTex('#cfcbd8', '#b9b4c6', 4, 60) }), { rx: -Math.PI / 2, y: -.43, x: 8.75, noInk: true, shadow: false });
      const row = cityRow(g, 0, -Math.PI / 2, 3, ['COFFEE', 'NOODLE BAR', 'LAUNDRY']); row.position.set(12, -.43, 4);
      for (let z = -20; z < 34; z += 8) { const t = raw('tree', { h: 3.6, seed: z + 11 }); t.position.set(6.4, -.43, z); g.add(t); }
      for (const z of [-6, 14]) { const l = raw('street-lamp'); l.position.set(5.95, -.43, z); l.rotation.y = -Math.PI / 2; g.add(l); }
      const tl = raw('traffic-light', { state: signal, screens: signalScreens, arm: 2.6 }); tl.position.set(5.9, -.43, 11); tl.rotation.y = Math.PI; g.add(tl);
      for (let i = 0; i < 9; i++) put(g, G.box(.5, .013, 3.4), toon(0xf2f2f2), { x: -1.2 + i * .9 - 2, y: -.593, z: 13.6, noInk: true });   // crosswalk past the light
    }
    for (const s of outside === 'madison' ? [-1] : outside === 'light' ? [-1] : [-1, 1]) { put(g, G.plane(200, 6), toon(0xcfcbd8), { rx: -Math.PI / 2, y: -.45, x: s * 7, noInk: true, shadow: false });
      const row = cityRow(g, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2, s > 0 ? 3 : 7, s > 0 ? ['COFFEE', 'NOODLE BAR'] : ['BAKERY', 'BOOKS']); row.position.set(s * 9.5, -.5, 0);
      for (let z = -20; z < 30; z += 9) { const t = raw('tree', { h: 3.6, seed: z + s * 7 }); t.position.set(s * 4.6, -.45, z); g.add(t); } }
    if (rain) {   // rain on the glass: side window bands, the windshield and the door glass, all scrolling down with time
      const panes = [];
      for (const s of [-1, 1]) { const p = rainGlass(g, len, .99, { x: s * (W / 2 + .02), y: 1.425, z: zc, ry: -s * Math.PI / 2, seed: s > 0 ? 3 : 5 }); panes.push([p.tex, .55]); }
      panes.push([rainGlass(g, 2.3, 1.3, { y: 1.5, z: Z1 + .07, seed: 7 }).tex, .4]);
      panes.push([rainGlass(g, .95, 1.8, { x: W / 2 + .04, y: 1.05, z: 4.6, ry: Math.PI / 2, seed: 11 }).tex, .5]);
      // falling rain outside: long thin streak cards in the street ahead and to the sides
      const fall = ctex(64, 512, (x, w, h) => { x.clearRect(0, 0, w, h); const r = rng(21); for (let i = 0; i < 26; i++) { x.strokeStyle = 'rgba(220,232,250,.38)'; x.lineWidth = 2; const xx = r() * w, yy = r() * h; x.beginPath(); x.moveTo(xx, yy); x.lineTo(xx - 3, yy + 40 + r() * 40); x.stroke(); } }, { key: 'rainfall' });
      const ft = fall.clone(); ft.needsUpdate = true; ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(14, 3);
      const fm = new THREE.MeshBasicMaterial({ map: ft, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
      for (const [x, z, ry] of [[0, 12, 0], [0, 20, 0], [4.5, 4, Math.PI / 2], [-4.5, 4, Math.PI / 2]]) put(g, G.plane(26, 8), fm, { x, y: 3, z, ry, noInk: true, shadow: false });
      timeHook(g, (sec) => { for (const [t, sp] of panes) t.offset.y = sec * sp; ft.offset.y = sec * 2.2; });
    }
    if (skin) {   // v3: the outside skin, so a lens in the street sees a city bus with Ethan in an open window (the window bays stay open)
      const live = ctex(2048, 256, (x, w, h) => { x.fillStyle = '#f2f0ea'; x.fillRect(0, 0, w, h); x.fillStyle = '#1f8f86'; x.fillRect(0, h * .55, w, h * .24); x.fillStyle = '#f0b43a'; x.fillRect(0, h * .82, w, h * .07);
        x.fillStyle = '#ef7d2a'; x.beginPath(); x.roundRect(w * .56, h * .1, w * .22, h * .36, 14); x.fill(); x.strokeStyle = '#241726'; x.lineWidth = 6; x.stroke(); x.fillStyle = '#fff6e8'; x.font = 'bold 62px Helvetica'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('EATS  in 20 min', w * .67, h * .29);
        x.fillStyle = '#1f3c88'; x.font = 'bold 58px Helvetica'; x.fillText('12  DOWNTOWN', w * .2, h * .3); }, { key: 'busskin' });
      const top = ctex(512, 64, (x, w, h) => { x.fillStyle = '#f2f0ea'; x.fillRect(0, 0, w, h); x.fillStyle = '#1f8f86'; x.fillRect(0, h * .78, w, h * .22); }, { key: 'busskintop' });
      const white = toon(0xf2f0ea), tyre = toon(0x1c1820), hub = toon(0xc9ccd6);
      for (const s of skin === 'curb' ? [1] : [-1, 1]) { const X = s * (W / 2 + .07), ry = s > 0 ? Math.PI / 2 : -Math.PI / 2;
        put(g, G.box(.06, 1.53, len + .2), white, { x: X - s * .02, y: .165, z: zc });   // the lower side, sill to road
        put(g, G.plane(len + .2, 1.5), toon(0xffffff, { map: live }), { x: X + s * .012, y: .19, z: zc, ry, noInk: true });
        put(g, G.box(.06, .5, len + .2), white, { x: X - s * .02, y: 2.17, z: zc });       // above the windows to the roof
        put(g, G.plane(len + .2, .48), toon(0xffffff, { map: top }), { x: X + s * .012, y: 2.17, z: zc, ry, noInk: true });
        for (const wz of [-3.6, 3.2]) { put(g, G.cyl(.5, .5, .34, 24), tyre, { x: s * (W / 2 + .1), y: -.1, z: wz, rz: Math.PI / 2 }); put(g, G.cyl(.25, .25, .35, 16), hub, { x: s * (W / 2 + .11), y: -.1, z: wz, rz: Math.PI / 2, noInk: true }); } }
      put(g, G.box(W + .2, .2, len + .2), white, { y: HH + .18, z: zc });   // the roof
    }
    if (mirror) {   // a wide interior rear-view mirror above the windshield on the driver's side, angled down at the driver's seat. It really reflects:
      // a camera at the mirror looks back at the driver's head and its picture (flipped like a mirror) is drawn on the glass every frame.
      const mg = group(g, { x: -.42, y: 1.8, z: Z1 - .22, rx: -.12 }); put(mg, G.rbox(.62, .19, .05, .03), toon(0x2a2c38), { z: .03 }); put(mg, G.cyl(.012, .012, .36, 8), toon(0x3a3e4e), { y: .26, z: .05 });
      const rt = new THREE.WebGLRenderTarget(620, 190, { stencilBuffer: true }); rt.texture.colorSpace = THREE.SRGBColorSpace;
      const glass = put(mg, G.plane(.56, .15), new THREE.MeshBasicMaterial({ map: rt.texture, toneMapped: false }), { z: -.002, ry: Math.PI, noInk: true, shadow: false });
      glass.scale.x = -1;   // mirror image
      const mcam = new THREE.PerspectiveCamera(16, .56 / .15, .05, 60); mcam.position.set(-.42, 1.78, Z1 - .3); mcam.lookAt(-.72, 1.4, 4.45); mg.updateMatrixWorld();
      let busy = false; glass.onBeforeRender = (r, scene) => { if (busy || scene.overrideMaterial) return; busy = true; const prev = r.getRenderTarget(), vis = glass.visible; glass.visible = false;
        const sa = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; r.setRenderTarget(rt); r.clear(); r.render(scene, mcam); r.setRenderTarget(prev); r.shadowMap.autoUpdate = sa; glass.visible = vis; busy = false; };
      put(mg, G.box(.66, .02, .03), toon(0xd9dce6), { y: .105, z: .01, noInk: true });
    }
    const RAINL = { base: 'day', hemi: [0xc8d2ee, 0x4a5276, 1.45], sun: [0xd4dcf2, 1.5, [4, 9, 5]], fill: [0xa8b8e8, .7], sky: [[0, '#5a6c94'], [.6, '#8496bc'], [1, '#b4c0da']] };
    return { root: g, light: rain ? RAINL : 'day', shadowSize: 9, fog: rain ? [0x9eabc8, 10, 55] : [0xdcecff, 25, 80],
      cameras: { main: { pos: [.2, 1.6, .5], look: [-.3, 1.3, 5.6], fov: 50 }, door: { pos: [.9, 1.7, 5.2], look: [-.1, 1.2, 1.5], fov: 55 }, aisle: { pos: [0, 1.65, 4.2], look: [0, 1.25, -3], fov: 55 }, front: { pos: [.2, 1.6, .5], look: [-.3, 1.3, 5.6], fov: 50 },
        driverFwd: { pos: [-.15, 1.72, 3.55], look: [.1, .7, 10], fov: 50 },        // behind and right of the driver, out through the windshield: the red car parked ahead
        seatFwd: { pos: [.72, 1.42, 1.15], look: [.25, .85, 10], fov: 46 },          // over Ethan's seat (ethanSeat) looking up the aisle and out the windshield
        mirror: { pos: [-.56, 1.66, 4.05], look: [-.42, 1.79, Z1 - .22], fov: 24 },   // over Big Mike's head at the rear-view mirror: his eyes in it
        window: { pos: [2.05, 1.36, 2.25], look: [1.0, 1.3, 1.84], fov: 38 } },       // OUTSIDE the bus looking in through the rainy window glass at the window seat (windowSeat): his face behind the streaks
      spots: { door: [.95, 0, 4.6], farebox: [-.2, 0, 3.75], driver: [-.72, 0, 4.4], ethanSeat: [.52, 0, 1.74], aisle: [0, 0, 2.8], windowSeat: [.98, 0, 1.74] } };
  },
});

// ---------- Madison's door (Ep 1 v2, 2026-11-12) ----------
// An apartment hallway, warm and a little shabby, and her open front door with the living room behind it.
// Layout: the hallway runs along x. Her wall is at z 0 (hallway side +z), the door opening is x -.55..+.55, 2.15 m high.
// The living room is behind it (z < 0): a coral couch facing the door at z -3.3, a floor lamp, the TV on the left wall throwing cool light.
function wallpaper(base, stripe, motif, key) {
  return ctex(256, 256, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); x.fillStyle = stripe; for (let i = 0; i < 4; i++) x.fillRect(i * 64 + 26, 0, 12, h);
    x.fillStyle = motif; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const cx = i * 64 + 0, cy = j * 64 + (i % 2) * 32 + 16; x.beginPath(); x.moveTo(cx, cy - 9); x.lineTo(cx + 7, cy); x.lineTo(cx, cy + 9); x.lineTo(cx - 7, cy); x.closePath(); x.fill(); } }, { key, repeat: [1, 1] });
}
function runnerTex() {
  return ctex(256, 1024, (x, w, h) => { x.fillStyle = '#9a2a3a'; x.fillRect(0, 0, w, h); x.fillStyle = '#e6b45a'; x.fillRect(14, 0, 14, h); x.fillRect(w - 28, 0, 14, h);
    for (let j = 0; j < 8; j++) { const cy = j * 128 + 64; x.fillStyle = '#e6b45a'; x.beginPath(); x.moveTo(w / 2, cy - 50); x.lineTo(w / 2 + 70, cy); x.lineTo(w / 2, cy + 50); x.lineTo(w / 2 - 70, cy); x.closePath(); x.fill();
      x.fillStyle = '#2a4a8a'; x.beginPath(); x.moveTo(w / 2, cy - 28); x.lineTo(w / 2 + 38, cy); x.lineTo(w / 2, cy + 28); x.lineTo(w / 2 - 38, cy); x.closePath(); x.fill();
      x.fillStyle = 'rgba(40,10,20,.25)'; x.fillRect(40 + (j * 37) % 120, cy + 40, 30, 14); } }, { key: 'runner', repeat: [1, 4] });
}
function flyerTex(lines, bg, key) {
  return ctex(300, 400, (x, w, h) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = '#241726'; x.textAlign = 'center'; x.textBaseline = 'middle';
    lines.forEach(([t, px], i) => { x.font = `900 ${px}px Helvetica`; x.fillText(t, w / 2, 70 + i * (h - 110) / Math.max(1, lines.length - 1), w - 30); });
    x.fillStyle = 'rgba(240,240,220,.8)'; x.save(); x.translate(30, 18); x.rotate(-.5); x.fillRect(-30, -10, 60, 22); x.restore(); x.save(); x.translate(w - 30, 18); x.rotate(.5); x.fillRect(-30, -10, 60, 22); x.restore();
    for (let i = 0; i < 8; i++) { x.fillStyle = '#241726'; x.fillRect(16 + i * 35, h - 50, 3, 40); } }, { key });
}
register('madison-door', {
  kind: 'set', tags: ['hallway', 'apartment', 'door', 'interior', 'evening', 'rich-system', 'madison'], aliases: ['her-door', 'apartment-hallway'],
  desc: 'Apartment hallway at night (warm sconces, patterned red runner, mustard wallpaper, door plate 4B, a WELCOME mat, flyers) and Madison\'s open front door with her living room behind: a coral couch facing the door, a floor lamp, the TV glow from the left wall, clutter. Her wall is z 0, the hallway is +z, the room is -z.',
  opts: { mat: "doormat text ('WELCOME')", number: "door number ('4B')", tv: 'false = TV off (no cool glow)', shut: '[t0, t1] (v3): her door swings shut in his face over this span (it closes into the room, so anyone in the doorway ends up behind it)' },
  build: ({ mat = 'WELCOME', number = '4B', tv = true, shut = null } = {}) => {
    const g = new THREE.Group(), HW = 6, HZ = 2.3, CH = 2.7, RZ = -4.8, RX = 3.0;
    const paper = toon(0xffffff, { map: wallpaper('#e8b85a', '#d9a446', '#c0603a', 'wp-hall') }), dado = toon(0x7a2f4a), rail = toon(0xf4e6cc), trim = toon(0xf4e6cc);
    paper.map.repeat.set(6, 1.4);
    // hallway floor (wood) and the runner
    put(g, G.box(HW * 2, .1, HZ), toon(0x8a5a3a, { map: tileTex('#8a5a3a', '#6e4630', 1, 12) }), { y: -.05, z: HZ / 2, noInk: true }).receiveShadow = true;
    const run = runnerTex(); run.repeat.set(1, 6); put(g, G.plane(1.4, HW * 2 - .4), toon(0xffffff, { map: run }), { y: .005, z: 1.1, rx: -Math.PI / 2, rz: Math.PI / 2, noInk: true, shadow: false }).receiveShadow = true;
    // her wall, with the door opening cut out of it (three boxes around the hole), on both faces
    const wallAt = (x0, x1, y0, y1) => { const w = x1 - x0, h = y1 - y0; put(g, G.box(w, h, .14), paper, { x: (x0 + x1) / 2, y: (y0 + y1) / 2, z: -.07, noInk: true }); };
    wallAt(-HW, -.6, 0, CH); wallAt(.6, HW, 0, CH); wallAt(-.6, .6, 2.2, CH);
    for (const [x0, x1] of [[-HW, -.6], [.6, HW]]) { put(g, G.box(x1 - x0, .95, .03), dado, { x: (x0 + x1) / 2, y: .475, z: .015, noInk: true }); put(g, G.box(x1 - x0, .06, .05), rail, { x: (x0 + x1) / 2, y: .97, z: .02 }); put(g, G.box(x1 - x0, .12, .04), toon(0x4a1f30), { x: (x0 + x1) / 2, y: .06, z: .03, noInk: true }); }
    // the door frame (casing), and the open door leaf swung into the room against the left
    for (const s of [-1, 1]) put(g, G.box(.12, 2.26, .08), trim, { x: s * .62, y: 1.13, z: .03 }); put(g, G.box(1.36, .12, .08), trim, { y: 2.24, z: .03 });
    put(g, G.box(1.1, .03, .16), toon(0x6e4630), { y: .015, z: -.07 });   // threshold
    const leaf = group(g, { x: -.55, z: -.1, ry: -1.75 }); put(leaf, G.box(1.08, 2.12, .05), toon(0x2f5fa8), { x: .54, y: 1.06 });
    if (shut) timeHook(g, (sec) => { const k = Math.max(0, Math.min(1, (sec - shut[0]) / Math.max(.01, shut[1] - shut[0]))); leaf.rotation.y = -1.75 * (1 - k * k * (3 - 2 * k)) + .04 * Math.sin(Math.max(0, sec - shut[1]) * 30) * Math.exp(-Math.max(0, sec - shut[1]) * 8) * (sec > shut[1] ? 1 : 0); });
    for (const [y, h] of [[1.55, .8], [.55, .8]]) put(leaf, G.box(.8, h, .02), toon(0x3a72c4), { x: .54, y, z: .03 }); put(leaf, G.sph(.04, 12, 8), toon(0xe6c25a), { x: .98, y: 1.02, z: .05 });
    put(leaf, G.box(.22, .12, .03), toon(0xe6c25a), { x: .54, y: 1.62, z: -.04 });   // the 4B plate on the outside face (seen when the door swings)
    // number plate on the wall beside the door, peephole, doorbell
    const plate = ctex(256, 160, (x, w, h) => { x.fillStyle = '#e6c25a'; x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, 26); x.fill(); x.lineWidth = 8; x.strokeStyle = '#7a5a1a'; x.stroke(); x.fillStyle = '#2a1a10'; x.font = '900 110px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(number, w / 2, h / 2 + 6); }, { key: 'plate' + number });
    put(g, G.box(.3, .19, .03), toon(0xffffff, { map: plate }), { x: .95, y: 1.6, z: .02 });
    put(g, G.cyl(.035, .035, .03, 14), toon(0xf4e6cc), { x: .9, y: 1.22, z: .02, rx: Math.PI / 2 }); put(g, G.cyl(.016, .016, .035, 10), toon(0xd5322c), { x: .9, y: 1.22, z: .03, rx: Math.PI / 2, noInk: true });
    // doormat
    const mt = ctex(512, 300, (x, w, h) => { x.fillStyle = '#b9824a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#7a4a2a'; x.lineWidth = 14; x.strokeRect(14, 14, w - 28, h - 28); x.fillStyle = '#4a2a1a'; x.font = '900 92px Helvetica'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(mat, w / 2, h / 2 + 4, w - 60);
      x.fillStyle = 'rgba(60,30,10,.2)'; for (let i = 0; i < 300; i++) x.fillRect((i * 53) % w, (i * 31) % h, 3, 3); }, { key: 'mat' + mat });
    put(g, G.box(1.0, .025, .6), toon(0xffffff, { map: mt }), { y: .0125, z: .42, ry: .04 });
    // flyer taped beside the door, and a notice board across the hall
    put(g, G.plane(.36, .48), toon(0xffffff, { map: flyerTex([['PACKAGES', 46], ['KEEP', 40], ['GETTING', 40], ['STOLEN', 50], ['- mgmt', 34]], '#fff4a8', 'fly1') }), { x: -1.25, y: 1.45, z: .02, rz: .05, noInk: true });
    // the sconce on her wall (warm), with a real light
    const sconce = (x, z, ry) => { const s = group(g, { x, y: 1.95, z, ry }); put(s, G.box(.14, .2, .05), toon(0xc9a24a), {}); put(s, G.cyl(.12, .07, .2, 16, 1, true), glow(0xffe0a0), { y: .08, z: .12, noInk: true }); put(s, G.sph(.05, 10, 8), glow(0xfff4d0), { y: .06, z: .12, noInk: true }); };
    sconce(1.75, .03, 0); sconce(-2.6, .03, 0);
    // the wall across the hall (faces -z): wallpaper, door 4C, a sconce, a notice board, a fire extinguisher box, a radiator
    put(g, G.box(HW * 2, CH, .1), paper, { y: CH / 2, z: HZ + .05, noInk: true }); put(g, G.box(HW * 2, .95, .03), dado, { y: .475, z: HZ - .015, noInk: true }); put(g, G.box(HW * 2, .06, .05), rail, { y: .97, z: HZ - .02 });
    const across = group(g, { z: HZ, ry: Math.PI });
    const d2 = group(across, { x: 1.6 }); put(d2, G.box(1.2, 2.3, .06), trim, { y: 1.15 }); put(d2, G.box(1.0, 2.14, .06), toon(0x8a2a3a), { y: 1.07, z: .03 }); put(d2, G.sph(.04, 10, 8), toon(0xe6c25a), { x: .38, y: 1.02, z: .07 });
    const p2 = ctex(256, 160, (x, w, h) => { x.fillStyle = '#e6c25a'; x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, 26); x.fill(); x.fillStyle = '#2a1a10'; x.font = '900 110px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('4C', w / 2, h / 2 + 6); }, { key: 'plate4C' });
    put(d2, G.box(.26, .16, .02), toon(0xffffff, { map: p2 }), { y: 1.75, z: .07 });
    const nb = group(across, { x: -.4, y: 1.5, z: .02 }); put(nb, G.box(1.1, .8, .04), toon(0xb98552)); put(nb, G.box(1.0, .7, .02), toon(0xc8a070), { z: .02, noInk: true });
    const fl = [[['LOST', 50], ['CAT', 64], ['"BISCUIT"', 36], ['555-0142', 34]], [['YOGA', 54], ['ON THE', 34], ['ROOF', 54], ['SAT 9AM', 34]], [['QUIET', 46], ['HOURS', 46], ['10PM', 56], ['PLEASE', 34]]];
    fl.forEach((f, i) => put(nb, G.plane(.28, .36), toon(0xffffff, { map: flyerTex(f, ['#ffffff', '#bfe8ff', '#ffd0dc'][i], 'nb' + i) }), { x: -.33 + i * .33, y: (i % 2) * .05 - .02, z: .035, rz: (i - 1) * .06, noInk: true }));
    const ex = group(across, { x: -1.9, y: 1.3, z: .02 }); put(ex, G.box(.36, .6, .14), toon(0xd5322c)); put(ex, G.plane(.26, .4), glow(0xffffff, { map: ctex(128, 200, (x, w, h) => { x.fillStyle = '#ffeee8'; x.fillRect(0, 0, w, h); x.fillStyle = '#d5322c'; x.beginPath(); x.roundRect(w / 2 - 22, 40, 44, 130, 18); x.fill(); x.fillStyle = '#241726'; x.font = 'bold 20px Helvetica'; x.textAlign = 'center'; x.fillText('FIRE', w / 2, 24); }, { key: 'fireex' }) }), { z: .075, noInk: true });
    const rad = group(across, { x: -3.2, y: .35, z: .08 }); for (let i = 0; i < 9; i++) put(rad, G.box(.06, .55, .1), toon(0xe8e0d0), { x: (i - 4) * .09 });
    sconce(-.4, HZ - .03, Math.PI); sconce(3.4, HZ - .03, Math.PI);
    put(g, G.box(HW * 2, .05, HZ + .2), toon(0xf4ecde), { y: CH, z: HZ / 2, noInk: true, shadow: false });   // hallway ceiling
    for (const s of [-1, 1]) put(g, G.box(.1, CH, HZ + .2), paper, { x: s * HW, y: CH / 2, z: HZ / 2, noInk: true });
    // ---------- the living room ----------
    const wall2 = toon(0xffffff, { map: wallpaper('#b8a0e0', '#c8b4ec', '#f0a0c0', 'wp-room') }); wall2.map.repeat.set(4, 1.4);
    put(g, G.box(RX * 2, .1, -RZ), toon(0xc8946a, { map: tileTex('#c8946a', '#a87650', 1, 10) }), { y: -.05, z: RZ / 2, noInk: true }).receiveShadow = true;
    put(g, G.box(RX * 2, CH, .1), wall2, { y: CH / 2, z: RZ - .05, noInk: true });
    for (const s of [-1, 1]) put(g, G.box(.1, CH, -RZ), wall2, { x: s * RX, y: CH / 2, z: RZ / 2, noInk: true });
    put(g, G.box(RX * 2, .05, -RZ), toon(0xf4ecf4), { y: CH, z: RZ / 2, noInk: true, shadow: false });
    // rug
    const rug = ctex(512, 340, (x, w, h) => { x.fillStyle = '#f08aa0'; x.fillRect(0, 0, w, h); x.strokeStyle = '#ffffff'; x.lineWidth = 14; x.strokeRect(20, 20, w - 40, h - 40); x.fillStyle = '#ffd36a'; for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { x.beginPath(); x.arc(70 + i * 75, 70 + j * 68, 14, 0, 7); x.fill(); } }, { key: 'rug-m' });
    put(g, G.box(2.6, .02, 1.7), toon(0xffffff, { map: rug }), { x: .6, y: .01, z: -2.55, noInk: true });
    // the couch: coral, facing the door, two throw pillows and a throw blanket
    const cc = group(g, { x: .6, z: -3.45 }), cm = toon(0xf06a6a), cm2 = toon(0xff8a7a);
    put(cc, G.rbox(2.1, .42, .9, .1), cm, { y: .26 }); put(cc, G.rbox(2.1, .62, .25, .1), cm, { y: .7, z: -.35 });
    for (const s of [-1, 1]) put(cc, G.rbox(.26, .62, .9, .1), cm, { x: s * 1.05, y: .38 });
    put(cc, G.rbox(.92, .14, .66, .06), cm2, { x: -.47, y: .52, z: .06 }); put(cc, G.rbox(.92, .14, .66, .06), cm2, { x: .47, y: .52, z: .06 });
    put(cc, G.rbox(.36, .34, .14, .06), toon(0xffd36a), { x: -.75, y: .78, z: -.18, rz: .25 }); put(cc, G.rbox(.34, .32, .14, .06), toon(0x5ab0d8), { x: .78, y: .76, z: -.18, rz: -.2 });
    put(cc, G.box(.6, .03, .7), toon(0xb48ad8), { x: .55, y: .6, z: .05, ry: .2 });
    // coffee table with takeout clutter, a candle, a magazine
    const ct = group(g, { x: 1.15, z: -2.2 }); put(ct, G.rbox(1.1, .06, .55, .02), toon(0xf4f0e8), { y: .42 }); for (const [a, b] of [[-.48, -.22], [.48, -.22], [-.48, .22], [.48, .22]]) put(ct, G.cyl(.025, .025, .4, 8), toon(0xc9a24a), { x: a, y: .2, z: b });
    put(ct, G.box(.16, .12, .14), toon(0xffffff), { x: -.3, y: .51, z: .05, ry: .3 }); put(ct, G.box(.16, .02, .14), toon(0xd5322c), { x: -.3, y: .58, z: .05, ry: .3 });   // takeout box
    put(ct, G.cyl(.04, .04, .1, 12), toon(0xf0a0c0), { x: .1, y: .5, z: -.1 }); put(ct, G.sph(.018, 8, 6), glow(0xffd36a), { x: .1, y: .57, z: -.1, noInk: true });
    put(ct, G.box(.26, .012, .2), toon(0x3c7be0), { x: .32, y: .456, z: .08, ry: -.4 });
    // floor lamp (warm) beside the couch
    const fl2 = group(g, { x: 2.45, z: -3.9 }); put(fl2, G.cyl(.18, .2, .04, 16), toon(0x2a2c38), { y: .02 }); put(fl2, G.cyl(.018, .018, 1.55, 8), toon(0xc9a24a), { y: .8 });
    put(fl2, G.cyl(.18, .3, .36, 20, 1, true), toon(0xfff0d0, { side: THREE.DoubleSide, emissive: 0xffc070, emissiveIntensity: .6 }), { y: 1.62 }); put(fl2, G.sph(.08, 10, 8), glow(0xfff4d0), { y: 1.58, noInk: true });
    // the TV on the left wall, facing the couch: screen glow
    const tvg = group(g, { x: -RX + .08, y: 1.25, z: -2.9, ry: Math.PI / 2 + .25 }); put(tvg, G.box(1.3, .76, .06), toon(0x23202c));
    put(tvg, G.plane(1.22, .68), glow(0xffffff, { map: ctex(320, 180, (x, w, h) => { const gr = x.createLinearGradient(0, 0, w, h); gr.addColorStop(0, tv ? '#7fd8ff' : '#2a3050'); gr.addColorStop(1, tv ? '#4a6af0' : '#1c2038'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
      if (tv) { x.fillStyle = '#ffffff'; x.beginPath(); x.arc(w * .35, h * .55, 30, 0, 7); x.fill(); x.fillStyle = '#ff7aa0'; x.fillRect(w * .55, h * .3, 70, 80); x.fillStyle = 'rgba(255,255,255,.6)'; x.fillRect(16, h - 26, w * .6, 8); } }, { key: 'tv' + tv }) }), { z: .035, noInk: true });
    put(g, G.box(1.5, .45, .45), toon(0x6a4a8a), { x: -RX + .3, y: .225, z: -2.9 });   // TV stand
    // back wall: a window with the night city, curtains, framed pictures, a plant, shopping bags, a shoe pile by the door
    put(g, G.plane(1.5, 1.2), glow(0xffffff, { map: ctex(300, 240, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1e2a6a'); gr.addColorStop(1, '#5a4a9a'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
      const r = rng(4); for (let i = 0; i < 7; i++) { const bw = 30 + r() * 40, bh = 60 + r() * 120, bx = i * 44; x.fillStyle = '#2a2f5a'; x.fillRect(bx, h - bh, bw, bh); x.fillStyle = '#ffd36a'; for (let k = 0; k < 6; k++) if (r() > .5) x.fillRect(bx + 6 + (k % 2) * 14, h - bh + 10 + Math.floor(k / 2) * 22, 8, 10); } }, { key: 'nightwin' }) }), { x: -1.0, y: 1.55, z: RZ + .02, noInk: true });
    put(g, G.box(1.6, .08, .1), trim, { x: -1.0, y: .93, z: RZ + .05 });
    for (const s of [-1, 1]) put(g, G.box(.35, 1.7, .06), toon(0xff9ab0), { x: -1.0 + s * .92, y: 1.5, z: RZ + .1 });
    [[1.0, 1.75, '#ffd36a'], [1.55, 1.6, '#7fd0ff'], [.55, 1.55, '#f08aa0']].forEach(([x0, y0, c], i) => { put(g, G.box(.38, .46, .03), toon(0xf4ecde), { x: x0, y: y0, z: RZ + .02 });
      put(g, G.plane(.3, .38), glow(0xffffff, { map: ctex(120, 150, (x, w, h) => { x.fillStyle = c; x.fillRect(0, 0, w, h); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(w / 2, h * .45, 26, 0, 7); x.fill(); }, { key: 'pic' + i }) }), { x: x0, y: y0, z: RZ + .04, noInk: true }); });
    const pl = raw('plant', { size: 1.1, pot: 0x3f8f8a, seed: 6 }); pl.position.set(-2.55, 0, -4.35); g.add(pl);
    for (const [x0, c, ry] of [[2.3, 0xf08aa0, .3], [2.6, 0xffd36a, -.2]]) { const b = group(g, { x: x0, z: -2.6, ry }); put(b, G.box(.32, .36, .14), toon(c), { y: .18 }); put(b, G.torus(.08, .01, 10, Math.PI), toon(0x241726), { y: .36 }); }
    [[-1.0, -.6, 0xffffff], [-.75, -.75, 0xd5322c], [-1.15, -.9, 0x2a2c38]].forEach(([x0, z0, c], i) => put(g, G.rbox(.12, .08, .27, .03), toon(c), { x: x0, y: .04, z: z0, ry: i * .7 }));
    const rack = group(g, { x: -1.4, z: -.4 }); put(rack, G.cyl(.02, .02, 1.7, 8), toon(0xc9a24a), { y: .85 }); put(rack, G.sph(.2, 12, 8), toon(0xd8794a), { y: 1.45, z: .1, s: [1, 1.4, .6] });
    // lights: two warm sconces in the hall, the floor lamp warm, the TV cool on the couch
    const lights = [(sc) => pointLight(sc, 1.75, 1.9, .5, 0xffb060, 4.5, 4.5), (sc) => pointLight(sc, -2.6, 1.9, .5, 0xffb060, 3.5, 4.5), (sc) => pointLight(sc, -.4, 1.9, 1.9, 0xffc070, 2.5, 3.5),
      (sc) => pointLight(sc, 2.3, 1.5, -3.6, 0xffb070, 3.5, 3.5), (sc) => tv && pointLight(sc, -2.2, 1.2, -2.8, 0x6fb4ff, 6, 4.8), (sc) => pointLight(sc, .8, 2.3, -2.2, 0xb8a0ff, 1.6, 4)];
    const LIGHT = { base: 'restaurant', hemi: [0xffe0c0, 0x5a3a6a, 1.25], sun: [0xffd8b0, .9, [2, 8, 6]], fill: [0xc8b0ff, .45], sky: [[0, '#3a2a5a'], [1, '#7a4a6a']] };
    return { root: g, light: LIGHT, shadowSize: 7, lights,
      cameras: {
        main: { pos: [1.8, 1.6, 2.05], look: [-.2, 1.3, -.6], fov: 50 },
        hook: { pos: [.12, 1.42, -.75], look: [.12, 1.38, .9], fov: 42 },              // from just inside her door: Ethan waist-up facing the lens, the hall behind him, the door frame edging the shot
        door: { pos: [.5, 1.68, 2.15], look: [-.02, 1.25, -1.8], fov: 46 },             // over Ethan's right shoulder (spot ethanDoor) into the room: Tyler in the doorway on the left, Madison on the couch clear to his right
        wide: { pos: [3.6, 1.75, 1.85], look: [-.2, 1.1, .1], fov: 52 },                // down the hallway: her door, the mat, both of them
        couch: { pos: [.25, 1.3, -1.2], look: [.45, .95, -3.4], fov: 42 },             // Madison on the couch, from the door
      },
      spots: { ethan: [.12, 0, .95], ethanDoor: [-.12, 0, .85], tyler: [-.28, 0, -.28], couch: [.42, -.1, -3.42], bag: [0, 1.0, .35], hall: [2.2, 0, 1.1] } };
  },
});
