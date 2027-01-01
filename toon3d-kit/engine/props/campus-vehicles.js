// campus-vehicles (Monkey Pledge, 2026-12-22, asset builder `zoo` owns this file): the frat's golf cart, the animal control van with its
// cage, the officer's catch pole and a padlock. Built in code in the Downtown City look (textured or glossy cel, ink sized to the part),
// at the cast's scale like props/real-cars.js (about 1.2 x real height). Vehicles stand on y 0 and face +z; the driver is on +x.
// Everything that moves is a pure function of the shot second.
//
//   golf-cart            1.45 wide, 3.1 long, roof 2.2. Rear deck top CART.deck (.86), roof bar CART.bar (y 2.1): a standing man's face clears the roof
//   animal-control-van   2.3 wide, 5.6 long, 3.0 tall (3.18 with the light bar). Cage floor VAN.floor (.74), opening 1.7 x 1.74 at z -2.72
//   catch-pole           1.55 m along +z, origin at the rear grip; its wire loop is set by size and centre
//   padlock              hangs from its origin (the shackle's top); closed 0..1
import { THREE, toon, toonGloss, G, put, group, ctex, ease, clamp01, lerp, glow } from '../core.js';
import { register } from '../registry.js';
import { FRAT } from '../frat.js';
import { part, rb, realInk, GRAD, CHROME } from './real-home.js';
import { defSeats } from '../acting.js';

const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z);
/** Keys [[sec, value], ...]: eased (smooth) between neighbours, held outside. A plain number holds. The same easing as the player's atKeys. */
export const keyed = (K, sec, def = 0) => { if (K == null) return def; if (!Array.isArray(K)) return +K; if (!K.length) return def; let j = 0; while (j < K.length - 1 && sec >= K[j + 1][0]) j++;
  const [ta, a] = K[j], n = K[j + 1]; if (!n || sec <= ta) return a; return a + (n[1] - a) * ease.smooth(clamp01((sec - ta) / Math.max(.001, n[0] - ta))); };
/** Keys that snap: each value takes over at its own second (in .1 s). Before the first key: that key's opposite is not guessed, its value holds. */
export const snapped = (K, sec, def = 0) => { if (K == null) return def; if (!Array.isArray(K)) return +K; if (!K.length) return def; let v = K[0][1]; for (let i = 1; i < K.length; i++) v = lerp(v, K[i][1], ease.smooth(clamp01((sec - K[i][0]) / .1))); return v; };

