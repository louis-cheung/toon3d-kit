// Bali and the v3 wedding bits (Red Flag Tea: "He Spent $40 On Her Engagement Ring", script v3, 2026-11-15).
//   coconut-drink   a holdable coconut with a bendy straw, a paper umbrella and a hibiscus (the spit-take: pair with the spray fx)
//   fork-box        a small cardboard box of plastic forks, "300 CT FORKS", a few forks sticking out (replaces the fork mountain)
//   wedding-photo   the mom's framed old wedding photo: young mom in the same lace dress, drawn in code, faded; holdable
//   sweat-drops     panic sweat: drops that pop off the head and fly (attach to headPt), pairs with the panic face
//   beach-lounger, beach-umbrella, palm-tree, beach-hut   the pieces of the beach-resort set (sets/beach.js), usable on their own
// Everything that moves is a pure function of the shot clock (update(sec) on props, timeHook inside a set).
import { THREE, toon, toonGloss, glow, G, put, group, ctex, rng, hex, timeHook, inkAll } from '../core.js';
import { register } from '../registry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const g0 = () => new THREE.Group(), PI = Math.PI;
const c01 = (t) => Math.max(0, Math.min(1, t));
const css = (c) => '#' + new THREE.Color(hex(c)).getHexString();
const shadeC = (c, k) => '#' + new THREE.Color(hex(c)).multiplyScalar(k).getHexString();
const UP = new THREE.Vector3(0, 1, 0);
function rodTo(mesh, p0, p1) { const a = new THREE.Vector3(...p0), b = new THREE.Vector3(...p1), d = b.clone().sub(a), l = d.length(); mesh.position.copy(a).add(b).multiplyScalar(.5); mesh.quaternion.setFromUnitVectors(UP, d.normalize()); mesh.scale.set(1, Math.max(.001, l), 1); }
const rod = (parent, r, mat, p0, p1, seg = 10) => { const m = put(parent, G.cyl(r, r, 1, seg), mat); rodTo(m, p0, p1); return m; };
function selfInk(g, w, color) { inkAll(g, w, color); g.traverse((m) => { if (m.isMesh && !m.userData.isInk) m.userData.noInk = true; }); return g; }

// =====================================================================================================================
// coconut-drink
// =====================================================================================================================
function huskTex() { return ctex(256, 128, (x, w, h) => { x.fillStyle = '#7a4a26'; x.fillRect(0, 0, w, h); const R = rng(3); for (let i = 0; i < 500; i++) { x.strokeStyle = R() < .5 ? 'rgba(50,25,10,.5)' : 'rgba(170,120,70,.45)'; x.lineWidth = 1.5; const px = R() * w, py = R() * h; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (R() - .5) * 6, py + 8 + R() * 8); x.stroke(); } }, { key: 'husk' }); }
register('coconut-drink', {
  tags: ['food', 'drink', 'coconut', 'beach', 'tropical', 'bali', 'holiday', 'red-flag-tea'], aliases: ['coconut', 'tropical-drink'],
  desc: 'A fresh coconut drink: a fibrous brown husk with the top cut off showing white flesh and coconut water, a striped bendy straw, a little paper cocktail umbrella and a pink hibiscus. Origin at the bottom of the coconut. Holdable: attach to { cast, hand: "holdR" } with at about [0, -.05, .06] (pose lounge_drink brings it to the mouth). For the spit-take put a spray fx at the mouth: { asset: "spray", attach: { cast, hand: "headPt" }, at: [0, -.2, .3], opts: { burst, color: 0xeaf6ff, n: 40 } }.',
  opts: { straw: 'straw stripe colour (0xff5a7a)', umbrella: 'paper umbrella colour (0x3fc1ff); false = none', flower: 'hibiscus colour (0xff4f8a); false = none', size: 'scale (1, about .13 m across)', sip: 'the water level 0..1 (1)' },
  inkWidth: .006,
  build: (o = {}) => {
    const g = g0(), k = o.size ?? 1, R = .065 * k;
    const shell = new THREE.SphereGeometry(R, 24, 16, 0, PI * 2, PI * .22, PI * .78); shell.scale(1, 1.08, 1);
    put(g, shell, toon(0xffffff, { map: huskTex() }), { y: R * 1.02 });
    const rimY = R * 1.02 + Math.cos(PI * .22) * R * 1.08, rimR = Math.sin(PI * .22) * R;
    put(g, G.torus(rimR, R * .07, 24), toon(0xfbf6e8), { y: rimY, rx: PI / 2 });
    put(g, new THREE.CircleGeometry(rimR * .95, 24), toon(0xeaf6ef), { y: rimY - .004 * k * (1 - (o.sip ?? 1)) - .002, rx: -PI / 2, noInk: true });   // coconut water
    // bendy straw with stripes
    const sm = toonGloss(0xffffff, { cut: .9, gloss: .7, map: ctex(16, 128, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = css(o.straw ?? 0xff5a7a); for (let i = 0; i < 8; i++) x.fillRect(0, i * 16, w, 8); }, { key: 'straw' + (o.straw ?? '') }) });
    const sp = [[rimR * .3, rimY - .02 * k, 0], [rimR * .45, rimY + .07 * k, 0], [rimR * .6, rimY + .1 * k, 0], [rimR * .6 + .04 * k, rimY + .115 * k, 0]];
    put(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sp.map((p) => new THREE.Vector3(...p))), 16, .0045 * k, 8, false), sm);
    if (o.umbrella !== false) { const u = group(g, { x: -rimR * .3, y: rimY, rz: .35 }); rod(u, .0018 * k, toon(0xf2e8d0), [0, -.02 * k, 0], [0, .11 * k, 0], 6);
      put(u, G.cone(.045 * k, .028 * k, 12), toon(o.umbrella ?? 0x3fc1ff, { side: THREE.DoubleSide }), { y: .115 * k }); put(u, G.cone(.045 * k, .028 * k, 12), toon(0xffffff), { y: .114 * k, s: [.5, .8, .5] }); }
    if (o.flower !== false) { const f = group(g, { x: rimR * .1, y: rimY - .004, z: rimR * .75, rx: .5 }), pm = toon(o.flower ?? 0xff4f8a);
      for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; put(f, G.sph(.014 * k, 10, 8), pm, { x: Math.cos(a) * .014 * k, z: Math.sin(a) * .014 * k, s: [1, .35, 1.3], ry: -a }); } put(f, G.sph(.005 * k, 8, 6), toon(0xffd23f), { y: .004 }); }
    return selfInk(g, .004);
