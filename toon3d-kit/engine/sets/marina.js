// Rich System Ep 3 v2 (2026-11-15): marina-yacht, a white superyacht at a marina at dusk with a party on its aft deck.
// No reference from Louis (PLAYBOOK 12.1): designed from the thought-cloud picture (engine/props/dreams.js, 'yacht') so the real one matches it.
// Layout (1 unit = 1 m). The yacht lies along x, bow toward +x, stern at x -12. Its MAIN DECK is the floor, y 0. The water is at y -2.
//   Aft party deck: x -11.6..-3.2, z -2.7..2.7 (teak, glass rail round the stern and sides, a white U sofa at the stern, a bar against the
//   cabin's aft wall, a DJ table on the port side (-z), an overhang with downlights over the bar end, festoon lights from the radar arch to
//   the stern rail). Cabin x -3.2..8 (glass sliding doors aft, a long tinted window band), upper deck on it at y 2.5 with a rail and the arch.
//   The dock runs along x at z -6.6 (the port side), with lamp posts, bollards and two more yachts moored along it; across the water at -z
//   the marina lights and the city. The sky backdrop glows pink and orange on the horizon, strongest astern (-x), deep navy overhead.
// Animated through the same time hook as the dealership (the player's spinner clock): water shimmer, twinkling lights, a slow bob.
import { THREE, toon, glow, G, put, group, ctex, rng, pointLight } from '../core.js';
import { register, raw } from '../registry.js';

const c01 = (t) => Math.max(0, Math.min(1, t));
const WATER = -2, DECK = 0, STERN = -12, BOW = 13;
/** Same clock as engine/sets/dealer.js (not exported there): the player sets rotation.y = sec * .4 on every userData.spin object. */
function timeHook(root, fn) {
  const clock = new THREE.Object3D(); clock.userData.spin = true; root.add(clock); let last = null;
  clock.rotation._onChange(() => { clock.quaternion.setFromEuler(clock.rotation, false); const sec = clock.rotation.y / .4; if (sec !== last) { last = sec; fn(sec); } });
  fn(0);
}

// ---------- textures ----------
const skyWall = (glowDir) => ctex(2048, 512, (x, w, h) => {   // the far backdrop, wrapped round the cylinder: u = azimuth, v = height; the horizon at v .62
  const hz = h * .62; const g = x.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, '#141a52'); g.addColorStop(.22, '#33288a'); g.addColorStop(.46, '#8a3a9e'); g.addColorStop(.7, '#ff5a8a'); g.addColorStop(.88, '#ff9a6a'); g.addColorStop(1, '#ffd08a');
  x.fillStyle = g; x.fillRect(0, 0, w, hz);
  // the afterglow is strongest astern: a warm wash centred on glowDir (u 0..1)
  for (const off of [-1, 0, 1]) { const cx = (glowDir + off) * w, rg = x.createRadialGradient(cx, hz, 10, cx, hz, w * .22); rg.addColorStop(0, 'rgba(255,214,120,.95)'); rg.addColorStop(.35, 'rgba(255,120,110,.55)'); rg.addColorStop(1, 'rgba(255,120,110,0)'); x.fillStyle = rg; x.fillRect(0, 0, w, hz); }
  const r = rng(11); x.fillStyle = '#ffffff'; for (let i = 0; i < 160; i++) { const sy = r() * hz * .35; x.globalAlpha = .3 + r() * .7; x.fillRect(r() * w, sy, 2, 2); } x.globalAlpha = 1;   // first stars
  x.fillStyle = 'rgba(255,170,200,.55)'; for (let i = 0; i < 14; i++) { const cx = r() * w, cy = hz * (.55 + r() * .3), cw = 80 + r() * 160; x.beginPath(); x.ellipse(cx, cy, cw, 6 + r() * 6, 0, 0, 7); x.fill(); }   // thin lit clouds
  // below the horizon: the far shore, a dark band with the tiny lights of houses
  x.fillStyle = '#2a1e5a'; x.fillRect(0, hz, w, h - hz); x.fillStyle = '#ffd98a'; for (let i = 0; i < 400; i++) { x.globalAlpha = .5 + r() * .5; x.fillRect(r() * w, hz + 2 + r() * 8, 3, 2); } x.globalAlpha = 1;
}, { key: 'marina-sky-' + glowDir });
const waterTex = () => ctex(512, 512, (x, w, h) => {
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2c2f8a'); g.addColorStop(1, '#24287a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  const r = rng(5); for (let i = 0; i < 220; i++) { const y = r() * h, len = 20 + r() * 70; x.fillStyle = r() < .55 ? 'rgba(120,140,255,.35)' : 'rgba(255,150,190,.28)'; x.fillRect(r() * w, y, len, 3); }
  x.fillStyle = 'rgba(20,18,70,.45)'; for (let i = 0; i < 90; i++) x.fillRect(r() * w, r() * h, 30 + r() * 50, 4);
}, { key: 'marina-water', repeat: [26, 26] });
const hullTex = (name) => ctex(2048, 256, (x, w, h) => {   // u = x from STERN to BOW (25 m), v = y from -2.6 (bottom) to .6 (top)
  const Y = (y) => h - (y + 2.6) / 3.2 * h, X = (xx) => (xx - STERN) / (BOW - STERN) * w;
  x.fillStyle = '#fbfbff'; x.fillRect(0, 0, w, h);
  x.fillStyle = 'rgba(150,160,210,.35)'; x.fillRect(0, Y(-.6), w, Y(-1.5) - Y(-.6));                                // drawn shade low on the side
  x.fillStyle = '#1c2a6a'; x.fillRect(0, Y(-1.75), w, h - Y(-1.75));                                                 // navy boot stripe to the keel
  x.fillStyle = '#e6c25a'; x.fillRect(0, Y(-1.55), w, 7);                                                             // gold pinstripe
  x.fillStyle = '#26337e'; x.fillRect(0, Y(.05), w, Y(-.12) - Y(.05));                                                // the rub rail
  for (let i = 0; i < 13; i++) { const px = X(-9 + i * 1.6); x.fillStyle = '#26337e'; x.beginPath(); x.ellipse(px, Y(-.75), 12, 10, 0, 0, 7); x.fill(); x.fillStyle = '#ffd98a'; x.beginPath(); x.ellipse(px, Y(-.75), 8, 6.5, 0, 0, 7); x.fill(); }   // lit portholes
  if (name) { x.fillStyle = '#1c2a6a'; x.font = '900 64px Helvetica, Arial'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(name, X(-11.3), Y(-.95)); }
