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

// ---------------------------------------------------------------------------------------------------------------------
// ring parts
// ---------------------------------------------------------------------------------------------------------------------
/** One strand of a twisted band: a closed helix wrapped around the band circle (ring in the XY plane, hole facing +z). */
class TwistCurve extends THREE.Curve {
  constructor(R, off, k, ph) { super(); this.R = R; this.off = off; this.k = k; this.ph = ph; }
  getPoint(u, t = new THREE.Vector3()) { const a = u * Math.PI * 2, b = this.k * a + this.ph, rr = this.R + this.off * Math.cos(b); return t.set(rr * Math.cos(a), rr * Math.sin(a), this.off * Math.sin(b)); }
}
/** A short white highlight streak riding the front of a band (the sticker's white shine), from angle a0 over arc. */
function streak(parent, R, tube, a0 = 1.85, arc = .75, z = 0) {
  const geo = new THREE.TorusGeometry(R, tube * .3, 6, 28, arc); const m = put(parent, geo, glow(0xffffff), { rz: a0, z: tube * .78 + z, noInk: true, shadow: false }); m.renderOrder = 3; return m;
}
/** The band of a ring. kind 'twist' (two gold strands, the $40 ring) or 'plain'. Returns the group. */
function band(parent, { R, tube, kind = 'plain', metal = 'gold', twists = 9, gloss = .9 }) {   // gloss (opt-in): lower = less white sheen
  const [body, hi] = METAL[metal] || METAL.gold, mat = toonGloss(body, { cut: .93, gloss }), b = group(parent);
  if (kind === 'twist') {
    const sr = tube * .62, off = tube * .6;
    for (const ph of [0, Math.PI]) put(b, new THREE.TubeGeometry(new TwistCurve(R, off, twists, ph), 420, sr, 8, true), mat);
    streak(b, R + off * .3, tube, 1.9, .55, .002); streak(b, R + off * .3, tube * .8, -.5, .3, .002);
  } else {
    put(b, new THREE.TorusGeometry(R, tube, 14, 72), mat);
    streak(b, R, tube, 1.95, .7); streak(b, R, tube * .8, -.55, .35);
  }
  b.userData.hi = hi; return b;
}
/** A faceted round stone: crown + table + pavilion, every facet its own flat ice colour, so it reads as cut glass under any light.
 *  Table faces +y. r = girdle radius. */
const GEM_SETS = { diamond: ['#ffffff', '#e4f6ff', '#bfe6fb', '#9ad3f2', '#7cbfe8', '#f2fbff'], pink: ['#fff3f8', '#ffd3e4', '#f7a8c6', '#e884aa', '#ffe6f0', '#ffffff'] };
function gemGeo(r, colors) {
  const crown = new THREE.CylinderGeometry(r * .58, r, r * .36, 8, 1).toNonIndexed(); crown.translate(0, r * .18, 0);
  const pav = new THREE.ConeGeometry(r, r * .9, 8, 1, true).toNonIndexed(); pav.rotateX(Math.PI); pav.translate(0, -r * .45, 0);
  const C = colors.map((c) => new THREE.Color(c));
  const paint = (geo, pick) => { const n = geo.attributes.position.count, col = new Float32Array(n * 3); for (let t = 0; t < n / 3; t++) { const c = C[pick(t) % C.length]; for (let v = 0; v < 3; v++) col.set([c.r, c.g, c.b], (t * 3 + v) * 3); } geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); };
  // CylinderGeometry triangle order: 8 side quads (16 tris), then the top cap (8), then the bottom cap (8)
  paint(crown, (t) => (t < 16 ? [1, 0, 2, 5][(t >> 1) % 4] + (t & 1 ? 1 : 0) : t < 24 ? [0, 1][t % 2] : 3));
  paint(pav, (t) => [3, 4, 2, 4][t % 4]);
  for (const g of [crown, pav]) { g.deleteAttribute('uv'); g.deleteAttribute('normal'); g.computeVertexNormals(); }
  const m = mergeGeometries([crown, pav]); m.rotateY(Math.PI / 8); return m;
}
const STONES = { '8k': .5, '12k': .66, '15k': .86, small: .4, big: .86, huge: 1.05 };   // stone girdle radius as a fraction of the band radius
const PRICE = { '8k': '$8,000', '12k': '$12,000', '15k': '$15,000' };
/** The stone, its cup and four prongs, sitting on top of a band of radius R. Returns { g, top: y of the table, r }. */
function setting(parent, { R, tube, stone = '12k', metal = 'gold', gem = 'diamond' }) {
  const r = (typeof stone === 'number' ? stone : (STONES[stone] ?? .66)) * R, [body] = METAL[metal] || METAL.gold, mat = toonGloss(body, { cut: .93 }), s = group(parent);
  const y0 = R + tube * .4 + r * .62;                                          // girdle height above the band centre
  put(s, G.cyl(r * .55, r * .28, r * .7, 16), mat, { y: y0 - r * .62 });        // cup under the stone
  const stoneM = put(s, gemGeo(r, GEM_SETS[gem] || GEM_SETS.diamond), new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), { y: y0 }); stoneM.userData.gem = true;
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2, px = Math.cos(a) * r * .96, pz = Math.sin(a) * r * .96;   // prongs: up from the cup, over the girdle, a ball tip
    const pr = put(s, G.cap(r * .075, r * .55, 6), mat, { x: px * .9, y: y0 - r * .05, z: pz * .9 }); pr.rotation.set(Math.sin(a) * .35, 0, -Math.cos(a) * .35);
    put(s, G.sph(r * .1, 10, 8), toonGloss(0xffffff, { cut: .9 }), { x: px * .98, y: y0 + r * .2, z: pz * .98, noInk: true }); }
  return { g: s, top: y0 + r * .36, y0, r };
}

