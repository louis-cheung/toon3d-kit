// The backyard wedding (Red Flag Tea: "He Spent $40 On Her Engagement Ring", script v2, 2026-11-15).
// 3D props: folding-chair (holdable), folding-table, sheet-cake (+ its fork mountain), fork-pile, wedding-arch, string-lights,
// yard-tree, wood-fence, wedding-dress (the old dress the mom holds up and twirls), bouquet.
// 2D: the travel-app booking screen for phone-chat (screen: 'booking', dispatched by home.js like dating.js / story.js) and the big push
// notification overlay the player draws for shot.notify (drawNotify). Everything that moves is a pure function of the shot clock.
// Look: cel toon on everything, toonGloss on the shiny bits (resin chairs, the cake's piping, plastic forks), ink outlines,
// warm practical glow (string lights) marked practical so mood dimming leaves it alone.
import { THREE, toon, toonGloss, glow, G, put, group, ctex, rng, hex, timeHook, inkAll } from '../core.js';
import { register, raw } from '../registry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const g0 = () => new THREE.Group();
const c01 = (t) => Math.max(0, Math.min(1, t));
const sstep = (t) => { t = c01(t); return t * t * (3 - 2 * t); };
const easeOut = (t) => 1 - Math.pow(1 - c01(t), 3);
const easeBack = (t) => { t = c01(t); const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const css = (c) => '#' + new THREE.Color(hex(c)).getHexString();
const shadeC = (c, k) => '#' + new THREE.Color(hex(c)).multiplyScalar(k).getHexString();
/** k for a "0..1 or [t0, t1]" option at time sec */
const span = (v, sec, dur = .5) => (Array.isArray(v) ? sstep((sec - v[0]) / Math.max(.001, v[1] - v[0])) : typeof v === 'number' ? v : v ? 1 : 0);

// a cylinder from p0 to p1 (both [x, y, z] in the parent's space); call again to move it
const UP = new THREE.Vector3(0, 1, 0);
function rodTo(mesh, p0, p1) {
  const a = new THREE.Vector3(...p0), b = new THREE.Vector3(...p1), d = b.clone().sub(a), l = d.length();
  mesh.position.copy(a).add(b).multiplyScalar(.5); mesh.quaternion.setFromUnitVectors(UP, d.normalize()); mesh.scale.set(1, Math.max(.001, l), 1);
}
/** Ink a small prop with its own thin line now, then mark it done, so a set that builds it with raw() and inks everything at the set's
 *  thick width leaves it alone (a 4 mm fork or a chair leg under a 1.6 cm outline turns black). */
function selfInk(g, w, color) { inkAll(g, w, color); g.traverse((m) => { if (m.isMesh && !m.userData.isInk) m.userData.noInk = true; }); return g; }
const rod = (parent, r, mat, p0, p1) => { const m = put(parent, G.cyl(r, r, 1, 10), mat); rodTo(m, p0, p1); return m; };

// =====================================================================================================================
// folding-chair: the white resin backyard/wedding folding chair
// =====================================================================================================================
register('folding-chair', {
  tags: ['furniture', 'chair', 'wedding', 'backyard', 'outdoor', 'folding', 'red-flag-tea'], aliases: ['wedding-chair', 'resin-chair'],
  desc: 'White resin folding chair (the rented backyard-wedding kind): slatted seat, curved back rest, grey steel legs and cross bars, a soft gloss on the resin. The sitter faces +z (back at -z), seat top .45 m: a seated flat bean goes at root y .08. folded: 0..1 or [t0, t1] folds it flat. carry: true = folded, origin moved to the middle of the back rest so a hand can hold it (attach { cast, hand: "holdR" }, pose hug_chair).',
  opts: { color: 'resin colour (0xf6f3ec white)', metal: 'leg colour (0xb9bfcc)', folded: '0..1 or [t0, t1]', carry: 'true = folded, held by the back rest', tilt: 'lean the chair back (rad), e.g. a chair knocked over' },
  inkWidth: .008,
  build: (o = {}) => {
    const root = g0(), g = group(root), resin = toonGloss(o.color ?? 0xf6f3ec, { cut: .9, gloss: .75 }), metal = toonGloss(o.metal ?? 0xb9bfcc, { cut: .93, gloss: .9 });
    const SY = .45, BZ = -.2;
    // back frame: two posts from the floor to the top of the back rest, the back rest, a lower slat, a foot bar
    for (const s of [-1, 1]) put(g, G.cyl(.014, .014, .9, 10), metal, { x: s * .2, y: .45, z: BZ, rx: -.08 });
    put(g, G.rbox(.46, .17, .035, .015), resin, { y: .8, z: BZ - .03, rx: -.08 });
    put(g, G.rbox(.42, .05, .025, .01), resin, { y: .6, z: BZ - .015, rx: -.08 });
    put(g, G.cyl(.01, .01, .4, 8), metal, { y: .07, z: BZ + .005, rz: Math.PI / 2 });
    // the seat (pivots at the back posts) with three slats drawn as grooves
    const seat = group(g, { y: SY, z: BZ + .02 });
    put(seat, G.rbox(.44, .035, .4, .014), resin, { z: .2 });
    for (const zz of [.1, .2, .3]) put(seat, G.box(.4, .004, .012), toon(0xd9d4ca), { y: .019, z: zz, noInk: true });
    // front legs: from the front of the seat to the floor, plus a cross bar near the floor
    const legs = [-1, 1].map((s) => put(g, G.cyl(.013, .013, 1, 10), metal)), bar = put(g, G.cyl(.01, .01, .4, 8), metal, { rz: Math.PI / 2 });
    const setFold = (k) => {
      seat.rotation.x = -Math.PI / 2 * .96 * k;
      const front = new THREE.Vector3(0, 0, .38).applyAxisAngle(new THREE.Vector3(1, 0, 0), seat.rotation.x).add(seat.position);
      const foot = [0, .01, .22 + (BZ + .03 - .22) * k];
      legs.forEach((m, i) => rodTo(m, [(i ? 1 : -1) * .19, front.y, front.z], [(i ? 1 : -1) * .19, foot[1], foot[2]]));
      bar.position.set(0, .12, foot[2] + (front.z - foot[2]) * .12);
    };
    const fold = o.carry ? 1 : o.folded;
    setFold(span(fold, 0));
    if (Array.isArray(fold)) timeHook(root, (sec) => setFold(span(fold, sec)));   // works inside a set too
    if (o.carry) g.position.set(0, -.78, -BZ + .03);   // hold it by the back rest
    if (o.tilt) g.rotation.x = -o.tilt;
    if (!o.carry && !o.folded && !o.tilt) root.userData.seats = { seat: { at: [0, SY + .022, .22], depth: .42, width: .44 } };   // 2026-11-16, engine/acting.js (open chairs only)
    return selfInk(root, .008);
  },
});

// =====================================================================================================================
// folding-table: the 6 ft plastic folding table, optional plastic table cloth
// =====================================================================================================================
function speckleTex(base, dot) {
  return ctex(256, 128, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); const r = rng(5); x.fillStyle = dot; for (let i = 0; i < 260; i++) x.fillRect(r() * w, r() * h, 1.5, 1.5); }, { key: 'speckle' + base + dot });
}
function clothTex(col, alt, kind) {
  return ctex(512, 256, (x, w, h) => { x.fillStyle = css(col); x.fillRect(0, 0, w, h);
    if (kind === 'gingham') { x.globalAlpha = .45; x.fillStyle = css(alt); for (let i = 0; i < 16; i++) { x.fillRect(i * 32, 0, 16, h); } for (let j = 0; j < 8; j++) x.fillRect(0, j * 32, w, 16); x.globalAlpha = 1; }
    else if (kind === 'dots') { x.fillStyle = css(alt); for (let j = 0; j < 9; j++) for (let i = 0; i < 18; i++) { x.beginPath(); x.arc(i * 30 + (j % 2) * 15 + 6, j * 30 + 10, 4, 0, 7); x.fill(); } }
    x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 3; for (let i = 0; i < 7; i++) { x.beginPath(); x.moveTo(30 + i * 75, 0); x.quadraticCurveTo(50 + i * 75, h / 2, 26 + i * 75, h); x.stroke(); }   // creases from the packet
  }, { key: 'tcloth' + col + alt + kind });
}
register('folding-table', {
  tags: ['furniture', 'table', 'wedding', 'backyard', 'party', 'folding', 'red-flag-tea'], aliases: ['plastic-table', 'banquet-table'],
  desc: 'The 6 ft plastic folding table: speckled white top with a rounded edge on grey folding legs. Top at y .74, len x .76 deep, long side along x. cloth: false | colour | {color, alt, kind: "gingham" | "dots" | "plain"} a cheap plastic party cloth hanging .22 down with packet creases.',
  opts: { len: 'length m (1.8)', cloth: 'false | colour | {color, alt, kind}', top: 'top colour' },
  inkWidth: .01,
  build: (o = {}) => {
    const g = g0(), L = o.len ?? 1.8, D = .76, H = .74, metal = toon(0x9aa0ae);
    put(g, G.rbox(L, .045, D, .02), toon(0xffffff, { map: speckleTex(css(o.top ?? 0xf2f0ea), '#c9c5bc') }), { y: H - .022 });
    for (const sx of [-1, 1]) { for (const sz of [-1, 1]) put(g, G.cyl(.016, .016, H - .05, 8), metal, { x: sx * (L / 2 - .14), y: (H - .05) / 2, z: sz * (D / 2 - .08), rz: sx * .03 });
      put(g, G.cyl(.012, .012, D - .16, 8), metal, { x: sx * (L / 2 - .14), y: .1, rx: Math.PI / 2 }); }
    if (o.cloth) { const C = typeof o.cloth === 'object' ? o.cloth : { color: o.cloth === true ? 0xffffff : o.cloth }, drop = .22;
      const m = toon(0xffffff, { map: clothTex(C.color ?? 0xffffff, C.alt ?? 0xe2463b, C.kind ?? 'plain') });
      put(g, G.box(L + .06, .006, D + .06), m, { y: H + .004 });
      for (const s of [-1, 1]) { put(g, G.box(L + .06, drop, .006), m, { y: H - drop / 2 + .005, z: s * (D / 2 + .03) }); put(g, G.box(.006, drop, D + .06), m, { x: s * (L / 2 + .03), y: H - drop / 2 + .005 }); } }
    return g;
  },
});

