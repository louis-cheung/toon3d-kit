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
      x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(gx - 26, gy + 70); x.lineTo(gx, gy + 170); x.lineTo(gx + 26, gy + 70); x.closePath(); x.fill(); x.fillStyle = '#c8283c'; x.beginPath(); x.moveTo(gx - 16, gy + 82); x.lineTo(gx + 16, gy + 82); x.lineTo(gx, gy + 96); x.closePath(); x.fill();
      head(gx, gy, r, (cx, cy, rr, side) => { if (side !== 'front') return; x.fillStyle = '#3a2416'; x.beginPath(); x.moveTo(cx - rr, cy - rr * .1); x.quadraticCurveTo(cx - rr * .9, cy - rr * 1.25, cx + rr * .2, cy - rr * 1.05); x.quadraticCurveTo(cx + rr * 1.05, cy - rr * .9, cx + rr, cy - rr * .15); x.quadraticCurveTo(cx + rr * .4, cy - rr * .62, cx - rr * .2, cy - rr * .48); x.quadraticCurveTo(cx - rr * .7, cy - rr * .4, cx - rr, cy - rr * .1); x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke(); }, eyesHappy); }
    // the bride (young mom): the dress, the veil, curls, a bouquet
    const bx = groom ? w * .38 : w * .5, by = h * .34, r = 80;
    x.fillStyle = 'rgba(255,255,255,.85)'; x.strokeStyle = INK; x.lineWidth = 5; x.beginPath(); x.moveTo(bx - 60, by - 70); x.quadraticCurveTo(bx - 150, by + 120, bx - 120, by + 300); x.lineTo(bx + 120, by + 300); x.quadraticCurveTo(bx + 150, by + 120, bx + 60, by - 70); x.closePath(); x.fill(); x.stroke();   // the veil behind
    x.fillStyle = ivory; x.lineWidth = 8; x.beginPath(); x.moveTo(bx - 60, by + 92); x.quadraticCurveTo(bx - 70, by + 170, bx - 150, by + 360); x.lineTo(bx + 150, by + 360); x.quadraticCurveTo(bx + 70, by + 170, bx + 60, by + 92); x.closePath(); x.fill(); x.stroke();   // skirt
    x.beginPath(); x.ellipse(bx, by + 140, 70, 78, 0, 0, 7); x.fill(); x.stroke();   // bodice
    if (dress === 'vintage') { for (const s of [-1, 1]) { x.beginPath(); x.ellipse(bx + s * 70, by + 92, 34, 30, 0, 0, 7); x.fill(); x.stroke(); }   // puff sleeves
      x.strokeStyle = 'rgba(190,160,110,.8)'; x.lineWidth = 2.5; for (let j = 0; j < 9; j++) for (let i = 0; i < 6; i++) { const cx = bx - 110 + i * 44 + (j % 2) * 22, cy = by + 110 + j * 28; if (Math.abs(cx - bx) > 60 + j * 10) continue; for (let p = 0; p < 5; p++) { const a = p / 5 * PI * 2; x.beginPath(); x.ellipse(cx + Math.cos(a) * 5, cy + Math.sin(a) * 5, 4, 2.2, a, 0, 7); x.stroke(); } }   // lace flowers
      x.fillStyle = '#e9c9a0'; x.strokeStyle = INK; x.lineWidth = 4; x.fillRect(bx - 66, by + 200, 132, 16); x.strokeRect(bx - 66, by + 200, 132, 16); }   // the sash
    x.fillStyle = '#4f9e4a'; for (let i = 0; i < 6; i++) { x.beginPath(); x.ellipse(bx + Math.cos(i) * 30, by + 230 + Math.sin(i) * 14, 20, 9, i, 0, 7); x.fill(); }
    for (const [dx, dy, c] of [[0, 220, '#ffc2cf'], [-22, 228, '#ffffff'], [22, 230, '#ff8fa8'], [-10, 242, '#ffffff'], [12, 244, '#ffc2cf']]) { x.fillStyle = c; x.strokeStyle = INK; x.lineWidth = 3; x.beginPath(); x.arc(bx + dx, by + dy, 15, 0, 7); x.fill(); x.stroke(); }   // the bouquet
    head(bx, by, r, (cx, cy, rr, side) => { x.fillStyle = hair; x.strokeStyle = INK; x.lineWidth = 6;
      if (side === 'back') { for (let i = 0; i < 9; i++) { const a = PI * (.9 + i * .15); x.beginPath(); x.arc(cx + Math.cos(a) * rr * 1.05, cy + Math.sin(a) * rr * .95 + rr * .25, rr * .3, 0, 7); x.fill(); x.stroke(); } return; }
      for (let i = 0; i < 7; i++) { const a = PI * (1.12 + i * .13); x.beginPath(); x.arc(cx + Math.cos(a) * rr * .82, cy + Math.sin(a) * rr * .82, rr * .28, 0, 7); x.fill(); x.stroke(); }
      for (let i = 0; i < 5; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#ffd6de'; x.beginPath(); x.arc(cx - rr * .5 + i * rr * .25, cy - rr * 1.02, rr * .1, 0, 7); x.fill(); x.lineWidth = 3; x.stroke(); } }, eyesHappy);   // curls, a flower comb
    // the years: a warm fade, soft vignette, a few scuffs
    x.fillStyle = `rgba(214,170,110,${fade * .5})`; x.fillRect(0, 0, w, h);
    const v = x.createRadialGradient(w / 2, h / 2, w * .3, w / 2, h / 2, w * .75); v.addColorStop(0, 'rgba(90,50,20,0)'); v.addColorStop(1, `rgba(90,50,20,${.25 + fade * .3})`); x.fillStyle = v; x.fillRect(0, 0, w, h);
    const R = rng(9); x.strokeStyle = 'rgba(255,250,235,.5)'; x.lineWidth = 1.5; for (let i = 0; i < 14; i++) { const px = R() * w, py = R() * h; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (R() - .5) * 40, py + (R() - .5) * 12); x.stroke(); }
    if (o.year) { x.fillStyle = 'rgba(255,170,60,.85)'; x.font = '900 34px Courier New, monospace'; x.textAlign = 'right'; x.fillText(o.year, w - 26, h - 26); }   // the date stamp in the corner
  }, { key: 'portrait' + JSON.stringify([dress, hair, fade, groom, o.year]) });
}
register('wedding-photo', {
  tags: ['photo', 'frame', 'wedding', 'family', 'memory', 'prop', 'red-flag-tea'], aliases: ['framed-photo', 'old-wedding-photo'],
  desc: 'The mom\'s framed old wedding photo, drawn in code: young mom (white bean face, short warm curls, a flower comb, a veil) in the same ivory lace dress with puff sleeves and a champagne sash, holding a bouquet, the young dad beside her in a navy tux; a warm faded studio print with a vignette, scuffs and an orange date stamp, in a carved gold frame with a cream mat. The photo faces +z; origin at the bottom centre of the frame. Holdable: attach to { cast, hand: "holdR" } at [-.17, -.24, .03] with pose hold_photo (both hands hold it up at the chest, picture to the front).',
  opts: { dress: "'vintage' (default: matches bean-fiancee wedding: true) | 'plain' (a simple white gown)", groom: 'false = the bride alone', hair: 'her hair colour (0xa0622e, the mom)', fade: 'how faded 0..1 (.45)', year: "date stamp text (\"'89\"); '' = none", w: 'frame width m (.4)', frame: 'frame colour (0xd8a83a gold)' },
  inkWidth: .008,
  build: (o = {}) => {
    const g = g0(), W = o.w ?? .4, H = W * 1.25, F = W * .09, gold = toonGloss(o.frame ?? 0xd8a83a, { cut: .9, gloss: 1 });
    for (const [x, y, w, h] of [[0, H - F / 2, W, F], [0, F / 2, W, F], [-W / 2 + F / 2, H / 2, F, H], [W / 2 - F / 2, H / 2, F, H]]) put(g, G.rbox(w, h, .03, .008), gold, { x, y });
    for (let i = 0; i < 4; i++) { const sx = i % 2 ? 1 : -1, sy = i < 2 ? 1 : -1; put(g, G.sph(.016, 10, 8), gold, { x: sx * (W / 2 - F / 2), y: H / 2 + sy * (H / 2 - F / 2), z: .016 }); }   // carved corner knobs
    put(g, G.box(W - F * 1.6, H - F * 1.6, .012), toon(0xf4ead2), { y: H / 2, z: -.004 });   // the mat
    put(g, G.plane(W - F * 2.4, H - F * 2.4), toon(0xffffff, { map: portraitTex({ year: "'89", ...o }), emissive: 0x222018 }), { y: H / 2, z: .0035, noInk: true });
    put(g, G.box(W - F, H - F, .008), toon(0x5a3a22), { y: H / 2, z: -.016 });   // the back board
    return selfInk(g, .006);
  },
});

