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
  },
});

// =====================================================================================================================
// fork-box: a small cardboard box of plastic forks
// =====================================================================================================================
function forkBoxTex(label, sub) {
  return ctex(512, 320, (x, w, h) => { x.fillStyle = '#c99a62'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(120,80,40,.25)'; for (let i = 0; i < 26; i++) x.fillRect(0, i * 13, w, 2);   // corrugated card
    x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(36, 40, w - 72, h - 80, 18); x.fill(); x.lineWidth = 6; x.strokeStyle = '#2a2233'; x.stroke();
    x.fillStyle = '#e2463b'; x.fillRect(36, 40, w - 72, 46); x.fillStyle = '#ffffff'; x.font = '900 34px Helvetica, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(sub, w / 2, 64);
    x.fillStyle = '#2a2233'; x.font = '900 104px Helvetica, Arial'; x.fillText(label.split('\n')[0], w / 2 + 34, 148, w - 170); x.font = '900 70px Helvetica, Arial'; x.fillText(label.split('\n')[1] || '', w / 2 + 34, 228, w - 170);
    x.save(); x.translate(92, 190); x.rotate(-.2); x.fillStyle = '#2a2233'; x.fillRect(-7, -10, 14, 70); x.fillRect(-20, -54, 40, 46); x.fillStyle = '#ffffff'; for (let i = 0; i < 3; i++) x.fillRect(-12 + i * 10, -54, 4, 26); x.restore();   // a fork icon
  }, { key: 'forkbox' + label + sub });
}
register('fork-box', {
  tags: ['party', 'cutlery', 'fork', 'box', 'wedding', 'cheap', 'joke', 'red-flag-tea'], aliases: ['box-of-forks', 'forks-box'],
  desc: 'A small open cardboard box of white plastic forks: corrugated kraft card, open flaps, a big white label "300 CT / FORKS" with a red VALUE PACK strip and a fork icon on the front (+z), a bunch of forks sticking up out of it at odd angles. Origin at the bottom centre; about 24 x 14 x 13 cm.',
  opts: { label: 'label text, \\n splits two lines ("300 CT\\nFORKS")', sub: 'red strip text ("VALUE PACK")', n: 'forks sticking out (11)', size: 'scale (1)' },
  inkWidth: .006,
  build: (o = {}) => {
    const g = g0(), k = o.size ?? 1, W = .24 * k, D = .14 * k, H = .13 * k, card = toon(0xc99a62), lab = toon(0xffffff, { map: forkBoxTex(o.label ?? '300 CT\nFORKS', o.sub ?? 'VALUE PACK') });
    const box = new THREE.BoxGeometry(W, H, D);
    put(g, box, [card, card, toon(0x3a2a1a), card, lab, card], { y: H / 2 });   // the top face dark: you look into the open box
    for (const [sx, sz, rx, rz, w, d] of [[0, 1, -1, 0, W, .07], [0, -1, 1, 0, W, .07], [1, 0, 0, 1, .07, D], [-1, 0, 0, -1, .07, D]]) {   // open flaps standing up and out (never over the label)
      const f = group(g, { x: sx * W / 2, y: H, z: sz * D / 2, rx: rx * .95, rz: rz * .95 }); put(f, G.box(w, .004, d), card, { x: sx * w / 2, z: sz * d / 2 }); }
    const fork = mergeGeometries([new THREE.BoxGeometry(.012, .004, .1).translate(0, 0, -.03), new THREE.BoxGeometry(.022, .004, .03).translate(0, 0, .03),
      ...[0, 1, 2, 3].map((i) => new THREE.BoxGeometry(.0035, .004, .03).translate(-.0085 + i * .0057, 0, .058))].map((p) => p.toNonIndexed()));
    const R = rng(5), fm = toonGloss(0xffffff, { cut: .9, gloss: .8 }), N = o.n ?? 11;
    for (let i = 0; i < N; i++) { const f = put(g, fork, fm, { x: (R() - .5) * W * .75, y: H - .02 * k + R() * .03 * k, z: (R() - .5) * D * .6, s: k });
      f.rotation.set(-PI / 2 + (R() - .5) * .9, R() * PI * 2, (R() - .5) * .5); f.rotateX(0); }
    selfInk(g, .004);
    return g;
  },
});

// =====================================================================================================================
// wedding-photo: the mom's framed old wedding photo (young mom in the same lace dress), drawn in code
// =====================================================================================================================
function portraitTex(o) {
  const dress = o.dress ?? 'vintage', hair = css(o.hair ?? 0xa0622e), fade = o.fade ?? .45, groom = o.groom !== false;
  return ctex(512, 640, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#9fb8d0'); g.addColorStop(1, '#d8c8b0'); x.fillStyle = g; x.fillRect(0, 0, w, h);   // a studio backdrop
    x.fillStyle = 'rgba(255,255,255,.25)'; x.beginPath(); x.ellipse(w / 2, h * .4, w * .42, h * .36, 0, 0, 7); x.fill();
    const INK = '#2a1e24', ivory = dress === 'vintage' ? '#fbf3e3' : '#ffffff';
    const head = (cx, cy, r, hairFn, face) => { if (hairFn) hairFn(cx, cy, r, 'back'); x.fillStyle = '#ffffff'; x.lineWidth = 9; x.strokeStyle = INK; x.beginPath(); x.ellipse(cx, cy, r, r * 1.04, 0, 0, 7); x.fill(); x.stroke(); if (hairFn) hairFn(cx, cy, r, 'front'); face(cx, cy, r); };
    const eyesHappy = (cx, cy, r) => { x.lineWidth = 7; x.strokeStyle = INK; for (const s of [-1, 1]) { x.beginPath(); x.arc(cx + s * r * .34, cy + r * .02, r * .14, PI * 1.15, PI * 1.85); x.stroke(); }
      x.beginPath(); x.moveTo(cx - r * .26, cy + r * .32); x.quadraticCurveTo(cx, cy + r * .58, cx + r * .26, cy + r * .32); x.stroke(); x.fillStyle = 'rgba(255,140,170,.6)'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(cx + s * r * .5, cy + r * .3, r * .12, r * .07, 0, 0, 7); x.fill(); } };
    // the groom (young dad): navy tux, dark swoop, a little behind
    if (groom) { const gx = w * .7, gy = h * .36, r = 74;
      x.fillStyle = '#26304e'; x.strokeStyle = INK; x.lineWidth = 8; x.beginPath(); x.ellipse(gx, gy + 190, 92, 130, 0, 0, 7); x.fill(); x.stroke();