// =====================================================================================================================
// plastic forks: one merged mesh (one outline) for any number
// =====================================================================================================================
function forkGeo() {
  const parts = [new THREE.BoxGeometry(.012, .004, .1).translate(0, 0, -.03),          // handle
    new THREE.BoxGeometry(.022, .004, .03).translate(0, 0, .03)];                       // the head
  for (let i = 0; i < 4; i++) parts.push(new THREE.BoxGeometry(.0035, .004, .03).translate(-.0085 + i * .0057, 0, .058));   // tines
  const g = mergeGeometries(parts.map((p) => p.toNonIndexed())); return g;
}
/** n forks heaped in a cone (radius r, height h), every fork its own random tilt. Returns a BufferGeometry. */
function heapGeo(n, r, h, seed = 3) {
  const one = forkGeo(), R = rng(seed), list = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (let i = 0; i < n; i++) {
    const u = Math.sqrt(R()), a = R() * Math.PI * 2, rad = u * r, y = Math.max(0, h * (1 - Math.pow(rad / r, 1.3)) * (.55 + .45 * R())) + .002;
    e.set((R() - .5) * 1.2, R() * Math.PI * 2, (R() - .5) * 1.2); q.setFromEuler(e);
    m.compose(new THREE.Vector3(Math.cos(a) * rad, y, Math.sin(a) * rad), q, new THREE.Vector3(1, 1, 1)); list.push(one.clone().applyMatrix4(m));
  }
  return mergeGeometries(list);
}
register('fork-pile', {
  tags: ['food', 'party', 'wedding', 'cutlery', 'fork', 'joke', 'red-flag-tea'], aliases: ['plastic-forks', 'fork-mountain'],
  desc: 'A heaped mountain of white plastic forks (one merged mesh, so 300 cost nothing), with a few strays spilled round the foot. Origin at the bottom centre.',
  opts: { n: 'forks (300)', r: 'heap radius m (.26)', h: 'heap height m (.24)', color: '0xffffff', spill: 'stray forks round it (8)', seed: '' },
  inkWidth: .0016, inkColor: 0x7a7f96,   // a thin soft grey line: a pure ink outline on a 4 mm fork turns the heap black
  build: (o = {}) => {
    const g = g0(), n = o.n ?? 300, mat = toonGloss(o.color ?? 0xffffff, { cut: .9, gloss: .8 });
    const r = o.r ?? Math.min(.4, .12 + .008 * Math.sqrt(n) * 1.6), h = o.h ?? r * .92;
    put(g, heapGeo(n, r, h, o.seed ?? 3), mat);
    const R = rng(9); for (let i = 0; i < (o.spill ?? 8); i++) { const a = R() * Math.PI * 2, d = r * (1.05 + R() * .5); const f = put(g, forkGeo(), mat, { x: Math.cos(a) * d, y: .003, z: Math.sin(a) * d, ry: R() * 6.3 }); }
    return selfInk(g, .0016, 0x7a7f96);
  },
});