// ---------------------------------------------------------------------------------------------------------------------
// the swinging price tag
// ---------------------------------------------------------------------------------------------------------------------
const tagTexCache = new Map();
function tagTex(text, color) {
  const k = text + color; if (tagTexCache.has(k)) return tagTexCache.get(k);
  const t = ctex(512, 384, (x, W, H) => {   // a white card tag with a pointed top and a punched hole (the string goes through it)
    const ink = '#2a1620', pts = [[W / 2, 18], [W - 30, 110], [W - 30, H - 30], [30, H - 30], [30, 110]];
    x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.fillStyle = '#fffaf0'; x.fill(); x.lineWidth = 20; x.strokeStyle = ink; x.stroke();
    x.fillStyle = 'rgba(214,198,170,.55)'; x.beginPath(); x.moveTo(38, H - 92); x.lineTo(W - 38, H - 92); x.lineTo(W - 38, H - 38); x.lineTo(38, H - 38); x.fill();   // soft shadow band at the bottom
    x.beginPath(); x.arc(W / 2, 72, 24, 0, 7); x.fillStyle = '#e8d7b8'; x.fill(); x.lineWidth = 9; x.strokeStyle = ink; x.stroke(); x.beginPath(); x.arc(W / 2, 72, 11, 0, 7); x.fillStyle = ink; x.fill();
    x.font = '900 170px Helvetica, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 14; x.strokeStyle = '#ffffff'; x.strokeText(text, W / 2, 238, W - 90); x.fillStyle = color; x.fillText(text, W / 2, 238, W - 90);
  }, { key: 'ring-tag:' + text + color });
  tagTexCache.set(k, t); return t;
}
/** A tag hanging on a string from local point `from` of `parent`. It hangs world-down whatever the parent does and swings.
 *  o: { text ('$40'), color (text red), w (tag width .085), len (string .055), amp (idle swing rad .32), swingAt (sec of a big kick), kick (rad .9), lead: [x, y, z] (a fixed first string segment
 *  from `from` to `lead`, e.g. over the box's front lip; the tag then swings from `lead`) }. Returns update(sec). */
function hangTag(parent, from, o = {}) {
  const w = o.w ?? .085, h = w * .75, len = o.len ?? .055, strM = toon(0xf4ead2), string = (a, b) => {   // a thin cord between two local points
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), m = put(parent, G.cyl(w * .018, w * .018, d.length(), 5), strM, { noInk: true });
    m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return m; };
  let pivotAt = from; if (o.lead) { string(from, o.lead); pivotAt = o.lead; }
  const pivot = group(parent); pivot.position.set(...pivotAt);
  const cord = put(pivot, G.cyl(w * .018, w * .018, len, 5), strM, { y: -len / 2, noInk: true });
  const tex = tagTex(o.text ?? '$40', o.color ?? '#e0302a'), mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: .4, toneMapped: false, side: THREE.FrontSide });
  const card = group(pivot, { y: -len }); const hole = h * 72 / 384;   // the hole sits on the string end
  for (const ry of [0, Math.PI]) { const p = put(card, G.plane(w, h), mat, { y: -h / 2 + hole, ry, z: ry ? -.0006 : .0006, noInk: true, shadow: false }); p.renderOrder = 2; }
  card.userData.tag = true;
  const qW = new THREE.Quaternion(), qS = new THREE.Quaternion(), e = new THREE.Euler(), om = 4.2, amp = o.amp ?? .32, kick = o.kick ?? .9, phase = o.phase ?? 0;
  return (sec) => {
    let th = amp * Math.sin(sec * om + phase) + amp * .25 * Math.sin(sec * om * 1.9 + 1.3), fa = amp * .35 * Math.sin(sec * om * .8 + 2);
    if (o.swingAt != null && sec >= o.swingAt) { const u = sec - o.swingAt; th += kick * Math.exp(-u * 1.1) * Math.sin(u * om * 1.25); fa += kick * .3 * Math.exp(-u * 1.4) * Math.sin(u * om); }
    pivot.parent.updateWorldMatrix(true, false); pivot.parent.getWorldQuaternion(qW);
    qS.setFromEuler(e.set(fa, Math.sin(sec * 1.3 + phase) * .22, th)); pivot.quaternion.copy(qW.invert()).multiply(qS);   // world-down, plus the swing
    cord.visible = true;
  };
}

