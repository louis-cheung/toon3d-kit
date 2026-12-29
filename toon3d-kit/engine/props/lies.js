// Rich System Ep 3 ("Every Lie Pays", 2026-11-14): the date booth and the things on it.
// booth-table (two facing booth benches, his cool and hers warm, a candle that flickers, a table that can shake), steak-plate,
// lobster-claw (one claw to hold), check-folder (the bill in a black folder), wine-glass, napkin-arm (the waiter's folded towel).
// Everything animates as a pure function of the shot clock (userData.update(sec)).
import { THREE, toon, glow, G, put, group, ctex, rng } from '../core.js';
import { register, raw } from '../registry.js';
import { flame } from './dating.js';

const INK_W = .005;   // table-sized things get a thin outline
const c01 = (t) => Math.max(0, Math.min(1, t));

/** Channel-tufted upholstery: vertical channels with a darker seam, a lighter highlight down each channel and a button row. */
function tuftTex(base, seam, hi, key) {
  return ctex(512, 256, (x, w, h) => {
    x.fillStyle = base; x.fillRect(0, 0, w, h); const n = 8, cw = w / n;
    for (let i = 0; i < n; i++) { const g = x.createLinearGradient(i * cw, 0, (i + 1) * cw, 0); g.addColorStop(0, 'rgba(0,0,0,.18)'); g.addColorStop(.35, hi); g.addColorStop(.6, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.22)');
      x.fillStyle = g; x.fillRect(i * cw, 0, cw, h); x.fillStyle = seam; x.fillRect(i * cw - 3, 0, 6, h); }
    x.fillStyle = seam; for (let i = 0; i <= n; i++) for (const y of [h * .3, h * .72]) { x.beginPath(); x.arc(i * cw, y, 7, 0, 7); x.fill(); }
  }, { key });
}
/** Walnut top with grain and a cream runner down the middle (across the benches) with a red stripe border. */
function topTex() {
  return ctex(512, 512, (x, w, h) => {
    x.fillStyle = '#5a3424'; x.fillRect(0, 0, w, h); const r = rng(4);
    for (let i = 0; i < 46; i++) { x.strokeStyle = i % 3 ? 'rgba(40,20,12,.35)' : 'rgba(150,96,60,.35)'; x.lineWidth = 2 + r() * 3; x.beginPath(); const y0 = r() * h; x.moveTo(0, y0); x.bezierCurveTo(w * .3, y0 + (r() - .5) * 30, w * .7, y0 + (r() - .5) * 30, w, y0 + (r() - .5) * 20); x.stroke(); }
    x.fillStyle = '#f4ead6'; x.fillRect(0, h * .3, w, h * .4); x.fillStyle = '#c7362c'; x.fillRect(0, h * .32, w, 8); x.fillRect(0, h * .68 - 8, w, 8);
    x.fillStyle = 'rgba(199,54,44,.35)'; for (let X = 10; X < w; X += 34) { x.beginPath(); x.arc(X, h / 2, 5, 0, 7); x.fill(); }
  }, { key: 'boothTop' });
}

register('wine-glass', { inkWidth: INK_W,
  tags: ['restaurant', 'drink', 'glass', 'date', 'rich-system'], desc: 'A wine glass (about 20 cm tall) with red wine in the bowl. Origin at the foot.',
  opts: { fill: 'wine level 0..1 (.5)', wine: 'wine colour (deep red)' },
  build: ({ fill = .5, wine = 0x5a0a22 } = {}) => {
    const g = new THREE.Group(), gl = toon(0xdfe8f0, { transparent: true, opacity: .55 });
    put(g, G.cyl(.032, .04, .006, 18), gl, { y: .003 }); put(g, G.cyl(.005, .005, .09, 8), gl, { y: .05, noInk: true });
    put(g, G.cyl(.05, .03, .09, 20), gl, { y: .14 }); if (fill > 0) put(g, G.cyl(.03 + .016 * fill, .028, .07 * fill, 20), toon(wine), { y: .1 + .035 * fill, noInk: true });
    return g;
  } });