// =====================================================================================================================
// sheet-cake: the small cheap supermarket sheet cake
// =====================================================================================================================
function cakeTopTex(text, gel, rose, o = {}) {
  // text may hold \n or a comma: each part is a line. One short line keeps the old look (italic script, a flourish); several lines are
  // piped big and bold so they read at phone size (sized to fill the top). smear: a dragged pink smear across one corner (the sad cake).
  const lines = String(text).split(/\n|,\s*/).filter(Boolean), multi = lines.length > 1;
  return ctex(512, 360, (x, w, h) => { x.fillStyle = '#fffaf1'; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(230,220,200,.5)'; for (let i = 0; i < 40; i++) { x.beginPath(); x.ellipse((i * 97) % w, (i * 61) % h, 26, 6, i, 0, 7); x.fill(); }   // spatula swirls
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    if (!multi) {
      x.font = 'italic 900 88px Georgia, "Times New Roman", serif';
      x.lineWidth = 10; x.strokeStyle = shadeC(gel, .75); x.strokeText(text, w / 2, h / 2 + 4, w - 70); x.fillStyle = css(gel); x.fillText(text, w / 2, h / 2, w - 70);
      x.fillStyle = 'rgba(255,255,255,.7)'; x.font = 'italic 900 88px Georgia, serif'; x.save(); x.beginPath(); x.rect(0, h / 2 - 40, w, 14); x.clip(); x.fillText(text, w / 2, h / 2, w - 70); x.restore();   // gel shine
      x.strokeStyle = css(gel); x.lineWidth = 5; x.beginPath(); x.moveTo(w * .28, h * .72); x.bezierCurveTo(w * .4, h * .82, w * .6, h * .62, w * .72, h * .74); x.stroke();   // a flourish
    } else {
      const n = lines.length, lh = (h - 40) / n;   // each line sized on its own to fill the width (a short last line, the name, comes out biggest)
      lines.forEach((l, k) => { let f = lh * .92; x.font = `italic 900 ${f}px Georgia, serif`; const mw = x.measureText(l).width; if (mw > w - 44) f *= (w - 44) / mw; x.font = `italic 900 ${f}px Georgia, serif`;
        const y = 20 + lh * (k + .5);
        x.lineWidth = f * .16; x.strokeStyle = shadeC(gel, .7); x.strokeText(l, w / 2, y + 3); x.fillStyle = css(gel); x.fillText(l, w / 2, y);
        x.save(); x.beginPath(); x.rect(0, y - f * .42, w, f * .14); x.clip(); x.fillStyle = 'rgba(255,255,255,.65)'; x.fillText(l, w / 2, y); x.restore(); });   // gel shine
    }
    if (o.smear) { x.save(); x.translate(w * .86, h * .8); x.rotate(-.5); const gr = x.createLinearGradient(-90, 0, 40, 0); gr.addColorStop(0, 'rgba(255,143,176,0)'); gr.addColorStop(1, 'rgba(255,143,176,.85)'); x.fillStyle = gr; x.beginPath(); x.ellipse(-30, 0, 80, 18, 0, 0, 7); x.fill(); x.restore(); }
  }, { key: 'caketop' + text + gel + rose + (o.smear ? ':s' : '') });
}
function clearanceTex(text) {
  return ctex(256, 256, (x, w, h) => { const c = w / 2; x.fillStyle = '#ffd21f'; x.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, r = i % 2 ? c * .8 : c * .97; x.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r); } x.closePath(); x.fill();
    x.lineWidth = 8; x.strokeStyle = '#e2463b'; x.stroke(); x.fillStyle = '#e2463b'; x.textAlign = 'center'; x.textBaseline = 'middle';
    const L = String(text).split('\n'); L.forEach((l, k) => { const big = /%/.test(l); x.font = `900 ${big ? 66 : 34}px Helvetica, Arial`; x.fillText(l, c, c + (k - (L.length - 1) / 2) * (big ? 60 : 44) + (big ? 6 : 0), w * .78); }); }, { key: 'clearance' + text });
}
register('sheet-cake', {
  tags: ['food', 'cake', 'dessert', 'wedding', 'party', 'cheap', 'red-flag-tea'], aliases: ['supermarket-cake', 'cheap-cake'],
  desc: 'A small cheap supermarket sheet cake on a gold cardboard board: white frosting with spatula swirls, gel writing, piped shell borders, frosting roses in two corners with green leaves, a clear plastic lid tipped off beside it. Origin at the board bottom centre (put it on a folding-table top, y .74). text with \\n or commas is piped in big bold lines that read at phone size ("HAPPY RETIREMENT,\\nGARY"). clearance: a yellow CLEARANCE 50% OFF starburst sticker on the lid (or the board when lid: false). sad: true = a squashed corner, a smeared rose and a pink smear. lidOn: true = the clear lid sits on the cake. forks: n puts the fork-pile mountain next to it (forkAt [x, z]); for the box use fork-box.',
  opts: { text: '"CONGRATS"; "HAPPY RETIREMENT,\\nGARY" = big two-line icing', gel: 'gel colour (0x3c7be0)', border: 'shell border colour (0x8ec5ff)', rose: 'rose colour (0xff8fb0)', size: 'scale (1: a quarter sheet, .34 x .25 m)', forks: 'n forks in a heap beside it (0 = none)', forkAt: '[x, z] of the heap ([.42, .02])', lid: 'true = the plastic lid lying beside it (true)', lidOn: 'true = the lid on the cake (off)', slice: 'true = one corner cut out', clearance: "true | 'CLEARANCE\\n50% OFF' text: the starburst sticker (off)", sad: 'true = squashed corner, smeared rose (off)' },
  inkWidth: .006,
  build: (o = {}) => {
    const g = g0(), k = o.size ?? 1, W = .34 * k, D = .25 * k, H = .065 * k, frost = toonGloss(0xfffaf1, { cut: .93, gloss: .5 }), border = toonGloss(o.border ?? 0x8ec5ff, { cut: .9, gloss: .9 });
    // sad: the front-right corner (+x, +z) squashed down and bulged out, as if the box got dropped
    const sq = (x, y, z) => { if (!o.sad) return [x, y, z]; const d = Math.hypot(Math.max(0, x - (W / 2 - .11 * k)), Math.max(0, z - (D / 2 - .1 * k))) / (.13 * k), f = Math.min(1, d) ** 1.4;
      return [x + f * .012 * k, y * (1 - .45 * f) - (y > H * .5 ? .004 * f : 0), z + f * .012 * k]; };
    put(g, G.box(W + .06 * k, .006, D + .06 * k), toonGloss(0xe8b84a, { cut: .9, gloss: 1 }), { y: .003 });   // gold board
    const cake = group(g, { y: .006 });
    const cg = G.rbox(W, H, D, .008 * k); cg.translate(0, H / 2, 0); if (o.sad) { const P = cg.attributes.position; for (let i = 0; i < P.count; i++) P.setXYZ(i, ...sq(P.getX(i), P.getY(i), P.getZ(i))); cg.computeVertexNormals(); }
    put(cake, cg, frost);
    const topY = H + .0062 * k + .0015, topG = new THREE.PlaneGeometry(W - .02 * k, D - .02 * k, 12, 12); topG.rotateX(-Math.PI / 2); topG.translate(0, topY, 0);
    if (o.sad) { const P = topG.attributes.position; for (let i = 0; i < P.count; i++) P.setXYZ(i, ...sq(P.getX(i), P.getY(i), P.getZ(i))); }
    put(cake, topG, toon(0xffffff, { map: cakeTopTex(o.text ?? 'CONGRATS', o.gel ?? 0x3c7be0, o.rose ?? 0xff8fb0, { smear: o.sad }) }), { noInk: true });   // above the rounded box's bevel
    // shell borders along the top and bottom edges
    const shell = G.sph(.009 * k, 10, 8), edges = [];
    for (const [y, r] of [[H, 1], [.004, 1.15]]) {
      for (let i = 0; i <= 22; i++) { const t = i / 22; for (const s of [-1, 1]) edges.push([-W / 2 + t * W, y, s * D / 2, r, 0]); }
      for (let i = 1; i < 16; i++) { const t = i / 16; for (const s of [-1, 1]) edges.push([s * W / 2, y, -D / 2 + t * D, r, 1]); } }
    const shells = mergeGeometries(edges.map(([x, y, z, r, side]) => shell.clone().scale(side ? r * .9 : r * 1.35, r * .75, side ? r * 1.35 : r * .9).translate(...sq(x, y + .002, z))));   // a continuous piped rope of shells
    put(cake, shells, border, { noInk: true });
    // roses in two corners, with leaves (sad: the front one smeared flat and dragged)
    const roseM = toonGloss(o.rose ?? 0xff8fb0, { cut: .9, gloss: .7 }), leafM = toon(0x4fae5a);
    for (const [sx, sz] of [[-1, -1], [1, 1]]) { const cx = sx * (W / 2 - .04 * k), cz = sz * (D / 2 - .04 * k), smear = o.sad && sx > 0, [px, py, pz] = sq(cx, H, cz);
      put(cake, G.sph(.022 * k, 14, 10), roseM, { x: px, y: py + (smear ? .004 : .012) * k, z: pz, s: smear ? [1.9, .3, 1.2] : [1, .7, 1], ry: smear ? .6 : 0 });
      if (!smear) put(cake, G.torus(.014 * k, .006 * k, 16), roseM, { x: cx, y: H + .02 * k, z: cz, rx: Math.PI / 2 });
      for (const a of [.6, 2.4]) put(cake, G.sph(.016 * k, 10, 8), leafM, { x: px + Math.cos(a) * .024 * k * -sx, y: py + .006, z: pz + Math.sin(a) * .018 * k * -sz, s: [1.4, .35, .7], ry: a }); }
    if (o.slice) { put(cake, G.box(.09 * k, H + .002, .08 * k), toon(0xf6d48a), { x: W / 2 - .045 * k, y: H / 2, z: D / 2 - .04 * k, noInk: true }); }
    const lidM = new THREE.MeshToonMaterial({ color: 0xdff2ff, transparent: true, opacity: .35, depthWrite: false });
    let lid = null;
    if (o.lidOn) { lid = put(g, G.rbox(W + .03 * k, H + .04 * k, D + .03 * k, .012), lidM, { y: .006 + (H + .04 * k) / 2, noInk: true, shadow: false }); lid.renderOrder = 3; }
    else if (o.lid !== false) { const side = o.forks && (o.forkAt || [.42])[0] < 0 ? 1 : -1; lid = put(g, G.rbox(W + .05 * k, .05 * k, D + .05 * k, .01), lidM, { x: side * (W + .1 * k), y: .03 * k, z: -.02, rz: -side * .12, noInk: true, shadow: false }); lid.renderOrder = 3; }   // on the side away from the forks
    if (o.clearance) { const t = clearanceTex(o.clearance === true ? 'CLEARANCE\n50% OFF' : o.clearance), sm = new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }), S = .13 * k;
      if (lid) { const st = put(lid, new THREE.PlaneGeometry(S, S), sm, { y: (o.lidOn ? (H + .04 * k) / 2 : .025 * k) + .002, x: -W * .22, z: D * .1, rx: -Math.PI / 2, noInk: true, shadow: false }); st.rotation.z = .3; st.renderOrder = 4; }
      else { const st = put(g, new THREE.PlaneGeometry(S * .8, S * .8), sm, { x: -W * .3, y: .03 * k, z: D / 2 + .031 * k, noInk: true, shadow: false }); st.renderOrder = 4; } }
    selfInk(g, .005);
    if (o.forks) { const fa = o.forkAt || [.42, .02]; const fp = raw('fork-pile', { n: o.forks }); fp.position.set(fa[0], 0, fa[1]); g.add(fp); }
    return g;
  },
});

// =====================================================================================================================
// bouquet: a small hand bouquet (attach to holdR / holdL)
// =====================================================================================================================
register('bouquet', {
  tags: ['flowers', 'wedding', 'bride', 'prop', 'red-flag-tea'], aliases: ['bridal-bouquet', 'flowers-bunch'],
  desc: 'A small round hand bouquet: blush and white roses with green leaves, a ribbon-wrapped stem bundle and two trailing ribbon tails. Origin at the grip (the middle of the stems), flowers up +y. Attach to { cast, hand: "holdR" }.',
  opts: { colors: '[rose colours] ([0xffc2cf, 0xffffff, 0xff8fa8])', ribbon: '0xf4e2c4', size: 'scale (1, about .2 m across)' },
  inkWidth: .006,
  build: (o = {}) => {
    const g = g0(), k = o.size ?? 1, C = o.colors || [0xffc2cf, 0xffffff, 0xff8fa8], rib = toon(o.ribbon ?? 0xf4e2c4);
    put(g, G.cyl(.022 * k, .016 * k, .12 * k, 12), rib, { y: -.01 });
    for (let i = 0; i < 6; i++) put(g, G.sph(.05 * k, 10, 8), toon(0x4f9e4a), { x: Math.cos(i) * .055 * k, y: .07 * k, z: Math.sin(i) * .055 * k, s: [1.2, .45, .7], ry: -i });
    const R = rng(4); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, rr = i === 0 ? 0 : .045 * k; const c = C[i % C.length];
      put(g, G.sph(.032 * k, 14, 10), toonGloss(c, { cut: .92, gloss: .5 }), { x: Math.cos(a) * rr, y: .1 * k + (i === 0 ? .02 * k : R() * .012 * k), z: Math.sin(a) * rr, s: [1, .8, 1] }); }
    for (const s of [-1, 1]) put(g, G.box(.012 * k, .14 * k, .003), rib, { x: s * .014 * k, y: -.12 * k, rz: s * .15 });
    return selfInk(g, .005);
  },
});