// ---------------------------------------------------------------------------------------------------------------------
// the price label that pops over a rock (shot 2: $8,000 / $12,000 / $15,000)
// ---------------------------------------------------------------------------------------------------------------------
function priceLabel(parent, at, text, o = {}) {
  const W = 640, H = 300, t = ctex(W, H, (x) => {
    x.fillStyle = '#ffffff'; x.strokeStyle = '#2a1620'; x.lineWidth = 18; x.beginPath(); x.roundRect(16, 16, W - 32, H - 72, 40); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(W / 2 - 40, H - 58); x.lineTo(W / 2, H - 12); x.lineTo(W / 2 + 40, H - 58); x.closePath(); x.fill(); x.stroke(); x.fillRect(W / 2 - 34, H - 70, 68, 20);
    x.font = '900 150px Helvetica, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = o.color || '#1f9a50'; x.fillText(text, W / 2, (H - 56) / 2 + 12, W - 80);
  }, { key: 'ring-price:' + text + (o.color || '') });
  const w = o.w ?? .2, lab = group(parent); lab.position.set(...at); lab.userData.billboard = true;
  const m = put(lab, G.plane(w, w * H / W), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, depthTest: false }), { y: w * H / W / 2, noInk: true, shadow: false }); m.renderOrder = 32;
  return (sec) => { const a = o.at ?? -1; lab.visible = sec >= a; if (!lab.visible) return; const k = c01((sec - a) / .22); lab.scale.setScalar(Math.max(.001, .3 + .7 * backOut(k))); lab.position.y = at[1] + Math.sin(sec * 2.2) * .004; };
}

// ---------------------------------------------------------------------------------------------------------------------
// finger stubs for wearing / pinching (the flat cast has ball hands, so the ring brings its own finger)
// ---------------------------------------------------------------------------------------------------------------------
/** Find the ball-hand material up the parent chain (the hand sphere the ring is attached under), so the finger matches the cast. */
function handMaterial(obj) {
  for (let p = obj.parent, i = 0; p && i < 4; p = p.parent, i++) for (const c of p.children) if (c.isMesh && c.geometry?.type === 'SphereGeometry' && !c.userData.isInk && c.geometry.parameters.radius < .09) return c.material;
  return null;
}
function fingerKit(g, o, R) {
  const mount = group(g); if (o.on === 'hand') mount.rotation.x = Math.PI;   // 'hand': attached to hand R/L, whose -y runs out past the fingers
  const fr = o.fingerR ?? .018, fm = o.finger && o.finger !== 'auto' ? toon(hex(o.finger)) : toon(PLUM), stubs = [];
  return { mount, fr, fm, stubs, stub(a, b, r = fr) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), m = put(mount, G.cap(r, Math.max(.001, d.length()), 10), fm, { noInk: true });
    m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); stubs.push(m); return m; },
    adopt() { if (o.finger && o.finger !== 'auto') return; const hm = handMaterial(g); if (hm) for (const s of stubs) s.material = hm; } };
}

