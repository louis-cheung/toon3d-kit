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
