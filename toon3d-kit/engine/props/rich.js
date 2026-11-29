// Rich System props (Ep 1, 2026-11-12): the red convertible, the city bus (outside), the farebox, a traffic light,
// the car showroom, a cane, and the SYSTEM panel (blue glass HUD with a gold reward row, refs 08 and 09).
// Everything that changes over a shot is a pure function of time: update(sec), so frames render in any order.
import { THREE, toon, glow, G, put, group, ctex, rng } from '../core.js';
import { register, find } from '../registry.js';
const g0 = () => new THREE.Group();
const c01 = (t) => Math.max(0, Math.min(1, t));
const sm = (t) => { const k = c01(t); return k * k * (3 - 2 * k); };
const INKC = '#241726';
/** The entry of a [{at, ...}] timeline that applies at sec (later entries win), merged over base. */
const stateAt = (base, steps, sec) => { let st = { ...base }; for (const e of (steps || []).slice().sort((a, b) => a.at - b.at)) if (sec >= e.at) st = { ...st, ...e }; return st; };
/** A canvas texture redrawn only when key(sec) changes. */
function liveTex(w, h, draw, key) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d');
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; let last = null;
  const update = (sec) => { const k = key(sec); if (k === last) return; last = k; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); x.lineCap = x.lineJoin = 'round'; draw(x, w, h, sec); t.needsUpdate = true; };
  update(0); return { tex: t, update };
}


// ---------- the red car's door (v2, 2026-11-12): one builder for the door on the car, the torn-off door prop and the door on the bus ----------
// The door is a group whose origin is the hinge (its front edge, +x end); the panel runs back along -x for 1.5 m, outside face +z.
// crumple 0..1 dents it: vertices pushed in by a fixed noise, the back corner folded, so it reads as a wreck at any size.
function hash3(x, y, z) { const v = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return v - Math.floor(v); }
function carDoor(color = 0xd8322e, crumple = 0) {
  const d = g0(), body = toon(color), dark = toon(0x2a2430), chrome = toon(0xd9dce6), L = 1.5;
  const geo = new THREE.BoxGeometry(L, .5, .07, 14, 6, 1); geo.translate(-L / 2, 0, 0);
  if (crumple > 0) { const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), u = -x / L;
      const n = hash3(Math.round(x * 9), Math.round(y * 12), 0) - .5;
      p.setZ(i, z - crumple * (.07 * n + .16 * Math.sin(u * Math.PI) * (.6 + .4 * Math.cos(y * 9)) + .2 * Math.max(0, u - .7) ** 1.2));
      p.setY(i, y * (1 - crumple * .1 * Math.sin(u * Math.PI)) - crumple * .12 * Math.max(0, u - .6) * (y + .25)); }
    geo.computeVertexNormals(); }
  put(d, geo, body, { y: 0 });
  put(d, G.rbox(1.6, .14, .14, .06), body, { x: -L / 2 - .05, y: .27 - crumple * .03, rz: crumple * .06 });   // the top rail
  put(d, G.box(.16, .035, .03), chrome, { x: -L + .32, y: .12, z: .05, noInk: true }); put(d, G.box(.12, .02, .01), dark, { x: -L + .32, y: .12, z: .066, noInk: true });   // handle
  put(d, G.box(.03, .5, .006), dark, { x: -.02, z: .037, noInk: true });   // seam at the hinge end
  const mir = group(d, { x: -.12, y: .36, z: .07 }); put(mir, G.cyl(.015, .015, .1, 8), dark, { y: -.03, z: .04, rx: 1.2 }); put(mir, G.rbox(.16, .1, .06, .02), body, { y: .02, z: .1 });
  put(mir, G.plane(.12, .07), glow(0xbfe0ff), { y: .02, z: .07, ry: Math.PI, noInk: true });
  return d;
}
/** Torn hinge: jagged grey metal shards and a dangling cable, for the front edge of a ripped-off door (on the car or on the door). */
function tornHinge(parent, x, z, s = 1) {
  const metal = toon(0xb8bcc8), dark = toon(0x3a3440);
  for (const [y, len, a] of [[.18, .14, .5], [.02, .11, -.3], [-.14, .16, .2]]) { put(parent, G.cone(.035, len, 4), metal, { x: x - .02, y, z: z + s * .03, rz: Math.PI / 2 + a, ry: s * .3 }); put(parent, G.box(.06, .05, .03), dark, { x: x + .01, y, z }); }
  const c = new THREE.CatmullRomCurve3([[0, .05, 0], [-.04, -.08, s * .05], [.02, -.2, s * .09]].map((v) => new THREE.Vector3(x + v[0], v[1], z + v[2])));
  put(parent, new THREE.TubeGeometry(c, 12, .01, 6), toon(0x2a6ad8));
}

