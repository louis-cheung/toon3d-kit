// Rich System Ep 5 "Mom's Setup" (2026-11-15): a wet night street full of neon, for the bike ride home (row 17).
// Layout (1 unit = 1 m). The road runs along x and is dressed from x -36 to 36 (72 m), so a camera can track a bike for 40 m+.
//   Far side: shopfronts with neon along z -10 (sidewalk z -10..-6.6, kerb at -6.6). Road z -6.6..3 (two lanes, dashes at z -1.8).
//   Near side: kerb at z 3, sidewalk to z 6.6, shopfronts along z 6.6 facing the road (seen in wide and reverse shots).
//   The bike lane is z .6 (spots lane, laneStart x -20, laneEnd x 20). The track camera stands on the near sidewalk at z 5.6, bike height.
//   Near-kerb posts (parking meters, lamp posts, a hydrant, planters) at z 3.3 sweep through the foreground of a track shot.
// The road is a real planar mirror (engine/props/ep05.js planarReflector), smeared down and rippled with puddle patches, so every
// neon sign, lamp and the bike itself reflect on the wet road. Lamp beams, puddles, a steaming manhole, festoon lights across the street.
import { THREE, toon, toonGloss, glow, G, put, group, ctex, rng, pointLight, lightBeam, lightPool, timeHook } from '../core.js';
import { register, raw } from '../registry.js';
import { planarReflector } from '../props/ep05.js';

const X0 = -36, X1 = 36, LEN = X1 - X0;
const FAR = -10, KERB_F = -6.6, KERB_N = 3, NEAR = 6.6, LANE = .6;

// ---------- textures ----------
const roadTex = () => ctex(1024, 256, (x, w, h) => {   // u = x (along the road, 12 m per tile), v = z (road width 9.6 m)
  x.fillStyle = '#23254a'; x.fillRect(0, 0, w, h); const r = rng(8);
  for (let i = 0; i < 900; i++) { x.fillStyle = r() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,30,.12)'; x.fillRect(r() * w, r() * h, 2 + r() * 3, 2 + r() * 3); }
  const dz = (-1.8 - KERB_F) / (KERB_N - KERB_F) * h; x.fillStyle = '#e8d070'; for (let i = 0; i < 4; i++) x.fillRect(i * 256 + 30, dz - 5, 150, 10);   // centre dashes
  x.fillStyle = 'rgba(232,232,240,.7)'; x.fillRect(0, h - 10, w, 5); x.fillRect(0, 5, w, 5);   // edge lines
  x.strokeStyle = 'rgba(10,10,30,.45)'; x.lineWidth = 3; for (let i = 0; i < 6; i++) { x.beginPath(); let px = r() * w, py = r() * h; x.moveTo(px, py); for (let k = 0; k < 5; k++) { px += (r() - .5) * 80; py += (r() - .5) * 30; x.lineTo(px, py); } x.stroke(); }   // cracks
}, { key: 'nsRoad', repeat: [LEN / 12, 1] });
const walkTex = () => ctex(256, 256, (x, w) => { x.fillStyle = '#4a4a78'; x.fillRect(0, 0, w, w); x.strokeStyle = '#363660'; x.lineWidth = 5; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * w / 4, 0); x.lineTo(i * w / 4, w); x.stroke(); x.beginPath(); x.moveTo(0, i * w / 4); x.lineTo(w, i * w / 4); x.stroke(); }
  const r = rng(4); x.fillStyle = 'rgba(255,255,255,.07)'; for (let i = 0; i < 30; i++) { x.beginPath(); x.arc(r() * w, r() * w, 2 + r() * 4, 0, 7); x.fill(); } }, { key: 'nsWalk', repeat: [LEN / 2, 2] });
const puddleMask = () => ctex(1024, 128, (x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); const r = rng(31);   // white = a puddle (full mirror), black = damp road (maskLo)
  for (let i = 0; i < 46; i++) { const cx = r() * w, cy = r() * h, rx = 10 + r() * 34, ry = 4 + r() * 12; const gr = x.createRadialGradient(cx, cy, 1, cx, cy, rx); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.7, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.fill(); }
  x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(0, h * .02, w, h * .1); x.fillRect(0, h * .88, w, h * .1); }, { key: 'nsMask' });   // the gutters are wetter