// =====================================================================================================================
// wedding-arch: a simple white wooden arch with flower clusters and ribbons that sway
// =====================================================================================================================
function flowerCluster(parent, at, n, size, colors, seed) {
  const g = group(parent, { x: at[0], y: at[1], z: at[2] }), R = rng(seed), leaf = toon(0x4f9a4c), leaf2 = toon(0x6dbb5e);
  for (let i = 0; i < Math.round(n * .8); i++) { const a = R() * 6.3, d = size * (.5 + R() * .7); put(g, G.sph(size * .5, 10, 8), R() < .5 ? leaf : leaf2, { x: Math.cos(a) * d, y: Math.sin(a) * d * .7, z: (R() - .3) * size * .4, s: [1.5, .45, .8], rz: a, ry: R() }); }
  for (let i = 0; i < n; i++) { const a = R() * 6.3, d = size * Math.sqrt(R()) * .9, c = colors[i % colors.length], s = size * (.42 + R() * .25);
    const f = put(g, G.sph(s, 14, 10), toonGloss(c, { cut: .9, gloss: .45 }), { x: Math.cos(a) * d, y: Math.sin(a) * d * .8, z: size * .25 + R() * size * .2, s: [1, .85, .9] });
    put(f, G.torus(s * .55, s * .16, 14), toon(new THREE.Color(hex(c)).multiplyScalar(.8).getHex()), { z: s * .55, noInk: true }); }   // a rose's spiral, suggested
  return g;
}
register('wedding-arch', {
  tags: ['wedding', 'arch', 'backyard', 'flowers', 'ceremony', 'altar', 'red-flag-tea'], aliases: ['ceremony-arch', 'altar-arch'],
  desc: 'A simple DIY wedding arch: two square white-painted wooden posts on little feet, a round top wound with greenery (denser on the left), a big cluster of blush, white and peach roses on the top left, smaller ones on the crown and both posts, and ribbons hanging from the top that sway. The couple stands in front of it (+z). w 1.7 m between posts, 2.4 m tall.',
  opts: { w: 'width between posts (1.7)', h: 'post height before the curve (1.6)', colors: 'flower colours', ribbon: 'ribbon colour (0xf6d6e0)', color: 'wood paint (0xfbf8f2)', lights: 'true = tiny warm fairy lights wound up the posts (practical glow)', sway: 'ribbon sway amount (1)' },
  inkWidth: .012,
  build: (o = {}) => {
    const g = g0(), W = o.w ?? 1.7, H = o.h ?? 1.6, R0 = W / 2, paint = toon(o.color ?? 0xfbf8f2), C = o.colors || [0xffc2cf, 0xffffff, 0xffb68a, 0xff8fa8];
    for (const s of [-1, 1]) { put(g, G.box(.09, H, .09), paint, { x: s * R0, y: H / 2 }); put(g, G.box(.24, .06, .3), paint, { x: s * R0, y: .03 }); }
    put(g, G.torus(R0, .05, 40, Math.PI), paint, { y: H });
    put(g, G.torus(R0 - .09, .022, 40, Math.PI), paint, { y: H });   // an inner rail
    for (let i = 1; i < 6; i++) { const a = i / 6 * Math.PI; put(g, G.box(.02, .1, .02), paint, { x: Math.cos(a) * (R0 - .045), y: H + Math.sin(a) * (R0 - .045), rz: a - Math.PI / 2, noInk: true }); }
    // greenery wound along the top curve and down the left post, denser on the left, then the roses on top of it
    { const R = rng(31), lf = [toon(0x4f9a4c), toon(0x6dbb5e), toon(0x3f7f45)];
      for (let i = 0; i < 46; i++) { const a = Math.PI * (.12 + .8 * (i / 45) ** .8), d = R() * .05; if (R() < (a > Math.PI / 2 ? .95 : .55))
          put(g, G.sph(.07, 8, 6), lf[i % 3], { x: Math.cos(a) * (R0 + d), y: H + Math.sin(a) * (R0 + d), z: .03 + R() * .05, s: [1.6, .5, .8], rz: a + (R() - .5), ry: R() }); }
      for (let i = 0; i < 12; i++) put(g, G.sph(.065, 8, 6), lf[i % 3], { x: -R0 + (R() - .5) * .1, y: H - i * .12, z: .05 + R() * .03, s: [1.5, .5, .8], rz: R() * 3 }); }
    flowerCluster(g, [-R0 * .66, H + R0 * .72, .05], 22, .17, C, 7);
    flowerCluster(g, [-R0 * .05, H + R0 * 1.0, .05], 11, .12, C, 8);
    flowerCluster(g, [-R0, H * .72, .07], 9, .12, C, 10);
    flowerCluster(g, [R0, H * .45, .07], 8, .11, C, 9);
    // ribbons from the top: thin strips that sway (pure function of time)
    const rib = toon(o.ribbon ?? 0xf6d6e0, { side: THREE.DoubleSide }), tails = [];
    for (const [x, len, ph] of [[-R0 * .4, .95, 0], [-R0 * .3, .75, 1.7], [R0 * .55, .85, 3.1], [R0 * .62, .65, 4.4]]) { const t = group(g, { x, y: H + Math.sqrt(Math.max(0, R0 * R0 - x * x)) - .03, z: .06 });
      const strip = put(t, G.box(.035, len, .004), rib, { y: -len / 2 }); tails.push([t, ph]); }
    const sway = o.sway ?? 1;
    timeHook(g, (sec) => { for (const [t, ph] of tails) { t.rotation.z = Math.sin(sec * 1.7 + ph) * .1 * sway; t.rotation.x = Math.sin(sec * 1.2 + ph * 2) * .08 * sway; } });
    if (o.lights) { const pts = []; for (const s of [-1, 1]) for (let i = 0; i < 22; i++) { const t = i / 21, a = t * Math.PI * 7; pts.push([s * R0 + Math.cos(a) * .065, .15 + t * (H - .2), Math.sin(a) * .065]); }
      for (let i = 0; i <= 30; i++) { const a = i / 30 * Math.PI; pts.push([Math.cos(a) * R0, H + Math.sin(a) * R0 + .06, .02]); }
      g.add(bulbs(pts, { size: .016, halo: .1, color: 0xffd69a, seed: 5 })); }
    return g;
  },
});

// =====================================================================================================================
// string-lights: warm bulbs on a sagging cord between any number of points (practical light)
// =====================================================================================================================
let haloTex = null;
function softHalo() { if (haloTex) return haloTex; haloTex = ctex(64, 64, (x, W) => { const r = x.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = r; x.fillRect(0, 0, W, W); }, { key: 'bulb-halo' }); return haloTex; }
/** Bulbs at points (world-ish, parent space): glowing globes + additive halos, a soft twinkle. Practical (mood dimming leaves them). */
function bulbs(pts, o = {}) {
  const g = new THREE.Group(), n = pts.length, col = new THREE.Color(hex(o.color ?? 0xffd38a)), size = o.size ?? .045, R = rng(o.seed ?? 3);
  const globe = mergeGeometries(pts.map((p) => new THREE.SphereGeometry(size, 10, 8).scale(1, 1.25, 1).translate(p[0], p[1] - size * .6, p[2])));
  const gm = put(g, globe, glow(col.clone().lerp(new THREE.Color(1, 1, 1), .55)), { noInk: true, shadow: false }); gm.userData.practical = true;
  if (o.sockets !== false) { const sk = mergeGeometries(pts.map((p) => new THREE.CylinderGeometry(size * .45, size * .5, size * .9, 8).translate(p[0], p[1] + size * .35, p[2]))); put(g, sk, toon(0x2a2430), { noInk: true }); }
  const pos = new Float32Array(n * 3), cc = new Float32Array(n * 3), ph = pts.map(() => R() * 9), geo = new THREE.BufferGeometry();
  pts.forEach((p, i) => pos.set([p[0], p[1] - size * .6, p[2]], i * 3)); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(cc, 3));
  const halo = new THREE.Points(geo, new THREE.PointsMaterial({ size: o.halo ?? size * 6, map: softHalo(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, sizeAttenuation: true }));
  halo.frustumCulled = false; halo.renderOrder = 6; halo.userData.noInk = true; halo.userData.practical = true; g.add(halo);
  const strength = o.strength ?? .8, on = o.on ?? 0;
  const upd = (sec) => { const k = typeof on === 'number' ? (sec < on ? 0 : sec < on + .06 ? 1 : sec < on + .12 ? .2 : 1) : 1;
    for (let i = 0; i < n; i++) { const tw = (.82 + .18 * Math.sin(sec * (2 + (i % 5) * .7) + ph[i])) * k * strength; cc.set([col.r * tw, col.g * tw, col.b * tw], i * 3); }
    geo.attributes.color.needsUpdate = true; gm.material.color.copy(col.clone().lerp(new THREE.Color(1, 1, 1), .55).multiplyScalar(.35 + .65 * k)); };
  timeHook(g, upd); g.userData.update = upd; return g;   // as a prop the player calls update(sec) before the render (exact); inside a set the time hook drives it
}
register('string-lights', {
  kind: 'fx', tags: ['light', 'string-lights', 'fairy-lights', 'party', 'backyard', 'wedding', 'practical', 'rich-look', 'red-flag-tea'], aliases: ['festoon-lights', 'party-lights'],
  desc: 'Warm festoon bulbs on a dark cord that sags between any number of points (a backyard party run). Each bulb is a glowing globe in a little black socket with a soft additive halo and a gentle twinkle; practical, so mood light leaves them bright. Points are in the prop\'s own space.',
  opts: { points: '[[x, y, z], ...] where the cord is tied (at least 2)', sag: 'metres of sag per 4 m of span (.35)', spacing: 'metres between bulbs (.5)', color: 'bulb colour (0xffd38a)', size: 'bulb radius (.045)', halo: 'halo size m (.3)', strength: 'halo brightness (.8)', on: 'sec they switch on (0 = already on)' },
  build: (o = {}) => {
    const g = g0(), P = (o.points || [[-2, 2.6, 0], [2, 2.6, 0]]).map((p) => new THREE.Vector3(...p)), cord = toon(0x1e1a24), sag = o.sag ?? .35, sp = o.spacing ?? .5, pts = [];
    for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], L = a.distanceTo(b), s = sag * L / 4, N = Math.max(2, Math.round(L / sp)), curve = [];
      for (let j = 0; j <= 24; j++) { const t = j / 24, p = a.clone().lerp(b, t); p.y -= s * 4 * t * (1 - t); curve.push(p); }
      put(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curve), 48, .008, 5, false), cord, { noInk: true, shadow: false });
      for (let j = 0; j < N; j++) { const t = (j + .5) / N, p = a.clone().lerp(b, t); p.y -= s * 4 * t * (1 - t); pts.push([p.x, p.y, p.z]); } }
    g.add(bulbs(pts, { size: o.size, halo: o.halo ?? .3, color: o.color, strength: o.strength, on: o.on }));
    g.userData.bulbs = pts; return g;
  },
});

