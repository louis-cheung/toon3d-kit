// Red Flag Tea (2026-11-13, The 37% Rule): the dating hack guy's apartment. One room, human scale (ceiling 2.9 m): a living corner
// (slate-blue sofa, brass floor lamp, round rug, coffee table) and a bed nook (his bed, nightstand, door to the hall on the right wall),
// a window onto the lit city between them, and his wall: a cork board with notes, photos and a ROLLER COASTER ticket already pinned.
// Deep teal walls with a small cream diamond print (Leo's room is cold blue stripes; this must never read as Leo's room).
// Back wall at z -3.5, the room open toward +z, x from -5 to 5. Animated pieces (his door) are props, not set parts.
import { THREE, toon, glow, G, put, group, ctex, rng, pointLight } from '../core.js';
import { register, raw } from '../registry.js';

const wallTex = () => ctex(512, 512, (x, w, h) => {
  x.fillStyle = '#1f6470'; x.fillRect(0, 0, w, h);
  x.fillStyle = 'rgba(246,232,200,.22)'; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const cx = i * 64 + (j % 2 ? 32 : 0) + 16, cy = j * 52 + 18; x.beginPath(); x.moveTo(cx, cy - 8); x.lineTo(cx + 6, cy); x.lineTo(cx, cy + 8); x.lineTo(cx - 6, cy); x.fill(); }
  x.fillStyle = '#17505a'; x.fillRect(0, h * .74, w, h * .26); x.fillStyle = 'rgba(0,0,0,.16)'; for (let i = 0; i < 8; i++) x.fillRect(i * 64, h * .76, 6, h * .24);
  x.fillStyle = '#f2e2c0'; x.fillRect(0, h * .725, w, 12);
}, { key: 'aptwall', repeat: [3, 1] });
// owner 'tyler' (Rich System Ep 3 v2, 2026-11-15): an ordinary guy's living room. Warm terracotta walls with a faint vertical stripe.
const wallTexTyler = () => ctex(512, 512, (x, w, h) => {
  x.fillStyle = '#c4643e'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,214,170,.12)'; for (let i = 0; i < 16; i++) x.fillRect(i * 32 + 6, 0, 10, h * .74);
  x.fillStyle = '#7a3a2a'; x.fillRect(0, h * .74, w, h * .26); x.fillStyle = 'rgba(0,0,0,.14)'; for (let i = 0; i < 8; i++) x.fillRect(i * 64, h * .76, 6, h * .24);
  x.fillStyle = '#f2dcc0'; x.fillRect(0, h * .725, w, 12);
}, { key: 'aptwall-tyler', repeat: [3, 1] });
const floorTex = () => ctex(512, 512, (x, w) => {   // herringbone
  x.fillStyle = '#7a4c30'; x.fillRect(0, 0, w, w); const C = ['#94603e', '#8a5836', '#9c6844', '#865434'], r = rng(3);
  for (let j = -2; j < 18; j++) for (let i = -2; i < 10; i++) { x.save(); x.translate(i * 64 + (j % 2) * 32, j * 32); x.rotate(j % 2 ? Math.PI / 4 : -Math.PI / 4); x.fillStyle = C[Math.floor(r() * 4)]; x.fillRect(-30, -9, 60, 18); x.strokeStyle = '#4a2c1a'; x.lineWidth = 2.5; x.strokeRect(-30, -9, 60, 18); x.restore(); }
}, { key: 'aptfloor2', repeat: [10, 9] });
const rugTex = () => ctex(512, 512, (x, w) => {
  const c = w / 2; const cols = ['#e0a82e', '#f4ead2', '#c7362c', '#f4ead2', '#2f8f86', '#f4ead2', '#e0a82e'];
  cols.forEach((col, i) => { x.fillStyle = col; x.beginPath(); x.arc(c, c, c - i * 34, 0, 7); x.fill(); });
  x.fillStyle = '#c7362c'; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; x.beginPath(); x.arc(c + Math.cos(a) * 150, c + Math.sin(a) * 150, 10, 0, 7); x.fill(); }
}, { key: 'aptrug' });
const cityTex = () => ctex(512, 512, (x, w, h) => {
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#16205e'); g.addColorStop(.6, '#3a3a96'); g.addColorStop(1, '#8a5aa8'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = '#fff6d8'; x.beginPath(); x.arc(390, 90, 34, 0, 7); x.fill(); x.fillStyle = '#16205e'; x.beginPath(); x.arc(376, 80, 30, 0, 7); x.fill();   // crescent moon
  const r = rng(21); for (let i = 0; i < 7; i++) { const bw = 60 + r() * 50, bh = 160 + r() * 220, bx = i * 76 - 10; x.fillStyle = i % 2 ? '#2a2a6a' : '#33307a'; x.fillRect(bx, h - bh, bw, bh);
    for (let j = 0; j < 24; j++) if (r() < .45) { x.fillStyle = r() < .7 ? '#ffd98a' : '#9fd6ff'; x.fillRect(bx + 8 + (j % 3) * 18, h - bh + 14 + Math.floor(j / 3) * 26, 10, 14); } }
}, { key: 'aptcity' });
function corkTex() {
  return ctex(512, 384, (x, w, h) => { x.fillStyle = '#c8955a'; x.fillRect(0, 0, w, h); const r = rng(8); for (let i = 0; i < 900; i++) { x.fillStyle = r() < .5 ? 'rgba(120,70,30,.35)' : 'rgba(255,230,180,.3)'; x.fillRect(r() * w, r() * h, 3, 3); }
    // a plan sheet, sticky notes and two photos (the empty space at the right is where the new ticket goes)
    x.save(); x.translate(84, 120); x.rotate(-.05); x.fillStyle = '#fbf8f0'; x.fillRect(-60, -80, 120, 160); x.fillStyle = '#2a2233'; x.font = '900 22px Helvetica'; x.textAlign = 'center'; x.fillText('DATE PLAN', 0, -54);
    x.fillStyle = '#c9c1cf'; for (let i = 0; i < 6; i++) x.fillRect(-46, -34 + i * 18, 92 - (i % 3) * 18, 6); x.restore();
    for (const [nx, ny, c, rot, t] of [[220, 70, '#ffe36a', .08, 'BE\nEARLY'], [196, 190, '#ff9ec0', -.1, 'NO\n2ND\nDATES?'], [70, 300, '#9ff0c0', .06, 'TRACK\nIT']]) { x.save(); x.translate(nx, ny); x.rotate(rot); x.fillStyle = c; x.fillRect(-46, -46, 92, 92);
      x.fillStyle = '#2a2233'; x.font = '900 18px Helvetica'; x.textAlign = 'center'; t.split('\n').forEach((l, i, a) => x.fillText(l, 0, (i - (a.length - 1) / 2) * 20 + 6)); x.restore(); }
    for (const [px, py, rot, bg] of [[310, 300, .1, '#7fd0ff'], [196, 320, -.06, '#ffb07a']]) { x.save(); x.translate(px, py); x.rotate(rot); x.fillStyle = '#ffffff'; x.fillRect(-42, -36, 84, 72); x.fillStyle = bg; x.fillRect(-36, -30, 72, 50); x.fillStyle = '#2a2233'; x.beginPath(); x.arc(-8, -2, 10, 0, 7); x.arc(12, 2, 10, 0, 7); x.fill(); x.restore(); }
    for (const [px, py] of [[84, 46], [220, 32], [196, 150], [70, 262], [310, 268], [196, 290]]) { x.fillStyle = '#e2463b'; x.beginPath(); x.arc(px, py, 7, 0, 7); x.fill(); } }, { key: 'aptcork' });
}
function duvetTex() {
  return ctex(256, 256, (x, w) => { x.fillStyle = '#2c3a78'; x.fillRect(0, 0, w, w); x.strokeStyle = '#f4ead2'; x.lineWidth = 3; for (let i = 0; i <= w; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, w); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); }
    x.fillStyle = '#e0a82e'; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 3 === 0) x.fillRect(i * 32 + 12, j * 32 + 12, 8, 8); }, { key: 'aptduvet', repeat: [2, 2] });
}
function gameTex() {   // a racing game on the TV: a red car on a sunset track, a speed readout (no logos)
  return ctex(512, 288, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3a2a86'); g.addColorStop(.5, '#ff6a7a'); g.addColorStop(.62, '#ffc070'); g.addColorStop(.62, '#2a2440'); g.addColorStop(1, '#4a4458'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = '#ffd23f'; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(w / 2 - 4 - i * 6, h * .64 + i * 18); x.lineTo(w / 2 + 4 + i * 6, h * .64 + i * 18); x.lineTo(w / 2 + 6 + i * 7, h * .64 + i * 18 + 10); x.lineTo(w / 2 - 6 - i * 7, h * .64 + i * 18 + 10); x.fill(); }
    x.fillStyle = '#e0352d'; x.beginPath(); x.roundRect(w / 2 - 60, h * .78, 120, 40, 12); x.fill(); x.fillStyle = '#1a1630'; x.fillRect(w / 2 - 50, h * .78 + 30, 30, 14); x.fillRect(w / 2 + 20, h * .78 + 30, 30, 14);
    x.fillStyle = '#ffffff'; x.font = '900 34px Helvetica, Arial'; x.textAlign = 'right'; x.fillText('212 MPH', w - 16, 40); x.textAlign = 'left'; x.fillText('LAP 3/3', 16, 40); }, { key: 'apt-game' });
}
/** owner 'tyler': a framed red-car poster and a framed jersey over the sofa, a hoodie thrown over the right arm. */
function tylerWall(g, ZB, sofa) {
  framedArt(g, -2.4, 1.85, ZB + .02, 1.3, .8, (x, w, h) => { const gg = x.createLinearGradient(0, 0, 0, h); gg.addColorStop(0, '#2a5ad8'); gg.addColorStop(1, '#ffb070'); x.fillStyle = gg; x.fillRect(0, 0, w, h);
    x.fillStyle = '#2a2440'; x.fillRect(0, h * .78, w, h * .22); x.fillStyle = '#e0352d'; x.beginPath(); x.moveTo(30, h * .78); x.quadraticCurveTo(40, h * .5, 110, h * .48); x.lineTo(180, h * .46); x.quadraticCurveTo(232, h * .5, 236, h * .78); x.closePath(); x.fill();
    x.fillStyle = '#1a1630'; for (const cx of [72, 196]) { x.beginPath(); x.arc(cx, h * .78, 22, 0, 7); x.fill(); } x.fillStyle = 'rgba(255,255,255,.5)'; x.fillRect(50, h * .58, 170, 5); }, 'apt-carposter');
  framedArt(g, -3.85, 2.05, ZB + .02, .42, .52, (x, w, h) => { x.fillStyle = '#f2dcc0'; x.fillRect(0, 0, w, h); x.fillStyle = '#e0352d'; x.beginPath(); x.moveTo(w * .2, h * .15); x.lineTo(w * .35, h * .08); x.lineTo(w * .65, h * .08); x.lineTo(w * .8, h * .15);
    x.lineTo(w * .95, h * .35); x.lineTo(w * .8, h * .42); x.lineTo(w * .78, h * .92); x.lineTo(w * .22, h * .92); x.lineTo(w * .2, h * .42); x.lineTo(w * .05, h * .35); x.closePath(); x.fill(); x.fillStyle = '#ffffff'; x.font = '900 120px Helvetica, Arial'; x.textAlign = 'center'; x.fillText('23', w / 2, h * .7); }, 'apt-jersey');
  const hd = toon(0x2f9a5a), hdD = toon(0x247a46);   // the hoodie thrown over the right arm
  put(sofa, G.rbox(.34, .16, .7, .08), hd, { x: 1.05, y: .66, z: .02, rz: -.25 }); put(sofa, G.rbox(.22, .12, .5, .06), hdD, { x: 1.2, y: .5, z: .05, rz: -1.1 });
  put(sofa, G.torus(.1, .035, 14), hdD, { x: 1.0, y: .76, z: -.2, rx: Math.PI / 2 });
}
/** owner 'tyler': two game controllers, an open pizza box, an energy can on the coffee table. */
function tylerTable(ct) {
  const pad = toon(0x24222e), bt = [0xe2463b, 0x3c7be0, 0xffd23f, 0x2fae5a];
  for (const [x, z, r] of [[-.18, .05, .4], [.12, -.16, -.6]]) { const c = group(ct, { x, y: .45, z, ry: r }); put(c, G.rbox(.16, .035, .08, .015), pad, {}); for (const s of [-1, 1]) put(c, G.rbox(.05, .03, .06, .015), pad, { x: s * .07, z: .03 });
    bt.forEach((col, i) => put(c, G.sph(.008, 8, 6), toon(col), { x: .04 + (i % 2) * .016 - .008, y: .02, z: (i < 2 ? -.01 : .01), noInk: true })); }
  put(ct, G.box(.34, .02, .34), toon(0xc89a5e), { x: .15, y: .435, z: .12, ry: .2 }); put(ct, G.box(.34, .02, .34), toon(0xc89a5e), { x: .19, y: .5, z: -.12, ry: .2, rx: -1.15 });   // kraft box, the lid flopped open behind
  put(ct, G.cyl(.15, .15, .012, 20, 1, false, 0, 4.2), toon(0xe8a53a), { x: .15, y: .452, z: .12 }); for (let i = 0; i < 5; i++) put(ct, G.cyl(.018, .018, .006, 10), toon(0xc7362c), { x: .1 + (i % 3) * .05, y: .46, z: .07 + Math.floor(i / 3) * .08, noInk: true });
  put(ct, G.cyl(.032, .032, .12, 14), toon(0x2fd0ff), { x: -.25, y: .48, z: -.15 });
}
function framedArt(g, x, y, z, w, h, draw, key) {
  put(g, G.box(w + .08, h + .08, .04), toon(0x2a2233), { x, y, z });
  put(g, G.plane(w, h), glow(0xffffff, { map: ctex(256, Math.round(256 * h / w), draw, { key }) }), { x, y, z: z + .022, noInk: true, shadow: false });
}