register('booth-table', { inkWidth: .008,
  tags: ['restaurant', 'booth', 'table', 'date', 'dinner', 'candle', 'rich-system'], aliases: ['diner-booth', 'date-booth'],
  desc: 'Seats his / hers (cast seat: { prop, name }). A restaurant booth for two: a walnut table (top .76 m, .66 m across between the benches (across), 1.2 m long in z, a cream runner with a red stripe) on a pedestal, and two high-backed channel-tufted benches facing each other across x. His bench on -x (cool navy-teal), hers on +x (warm coral). A candle in an amber glass flickers in the middle (put a mood key at [x, .86, z]), two wine glasses. Seated bean of height h: root at [±(across / 2 + .25), .5 - .3 h, z] (±.58 by default), ry +PI/2 on the -x bench (faces +x), -PI/2 on the +x bench; turn them a little toward the camera (cheat) so both faces read. shake: [t0, t1] rattles everything on the table (the glasses jump, the candle wobbles).',
  opts: { his: 'his bench colour (0x2f6f9a cool teal-blue)', hers: 'her bench colour (0xe0604a warm coral)', candle: 'true (default)', glasses: 'true (default) = two wine glasses', shake: '[t0, t1] the table top rattles', len: 'bench length in z (1.3)', across: 'table depth between the benches (.66)' },
  build: ({ his = 0x2f6f9a, hers = 0xe0604a, candle = true, glasses = true, shake = null, len = 1.3, across = .66 } = {}) => {
    const g = new THREE.Group(), top = .76, frame = toon(0x3a2218), brass = toon(0xd9a441), bx = across / 2 + .31;
    // the table: pedestal, a thick top with a brass edge
    put(g, G.cyl(.06, .06, top - .06, 14), frame, { y: (top - .06) / 2 }); put(g, G.cyl(.3, .34, .05, 28), frame, { y: .025 });
    const T = group(g, { y: top });   // everything on the table rides on T (shakes)
    put(g, G.rbox(across, .05, 1.2, .015), toon(0x5a3424), { y: top - .025 });
    put(T, G.plane(across - .02, 1.18), toon(0xffffff, { map: topTex() }), { y: .0015, rx: -Math.PI / 2, noInk: true, shadow: false });
    put(g, G.box(across + .02, .012, 1.22), brass, { y: top - .052, noInk: true });
    // benches: seat, front panel, tall tufted back with a wood cap, side panels
    for (const [sx, col, key] of [[-1, his, 'his'], [1, hers, 'hers']]) {
      const c = new THREE.Color(col), dark = c.clone().multiplyScalar(.62), light = c.clone().lerp(new THREE.Color(0xffffff), .35);
      const tex = tuftTex('#' + c.getHexString(), '#' + dark.getHexString(), `rgba(${Math.round(light.r * 255)},${Math.round(light.g * 255)},${Math.round(light.b * 255)},.55)`, 'tuft' + key + col);
      const B = group(g, { x: sx * bx });
      put(B, G.rbox(.52, .14, len, .05), toon(col), { y: .43 });                          // seat cushion (top .5)
      put(B, G.box(.46, .36, len - .04), toon(dark.getHex()), { y: .18, x: -sx * .02 });   // base panel
      put(B, G.rbox(.16, .95, len, .06), toon(0xffffff, { map: tex }), { x: sx * .3, y: .98, rz: -sx * .06 });   // tufted back, leaning back a little
      put(B, G.rbox(.22, .07, len + .06, .03), frame, { x: sx * .33, y: 1.47 });         // wood cap
      for (const sz of [-1, 1]) put(B, G.box(.2, 1.42, .05), frame, { x: sx * .31, y: .71, z: sz * (len / 2 + .025) });   // end panels behind the back only, so the sitters stay in view
      put(B, G.box(.5, .02, .02), brass, { y: .07, z: len / 2 - .01, noInk: true });   // brass kick strip
    }
    let cand = null;
    if (candle) { cand = group(T, { x: 0, z: .12 }); put(cand, G.cyl(.05, .045, .1, 18), toon(0xe0a050, { transparent: true, opacity: .85 }), { y: .05 });
      put(cand, G.cyl(.032, .032, .07, 14), toon(0xfbf3e0), { y: .04, noInk: true }); put(cand, G.cyl(.004, .004, .02, 6), toon(0x222222), { y: .085, noInk: true }); flame(cand, .09); }
    const items = [];
    if (glasses) for (const s of [-1, 1]) { const w = raw('wine-glass', { fill: .45 }); w.position.set(s * across * .28, 0, -.3 + (s > 0 ? .02 : 0)); T.add(w); items.push(w); }
    // a little salt and pepper and a folded menu card at the wall end
    for (const [i, col] of [[0, 0xf6f2ea], [1, 0x3a2a2a]]) { const p = put(T, G.cyl(.018, .02, .07, 12), toon(col), { x: -.04 + i * .08, y: .035, z: -.5 }); items.push(p); }
    const card = put(T, G.box(.14, .2, .01), toon(0xc7362c), { y: .09, z: -.54, rx: -.25 }); items.push(card);
    if (shake) { const base = items.map((o) => o.position.clone());
      g.userData.update = (sec) => { const k = sec >= shake[0] && sec < shake[1] ? Math.sin(c01((sec - shake[0]) / (shake[1] - shake[0])) * Math.PI) : 0;
        items.forEach((o, i) => { const b = base[i]; o.position.set(b.x + Math.sin(sec * 61 + i) * .01 * k, b.y + Math.abs(Math.sin(sec * 47 + i * 2)) * .025 * k, b.z + Math.cos(sec * 53 + i) * .01 * k); o.rotation.z = Math.sin(sec * 39 + i) * .12 * k; });
        if (cand) cand.rotation.z = Math.sin(sec * 43) * .1 * k; }; }
    // seats (2026-11-16, engine/acting.js): the middle of each bench's front edge on the cushion top, facing the table
    const bend = (sx) => ({ at: [sx * (bx - .12), .52, len / 2 - .02], ry: 0, depth: 1.1, backH: 0, table: top });   // getting in: sit on the camera-side end of the bench first (engine/acting.js)
    g.userData.seats = { his: { at: [-(across / 2 + .02), .52, 0], ry: Math.PI / 2, depth: .45, backH: .97, width: len, entry: bend(-1) }, hers: { at: [across / 2 + .02, .52, 0], ry: -Math.PI / 2, depth: .45, backH: .97, width: len, entry: bend(1) } };
    return g;
  } });