// ---------------------------------------------------------------------------------------------------------------------
// the rings
// ---------------------------------------------------------------------------------------------------------------------
const MODES = 'mode: "solo" (ring alone, hole facing +z, origin at the band centre) | "worn" (on a finger stub that sticks up out of the ball hand, stone toward +z; attach to hand "holdR"/"holdL" at [0, 0, 0]) | "pinch" (held up between two finger nubs above the ball hand, hole facing +z; attach to "holdR"/"holdL")';
/** Shared ring builder. kind 'cheap' | 'rock'. */
function buildRing(kind, o = {}) {
  const mode = o.worn ? 'worn' : o.pinch ? 'pinch' : (o.mode || 'solo'), g = g0();
  const R = o.size != null ? o.size / 2 : (mode === 'worn' ? .029 : mode === 'pinch' ? .03 : .034), tube = R * (kind === 'cheap' ? .1 : .16) * (o.thick ?? 1);
  const kit = mode === 'solo' ? null : fingerKit(g, o, R), holder = group(kit ? kit.mount : g), updates = [];
  // the ring itself, built in its own frame (band in XY, hole +z, stone on +y)
  const ring = group(holder);
  band(ring, { R, tube, kind: kind === 'cheap' ? 'twist' : 'plain', metal: o.metal || 'gold', twists: o.twists ?? 9, gloss: o.gloss ?? .9 });
  let top = R + tube, stoneAt = null;
  if (kind === 'rock') { const st = setting(ring, { R, tube, stone: o.stone ?? '12k', metal: o.metal || 'gold', gem: o.gem }); top = st.top; stoneAt = [0, st.y0 + st.r * .1, st.r * .4];
    if (o.twinkle !== false) updates.push(twinkle(ring, [-st.r * .35, st.y0 + st.r * .25, st.r * .7], st.r * 1.7, o.seed ?? (st.r * 999 | 0))); }
  // where the ring sits for each mode
  if (mode === 'worn') { const hr = .05, fl = o.fingerLen ?? .085; kit.stub([0, hr * .55, 0], [0, hr * .55 + fl, 0]); put(kit.mount, G.sph(kit.fr * 1.02, 12, 10), kit.fm, { y: hr * .55 + fl, noInk: true });
    ring.rotation.x = Math.PI / 2; ring.position.y = hr * .55 + fl * (o.ringAt ?? .45); ring.scale.setScalar(Math.max(1, (kit.fr * 1.05) / (R - tube))); }   // band around the finger, stone facing +z
  if (mode === 'pinch') { const hr = .05, cy = hr + .006 + R + tube; ring.position.y = cy; ring.rotation.y = o.turn ?? .35;
    kit.stub([-.026, hr * .7, .012], [-.007, cy - R - tube * .4, .01], kit.fr * .8); kit.stub([.026, hr * .7, -.006], [.007, cy - R - tube * .4, -.008], kit.fr * .8);   // finger and thumb pinch the bottom of the band
    put(kit.mount, G.sph(kit.fr * .85, 10, 8), kit.fm, { x: -.007, y: cy - R - tube * .4, z: .01, noInk: true }); put(kit.mount, G.sph(kit.fr * .85, 10, 8), kit.fm, { x: .007, y: cy - R - tube * .4, z: -.008, noInk: true }); }
  // timed light: sparkle flare (rocks), glint (the single "ting" of the cheap ring)
  const ft = o.sparkle ?? o.glint; if (ft != null) {
    const big = o.sparkle != null && kind === 'rock', at = stoneAt ? [stoneAt[0] - .004, stoneAt[1] + .006, stoneAt[2] + .01] : [-R * .62, R * .7, tube * 1.5];
    updates.push(flare(ring, at, { times: ft, size: o.flareSize ?? (big ? R * 3.4 : R * 2.2), dur: big ? .8 : .55, particles: big ? (o.particles ?? 6) : 0, spread: R * 2.2, seed: 3 })); }
  // the swinging price tag (from the bottom of the band; in pinch mode from the side, clear of the fingers)
  if (o.tag) { const T = typeof o.tag === 'object' ? o.tag : { text: o.tag }, to = { w: (T.w ?? R * 2.4), len: T.len ?? R * 1.5, swingAt: T.swingAt ?? o.swingAt, amp: T.amp, kick: T.kick, text: T.text ?? '$40', color: T.color, phase: T.phase };
    if (mode === 'pinch') { ring.updateMatrix(); const p = new THREE.Vector3(R * Math.cos(-.75), R * Math.sin(-.75), tube).applyMatrix4(ring.matrix);   // from the band, over the front of the fist, swinging clear of the hand
      updates.push(hangTag(holder, p.toArray(), { ...to, lead: [.062, .07, .058], len: T.len ?? R * 1.2 })); }
    else updates.push(hangTag(ring, mode === 'worn' ? [0, -R - tube * .5, 0] : [R * .35, -R - tube * .4, 0], to)); }
  // a price label popping over it (billboard), e.g. label: '$8,000', labelAt: 5.4
  const lab = o.label === true ? PRICE[o.stone] : o.label; if (lab) updates.push(priceLabel(g, [0, (mode === 'worn' ? .2 : top + R * 2.2), 0], lab, { at: o.labelAt, w: o.labelW ?? .2, color: o.labelColor }));
  // spin: turn slowly on its own axis (a hero shot on a void); rot handled by the player
  let adopted = false;
  g.userData.update = (sec) => { if (kit && !adopted) { kit.adopt(); adopted = true; } if (o.spin) ring.rotation.y = (o.turn ?? 0) + sec * o.spin; for (const u of updates) u(sec); };
  g.userData.ring = ring; g.userData.R = R;
  g.userData.update(0); return g;
}

register('ring-cheap', {
  inkWidth: .0016, inkColor: RING_INK,
  tags: ['ring', 'jewelry', 'proposal', 'engagement', 'cheap', 'gold', 'dating', 'red-flag-tea', 'louis'], aliases: ['forty-dollar-ring', 'twist-band', 'cheap-ring'],
  desc: 'The $40 ring (source: ../references/from-louis/props/ring-40-gold-twist-band.png): a plain thin gold band made of two twisted strands, no stone, glossy with white highlight streaks and a thin dark-brown outline. Optional swinging price tag reading $40 (hangs world-down and swings from the shot clock). glint: sec gives the single tiny "ting" of light. ' + MODES + '.',
  opts: { mode: '"solo" | "worn" | "pinch" (or worn: true / pinch: true)', size: 'band diameter in m (solo .068, pinch .06, worn .048)', tag: "'$40' or {text, w, len, swingAt, amp, kick, color} the hanging price tag (off by default)", swingAt: 'sec the tag gets a big swing (e.g. when the box snaps up)', glint: 'sec (or [sec, ...]) of a single small star glint', twists: 'twist count (9)', metal: "'gold' | 'silver' | 'rose' | 'deepGold'", gloss: 'band sheen (.9; lower = less white)', on: "'hold' (default: attach to holdR/holdL) | 'hand' (attach to R/L)", finger: "'auto' (copies the hand colour) or a colour", spin: 'rad/s slow turn (0)', turn: 'pinch: yaw (.35)' },
  build: (o = {}) => buildRing('cheap', o),
});

