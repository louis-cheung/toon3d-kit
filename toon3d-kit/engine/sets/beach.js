// beach-resort (2026-11-15, "He Spent $40 On Her Engagement Ring" v3, shots 19 to 22): the Bali honeymoon.
// Layout (metres): white sand from the camera back to the shoreline at z -5; turquoise water beyond (gentle animated waves and a foam edge
// that washes in and out), an overwater villa and its pier far back (x 7, z -38) and a second one further off, green islands on the horizon,
// a sailboat. On the sand: two loungers side by side facing +z (heads to the sea) at x -.8 and +.8, a striped umbrella between and behind them,
// a little round side table between them with two coconut drinks, palms either side (leaning out), beach grass, shells, a starfish,
// two pairs of flip-flops, footprints. Bright midday tropical light. Dressed wide (16:9): palms and sand run well past the frame either side.
import { THREE, toon, toonGloss, glow, G, put, group, ctex, rng, hex, pointLight, lightPool, timeHook } from '../core.js';
import { register, raw } from '../registry.js';

const PI = Math.PI;
function sandTex() {
  return ctex(1024, 1024, (x, w, h) => { x.fillStyle = '#f6e4bf'; x.fillRect(0, 0, w, h); const R = rng(14);
    for (let i = 0; i < 5000; i++) { x.fillStyle = R() < .5 ? 'rgba(200,160,100,.28)' : 'rgba(255,255,255,.45)'; x.fillRect(R() * w, R() * h, 2.2, 2.2); }
    x.strokeStyle = 'rgba(205,170,115,.35)'; x.lineWidth = 3; for (let j = 0; j < 22; j++) { x.beginPath(); const y0 = j * 48 + 10; x.moveTo(0, y0); for (let i = 0; i <= 16; i++) x.quadraticCurveTo(i * 64 - 32, y0 + (i % 2 ? 7 : -7), i * 64, y0); x.stroke(); }   // wind ripples
  }, { key: 'sand', repeat: [8, 6] });
}
function seaTex() {
  return ctex(64, 1024, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1d6fb8'); g.addColorStop(.55, '#1aa6c8'); g.addColorStop(.85, '#3fd4cf'); g.addColorStop(1, '#8ef0dc'); x.fillStyle = g; x.fillRect(0, 0, w, h); }, { key: 'seaGrad' });
}
function wavesTex() {   // white wave strokes on transparent, scrolled for motion
  const t = ctex(512, 512, (x, w, h) => { const R = rng(6); x.lineCap = 'round';
    for (let i = 0; i < 70; i++) { const px = R() * w, py = R() * h, l = 30 + R() * 60; x.strokeStyle = `rgba(255,255,255,${.35 + R() * .4})`; x.lineWidth = 3 + R() * 3; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + l / 2, py - 7, px + l, py); x.stroke(); } }, { key: 'waves' });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function foamTex() {
  return ctex(1024, 64, (x, w, h) => { x.fillStyle = 'rgba(255,255,255,.95)'; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= 32; i++) x.quadraticCurveTo(i * 32 - 16, h * .15 + (i % 3) * 6, i * 32, h * .45); x.lineTo(w, h); x.closePath(); x.fill();
    x.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 60; i++) { x.beginPath(); x.arc((i * 71) % w, h * .55 + (i % 4) * 5, 3 + (i % 3), 0, 7); x.fill(); } }, { key: 'foam', repeat: [6, 1] });
}
function wetTex() { return ctex(16, 128, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(190,150,95,0)'); g.addColorStop(1, 'rgba(190,150,95,.45)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }, { key: 'wetsand' }); }
function cloudTex() { return ctex(256, 128, (x, w, h) => { x.fillStyle = '#ffffff'; for (const [cx, cy, r] of [[70, 80, 40], [120, 60, 52], [175, 78, 40], [215, 90, 26], [40, 95, 24]]) { x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); } x.fillRect(40, 85, 190, 30);
  x.fillStyle = 'rgba(170,200,240,.45)'; x.fillRect(30, 100, 210, 16); }, { key: 'cloud' }); }