// =====================================================================================================================
// yard-tree: a big leafy backyard tree (clumped canopy, light on top, shade underneath, branches showing)
// =====================================================================================================================
register('yard-tree', {
  tags: ['nature', 'tree', 'outdoor', 'backyard', 'park', 'rich-look', 'red-flag-tea'], aliases: ['shade-tree', 'big-tree'],
  desc: 'A big leafy shade tree for a yard: a thick tapering trunk with two main limbs and a branch stub, a canopy of overlapping leaf clumps in three greens (lighter on top, darker underneath, a few lit leaf flecks), a gentle sway. Much richer than "tree". Origin at the trunk foot.',
  opts: { h: 'height m (6)', seed: 'canopy layout', color: 'main leaf green (0x5aa34a)', sway: 'canopy sway (1)', fall: 'true = a few autumn yellow clumps' },
  inkWidth: .02,
  build: (o = {}) => {
    const g = g0(), h = o.h ?? 6, k = h / 6, R = rng(o.seed ?? 4), bark = toon(0x7a5232), barkD = toon(0x5e3d24);
    put(g, G.cyl(.16 * k, .3 * k, 2.6 * k, 12), bark, { y: 1.3 * k });
    put(g, G.cyl(.34 * k, .42 * k, .25 * k, 12), barkD, { y: .1 * k });   // root flare
    const limb = (p0, p1, r) => rod(g, r, bark, p0, p1);
    limb([0, 2.4 * k, 0], [-.9 * k, 3.9 * k, .1 * k], .11 * k); limb([0, 2.3 * k, 0], [.8 * k, 4.1 * k, -.2 * k], .12 * k); limb([0, 2.0 * k, 0], [.6 * k, 2.6 * k, .45 * k], .05 * k);
    for (let i = 0; i < 5; i++) put(g, G.box(.03 * k, .5 * k, .02), barkD, { x: Math.cos(i * 1.3) * .2 * k, y: (.6 + i * .35) * k, z: Math.sin(i * 1.3) * .2 * k + .02, ry: i, noInk: true });   // bark furrows
    const canopy = group(g, { y: 0 }), base = new THREE.Color(hex(o.color ?? 0x5aa34a));
    const tones = [base.clone().multiplyScalar(.78), base, base.clone().lerp(new THREE.Color(0xd8f08a), .28)];
    const clumps = [];
    for (let i = 0; i < 16; i++) { const a = R() * Math.PI * 2, rr = (.4 + R() * 1.4) * k, y = (3.6 + R() * 2.2) * k - rr * .35, s = (.75 + R() * .55) * k;
      const tone = y > 4.9 * k ? 2 : y < 4.1 * k ? 0 : 1, col = o.fall && R() < .18 ? new THREE.Color(0xf2b83a) : tones[tone];
      clumps.push(put(canopy, new THREE.IcosahedronGeometry(s, 1), toon(col.getHex()), { x: Math.cos(a) * rr, y, z: Math.sin(a) * rr * .8, s: [1, .82, 1], ry: R() * 3 })); }
    put(canopy, new THREE.IcosahedronGeometry(1.5 * k, 1), toon(tones[0].getHex()), { y: 4.0 * k, s: [1.3, .7, 1.1], noInk: true });   // the dark underside mass
    for (let i = 0; i < 26; i++) { const a = R() * 6.3, rr = R() * 1.6 * k; put(canopy, G.sph(.07 * k, 6, 4), toon(0xd9f59a), { x: Math.cos(a) * rr, y: (5 + R() * 1.0) * k, z: Math.sin(a) * rr + .3 * k, s: [1.6, .5, 1], noInk: true }); }   // lit leaf flecks
    const sway = o.sway ?? 1; timeHook(g, (sec) => { canopy.rotation.z = Math.sin(sec * .6) * .012 * sway; canopy.rotation.x = Math.sin(sec * .45 + 1) * .008 * sway; });
    return g;
  },
});

// =====================================================================================================================
// wood-fence: a cedar privacy fence (vertical boards, posts with caps, rails on the back), with an optional gate gap
// =====================================================================================================================
function boardsTex(color, seed) {
  return ctex(512, 256, (x, w, h) => { const R = rng(seed), base = new THREE.Color(hex(color)), n = 16, bw = w / n;
    for (let i = 0; i < n; i++) { x.fillStyle = '#' + base.clone().multiplyScalar(.9 + R() * .18).getHexString(); x.fillRect(i * bw, 0, bw, h);
      x.strokeStyle = 'rgba(70,35,15,.22)'; x.lineWidth = 1.2; for (let j = 0; j < 3; j++) { const gx = i * bw + 4 + R() * (bw - 8); x.beginPath(); x.moveTo(gx, 0); x.bezierCurveTo(gx + 3, h * .3, gx - 3, h * .6, gx + 1, h); x.stroke(); }   // grain
      if (R() < .35) { x.fillStyle = 'rgba(80,40,18,.45)'; x.beginPath(); x.ellipse(i * bw + bw / 2, R() * h, 3, 5, 0, 0, 7); x.fill(); }   // a knot
      x.fillStyle = 'rgba(40,18,8,.55)'; x.fillRect(i * bw, 0, 2, h);   // the gap between boards
      x.fillStyle = 'rgba(60,30,12,.5)'; for (const yy of [h * .12, h * .86]) { x.beginPath(); x.arc(i * bw + bw / 2, yy, 1.8, 0, 7); x.fill(); } }   // nail heads
    x.fillStyle = 'rgba(40,60,20,.25)'; x.fillRect(0, h - 14, w, 14);   // a grass stain at the foot
  }, { key: 'fenceboards' + color + seed });
}
register('wood-fence', {
  tags: ['outdoor', 'fence', 'backyard', 'yard', 'wood', 'suburb', 'red-flag-tea'], aliases: ['privacy-fence', 'cedar-fence'],
  desc: 'A cedar privacy fence run along x (front faces +z): vertical boards with grain, knots and nail heads, square posts with caps every 2.4 m, two rails on the back. gate: {at: x centre, w, open: 0..1 or [t0, t1]} leaves a gap with a board gate hinged on its left that swings open. Origin at the middle of the run, on the ground.',
  opts: { len: 'length m (8)', h: 'height m (1.7)', color: 'board colour (0xc98a5a)', gate: '{at, w (1.1), open}', seed: '' },
  inkWidth: .014,
  build: (o = {}) => {
    const g = g0(), L = o.len ?? 8, H = o.h ?? 1.7, col = o.color ?? 0xc98a5a, post = toon(new THREE.Color(hex(col)).multiplyScalar(.82).getHex()), rail = toon(new THREE.Color(hex(col)).multiplyScalar(.75).getHex());
    const gate = o.gate ? { at: 0, w: 1.1, open: 0, ...o.gate } : null, gaps = gate ? [[gate.at - gate.w / 2, gate.at + gate.w / 2]] : [];
    const runs = []; let x0 = -L / 2; for (const [a, b] of gaps) { runs.push([x0, a]); x0 = b; } runs.push([x0, L / 2]);
    for (const [a, b] of runs) { const w = b - a; if (w < .05) continue; const tex = boardsTex(col, Math.round(a * 7 + 11)); tex.wrapS = THREE.RepeatWrapping; tex.repeat.set(w / 2.4, 1);
      put(g, G.box(w, H, .03), toon(0xffffff, { map: tex }), { x: (a + b) / 2, y: H / 2 + .04 });
      for (const y of [.35, H - .25]) put(g, G.box(w, .09, .05), rail, { x: (a + b) / 2, y, z: -.05 }); }
    const posts = []; for (let x = -L / 2; x <= L / 2 + .01; x += 2.4) posts.push(x);   // posts and rails sit behind the boards: the yard side shows clean boards posts.push(L / 2); if (gate) posts.push(gate.at - gate.w / 2 - .06, gate.at + gate.w / 2 + .06);
    for (const x of [...new Set(posts.map((v) => +v.toFixed(2)))]) { put(g, G.box(.11, H + .18, .11), post, { x, y: (H + .18) / 2, z: -.075 }); put(g, G.box(.15, .04, .15), post, { x, y: H + .2, z: -.075 }); }
    if (gate) { const hinge = group(g, { x: gate.at - gate.w / 2, y: .06, z: .02 }), tex = boardsTex(col, 99); tex.wrapS = THREE.RepeatWrapping; tex.repeat.set(gate.w / 2.4, 1);
      put(hinge, G.box(gate.w - .04, H - .05, .03), toon(0xffffff, { map: tex }), { x: gate.w / 2, y: (H - .05) / 2 });
      put(hinge, G.box(gate.w - .1, .08, .04), rail, { x: gate.w / 2, y: .35, z: -.03 }); put(hinge, G.box(gate.w - .1, .08, .04), rail, { x: gate.w / 2, y: H - .3, z: -.03 });
      rod(hinge, .02, rail, [.06, .35, -.03], [gate.w - .1, H - .3, -.03]);
      put(hinge, G.sph(.025, 8, 6), toonGloss(0x2a2a30), { x: gate.w - .12, y: H * .55, z: .03 });   // latch
      const setO = (k) => { hinge.rotation.y = -1.75 * k; }; setO(span(gate.open, 0)); if (Array.isArray(gate.open)) timeHook(g, (sec) => setO(span(gate.open, sec))); }   // works inside a set too
    return g;
  },
});

