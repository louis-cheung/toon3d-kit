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
