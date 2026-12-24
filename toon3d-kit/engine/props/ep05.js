// Rich System Ep 5 "Mom's Setup" (2026-11-15): the champagne and the ride home.
// champagne-bottle (ROYAL RESERVE, gold foil), champagne-cart (gold-trimmed service cart on casters), champagne-flute,
// delivery-bike (pedal bike with a rack for the delivery-bag), bike-helmet, single-flower, kettle, fruit-bowl, kitchen-mug.
// Also the planar reflection used by neon-street and restaurant-hall (export planarReflector): a real mirror of the scene
// drawn on a floor or a wet road, smeared and rippled so it reads as a cartoon wet street, not a chrome mirror.
// Everything animates as a pure function of the shot clock (userData.update(sec) or timeHook), and every wheel turns by how far
// its prop has travelled (its world position), so a prop slid along by the player's from/move rolls without extra keys.
import { THREE, toon, toonGloss, glow, G, put, group, ctex, rng, timeHook, hex, lightBeam } from '../core.js';
import { register, raw } from '../registry.js';

const c01 = (t) => Math.max(0, Math.min(1, t));
const GOLD = 0xe6c25a, BRASS = 0xd9a441;
const goldM = () => toonGloss(GOLD, { cut: .9, gloss: 1.2 });
const brassM = () => toonGloss(BRASS, { cut: .9, gloss: 1.1 });
const chromeM = () => toonGloss(0xaeb4c6, { cut: .9, gloss: 1.4 });
const glassM = (o = {}) => toonGloss(0xdcecff, { cut: .9, gloss: 1.3, transparent: true, opacity: .5, depthWrite: false, emissive: 0x5a7090, ...o });

/** A thin cylinder from a to b (frame tubes, spokes, rails). */
function tube(parent, a, b, r, mat, o = {}) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length();
  const m = new THREE.Mesh(G.cyl(r, r, L, o.seg || 10), mat); m.position.copy(A).addScaledVector(d, .5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); m.castShadow = o.shadow !== false; m.receiveShadow = true; if (o.noInk) m.userData.noInk = true;
  parent.add(m); return m;
}
/** A hard white highlight streak (glossy parts, rule 23). */
function streak(parent, w, h, o = {}) { return put(parent, G.plane(w, h), glow(0xffffff, { transparent: true, opacity: o.opacity ?? .85, depthWrite: false }), { ...o, noInk: true, shadow: false }); }
/** How far an object has travelled along its own +x axis (world space): drives wheel spin with no extra keys. */
const _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _f = new THREE.Vector3();
function travel(o) { o.updateWorldMatrix(true, false); o.getWorldPosition(_p); o.getWorldQuaternion(_q); _f.set(1, 0, 0).applyQuaternion(_q); return _p.x * _f.x + _p.z * _f.z; }

// ---------- twinkling star sparkles (luxury read) ----------
let starT = null;
function starTex() { if (starT) return starT; starT = ctex(64, 64, (x, w) => { const c = w / 2; const r = x.createRadialGradient(c, c, 0, c, c, c); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,246,210,.6)'); r.addColorStop(1, 'rgba(255,240,200,0)'); x.fillStyle = r; x.fillRect(0, 0, w, w);
  x.fillStyle = '#fff'; x.beginPath(); x.moveTo(c, 2); x.lineTo(c + 3, c - 3); x.lineTo(w - 2, c); x.lineTo(c + 3, c + 3); x.lineTo(c, w - 2); x.lineTo(c - 3, c + 3); x.lineTo(2, c); x.lineTo(c - 3, c - 3); x.fill(); }, { key: 'ep05star' }); return starT; }
function sparkles(parent, { n = 7, box = [.4, .5, .4], y0 = 0, size = .07, seed = 3, color = 0xfff0c0 } = {}) {
  const r = rng(seed), S = [];
  for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex(), color: hex(color), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    s.position.set((r() - .5) * box[0], y0 + r() * box[1], (r() - .5) * box[2]); s.userData.noInk = true; s.userData.practical = true; s.renderOrder = 7; parent.add(s); S.push({ s, ph: r() * 6.28, sp: 1.6 + r() * 2.2, sz: size * (.6 + r() * .7) }); }
  const f = (sec) => S.forEach(({ s, ph, sp, sz }) => { const k = Math.max(0, Math.sin(sec * sp + ph)); s.scale.setScalar(Math.max(.0001, sz * k * k)); s.material.rotation = sec * .8 + ph; });
  f(0); return f;
}