register('ring-rock', {
  inkWidth: .0016, inkColor: RING_INK,
  tags: ['ring', 'jewelry', 'proposal', 'engagement', 'diamond', 'rich', 'expensive', 'sparkle', 'dating', 'red-flag-tea', 'louis'], aliases: ['diamond-ring', 'big-rock', 'rock'],
  desc: 'The family\'s big rocks (shape from ../references/from-louis/props/ring-box-white-pink-velvet.png): a gold or silver band, a cup with four ball-tipped prongs and a big faceted round stone in flat ice colours (reads as cut glass under any light). stone "8k" | "12k" | "15k" sets the size (the $15,000 one is comically big). Idles with a small twinkle; sparkle: sec fires a star flare with sparkle particles. label: "$8,000" (or true) pops a price label over it at labelAt. ' + MODES + '.',
  opts: { stone: "'8k' | '12k' | '15k' (or a fraction of the band radius)", metal: "'gold' | 'silver' | 'rose' | 'deepGold'", gloss: 'band sheen (.9; lower = less white)', gem: "'diamond' | 'pink'", sparkle: 'sec (or [sec, ...]) of the star flare + particles', twinkle: 'false = no idle twinkle', label: "'$8,000' or true (from stone) a price label pops over it", labelAt: 'sec the label pops', labelW: 'label width m (.2)', mode: '"solo" | "worn" | "pinch"', size: 'band diameter m', tag: 'a hanging tag like ring-cheap', on: "'hold' | 'hand'", finger: "'auto' or a colour" },
  build: (o = {}) => buildRing('rock', o),
});