/** sofa: 'bean' (FL-03, 2026-11-16): the same sofa at bean scale (the flat cast's legs are short: a .6 m cushion leaves their feet
 *  dangling). Cushion top .24 m, front edge .44 m from the backrest, back against the wall as before, arms and back lowered, the same
 *  colours, cushions and throw pillows. Seats sofaL / sofaR at the new height and depth. */
function beanSofa(g, sofa, sm, smD, TY, ZB) {
  put(sofa, G.rbox(2.2, .12, .5, .06), sm, { y: .09, z: -.03 }); put(sofa, G.rbox(2.2, .5, .2, .08), smD, { y: .3, z: -.37 });
  for (const s of [-1, 1]) put(sofa, G.rbox(.22, .3, .52, .08), smD, { x: s * 1.1, y: .19, z: -.03 });
  for (const s of [-1, 1]) put(sofa, G.rbox(.92, .06, .42, .04), sm, { x: s * .47, y: .2, z: -.015 });
  // the throw pillows sit in the corners against the arms (the bean sitters lean back on the backrest; a pillow behind one would pass through him)
  for (const [x, c, r] of (TY ? [[-.86, 0xe2463b, .25], [.86, 0xf2dcc0, -.1]] : [[-.86, 0xe0a82e, .25], [.86, 0xf4ead2, -.2]])) put(sofa, G.rbox(.26, .24, .09, .05), toon(c), { x, y: .4, z: -.2, rz: r, rx: -.2 });
  for (const s of [-1, 1]) put(sofa, G.cyl(.025, .018, .06, 8), toon(0x2a2233), { x: s * 1.0, y: .03, z: .17 });
  const fz = ZB + .55 + .22;   // the cushions' front edge (world z)
  g.userData.seats = { sofaL: { at: [-2.87, .242, fz], depth: .44, width: .9 }, sofaR: { at: [-1.93, .242, fz], depth: .44, width: .9 } };
}

