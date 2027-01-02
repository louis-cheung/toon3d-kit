// The Girlfriend Who Snores (2026-12-31): THE LOT, shots 11 to 15. Shot builder C. Imported by the episode file directly, never through engine/index.js.
//   sn-c-bed         real-bed without duvet and throw (scale it 1.1 like the bedroom's) plus two turned walnut posts at the head: what YOU hold on to in shot 11
//   sn-police-car    the officer's car: the kit's own white sedan with a navy door band, a star, POLICE and a roof bar (lights off)
//   sn-c-dust        dirt thrown up along a w x d slab that lands flat at sec `hit`
//   snPlant(pose, root, feet)   a pose whose two shoes stand on given WORLD points; with atKeys on the same seconds as poseKeys the shoes never slide
//   snCuffs({ who, ... })       a hand target: the officer's fist over the middle of somebody's two wrists, so the open pair hangs round them
//   poses sn_c_*, faces SN_C_YOU / SN_C_MIA / SN_C_COP (give them to the cast entry: faces: SN_C_YOU)
import { THREE, toon, toonGloss, G, put, group, ctex, rng } from './core.js';
import { register, raw } from './registry.js';
import { addPoses } from './character.js';
import { snPoint } from './cast-snores.js';
import { part, realInk, rmat } from './props/real-home.js';
import { chainLinks } from './props/snores-bits.js';

const PI = Math.PI, V3 = THREE.Vector3, cl = (x) => Math.max(0, Math.min(1, x));
const Hp = (x, y, z) => [x, y <= .478 ? (y + .16) / .76 - .16 : y + .202, z], two = (a, b) => ({ L: a, R: b });   // real hips metres, as in cast-snores.js
const TAGS = ['snores', 'real', 'lot'], NOW = 'CURRENT STYLE (The Girlfriend Who Snores, 2026-12-31): ';

// ---------- props ----------
register('sn-c-bed', { kind: 'prop', tags: [...TAGS, 'bed', 'bedpost'], desc: NOW + 'the bed on the lot: real-bed without duvet and throw, with two turned walnut posts (1.2 m) by the head corners, at x +-.99, z -.76 in its own metres.', opts: {},
  build: () => { const g = new THREE.Group(), b = raw('real-bed', { ink: false, duvet: false, throw: false }); g.add(b);
    // the headboard reads dark red-brown by the bedroom lamp, so it is that brown in daylight too
    b.traverse((o) => { if (!o.isMesh && o.children.length === 7 && Math.abs(o.position.y - .44) < 1e-6) o.traverse((q) => { if (q.isMesh && q.material?.name === 'real-fabric') q.material = rmat('fabric', 0x6b3a2c); }); });
    const P = [[0, 0], [.052, 0], [.052, .5], [.066, .53], [.05, .57], [.04, .62], [.046, .8], [.046, 1.0], [.038, 1.14], [.058, 1.19], [.058, 1.23], [.03, 1.26], [.05, 1.3], [.066, 1.36], [.06, 1.41], [.036, 1.445], [0, 1.455]].map(([x, y]) => new THREE.Vector2(x, y));
    for (const s of [-1, 1]) part(g, new THREE.LatheGeometry(P, 28), 'walnut', 0x7a4a2c, { x: s * .99, z: -.76, s: [1, .82, 1], grain: 'y' });
    return realInk(g, .013); } });

register('sn-police-car', { kind: 'prop', tags: [...TAGS, 'police', 'police-car', 'car', 'cruiser'], desc: NOW + "the officer's parked car: real-car sedan in white, navy doors with a gold star and POLICE, a red and blue roof bar with the lights off. Faces +z, stands on y 0. Needs preloadCars() (real-sn-lot does it).", opts: {},
  build: () => { const g = new THREE.Group(), c = raw('real-car', { kind: 'sedan', color: 0xf2f3f6, plate: 'P 12' }); g.add(c); g.updateMatrixWorld(true);
    const bx = new THREE.Box3().setFromObject(c), top = bx.max.y;
    const bar = group(g, { y: top + .02, z: -.12 }); put(bar, G.rbox(1.15, .05, .26, .02), toon(0x23242c)); for (const [s, col] of [[-1, 0x2f62e8], [1, 0xe5323a]]) put(bar, G.rbox(.48, .13, .24, .04), toonGloss(col, { cut: .9, gloss: .8 }), { x: s * .29, y: .08 }); put(bar, G.rbox(.12, .12, .22, .02), toon(0xf2f3f6), { y: .075 }); realInk(bar, .014);
    const t = ctex(1024, 320, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#1f2c5c'; x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, 26); x.fill(); x.fillStyle = '#ffffff'; x.font = '900 190px "Arial Black", Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('POLICE', w / 2, h / 2 + 10, 900); }, { key: 'snCPolice' });
    g.userData.box = bx; const m = new THREE.MeshBasicMaterial({ map: t, transparent: true }); for (const s of [-1, 1]) put(g, G.plane(1.95, .5), m, { x: s * (bx.max.x > 1.05 ? 1.0 : bx.max.x) , y: .86, z: -.12, ry: s * PI / 2, noInk: true, shadow: false });
    return g; } });

register('sn-c-cuffs', { kind: 'prop', tags: [...TAGS, 'handcuffs', 'cuffs', 'steel'], desc: NOW + 'sn-cuffs in dark gunmetal, so the open pair reads against pyjamas, cream bedding and pale dirt. Same options as sn-cuffs, plus tone.', opts: { tone: 'steel darkness, multiplies the colour (.42)' },
  build: (o = {}) => { const { tone = .42, ...r } = o, g = raw('sn-cuffs', r), seen = new Map(); g.traverse((q) => { if (!q.isMesh || !q.material?.color || q.material.color.getHSL({}).l < .25) return; let m = seen.get(q.material); if (!m) { m = q.material.clone(); m.color.multiplyScalar(tone); seen.set(q.material, m); } q.material = m; }); return g; } });