// =====================================================================================================================
// wedding-dress: the mom's old wedding dress on a hanger (held up, twirled)
// =====================================================================================================================
function laceTex(base, edge, motif) {   // motif (forty-dollar-ring v2, optional): the lace flowers' colour (default: the base a shade darker)
  return ctex(512, 512, (x, w, h) => { x.fillStyle = css(base); x.fillRect(0, 0, w, h); const lc = motif != null ? css(motif) : shadeC(base, .86);
    x.strokeStyle = lc; x.fillStyle = lc; x.lineWidth = 2;
    for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) { const cx = i * 58 + (j % 2) * 29 + 10, cy = j * 52 + 20;   // little lace flowers
      for (let p = 0; p < 5; p++) { const a = p / 5 * Math.PI * 2; x.beginPath(); x.ellipse(cx + Math.cos(a) * 6, cy + Math.sin(a) * 6, 4, 2.4, a, 0, 7); x.stroke(); } x.beginPath(); x.arc(cx, cy, 1.8, 0, 7); x.fill(); }
    x.globalAlpha = .5; for (let i = 0; i < 18; i++) { x.beginPath(); x.moveTo(i * 30, 0); x.bezierCurveTo(i * 30 + 14, h * .3, i * 30 - 14, h * .6, i * 30 + 6, h); x.stroke(); } x.globalAlpha = 1;   // soft vertical folds
    if (edge) { x.fillStyle = css(edge); for (let i = 0; i < 26; i++) { x.beginPath(); x.arc(i * 20 + 10, h - 6, 10, Math.PI, 0); x.fill(); } x.fillStyle = shadeC(base, .78); for (let i = 0; i < 26; i++) { x.beginPath(); x.arc(i * 20 + 10, h - 12, 2.5, 0, 7); x.fill(); } }   // scalloped hem
  }, { key: 'lace' + base + edge + (motif ?? '') });
}
export { laceTex };
register('wedding-dress', {
  tags: ['wedding', 'dress', 'clothes', 'vintage', 'bride', 'prop', 'red-flag-tea'], aliases: ['old-wedding-dress', 'vintage-dress'],
  desc: 'Her mom\'s old wedding dress on a wire hanger: slightly yellowed ivory lace, a high lace collar, big puff sleeves, a champagne sash with a bow, a long flared skirt with soft folds and a scalloped lace hem. Origin at the hanger hook (hold it up by the hook: attach to { cast, hand: "holdR" }, pose hold_dress). twirl: [t0, t1] swings the skirt out and spins it round once; it always sways a little. The same dress bean-fiancee wears with wedding: true.',
  opts: { color: 'ivory (0xfbf2e0)', motif: 'lace flower colour (default: the colour a shade darker); 0xd9c49a matches bean-fiancee wedding: true', sleeves: 'false = puff sleeves only, no long lace sleeves (default true)', sash: 'sash colour (0xe9c9a0)', len: 'dress length below the hook m (1.1)', twirl: '[t0, t1] spin and flare', hanger: 'false = no hanger', sway: 'idle sway (1)' },
  inkWidth: .01,
  build: (o = {}) => {
    const g = g0(), col = o.color ?? 0xfbf2e0, L = o.len ?? 1.1, lift = { emissive: 0x4a4436 };   // a warm emissive lift: ivory must still read ivory on its shadow side
    const lace = toon(0xffffff, { map: laceTex(col, null, o.motif), ...lift }), laceHem = toon(0xffffff, { map: laceTex(col, shadeC(col, .97), o.motif), side: THREE.DoubleSide, ...lift });
    const plain = toon(col, lift), sash = toonGloss(o.sash ?? 0xe9c9a0, { cut: .92, gloss: .6 });
    if (o.hanger !== false) { const wire = toonGloss(0x9aa0ae, { cut: .9 });
      put(g, G.torus(.035, .006, 14, Math.PI * 1.4), wire, { y: -.02, rz: -.3 });
      rod(g, .006, wire, [0, -.05, 0], [-.21, -.15, 0]); rod(g, .006, wire, [0, -.05, 0], [.21, -.15, 0]); rod(g, .006, wire, [-.21, -.15, 0], [.21, -.15, 0]); }
    const d = group(g, { y: -.14 });   // the shoulders
    put(d, G.cyl(.065, .075, .1, 20), lace, { y: .01 });                     // the high collar
    put(d, G.torus(.07, .012, 20), plain, { y: .06, rx: Math.PI / 2 });
    const bod = put(d, G.cyl(.2, .16, .36, 28), lace, { y: -.16, s: [1, 1, .62] });   // bodice, nipped at the waist
    put(d, G.sph(.2, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), lace, { y: .02, s: [1, .35, .62] });    // shoulder line
    for (const s of [-1, 1]) { const sl = put(d, G.sph(.11, 18, 14), plain, { x: s * .22, y: -.01, s: [1, .9, .85] });   // puff sleeves
      if (o.sleeves !== false) { put(d, G.cyl(.05, .04, .32, 14), lace, { x: s * .27, y: -.2, rz: s * .12 }); put(d, G.torus(.045, .012, 14), plain, { x: s * .29, y: -.36, rx: Math.PI / 2 }); } }   // sleeves: false = puff sleeves only (as on bean-fiancee wedding: true)
    put(d, G.cyl(.165, .165, .07, 28), sash, { y: -.36, s: [1, 1, .64] });   // sash
    const bow = group(d, { y: -.36, z: .11 }); for (const s of [-1, 1]) put(bow, G.sph(.05, 12, 8), sash, { x: s * .05, s: [1.2, .7, .5], rz: s * .3 }); put(bow, G.sph(.025, 10, 8), sash, {});
    for (const s of [-1, 1]) put(bow, G.box(.03, .2, .01), sash, { x: s * .03, y: -.1, rz: s * .12 });
    // the skirt: an open flared cone with wavy folds in the hem, a back side colour inside
    const SL = L - .4, seg = 64, geo = new THREE.CylinderGeometry(.165, .55, SL, seg, 6, true), pos = geo.attributes.position, base = pos.array.slice();
    const skirtG = group(d, { y: -.39 }), sk = put(skirtG, geo, laceHem, { y: -SL / 2, s: [1, 1, .8] });
    put(sk, geo, toon(shadeC(col, .8), { side: THREE.BackSide }), { noInk: true, shadow: false });
    const fold = (flare, phase) => { for (let i = 0; i < pos.count; i++) { const x0 = base[i * 3], y0 = base[i * 3 + 1], z0 = base[i * 3 + 2], t = (SL / 2 - y0) / SL, a = Math.atan2(z0, x0);
        const r = Math.hypot(x0, z0), rr = r * (1 + t * t * flare) + t * .03 * Math.sin(a * 9 + phase); pos.setXYZ(i, Math.cos(a) * rr, y0 + t * t * flare * .08, Math.sin(a) * rr); }
      pos.needsUpdate = true; geo.computeVertexNormals(); };
    fold(0, 0);
    const tw = o.twirl, sway = o.sway ?? 1;
    // update(sec), not timeHook: the skirt's vertices change, and a geometry edited during the render only reaches the GPU on the next frame
    g.userData.update = (sec) => { let fl = 0, spin = 0; if (tw) { const k = c01((sec - tw[0]) / Math.max(.01, tw[1] - tw[0])); fl = Math.sin(k * Math.PI) * .55; spin = sstep(k) * Math.PI * 2; }
      d.rotation.y = spin + Math.sin(sec * 1.3) * .05 * sway; skirtG.rotation.z = Math.sin(sec * 1.7) * .03 * sway; fold(fl, sec * 2 + spin); };
    g.userData.update(0);
    g.userData.bodice = bod;
    return g;
  },
});

