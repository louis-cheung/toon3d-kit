// Rich System Ep 4 "Spend It All" (2026-11-15). New file: nothing else in the engine changes.
//   gold-watch     a chunky gold watch on a little velvet display pillow (the store), and the same watch alone (pillow: false)
//   fireworks      animated fireworks: rockets climb from a launch point, burst into coloured stars with trails, crackle and fall
//   shop-shutter   a roll-down metal shop shutter that slams down at a given second (with a bounce and a CLOSED tag)
//   phone-app      a hand-held phone with this episode's screens: story (Tyler's date-night story), bank ($14.20), order (the EATS
//                  app, cup noodles $3.49, ORDER pressed), driver (her last order: tip $0.00), tip (TIP $400,000, CONFIRM pressed),
//                  tipin (TIP: $400,000.00 received). screens: [{at, ...}] switches mid-shot, thumb: {at: [t0, t1], to} presses a button.
//   cup-noodle     an instant noodle cup (lid peeled back, noodles, steam optional); egg (a whole egg, or cracked: two half shells + yolk)
//   serving-tray   a round silver waiter's tray with two covered plates and a glass (rides holdR)
//   lot-line       the painted edge of the dealership lot: a thick yellow line with LOT stencils and a little EXIT sign
//   kitchen-nook   a cramped kitchen run: counter with a sink and a hob, upper cabinets, a fridge with magnets, a kettle, a microwave
//   thought-cloud pictures (addCloudPicture): 'watches' (Ethan dripping in gold watches, sneaker boxes to the ceiling),
//                  'carcash' (a red sports car rolling off a lot, money blowing out of the exhaust), 'skyboom' (the night sky exploding)
import { THREE, toon, toonGloss, glow, G, put, group, ctex, rng, hex } from '../core.js';
import { register } from '../registry.js';
import { addCloudPicture } from './cloud.js';

const INK = '#241726';
const c01 = (t) => Math.max(0, Math.min(1, t));
const out3 = (t) => 1 - Math.pow(1 - c01(t), 3);
const back = (t) => { const c = 1.70158, u = c01(t); return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
const g0 = () => new THREE.Group();

// =====================================================================================================================
// gold-watch
// =====================================================================================================================
register('gold-watch', { inkWidth: .006,
  tags: ['watch', 'gold', 'luxury', 'rich', 'store', 'rich-system'], aliases: ['luxury-watch'],
  desc: 'A chunky gold watch (Rich System Ep 4). pillow: true (default) sits it on a small black velvet display pillow with a gold price card, the face to +z; pillow: false is the watch alone. A slow glint sweeps the bezel. About 9 cm across; size scales it.',
  opts: { pillow: 'true (default)', size: 'scale (1)', price: "the little card ('$180,000'; '' = none)" },
  build: ({ pillow = true, size = 1, price = '$180,000' } = {}) => {
    const g = g0(), w = group(g, { s: size }), gold = toonGloss ? toonGloss(0xf2c230, { cut: .85, gloss: 1.2 }) : toon(0xf2c230), dark = toon(0x1c1a26);
    const W = group(w, { y: pillow ? .1 : 0 });
    // the band: a gold ring standing up
    put(W, G.torus(.045, .012, 28), gold, { s: [1, 1, 2.4] });
    const face = group(W, { y: .0, z: .03 });
    put(face, G.cyl(.042, .042, .014, 32), gold, { rx: Math.PI / 2 });
    put(face, G.plane(.07, .07), new THREE.MeshBasicMaterial({ map: ctex(256, 256, (x, s) => { x.fillStyle = '#123a2c'; x.beginPath(); x.arc(128, 128, 126, 0, 7); x.fill();
      x.strokeStyle = '#f6d36a'; x.lineWidth = 8; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; x.beginPath(); x.moveTo(128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92); x.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112); x.stroke(); }
      x.lineWidth = 10; x.beginPath(); x.moveTo(128, 128); x.lineTo(128, 62); x.stroke(); x.beginPath(); x.moveTo(128, 128); x.lineTo(176, 140); x.stroke(); x.fillStyle = '#f6d36a'; x.beginPath(); x.arc(128, 128, 10, 0, 7); x.fill();
      x.fillStyle = 'rgba(255,255,255,.18)'; x.beginPath(); x.ellipse(96, 84, 60, 26, -.6, 0, 7); x.fill(); }, { key: 'gw-face' }), transparent: true, toneMapped: false }), { z: .0076, noInk: true });
    const glint = put(face, G.plane(.012, .1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .0, toneMapped: false, depthWrite: false }), { z: .009, noInk: true });
    if (pillow) {
      put(w, G.rbox(.16, .07, .12, .03), toon(0x1e1a2e), { y: .035 });
      if (price) put(w, G.plane(.08, .035), new THREE.MeshBasicMaterial({ map: ctex(256, 112, (x, a, b) => { x.fillStyle = '#fbf6ea'; x.fillRect(0, 0, a, b); x.strokeStyle = '#c9a24a'; x.lineWidth = 8; x.strokeRect(4, 4, a - 8, b - 8); x.fillStyle = '#2a2030'; x.font = '900 56px Helvetica, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(price, a / 2, b / 2 + 3, a - 20); }, { key: 'gw-price' + price }), toneMapped: false }), { x: .0, y: .02, z: .063, rx: -.3, noInk: true });
    }
    g.userData.update = (sec) => { const ph = (sec * .6) % 1.6; glint.material.opacity = ph < .5 ? .8 * Math.sin(ph / .5 * Math.PI) : 0; glint.position.x = -.04 + ph / .5 * .08; glint.rotation.z = .5; };
    return g;