const skyTex = () => ctex(1024, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0e1240'); g.addColorStop(.55, '#2a1f6a'); g.addColorStop(.85, '#6a2a7e'); g.addColorStop(1, '#a04a8a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  const r = rng(5); x.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { x.globalAlpha = .25 + r() * .5; x.fillRect(r() * w, r() * h * .45, 2, 2); } x.globalAlpha = 1;
  for (let i = 0; i < 18; i++) { const bw = 40 + r() * 70, bh = 90 + r() * 200, bx = i * 58 - 10; x.fillStyle = i % 2 ? '#1c1648' : '#241c58'; x.fillRect(bx, h - bh, bw, bh); for (let j = 0; j < 18; j++) if (r() < .4) { x.fillStyle = r() < .6 ? '#ffd890' : r() < .5 ? '#ff7ad0' : '#7fe3ff'; x.fillRect(bx + 6 + (j % 3) * 12, h - bh + 10 + Math.floor(j / 3) * 18, 6, 9); } }
}, { key: 'nsSky' });
const winTex = (seed, base) => ctex(256, 512, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); const r = rng(seed);
  for (let j = 0; j < 6; j++) for (let i = 0; i < 3; i++) { const lit = r(); x.fillStyle = lit < .45 ? '#ffd890' : lit < .6 ? '#ff9ad8' : lit < .7 ? '#8fe8ff' : '#1a1640'; x.fillRect(20 + i * 80, 24 + j * 82, 56, 58);
    if (lit < .7) { x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(20 + i * 80 + 26, 24 + j * 82, 4, 58); if (r() < .3) { x.fillStyle = 'rgba(40,20,60,.6)'; x.fillRect(20 + i * 80, 24 + j * 82, 56, 18); } } x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(16 + i * 80, 84 + j * 82, 64, 4); }
  x.fillStyle = 'rgba(0,0,0,.15)'; for (let i = 0; i < 12; i++) x.fillRect(r() * w, r() * h, 2, 30); }, { key: 'nsWin' + seed + base });
const shopTex = (seed, tint) => ctex(512, 256, (x, w, h) => {   // a lit shop interior seen through the glass
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, tint); g.addColorStop(1, '#fff2d0'); x.fillStyle = g; x.fillRect(0, 0, w, h); const r = rng(seed);
  for (let i = 0; i < 3; i++) { x.fillStyle = 'rgba(60,30,80,.35)'; x.fillRect(20 + i * 170, 40, 140, 10); x.fillRect(20 + i * 170, 100, 140, 10); for (let k = 0; k < 7; k++) { x.fillStyle = ['#e2463b', '#3c7be0', '#f5c84a', '#7bbf5a', '#e86aa0'][(k + i) % 5]; x.fillRect(26 + i * 170 + k * 19, 16 + (k % 2) * 4, 14, 24); x.fillRect(26 + i * 170 + k * 19, 76, 14, 24); } }
  for (let i = 0; i < 2; i++) { const cx = 120 + r() * 300; x.fillStyle = 'rgba(40,30,70,.55)'; x.beginPath(); x.arc(cx, 160, 26, 0, 7); x.fill(); x.fillRect(cx - 24, 186, 48, 70); }   // shoppers' silhouettes
  x.fillStyle = 'rgba(80,50,90,.4)'; x.fillRect(0, 210, w, 46);
}, { key: 'nsShop' + seed + tint });
/** A neon sign texture: rounded dark board (or none), coloured tube text with a soft halo and a hot core. */
function neonTex(text, col, halo, { board = true, vertical = false, font = 'Helvetica, Arial', w = 1024, h = 256, border = null } = {}) {
  return ctex(w, h, (x) => {
    if (board) { x.fillStyle = 'rgba(20,12,40,.92)'; x.beginPath(); x.roundRect(8, 8, w - 16, h - 16, 26); x.fill(); }
    if (border) { x.strokeStyle = border; x.lineWidth = 10; x.shadowColor = border; x.shadowBlur = 24; x.beginPath(); x.roundRect(22, 22, w - 44, h - 44, 20); x.stroke(); x.shadowBlur = 0; x.lineWidth = 3; x.strokeStyle = '#fff6f0'; x.stroke(); }
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    const lines = vertical ? text.split('') : [text], n = lines.length, px = vertical ? Math.min(w * .7, (h - 60) / n * .86) : Math.min(h * .55, (w - 80) / (text.length * .62));
    x.font = `900 ${px}px ${font}`;
    lines.forEach((t, i) => { const cy = vertical ? 30 + (i + .5) * (h - 60) / n : h / 2 + 4;
      x.shadowColor = halo; x.shadowBlur = px * .8; x.fillStyle = col; x.fillText(t, w / 2, cy); x.shadowBlur = px * .3; x.fillText(t, w / 2, cy); x.shadowBlur = 0;
      x.lineWidth = px * .06; x.strokeStyle = '#fff8f0'; x.strokeText(t, w / 2, cy); x.fillStyle = col; x.globalAlpha = .55; x.fillText(t, w / 2, cy); x.globalAlpha = 1; });
  }, { key: 'nsNeon' + text + col + vertical + board + w + h });
}
const awningTex = (a, b) => ctex(256, 64, (x, w, h) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? a : b; x.fillRect(i * w / 8, 0, w / 8, h); } }, { key: 'nsAwn' + a + b });