// =====================================================================================================================
// 2D: the travel-app booking screen for phone-chat (screen: 'booking')
// =====================================================================================================================
export const BOOKING_DEFAULTS = { app: 'TRIPS', title: 'BOOKING CONFIRMED', place: 'BALI', length: '2 WEEKS', price: '$29,600', dates: 'Jun 14 to 28 · 2 travelers', confettiAt: 0, freezeAt: null, popAt: 0, ref: 'Ref #BL-0412' };
const SW = 600, SH = 1200, INKC = '#2a2233';
function rr(x, X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }
/** The beach photo, drawn in code: turquoise sea, sun, palm, an over-water villa. Fits the box X, Y, W, H. */
export function paintBeach(x, X, Y, W, H, t = 0) {
  x.save(); rr(x, X, Y, W, H, 26); x.clip();
  let gr = x.createLinearGradient(0, Y, 0, Y + H * .55); gr.addColorStop(0, '#5cc4f0'); gr.addColorStop(1, '#bff0ff'); x.fillStyle = gr; x.fillRect(X, Y, W, H);
  x.fillStyle = 'rgba(255,240,180,.55)'; x.beginPath(); x.arc(X + W * .72, Y + H * .2, 70, 0, 7); x.fill(); x.fillStyle = '#fff3b0'; x.beginPath(); x.arc(X + W * .72, Y + H * .2, 38, 0, 7); x.fill();   // sun
  x.fillStyle = 'rgba(255,255,255,.9)'; for (const [cx, cy, s] of [[.2, .14, 1], [.45, .08, .7]]) { x.beginPath(); x.ellipse(X + W * cx, Y + H * cy, 46 * s, 14 * s, 0, 0, 7); x.ellipse(X + W * cx + 30 * s, Y + H * cy - 8 * s, 30 * s, 16 * s, 0, 0, 7); x.fill(); }   // clouds
  const hz = Y + H * .48; gr = x.createLinearGradient(0, hz, 0, Y + H * .8); gr.addColorStop(0, '#1aa6c8'); gr.addColorStop(1, '#5fe0d8'); x.fillStyle = gr; x.fillRect(X, hz, W, H * .35);
  x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 3; for (let i = 0; i < 9; i++) { const yy = hz + 12 + i * 13, ox = (t * 30 + i * 47) % 80; x.beginPath(); for (let k = -1; k < 9; k++) { x.moveTo(X + k * 80 + ox, yy); x.quadraticCurveTo(X + k * 80 + ox + 20, yy - 4, X + k * 80 + ox + 40, yy); } x.stroke(); }
  // over-water villa on stilts (right)
  const vx = X + W * .66, vy = hz + 26; x.fillStyle = '#7a4a2a'; for (let i = 0; i < 5; i++) x.fillRect(vx + i * 26, vy + 14, 5, 28); x.fillStyle = '#c98a4a'; x.fillRect(vx - 8, vy + 6, 128, 12);
  x.fillStyle = '#f2d39a'; x.fillRect(vx + 8, vy - 22, 96, 30); x.fillStyle = '#a0622e'; x.beginPath(); x.moveTo(vx - 6, vy - 20); x.lineTo(vx + 56, vy - 56); x.lineTo(vx + 118, vy - 20); x.closePath(); x.fill();
  x.strokeStyle = INKC; x.lineWidth = 3; x.stroke(); x.fillStyle = '#5a3a20'; x.fillRect(vx + 46, vy - 14, 20, 22);
  // sand
  x.fillStyle = '#ffe2a8'; x.beginPath(); x.moveTo(X, Y + H * .74); x.quadraticCurveTo(X + W * .45, Y + H * .66, X + W, Y + H * .78); x.lineTo(X + W, Y + H); x.lineTo(X, Y + H); x.closePath(); x.fill();
  x.fillStyle = 'rgba(255,255,255,.7)'; x.beginPath(); x.moveTo(X, Y + H * .74); x.quadraticCurveTo(X + W * .45, Y + H * .66, X + W, Y + H * .78); x.lineTo(X + W, Y + H * .79); x.quadraticCurveTo(X + W * .45, Y + H * .685, X, Y + H * .755); x.closePath(); x.fill();   // foam line
  // palm (left)
  const px = X + W * .16, py = Y + H * .96; x.strokeStyle = '#8a5a30'; x.lineWidth = 16; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + 6, py - H * .35, px + 52, py - H * .62); x.stroke();
  x.strokeStyle = '#6a4220'; x.lineWidth = 2; for (let i = 0; i < 9; i++) { const k = i / 9, ax = px + 3 + 46 * k * k, ay = py - H * .62 * k; x.beginPath(); x.moveTo(ax - 7, ay); x.lineTo(ax + 7, ay - 4); x.stroke(); }
  const top = [px + 52, py - H * .62]; x.fillStyle = '#2f9a4a'; x.strokeStyle = INKC; x.lineWidth = 3;
  for (const [a, l] of [[-2.8, 110], [-2.2, 120], [-1.5, 90], [-.6, 120], [0, 110], [.5, 80], [-3.4, 90]]) { const ex = top[0] + Math.cos(a) * l, ey = top[1] + Math.sin(a) * l * .55 + 40;
    x.beginPath(); x.moveTo(top[0], top[1]); x.quadraticCurveTo((top[0] + ex) / 2 + Math.sin(a) * 30, (top[1] + ey) / 2 - 34, ex, ey); x.quadraticCurveTo((top[0] + ex) / 2, (top[1] + ey) / 2 - 6, top[0], top[1] + 6); x.closePath(); x.fill(); x.stroke(); }
  x.fillStyle = '#6a3a1a'; for (const [dx, dy] of [[-6, 8], [6, 10], [0, 16]]) { x.beginPath(); x.arc(top[0] + dx, top[1] + dy, 7, 0, 7); x.fill(); }
  x.restore(); x.lineWidth = 6; x.strokeStyle = INKC; rr(x, X, Y, W, H, 26); x.stroke();
}
const CONF = ['#ff5a7a', '#ffd23f', '#3fc1ff', '#7be07b', '#b07fe0', '#ff8a3c'];
function confetti(x, t, seed = 7) {   // pieces fall from above the screen with a sway and a tumble; t = seconds since the burst
  const R = rng(seed); for (let i = 0; i < 90; i++) { const x0 = R() * SW, v = 260 + R() * 260, d = R() * .5, ph = R() * 9, w = 16 + R() * 14, h = 9 + R() * 10, c = CONF[i % CONF.length], up = R() < .45;
    const u = t - d; if (u < 0) continue; let y = up ? 520 - 900 * u + 700 * u * u : -40 + v * u, xx = x0 + Math.sin(u * 3 + ph) * 26; if (up) xx = SW / 2 + (x0 - SW / 2) * Math.min(1.4, u * 1.6) + Math.sin(u * 3 + ph) * 18;
    if (y > SH + 40) continue; x.save(); x.translate(xx, y); x.rotate(u * 5 + ph); x.scale(1, Math.cos(u * 7 + ph)); x.fillStyle = c; x.fillRect(-w / 2, -h / 2, w, h); x.restore(); }
}
export function drawBooking(x, st) {
  const s = st.sec, pk = st.popAt != null ? easeBack(c01((s - st.popAt) / .3)) : 1;
  // header bar: a little plane mark and the app name (no real logo)
  x.fillStyle = '#ff6a4a'; x.fillRect(0, 80, SW, 104);
  x.save(); x.translate(56, 132); x.rotate(-.5); x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(-22, 0); x.lineTo(22, -3); x.lineTo(26, 0); x.lineTo(22, 3); x.closePath(); x.fill(); x.fillRect(-4, -18, 10, 36); x.fillRect(-20, -8, 6, 16); x.restore();
  x.fillStyle = '#ffffff'; x.font = '900 46px Helvetica, Arial'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(st.app, 96, 134);
  x.font = 'bold 30px Helvetica, Arial'; x.textAlign = 'right'; x.fillText('My trips', SW - 26, 134);
  paintBeach(x, 22, 206, SW - 44, 360, s * .3);
  x.save(); x.translate(SW / 2, 540); x.font = '900 30px Helvetica, Arial'; const pw = x.measureText(st.place + '  ·  ' + (st.where || 'INDONESIA')).width + 56; x.fillStyle = 'rgba(255,255,255,.95)'; rr(x, -pw / 2, -30, pw, 60, 30); x.fill(); x.lineWidth = 4; x.strokeStyle = INKC; x.stroke(); x.fillStyle = INKC; x.font = '900 30px Helvetica, Arial'; x.textAlign = 'center'; x.fillText(st.place + '  ·  ' + (st.where || 'INDONESIA'), 0, 2); x.restore();
  // the confirmed card pops in
  x.save(); x.translate(SW / 2, 600); x.scale(.5 + .5 * pk, .5 + .5 * pk); x.translate(-SW / 2, -600); x.globalAlpha = c01(pk * 1.4);
  x.fillStyle = '#ffffff'; rr(x, 22, 590, SW - 44, 560, 30); x.fill(); x.lineWidth = 6; x.strokeStyle = INKC; x.stroke();
  x.fillStyle = '#23a35a'; x.beginPath(); x.arc(SW / 2, 660, 44, 0, 7); x.fill(); x.lineWidth = 5; x.strokeStyle = INKC; x.stroke();
  x.strokeStyle = '#ffffff'; x.lineWidth = 13; x.lineCap = 'round'; x.beginPath(); x.moveTo(SW / 2 - 21, 660); x.lineTo(SW / 2 - 4, 678); x.lineTo(SW / 2 + 23, 644); x.stroke();
  x.textAlign = 'center'; x.fillStyle = '#23a35a'; x.font = '900 60px Helvetica, Arial'; const words = String(st.title).split(' ');
  if (words.length > 1) { x.fillText(words[0], SW / 2, 754, SW - 70); x.fillText(words.slice(1).join(' '), SW / 2, 816, SW - 70); } else x.fillText(st.title, SW / 2, 786, SW - 70);
  x.fillStyle = INKC; x.font = '900 52px Helvetica, Arial'; x.fillText(st.place + ' · ' + st.length, SW / 2, 892, SW - 60);
  x.fillStyle = '#fff1c2'; rr(x, 70, 936, SW - 140, 120, 22); x.fill(); x.lineWidth = 4; x.strokeStyle = '#e6b23a'; x.stroke();
  x.fillStyle = INKC; x.font = '900 104px Helvetica, Arial'; x.fillText(st.price, SW / 2, 1000, SW - 160);
  x.fillStyle = '#7d7488'; x.font = 'bold 28px Helvetica, Arial'; x.fillText(st.dates, SW / 2, 1092, SW - 60); x.fillText(st.ref, SW / 2, 1128, SW - 60);
  x.restore();
  // confetti: bursts at confettiAt, stops dead at freezeAt (every piece holds where it is)
  if (st.confettiAt != null && s >= st.confettiAt) confetti(x, Math.min(s, st.freezeAt ?? 1e9) - st.confettiAt);
}
export function bookingKey(st) {
  const s = st.sec, fz = st.freezeAt ?? 1e9, live = st.confettiAt != null && s >= st.confettiAt && s < fz && s < st.confettiAt + 4;
  return [st.popAt != null ? Math.round(c01((s - st.popAt) / .35) * 20) : 1, live ? Math.floor(s * 30) : s >= fz ? 'F' : 'D', Math.floor(s * 6)].join(':');   // the waves crawl at 6 fps
}