register('apartment-hack', {
  kind: 'set', tags: ['home', 'apartment', 'interior', 'night', 'dating', 'red-flag-tea', 'sofa', 'bed'], aliases: ['hack-apartment', 'his-apartment'],
  desc: "The dating hack guy's apartment at night (Red Flag Tea). Deep teal walls with a cream diamond print and a darker wainscot, herringbone floor, a slate-blue sofa with mustard and cream cushions under a framed chart print, a brass floor lamp (the warm key) at its left, a round striped rug and a coffee table with a laptop and a mug, a window onto the lit city, his cork board (DATE PLAN sheet, sticky notes, photos, a ROLLER COASTER ticket pinned, room for one more), and a bed nook on the right: navy grid duvet, nightstand with a lamp, a door frame to a warm hallway on the right wall (put the apt-door prop in it). Cameras: main, sofa, sofaClose, bed, bedWide, wall, door. Spots: sofaL, sofaR, bed, door, wall, hall.",
  opts: { coaster: 'false = no roller coaster ticket on the cork board', bedLamp: 'false = bedside lamp off', messy: 'true = tissues and a mug by the bed (the sick day)', owner: "'hack' (default) | 'tyler' (Rich System Ep 3 v2): an ordinary guy's living room: warm terracotta walls, a navy sofa with a green hoodie thrown over the arm, a red-car poster and a framed 23 jersey, a TV with a racing game where the cork board was, controllers, an open pizza box and a can on the coffee table, a cool TV glow and a warm lamp", sofa: "'bean' (FL-03, 2026-11-16): the sofa at bean scale, so seated beans sit back on the cushion with their feet on the floor: cushion top .24 m, front edge to backrest .44 m (seats sofaL / sofaR re-declared); default: the original human-scale sofa" },
  build: ({ coaster = true, bedLamp = true, messy = false, owner = 'hack', sofa: sofaOpt } = {}) => {
    const g = new THREE.Group(), ZB = -3.5, W = 10, H = 2.9, TY = owner === 'tyler';
    const fl = put(g, G.plane(W, 9), toon(0xffffff, { map: floorTex() }), { rx: -Math.PI / 2, z: 1, noInk: true, shadow: false }); fl.receiveShadow = true;
    const wm = toon(0xffffff, { map: TY ? wallTexTyler() : wallTex() });
    put(g, G.box(W, H, .2), wm, { y: H / 2, z: ZB - .1 });
    for (const s of [-1, 1]) put(g, G.box(.2, H, 9), toon(0xffffff, { map: TY ? wallTexTyler() : wallTex() }), { x: s * (W / 2 + .1), y: H / 2, z: 1 });
    put(g, G.box(W, .12, .06), toon(0xf2e2c0), { y: .06, z: ZB + .03 });   // skirting
    put(g, G.box(W + .4, .1, 9.4), toon(0xe9dcc4), { y: H + .05, z: 1 }); put(g, G.box(W, .1, .12), toon(0xf2e2c0), { y: H - .05, z: ZB + .04 });   // ceiling and crown moulding
    for (const s of [-1, 1]) put(g, G.box(.12, .1, 9), toon(0xf2e2c0), { x: s * (W / 2 - .04), y: H - .05, z: 1 });
    // ---- living corner (left)
    const sofa = group(g, { x: -2.4, z: ZB + .55 }), sm = toon(TY ? 0x3e5a8a : 0x8a3a6a), smD = toon(TY ? 0x2e4470 : 0x6e2c56);
    if (sofaOpt === 'bean') beanSofa(g, sofa, sm, smD, TY, ZB); else {
    put(sofa, G.rbox(2.2, .26, .9, .08), sm, { y: .32 }); put(sofa, G.rbox(2.2, .62, .26, .1), smD, { y: .6, z: -.34 });
    for (const s of [-1, 1]) put(sofa, G.rbox(.24, .58, .9, .1), smD, { x: s * 1.1, y: .32 });
    for (const s of [-1, 1]) put(sofa, G.rbox(.92, .14, .64, .06), sm, { x: s * .47, y: .5, z: .06 });
    for (const [x, c, r] of (TY ? [[-.82, 0xe2463b, .25], [-.5, 0xf2dcc0, .1]] : [[-.82, 0xe0a82e, .25], [.86, 0xf4ead2, -.2], [-.5, 0x2f8f86, .1]])) put(sofa, G.rbox(.36, .34, .12, .06), toon(c), { x, y: .74, z: -.2, rz: r, rx: -.2 });
    for (const s of [-1, 1]) put(sofa, G.cyl(.03, .02, .1, 8), toon(0x2a2233), { x: s * 1.0, y: .05, z: .3 });
    g.userData.seats = { sofaL: { at: [-2.87, .595, ZB + 1.0], depth: .64, width: .9 }, sofaR: { at: [-1.93, .595, ZB + 1.0], depth: .64, width: .9 } };   // 2026-11-16: cushion top, base front edge (cast seat: { set: true, name: 'sofaR' })
    }
    const lamp = raw('floor-lamp', { h: 1.7 }); lamp.position.set(-3.95, 0, ZB + .45); g.add(lamp);
    if (TY) tylerWall(g, ZB, sofa);
    else framedArt(g, -2.4, 1.85, ZB + .02, 1.3, .8, (x, w, h) => { x.fillStyle = '#f4ead2'; x.fillRect(0, 0, w, h); x.strokeStyle = '#2a2233'; x.lineWidth = 3; x.beginPath(); x.moveTo(20, h - 20); x.lineTo(w - 14, h - 20); x.moveTo(20, h - 20); x.lineTo(20, 14); x.stroke();
      x.strokeStyle = '#e2463b'; x.lineWidth = 7; x.beginPath(); x.moveTo(26, h - 36); [[70, 120], [110, 100], [150, 112], [196, 50], [236, 26]].forEach(([a, b]) => x.lineTo(a, b)); x.stroke();
      x.fillStyle = '#e0a82e'; for (let i = 0; i < 5; i++) x.fillRect(40 + i * 40, h - 20 - (14 + i * 12), 22, 14 + i * 12); }, 'aptchart');
    if (TY && sofaOpt === 'bean') for (const m of sofa.children.slice(-3)) { m.position.y *= .55; m.position.z *= .6; }   // the hoodie over the lower arm
    if (!TY) framedArt(g, -3.85, 2.05, ZB + .02, .42, .52, (x, w, h) => { x.fillStyle = '#2f8f86'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd23f'; x.beginPath(); x.arc(w / 2, h * .42, 60, 0, 7); x.fill(); x.fillStyle = '#e2463b'; x.fillRect(0, h * .72, w, h * .28); }, 'aptsun');
    put(g, G.cyl(1.25, 1.25, .012, 40), toon(0xffffff, { map: rugTex() }), { x: -2.3, y: .006, z: -1.55, noInk: true });
    const ct = group(g, { x: -2.3, z: -1.55 }); put(ct, G.cyl(.42, .42, .05, 32), toon(0xc9945a), { y: .4 }); for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; put(ct, G.cyl(.02, .025, .4, 8), toon(0x2a2233), { x: Math.cos(a) * .3, y: .2, z: Math.sin(a) * .3 }); }
    if (TY) tylerTable(ct);
    else { put(ct, G.rbox(.34, .02, .24, .01), toon(0x8d93a6), { x: -.08, y: .435, ry: .3 }); put(ct, G.rbox(.34, .22, .015, .01), toon(0x8d93a6), { x: -.12, y: .54, z: -.1, ry: .3, rx: -.25 });
    put(ct, G.plane(.3, .18), glow(0x9fd8ff), { x: -.115, y: .545, z: -.088, ry: .3, rx: -.25, noInk: true });
    put(ct, G.cyl(.04, .035, .09, 14), toon(0xe2463b), { x: .2, y: .47, z: .1 }); }
    const bs = group(g, { x: -4.75, z: -1.2, ry: Math.PI / 2 }); put(bs, G.box(1.2, 1.9, .34), toon(0x5a3424), { y: .95 });
    const BC = [0xe2463b, 0x3c7be0, 0xe0a82e, 0x2f8f86, 0xf4ead2, 0x8a6ad8], r = rng(9);
    for (let s = 0; s < 4; s++) { put(bs, G.box(1.12, .03, .3), toon(0x7a4a2a), { y: .25 + s * .45, z: .02 }); for (let i = 0; i < 9; i++) put(bs, G.box(.08 + r() * .04, .28 + r() * .08, .22), toon(BC[Math.floor(r() * 6)]), { x: -.48 + i * .12, y: .42 + s * .45, z: .02, rz: i === 8 ? .3 : 0 }); }
    const pl = raw('plant', { size: 1.1, seed: 4 }); pl.position.set(-4.3, 0, 1.2); g.add(pl);
    // ---- window (middle)
    const wx = .35, wy = 1.6; put(g, G.plane(1.6, 1.4), glow(0xffffff, { map: cityTex() }), { x: wx, y: wy, z: ZB + .01, noInk: true, shadow: false });
    for (const [w, h, x, y] of [[1.8, .1, 0, .75], [1.8, .1, 0, -.75], [.1, 1.6, -.85, 0], [.1, 1.6, .85, 0], [.06, 1.4, 0, 0], [1.6, .06, 0, 0]]) put(g, G.box(w, h, .1), toon(0xf2e2c0), { x: wx + x, y: wy + y, z: ZB + .05 });
    put(g, G.box(1.9, .06, .22), toon(0xf2e2c0), { x: wx, y: wy - .8, z: ZB + .1 });
    const pp = raw('plant', { size: .4, seed: 7 }); pp.position.set(wx + .55, wy - .77, ZB + .12); g.add(pp);
    // string of lights over the window
    for (let i = 0; i < 18; i++) { const t = i / 17, x = wx - 1.3 + t * 2.6, y = 2.55 - Math.sin(t * Math.PI) * .18; put(g, G.sph(.035, 8, 6), glow([0xffe9a8, 0xff9ec0, 0x9fe8ff][i % 3]), { x, y, z: ZB + .06, noInk: true, shadow: false }); }
    // ---- his wall: cork board
    const cb = group(g, { x: 2.0, y: 1.55, z: ZB + .02 });
    if (TY) { put(cb, G.box(1.5, .88, .06), toon(0x16141e), {}); put(cb, G.plane(1.4, .78), glow(0xffffff, { map: gameTex() }), { z: .035, noInk: true, shadow: false }).userData.practical = true; }
    else { put(cb, G.box(1.28, .98, .05), toon(0x5a3424), {}); put(cb, G.plane(1.2, .9), toon(0xffffff, { map: corkTex() }), { z: .03, noInk: true }); }
    if (coaster && !TY) { const t = raw('ticket', { kind: 'coaster', pin: true, tilt: -.08 }); t.position.set(.3, .2, .05); cb.add(t); }
    // ---- bed nook (right)
    const bed = group(g, { x: 3.75, z: ZB + 1.05 }), BL = 2.0;
    put(bed, G.box(1.5, .28, BL), toon(0x7a4a2a), { y: .2, z: 0 }); put(bed, G.box(1.56, 1.0, .1), toon(0x5a3424), { y: .5, z: -BL / 2 });
    put(bed, G.rbox(1.42, .16, BL - .08, .05), toon(0xf4f1ea), { y: .42 });
    put(bed, G.rbox(1.48, .14, BL * .66, .06), toon(0xffffff, { map: duvetTex() }), { y: .53, z: BL * .17 });
    for (const s of [-1, 1]) put(bed, G.rbox(.6, .16, .36, .08), toon(0xf8f6f2), { x: s * .34, y: .58, z: -BL / 2 + .3, rx: -.2 });
    if (messy) { const ts = raw('tissues', { n: 7, area: [.55, .5], box: false, seed: 11 }); ts.position.set(0, .6, .2); bed.add(ts); }
    const ns = group(g, { x: 2.65, z: ZB + .35 }); put(ns, G.box(.5, .55, .42), toon(0x5a3424), { y: .275 }); put(ns, G.box(.44, .02, .02), toon(0xc9a24a), { y: .38, z: .22 });
    put(ns, G.cyl(.06, .08, .22, 14), toon(0x2f8f86), { y: .66 }); const bshade = put(ns, new THREE.CylinderGeometry(.1, .15, .16, 20, 1, true), (bedLamp ? glow : toon)(0xf6d9a8, { side: THREE.DoubleSide }), { y: .85 }); bshade.userData.practical = true;
    if (messy) { const ts = raw('tissues', { n: 4, area: [.12, .1], seed: 3 }); ts.position.set(-.05, .55, .05); ns.add(ts); }
    // ---- door frame on the right wall, the warm hallway behind it (the door leaf is the apt-door prop at spots.hinge)
    const dz = -.4, df = group(g, { x: W / 2 - .02, z: dz, ry: -Math.PI / 2 });
    for (const [w, h, x, y] of [[1.16, .1, 0, 2.15], [.08, 2.15, -.54, 1.075], [.08, 2.15, .54, 1.075]]) put(df, G.box(w, h, .16), toon(0xf2e2c0), { x, y });
    put(df, G.plane(1.0, 2.1), glow(0xffd9a0), { y: 1.05, z: -.05, noInk: true, shadow: false }).userData.practical = true;
    put(df, G.plane(1.0, .5), glow(0xb87a50), { y: .25, z: -.04, noInk: true, shadow: false });
    put(g, G.box(.12, .12, .01), toon(0xf2e2c0), { x: W / 2 - .02, y: 1.25, z: dz - .75 });   // light switch
    const lights = [...(TY ? [(s) => pointLight(s, -2.3, 1.1, -.4, 0x7fb4ff, 3.2, 4.5), (s) => pointLight(s, -2.9, 2.2, -2.4, 0xffc080, 2.6, 4)] : []), (s) => pointLight(s, -3.95, 1.55, ZB + .55, 0xffb35a, 5.5, 5.5), (s) => bedLamp && pointLight(s, 2.65, .95, ZB + .45, 0xffc070, 2.4, 3.2),
      (s) => pointLight(s, W / 2 - .6, 1.9, dz, 0xffcf90, 2.2, 3.5), (s) => pointLight(s, 0, 2.5, 0, 0x7f8cff, 2.2, 8)];
    const keys = { lamp: { kind: 'lamp', at: [-3.95, 1.55, ZB + .5] }, bedLamp: { kind: 'lamp', at: [2.65, .95, ZB + .45], power: 1.4 }, window: { kind: 'window', at: [wx, 1.6, ZB + .4] }, hall: { kind: 'lamp', at: [W / 2 - .5, 1.9, dz], color: 0xffc888, power: 1.6 } };
    keys.default = keys.lamp;
    return { root: g, light: { base: 'night', hemi: [0xc8d4ff, 0x4a3a6a, 1.05], sun: [0xb8c8ff, 1.5, [1.5, 6, -9]], fill: [0xa8b4ff, .55], sky: [[0, '#141c55'], [1, '#2a3a8c']] }, shadowSize: 8, lights, keys, mood: { shadow: 'navy' },
      cameras: { main: { pos: [0, 1.6, 4.2], look: [0, 1.1, -3], fov: 50 }, sofa: { pos: [-1.2, 1.35, 1.4], look: [-2.5, .95, -3], fov: 46 }, sofaClose: { pos: [-1.3, 1.25, -1.0], look: [-1.85, 1.05, -3.0], fov: 38 },
        bed: { pos: [1.6, 1.4, -.4], look: [3.75, .8, -2.4], fov: 46 }, bedWide: { pos: [-.6, 1.55, 2.2], look: [3.6, .9, -1.6], fov: 52 }, wall: { pos: [1.4, 1.55, -1.3], look: [2.0, 1.5, -3.5], fov: 44 }, door: { pos: [1.2, 1.5, 1.2], look: [4.8, 1.1, -.4], fov: 46 } },
      spots: { sofaL: [-3.0, .02, ZB + .62], sofaR: [-1.8, .02, ZB + .62], bed: [3.75, .3, ZB + .7], door: [4.55, 0, dz], hall: [5.6, 0, dz], hinge: [W / 2 - .06, 0, dz - .5], wall: [2.0, 0, ZB + .85], coffee: [-2.3, .43, -1.55] } };
  },
});

// his door: a leaf hinged at its origin (put it at spots.hinge with ry -PI/2 = shut). Swing it with the prop's rot keyframes.
register('apt-door', {
  tags: ['home', 'door', 'apartment', 'red-flag-tea'], aliases: ['hinged-door'],
  desc: 'A door leaf (.96 x 2.06 m, warm wood with two panels and a brass knob) hinged at its origin, extending along +x. Placed at apartment-hack spots.hinge with ry -PI/2 it is shut; ry -PI/2 + 1.3 swings it open into the room. Animate with prop rot keyframes [[sec, 0, ry, 0], ...].',
  opts: { color: 'wood (0x8a4a2a)' },
  build: ({ color = 0x8a4a2a } = {}) => { const g = new THREE.Group(), m = toon(color); put(g, G.box(.96, 2.06, .05), m, { x: .48, y: 1.03 });
    for (const y of [.55, 1.45]) put(g, G.box(.7, .7, .02), toon(0x7a3e22), { x: .48, y, z: .03 }); put(g, G.sph(.035, 12, 8), toon(0xc9a24a), { x: .86, y: 1.0, z: .05 }); put(g, G.sph(.035, 12, 8), toon(0xc9a24a), { x: .86, y: 1.0, z: -.05 }); return g; },
});

// Rich System Ep 3 v2 (2026-11-15): small props for Tyler's couch.
register('game-controller', {
  tags: ['home', 'game', 'controller', 'gamepad', 'tv', 'rich-system'], aliases: ['gamepad', 'joypad'],
  desc: 'A dark game controller (about 16 cm wide): a body with two grips, four coloured face buttons, two thumbsticks, no logos. Origin at its centre, face up (+y), the grips toward -z. Attach to a hand (holdR / holdL) with at about [0, .02, .05].',
  opts: { color: 'body colour (0x24222e)' },
  build: ({ color = 0x24222e } = {}) => { const g = new THREE.Group(), pad = toon(color);
    put(g, G.rbox(.16, .035, .08, .015), pad, {}); for (const s of [-1, 1]) put(g, G.rbox(.05, .03, .07, .015), pad, { x: s * .07, z: .035, rx: .2 });
    [0xe2463b, 0x3c7be0, 0xffd23f, 0x2fae5a].forEach((col, i) => put(g, G.sph(.009, 8, 6), toon(col), { x: .045 + (i % 2 ? .016 : -.016) * (i < 2 ? 1 : 0), y: .02, z: i === 2 ? -.016 : i === 3 ? .016 : 0, noInk: true }));
    for (const s of [-1, 1]) put(g, G.cyl(.012, .014, .015, 12), toon(0x4a4858), { x: s * .028 - .01, y: .022, z: .015 });
    return g; },
});
register('throw-pillow', {
  tags: ['home', 'pillow', 'cushion', 'sofa', 'rich-system'], aliases: ['cushion', 'sofa-pillow'],
  desc: 'A soft square sofa cushion (about 40 cm) with a piped edge and a button in the middle, for throwing. Origin at its centre, face toward +z.',
  opts: { color: 'cover colour (0xe2463b)', trim: 'piping colour (0xf2dcc0)' },
  build: ({ color = 0xe2463b, trim = 0xf2dcc0 } = {}) => { const g = new THREE.Group();
    put(g, G.rbox(.4, .4, .14, .06), toon(color), {}); put(g, G.torus(.2, .012, 4, Math.PI * 2), toon(trim), { rz: Math.PI / 4, s: [1.02, 1.02, 1] }); put(g, G.sph(.022, 10, 8), toon(trim), { z: .07 });
    return g; },
});