// ---------- the shops ----------
const SHOPS = [   // [name, neon colour, halo, facade colour, shop tint, kind]
  ['LUCKY NOODLE', '#ff4f9a', '#ff9ad0', '#3a2470', '#ffd0a0', 'blade'],
  ['KARAOKE', '#5af0ff', '#9ff6ff', '#22306e', '#e0c8ff', 'flat'],
  ['HOTEL LUNA', '#ffd34a', '#ffe9a0', '#4a1f5e', '#ffe0b0', 'tall'],
  ['24H LAUNDRY', '#7dff9a', '#c0ffd0', '#1f3a5e', '#d8f4ff', 'flat'],
  ['DUMPLINGS', '#ff7a3a', '#ffb88a', '#5a2440', '#ffd8a8', 'blade'],
  ['ARCADE', '#c07aff', '#e0b8ff', '#26245e', '#ffc8f0', 'flat'],
  ['BAR', '#ff3a5a', '#ff9aa8', '#3a1a4a', '#ffb898', 'tall'],
  ['DONUTS', '#ff8ad8', '#ffc8ee', '#2a3a6e', '#fff0c8', 'flat'],
  ['PIZZA', '#ffd34a', '#ffe9a0', '#5a2a3a', '#ffd0a0', 'blade'],
  ['TATTOO', '#5af0ff', '#9ff6ff', '#2a1a52', '#d0c0ff', 'flat'],
  ['NOODLE BAR', '#ff4f9a', '#ff9ad0', '#1f2e62', '#ffe0b8', 'tall'],
];
function shopFront(g, x, side, i, anims, { detail = true } = {}) {   // side -1 = far (faces +z), +1 = near (faces -z)
  const [name, col, halo, fac, tint, kind] = SHOPS[i % SHOPS.length], r = rng(i * 7 + (side > 0 ? 50 : 3));
  const W = 6.4, Hh = 7 + Math.floor(r() * 4) * 2.2, z0 = side < 0 ? FAR : NEAR, f = group(g, { x, z: z0, ry: side < 0 ? 0 : Math.PI });   // local: facade face at z 0, the street at +z
  put(f, G.box(W, Hh, 1.0), toon(fac), { y: Hh / 2, z: -.5 });
  put(f, G.box(W + .1, .3, 1.1), toon(0x1a1438), { y: Hh + .15, z: -.5 });   // cornice
  put(f, G.plane(W - .6, Hh - 4.4), toon(0xffffff, { map: winTex(i * 3 + (side > 0 ? 9 : 1), fac === '#3a2470' ? '#2c1c5a' : '#1e2050') }), { y: 4.0 + (Hh - 4.4) / 2, z: .01, noInk: true });
  // ground floor: the lit shop window, a door, a stall riser
  const shop = put(f, G.plane(W - 2.2, 2.3), new THREE.MeshBasicMaterial({ map: shopTex(i, tint), toneMapped: false, color: 0xe8e0ff }), { x: -.6, y: 1.55, z: .02, noInk: true, shadow: false });
  for (const [w, h, xx, y] of [[W - 2.0, .1, -.6, 2.75], [W - 2.0, .1, -.6, .38], [.1, 2.4, -.6 - (W - 2.2) / 2, 1.55], [.1, 2.4, -.6 + (W - 2.2) / 2, 1.55], [.06, 2.3, -.6, 1.55]]) put(f, G.box(w, h, .12), toon(0x16122e), { x: xx, y, z: .05 });
  put(f, G.plane(1.0, 2.2), glow(0xffd8a8), { x: W / 2 - .85, y: 1.1, z: .02, noInk: true, shadow: false }); put(f, G.box(1.15, .1, .14), toon(0x16122e), { x: W / 2 - .85, y: 2.25, z: .05 });
  put(f, G.box(W, .36, .1), toon(0x2a2050), { y: .18, z: .05 });
  // awning on some
  if (r() < .6) { const aw = group(f, { y: 3.0, z: .1 }); put(aw, G.box(W - 1.6, .05, 1.1), toon(0xffffff, { map: awningTex(['#e2463b', '#2f8f86', '#7a3ab0', '#f0b43a'][i % 4], '#f6ecd8') }), { x: -.6, z: .5, rx: .42 }); }
  // the neon: a flat board over the shop, a vertical blade sticking out, or a tall vertical sign up the facade
  const nm = (tex, o = {}) => { const m = new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: false }); m.userData = { neon: true }; return m; };
  const signs = [];
  const flat = put(f, G.plane(W - 1.0, 1.1), nm(neonTex(name, col, halo, { border: halo })), { y: 3.75, z: .12, noInk: true, shadow: false }); signs.push(flat);
  if (kind === 'blade') { const b = group(f, { x: W / 2 - .4, y: 6.0, z: .9 }); put(b, G.box(.12, 3.2, 1.3), toon(0x16122e), {}); for (const s of [-1, 1]) signs.push(put(b, G.plane(1.2, 3.1), nm(neonTex(name.split(' ')[0], col, halo, { vertical: true, w: 256, h: 768, border: halo })), { x: s * .065, ry: s * Math.PI / 2, noInk: true, shadow: false })); tubes(b, 0, 1.6, 0, .06, 1.3); }
  if (kind === 'tall') signs.push(put(f, G.plane(1.3, Math.min(Hh - 5, 5.5)), nm(neonTex(name.replace(' ', ''), col, halo, { vertical: true, w: 256, h: 1024, border: halo })), { x: -W / 2 + 1.0, y: 4.6 + Math.min(Hh - 5, 5.5) / 2, z: .14, noInk: true, shadow: false }));
  // little extras: a neon OPEN, an AC unit, a fire escape on tall ones
  if (r() < .7) { const o = put(f, G.plane(.9, .4), nm(neonTex('OPEN', '#ff4f6a', '#ff9aa8', { w: 256, h: 112 })), { x: -.6 + (W - 2.2) / 2 - .6, y: 2.3, z: .04, noInk: true, shadow: false }); signs.push(o); const ph = r() * 9; anims.push((sec) => { o.material.opacity = Math.sin(sec * 7 + ph) > -.75 || Math.sin(sec * 23 + ph) > 0 ? 1 : .25; }); }
  for (let k = 0; k < 2; k++) if (r() < .5) { put(f, G.box(.7, .45, .4), toon(0xb8bcd0), { x: -W / 2 + 1 + r() * (W - 2), y: 4.6 + k * 2.2, z: .2 }); }
  if (Hh > 9 && detail) { const fe = group(f, { x: 1.2, z: .5 }); for (let k = 0; k < 3; k++) { put(fe, G.box(1.8, .04, .7), toon(0x2a2440), { y: 4.4 + k * 2.2 }); put(fe, G.box(1.8, .04, .04), toon(0x2a2440), { y: 5.2 + k * 2.2, z: .33 }); for (let j = 0; j < 7; j++) put(fe, G.box(.02, .8, .02), toon(0x2a2440), { x: -.85 + j * .28, y: 4.8 + k * 2.2, z: .33, noInk: true }); } }
  // a coloured glow pool on the sidewalk under the sign
  g.add(lightPool({ at: [x, .157, z0 + (side < 0 ? 1.4 : -1.4)], r: 2.2, sx: 1.4, sz: .6, color: parseInt(col.slice(1), 16), strength: .32 }));
  return signs;
}
function tubes(b, x, y, z, r, len) { put(b, G.cyl(r * .3, r * .3, len, 6), toon(0x16122e), { x, y, z: z - len / 2, rx: Math.PI / 2 }); }