// =====================================================================================================================
// 2D: the big push notification (player: shot.notify)
// =====================================================================================================================
// shot.notify = { at (sec it slams down), until (sec it slides away; omit = stays), app ('NEWS'), time ('now'), icon: 'study' | 'news' | 'bell',
//   iconColor ('#e2463b'), title ('STUDY: rings under $500 linked to *MORE* divorce'; *word* = red), chip ('recently married women · Francis-Tan & Mialon'),
//   y (card top px at 1080 wide, 175: under the 150 px safe line), px (title font px, 64), dim (darken the frame behind, .15), ding ('ding' | false: the sound,
//   played by tools/voice.py at `at`), dingGain (.5) }
function iconDraw(x, kind, col, S) {
  x.fillStyle = col; rr(x, -S / 2, -S / 2, S, S, S * .24); x.fill(); x.lineWidth = 5; x.strokeStyle = '#0f0d17'; x.stroke();
  x.fillStyle = '#ffffff'; x.strokeStyle = '#ffffff'; x.lineCap = 'round'; x.lineJoin = 'round';
  if (kind === 'news') { rr(x, -S * .3, -S * .28, S * .6, S * .56, 6); x.fill(); x.fillStyle = col; for (let i = 0; i < 3; i++) x.fillRect(-S * .22, -S * .16 + i * S * .14, S * .44, S * .06); }
  else if (kind === 'bell') { x.beginPath(); x.moveTo(-S * .26, S * .14); x.quadraticCurveTo(-S * .24, -S * .3, 0, -S * .3); x.quadraticCurveTo(S * .24, -S * .3, S * .26, S * .14); x.closePath(); x.fill(); x.beginPath(); x.arc(0, S * .22, S * .07, 0, 7); x.fill(); }
  else { x.lineWidth = S * .07; x.beginPath(); x.moveTo(-S * .28, S * .26); x.lineTo(-S * .28, -S * .28); x.moveTo(-S * .28, S * .26); x.lineTo(S * .3, S * .26); x.stroke();   // a chart going up: STUDY
    x.lineWidth = S * .08; x.beginPath(); x.moveTo(-S * .2, S * .12); x.lineTo(-S * .04, -S * .02); x.lineTo(S * .08, S * .06); x.lineTo(S * .26, -S * .2); x.stroke();
    x.beginPath(); x.moveTo(S * .14, -S * .22); x.lineTo(S * .28, -S * .24); x.lineTo(S * .26, -S * .1); x.stroke(); }
}
function wrapWords(x, words, maxW) { const lines = []; let cur = []; for (const w of words) { const t = [...cur, w].map((q) => q.replace(/\*/g, '')).join(' '); if (x.measureText(t).width > maxW && cur.length) { lines.push(cur); cur = [w]; } else cur.push(w); } if (cur.length) lines.push(cur); return lines; }
export function drawNotify(ctx, n, sec, meta) {
  const t0 = n.at ?? 0; if (sec < t0) return; const u = sec - t0, out = n.until != null ? sstep((sec - n.until) / .25) : 0; if (out >= 1) return;
  const W = meta.w, sc = W / 1080, y0 = n.y ?? 175;
  // slam: drops from above in .16 s, overshoots, a squash on impact, settles by .45 s
  const drop = u < .16 ? easeOut(u / .16) : 1, after = u - .16;
  const yy = -520 + (y0 + 520) * drop + (after > 0 ? 26 * Math.sin(Math.min(1, after / .24) * Math.PI) * Math.exp(-after * 3) : 0) - out * (y0 + 620);
  const sq = u >= .16 && u < .3 ? 1 - .06 * Math.sin((u - .16) / .14 * Math.PI) : 1;
  const dim = (n.dim ?? .15) * c01(u / .12) * (1 - out); if (dim > 0) { ctx.save(); ctx.fillStyle = `rgba(10,8,30,${dim})`; ctx.fillRect(0, 0, W, meta.h); ctx.restore(); }
  ctx.save(); ctx.scale(sc, sc);
  const X = 44, CW = 920, px = n.px ?? 64; ctx.font = `900 ${px}px Helvetica, Arial`;
  const lines = wrapWords(ctx, String(n.title ?? 'STUDY: rings under $500 linked to *MORE* divorce').split(' '), CW - 70);
  const chipH = n.chip ? 66 : 0, CH = 128 + lines.length * px * 1.12 + (chipH ? chipH + 26 : 0) + 30;
  ctx.translate(X + CW / 2, yy); ctx.scale(1 / sq * .5 + .5, sq); ctx.translate(-(X + CW / 2), 0);
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 14; ctx.fillStyle = 'rgba(255,255,255,.98)'; rr(ctx, X, 0, CW, CH, 44); ctx.fill(); ctx.restore();
  ctx.lineWidth = 8; ctx.strokeStyle = '#0f0d17'; rr(ctx, X, 0, CW, CH, 44); ctx.stroke();
  ctx.save(); ctx.translate(X + 76, 72); iconDraw(ctx, n.icon || 'study', n.iconColor || '#e2463b', 76); ctx.restore();
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#6f6880'; ctx.font = '900 36px Helvetica, Arial'; ctx.fillText((n.app || 'NEWS').toUpperCase(), X + 134, 72);
  ctx.textAlign = 'right'; ctx.font = 'bold 34px Helvetica, Arial'; ctx.fillText(n.time || 'now', X + CW - 150, 72);   // stays left of the right 140 px safe zone
  ctx.textAlign = 'left'; ctx.font = `900 ${px}px Helvetica, Arial`;
  lines.forEach((ws, i) => { let cx = X + 36; const cy = 128 + px * .55 + i * px * 1.12;
    for (const w of ws) { const red = /^\*.*\*[.,!?]?$/.test(w), txt = w.replace(/\*/g, ''); ctx.fillStyle = red ? '#e2463b' : '#16131f'; ctx.fillText(txt, cx, cy); cx += ctx.measureText(txt + ' ').width; } });
  if (n.chip) { ctx.font = 'bold 34px Helvetica, Arial'; const cw = Math.min(CW - 72, ctx.measureText(n.chip).width + 48), cy = 128 + lines.length * px * 1.12 + 22;
    ctx.fillStyle = '#efeaf6'; rr(ctx, X + 36, cy, cw, chipH, chipH / 2); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#c9c0dc'; ctx.stroke();
    ctx.fillStyle = '#4a4260'; ctx.textAlign = 'left'; ctx.fillText(n.chip, X + 60, cy + chipH / 2 + 1, cw - 48); }
  ctx.restore();
}