// ---------- the red convertible ----------
register('sports-car', {
  tags: ['vehicle', 'car', 'rich', 'street', 'convertible', 'rich-system'], aliases: ['convertible', 'red-car'],
  desc: 'Low two-seat convertible (Tyler\'s red car). Front points +x, driver on the -z side. Seat cushion top at y .73 (car space), driver seat at x -.25, z -.33, passenger at x -.25, z +.33; a seated bean of height h sits there with its root at y .73 - .3 h, ry +PI/2 in car space (facing the bonnet). dent: crumpled rear bumper. puff: [t0, t1] stall smoke from the bonnet. doorOff: [t0, t1] one door bends open, rips off and flies forward (+x), leaving a dark doorway with a torn hinge. v3 crash options: rearDamage / rearDamageAt crumple the rear (the bus rolled into it), airbags pop from the wheel and the dash, bumperDrop lets the rear bumper hang from one end and then fall off.',
  opts: { color: 'body colour (red)', dent: 'true = crumpled rear', plate: 'plate text', puff: '[t0, t1] grey stall smoke', lights: 'true = headlights on', doorOff: '[t0, t1] the door rips off over this span (null = normal car)', doorSide: '-1 = driver / street side (-z, the side a bus passing on the left hits; default) | 1 = curb side (+z)', doorGone: 'true = already doorless (the after shot)', fly: 'false = the torn door vanishes at the tear instead of flying (pair with a city-bus hangingDoor appearing at that moment)', hazards: 'true, or a start sec: orange corner lights blink (an alarm going off)',
    rearDamage: '0..1 (0): the rear crumpled by a hit from behind: body shortened, boot lid sprung up, folded metal, a smashed tail light, the plate knocked crooked (0 = the old undamaged car)', rearDamageAt: '[t0, t1]: the crumple happens over this span (0 to rearDamage, or to 1 if rearDamage is 0); before t0 the car is whole',
    airbags: 'true = both airbags out | [t0, t1] they pop out of the wheel and the dash over this span (overshoot, then a slow jiggle)', bumperDrop: "0..1, or [t0, t1] to animate 0 -> 1: the rear bumper bar. 0 attached, .5 one end has let go and it hangs with that end on the road, 1 it has fallen off and lies on the road behind the car. Setting it (or rearDamage) adds the bumper bar, so pass bumperDrop: 0 on the car's earlier shots too" },
  inkWidth: .012,
  build: ({ color = 0xd8322e, dent = false, plate = 'TYLR 1', puff = null, lights = false, doorOff = null, doorSide = -1, doorGone = false, hazards = false, fly = true, rearDamage = 0, rearDamageAt = null, airbags = null, bumperDrop = null } = {}) => {
    const g = g0(), ups = [], withDoor = doorOff || doorGone, body = toon(color), dark = toon(0x2a2430), chrome = toon(0xd9dce6), seat = toon(0xd9c3a0), L = 4.2, W = 1.8;
    const tails = [], pipes = [];
    // lower body: a long rounded wedge, bonnet lower at the front
    const bodyM = put(g, G.rbox(L, .5, W, .2), body, { y: .48 });
    put(g, G.rbox(1.5, .22, W * .96, .1), body, { x: 1.25, y: .7, rz: -.08 });   // bonnet
    const deckM = put(g, G.rbox(1.1, .22, W * .96, .1), body, { x: -1.5, y: .72, rz: .05 });   // rear deck
    for (const s of [-1, 1]) if (!(withDoor && s === doorSide)) put(g, G.rbox(1.6, .2, .16, .07), body, { x: -.1, y: .72, z: s * (W / 2 - .06) });   // door tops (the opening side gets a real door below)
    // cockpit: dark tub, two seats, steering wheel
    put(g, G.box(1.5, .1, W - .3), dark, { x: -.1, y: .62, noInk: true });
    for (const s of [-1, 1]) { put(g, G.rbox(.45, .14, .5, .06), seat, { x: -.25, y: .66, z: s * .33 }); put(g, G.rbox(.13, .4, .48, .06), seat, { x: -.5, y: .86, z: s * .33, rz: .2 }); }
    put(g, G.torus(.15, .025, 20), dark, { x: .35, y: .98, z: -.33, ry: Math.PI / 2, rx: .5 }); put(g, G.cyl(.02, .02, .3, 8), dark, { x: .45, y: .88, z: -.33, rz: .9 });
    // windshield frame + glass
    put(g, G.box(.06, .34, W * .9), chrome, { x: .6, y: .9, rz: -.55 }); put(g, G.box(.04, .3, W * .86), glow(0xbfe6ff, { transparent: true, opacity: .35 }), { x: .62, y: .9, rz: -.55, noInk: true });
    // wheels with rims
    for (const [a, b] of [[-1.35, -1], [1.3, -1], [-1.35, 1], [1.3, 1]]) { put(g, G.cyl(.34, .34, .26, 24), toon(0x1c1820), { x: a, y: .34, z: b * (W / 2 - .05), rx: Math.PI / 2 });
      put(g, G.cyl(.2, .2, .27, 16), chrome, { x: a, y: .34, z: b * (W / 2 - .05), rx: Math.PI / 2, noInk: true }); }
    // lights, grille, plate, tailpipes
    for (const s of [-1, 1]) { put(g, G.sph(.12, 16, 10), glow(lights ? 0xfff6d0 : 0xf4f0e0), { x: L / 2 - .08, y: .58, z: s * .62, s: [.5, .8, 1.4], noInk: true }); tails.push(put(g, G.box(.04, .1, .32), glow(0xff4a4a), { x: -L / 2 + .01, y: .6, z: s * .6, noInk: true })); }
    put(g, G.box(.03, .14, .7), dark, { x: L / 2 + .005, y: .44, noInk: true });
    const plateM = put(g, G.plane(.52, .14), glow(0xffffff, { map: ctex(256, 70, (x, w, h) => { x.fillStyle = '#f6f2ea'; x.fillRect(0, 0, w, h); x.strokeStyle = INKC; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, h - 6); x.fillStyle = '#1f3c88'; x.font = 'bold 50px Helvetica'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(plate, w / 2, h / 2 + 2); }, { key: 'plate' + plate }) }), { x: -L / 2 - .01, y: .42, ry: -Math.PI / 2, noInk: true });
    for (const s of [-1, 1]) pipes.push(put(g, G.cyl(.045, .045, .2, 12), chrome, { x: -L / 2 - .02, y: .3, z: s * .35, rz: Math.PI / 2 }));
    if (dent) {   // crumpled rear: the corner pushed in, a cracked light, a crease
      put(g, G.rbox(.3, .42, W * .7, .05), toon(0xb02622), { x: -L / 2 + .12, y: .48, z: .2, ry: .25, rz: .12 });
      put(g, G.box(.02, .3, .02), dark, { x: -L / 2 + .02, y: .55, z: .55, rz: .6, noInk: true });
    }
    if (puff) {   // stall smoke: grey puffs swelling up from the bonnet
      const pm = new THREE.MeshBasicMaterial({ color: 0x8a8794, transparent: true, depthWrite: false, toneMapped: false }), P = [];
      for (let i = 0; i < 6; i++) { const m = put(g, G.sph(.18, 14, 10), pm.clone(), { x: 1.3 + (i % 3 - 1) * .2, y: .9, z: (i % 2 ? .2 : -.2), noInk: true, shadow: false }); P.push(m); }
      g.userData.update = (sec) => { const k = c01((sec - puff[0]) / Math.max(.01, puff[1] - puff[0])); P.forEach((m, i) => { const kk = c01(k * 1.4 - i * .08); m.visible = kk > 0; m.scale.setScalar(.4 + kk * 2.2); m.position.y = .9 + kk * (.6 + i * .12); m.material.opacity = .85 * (1 - kk * .6); }); };
      ups.push(g.userData.update);
    }
    if (withDoor) {   // a real door on one side: hinge at its front edge (x .65); when it goes, a dark doorway and a torn hinge stay
      const sd = doorSide, zs = sd * (W / 2 + .005), hole = group(g);
      put(hole, G.plane(1.5, .46), glow(0xffffff, { map: ctex(300, 92, (x, w, h) => { x.fillStyle = '#3a2440'; x.fillRect(0, 0, w, h); x.fillStyle = '#d9c3a0'; x.beginPath(); x.roundRect(w * .3, h * .1, w * .34, h * .6, 10); x.fill();
        x.fillStyle = '#2a1830'; x.fillRect(0, h * .78, w, h * .22); x.strokeStyle = '#241726'; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, h - 6); }, { key: 'cardoorhole' }) }), { x: -.1, y: .5, z: zs, ry: sd > 0 ? 0 : Math.PI, noInk: true });
      tornHinge(hole, .64, zs, sd);
      const pivot = group(g, { x: .65, y: .48, z: sd * (W / 2 - .02) }); pivot.scale.z = sd; pivot.add(carDoor(color, 0));   // mirrored on the -z side so the outside face points out
      const sparks = [], sparkM = new THREE.MeshBasicMaterial({ color: 0xffd36a, toneMapped: false, transparent: true });
      for (let i = 0; i < 9; i++) { const m = put(g, G.box(.12, .018, .018), sparkM, { x: .7, y: .5, z: sd * (W / 2 + .05), noInk: true, shadow: false }); m.visible = false; sparks.push([m, hash3(i, 2, 3), hash3(i, 5, 1)]); }
      const set = (sec) => {
        const k = doorGone ? 2 : doorOff ? (sec - doorOff[0]) / Math.max(.01, doorOff[1] - doorOff[0]) : -1;
        hole.visible = k >= .3; pivot.visible = k < (fly ? 1 : .3);
        if (k < .3) { const a = k < 0 ? 0 : sm(k / .3); pivot.position.set(.65, .48, sd * (W / 2 - .02)); pivot.rotation.set(Math.sin(sec * 50) * .03 * a, sd * .75 * a, 0); }
        else if (k < 1) { const u = (k - .3) / .7; pivot.position.set(.65 + 9 * u * u + 1.2 * u, .48 + 1.4 * u - 1.6 * u * u, sd * (W / 2 + .3 + 2.2 * u)); pivot.rotation.set(5 * u, sd * (.75 + 3 * u), 2.5 * u); }
        for (const [m, a, b] of sparks) { const u = (k - .22 - a * .1) / .3; m.visible = u > 0 && u < 1; if (!m.visible) continue;
          m.position.set(.7 + (a - .3) * 1.4 * u, .5 + (b - .2) * u - 1.2 * u * u, sd * (W / 2 + .05 + 1.1 * u * b)); m.rotation.set(0, a * 6, b * 3); sparkM.opacity = 1 - u * .5; }
      };
      set(0); ups.push(set);
    }
    if (hazards) {   // orange corner lights blinking at about 2.5 Hz, like an alarm
      const hm = glow(0xff9a2a), lamps = [];
      for (const [x, z] of [[L / 2 - .1, .82], [L / 2 - .1, -.82], [-L / 2 + .05, .82], [-L / 2 + .05, -.82]]) lamps.push(put(g, G.sph(.07, 12, 8), hm, { x, y: .62, z, s: [1, .7, .7], noInk: true }));
      const h0 = typeof hazards === 'number' ? hazards : -1; ups.push((sec) => { const on = sec >= h0 && Math.floor((sec - h0) * 5) % 2 === 0; hm.color.setHex(on ? 0xffb43a : 0x6a3a1a); });
    }
    // ---- v3 crash options (2026-11-13). None of this is built unless asked for, so the old car is unchanged. ----
    const dmgOn = rearDamage > 0 || !!rearDamageAt, dmgMax = rearDamage > 0 ? Math.min(1, rearDamage) : 1, CR = .45;   // CR: metres the rear is pushed in at full damage
    const dmgAt = (sec) => (!dmgOn ? 0 : rearDamageAt ? dmgMax * sm((sec - rearDamageAt[0]) / Math.max(.01, rearDamageAt[1] - rearDamageAt[0])) : dmgMax);
    if (dmgOn) {   // folded metal at the new rear face, creases down both flanks, the boot lid sprung up, a smashed tail light
      const crush = toon(0x9a1c1a), folds = group(g), creases = group(g);
      for (let i = 0; i < 4; i++) put(folds, G.box(.045, .36 - i * .035, W * (.9 - i * .05)), crush, { x: -.02 - i * .055, y: .47 + (i % 2) * .03, rz: (i % 2 ? -.62 : .62), ry: (i - 1.5) * .07 });   // an accordion: thin plates zigzagging
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) put(creases, G.box(.32, .022, .02), dark, { x: -.25 - i * .22, y: .42 + i * .07, z: s * (W / 2 + .012), rz: (i % 2 ? .5 : -.45), noInk: true });
      for (const [x, ry] of [[-.32, .25], [-.6, -.2]]) put(creases, G.box(.025, .02, W * .85), dark, { x, y: .86, ry, noInk: true });   // buckles across the boot lid
      const shards = []; for (let i = 0; i < 4; i++) shards.push(put(g, G.cone(.03, .07, 3), glow(0xff7a6a), { x: -L / 2 + .05, y: .45 + i * .05, z: .62 + (i - 1.5) * .07, rz: Math.PI / 2 + (i - 1.5) * .5, noInk: true }));
      const setDmg = (k) => {
        bodyM.scale.x = (L - CR * k) / L; bodyM.position.x = CR * k / 2;
        deckM.position.set(-1.5 + CR * k * .9, .72 + .05 * k, 0); deckM.rotation.z = .05 - .24 * k;
        folds.visible = creases.visible = k > .02; folds.position.x = -L / 2 + CR * k; folds.scale.set(1, .4 + .6 * k, 1);
        creases.position.x = -L / 2 + 1.0 + CR * k * .5; creases.scale.set(k, 1, 1);
        tails.forEach((m, i) => { m.position.x = -L / 2 + .01 + CR * k; m.material.color.setHex(k > .35 && i === 1 ? 0x4a1620 : 0xff4a4a); m.rotation.z = i === 1 ? .6 * k : 0; });
        shards.forEach((m) => { m.visible = k > .35; m.position.x = -L / 2 + .03 + CR * k; });
        plateM.position.x = -L / 2 - .01 + CR * k; plateM.position.y = .42 - .04 * k; plateM.rotation.z = .32 * k;
        pipes.forEach((m, i) => { m.position.x = -L / 2 - .02 + CR * k; m.rotation.set(0, (i ? .5 : -.3) * k, Math.PI / 2 - .25 * k); });
      };
      setDmg(dmgAt(0)); ups.push((sec) => setDmg(dmgAt(sec)));
    }
    if (dmgOn || bumperDrop != null) {   // the rear bumper bar: pivots on its driver-side end (-z)
      const bp = group(g), bar = group(bp); bar.position.z = .86;
      put(bar, G.rbox(.16, .13, 1.72, .05), body, {}); put(bar, G.box(.02, .04, 1.62), dark, { x: -.08, noInk: true }); put(bar, G.box(.04, .03, 1.5), chrome, { y: .07, noInk: true });
      const uAt = (sec) => (Array.isArray(bumperDrop) ? c01((sec - bumperDrop[0]) / Math.max(.01, bumperDrop[1] - bumperDrop[0])) : bumperDrop ?? .14 * dmgAt(sec));
      const setBump = (u, k) => {
        const x0 = -L / 2 - .05 + CR * k, a = sm(u / .5), b = c01((u - .5) / .5);
        // phase 1 (u 0..0.5): the +z end lets go, drops to the road and swings out behind the car, with a dying wobble
        let rx = .13 * a + .05 * Math.sin(u * 44) * a * (1 - a) * 2, ry = -.5 * a, y = .22, x = x0, rz = .3 * a, z = -.86;
        if (b > 0) {   // phase 2 (u 0.5..1): the other end lets go, the bar falls flat onto the road, bounces once and settles a little further back
          const fall = c01(b / .55), bounce = b > .55 ? Math.sin(c01((b - .55) / .3) * Math.PI) * .045 : 0;
          y = .22 - .155 * fall * fall + bounce; rx = .13 * (1 - fall); rz = .3 + .25 * fall; x = x0 - .28 * sm(b); ry = -.5 - .15 * sm(b); z = -.86 + .1 * sm(b);
        }
        bp.position.set(x, y, z); bp.rotation.set(rx, ry, rz);
      };
      setBump(uAt(0), dmgAt(0)); ups.push((sec) => setBump(uAt(sec), dmgAt(sec)));
    }
    if (airbags) {   // driver's from the wheel hub, passenger's from the dash, both blowing back toward the seats (-x)
      const pop = Array.isArray(airbags) ? airbags : null;
      for (const [x, y, z, r] of [[.33, .98, -.33, .26], [.5, .84, .33, .27]]) ups.push(airbagParts(g, r, { x, y, z, ry: -Math.PI / 2 }, pop, 1, null));
    }
    if (ups.length) { g.userData.update = (sec) => ups.forEach((f) => f(sec)); g.userData.update(0); }
    return g;
  },
});

register('car-door', {
  tags: ['vehicle', 'car', 'door', 'wreck', 'crash', 'rich-system'], aliases: ['torn-door'],
  desc: 'Tyler\'s red car door on its own (the one the bus takes off): red panel, top rail, handle, wing mirror, torn hinge shards and a cable at its front end. Origin at the hinge end; the panel runs back along -x 1.5 m, outside face +z. crumpled 0..1 dents and folds it.',
  opts: { color: 'red', crumpled: '0..1 (0)', hinge: 'false = no torn hinge bits' },
  inkWidth: .01,
  build: ({ color = 0xd8322e, crumpled = 0, hinge = true } = {}) => { const g = g0(); g.add(carDoor(color, crumpled)); if (hinge) tornHinge(g, .02, .02, 1); return g; },
});