// ---------------------------------------------------------------------------------------------------------------------
// the ring box
// ---------------------------------------------------------------------------------------------------------------------
const BOXES = {   // body, darker body, lining/cushion, ribbon, bow
  pink: { body: 0xf08aa6, ribbon: 0xffe3ec, cushion: 0xfaf3ea, lining: 0xf7efe4, bow: 0xf27a9c, slot: 0xd9cbb8 },
  white: { body: 0xf6f3f0, ribbon: null, cushion: 0xe9a7b3, lining: 0xf2bcc6, bow: null, slot: 0xb9707e },
  navy: { body: 0x2b3576, ribbon: 0xe6c25a, cushion: 0xf3ece2, lining: 0xe8e0d2, bow: null, slot: 0xc8bba6 },
};
register('ring-box', {
  inkWidth: .003, inkColor: RING_INK,
  tags: ['ring', 'box', 'jewelry', 'proposal', 'engagement', 'gift', 'dating', 'red-flag-tea', 'louis'], aliases: ['ring-case', 'jewelry-box', 'proposal-box'],
  desc: 'Ring box (source: ../references/from-louis/props/ring-box-pink-bow-sticker.webp and ring-box-white-pink-velvet.png): rounded satin box, thick dark-brown outline, soft cel shading and white highlight streaks. color "pink" (a pale ribbon band and a bow on the lid, cream cushion) or "white" (pink velvet cushion and lining) or "navy". The lid hinges at the back and opens on the shot clock with a little overshoot. A ring stands in the cushion slot (ring: "cheap" or "rock" plus ringOpts); tag: "$40" hangs the price tag from the ring over the front lip, swinging. Origin at the bottom centre, front faces +z.',
  opts: { color: "'pink' | 'white' | 'navy'", size: 'box width in m (.14)', open: '0..1 static, or [t0, t1] opens over that span (default 1 = open)', closeAt: '[t0, t1] snaps it shut again', angle: 'open lid angle in rad (1.85)', ring: "'cheap' | 'rock' | null", ringOpts: 'options passed to the ring (stone, sparkle, glint, metal...)', tag: "'$40' or {text, swingAt, amp, kick} a tag on the ring, hanging over the front lip", swingAt: 'sec the tag gets a big swing', flash: 'sec: a soft glow and a few sparkles puff out of the box as it opens (off)', ringLift: 'raise the ring out of the cushion, as a fraction of the box width (0)', ringTilt: 'ring tilt back in rad (-.18)' },
  build: (o = {}) => {
    const C = BOXES[o.color] || BOXES.pink, w = o.size ?? .14, hb = w * .5, hl = w * .32, r = w * .12, g = g0(), updates = [];
    const bodyM = toonGloss(C.body, { cut: .94, gloss: .55 }), ribM = C.ribbon ? toonGloss(C.ribbon, { cut: .94, gloss: .5 }) : null, velM = toon(C.cushion), linM = toon(C.lining), slotM = toon(C.slot);
    const rb = (ww, hh, dd, rr) => G.rbox(ww - 1.2 * rr, hh - 1.2 * rr, dd, rr);   // G.rbox grows by its bevel; this one is true to size
    const gleam = (parent, x, y, z, len) => { for (const [dx, k] of [[0, 1], [len * .34, .55]]) { const m = put(parent, G.box(w * .022, len * k, w * .01), glow(0xffffff), { x: x + dx, y: y - (1 - k) * len * .25, z, rz: -.6, noInk: true, shadow: false }); m.renderOrder = 2; } };   // two short diagonal strokes, the cartoon gloss mark
    const rim = (parent, y, z, ww) => { const m = put(parent, G.box(ww, w * .014, w * .012), glow(0xffffff, { transparent: true, opacity: .75 }), { x: -w * .08, y, z, noInk: true, shadow: false }); m.renderOrder = 2; };   // a thin white shine along a top edge
    // base: a rounded block with the top sunk in for the velvet
    put(g, rb(w, hb, w, r), bodyM, { y: hb / 2 });
    put(g, rb(w * .86, w * .05, w * .86, w * .02), velM, { y: hb - w * .004 });                          // velvet floor showing round the cushion
    for (const sz of [-1, 1]) put(g, G.cap(w * .17, w * .52, 16), velM, { y: hb + w * .02, z: sz * w * .19, rz: Math.PI / 2, s: [1, 1, .95] });   // the two cushion rolls
    put(g, G.box(w * .7, w * .03, w * .05), slotM, { y: hb + w * .07, noInk: true });                                                               // the dark slot between them
    if (C.ribbon) { put(g, G.box(w * .2, hb * 1.004, w * 1.006), ribM, { y: hb / 2 - .0005, noInk: true }); }                                     // pale ribbon band round the base (front to back)
    gleam(g, -w * .3, hb * .58, w / 2 + .002, hb * .42); rim(g, hb - w * .05, w / 2 + .002, w * .62);                                              // gloss marks on the front (top-left)
    // lid: hinge at the back top edge
    const hinge = group(g, { y: hb, z: -w / 2 }), lid = group(hinge, { z: w / 2 });
    put(lid, rb(w, hl, w, r), bodyM, { y: hl / 2 + w * .004 });
    put(lid, G.box(w * .82, w * .012, w * .82), linM, { y: w * .0, noInk: true });                          // satin lining on the underside (faces the camera when open)
    if (C.ribbon) put(lid, G.box(w * .2, hl * 1.006, w * 1.008), ribM, { y: hl / 2 + w * .004, noInk: true });
    gleam(lid, -w * .3, hl * .55, w / 2 + .002, hl * .5); rim(lid, hl - w * .03, w / 2 + .002, w * .6);
    if (C.bow) { const bw = toonGloss(C.bow, { cut: .93, gloss: .6 }), bt = group(lid, { y: hl * .5 + w * .004, z: w / 2 + w * .01, rx: Math.PI / 2 });   // on the lid's front face: it crowns the box once the lid is open (the sticker), and faces you when it is shut   // the bow: two fat loops, two tails and a knot
      for (const s of [-1, 1]) { const loop = put(bt, new THREE.TorusGeometry(w * .13, w * .05, 10, 24), bw, { x: s * w * .15, y: w * .07, z: 0, s: [1, .72, .8] }); loop.rotation.set(0, s * .35, s * .45);
        put(bt, G.box(w * .1, w * .03, w * .2), bw, { x: s * w * .12, y: w * .01, z: w * .14, ry: s * .5 }); }
      put(bt, G.rbox(w * .13, w * .11, w * .12, w * .04), bw, { y: w * .05 });
      for (const s of [-1, 1]) { const st = put(bt, G.box(w * .09, w * .014, w * .008), glow(0xffffff), { x: s * w * .17 - w * .02, y: w * .14, z: w * .04, rz: s * .5, noInk: true, shadow: false }); st.renderOrder = 2; } }
    // the ring in the slot
    let ringObj = null;
    if (o.ring) { const ro = { size: w * .46, ...(o.ringOpts || {}) }; ringObj = buildRing(o.ring === 'rock' ? 'rock' : 'cheap', ro);
      const R = ringObj.userData.R; ringObj.position.set(0, hb + w * .07 + R * .6 + (o.ringLift ?? 0) * w, 0); ringObj.rotation.x = o.ringTilt ?? -.18; g.add(ringObj); updates.push(ringObj.userData.update);   // ringLift / ringTilt (2026-11-14, default 0 / -.18): stand the ring up out of the cushion
      if (o.tag) { const T = typeof o.tag === 'object' ? o.tag : { text: o.tag };   // from the side of the band, over the front lip, then swinging below the lip
        const inner = ringObj.userData.ring; g.updateMatrixWorld(true);              // the box is still at the origin here, so world = box space
        const lip = inner.worldToLocal(new THREE.Vector3(w * .3, hb + w * .025, w / 2 + w * .025));
        updates.push(hangTag(inner, [R * .85, -R * .45, 0], { lead: lip.toArray(), w: T.w ?? w * .62, len: T.len ?? w * .32, swingAt: T.swingAt ?? o.swingAt, amp: T.amp, kick: T.kick, text: T.text ?? '$40', color: T.color, phase: T.phase })); } }
    // opening flash: a warm glow and a few sparkles out of the box
    if (o.flash != null) updates.push(flare(g, [0, hb + w * .25, w * .1], { times: o.flash, size: w * 1.1, dur: .9, particles: 8, spread: w * .9, haloColor: 0xffe9c0 }));
    const ang = o.angle ?? 1.85;
    const openK = (sec) => { let k; if (Array.isArray(o.open)) k = backOut(c01((sec - o.open[0]) / Math.max(.01, o.open[1] - o.open[0]))); else k = o.open ?? 1;
      if (o.closeAt) k *= 1 - easeOut(c01((sec - o.closeAt[0]) / Math.max(.01, o.closeAt[1] - o.closeAt[0]))); return k; };
    g.userData.update = (sec) => { const k = openK(sec); hinge.rotation.x = -ang * k; if (ringObj) ringObj.visible = k > .05 || !o.hideClosed; for (const u of updates) u(sec); };
    g.userData.update(0); return g;
  },
});