// =====================================================================================================================
// sweat-drops: panic sweat flying off a head
// =====================================================================================================================
let dropT = null;
function dropTex() { if (dropT) return dropT; dropT = ctex(96, 128, (x, w, h) => { x.lineJoin = 'round'; x.fillStyle = '#8fd3ff'; x.strokeStyle = '#241726'; x.lineWidth = 7; x.beginPath(); x.moveTo(w / 2, 8); x.quadraticCurveTo(w - 10, h * .62, w / 2, h - 8); x.quadraticCurveTo(10, h * .62, w / 2, 8); x.fill(); x.stroke();
  x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(w * .38, h * .62, 7, 12, -.3, 0, 7); x.fill(); }, { key: 'sweatdrop' }); return dropT; }
register('sweat-drops', {
  kind: 'fx', tags: ['fx', 'sweat', 'panic', 'nervous', 'reaction', 'red-flag-tea'], aliases: ['panic-sweat', 'sweat'],
  desc: 'Panic sweat: big cartoon drops (blue with an ink outline and a white shine) that pop out round the top of a head from `start` and fly off to the sides, a new one every gap seconds, always facing the camera. Attach to { cast, hand: "headPt" } (at [0, 0, 0]: the head centre). Pairs with the panic face.',
  opts: { start: 'sec it starts (0)', until: 'sec it stops (forever)', gap: 'sec between drops (.22)', size: 'drop height m in head space (.16)', spread: 'radius round the head (.55)' },
  build: (o = {}) => {
    const g = g0(), N = 8, sz = o.size ?? .16, rad = o.spread ?? .55, t0 = o.start ?? 0, t1 = o.until ?? 1e9, gap = o.gap ?? .22, life = gap * 3.2;
    const m = new THREE.MeshBasicMaterial({ map: dropTex(), transparent: true, depthWrite: false, toneMapped: false }), list = [];
    for (let i = 0; i < N; i++) { const q = put(g, new THREE.PlaneGeometry(sz * .75, sz), m, { noInk: true, shadow: false }); q.userData.billboard = true; q.renderOrder = 7; list.push(q); }
    const SIDE = [.95, -.9, .55, -.6, 1.15, -1.1, .75, -.8];
    g.userData.update = (sec) => { for (let i = 0; i < N; i++) { const q = list[i], u = sec - t0; q.visible = false; if (u < 0 || sec > t1) continue;
      const cyc = Math.floor((u - i * gap) / (N * gap)), age = u - i * gap - cyc * N * gap; if (u - i * gap < 0 || age > life) continue;
      const a = SIDE[i], k = age / life, s = Math.min(1, age / .06) * (1 - Math.max(0, k - .75) / .25);
      q.visible = s > .02; q.position.set(Math.sin(a) * rad * (.85 + k * .7), rad * (.55 + Math.cos(a) * .25) + k * .12 - k * k * .5, .08); q.scale.setScalar(Math.max(.05, s)); q.rotation.z = -a * .6; } };
    g.userData.update(t0 + .5); return g;   // a few drops in the air for the build pose (thumbnails); the player sets the real time every frame
  },
});