const mapMat = (map, o = {}) => new THREE.MeshToonMaterial({ map, gradientMap: GRAD(), ...o });
const decal = (p, w, h, tex, o = {}) => { const m = put(p, G.plane(w, h), mapMat(tex, { transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, ...(o.mat || {}) }), { ...o, noInk: true, shadow: false }); m.receiveShadow = true; return m; };
/** Side profile [[z, y], ...] (or a THREE.Shape) extruded across x, centred: width w, edges rounded by b. */
function across(p, prof, w, b, mat, o = {}) {
  const s = prof instanceof THREE.Shape ? prof : new THREE.Shape(prof.map(([z, y]) => new THREE.Vector2(z, y))), geo = new THREE.ExtrudeGeometry(s, { depth: w - 2 * b, bevelEnabled: b > 0, bevelSize: b * .8, bevelThickness: b, bevelSegments: 3, curveSegments: 18 });
  geo.translate(0, 0, -(w - 2 * b) / 2); geo.rotateY(-PI / 2); return put(p, geo, mat, o);
}
/** A road wheel, axle along x, outer face on side s: a lathed tyre, a pressed steel rim, a hub cap. */
function wheel(p, r, w, s, at, o = {}) {
  const hold = group(p, { x: at[0], y: r, z: at[1] }), spin = group(hold), g = group(spin, { rz: -s * PI / 2 }), q = r * (o.rim ?? .6);
  const prof = [[q, -w * .42], [r * .86, -w * .5], [r * .97, -w * .4], [r, -w * .2], [r, w * .2], [r * .97, w * .4], [r * .86, w * .5], [q, w * .42]].map(([a, b]) => new THREE.Vector2(a, b));
  put(g, new THREE.LatheGeometry(prof, 40), toonGloss(0x1d1e21, { cut: .95, gloss: .25, side: THREE.DoubleSide }), {});
  const rim = toonGloss(o.rimColor ?? 0xe4e6e8, { cut: .92, gloss: .7 }); put(g, G.cyl(q, q, w * .5, 32), rim, { y: w * .08 }); put(g, G.torus(q * .97, r * .035, 36), rim, { y: w * .4, rx: PI / 2, noInk: true });
  put(g, G.cyl(q * .34, q * .4, w * .2, 24), toonGloss(0xb9bec4, { cut: .9 }), { y: w * .36 }); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; put(g, G.cyl(q * .13, q * .13, .012, 14), toon(0x2a2c30), { x: Math.cos(a) * q * .67, y: w * .335, z: Math.sin(a) * q * .67, noInk: true }); }
  return spin;
}
const plateTex = (t) => ctex(256, 128, (x, w, h) => { x.fillStyle = '#f3f1ea'; x.fillRect(0, 0, w, h); x.strokeStyle = '#1f2f5a'; x.lineWidth = 8; x.strokeRect(6, 6, w - 12, h - 12); x.fillStyle = '#1f2f5a'; x.font = 'bold 74px Helvetica, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, w / 2, h / 2 + 4, w - 44); }, { key: 'cvPlate' + t });

// =====================================================================================================================
// padlock
// =====================================================================================================================
/** A big brass padlock hanging from its origin. Returns { root, set(k) }: k 1 = snapped shut, 0 = shackle up and swung open. */
export function padlock(o = {}) {
  const root = new THREE.Group(), g = group(root, { s: o.s ?? 1 }), brass = toonGloss(o.color ?? 0xe0ab3a, { cut: .92, gloss: .9 }), sh = group(g, {});
  const c = new THREE.CatmullRomCurve3([V(-.036, -.1, 0), V(-.036, -.045, 0), V(-.026, -.014, 0), V(0, 0, 0), V(.026, -.014, 0), V(.036, -.045, 0), V(.036, -.085, 0)]); put(sh, new THREE.TubeGeometry(c, 30, .0115, 12), CHROME(), {});
  const body = group(g, { y: -.135 }); put(body, rb(.125, .115, .046, .012), brass, {}); for (const y of [-.034, .034]) put(body, rb(.127, .01, .048, .003), toonGloss(0xb9842a, { cut: .93 }), { y, noInk: true });
  put(body, G.cyl(.017, .017, .008, 18), toon(0x7a5520), { z: .024, rx: PI / 2, noInk: true }); put(body, G.box(.007, .024, .004), toon(0x1d1408), { z: .029, y: -.004, noInk: true });
  const set = (k) => { sh.position.y = 0; body.position.y = -.135 - .035 * (1 - k); body.rotation.z = -.5 * (1 - k); body.position.x = -.03 * (1 - k); }; set(1);
  return { root, set };
}
register('padlock', {
  kind: 'prop', tags: ['real', 'padlock', 'lock', 'gate', 'cage', 'zoo', 'monkey-pledge'],
  desc: 'CURRENT STYLE (Monkey Pledge): a big brass padlock with a steel shackle, hanging from its origin (the top of the shackle), face +z, .2 m tall at size 1. Snaps shut in .1 s.',
  opts: { closed: '0|1 or [[sec, 0|1], ...] (1)', size: 'scale (1)', color: 'brass' },
  build: (o = {}) => { const p = padlock({ s: o.size ?? 1, color: o.color }); realInk(p.root, .008); p.root.userData.update = (sec) => p.set(snapped(o.closed, sec, 1)); p.set(snapped(o.closed, 0, 1)); return p.root; },
});