register('steak-plate', { inkWidth: INK_W,
  tags: ['food', 'restaurant', 'dinner', 'meat', 'steak', 'expensive', 'rich-system'], aliases: ['steak'],
  desc: 'A big steak on a white plate with grill marks, a sprig of rosemary and a little pile of fries; a fork and steak knife beside it. bite: true takes a bite out of the near edge. Origin at the plate bottom, front +z.',
  opts: { bite: 'true = a bite missing', cutlery: 'true (default)' },
  build: ({ bite = true, cutlery = true } = {}) => {
    const g = new THREE.Group(); g.add(raw('plate', { r: .17 }));
    const grill = ctex(256, 160, (x, w, h) => { x.fillStyle = '#8a4a2a'; x.fillRect(0, 0, w, h); x.fillStyle = '#a65a32'; x.beginPath(); x.ellipse(w / 2, h / 2, w * .4, h * .34, 0, 0, 7); x.fill();
      x.strokeStyle = '#3a1a10'; x.lineWidth = 12; for (let i = -2; i <= 3; i++) { x.beginPath(); x.moveTo(i * 50 + 20, 0); x.lineTo(i * 50 + 110, h); x.stroke(); } }, { key: 'steakGrill' });
    const S = group(g, { y: .036 });
    put(S, G.cyl(.1, .1, .035, 28), toon(0xffffff, { map: grill }), { s: [1, 1, .66] });
    if (bite) for (let i = 0; i < 2; i++) put(S, G.cyl(.02, .02, .038, 12), toon(0xb8484a), { x: -.012 + i * .026, z: .062, noInk: true });   // the pink-red inside showing at the bitten edge
    for (let i = 0; i < 5; i++) put(S, G.cyl(.004, .004, .07, 5), toon(0x3f8a4a), { x: .06 + i * .006, y: .03, z: -.04, rz: 1.2 - i * .1, noInk: true });   // rosemary
    for (let i = 0; i < 7; i++) put(g, G.box(.012, .012, .07), toon(0xf5c84a), { x: -.11 + (i % 3) * .015, y: .03 + Math.floor(i / 3) * .012, z: -.05 + i * .006, ry: i * .7 });
    if (cutlery) { put(g, G.box(.012, .004, .2), toon(0xc8ccd8), { x: .22, y: .004 }); put(g, G.box(.02, .006, .2), toon(0xc8ccd8), { x: -.22, y: .004 }); put(g, G.box(.022, .012, .07), toon(0x3a2218), { x: -.22, y: .008, z: .09 }); }
    return g;
  } });