// ---------- the city bus, outside ----------
function busSideTex(route) {
  return ctex(2048, 512, (x, w, h) => {
    x.fillStyle = '#f2f0ea'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#1f8f86'; x.fillRect(0, h * .78, w, h * .1); x.fillStyle = '#f0b43a'; x.fillRect(0, h * .9, w, h * .04);
    // a side ad: the delivery app Ethan rides for
    x.fillStyle = '#ef7d2a'; x.beginPath(); x.roundRect(w * .52, h * .52, w * .3, h * .22, 18); x.fill(); x.strokeStyle = INKC; x.lineWidth = 8; x.stroke();
    x.fillStyle = '#fff6e8'; x.font = 'bold 74px Helvetica'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('EATS  in 20 min', w * .67, h * .63);
    x.fillStyle = '#1f3c88'; x.font = 'bold 60px Helvetica'; x.fillText(route, w * .2, h * .62);
  }, { key: 'busside' + route });
}
register('city-bus', {
  tags: ['vehicle', 'bus', 'transit', 'street', 'city', 'rich-system'], aliases: ['bus'],
  desc: 'Big city bus seen from outside: white and teal, a row of dark windows with passenger heads, a lit destination sign, front doors on the +z side near the front. Front points +x. doors: 0..1 open, or doorsAt: [t0, t1] to open them.',
  opts: { route: 'destination sign ("12 DOWNTOWN")', doors: '0..1', doorsAt: '[t0, t1] doors open over this span', heads: 'true = passenger heads in the windows', hangingDoor: "true = Tyler's red car door snagged on the front bumper, dangling (curb-side front corner)", hangingSide: '1 = +z corner (default) | -1' },
  inkWidth: .014,
  build: ({ route = '12  DOWNTOWN', doors = 0, doorsAt = null, heads = true, hangingDoor = false, hangingSide = 1 } = {}) => {
    const g = g0(), L = 11, W = 2.55, H = 3.05, white = toon(0xf2f0ea), side = toon(0xffffff, { map: busSideTex(route) }), dark = toon(0x262838);
    put(g, G.rbox(L, H - .45, W, .22), white, { y: .45 + (H - .45) / 2 });
    for (const s of [-1, 1]) put(g, G.plane(L - .4, H - .5), side, { y: .45 + (H - .45) / 2 - .05, z: s * (W / 2 + .005), ry: s > 0 ? 0 : Math.PI, noInk: true });
    // windows: a dark glass band each side, framed, with heads
    const glass = glow(0x2c3f6a), frame = toon(0x2a2a36);
    for (const s of [-1, 1]) { put(g, G.box(L - 2.2, 1.0, .03), glass, { x: -.6, y: 2.2, z: s * (W / 2 + .02), noInk: true });
      for (let i = 0; i <= 6; i++) put(g, G.box(.08, 1.04, .05), frame, { x: -.6 - (L - 2.2) / 2 + i * (L - 2.2) / 6, y: 2.2, z: s * (W / 2 + .025), noInk: true });
      if (heads) for (let i = 0; i < 6; i++) if ((i + (s > 0 ? 0 : 1)) % 3 !== 2) { const hx = -.6 - (L - 2.2) / 2 + (i + .5) * (L - 2.2) / 6;
        put(g, G.sph(.17, 14, 10), glow(0x1e2a48), { x: hx, y: 2.2, z: s * (W / 2 - .05), s: [1, 1.15, 1], noInk: true }); put(g, G.box(.5, .25, .1), glow(0x1e2a48), { x: hx, y: 1.85, z: s * (W / 2 - .05), noInk: true }); } }
    // front: big windshield, destination sign, lights
    put(g, G.box(.04, 1.5, W - .3), glow(0x3a5a8a), { x: L / 2 + .14, y: 2.0, noInk: true });   // + .14: the rounded body's bevel stands .13 proud of L / 2
    const sign = ctex(1024, 160, (x, w, h) => { x.fillStyle = '#121018'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffb83a'; x.font = 'bold 110px Courier New, monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(route, w / 2, h / 2 + 6); }, { key: 'bussign' + route });
    put(g, G.plane(W - .5, .34), glow(0xffffff, { map: sign }), { x: L / 2 + .16, y: 2.9, ry: Math.PI / 2, noInk: true });
    for (const s of [-1, 1]) put(g, G.sph(.13, 14, 10), glow(0xfff4cc), { x: L / 2 + .15, y: .85, z: s * .95, s: [.4, 1, 1], noInk: true });
    put(g, G.box(.12, .35, W + .05), dark, { x: L / 2 + .1, y: .55 });   // bumper
    put(g, G.box(.12, .35, W + .05), dark, { x: -L / 2 + .02, y: .55 });
    // wheels
    for (const [a, b] of [[-3.4, -1], [3.2, -1], [-3.4, 1], [3.2, 1]]) { put(g, G.cyl(.52, .52, .34, 24), toon(0x1c1820), { x: a, y: .52, z: b * (W / 2 - .12), rx: Math.PI / 2 }); put(g, G.cyl(.26, .26, .35, 16), toon(0xc9ccd6), { x: a, y: .52, z: b * (W / 2 - .12), rx: Math.PI / 2, noInk: true }); }
    // front doors on +z: two glass leaves that slide apart
    const dg = glow(0x456896), leaves = [];
    for (const s of [-1, 1]) { const lf = group(g, { x: L / 2 - 1.05 + s * .32, y: 1.45, z: W / 2 + .03 }); put(lf, G.box(.62, 2.0, .04), frame, { noInk: true }); put(lf, G.box(.5, 1.8, .05), dg, { noInk: true }); leaves.push([lf, s]); }
    const setDoors = (k) => { for (const [lf, s] of leaves) { lf.position.x = L / 2 - 1.05 + s * (.32 + .3 * k); lf.position.z = W / 2 + .03 + .12 * k; } };
    setDoors(doors);
    if (doorsAt) g.userData.update = (sec) => setDoors(sm((sec - doorsAt[0]) / Math.max(.01, doorsAt[1] - doorsAt[0])));
    if (hangingDoor) {   // the car door hooked on the bumper by its hinge end, outside face forward (+x), the far end dragging to the road at the corner
      const hd = group(g, { x: L / 2 + .16, y: .8, z: -hangingSide * .3, ry: Math.PI / 2 }); hd.scale.x = hangingSide;
      const d = carDoor(0xd8322e, .55); d.rotation.z = .5; hd.add(d); tornHinge(hd, .02, .02, 1);
    }
    return g;
  },
});

// ---------- farebox ----------
// screen states: idle (TAP CARD), declined (red), paid (FARE / BALANCE), each over a timeline.
function drawFare(x, w, h, st) {
  const bg = st.state === 'declined' ? '#e2463b' : st.state === 'paid' ? '#2f9a5a' : '#173a5a';
  x.fillStyle = bg; x.fillRect(0, 0, w, h); x.strokeStyle = '#0d0b12'; x.lineWidth = 14; x.strokeRect(7, 7, w - 14, h - 14);
  x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.textBaseline = 'middle';
  if (st.state === 'declined') { x.font = '900 96px Helvetica'; x.fillText('DECLINED', w / 2, h * .42); x.font = 'bold 50px Helvetica'; x.fillText('INSUFFICIENT FUNDS', w / 2, h * .72); }
  else if (st.state === 'paid') { x.font = 'bold 62px Helvetica'; x.textAlign = 'left'; x.fillText('FARE', 40, h * .3); x.fillText('BALANCE', 40, h * .7); x.textAlign = 'right'; x.font = '900 78px Helvetica'; x.fillText(st.fare, w - 40, h * .3); x.fillText(st.balance, w - 40, h * .7); }
  else { x.font = '900 84px Helvetica'; x.fillText('TAP CARD', w / 2, h * .42); x.font = 'bold 46px Helvetica'; x.fillText('FARE ' + st.fare, w / 2, h * .72); }
}
register('farebox', {
  tags: ['bus', 'transit', 'pay', 'fare', 'rich-system'], aliases: ['fare-machine'],
  desc: 'Bus farebox on a post: a big readable screen (TAP CARD / DECLINED in red / FARE and BALANCE in green), a card pad and a status light. Screen faces +z, top at y 1.2. screens: [{at, state}] changes it over the shot.',
  opts: { state: "'idle' | 'declined' | 'paid'", fare: "'$2.75'", balance: "'$0.00'", screens: '[{at: sec, state, fare, balance}]' },
  inkWidth: .008,
  build: (o = {}) => {
    const base = { state: 'idle', fare: '$2.75', balance: '$0.00', ...o }, g = g0(), body = toon(0x3a3e4e), steel = toon(0xa8adbb);
    put(g, G.cyl(.06, .08, .8, 16), steel, { y: .4 }); put(g, G.rbox(.42, .5, .34, .05), body, { y: .98 });
    const sc = liveTex(640, 400, (x, w, h, sec) => drawFare(x, w, h, stateAt(base, base.screens, sec)), (sec) => stateAt(base, base.screens, sec).state);
    put(g, G.plane(.34, .21), glow(0xffffff, { map: sc.tex }), { y: 1.08, z: .2, rx: -.15, noInk: true });
    put(g, G.rbox(.22, .13, .06, .02), toon(0x26242e), { y: .82, z: .18 });
    put(g, G.plane(.16, .09), glow(0xffffff, { map: ctex(160, 90, (x, w, h) => { x.fillStyle = '#e8eef6'; x.fillRect(0, 0, w, h); x.strokeStyle = '#3a4a6a'; x.lineWidth = 5; for (const r of [14, 26, 38]) { x.beginPath(); x.arc(w / 2 - 20, h / 2, r, -.8, .8); x.stroke(); } }, { key: 'pad' }) }), { y: .82, z: .212, noInk: true });
    const lamp = put(g, G.sph(.035, 12, 8), glow(0x7a7f8e), { y: 1.27, noInk: true });
    g.userData.update = (sec) => { sc.update(sec); const st = stateAt(base, base.screens, sec).state; lamp.material.color.setHex(st === 'declined' ? (Math.floor(sec * 6) % 2 ? 0xff3a30 : 0x7a1a18) : st === 'paid' ? 0x3cff7a : 0x7a7f8e); };
    g.userData.update(0); return g;
  },
});

// ---------- traffic light ----------
register('traffic-light', {
  tags: ['street', 'city', 'road', 'signal', 'rich-system'], aliases: ['stoplight', 'signal'],
  desc: 'Traffic light on a pole with an arm: red, amber and green lamps. Faces +z. state, or screens: [{at, state}] to switch (red to green).',
  opts: { state: "'red' | 'amber' | 'green'", screens: '[{at, state}]', arm: 'arm length (1.6)' },
  build: (o = {}) => {
    const base = { state: 'red', ...o }, g = g0(), k = toon(0x2e3040), arm = o.arm ?? 1.6;
    put(g, G.cyl(.07, .09, 4.2, 12), k, { y: 2.1 }); put(g, G.box(arm, .1, .1), k, { x: arm / 2, y: 4.1 });
    const box = group(g, { x: arm - .1, y: 3.55 }); put(box, G.rbox(.36, 1.0, .3, .06), toon(0xe0b42a));
    const L = {}; [['red', .3, 0xff3a30], ['amber', 0, 0xffb42a], ['green', -.3, 0x3cff7a]].forEach(([n, y, c]) => { L[n] = [put(box, G.cyl(.12, .12, .04, 18), glow(0x3a3440), { y, z: .16, rx: Math.PI / 2, noInk: true }), c]; put(box, G.box(.3, .04, .14), k, { y: y + .13, z: .2, noInk: true }); });
    g.userData.update = (sec) => { const st = stateAt(base, base.screens, sec).state; for (const n in L) L[n][0].material.color.setHex(n === st ? L[n][1] : 0x3a3440); };
    g.userData.update(0); return g;
  },
});