register('neon-street', {
  kind: 'set', tags: ['street', 'city', 'night', 'neon', 'wet', 'rain', 'road', 'bike', 'exterior', 'reflection', 'rich-system', 'ep05'], aliases: ['wet-neon-street', 'night-city-street'],
  desc: 'A wet night city street full of made-up neon (LUCKY NOODLE, KARAOKE, HOTEL LUNA, 24H LAUNDRY, DUMPLINGS, ARCADE, BAR, DONUTS, PIZZA, TATTOO, NOODLE BAR). The road runs along x, dressed from x -36 to 36 (72 m, enough for a 40 m bike track). Far shopfronts along z -10 (lit shop windows, awnings, flat neon boards, vertical blade signs and tall vertical signs, fire escapes, lit upper windows), far sidewalk z -10..-6.6, the road z -6.6..3 (two lanes, yellow centre dashes at z -1.8), near sidewalk z 3..6.6, near shopfronts along z 6.6 facing the road. ' +
    'The road is a REAL mirror (planarReflector): every sign, lamp, car and the bike reflect on it, smeared downward and rippling, brighter in puddles and the gutters. Street lamps every 12 m on both kerbs with visible beams and pools; festoon lights strung across the street; parked cars on the far kerb; a steaming manhole; near-kerb posts (parking meters, a hydrant, low flower boxes, bins, lamp posts) that sweep through the foreground of a track shot; a skyline and a purple night sky. A couple of neon OPEN signs flicker. Stage the action in the near lane z .6 (spot lane). ' +
    'Cameras: track (side-on at bike height from the near sidewalk, z 5.6, looking at the lane: animate it along x with a from/to pair, e.g. from {pos:[-8, 1.05, 5.6], look:[-8, .95, .6]} to {pos:[8, ...], look:[8, ...]}), trackLow (same, lower, more road and reflection), wide (high, down the street from the -x end), front (in the lane ahead, the bike rides at the lens), low (at road level across the wet road), main = track at x 0. Spots: lane (x 0 in the bike lane), laneStart [-20, 0, .6], laneEnd [20, 0, .6], walkFar1..4 (far sidewalk), walkNear1..3 (near sidewalk), crossing.',
  opts: { reflect: 'false = no real road mirror (cheaper; the painted puddles stay)', wet: 'mirror strength (.55)', cars: 'false = no parked cars', festoon: 'false = no lights across the street', steam: 'false = no manhole steam' },
  build: ({ reflect = true, wet = .85, cars = true, festoon = true, steam = true } = {}) => {
    const g = new THREE.Group(), anims = [];
    // ground: road, kerbs, sidewalks
    put(g, G.plane(LEN + 20, KERB_N - KERB_F), toon(0xffffff, { map: roadTex() }), { rx: -Math.PI / 2, z: (KERB_N + KERB_F) / 2, noInk: true, shadow: false }).receiveShadow = true;
    for (const [z0, z1] of [[FAR, KERB_F], [KERB_N, NEAR]]) put(g, G.box(LEN + 20, .15, z1 - z0), toon(0xffffff, { map: walkTex() }), { y: .075, z: (z0 + z1) / 2 });
    for (const z of [KERB_F, KERB_N]) put(g, G.box(LEN + 20, .16, .18), toon(0x8a88b0), { y: .08, z: z + (z > 0 ? .09 : -.09) });
    // crosswalk at x 10
    for (let i = 0; i < 9; i++) put(g, G.plane(.5, 3), toon(0xe8e8f4, { transparent: true, opacity: .8 }), { x: 10 + (i % 2) * 0, z: KERB_F + .6 + i * 1.05, rx: -Math.PI / 2, rz: Math.PI / 2, y: .004, noInk: true, shadow: false });
    // the mirror on the road
    if (reflect) { const rf = planarReflector(LEN + 20, KERB_N - KERB_F, { opacity: wet, ripple: .0035, smear: .06, fres: .5, mask: puddleMask(), maskLo: .65, res: .5 }); rf.position.set(0, .003, (KERB_N + KERB_F) / 2); g.add(rf); }
    // painted puddle glints on the sidewalks (no mirror there)
    { const r = rng(14); for (let i = 0; i < 26; i++) { const z = r() < .5 ? FAR + 1 + r() * 2.4 : KERB_N + .8 + r() * 2.4; put(g, G.plane(.8 + r() * 1.6, .3 + r() * .5), new THREE.MeshBasicMaterial({ color: [0xff7ad0, 0x7fe3ff, 0xffd890, 0xc8b0ff][i % 4], transparent: true, opacity: .22, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }), { x: X0 + r() * LEN, y: .153, z, rx: -Math.PI / 2, noInk: true, shadow: false }); } }
    // shopfronts both sides
    const signs = [];
    for (let k = 0; k < 11; k++) { const x = X0 + 3.2 + k * 6.6; signs.push(...shopFront(g, x, -1, k, anims)); signs.push(...shopFront(g, x + 1.5, 1, k + 4, anims, { detail: false })); }
    // backdrop: skyline + sky behind both rows (shots look either way), buildings past the ends
    { const sk = raw('skyline', { n: 24, seed: 33, spread: 120, base: '#2a2266', minH: 8, maxH: 20, dim: .8 }); sk.position.set(0, 0, -30); g.add(sk); const sk2 = raw('skyline', { n: 20, seed: 12, spread: 120, base: '#2a2266', minH: 8, maxH: 20, dim: .8 }); sk2.position.set(0, 0, 28); sk2.rotation.y = Math.PI; g.add(sk2); }
    put(g, G.plane(260, 70), new THREE.MeshBasicMaterial({ map: skyTex(), toneMapped: false, fog: false }), { y: 26, z: -70, noInk: true, shadow: false });
    put(g, G.plane(260, 70), new THREE.MeshBasicMaterial({ map: skyTex(), toneMapped: false, fog: false }), { y: 26, z: 70, ry: Math.PI, noInk: true, shadow: false });
    for (const s of [-1, 1]) for (const [z, w] of [[FAR - 4, 8], [NEAR + 4, 8]]) put(g, G.box(10, 16, w), toon(0x241c58), { x: s * (X1 + 9), y: 8, z });
    // street lamps on both kerbs, heads over the road, beams and pools
    for (let k = 0; k < 7; k++) for (const side of [-1, 1]) { const x = X0 + 4 + k * 12 + (side > 0 ? 6 : 0), kz = side < 0 ? KERB_F - .45 : KERB_N + .45;
      const l = raw('street-lamp', { h: 4.6 }); l.position.set(x, .15, kz); l.rotation.y = side < 0 ? -Math.PI / 2 : Math.PI / 2; g.add(l);
      const hz = kz + (side < 0 ? .7 : -.7); g.add(lightBeam({ from: [x, 4.5, hz], to: [x, .02, hz + (side < 0 ? .8 : -.8)], r0: .18, r1: 1.5, color: 0xffd8a0, strength: .16, dust: 18, seed: k * 3 + side, ends: [.02, .25] }));
      g.add(lightPool({ at: [x, .012, hz + (side < 0 ? .8 : -.8)], r: 1.7, color: 0xffd090, strength: .32 })); }
    // near-kerb posts that pass in front of the track camera: parking meters, a hydrant, planters with small trees, a bin
    { const r = rng(41); for (let x = X0 + 2; x < X1; x += 3.4 + r() * 2.4) { const k = r(), z = KERB_N + .35;
      if (k < .4) { const m = group(g, { x, y: .15, z }); put(m, G.cyl(.04, .04, 1.1, 10), toon(0x5a5e78), { y: .55 }); put(m, G.rbox(.18, .3, .14, .04), toonGloss(0x9aa0b8, { cut: .9 }), { y: 1.2 }); put(m, G.plane(.1, .08), glow(0x7fffb0), { y: 1.25, z: .072, noInk: true }); }
      else if (k < .55) { const h = group(g, { x, y: .15, z }); put(h, G.cyl(.13, .15, .55, 14), toonGloss(0xd8342a, { cut: .9 }), { y: .28 }); put(h, G.sph(.13, 12, 8), toonGloss(0xd8342a), { y: .56 }); }
      else if (k < .8) { const p = group(g, { x, y: .15, z: z + .15 }); put(p, G.box(1.1, .22, .45), toon(0x3a3a6a), { y: .11 }); const fr = rng(Math.round(x * 3) + 99); for (let j = 0; j < 9; j++) { put(p, G.sph(.07, 8, 6), toon(0x3f8a55), { x: -.45 + j * .11, y: .26, z: (fr() - .5) * .2, noInk: true }); put(p, G.sph(.045, 8, 6), toon([0xff7ad0, 0xf5c84a, 0xfbfaf4][j % 3]), { x: -.45 + j * .11, y: .31, z: (fr() - .5) * .2, noInk: true }); } }   // a low flower box (a tall plant here blocked the track camera)
      else { const b = group(g, { x, y: .15, z }); put(b, G.cyl(.25, .22, .8, 16), toon(0x2f6a5a), { y: .4 }); put(b, G.cyl(.27, .27, .06, 16), toon(0x22504a), { y: .82 }); } } }
    // parked cars on the far kerb (and two at the ends of the near kerb), tail lights glowing
    if (cars) for (const [x, z, c, ry] of [[-26, -5.5, 0x3a7be0, 0], [-13, -5.5, 0xe2463b, 0], [3, -5.5, 0xf5c84a, Math.PI], [17, -5.5, 0x7a3ab0, 0], [29, -5.5, 0x2f8f86, Math.PI], [-31, 2.0, 0xf2a6b3, Math.PI], [31, 2.0, 0x3c7be0, 0]]) {
      const car = raw('car', { color: c }); car.position.set(x, 0, z); car.rotation.y = ry; car.scale.setScalar(1.4); g.add(car);
      const back = ry === 0 ? -1 : 1; for (const s of [-1, 1]) put(g, G.box(.04, .12, .2), glow(0xff3a4a), { x: x + back * 1.36, y: .64, z: z + s * .38, noInk: true }); }
    // festoon lights across the street
    if (festoon) for (const x of [-22, -6, 8, 24]) { const s = raw('string-lights', { points: [[0, 6.2, FAR + .4], [0, 6.0, NEAR - .4]], sag: .5, spacing: .55, size: .06, halo: .45, color: [0xffd38a, 0xff9ad0, 0x9ff6ff, 0xffd38a][(x + 22) / 16 % 4 | 0] }); s.position.x = x; g.add(s); }
    // a manhole with steam, a noodle cart, bins and bags on the far sidewalk
    { put(g, G.cyl(.4, .4, .01, 24), toon(0x3a3a5a), { x: -3, y: .006, z: -3.4, noInk: true }); if (steam) { const st = raw('steam', { h: .9, n: 4 }); st.position.set(-3, 0, -3.4); st.scale.setScalar(1.3); g.add(st); } }
    { const cart = group(g, { x: -8.5, y: .15, z: FAR + 1.6 }); put(cart, G.box(1.6, .9, .7), toon(0xe2463b), { y: .65 }); put(cart, G.box(1.8, .06, .9), toon(0xf6ecd8), { y: 1.13 }); for (const s of [-1, 1]) put(cart, G.cyl(.04, .04, 1.2, 8), toon(0x2a2440), { x: s * .8, y: 1.7 });
      put(cart, G.box(1.9, .08, 1.0), toon(0xffffff, { map: awningTex('#f0b43a', '#e2463b') }), { y: 2.32 }); for (const s of [-1, 1]) put(cart, G.cyl(.25, .25, .1, 12), toon(0x2a2440), { x: s * .55, y: .2, z: .38, rx: Math.PI / 2 });
      const lan = put(cart, G.sph(.16, 14, 10), glow(0xff5a4a), { x: .7, y: 2.0, z: .4, s: [1, 1.3, 1], noInk: true }); lan.userData.practical = true; const st = raw('steam', { h: .4, n: 3 }); st.position.set(-.3, 1.2, 0); cart.add(st); }
    for (const x of [6.5, 21, -19]) { put(g, G.cyl(.28, .25, .9, 14), toon(0x3a4a7a), { x, y: .6, z: FAR + .6 }); for (let i = 0; i < 3; i++) put(g, G.sph(.26, 10, 8), toon(0x2a2440), { x: x + .5 + i * .3, y: .38, z: FAR + .7 + (i % 2) * .25, s: [1, .8, 1] }); }
    { const vm = group(g, { x: 14.2, y: .15, z: FAR + .5 }); put(vm, G.box(1.0, 1.9, .8), toon(0xe2463b), { y: .95 }); put(vm, G.plane(.8, 1.2), glow(0xc8f0ff), { y: 1.15, z: .41, noInk: true }); for (let i = 0; i < 12; i++) put(vm, G.box(.12, .14, .02), toon([0xf5c84a, 0x3c7be0, 0x7bbf5a, 0xe86aa0][i % 4]), { x: -.27 + (i % 4) * .18, y: .7 + Math.floor(i / 4) * .3, z: .42, noInk: true }); }
    // neon spill along the bike lane: coloured pools on the wet road every ~5 m, so the rider passes through pink, cyan, gold
    const SPILL = [0xff4f9a, 0x5af0ff, 0xffd34a, 0xc07aff, 0xff7a3a, 0x7dff9a];
    for (let i = 0; i < 10; i++) { const x = -22.5 + i * 5; g.add(lightPool({ at: [x, .006, LANE - .4], r: 2.4, sx: 1.2, sz: 1.3, color: SPILL[i % 6], strength: .3 })); }
    timeHook(g, (sec) => anims.forEach((f) => f(sec)));
    const lights = [(s) => pointLight(s, -6, 4.2, -5.6, 0xffd8a0, 8, 10), (s) => pointLight(s, 6, 4.2, 2.6, 0xffd8a0, 8, 10), (s) => pointLight(s, 0, 3.4, -8.4, 0xff6ac0, 10, 12), (s) => pointLight(s, 12, 3.4, -8.4, 0x6ae8ff, 8, 12), (s) => pointLight(s, -12, 3.4, -8.4, 0xffd34a, 7, 12),
      (s) => pointLight(s, -18, 2.4, -1.5, 0xff4f9a, 7, 7), (s) => pointLight(s, -9, 2.4, -1.5, 0x5af0ff, 7, 7), (s) => pointLight(s, 4, 2.4, -1.5, 0xff4f9a, 7, 7), (s) => pointLight(s, 18, 2.4, -1.5, 0x5af0ff, 7, 7)];   // neon spill on the rider
    const T = (x, y = 1.05, z = 5.6, fov = 46) => ({ pos: [x, y, z], look: [x, y - .1, LANE], fov });
    return { root: g, shadowSize: 18, lights, fog: [0x3a2a7a, 26, 90],
      light: { base: 'night', hemi: [0xc0b0ff, 0x3a2266, 1.15], sun: [0xb8b0ff, 1.2, [-6, 12, 8]], fill: [0xff9ad8, .45], sky: [[0, '#0e1240'], [.6, '#2a1f6a'], [1, '#6a2a7e']] },
      cameras: { track: T(0), main: T(0), trackLow: T(0, .55, 5.4, 48), wide: { pos: [-25, 8, 1.2], look: [-2, 1.0, -1.5], fov: 50 },
        front: { pos: [12, 1.25, LANE + .3], look: [0, 1.0, LANE], fov: 42 }, low: { pos: [2, .32, 4.4], look: [-1, 1.6, -4], fov: 50 } },
      spots: { lane: [0, 0, LANE], laneStart: [-20, 0, LANE], laneEnd: [20, 0, LANE], walkFar1: [-6, .15, -8.2], walkFar2: [-1, .15, -7.6], walkFar3: [4, .15, -8.4], walkFar4: [9, .15, -7.8], walkNear1: [-4, .15, 4.6], walkNear2: [3, .15, 5.0], walkNear3: [8, .15, 4.4], crossing: [10, 0, -1.8] },
      facing: { lane: Math.PI / 2 },
      keys: { default: { kind: 'lamp', at: [0, 4.2, -5.6], color: 0xffd8a0, power: 20, reach: 5, dist: 16 }, neon: { kind: 'lamp', at: [0, 3.4, -8.4], color: 0xff6ac0, power: 20, reach: 4, dist: 14 } },
      mood: { shadow: 'navy' } };
  },
});