register('lobster-claw', { inkWidth: INK_W,
  tags: ['food', 'restaurant', 'seafood', 'lobster', 'held', 'rich-system'], aliases: ['claw'],
  desc: 'One big red lobster claw, held: the grip end (origin) goes in a ball hand, the open pincer (a clear V between the two fingers) points up +y (about 33 cm). Attach to a hand.',
  opts: { size: 'scale (1)' },
  build: ({ size = 1 } = {}) => {
    const g = new THREE.Group(), red = toon(0xe2463b), dark = toon(0xb8322a);
    const C = group(g, { s: size });
    put(C, G.cyl(.02, .024, .07, 12), red, { y: .035 });                                      // the arm stub (in the hand)
    put(C, G.sph(.024, 12, 10), dark, { y: .075, s: [1.1, .8, 1] });                         // the knuckle joint
    put(C, G.sph(.055, 18, 14), red, { y: .14, s: [.9, 1.3, .62] });                          // the palm of the claw
    put(C, G.cone(.03, .13, 14), red, { x: -.03, y: .26, rz: .2 });                           // the fixed finger
    put(C, G.cone(.024, .11, 14), red, { x: .032, y: .245, rz: -.42 });                      // the moving finger, open: a clear V gap between them
    put(C, G.sph(.012, 8, 6), dark, { x: -.055, y: .32, noInk: true }); put(C, G.sph(.01, 8, 6), dark, { x: .07, y: .29, noInk: true });   // dark tips
    for (let i = 0; i < 5; i++) put(C, G.sph(.007, 6, 5), toon(0xffd8c8), { x: -.03 + i * .015, y: .11 + (i % 2) * .035, z: .033, noInk: true });   // little bumps
    return g;
  } });

register('check-folder', { inkWidth: INK_W,
  tags: ['restaurant', 'bill', 'check', 'money', 'paper', 'rich-system'], aliases: ['bill-folder', 'check-presenter'],
  desc: 'The check: a black leather folder (24 x 13 cm) lying open, the bill on the right page with item lines and a big TOTAL, a gold pen clipped in. Lies flat (face +y); stand it up with rx. open: false = closed with the bill sticking out the top.',
  opts: { total: "total line ('$1,284.50')", open: 'true (default) = open, the bill readable', title: "header on the bill ('CHECK')" },
  build: ({ total = '$1,284.50', open = true, title = 'CHECK' } = {}) => {
    const g = new THREE.Group(), lea = toon(0x22202a);
    const bill = ctex(260, 420, (x, w, h) => { x.fillStyle = '#fbf7ee'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a2233'; x.textAlign = 'center'; x.font = '900 40px Helvetica, Arial'; x.fillText(title, w / 2, 52);
      x.fillStyle = '#c7362c'; x.fillRect(20, 70, w - 40, 6); x.fillStyle = '#7d7488'; const rows = [['Lobster', '$190'], ['Lobster', '$190'], ['Steak', '$95'], ['Wine', '$420'], ['Dessert', '$38']];
      x.font = 'bold 22px Helvetica, Arial'; rows.forEach(([a, b], i) => { x.textAlign = 'left'; x.fillText(a, 24, 112 + i * 36); x.textAlign = 'right'; x.fillText(b, w - 24, 112 + i * 36); });
      x.fillStyle = '#2a2233'; x.fillRect(20, 300, w - 40, 4); x.textAlign = 'left'; x.font = '900 28px Helvetica, Arial'; x.fillText('TOTAL', 24, 342); x.textAlign = 'right'; x.font = '900 34px Helvetica, Arial'; x.fillText(total, w - 20, 344, 150); }, { key: 'checkBill' + total + title });
    if (open) { put(g, G.box(.13, .008, .24), lea, { x: -.068, y: .004 }); put(g, G.box(.13, .008, .24), lea, { x: .068, y: .004 });
      put(g, G.plane(.11, .2), toon(0xffffff, { map: bill }), { x: .068, y: .0095, rx: -Math.PI / 2, noInk: true, shadow: false });
      put(g, G.cyl(.005, .005, .13, 8), toon(0xd9a441), { x: -.07, y: .012, rx: Math.PI / 2 }); }
    else { put(g, G.box(.13, .018, .24), lea, { y: .009 }); put(g, G.plane(.11, .07), toon(0xffffff, { map: bill }), { y: .0185, z: -.135, rx: -Math.PI / 2, noInk: true, shadow: false }); }
    return g;
  } });