// ---------------------------------------------------------------------------------------------------------------------
// 2D: the ring counter (MARRIAGES AT THIS TABLE: 4) and its icons. Drawn by template/player.js for shot.ringCounter.
// ---------------------------------------------------------------------------------------------------------------------
const INK2 = '#2a1620';
/** A flat ring icon at (cx, cy), s = height in px. kind 'rock' | 'cheap'. grey: 0..1 drains the colour (divorced). */
export function ringIcon(x, cx, cy, s, kind = 'rock', grey = 0, glowAmt = 0) {
  const mix = (a, b, t) => '#' + [0, 2, 4].map((i) => Math.round(parseInt(a.slice(1 + i, 3 + i), 16) * (1 - t) + parseInt(b.slice(1 + i, 3 + i), 16) * t).toString(16).padStart(2, '0')).join('');
  const gold = mix('#f2bf3e', '#8d8794', grey), goldD = mix('#c98f22', '#6c6772', grey), lw = Math.max(2, s * .075);
  x.save(); x.translate(cx, cy); x.lineJoin = x.lineCap = 'round';
  if (glowAmt > 0) { const gr = x.createRadialGradient(0, 0, 0, 0, 0, s * 1.05); gr.addColorStop(0, `rgba(255,226,120,${.85 * glowAmt})`); gr.addColorStop(1, 'rgba(255,214,90,0)'); x.fillStyle = gr; x.beginPath(); x.arc(0, 0, s * 1.05, 0, 7); x.fill(); }
  if (kind === 'cheap') {   // a thin twisted band, no stone
    const R = s * .3, by = s * .12; x.lineWidth = lw * 2.1; x.strokeStyle = INK2; x.beginPath(); x.ellipse(0, by, R, R * .92, 0, 0, 7); x.stroke();
    x.lineWidth = lw * 1.1; x.strokeStyle = gold; x.beginPath(); x.ellipse(0, by, R, R * .92, 0, 0, 7); x.stroke();
    x.lineWidth = lw * .5; x.strokeStyle = goldD; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; x.beginPath(); x.moveTo(Math.cos(a) * R * .9, by + Math.sin(a) * R * .83); x.lineTo(Math.cos(a + .2) * R * 1.1, by + Math.sin(a + .2) * R * 1.0); x.stroke(); }
    x.lineWidth = lw * .55; x.strokeStyle = '#ffffff'; x.beginPath(); x.arc(0, by, R * .98, 3.6, 4.4); x.stroke();
  } else {                  // a fat band with a big faceted stone on top
    const R = s * .3, by = s * .16; x.lineWidth = lw * 3.2; x.strokeStyle = INK2; x.beginPath(); x.ellipse(0, by, R, R * .9, 0, 0, 7); x.stroke();
    x.lineWidth = lw * 2; x.strokeStyle = gold; x.beginPath(); x.ellipse(0, by, R, R * .9, 0, 0, 7); x.stroke();
    x.lineWidth = lw * .6; x.strokeStyle = '#ffffff'; x.beginPath(); x.ellipse(0, by, R, R * .9, 0, 3.5, 4.3); x.stroke();
    const gy = by - R * .92 - s * .17, gw = s * .36, ice = [mix('#e8f8ff', '#b9b5bf', grey), mix('#a8dcf5', '#9d98a3', grey), mix('#7cc0ea', '#86818c', grey)];
    x.beginPath(); x.moveTo(-gw, gy); x.lineTo(-gw * .55, gy - s * .14); x.lineTo(gw * .55, gy - s * .14); x.lineTo(gw, gy); x.lineTo(0, gy + s * .2); x.closePath(); x.fillStyle = ice[1]; x.fill();
    x.fillStyle = ice[0]; x.beginPath(); x.moveTo(-gw * .55, gy - s * .14); x.lineTo(gw * .55, gy - s * .14); x.lineTo(gw * .3, gy); x.lineTo(-gw * .3, gy); x.closePath(); x.fill();
    x.fillStyle = ice[2]; x.beginPath(); x.moveTo(gw * .3, gy); x.lineTo(gw, gy); x.lineTo(0, gy + s * .2); x.closePath(); x.fill();
    x.lineWidth = lw; x.strokeStyle = INK2; x.beginPath(); x.moveTo(-gw, gy); x.lineTo(-gw * .55, gy - s * .14); x.lineTo(gw * .55, gy - s * .14); x.lineTo(gw, gy); x.lineTo(0, gy + s * .2); x.closePath(); x.stroke();
    x.lineWidth = lw * .5; x.beginPath(); x.moveTo(-gw, gy); x.lineTo(gw, gy); x.moveTo(-gw * .3, gy); x.lineTo(0, gy + s * .2); x.lineTo(gw * .3, gy); x.stroke();
    if (grey < .5) { x.fillStyle = '#ffffff'; const st = (px, py, z) => { x.beginPath(); x.moveTo(px, py - z); x.quadraticCurveTo(px + z * .15, py - z * .15, px + z, py); x.quadraticCurveTo(px + z * .15, py + z * .15, px, py + z); x.quadraticCurveTo(px - z * .15, py + z * .15, px - z, py); x.quadraticCurveTo(px - z * .15, py - z * .15, px, py - z); x.fill(); }; st(gw * .7, gy - s * .2, s * .1); }
  }
  x.restore();
}
/** shot.ringCounter (Red Flag Tea, 2026-11-14, off unless a shot sets it): the MARRIAGES AT THIS TABLE counter, top left under the safe line.
 *  { label ('MARRIAGES AT THIS TABLE'), at (sec it slides in; omit = already there), x, y (px at 1080 wide; 56, 190),
 *    icons: [{ kind: 'rock' | 'cheap', divorcedAt (sec; omit = still married, 0 = already divorced), glowAt (sec it starts to glow gold) }],
 *    value (number shown; default = icons still married, so it ticks down by itself on each divorce), stamp ('DIVORCED') }
 *  A divorce: the icon drains to grey and a red DIVORCED stamp slams across it while the number pops down. Give later shots the same
 *  counter with the earlier divorcedAt set to 0 so it stays put shot to shot. */