// ---------- car showroom ----------
register('car-showroom', {
  tags: ['building', 'cars', 'dealership', 'rich', 'street', 'rich-system'], aliases: ['dealership', 'showroom'],
  desc: 'Glass car showroom front: tall glass wall, a bright white floor, the same red convertible on a turntable in the window, spot lights, a sign on top. Front faces +z, 9 m wide.',
  opts: { sign: "sign text ('PRESTIGE MOTORS')", carColor: 'colour of the car in the window', price: "price card on a stand beside the car ('$148,000'); off by default", priceAt: '[x, z] of the price stand ([2.3, -1.0])', decal: 'true = the name in gold letters on the glass, low enough to read from a bus window' },
  inkWidth: .014,
  build: ({ sign = 'PRESTIGE  MOTORS', carColor = 0xd8322e, price = null, priceAt = [2.3, -1.0], decal = false } = {}) => {
    const g = g0(), W = 9, H = 4.6, D = 5, frame = toon(0x2a2c38);
    put(g, G.box(W, .1, D), toon(0xf4f2ee), { y: .05, z: -D / 2 }); put(g, G.box(W, H, .2), toon(0xd8dae4), { y: H / 2, z: -D });
    for (const s of [-1, 1]) put(g, G.box(.3, H, D), toon(0xd8dae4), { x: s * (W / 2), y: H / 2, z: -D / 2 });
    put(g, G.box(W + .4, .5, D + .2), toon(0x22242e), { y: H + .2, z: -D / 2 });
    put(g, G.plane(W - .6, .9), glow(0xffffff, { map: ctex(1600, 160, (x, w, h) => { x.fillStyle = '#16141c'; x.fillRect(0, 0, w, h); x.fillStyle = '#e6c25a'; x.font = 'bold 120px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(sign, w / 2, h / 2 + 6); }, { key: 'showsign' + sign }) }), { y: H + .2, z: .02, noInk: true });
    put(g, G.box(W, H, .04), glow(0xcfe8ff, { transparent: true, opacity: .16, depthWrite: false }), { y: H / 2, z: 0, noInk: true });
    for (let i = 0; i <= 4; i++) put(g, G.box(.08, H, .1), frame, { x: -W / 2 + i * W / 4, y: H / 2, noInk: true });
    put(g, G.cyl(1.9, 1.9, .12, 40), toon(0xeceaf2), { y: .16, z: -2.4 });
    const car = find('sports-car').build({ color: carColor }); car.position.set(0, .22, -2.4); car.rotation.y = .5; car.traverse((m) => { if (m.isMesh && !m.userData.isInk) m.userData.noInk = false; }); g.add(car);
    for (const x of [-2.6, 0, 2.6]) put(g, G.cone(.25, .35, 16), glow(0xfff6dc), { x, y: H - .3, z: -1.4, noInk: true });
    if (decal) put(g, G.plane(2.5, .42), glow(0xffffff, { transparent: true, map: ctex(1400, 200, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = 'rgba(22,20,28,.72)'; x.fillRect(0, 0, w, h); x.fillStyle = '#e6c25a'; x.font = 'bold 130px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(sign, w / 2, h / 2 + 6, w - 60); }, { key: 'showdecal' + sign }) }), { y: 2.45, z: .04, noInk: true });
    if (price) {   // a price card on a chrome stand, angled to the street, beside the car
      const st = group(g, { x: priceAt[0], z: priceAt[1], ry: -.25 * Math.sign(priceAt[0] || 1) }), chrome = toon(0xd9dce6);
      put(st, G.cyl(.25, .3, .05, 24), chrome, { y: .17 }); put(st, G.cyl(.025, .025, 1.0, 10), chrome, { y: .65 });
      put(st, G.box(1.0, .66, .04), toon(0x16141c), { y: 1.38 });
      put(st, G.plane(.94, .6), glow(0xffffff, { map: ctex(940, 600, (x, w, h) => { x.fillStyle = '#fbf6ea'; x.fillRect(0, 0, w, h); x.strokeStyle = '#e6c25a'; x.lineWidth = 18; x.strokeRect(14, 14, w - 28, h - 28);
        x.fillStyle = '#2b2230'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'bold 70px Helvetica'; x.fillText('SPECIAL', w / 2, 130); x.fillStyle = '#d5322c'; x.font = '900 200px Helvetica'; x.fillText(price, w / 2, 340, w - 70); x.fillStyle = '#2b2230'; x.font = 'bold 54px Helvetica'; x.fillText('DRIVE TODAY', w / 2, 500); }, { key: 'price' + price }) }), { y: 1.38, z: .022, noInk: true });
    }
    return g;
  },
});

register('cane', { tags: ['old', 'walking', 'prop', 'rich-system'], aliases: ['walking-stick'], desc: 'Wooden walking cane with a curved handle, 0.9 m. Stands on y 0.', opts: {},
  build: () => { const g = g0(), m = toon(0x6a4630); put(g, G.cyl(.012, .014, .82, 10), m, { y: .41 }); put(g, G.torus(.05, .013, 14, Math.PI), m, { x: .05, y: .82 }); return g; } });

register('tip-sign', { tags: ['bus', 'sign', 'handwritten', 'rich-system'], desc: 'Handwritten cardboard sign taped up by the driver: "TIPS? @bigmike_drives" (no app logos). Faces +z, 0.36 x 0.26 m.',
  opts: { text: 'two lines, \\n separated' },
  build: ({ text = 'TIPS?\n@bigmike_drives' } = {}) => { const g = g0();
    const t = ctex(720, 520, (x, w, h) => { x.fillStyle = '#d9b98a'; x.fillRect(0, 0, w, h); x.fillStyle = '#c9a676'; for (let i = 0; i < 9; i++) x.fillRect(0, i * 60 + 10, w, 4);
      x.fillStyle = 'rgba(240,240,220,.75)'; x.fillRect(w * .4, -10, 140, 60); x.fillStyle = '#1c1830'; x.textAlign = 'center'; x.textBaseline = 'middle';
      const L = text.split('\n'); x.font = 'bold 150px "Marker Felt", "Chalkboard SE", "Comic Sans MS", sans-serif'; x.fillText(L[0], w / 2, h * .34);
      x.font = 'bold 70px "Marker Felt", "Chalkboard SE", "Comic Sans MS", sans-serif'; x.fillText(L[1] || '', w / 2, h * .74, w - 40); }, { key: 'tip' + text });
    put(g, G.box(.36, .26, .006), toon(0xffffff, { map: t }), { rz: .04 }); return g; } });

// ---------- the SYSTEM panel ----------
// A floating blue glass HUD (refs 08, 09): cut corners, cyan edge glow, "SYSTEM" and "V1.0" in the corners, a big title,
// then rows. A reward row is gold and can fill; a task row can carry a countdown; a load row is a progress bar.
// open: [t0, t1] unfolds it from a bright line; flicker: [t0, t1] a ghost flash (the flash-forward); out: sec it blinks out.
function panelShape(x, X, Y, w, h, c) { x.beginPath(); x.moveTo(X + c, Y); x.lineTo(X + w - c, Y); x.lineTo(X + w, Y + c); x.lineTo(X + w, Y + h - c); x.lineTo(X + w - c, Y + h); x.lineTo(X + c, Y + h); x.lineTo(X, Y + h - c); x.lineTo(X, Y + c); x.closePath(); }
function drawPanel(x, W, H, o, sec) {
  const cy = '#7fe8ff', gold = '#ffd36a';
  panelShape(x, 20, 20, W - 40, H - 40, 46); const bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, 'rgba(18,40,92,.88)'); bg.addColorStop(1, 'rgba(10,22,58,.9)'); x.fillStyle = bg; x.fill();
  x.save(); panelShape(x, 20, 20, W - 40, H - 40, 46); x.clip(); x.strokeStyle = 'rgba(127,232,255,.08)'; x.lineWidth = 2; for (let i = 0; i < W; i += 36) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); } for (let j = 0; j < H; j += 36) { x.beginPath(); x.moveTo(0, j); x.lineTo(W, j); x.stroke(); }
  const sweep = ((sec * .5) % 1.6) - .3; const sg = x.createLinearGradient(W * sweep - 200, 0, W * sweep + 200, H * .3); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(.5, 'rgba(200,240,255,.12)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = sg; x.fillRect(0, 0, W, H); x.restore();
  x.shadowColor = cy; x.shadowBlur = 26; x.strokeStyle = cy; x.lineWidth = 9; panelShape(x, 20, 20, W - 40, H - 40, 46); x.stroke(); x.shadowBlur = 0;
  x.lineWidth = 3; x.strokeStyle = 'rgba(127,232,255,.6)'; panelShape(x, 40, 40, W - 80, H - 80, 36); x.stroke();
  x.fillStyle = cy; x.font = 'bold 34px Helvetica'; x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillText('SYSTEM', 80, 84); x.fillRect(80, 106, 160, 3); x.textAlign = 'right'; x.fillText('V1.0', W - 80, 84);
  let y = 120;
  if (o.kicker) { x.textAlign = 'center'; x.fillStyle = '#bfefff'; x.font = 'bold 52px Helvetica'; x.fillText(o.kicker, W / 2, y + 40); y += 80; }
  if (o.title) { const lines = String(o.title).split('\n'); x.textAlign = 'center'; x.shadowColor = cy; x.shadowBlur = 30; x.fillStyle = '#f4fcff'; const tp = o.titleSize || 112, lh = o.titleSize ? tp * 1.05 : 118; x.font = `900 ${tp}px Helvetica`;   // titleSize (Ep 3, default 112): title px on the 1024-wide panel
    lines.forEach((l, i) => x.fillText(l, W / 2, y + 70 * tp / 112 + i * lh, W - 160)); x.shadowBlur = 0; y += 40 + lines.length * lh;
    x.strokeStyle = cy; x.lineWidth = 4; x.beginPath(); x.moveTo(W * .2, y); x.lineTo(W * .45, y); x.moveTo(W * .55, y); x.lineTo(W * .8, y); x.stroke();
    x.fillStyle = cy; x.beginPath(); x.moveTo(W / 2, y - 16); x.lineTo(W / 2 + 18, y); x.lineTo(W / 2, y + 16); x.lineTo(W / 2 - 18, y); x.closePath(); x.fill(); y += 40; }
  for (const r of o.rows || []) {
    const isGold = r.kind === 'reward', col = isGold ? gold : cy, rh = r.kind === 'load' ? 150 : 210, X = 80, w = W - 160;
    x.fillStyle = isGold ? 'rgba(90,64,10,.55)' : 'rgba(20,60,120,.6)'; panelShape(x, X, y, w, rh, 26); x.fill();
    if (isGold && r.fill) { const k = sm((sec - r.fill[0]) / Math.max(.01, r.fill[1] - r.fill[0])); x.save(); panelShape(x, X, y, w, rh, 26); x.clip(); const fg = x.createLinearGradient(X, 0, X + w, 0); fg.addColorStop(0, 'rgba(255,200,80,.55)'); fg.addColorStop(1, 'rgba(255,230,140,.35)'); x.fillStyle = fg; x.fillRect(X, y, w * k, rh); x.restore(); }
    x.shadowColor = col; x.shadowBlur = 18; x.strokeStyle = col; x.lineWidth = 6; panelShape(x, X, y, w, rh, 26); x.stroke(); x.shadowBlur = 0;
    // icon: a gift for rewards, a clipboard for tasks
    const ix = X + 90, iy = y + rh / 2; x.strokeStyle = col; x.fillStyle = col; x.lineWidth = 7;
    if (isGold) { x.fillRect(ix - 42, iy - 14, 84, 52); x.fillRect(ix - 50, iy - 34, 100, 22); x.fillStyle = 'rgba(90,64,10,1)'; x.fillRect(ix - 6, iy - 34, 12, 72); x.beginPath(); x.ellipse(ix - 18, iy - 44, 18, 10, -.4, 0, 7); x.ellipse(ix + 18, iy - 44, 18, 10, .4, 0, 7); x.stroke(); }
    else if (r.kind === 'task') { x.beginPath(); x.roundRect(ix - 38, iy - 50, 76, 100, 10); x.stroke(); x.fillRect(ix - 18, iy - 60, 36, 18); for (let k = 0; k < 3; k++) { x.beginPath(); x.moveTo(ix - 24, iy - 16 + k * 26); x.lineTo(ix - 16, iy - 8 + k * 26); x.lineTo(ix - 4, iy - 24 + k * 26); x.stroke(); x.fillRect(ix + 4, iy - 18 + k * 26, 22, 6); } }
    if (r.kind === 'load') { const k = r.loadAt ? c01((sec - r.loadAt[0]) / Math.max(.01, r.loadAt[1] - r.loadAt[0])) : .6; x.fillStyle = '#bfefff'; x.font = 'bold 50px Helvetica'; x.textAlign = 'left'; x.fillText(r.label || 'LOADING', X + 40, y + 50);
      x.strokeStyle = cy; x.lineWidth = 4; x.strokeRect(X + 40, y + 88, w - 80, 34); x.fillStyle = cy; x.fillRect(X + 46, y + 94, (w - 92) * k, 22); }
    else { x.textAlign = 'left'; x.fillStyle = col; x.font = 'bold 48px Helvetica'; x.fillText(r.label || '', X + 170, y + 62); x.fillStyle = isGold ? '#ffe9a8' : '#f4fcff'; x.font = `900 ${r.size || 70}px Helvetica`; x.fillText(r.text || '', X + 170, y + 140, w - 200);
      if (r.countdown != null) { const s = Math.max(0, Math.ceil(r.countdown - Math.max(0, sec - (r.countAt || 0)))); const t = `${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
        x.textAlign = 'right'; x.fillStyle = '#ff8a7a'; x.font = '900 58px Courier New, monospace'; x.fillText(t, X + w - 34, y + 62); } }
    y += rh + 30;
  }
  if (o.footer) { x.textAlign = 'center'; x.fillStyle = Math.floor(sec * 2.4) % 2 ? '#7fe8ff' : '#f4fcff'; x.font = '900 60px Helvetica'; x.fillText(o.footer, W / 2, y + 40); }
}
register('system-panel', {
  kind: 'fx', tags: ['ui', 'system', 'hud', 'game', 'reward', 'rich-system'], aliases: ['system', 'hud-panel'],
  desc: 'The SYSTEM: a floating blue glass panel with a cyan edge glow, SYSTEM / V1.0 corners, a big title and rows (task with countdown, gold reward that fills, loading bar). Always faces the camera. open [t0,t1] unfolds it from a bright line; flicker [t0,t1] is a ghost flash; out: sec it blinks away.',
  opts: { w: 'width in m (1.2)', aspect: 'height / width (.75)', kicker: 'small line above the title', title: 'big title, \\n for two lines', rows: "[{kind: 'task'|'reward'|'load', label, text, size, fill: [t0,t1], countdown: sec, countAt, loadAt: [t0,t1]}]", footer: 'blinking line at the bottom', titleSize: 'title font px on the 1024-wide panel (112); bigger for a one-word shout or an emoji (Ep 3)', bob: 'metres of slow up-down float (0)', open: '[t0, t1]', flicker: '[t0, t1]', out: 'sec', opacity: 'max opacity (1)', sparkle: 'true = the fairy twinkle: six small four-point stars (white, pale gold, pink) twinkling on the corners and just above the top edge, clear of the text. Off by default' },
  build: (o = {}) => {
    const { w = 1.2, aspect = .75, open = null, flicker = null, out = null, opacity = 1, bob = 0 } = o, W = 1024, H = Math.round(1024 * aspect), g = g0(), card = group(g);
    const lt = liveTex(W, H, (x, ww, hh, sec) => drawPanel(x, ww, hh, o, sec), (sec) => Math.floor(sec * 12));
    const m = new THREE.MeshBasicMaterial({ map: lt.tex, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
    const face = put(card, G.plane(w, w * aspect), m, { noInk: true, shadow: false }); face.renderOrder = 10;
    const halo = ctex(256, 192, (x, ww, hh) => { const r = x.createRadialGradient(ww / 2, hh / 2, 10, ww / 2, hh / 2, ww / 2); r.addColorStop(0, 'rgba(110,210,255,.7)'); r.addColorStop(1, 'rgba(110,210,255,0)'); x.fillStyle = r; x.fillRect(0, 0, ww, hh); }, { key: 'panel-halo' });
    const hm = new THREE.MeshBasicMaterial({ map: halo, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    const hp = put(card, G.plane(w * 1.6, w * aspect * 1.6), hm, { z: -.01, noInk: true, shadow: false }); hp.renderOrder = 9;
    const line = put(card, G.plane(w * 1.05, .012), new THREE.MeshBasicMaterial({ color: 0xcff6ff, transparent: true, depthWrite: false, toneMapped: false }), { z: .002, noInk: true, shadow: false }); line.renderOrder = 11;
    card.userData.billboard = true;
    const stars = o.sparkle ? panelSparkles(card, w, w * aspect) : null;   // v3: the fairy guide's twinkle, off by default
    g.userData.update = (sec) => { lt.update(sec); if (bob) card.position.y = bob * Math.sin(sec * 2.2);
      let sy = 1, a = opacity, la = 0;
      if (open) { const k = (sec - open[0]) / Math.max(.01, open[1] - open[0]); sy = Math.max(.002, sm(k * 1.2 - .2)); la = k < 0 ? 0 : k < 1 ? 1 - sm(k) : 0; a *= k <= 0 ? 0 : 1; }
      if (flicker) { const k = (sec - flicker[0]) / Math.max(.01, flicker[1] - flicker[0]); a *= k < 0 || k > 1 ? 0 : (Math.floor(sec * 24) % 3 ? .55 : .15) * Math.sin(Math.PI * k); }
      if (out != null && sec >= out) { const k = (sec - out) / .25; sy = Math.max(.002, 1 - sm(k)); la = k < 1.2 ? 1 - c01(k - .2) : 0; a *= k < 1 ? 1 : 0; }
      face.scale.y = sy; hp.scale.y = sy; m.opacity = a; hm.opacity = a * .8; line.material.opacity = la; card.visible = a > .001 || la > .001;
      if (stars) stars(sec, a * sm((sy - .7) / .3)); };
    g.userData.update(0); return g;
  },
});

// ---------- Ep 1 v2 street props (2026-11-12): the empty bike rack, the cut lock, the bus-zone sign, her building's entrance ----------
register('cut-lock', {
  tags: ['bike', 'lock', 'stolen', 'street', 'rich-system'], aliases: ['cut-cable-lock'],
  desc: 'A cut cable bike lock lying on the ground: a loose coil of blue-sheathed cable, two cut ends showing bright frayed steel, the yellow lock head. Lies on y 0, about 0.5 m across.',
  opts: { color: 'cable sheath colour (blue)' }, inkWidth: .006,
  build: ({ color = 0x2f6ad8 } = {}) => {
    const g = g0(), sheath = toon(color), steel = toon(0xe8ecf4), head = toon(0xf0b43a), dark = toon(0x2a2430);
    const pts = []; for (let i = 0; i <= 40; i++) { const t = i / 40, a = t * Math.PI * 3.3, r = .2 - .05 * t + .02 * Math.sin(t * 17); pts.push(new THREE.Vector3(Math.cos(a) * r + t * .12, .022 + .01 * Math.sin(a * 2), Math.sin(a) * r * .8)); }
    const c = new THREE.CatmullRomCurve3(pts); put(g, new THREE.TubeGeometry(c, 90, .018, 8), sheath);
    for (const [p, tg] of [[pts[0], c.getTangent(0)], [pts[40], c.getTangent(1)]]) {   // cut ends: bright steel stubs and splayed wires
      const e = group(g, { x: p.x, y: p.y, z: p.z }); e.lookAt(p.x + tg.x * (p === pts[0] ? -1 : 1), p.y, p.z + tg.z * (p === pts[0] ? -1 : 1));
      put(e, G.cyl(.015, .015, .04, 10), steel, { z: .02, rx: Math.PI / 2 });
      for (let k = 0; k < 4; k++) put(e, G.cyl(.004, .004, .05, 5), steel, { x: (k - 1.5) * .008, y: (k % 2 - .5) * .01, z: .055, rx: Math.PI / 2 + (k - 1.5) * .25, rz: (k - 1.5) * .3, noInk: true });
    }
    const lh = group(g, { x: .05, y: .045, z: .02, ry: .6 }); put(lh, G.rbox(.13, .08, .07, .02), head); put(lh, G.cyl(.022, .022, .075, 14), dark, { x: .04, rx: Math.PI / 2 }); put(lh, G.cyl(.012, .012, .08, 8), steel, { x: .04, noInk: true, rx: Math.PI / 2 });
    return g;
  },
});

register('bike-rack', {
  tags: ['bike', 'rack', 'street', 'sidewalk', 'stolen', 'rich-system'], aliases: ['bicycle-rack'],
  desc: 'Sidewalk bike rack: three steel hoops on a base rail, no bike in it. lock "cut" puts the cut cable lock on the ground beside the middle hoop (the stolen-bike read). Runs along x, 1.6 m long, hoops 0.85 m tall, stands on y 0.',
  opts: { lock: "'cut' (default) | 'none'", hoops: 'number of hoops (3)', color: 'hoop colour' }, inkWidth: .01,
  build: ({ lock = 'cut', hoops = 3, color = 0x3a6ab0 } = {}) => {
    const g = g0(), m = toon(color), base = toon(0x5a5f70), span = .7;
    put(g, G.box(span * (hoops - 1) + .5, .04, .08), base, { y: .02 });
    for (let i = 0; i < hoops; i++) { const x = (i - (hoops - 1) / 2) * span, h = group(g, { x });
      for (const s of [-1, 1]) put(h, G.cyl(.028, .028, .62, 12), m, { z: s * .25, y: .31 });
      put(h, G.torus(.25, .028, 20, Math.PI), m, { y: .62, ry: Math.PI / 2 });
      put(h, G.box(.012, .05, .3), toon(0xf0b43a), { y: .5, noInk: true });   // a yellow reflector band
    }
    if (lock === 'cut') { const l = find('cut-lock').build(); l.position.set(.08, .0, .42); l.rotation.y = .4; g.add(l); }
    return g;
  },
});

register('bus-zone-sign', {
  tags: ['street', 'sign', 'bus', 'parking', 'rich-system'], aliases: ['no-parking-sign'],
  desc: 'Street sign on a pole: red NO PARKING header, a bus pictogram, BUS ZONE and TOW AWAY. No agency names. Faces +z, sign centre at y 2.1.',
  opts: { text: "middle line ('BUS ZONE')" },
  build: ({ text = 'BUS ZONE' } = {}) => {
    const g = g0(), k = toon(0x6a7080);
    put(g, G.cyl(.035, .04, 2.6, 10), k, { y: 1.3 });
    const t = ctex(400, 640, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d5322c'; x.lineWidth = 18; x.strokeRect(9, 9, w - 18, h - 18);
      x.fillStyle = '#d5322c'; x.fillRect(9, 9, w - 18, 150); x.fillStyle = '#ffffff'; x.font = '900 64px Helvetica'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('NO', w / 2, 52); x.fillText('PARKING', w / 2, 118, w - 50);
      x.fillStyle = '#1f3c88'; x.beginPath(); x.roundRect(w / 2 - 95, 190, 190, 130, 22); x.fill(); x.fillStyle = '#ffffff'; x.fillRect(w / 2 - 75, 210, 150, 55); x.fillStyle = '#1f3c88'; x.fillRect(w / 2 - 2, 210, 4, 55);
      x.fillStyle = '#ffffff'; x.beginPath(); x.arc(w / 2 - 50, 322, 20, 0, 7); x.arc(w / 2 + 50, 322, 20, 0, 7); x.fill();
      x.fillStyle = '#d5322c'; x.font = '900 78px Helvetica'; x.fillText(text, w / 2, 430, w - 50); x.fillStyle = '#241726'; x.font = 'bold 48px Helvetica'; x.fillText('TOW AWAY', w / 2, 520); x.fillText('ANY TIME', w / 2, 580); }, { key: 'buszone' + text });
    put(g, G.box(.42, .66, .02), toon(0xffffff, { map: t }), { y: 2.1, z: .045 });
    return g;
  },
});

register('apartment-entrance', {
  tags: ['building', 'apartment', 'entrance', 'street', 'home', 'rich-system'], aliases: ['her-building'],
  desc: 'Madison\'s apartment building front: a warm brick facade 7 m wide and 9 m tall, a green awning with the address, double glass doors with a lit lobby behind, two steps, planters, an intercom, rows of windows with curtains (some lit). Front faces +z, the door at x 0.',
  opts: { name: "awning text ('THE WILLOWS')", number: "address ('220')", w: 'width (7)' }, inkWidth: .012,
  build: ({ name = 'THE WILLOWS', number = '220', w = 7 } = {}) => {
    const g = g0(), H = 9, brick = ctex(512, 512, (x, W, Hh) => { x.fillStyle = '#c4583e'; x.fillRect(0, 0, W, Hh); x.strokeStyle = '#e9b49a'; x.lineWidth = 4;
      for (let r = 0; r < 16; r++) { const y = r * 32; x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); for (let c = 0; c < 9; c++) { const xx = c * 64 + (r % 2) * 32; x.beginPath(); x.moveTo(xx, y); x.lineTo(xx, y + 32); x.stroke(); } }
      x.fillStyle = 'rgba(120,40,30,.25)'; for (let i = 0; i < 30; i++) x.fillRect((i * 97) % W, (i * 61) % Hh, 60, 28); }, { key: 'brick', repeat: [3, 4] });
    put(g, G.box(w, H, .4), toon(0xffffff, { map: brick }), { y: H / 2, z: -.2 });
    put(g, G.box(w + .2, .35, .55), toon(0xe8dcc8), { y: H, z: -.15 }); put(g, G.box(w + .1, .25, .5), toon(0xe8dcc8), { y: 3.2, z: -.15 });   // cornice, belt course
    // lobby doors: frame, two glass leaves, warm lobby light behind
    put(g, G.box(2.0, 2.6, .1), toon(0x1f3a32), { y: 1.3 + .3, z: .02 });
    put(g, G.plane(1.8, 2.4), glow(0xffffff, { map: ctex(360, 480, (x, W, Hh) => { const gr = x.createLinearGradient(0, 0, 0, Hh); gr.addColorStop(0, '#ffe2a8'); gr.addColorStop(1, '#f0a868'); x.fillStyle = gr; x.fillRect(0, 0, W, Hh);
      x.fillStyle = '#b0603a'; x.fillRect(0, Hh * .78, W, Hh * .22); x.fillStyle = '#7a4a8a'; x.fillRect(W * .15, Hh * .35, W * .25, Hh * .43); x.fillStyle = '#3f8a6a'; x.beginPath(); x.arc(W * .78, Hh * .55, 40, 0, 7); x.fill();
      x.fillStyle = '#1f3a32'; x.fillRect(W / 2 - 6, 0, 12, Hh); x.fillStyle = '#e6c25a'; x.fillRect(W / 2 - 40, Hh * .5, 20, 60); x.fillRect(W / 2 + 20, Hh * .5, 20, 60); }, { key: 'lobby' }) }), { y: 1.5, z: .08, noInk: true });
    for (let i = 0; i < 2; i++) put(g, G.box(2.6 - i * .3, .15, .5 - i * .2), toon(0xcfcbd8), { y: .075 + i * .15, z: .3 - i * .1 });   // steps
    // awning with the name and the address
    const aw = ctex(800, 200, (x, W, Hh) => { x.fillStyle = '#2f7a5a'; x.fillRect(0, 0, W, Hh); x.fillStyle = '#ffffff'; x.font = 'bold 88px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(name, W / 2, Hh * .42, W - 40);
      x.font = 'bold 54px Helvetica'; x.fillText(number, W / 2, Hh * .82); }, { key: 'awn' + name + number });
    put(g, G.box(2.6, .08, 1.1), toon(0x2f7a5a), { y: 3.0, z: .55 }); put(g, G.box(2.6, .55, .04), toon(0xffffff, { map: aw }), { y: 2.75, z: 1.1 });
    for (const s of [-1, 1]) put(g, G.cyl(.025, .025, 3.0, 8), toon(0x2a2c38), { x: s * 1.25, y: 1.5, z: 1.08 });
    for (const s of [-1, 1]) { const pl = group(g, { x: s * 1.75, z: .45 }); put(pl, G.box(.6, .5, .6), toon(0x3a3f5a), { y: .25 }); put(pl, G.sph(.38, 14, 10), toon(0x4f9a55), { y: .7, s: [1, .8, 1] }); put(pl, G.sph(.08, 8, 6), toon(0xf08aa0), { x: .15, y: .9, z: .2 }); }
    put(g, G.box(.22, .34, .06), toon(0xd9dce6), { x: 1.15, y: 1.5, z: .06 }); for (let i = 0; i < 4; i++) put(g, G.box(.12, .04, .02), toon(0x2a2c38), { x: 1.15, y: 1.6 - i * .07, z: .1, noInk: true });   // intercom
    // windows: three floors above the awning, curtains, some lit
    const curtains = ['#f08aa0', '#7fb8e0', '#f0c060', '#b48ad8', '#8fd0a0'];
    for (let fl = 0; fl < 3; fl++) for (let c = 0; c < 4; c++) { const x0 = -w / 2 + .9 + c * (w - 1.8) / 3, y0 = 4.3 + fl * 1.6, lit = (fl * 4 + c) % 3 === 1;
      put(g, G.box(1.0, 1.15, .08), toon(0xe8dcc8), { x: x0, y: y0, z: .02 });
      put(g, G.plane(.85, 1.0), glow(0xffffff, { map: ctex(170, 200, (x, W, Hh) => { x.fillStyle = lit ? '#ffe0a0' : '#3a4a7a'; x.fillRect(0, 0, W, Hh); x.fillStyle = curtains[(fl + c) % 5]; x.fillRect(0, 0, W * .3, Hh); x.fillRect(W * .7, 0, W * .3, Hh);
        x.fillStyle = '#e8dcc8'; x.fillRect(W / 2 - 4, 0, 8, Hh); x.fillRect(0, Hh / 2 - 4, W, 8); }, { key: 'win' + lit + ((fl + c) % 5) }) }), { x: x0, y: y0, z: .07, noInk: true });
      put(g, G.box(1.1, .08, .25), toon(0xe8dcc8), { x: x0, y: y0 - .6, z: .1 }); }
    put(g, G.box(.5, .5, .04), toon(0xffffff, { map: ctex(200, 200, (x, W) => { x.fillStyle = '#1f3a32'; x.fillRect(0, 0, W, W); x.fillStyle = '#e6c25a'; x.font = 'bold 110px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(number, W / 2, W / 2 + 6, W - 20); }, { key: 'addr' + number }) }), { x: -1.4, y: 2.3, z: .04 });
    return g;
  },
});

register('delivery-bag', {
  tags: ['delivery', 'food', 'bag', 'eats', 'rich-system'], aliases: ['eats-bag', 'food-bag'],
  desc: 'Orange insulated food-delivery bag with a generic EATS mark, a zip line and two black carry straps. Origin at the strap grip (top centre), so it hangs from a hand: attach {cast, hand} with at [0, -.07, 0]. 0.36 x 0.3 x 0.26 m.',
  opts: { color: 'orange', label: "mark text ('EATS')", open: 'true = top flap open, food boxes showing' }, inkWidth: .008,
  build: ({ color = 0xef7d2a, label = 'EATS', open = false } = {}) => {
    const g = g0(), dark = toon(0x2a2430), side = ctex(256, 220, (x, w, h) => { x.fillStyle = '#' + new THREE.Color(color).getHexString(); x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(0,0,0,.12)'; x.fillRect(0, h * .78, w, h * .22);
      x.fillStyle = '#fff6e8'; x.beginPath(); x.roundRect(w * .12, h * .3, w * .76, h * .38, 18); x.fill(); x.fillStyle = '#ef7d2a'; x.font = '900 70px Helvetica'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(label, w / 2, h * .5 + 3, w * .7);
      x.strokeStyle = '#2a2430'; x.lineWidth = 5; x.setLineDash([10, 8]); x.beginPath(); x.moveTo(8, 14); x.lineTo(w - 8, 14); x.stroke(); }, { key: 'dbag' + color + label });
    put(g, G.rbox(.36, .3, .26, .04), toon(color), { y: -.27 });
    for (const sz of [1, -1]) put(g, G.plane(.32, .27), toon(0xffffff, { map: side }), { y: -.27, z: sz * .132, ry: sz > 0 ? 0 : Math.PI, noInk: true });   // the EATS mark, front and back
    if (open) { put(g, G.box(.3, .08, .2), toon(0xf6f2ea), { y: -.1 }); put(g, G.rbox(.36, .03, .26, .01), toon(color), { y: -.08, z: -.2, rx: -1.2 }); }
    for (const s of [-1, 1]) { const c = new THREE.CatmullRomCurve3([[s * .12, -.13, 0], [s * .08, -.02, 0], [0, .0, 0]].map((v) => new THREE.Vector3(...v))); put(g, new THREE.TubeGeometry(c, 10, .012, 6), dark); }
    return g;
  },
});

// =====================================================================================================
// Ep 1 v3 (draft 5, 2026-11-13): the food in Tyler's car, the crash and the food gag, the fairy twinkle, Ethan's thumbs-up,
// Mike's PA mic. Everything here is a pure function of time (update(sec)).
// =====================================================================================================
const backOut = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 + 2.70158 * (u - 1) ** 3 + 1.70158 * (u - 1) ** 2);
const INK3 = 0x241726, NOODLE = 0xf7d57c, NOODLE2 = 0xf0c04e, SAUCE = 0xc8582a, SCALLION = 0x5cbc48, CARROT = 0xf28a34, CHOP = 0xdcae72;
const _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion();
/** Keep obj level in its character's own frame, whatever the hand that holds it is doing: its world rotation becomes the character's
 *  facing (times `local`, a quaternion in character space). Call it from update(sec). Off a character (placed in the world) it does nothing. */
function levelTo(obj, local) {
  let r = obj.parent; while (r && !r.userData.rig) r = r.parent; if (!r) return;
  obj.parent.updateWorldMatrix(true, false); obj.parent.getWorldQuaternion(_qa); r.getWorldQuaternion(_qb);
  obj.quaternion.copy(_qa.invert().multiply(_qb)); if (local) obj.quaternion.multiply(local);
}
/** A flat (unlit) colour, like the flat cast's hair and hats, with an optional tint multiplied in (match a character's tint). */
function flatC(color, tint) { const c = new THREE.Color(color); if (tint != null) c.multiply(new THREE.Color(tint)); return new THREE.MeshBasicMaterial({ color: c, toneMapped: false }); }
/** A tube along pts with its own ink hull, so it can grow along its length (grow(k) sets the draw range of both). */
function inkTube(parent, pts, r, mat, w = .008, seg = 28) {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), geo = new THREE.TubeGeometry(c, seg, r, 7), ig = new THREE.TubeGeometry(c, seg, r + w, 7);
  const m = put(parent, geo, mat, { noInk: true, shadow: false }), ink = put(parent, ig, new THREE.MeshBasicMaterial({ color: INK3, side: THREE.BackSide }), { noInk: true, shadow: false });
  // round the ends: a small ball at each end (ink and body)
  const ends = [c.getPoint(0), c.getPoint(1)].map((p) => [put(parent, G.sph(r, 10, 8), mat, { x: p.x, y: p.y, z: p.z, noInk: true, shadow: false }), put(parent, G.sph(r + w, 10, 8), ink.material, { x: p.x, y: p.y, z: p.z, noInk: true, shadow: false })]);
  const n = geo.index.count;
  return { mesh: m, curve: c, grow: (k) => { const d = Math.max(0, Math.round(n * k / 6) * 6); geo.setDrawRange(0, d); ig.setDrawRange(0, d); const p = c.getPoint(Math.max(.001, k)); ends[1].forEach((e) => { e.position.copy(p); e.visible = k > .01; }); ends[0].forEach((e) => { e.visible = k > .01; }); } };
}
/** A wavy noodle strand: from a to b with `waves` wiggles of amplitude amp across the line. */
function wavy(a, b, waves, amp, seed, n = 12) {
  const r = rng(seed), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], side = [d[2], 0, -d[0]], sl = Math.hypot(...side) || 1, up = [0, 1, 0], ph = r() * 6;
  return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, w = Math.sin(t * Math.PI * 2 * waves + ph) * amp, v = Math.cos(t * Math.PI * 2 * waves * .7 + ph) * amp * .5;
    return [a[0] + d[0] * t + side[0] / sl * w + up[0] * v, a[1] + d[1] * t + v, a[2] + d[2] * t + side[2] / sl * w]; });
}

// ---------- airbag ----------
/** Builds one airbag under parent at `at` (it blows out along its local +z); returns its update(sec). */
function airbagParts(parent, r, at, pop, inflate = 1, sag = null) {
  const pivot = group(parent, at), puff = group(pivot), m = toon(0xf7f5ef), seam = toon(0xd9d6e2);
  put(puff, G.sph(r, 30, 22), m, { z: r * .85, s: [1, .86, .72] });
  for (const [a, b, c, k] of [[.55, .32, .5, .5], [-.52, .3, .55, .46], [.05, -.48, .55, .48], [.48, -.34, .42, .4], [-.4, -.3, .42, .42]]) put(puff, G.sph(r * k, 16, 12), m, { x: r * a, y: r * b, z: r * (c + .55) });
  put(puff, G.torus(r * .5, r * .035, 24), seam, { z: r * 1.45, noInk: true });   // the stitched seam on the face of the bag
  const dust = [], dm = []; for (let i = 0; i < 6; i++) { const mm = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, toneMapped: false }); dm.push(mm);
    dust.push([put(pivot, G.sph(r * .3, 10, 8), mm, { noInk: true, shadow: false }), Math.cos(i * 1.05) * r * 1.3, Math.sin(i * 1.05) * r * 1.1]); }
  const set = (sec) => {
    let k = inflate, u = 1;
    if (pop) { u = (sec - pop[0]) / Math.max(.01, pop[1] - pop[0]); k = inflate * backOut(c01(u)); if (u > 1) k *= 1 + .04 * Math.sin((sec - pop[1]) * 22) * Math.exp(-(sec - pop[1]) * 5); }
    if (sag) k *= 1 - .45 * sm((sec - sag[0]) / Math.max(.01, sag[1] - sag[0]));
    pivot.visible = k > .01; puff.scale.set(Math.max(.01, k), Math.max(.01, k * (1 - .1 * (1 - c01(u)))), Math.max(.01, k));
    const du = pop ? c01((sec - pop[0]) / (Math.max(.01, pop[1] - pop[0]) * 4)) : 1;   // a puff of white powder as it bursts, gone by 4x the pop time
    dust.forEach(([d, x, y], i) => { d.visible = pop != null && du > 0 && du < 1; d.position.set(x * (.4 + du), y * (.4 + du), r * (1 + du)); d.scale.setScalar(.5 + du * 1.6); dm[i].opacity = .7 * (1 - du); });
  };
  set(0); return set;
}
register('airbag', {
  kind: 'prop', tags: ['car', 'crash', 'airbag', 'wreck', 'rich-system'], aliases: ['air-bag'],
  desc: 'A blown-up airbag: a fat white puffy pillow with a stitched seam, for the slapstick crash. Its origin is the mount (a wheel hub or a dash panel) and it blows out along +z. pop [t0, t1] scales it in from nothing with an overshoot and a puff of white powder, then it jiggles; sag [t0, t1] lets it half deflate. sports-car airbags: [t0, t1] already places two in Tyler\'s car.',
  opts: { size: 'radius in metres (.27)', inflate: '0..1 (1)', pop: '[t0, t1] pops out over this span', sag: '[t0, t1] half deflates over this span' }, inkWidth: .01,
  build: ({ size = .27, inflate = 1, pop = null, sag = null } = {}) => { const g = g0(), set = airbagParts(g, size, {}, pop, inflate, sag); g.userData.update = set; set(pop ? pop[1] + .5 : 0); return g; },
});

// ---------- the fairy twinkle on the SYSTEM panel ----------
const starTex = () => ctex(128, 128, (x, W) => { const c = W / 2, gr = x.createRadialGradient(c, c, 0, c, c, c * .9); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(.25, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, W, W);
  x.fillStyle = '#fff'; x.beginPath(); x.moveTo(c, 6); x.quadraticCurveTo(c + 8, c - 8, W - 6, c); x.quadraticCurveTo(c + 8, c + 8, c, W - 6); x.quadraticCurveTo(c - 8, c + 8, 6, c); x.quadraticCurveTo(c - 8, c - 8, c, 6); x.fill(); }, { key: 'fairystar' });
/** Six twinkling four-point stars on a panel card (w x h, centred, facing +z). Returns update(sec, opacity). */
function panelSparkles(card, w, h) {
  const S = [];   // [x, y, size, colour, phase, speed]: four on the corners, two just above the top edge, all off the text
  for (const [x, y, s, c, ph, sp] of [[-.5, .5, .13, 0xffffff, 0, 2.6], [.5, .5, .1, 0xffe39a, 1.7, 3.1], [-.5, -.5, .1, 0xffc2e8, 3.1, 2.2], [.5, -.5, .13, 0xffffff, 4.4, 2.9], [-.2, .62, .07, 0xffc2e8, 2.2, 3.6], [.27, .6, .08, 0xffe39a, 5.1, 3.3]]) {
    const m = new THREE.MeshBasicMaterial({ map: starTex(), color: c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    const p = put(card, G.plane(1, 1), m, { x: x * w + Math.sign(x) * w * .01, y: y >= .5 ? (y - .5) * w + h / 2 : -h / 2 + (y + .5) * w, z: .004, noInk: true, shadow: false }); p.renderOrder = 12; S.push([p, m, s * w, ph, sp]);
  }
  return (sec, a) => { for (const [p, m, s, ph, sp] of S) { const tw = Math.max(0, Math.sin(sec * sp + ph)); p.visible = a > .01; p.scale.setScalar(s * (.35 + .9 * tw)); p.rotation.z = sec * .5 + ph; m.opacity = a * (.25 + .75 * tw); } };
}

// ---------- the takeout noodle box (EATS orange, like the delivery bag) ----------
function boxTex(label) {
  return ctex(1024, 256, (x, w, h) => { const fw = w / 4; x.fillStyle = '#fbf7ef'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) { const x0 = i * fw; x.fillStyle = '#ef7d2a'; x.fillRect(x0, h * .06, fw, h * .1);   // the orange rim band
      x.beginPath(); x.roundRect(x0 + fw * .1, h * .3, fw * .8, h * .44, 26); x.fill(); x.fillStyle = '#fff6e8'; x.font = '900 82px Helvetica'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(label, x0 + fw / 2, h * .53, fw * .7);
      x.fillStyle = 'rgba(36,23,38,.1)'; x.fillRect(x0 + fw - 6, 0, 6, h); } }, { key: 'nbox' + label });
}
/** The box itself (no food): a white paper pail, square, wider at the top, the EATS band, four flaps folded out. Base at y 0. */
function noodleBoxShell(parent, s = 1, label = 'EATS', flaps = .55) {
  const b = group(parent, { s }), H = .15, rt = .17 / Math.SQRT2, rb = .125 / Math.SQRT2;
  const side = new THREE.CylinderGeometry(rt, rb, H, 4, 1, true); side.rotateY(Math.PI / 4);
  put(b, side, toon(0xffffff, { map: boxTex(label) }), { y: H / 2 });
  const inner = new THREE.CylinderGeometry(rt * .97, rb * .97, H * .98, 4, 1, true); inner.rotateY(Math.PI / 4);
  put(b, inner, toon(0xe9e2d4, { side: THREE.BackSide }), { y: H / 2, noInk: true });
  put(b, G.box(.125, .006, .125), toon(0xe9e2d4), { y: .004, noInk: true });
  if (flaps) for (let k = 0; k < 4; k++) { const fg = group(b, { y: H, ry: k * Math.PI / 2 }), hinge = group(fg, { z: .085, rx: flaps });
    put(hinge, G.box(.15, .065, .005), toon(0xfbf7ef), { y: .03 }); put(hinge, G.box(.15, .012, .006), toon(0xef7d2a), { y: .058, noInk: true }); }
  return { b, H, rt };
}
function noodleHeap(parent, r, y0, h, seed, mat, n = 9, tube = .011) {
  const R = rng(seed);
  for (let i = 0; i < n; i++) { const a = R() * 6.28, pts = []; for (let k = 0; k < 6; k++) { const aa = a + k * 1.1 + R() * .5, rr = r * (.25 + .7 * R()); pts.push([Math.cos(aa) * rr, y0 + h * (.25 + .75 * R()) * Math.sin(k / 5 * Math.PI), Math.sin(aa) * rr]); }
    put(parent, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 30, tube, 6), i % 3 ? mat : toon(NOODLE2), { shadow: false }); }
  for (let i = 0; i < 4; i++) { const a = R() * 6.28, rr = r * .6 * R(); put(parent, G.cyl(.012, .012, .01, 10), toon(i % 2 ? SCALLION : CARROT), { x: Math.cos(a) * rr, y: y0 + h * .8, z: Math.sin(a) * rr, rx: R() * 2, rz: R() * 2 }); }
}
register('noodle-box', {
  tags: ['food', 'takeout', 'noodles', 'delivery', 'eats', 'rich-system'], aliases: ['takeout-box', 'noodles'],
  desc: 'The food Ethan delivered: a white takeout noodle pail with the orange EATS band and badge (same mark as the delivery bag), flaps folded open, a heap of noodles with scallion and carrot bits, a pair of chopsticks stuck in it. Base centre at the origin, about 0.17 m across the top (it reads at phone size on a seated bean). Held: attach {cast, hand: \'L\'} with at [0, .03, 0]; it keeps itself level in the holder\'s frame (upright), so no rotation solving is needed.',
  opts: { label: "badge text ('EATS')", sticks: 'true (default) = chopsticks stuck in it | false', food: 'false = empty box', flaps: 'flap fold-out angle in rad (.55), 0 = closed up', upright: 'true (default) = stays level in its holder\'s frame when attached to a hand', yaw: 'rad: turn it in that frame (so the badge faces the lens)', size: 'scale (1)' },
  inkWidth: .006,
  build: ({ label = 'EATS', sticks = true, food = true, flaps = .55, upright = true, yaw = 0, size = 1 } = {}) => {
    const g = g0(), lv = group(g), { H } = noodleBoxShell(lv, size, label, flaps);
    if (food) noodleHeap(lv, .065 * size, H * size * .82, .06 * size, 4, toon(NOODLE));
    if (sticks) { const st = group(lv, { y: H * size * .7, x: .02 * size, rz: -.38, rx: .2 }); for (const d of [-.012, .012]) put(st, G.cyl(.0045, .0065, .26 * size, 8), toon(CHOP), { y: .1 * size, z: d * size, rx: d * 3 }); }
    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
    if (upright) g.userData.update = () => levelTo(lv, q); else lv.quaternion.copy(q);
    return g;
  },
});
register('chopsticks', {
  tags: ['food', 'noodles', 'eating', 'rich-system'], aliases: ['chopsticks-noodles'],
  desc: 'A pair of wooden chopsticks for a hand, with a bundle of noodles hanging from the tips (the bite on its way to her mouth). Origin at the grip; the sticks point along aim (character space) and the noodles always hang straight down. Held: attach {cast, hand: \'R\'} with at [0, 0, 0]; pose sit_eat brings them to the mouth.',
  opts: { noodles: 'true (default) = a hanging bite of noodles', aim: 'direction the sticks point, in the holder\'s frame ([-.45, .8, .38]: up and in toward the mouth from the right hand)', len: 'stick length (.26)', drop: 'how far the noodles hang (.13)' },
  inkWidth: .005,
  build: ({ noodles = true, aim = [-.45, .8, .38], len = .26, drop = .13 } = {}) => {
    const g = g0(), lv = group(g), sg = group(lv), dir = new THREE.Vector3(...aim).normalize();
    sg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    for (const d of [-.009, .009]) put(sg, G.cyl(.0035, .006, len, 8), toon(CHOP), { y: len * .35, x: d, rz: -d * 2.2 });
    if (noodles) { const tip = dir.clone().multiplyScalar(len * .83), m = flatC(NOODLE);
      for (let i = 0; i < 5; i++) { const x0 = (i - 2) * .007, z0 = (i % 2 - .5) * .008; inkTube(lv, wavy([tip.x + x0, tip.y, tip.z + z0], [tip.x + x0 * 2.4, tip.y - drop * (.7 + .3 * ((i * 7) % 3) / 2), tip.z + z0 * 2], 1.5, .007, 30 + i, 10), .0055, m, .0035, 18); }
      put(lv, G.sph(.012, 10, 8), flatC(SAUCE), { x: tip.x, y: tip.y - drop * .5, z: tip.z + .01, noInk: true }); }
    g.userData.update = () => levelTo(lv);
    return g;
  },
});

// ---------- the food gag ----------
register('noodle-hat', {
  tags: ['food', 'noodles', 'crash', 'gag', 'head', 'rich-system'], aliases: ['noodles-on-head', 'food-hat'],
  desc: 'The food gag after the crash: a heap of noodles on top of a head with strands draped down the sides and back, orange-brown sauce splats and one drip down the side, scallion and carrot bits, and (box: true) the empty EATS box upside down on top like a hat. Strands stay off the face. Built in head space for the flat cast: attach {cast, hand: \'headPt\'} with at [0, 0, 0] (lift raises it over tall hair). splat [t0, t1] drops it on from above and the strands slide down.',
  opts: { box: 'true = the upside-down noodle box on top (default true)', lift: 'metres up, for tall hair (0; Tyler .1)', size: 'scale (1)', strands: 'number of hanging strands (9)', sauce: 'false = no sauce', splat: '[t0, t1]: lands over this span, strands slide down after', tint: 'colour multiplied in (match the character\'s tint)', seed: '' },
  inkWidth: .007,
  build: ({ box = true, lift = 0, size = 1, strands = 9, sauce = true, splat = null, tint = null, seed = 5 } = {}) => {
    const g = g0(), hat = group(g, { y: lift, s: size }), R = rng(seed), nm = flatC(NOODLE, tint), nm2 = flatC(NOODLE2, tint), sm2 = flatC(SAUCE, tint);
    const HS = [1, 1.04, .93], sp = (rho, th, az) => [rho * Math.sin(th) * Math.sin(az) * HS[0], rho * Math.cos(th) * HS[1], rho * Math.sin(th) * Math.cos(az) * HS[2]];
    // the heap on the crown: loops of noodle lying on the top of the head
    const heap = group(hat);
    for (let i = 0; i < 11; i++) { const a = R() * 6.28, pts = []; for (let k = 0; k < 7; k++) { const az = a + k * .7, th = .12 + .42 * R(); const p = sp(.47 + .03 * Math.sin(k), th, az); p[1] += .03 * Math.sin(k / 6 * Math.PI); pts.push(p); }
      inkTube(heap, pts, .02, i % 3 ? nm : nm2, .008, 36); }
    // hanging strands: sides and back only (azimuth 0 is the face), plus two short ones on the forehead that stop above the brows
    const hang = [];
    for (let i = 0; i < strands; i++) { const sideA = (i % 2 ? 1 : -1) * (1.15 + .9 * (i / strands) + .25 * R()), back = i % 4 === 3, az = back ? Math.PI + (R() - .5) * 1.2 : sideA, th1 = 1.45 + .45 * R();
      const pts = []; for (let k = 0; k <= 8; k++) { const t = k / 8, th = .45 + (th1 - .45) * t; pts.push(sp(.47 + .02 * Math.sin(t * 9 + i), th, az + .09 * Math.sin(t * 7 + i * 2))); }
      hang.push(inkTube(hat, pts, .017, i % 3 ? nm : nm2, .008, 30)); }
    for (const s of [-1, 1]) { const pts = []; for (let k = 0; k <= 5; k++) { const t = k / 5; pts.push(sp(.48, .32 + .32 * t, s * (.38 - .1 * t) + .06 * Math.sin(t * 8))); } hang.push(inkTube(hat, pts, .016, nm, .008, 20)); }
    if (sauce) {   // splats on the heap and one drip down the screen-right side
      for (let i = 0; i < 5; i++) { const p = sp(.5, .1 + .4 * R(), R() * 6.28); put(heap, G.sph(.055 - i * .006, 14, 10), sm2, { x: p[0], y: p[1], z: p[2], s: [1, .45, 1] }); }
      hang.push(inkTube(hat, Array.from({ length: 7 }, (_, k) => sp(.465, .55 + k * .14, 1.5 + .04 * Math.sin(k * 2))), .022, sm2, .008, 20));
      for (let i = 0; i < 4; i++) { const p = sp(.5, .25 + .3 * R(), R() * 6.28); put(heap, G.cyl(.016, .016, .012, 10), flatC(i % 2 ? SCALLION : CARROT, tint), { x: p[0], y: p[1] + .01, z: p[2], rx: R() * 2, rz: R() * 2 }); } }
    if (box) { const bg = group(heap, { y: .62, x: .05, rz: Math.PI - .32, rx: .12 }); noodleBoxShell(bg, 1.35, 'EATS', 0); }
    if (splat) g.userData.update = (sec) => { const u = (sec - splat[0]) / Math.max(.01, splat[1] - splat[0]), land = c01(u * 1.6), slide = c01((u - .55) / .45);
      heap.position.y = .9 * (1 - land) ** 2; heap.scale.set(1 + .12 * Math.sin(Math.PI * c01((u * 1.6 - 1) / .5)) * (u * 1.6 > 1 ? 1 : 0), 1, 1); heap.visible = u > 0;
      hang.forEach((h) => h.grow(u <= 0 ? 0 : .08 + .92 * sm(slide))); };
    else hang.forEach((h) => h.grow(1));
    if (splat) g.userData.update(splat[1] + 1); return g;
  },
});
register('noodle-splash', {
  kind: 'fx', tags: ['food', 'noodles', 'crash', 'splash', 'particles', 'rich-system'], aliases: ['food-splash'],
  desc: 'The food flying in the crash: short curly noodle bits, orange sauce drops and green scallion bits bursting up and out from one point and falling. burst: sec it goes off; the pieces fly for dur seconds and land on y floor. Pure function of time.',
  opts: { burst: 'sec (0)', dur: 'seconds of flight (1.1)', n: 'pieces (26)', spread: 'outward speed m/s (1.6)', up: 'upward speed m/s (2.4)', floor: 'y where pieces stop (-.2 below the origin)', dir: '[x, z] push (the crash sends it forward: [1.2, 0])', seed: '' }, inkWidth: .006,
  build: ({ burst = 0, dur = 1.1, n = 26, spread = 1.6, up = 2.4, floor = -.2, dir = [1.2, 0], seed = 9 } = {}) => {
    const g = g0(), R = rng(seed), P = [], nm = flatC(NOODLE), cm = flatC(SAUCE), gm = flatC(SCALLION);
    for (let i = 0; i < n; i++) { const kind = i % 3, piece = group(g);
      if (kind === 0) inkTube(piece, wavy([-.1, 0, 0], [.1, 0, 0], 1.2, .03, i, 8), .018, nm, .007, 14);
      else if (kind === 1) put(piece, G.sph(.04, 10, 8), cm, { s: [1, .8, 1] });
      else put(piece, G.cyl(.022, .022, .03, 8), gm, { rx: 1 });
      const a = R() * 6.28, s = spread * (.4 + .8 * R()); P.push([piece, Math.cos(a) * s + dir[0], up * (.6 + .7 * R()), Math.sin(a) * s + dir[1], R() * 6, 4 + R() * 8]); }
    g.userData.update = (sec) => { const t = sec - burst; for (const [p, vx, vy, vz, ph, spin] of P) { p.visible = t > 0 && t < dur + .6;
      const tt = Math.min(t, dur), y = Math.max(floor, vy * tt - 4.6 * tt * tt); p.position.set(vx * tt * .5, y, vz * tt * .5); p.rotation.set(ph + spin * tt, ph * 2 + spin * tt * .6, ph); } };
    g.userData.update(burst + .3); return g;
  },
});

// ---------- small things for the flat cast's ball hands ----------
register('thumb-up', {
  tags: ['hand', 'gesture', 'thumbs-up', 'reaction', 'rich-system'], aliases: ['thumbs-up'],
  desc: 'A thumbs-up for a flat character\'s small dark ball hand: a fist a little bigger than the ball, a fat thumb standing straight up, and a light rim so it reads against dark glass. It always points up in the character\'s frame whatever the arm does. Attach {cast, hand: \'R\'} with at [0, 0, 0]; pose sit_thumb raises the hand beside the face.',
  opts: { size: 'scale (1.4: cartoon-big so it reads at phone size)', up: 'sec the thumb pops up (0 = already up)', tilt: 'rad, leans the thumb out to the side (+ = screen right in his frame, .15)', rim: 'false = no light rim', tint: 'colour multiplied in (match the character)' },
  build: ({ size = 1.4, up = 0, tilt = .15, rim = true, tint = null } = {}) => {
    const g = g0(), lv = group(g), f = group(lv, { s: size }), hm = flatC(0x2a1b30, tint), rm = new THREE.MeshBasicMaterial({ color: 0xfbf3e6, side: THREE.BackSide, toneMapped: false });
    put(f, G.sph(.058, 20, 14), hm, { s: [1.05, .92, 1], noInk: true, shadow: false }); if (rim) put(f, G.sph(.058 + .009, 20, 14), rm, { s: [1.05, .92, 1], noInk: true, shadow: false });
    for (let i = 0; i < 3; i++) put(f, G.box(.05, .004, .004), flatC(0x4a3a52, tint), { x: -.006, y: .018 - i * .018, z: .057, noInk: true });   // finger creases on the front of the fist
    const th = group(f, { x: .012, y: .03, rz: -tilt }); put(th, G.cap(.021, .055, 12), hm, { y: .045, noInk: true, shadow: false }); if (rim) put(th, G.cap(.021 + .009, .055, 12), rm, { y: .045, noInk: true, shadow: false });
    g.userData.update = (sec) => { levelTo(lv); const k = up ? backOut(c01((sec - up) / .22)) : 1; th.scale.set(1, Math.max(.05, k), 1); th.visible = k > .05; };
    g.userData.update(9); return g;
  },
});
register('pa-mic', {
  tags: ['bus', 'microphone', 'pa', 'driver', 'rich-system'], aliases: ['bus-mic', 'cb-mic'],
  desc: 'The bus PA handset: a chunky black hand mic with a grey grille on the front, a side talk button and a coiled cord hanging from the bottom. Attach {cast, hand: \'R\'} with at [0, 0, 0]; it sits up out of the fist and keeps itself level, grille turned toward the mouth (yaw). Pose sit_pa holds it beside Big Mike\'s mouth.',
  opts: { yaw: 'rad: which way the grille faces in the holder\'s frame (-1.1 = in toward the mouth from the right hand)', cord: 'false = no coiled cord' }, inkWidth: .007,
  build: ({ yaw = -1.1, cord = true } = {}) => {
    const g = g0(), lv = group(g), body = toon(0x2a2c38);
    put(lv, G.rbox(.075, .13, .045, .02), body, { y: .07 });
    put(lv, G.plane(.058, .07), glow(0xffffff, { map: ctex(120, 140, (x, w, h) => { x.fillStyle = '#7a7f90'; x.fillRect(0, 0, w, h); x.fillStyle = '#3a3e4e'; for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) { x.beginPath(); x.arc(14 + i * 18.5, 12 + j * 19, 5, 0, 7); x.fill(); } }, { key: 'pagrille' }) }), { y: .085, z: .0235, noInk: true });
    put(lv, G.box(.012, .045, .02), toon(0xd5322c), { x: .041, y: .08, noInk: true });
    if (cord) { const pts = []; for (let i = 0; i <= 80; i++) { const t = i / 80, a = t * Math.PI * 2 * 9; pts.push(new THREE.Vector3(Math.cos(a) * .014 + t * .05, -.005 - t * .2, Math.sin(a) * .014 - t * .04)); }
      put(lv, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 240, .004, 5), body, { noInk: true }); }
    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
    g.userData.update = () => levelTo(lv, q); lv.quaternion.copy(q); return g;
  },
});

register('fist', {
  tags: ['hand', 'gesture', 'fist', 'cheer', 'reaction', 'rich-system'], aliases: ['fist-up'],
  desc: 'A big cartoon fist for a flat character\'s small dark ball hand, with a light rim and finger creases so it reads against dark backgrounds at phone size (the cheering version of thumb-up). Attach {cast, hand: \'L\' or \'R\'} with at [0, 0, 0]; it keeps itself level in the character\'s frame. Pose sit_whoop throws both up.',
  opts: { size: 'scale (1.6)', rim: 'false = no light rim', tint: 'colour multiplied in' },
  build: ({ size = 1.6, rim = true, tint = null } = {}) => {
    const g = g0(), lv = group(g), f = group(lv, { s: size }), hm = flatC(0x2a1b30, tint), rm = new THREE.MeshBasicMaterial({ color: 0xfbf3e6, side: THREE.BackSide, toneMapped: false });
    put(f, G.sph(.058, 20, 14), hm, { s: [1.05, 1, .95], noInk: true, shadow: false }); if (rim) put(f, G.sph(.058 + .01, 20, 14), rm, { s: [1.05, 1, .95], noInk: true, shadow: false });
    for (let i = 0; i < 3; i++) put(f, G.box(.004, .05, .004), flatC(0x5a4a62, tint), { x: -.02 + i * .02, y: .005, z: .056, noInk: true });
    g.userData.update = () => levelTo(lv); return g;
  },
});
