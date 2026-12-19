// The ring set (Red Flag Tea: "Her Family Laughed At His $40 Engagement Ring", 2026-11-14).
// Built from Louis's references in ../references/from-louis/props/ (tag louis):
//   ring-40-gold-twist-band.png    the $40 ring: a plain thin gold twisted band, no stone        -> ring-cheap
//   ring-box-pink-bow-sticker.webp shape language and shading for the box: thick outline, soft   -> ring-box (color 'pink')
//                                  shading, white highlight streaks, a bow on the lid
//   ring-box-white-pink-velvet.png white box, pink velvet, gold band with a big stone (shape only) -> ring-box (color 'white'), ring-rock
// Everything that moves is a pure function of the shot clock: update(sec). Glints and sparkles are sprites that draw on top.
// Also here: the 2D ring counter (MARRIAGES AT THIS TABLE: 4 with ring icons and DIVORCED states), drawn by the player
// when a shot has `ringCounter` (see drawRingCounter at the bottom).
import { THREE, toon, toonGloss, glow, G, put, group, ctex, rng, hex } from '../core.js';
import { register } from '../registry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const g0 = () => new THREE.Group();
const c01 = (t) => Math.max(0, Math.min(1, t));
const backOut = (t) => { const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const RING_INK = 0x2a1620;                         // dark plum-brown outline (the sticker ref and Rick's Clips, not pure black)
const METAL = { gold: [0xf0bb3c, 0xfff1b0], deepGold: [0xc8860e, 0xffd25a], silver: [0xd9deea, 0xffffff], rose: [0xeaa184, 0xffe2d4] };   // [body, highlight]   // deepGold (forty-dollar-ring v3, opt-in): reads gold under bright beach light
const PLUM = 0x241726;                             // the flat cast's limb colour (fallback when the hand can't be found)

// ---------------------------------------------------------------------------------------------------------------------
// sparkle sprites: the four-point star glint, small twinkles, and the timed flare that uses them
// ---------------------------------------------------------------------------------------------------------------------
let starT = null, twinkT = null;
function starTex() {   // a long thin four-point star with a soft core and two short diagonal rays (the "ting")
  if (starT) return starT;
  starT = ctex(256, 256, (x, W) => {
    const c = W / 2, rg = x.createRadialGradient(c, c, 0, c, c, c * .55); rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(.25, 'rgba(255,250,225,.75)'); rg.addColorStop(1, 'rgba(255,240,200,0)');
    x.fillStyle = rg; x.fillRect(0, 0, W, W);
    const ray = (len, wid, rot, a) => { x.save(); x.translate(c, c); x.rotate(rot); x.globalAlpha = a; const gr = x.createLinearGradient(0, -len, 0, len); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = gr; x.beginPath(); x.moveTo(0, -len); x.quadraticCurveTo(wid * .25, -wid * .25, wid, 0); x.quadraticCurveTo(wid * .25, wid * .25, 0, len); x.quadraticCurveTo(-wid * .25, wid * .25, -wid, 0); x.quadraticCurveTo(-wid * .25, -wid * .25, 0, -len); x.fill(); x.restore(); };
    ray(c * .98, 13, 0, 1); ray(c * .98, 13, Math.PI / 2, 1); ray(c * .5, 8, Math.PI / 4, .8); ray(c * .5, 8, -Math.PI / 4, .8);
    x.fillStyle = '#ffffff'; x.beginPath(); x.arc(c, c, 9, 0, 7); x.fill();
  }, { key: 'ring-star' });
  return starT;
}
function twinkTex() {   // a small fat four-point sparkle (the particles)
  if (twinkT) return twinkT;
  twinkT = ctex(64, 64, (x, W) => { const c = W / 2; x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(c, 2); x.quadraticCurveTo(c + 5, c - 5, W - 2, c); x.quadraticCurveTo(c + 5, c + 5, c, W - 2); x.quadraticCurveTo(c - 5, c + 5, 2, c); x.quadraticCurveTo(c - 5, c - 5, c, 2); x.fill(); }, { key: 'ring-twink' });
  return twinkT;
}
const spriteMat = (map, color = 0xffffff) => new THREE.SpriteMaterial({ map, color, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, toneMapped: false });
/** A timed flare on `parent` at local point `at`. o: { times: [sec, ...], size (star height m), dur (s), particles (n), color, spread (m), spin }.
 *  Returns update(sec). The star swells fast, turns a little and fades; particles burst out radially and fade. */
function flare(parent, at, o) {
  const times = [].concat(o.times ?? []).filter((v) => v != null), dur = o.dur ?? .7, size = o.size ?? .08, n = o.particles ?? 0, r = rng(o.seed ?? 5);
  const star = new THREE.Sprite(spriteMat(starTex(), o.color ?? 0xffffff)); star.position.set(...at); star.renderOrder = 30; star.visible = false; parent.add(star);
  const halo = n ? new THREE.Sprite(spriteMat(haloTex(), o.haloColor ?? 0xfff0c0)) : null; if (halo) { halo.position.set(...at); halo.renderOrder = 29; halo.visible = false; parent.add(halo); }
  const P = []; for (let i = 0; i < n; i++) { const s = new THREE.Sprite(spriteMat(twinkTex(), i % 3 ? 0xffffff : 0xfff1b0)); s.renderOrder = 31; s.visible = false; parent.add(s);
    const a = (i / n) * Math.PI * 2 + r() * .5, el = (r() - .5) * 1.2; P.push({ s, d: [Math.cos(a) * Math.cos(el), Math.sin(a) * Math.cos(el) * .9 + .15, Math.sin(el) * .6], sp: .6 + r() * .6, sz: .25 + r() * .25, del: r() * .12 }); }
  return (sec) => {
    let k = -1; for (const t0 of times) if (sec >= t0 && sec < t0 + dur) k = (sec - t0) / dur;
    star.visible = k >= 0; if (halo) halo.visible = k >= 0;
    if (k >= 0) { const env = k < .16 ? easeOut(k / .16) : 1 - easeOut((k - .16) / .84) * 1; const s = size * (.25 + .95 * env);
      star.scale.set(s, s, 1); star.material.rotation = (o.spin ?? .9) * k; star.material.opacity = Math.min(1, env * 1.3);
      if (halo) { halo.scale.setScalar(size * 1.4 * (.4 + env)); halo.material.opacity = .65 * env; } }
    for (const p of P) { const q = k < 0 ? -1 : (k - p.del) / (1 - p.del); p.s.visible = q >= 0 && q < 1; if (!p.s.visible) continue;
      const d = (o.spread ?? size * 1.4) * easeOut(q) * p.sp; p.s.position.set(at[0] + p.d[0] * d, at[1] + p.d[1] * d, at[2] + p.d[2] * d);
      const ss = size * p.sz * .6 * (q < .2 ? q / .2 : 1 - (q - .2) / .8); p.s.scale.set(ss, ss, 1); p.s.material.rotation = q * 2; }
  };
}
let haloT = null;
function haloTex() { if (haloT) return haloT; haloT = ctex(128, 128, (x, W) => { const c = W / 2, r = x.createRadialGradient(c, c, 0, c, c, c); r.addColorStop(0, 'rgba(255,248,220,.9)'); r.addColorStop(.4, 'rgba(255,230,170,.3)'); r.addColorStop(1, 'rgba(255,220,150,0)'); x.fillStyle = r; x.fillRect(0, 0, W, W); }, { key: 'ring-halo' }); return haloT; }
/** Idle twinkle: a small star that blinks on now and then (never frozen). Returns update(sec). */
function twinkle(parent, at, size, seed = 1) {
  const s = new THREE.Sprite(spriteMat(starTex())); s.position.set(...at); s.renderOrder = 28; parent.add(s); const ph = seed * 1.7;
  return (sec) => { const w = Math.pow(Math.max(0, Math.sin(sec * 2.3 + ph)), 14) + .5 * Math.pow(Math.max(0, Math.sin(sec * 3.7 + ph * 2)), 22); s.visible = w > .02; const z = size * (.3 + .7 * w); s.scale.set(z, z, 1); s.material.opacity = Math.min(1, w * 1.4); s.material.rotation = sec * .4; };
}