export function drawRingCounter(ctx, rc, sec, meta) {
  if (rc.at != null && sec < rc.at - .01) return;
  const icons = rc.icons || [], k = rc.at != null ? easeOut(c01((sec - rc.at) / .28)) : 1, X0 = rc.x ?? 56, Y0 = rc.y ?? 190, W = rc.w ?? 560, H = 220;
  const divorced = (ic) => ic.divorcedAt != null && sec >= ic.divorcedAt, live = icons.filter((ic) => !divorced(ic)).length;
  const value = rc.value ?? live, lastD = Math.max(-9, ...icons.filter(divorced).map((ic) => ic.divorcedAt)), pop = 1 + .22 * Math.max(0, 1 - (sec - lastD) / .3);
  ctx.save(); ctx.scale(meta.w / 1080, meta.w / 1080); ctx.translate(X0 - (W + X0 + 40) * (1 - k), Y0);
  ctx.fillStyle = 'rgba(12,22,58,.88)'; ctx.beginPath(); ctx.roundRect(0, 0, W, H, 24); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = rc.color || '#7fe8ff'; ctx.stroke();
  ctx.fillStyle = rc.color || '#7fe8ff'; ctx.font = 'bold 29px Helvetica, Arial'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(rc.label || 'MARRIAGES AT THIS TABLE', 22, 34, W - 44);
  ctx.save(); ctx.translate(64, 128); ctx.scale(pop, pop); ctx.fillStyle = '#ffd36a'; ctx.font = '900 104px Helvetica, Arial'; ctx.textAlign = 'center'; ctx.fillText(String(value), 0, 4); ctx.restore();
  const n = icons.length, x0 = 132, step = Math.min(104, (W - x0 - 12) / Math.max(1, n));
  icons.forEach((ic, i) => {
    const cx = x0 + step * (i + .5), cy = 132, d = divorced(ic), dk = d ? c01((sec - ic.divorcedAt) / .25) : 0, tiny = ic.kind === 'cheap';
    const gk = ic.glowAt != null && sec >= ic.glowAt ? c01((sec - ic.glowAt) / .3) * (.75 + .25 * Math.sin(sec * 6)) : 0;
    const bob = Math.sin(sec * 3 + i) * 2, s = (tiny ? 58 : 92) * (gk ? 1 + .08 * Math.sin(sec * 6) : 1);
    ringIcon(ctx, cx, cy + bob + (tiny ? 14 : 4), s, ic.kind || 'rock', dk, gk);
    if (d) {   // the DIVORCED stamp slams across the icon
      const sk = c01((sec - ic.divorcedAt) / .16), sc = 1 + 1.4 * (1 - easeOut(sk)); ctx.save(); ctx.translate(cx, cy + 4); ctx.rotate(-.42); ctx.scale(sc, sc); ctx.globalAlpha = .3 + .7 * sk;
      ctx.strokeStyle = '#e0302a'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-30, -30); ctx.lineTo(30, 30); ctx.moveTo(30, -30); ctx.lineTo(-30, 30); ctx.stroke();
      ctx.fillStyle = '#e0302a'; ctx.beginPath(); ctx.roundRect(-50, -15, 100, 30, 6); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.font = '900 21px Helvetica, Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(rc.stamp || 'DIVORCED', 0, 1, 92);
      ctx.restore(); }
  });
  ctx.restore();
}