register('beach-resort', {
  kind: 'set', tags: ['beach', 'bali', 'tropical', 'resort', 'honeymoon', 'sea', 'outdoor', 'day', 'red-flag-tea'], aliases: ['bali-beach', 'beach'],
  desc: 'The Bali honeymoon beach at midday: white sand with wind ripples and footprints, turquoise water with gently scrolling waves and a foam edge washing in and out at z -5, an overwater villa with a thatched roof and a pier far back, islands on the horizon, a sailboat, clouds. Two striped loungers side by side facing +z (spots loungerL / loungerR), a striped umbrella between and behind them, a little side table with two coconut drinks (spot table), leaning palms either side, beach grass, shells, a starfish, flip-flops. Dressed wide for 16:9.',
  opts: { drinks: 'false = no coconut drinks on the table (default on; put your own in hands)', umbrella: 'false = no umbrella', time: "'midday' (default) | 'golden' (late warm sun)", boat: 'false = no sailboat' },
  build: (o = {}) => {
    const g = new THREE.Group(), golden = o.time === 'golden';
    // ---- sand, the wet strip, the sea, foam ----
    const sand = put(g, G.plane(90, 50), toon(0xffffff, { map: sandTex() }), { rx: -PI / 2, z: 15, noInk: true, shadow: false }); sand.receiveShadow = true;
    put(g, G.plane(90, 2.2), new THREE.MeshBasicMaterial({ map: wetTex(), transparent: true, depthWrite: false, toneMapped: false }), { rx: -PI / 2, y: .004, z: -4.1, noInk: true, shadow: false });
    const sea = put(g, G.plane(400, 300), new THREE.MeshBasicMaterial({ map: seaTex(), toneMapped: false }), { rx: -PI / 2, y: -.02, z: -155, noInk: true, shadow: false });
    const wt = wavesTex(); wt.repeat.set(40, 30); const waves = put(g, G.plane(400, 300), new THREE.MeshBasicMaterial({ map: wt, transparent: true, depthWrite: false, toneMapped: false }), { rx: -PI / 2, y: -.01, z: -155, noInk: true, shadow: false });
    const wt2 = wavesTex().clone(); wt2.needsUpdate = true; wt2.repeat.set(70, 60); const waves2 = put(g, G.plane(400, 300), new THREE.MeshBasicMaterial({ map: wt2, transparent: true, opacity: .5, depthWrite: false, toneMapped: false }), { rx: -PI / 2, y: -.008, z: -155, noInk: true, shadow: false });
    const foam = put(g, G.plane(90, 1.2), new THREE.MeshBasicMaterial({ map: foamTex(), transparent: true, depthWrite: false, toneMapped: false }), { rx: -PI / 2, y: .006, z: -5.2, noInk: true, shadow: false });
    const foam2 = put(g, G.plane(90, .9), new THREE.MeshBasicMaterial({ map: foamTex(), transparent: true, opacity: .6, depthWrite: false, toneMapped: false }), { rx: -PI / 2, y: -.004, z: -7.2, noInk: true, shadow: false });
    for (const m of [sea, waves, waves2, foam, foam2]) m.userData.practical = true;   // the sea keeps its colour under mood light
    timeHook(g, (sec) => { wt.offset.set(sec * .012, sec * .05); wt2.offset.set(-sec * .02, sec * .08);
      const k = Math.sin(sec * .9); foam.position.z = -5.2 + k * .45; foam.material.opacity = .85 + .15 * k; foam.material.map.offset.x = sec * .01; foam2.position.z = -7.2 + Math.sin(sec * .9 - 1.4) * .6; });
    // ---- the far back: villas, islands, a boat, clouds ----
    const hut = raw('beach-hut', { pier: 10 }); hut.position.set(7, 0, -38); hut.rotation.y = -.25; g.add(hut);
    const hut2 = raw('beach-hut', { pier: 6 }); hut2.position.set(17, 0, -55); hut2.rotation.y = -.4; hut2.scale.setScalar(.9); g.add(hut2);
    for (const [x, z, r, c] of [[-40, -150, 26, 0x3f8a4a], [-10, -170, 18, 0x4f9a52], [30, -160, 30, 0x3a7f46], [60, -175, 22, 0x4a8f50]]) put(g, G.sph(r, 24, 12), toon(c), { x, y: -r * .72, z, s: [1.8, 1, 1], noInk: true });
    if (o.boat !== false) { const b = group(g, { x: -13, z: -32 }); put(b, G.rbox(3, .5, 1, .2), toon(0xffffff), { y: .2 }); put(b, G.cyl(.05, .05, 4, 8), toon(0xc49a6a), { y: 2.2 });
      const sail = new THREE.Shape(); sail.moveTo(0, 0); sail.lineTo(1.6, 0); sail.lineTo(0, 3.4); sail.closePath(); put(b, new THREE.ShapeGeometry(sail), toon(0xfff6e6, { side: THREE.DoubleSide }), { x: .05, y: .6 });
      timeHook(b, (sec) => { b.rotation.z = Math.sin(sec * 1.1) * .04; b.position.y = Math.sin(sec * 1.3) * .05; }); }
    const cm = new THREE.MeshBasicMaterial({ map: cloudTex(), transparent: true, depthWrite: false, toneMapped: false, fog: false });
    for (const [x, y, z, s] of [[-30, 26, -140, 22], [10, 34, -150, 30], [45, 24, -135, 18], [-60, 30, -150, 26], [70, 38, -160, 28]]) { const c = put(g, G.plane(s, s / 2), cm, { x, y, z, noInk: true, shadow: false }); c.renderOrder = -1; }
    // ---- palms, grass, shells ----
    for (const [x, z, h, lean, ry, sd] of [[-3.6, -2.2, 6.2, 1.6, PI, 1], [3.4, -3.0, 6.8, 1.8, 0, 2], [6.8, 1.2, 5.6, 1.2, -.3, 3], [-7.4, .6, 6.4, 1.5, PI + .2, 4], [-11, -3.5, 7, 1.7, PI - .3, 5], [11.5, -2.5, 6.6, 1.6, .4, 6], [15, 3, 6, 1.2, .1, 7], [-15, 2.5, 6.4, 1.4, PI, 8]]) {
      const p = raw('palm-tree', { h, lean, ry, seed: sd }); p.position.set(x, 0, z); g.add(p); }
    const R = rng(17), grass = toon(0x6fae4a);
    for (let i = 0; i < 18; i++) { const x = (R() < .5 ? -1 : 1) * (4.5 + R() * 9), z = -2 + R() * 9; const c = group(g, { x, z }); for (let k = 0; k < 6; k++) put(c, G.cone(.03, .45 + R() * .3, 4), grass, { x: (R() - .5) * .25, y: .2, z: (R() - .5) * .25, rz: (R() - .5) * .7, rx: (R() - .5) * .5 }); }
    for (let i = 0; i < 14; i++) { const x = (R() - .5) * 14, z = -4 + R() * 9; if (Math.abs(x) < 2.2 && z > -1.5 && z < 2.2) continue; put(g, G.sph(.06, 10, 8), toon(R() < .5 ? 0xffd9c8 : 0xfff2e2), { x, y: .02, z, s: [1, .45, .8], ry: R() * 3 }); }   // shells
    { const s = group(g, { x: 1.9, y: .012, z: 2.6, ry: .4 }); for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; put(s, G.cone(.045, .2, 6), toon(0xff7a4a), { x: Math.cos(a) * .08, z: Math.sin(a) * .08, rx: PI / 2, rz: -a + PI / 2, s: [1, 1, .35] }); } put(s, G.sph(.05, 10, 8), toon(0xff7a4a), { s: [1, .35, 1] }); }   // a starfish
    const fp = new THREE.MeshBasicMaterial({ color: 0xd9b884, transparent: true, opacity: .6, depthWrite: false, toneMapped: false });
    for (let i = 0; i < 16; i++) { const t = i / 15, x = (i % 2 ? .12 : -.12) + 1.2 * Math.sin(t * 2), z = 9 - t * 7.5; put(g, G.plane(.1, .2), fp, { rx: -PI / 2, x: x + 2.8, y: .003, z, noInk: true, shadow: false }); }   // footprints up to the loungers
    // ---- the loungers, umbrella, table, drinks ----
    const LX = .8, LZ = 0;
    for (const [s, col] of [[-1, 0x2fb8c8], [1, 0xff8a5a]]) { const l = raw('beach-lounger', { cushion: col }); l.position.set(s * LX, 0, LZ); g.add(l);
      for (const d of [-1, 1]) put(g, G.rbox(.1, .02, .24, .01), toon(s < 0 ? 0x2f6fe0 : 0xff4f8a), { x: s * LX + d * .07 + s * .45, y: .012, z: LZ + 1.15, ry: d * .2 }); }   // flip-flops at the foot
    if (o.umbrella !== false) { const u = raw('beach-umbrella', { tilt: .1 }); u.position.set(-.1, 0, -1.4); g.add(u); }
    { const t = group(g, { x: 0, z: .1 }); put(t, G.cyl(.24, .24, .04, 20), toon(0xb07a48), { y: .5 }); put(t, G.cyl(.03, .04, .5, 8), toon(0x7a5232), { y: .25 }); put(t, G.cyl(.16, .2, .03, 16), toon(0x7a5232), { y: .015 }); }
    if (o.drinks !== false) for (const [x, z, st] of [[-.08, .05, 0xff5a7a], [.1, .16, 0xffd23f]]) { const d = raw('coconut-drink', { straw: st, umbrella: st === 0xff5a7a ? 0x3fc1ff : 0xff5a7a }); d.position.set(x, .52, z); d.rotation.y = x * 4; g.add(d); }
    put(g, G.plane(2.6, 3.0), new THREE.MeshBasicMaterial({ color: 0x9aa8d8, transparent: true, opacity: .22, depthWrite: false, toneMapped: false }), { rx: -PI / 2, x: .1, y: .006, z: -.9, noInk: true, shadow: false });   // the umbrella's cool shade on the sand
    // ---- light ----
    const SKY = golden ? [[0, '#3f78d0'], [.5, '#8fc0f0'], [.8, '#ffd8a0'], [1, '#ffc08a']] : [[0, '#2f8fe8'], [.5, '#62c0f8'], [.85, '#b8ecff'], [1, '#e8fbff']];
    const light = golden ? { base: 'day', hemi: [0xffe9cc, 0xd8b880, 1.3], sun: [0xffc890, 2.8, [-8, 6, 8]], fill: [0xb8d8ff, .5], sky: SKY }
      : { base: 'day', hemi: [0xffffff, 0xe8d0a0, 1.45], sun: [0xfff6e4, 3.0, [4, 12, 7]], fill: [0xbfe6ff, .55], sky: SKY };
    return { root: g, light, shadowSize: 14, fog: [golden ? 0xffd8b0 : 0xc8f0ff, 40, 220], lights: [],
      cameras: {
        main: { pos: [0, 2.0, 7.0], look: [0, 1.1, -3], fov: 46 },            // the loungers under the umbrella, the water and the villa behind
        wide: { pos: [0, 3.2, 11], look: [0, 1.4, -6], fov: 50 },             // establishing: the loungers, the umbrella, the palms, the water and the villa
        two: { pos: [.0, 1.45, 4.3], look: [0, .85, -.2], fov: 40 },          // the couple on the loungers, the table and drinks between them
        her: { pos: [1.55, 1.25, 2.4], look: [.85, 1.0, -.45], fov: 36 },     // a close single on HER (screen right lounger)
        him: { pos: [-1.55, 1.25, 2.4], look: [-.85, 1.0, -.45], fov: 36 },   // a close single on HIM (screen left lounger)
        sea: { pos: [0, 1.7, 2.5], look: [3, 1.6, -30], fov: 46 } },           // past them to the villa (insert)
      spots: { loungerL: [-LX, .02, -.05], loungerR: [LX, .02, -.05], standL: [-LX - .65, 0, .8], standR: [LX + .65, 0, .8], table: [0, .52, .1], shore: [0, 0, -4.2], umbrella: [-.1, 0, -1.4] },
      keys: { default: { kind: 'spot', at: [3, 10, 8], target: [0, 0, -.5], color: 0xfff2dc, power: 1800, reach: 10, dist: 40, angle: .55, penumbra: .7, shadow: true },
        him: { kind: 'spot', at: [-2, 7, 5], target: [-LX, .6, 0], color: 0xfff0d8, power: 900, reach: 3.5, dist: 20, angle: .4, penumbra: .6, shadow: true },
        her: { kind: 'spot', at: [2, 7, 5], target: [LX, .6, 0], color: 0xfff0d8, power: 900, reach: 3.5, dist: 20, angle: .4, penumbra: .6, shadow: true } },
      mood: { shadow: 'blue' } };
  },
});