// =====================================================================================================================
// beach pieces: lounger, umbrella, palm, overwater hut
// =====================================================================================================================
function stripeTex(a, b, n = 8, key = '') { return ctex(256, 64, (x, w, h) => { for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? css(b) : css(a); x.fillRect(i * w / n, 0, w / n + 1, h); } }, { key: 'stripes' + a + b + n + key }); }
register('beach-lounger', {
  tags: ['beach', 'furniture', 'lounger', 'sunbed', 'resort', 'bali', 'red-flag-tea'], aliases: ['sun-lounger', 'sunbed'],
  desc: 'A resort sun lounger: a teak frame on short legs with wheels at the foot, a slatted bed and a backrest raised at the head (-z end), a thick striped cushion. The sitter faces +z with the head end behind. Bed top (cushion) at y .40; a reclined bean (pose lounge) sits with its root at the lounger origin + seat (set spots give it).',
  opts: { cushion: 'stripe colour (0x2fb8c8)', alt: 'second stripe (0xffffff)', wood: 'frame colour (0xb07a48)', recline: 'backrest angle rad (.95)', len: 'length (1.9)' },
  inkWidth: .012,
  build: (o = {}) => {
    const g = g0(), L = o.len ?? 1.9, W = .66, wood = toon(o.wood ?? 0xb07a48), woodD = toon(new THREE.Color(hex(o.wood ?? 0xb07a48)).multiplyScalar(.75).getHex()), BY = .3, ang = o.recline ?? .95;
    const cush = toon(0xffffff, { map: stripeTex(o.cushion ?? 0x2fb8c8, o.alt ?? 0xffffff, 8, 'c') });
    for (const s of [-1, 1]) { put(g, G.box(.06, .07, L), wood, { x: s * (W / 2 - .03), y: BY }); for (const z of [L / 2 - .12, -L / 2 + .12]) put(g, G.box(.06, BY, .06), woodD, { x: s * (W / 2 - .03), y: BY / 2, z }); }
    for (const s of [-1, 1]) put(g, G.cyl(.06, .06, .04, 14), toon(0x2a2430), { x: s * (W / 2 + .02), y: .06, z: L / 2 - .12, rz: PI / 2 });
    for (let i = 0; i < 9; i++) put(g, G.box(W - .1, .02, .07), wood, { y: BY + .04, z: -L / 2 + .55 + i * .14 });   // slats of the flat part
    put(g, G.rbox(W - .06, .09, L - .64, .03), cush, { y: BY + .1, z: .3 });
    // backrest: rises from its hinge toward -z and up
    const br = group(g, { y: BY + .05, z: -L / 2 + .6 }); br.rotation.x = ang;
    for (const s of [-1, 1]) put(br, G.box(.05, .05, .62), wood, { x: s * (W / 2 - .05), z: -.31 });
    put(br, G.rbox(W - .06, .09, .6, .03), cush, { y: .07, z: -.31 });
    put(br, G.rbox(W - .2, .08, .18, .04), toon(0xffffff), { y: .14, z: -.52 });   // a little head pillow
    return g;
  },
});
register('beach-umbrella', {
  tags: ['beach', 'umbrella', 'parasol', 'resort', 'shade', 'bali', 'red-flag-tea'], aliases: ['parasol', 'sun-umbrella'],
  desc: 'A big striped beach umbrella: eight panels alternating two colours, a scalloped fringe, a wooden pole stuck in the sand, a little knob on top, a slight tilt. The canopy flutters a touch. Origin at the foot of the pole.',
  opts: { colors: '[a, b] ([0xff5a4a, 0xfff6e6])', r: 'canopy radius (1.35)', h: 'height (2.3)', tilt: 'lean (rad, .12)' },
  inkWidth: .014,
  build: (o = {}) => {
    const g = g0(), r = o.r ?? 1.35, h = o.h ?? 2.3, [ca, cb] = o.colors || [0xff5a4a, 0xfff6e6], tilt = group(g, { rz: o.tilt ?? .12 });
    put(tilt, G.cyl(.025, .03, h, 10), toon(0xc49a6a), { y: h / 2 });
    const can = group(tilt, { y: h });
    const cone = new THREE.ConeGeometry(r, .42, 8, 1, true); put(can, cone, toon(0xffffff, { map: stripeTex(ca, cb, 8, 'u'), side: THREE.DoubleSide }), { y: .16 });
    for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2; put(can, G.sph(.07, 8, 6), toon(i % 2 ? cb : ca), { x: Math.cos(a) * r * .97, y: -.06, z: Math.sin(a) * r * .97, s: [1, .55, .5], ry: -a, noInk: true }); }   // the fringe: no outline, or it reads as bubbles
    put(can, G.sph(.05, 10, 8), toon(0xc49a6a), { y: .4 });
    timeHook(g, (sec) => { can.rotation.z = Math.sin(sec * 2.1) * .012; can.rotation.x = Math.sin(sec * 1.7 + 1) * .01; });
    return g;
  },
});
function frondGeo(len, wid) {   // one palm frond: a long leaf of zig-zag leaflets, drooping
  const s = new THREE.Shape(); s.moveTo(0, 0); const n = 9;
  for (let i = 1; i <= n; i++) { const t = i / n; s.lineTo(t * len - len * .03, wid * (1 - t * .7) * (i % 2 ? 1.25 : .7)); }
  s.lineTo(len, 0); for (let i = n; i >= 1; i--) { const t = i / n; s.lineTo(t * len - len * .03, -wid * (1 - t * .7) * (i % 2 ? 1.25 : .7)); } s.closePath();
  const geo = new THREE.ShapeGeometry(s, 4); const P = geo.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), t = x / len; P.setXYZ(i, x, -t * t * len * .45, y); }   // droop
  geo.computeVertexNormals(); return geo;
}
register('palm-tree', {
  tags: ['nature', 'tree', 'palm', 'beach', 'tropical', 'bali', 'outdoor', 'red-flag-tea'], aliases: ['palm', 'coconut-palm'],
  desc: 'A leaning coconut palm: a curved trunk of stacked rings (a lighter band on each), a crown of drooping zig-zag fronds in two greens with a lit top, a cluster of coconuts. The fronds sway. Origin at the trunk foot; lean sets which way it curves.',
  opts: { h: 'height (6)', lean: 'how far the top leans along +x (m, 1.4)', ry: 'turn the lean', seed: '', sway: '(1)' },
  inkWidth: .018,
  build: (o = {}) => {
    const g = g0(), h = o.h ?? 6, lean = o.lean ?? 1.4, R = rng(o.seed ?? 2), trunk = group(g, { ry: o.ry ?? 0 }), bark = toon(0x9a6a3e), band = toon(0xc8955a);
    const at = (t) => [lean * t * t, h * t, 0], N = 14;
    for (let i = 0; i < N; i++) { const t0 = i / N, t1 = (i + 1) / N, r = .2 - .08 * t0; const m = put(trunk, G.cyl(r * .92, r, 1, 12), bark); rodTo(m, at(t0), at(t1)); const b = put(trunk, G.torus(r * .97, .022, 14), band); const p = at(t0); b.position.set(...p); b.rotation.x = PI / 2; b.userData.noInk = true; }
    const top = at(1), crown = group(trunk, { x: top[0], y: top[1], z: top[2] });
    const fm = [toon(0x3f9a4a, { side: THREE.DoubleSide }), toon(0x5fb851, { side: THREE.DoubleSide })];
    for (let i = 0; i < 11; i++) { const a = i / 11 * PI * 2 + R() * .3, f = group(crown, { ry: a }); f.rotation.z = .15 + R() * .35; put(f, frondGeo(1.9 + R() * .6, .26), fm[i % 2], { s: [1, 1, 1] }); f.userData.ph = R() * 6; }
    put(crown, G.sph(.22, 12, 10), toon(0x6a8a3a), { y: -.05 });
    for (let i = 0; i < 4; i++) { const a = i / 4 * PI * 2 + .4; put(crown, G.sph(.13, 12, 10), toon(0x6a4a24), { x: Math.cos(a) * .17, y: -.22, z: Math.sin(a) * .17 }); }
    const fr = crown.children.filter((c) => c.isGroup), sway = o.sway ?? 1;
    timeHook(g, (sec) => { crown.rotation.z = Math.sin(sec * .9) * .03 * sway; for (const f of fr) f.rotation.x = Math.sin(sec * 1.6 + f.userData.ph) * .06 * sway; });
    return g;
  },
});
function thatchTex() { return ctex(256, 128, (x, w, h) => { x.fillStyle = '#c99a52'; x.fillRect(0, 0, w, h); const R = rng(4); for (let j = 0; j < 6; j++) { x.fillStyle = 'rgba(90,60,20,.35)'; x.fillRect(0, j * 22 + 18, w, 4); } for (let i = 0; i < 400; i++) { x.strokeStyle = R() < .5 ? 'rgba(110,70,25,.5)' : 'rgba(240,210,140,.5)'; x.lineWidth = 1.5; const px = R() * w, py = R() * h; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (R() - .5) * 3, py + 12); x.stroke(); } }, { key: 'thatch' }); }
register('beach-hut', {
  tags: ['beach', 'hut', 'bungalow', 'overwater', 'villa', 'resort', 'bali', 'tropical', 'red-flag-tea'], aliases: ['overwater-hut', 'water-villa'],
  desc: 'An overwater villa: a wooden bungalow on stilts with a steep thatched roof, a lit doorway and windows, a deck with a ladder into the water and a long boardwalk pier toward -x. Built to be seen far back on the water. Origin at the water line under the hut.',
  opts: { pier: 'boardwalk length (8)', lit: 'window glow (true)' },
  inkWidth: .03,
  build: (o = {}) => {
    const g = g0(), wood = toon(0xa8703e), dark = toon(0x6a4422), thatch = toon(0xffffff, { map: thatchTex() });
    for (const x of [-1.6, 0, 1.6]) for (const z of [-1.4, 1.4]) put(g, G.cyl(.08, .08, 1.6, 8), dark, { x, y: .5, z });
    put(g, G.box(4.6, .14, 3.6), wood, { y: 1.3 });
    put(g, G.box(3.4, 1.9, 2.6), toon(0xe8c890), { y: 2.3, z: -.2 });
    const roof = put(g, new THREE.ConeGeometry(3.0, 2.2, 4, 1), thatch, { y: 4.3, z: -.2, ry: PI / 4, s: [1.15, 1, 1] });
    put(g, G.box(.8, 1.3, .05), glow(o.lit === false ? 0x5a3a22 : 0xffd89a), { y: 2.05, z: 1.12, noInk: true });
    for (const s of [-1, 1]) put(g, G.box(.6, .55, .05), glow(o.lit === false ? 0x6a8aa8 : 0xffe6b0), { x: s * 1.05, y: 2.5, z: 1.12, noInk: true });
    for (let i = 0; i < 9; i++) put(g, G.cyl(.03, .03, .55, 6), wood, { x: -2.2 + i * .55, y: 1.6, z: 1.75 });
    put(g, G.box(4.6, .05, .05), wood, { y: 1.88, z: 1.75 });
    const P = o.pier ?? 8; put(g, G.box(P, .1, .9), wood, { x: -2.3 - P / 2, y: 1.2 }); for (let i = 0; i <= P; i += 2) for (const z of [-.4, .4]) put(g, G.cyl(.05, .05, 1.3, 6), dark, { x: -2.3 - i, y: .55, z });
    return g;
  },
});
