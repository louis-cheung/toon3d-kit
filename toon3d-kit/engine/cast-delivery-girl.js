// Rich System Ep 4 "Spend It All" (2026-11-15): the delivery girl, and the Bella Luna waiter. New file, nothing else changes.
// Designed from the beans (Louis: "design her from the beans"), Rich System scale (height .8, about 1.7 m), flat 2D look with the rich finish
// (shade + detail on: the drawn shadow pass on clothes, cap and bag, a contact shadow; the head stays flat white).
//   bean-delivery-girl  a coral-red delivery jacket (zip, a reflective silver stripe across the chest), a navy tee, navy trousers, a navy
//                       cap with an orange brim over a dark chestnut ponytail, a teal insulated delivery bag on her back (white band,
//                       a reflective strip, two shoulder straps), tired eye bags. Faces: tired, sigh, shock, stunned, joy (teary joy).
//   bean-waiter         Bella Luna waiter: a black waistcoat over a white shirt, a red bow tie, slick dark hair. seed 0..2 changes hair / skin
//                       detail so a room full of waiters is not one clone. Hold a tray (props 'serving-tray', attach to holdR).
import { THREE, hex } from './core.js';
import { register } from './registry.js';
import { makeBean, EXPRESSIONS, RICH_FLAT_POSES } from './character.js';
import { DATING_POSES } from './cast-dating.js';

const withHeadPt = (root) => { const rig = root.userData.rig; if (rig && rig.head) rig.headPt = { hand: rig.head }; return root; };
const BR = .42;   // the flat head radius (character.js FL.R)

// ---- faces (expression objects in the engine's face vocabulary) ----
export const GIRL_FACES = {
  shock: EXPRESSIONS.jolt, angry: EXPRESSIONS.fuming,
  tired: { eyes: 'bored', brows: [.22, .22], mouth: 'small', browY: -2 },             // end of a long shift: heavy lids, a small polite mouth
  sigh: { eyes: 'closed', brows: [.36, .36], mouth: 'o', browY: -10 },               // eyes shut, a little round sigh
  glum: { eyes: 'downcast', brows: [.42, .42], mouth: 'frown', browY: -8 },          // looking down at the $0.00 tip
  stunned: { eyes: 'pin', brows: [.5, .5], mouth: 'gasp', browY: -40 },              // the buzz: pin pupils, jaw dropped
  welling: { eyes: 'teary', brows: [.52, .52], mouth: 'wavy', browY: -18 },          // it sinks in: welling eyes, a wobbly mouth
  joy: { eyes: 'teary', brows: [.5, .5], mouth: 'grin', browY: -24, extra: ['blush', 'tear'] },   // teary joy: wet eyes, a huge grin, one tear, blush
  thanks: { eyes: 'happy', brows: [.4, .4], mouth: 'smile', browY: -20, extra: ['blush'] },
  smile: { eyes: 'happy', brows: [.15, .15], mouth: 'small', browY: -10 },
  happy: EXPRESSIONS.happy, calm: EXPRESSIONS.calm };
// ---- poses (on top of the Rich System and dating ones) ----
export const GIRL_POSES = {
  run: { L: [.9, .3, .3], R: [.9, .3, .3], head: [.04, 0, 0], body: { rx: .12 } },                                         // arms pumping (the walk cycle swings the legs)
  hand_over: { L: [.35, .6, 1.7], R: [.45, 1.35, .4], head: [.06, 0, 0], reach: { L: [-.1, .36, .32] } },                   // the noodle bag held out in the R hand (attach to holdR), phone low in the L
  check_phone: { L: [.35, .75, 1.7], R: [.16, .25, .35], head: [.34, 0, 0], phone: { at: [-.05, .44, .36], pitch: .85 }, grip: ['L'] },   // one hand, phone at the chest, head down at it
  phone_both: { L: [.3, .75, 1.7], R: [.3, .75, 1.7], head: [.3, 0, 0], phone: { at: [0, .46, .36], pitch: .85 }, grip: ['L', 'R'] },  // both hands on the phone
  phone_up: { L: [.3, .75, 1.7], R: [.3, .75, 1.7], head: [-.04, 0, 0], phone: { at: [0, .56, .38], pitch: .4 }, grip: ['L', 'R'] },    // the phone lifted, head up (looking at him over it)
  mouth_cover: { L: [.4, 1.0, 1.9], R: [.35, .75, 1.7], head: [.0, 0, 0], reach: { L: [-.04, .66, .34] }, phone: { at: [.1, .44, .38], pitch: .7 }, grip: ['R'] },   // a hand to her mouth, the phone in the other
  sigh_slump: { L: [.14, .1, .2], R: [.14, .1, .2], head: [.22, 0, 0], body: { rx: .1 } },
};
const POSES = { ...RICH_FLAT_POSES, ...DATING_POSES, ...GIRL_POSES };

// ---- costume addons (built inside makeBean so the shading pass shades them) ----
/** A baseball cap over the hair: a soft crown, a stiff curved brim to the front, a top button, a little mesh-panel seam. */
function capAddon(crown, brim) {
  return (rig, k) => { const { put: P, group: Gp, G: GG, flatMat: fm, inkPart: ink, tint } = k;
    const hg = Gp(rig.head, { y: BR * .3, z: -BR * .04, rx: -.16 });
    const dome = P(hg, new THREE.SphereGeometry(BR * 1.0, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), fm(crown, { tint }), { s: [1.02, .78, 1.04] }); ink(dome, .014);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const seam = P(hg, new THREE.TorusGeometry(BR * .995, .006, 4, 24, Math.PI / 2), fm(new THREE.Color(hex(crown)).multiplyScalar(.7).getHex(), { tint }), { ry: a, s: [1.02, .78, 1.04] }); seam.rotation.set(0, a, Math.PI / 2); seam.scale.set(.78, 1.02, 1.04); seam.userData.noInk = true; }
    // the brim: a flattened half-disc out the front, tipped down so it reads from the front as a curved peak
    const bg = Gp(hg, { y: .01, z: BR * .9, rx: .42 });
    const shape = new THREE.Shape(); shape.absarc(0, 0, BR * .78, Math.PI, 0, true); shape.lineTo(BR * .78, 0); shape.lineTo(-BR * .78, 0);
    const geo = new THREE.ExtrudeGeometry(shape, { depth: .03, bevelEnabled: false, curveSegments: 24 }); geo.rotateX(Math.PI / 2); geo.translate(0, .015, -.02);
    const b = P(bg, geo, fm(brim, { tint }), { s: [1, 1, .7] }); ink(b, .012);
    P(hg, GG.sph(.04, 12, 8), fm(brim, { tint }), { y: BR * .78 });   // top button
  };
}
/** A long ponytail out of the back of the cap: a fat capsule with a tie, swinging a little. */
function ponyAddon(color) {
  return (rig, k) => { const { put: P, group: Gp, G: GG, flatMat: fm, inkPart: ink, tint } = k;
    const pg = Gp(rig.head, { y: BR * .2, z: -BR * .92, rx: .25 });
    ink(P(pg, GG.sph(.085, 14, 10), fm(0x2a3a7a, { tint }), { y: .0 }), .008);   // the hair tie
    const tail = P(pg, GG.cap(.11, .42), fm(color, { tint }), { y: -.3, z: -.04, s: [1, 1, .8] }); ink(tail, .014); tail.userData.gloss = .5;
    P(pg, GG.sph(.1, 14, 10), fm(color, { tint }), { y: -.56, z: -.06, s: [.8, 1, .7] });
  };
}
/** The insulated delivery bag on her back, with straps over the shoulders, a white band and a reflective strip. */
function bagAddon(color) {
  return (rig, k) => { const { put: P, G: GG, flatMat: fm, inkPart: ink, tint } = k, girth = k.o.girth || 1;
    const add = (geo, c, at, w = .012) => ink(P(rig.hips, geo, fm(c, { tint }), at), w);
    add(GG.rbox(.5, .5, .34, .05), color, { y: .32, z: -.37 * girth }, .016);
    add(GG.box(.505, .07, .345), 0xf6f2e8, { y: .4, z: -.37 * girth }, .006);                         // white band
    add(GG.box(.36, .04, .02), 0xe8eef6, { y: .2, z: -.37 * girth - .17 }, .004);                     // reflective strip on the back face
    add(GG.box(.52, .03, .36), new THREE.Color(hex(color)).multiplyScalar(.7).getHex(), { y: .55, z: -.37 * girth }, .006);   // lid seam
    for (const s of [-1, 1]) { const c = new THREE.CatmullRomCurve3([[s * .12, .5, -.22], [s * .13, .64, -.06], [s * .13, .56, .2], [s * .14, .26, .232]].map((p) => new THREE.Vector3(...p)));
      add(new THREE.TubeGeometry(c, 20, .02, 6, false), 0x1f6f66, {}, .005); }
  };
}
/** The reflective stripe across the jacket at the chest, and the jacket zip. */
function stripeAddon() {
  return (rig, k) => { const { put: P, G: GG, flatMat: fm, inkPart: ink, tint } = k, girth = k.o.girth || 1;
    const s = P(rig.hips, GG.cyl(.29, .29, .055, 40, 1, true), fm(0xe9eef6, { tint, side: THREE.DoubleSide }), { y: .27, s: [girth, 1, .9] }); ink(s, .006); s.userData.gloss = 1;
    P(rig.hips, GG.cyl(.293, .293, .012, 40, 1, true), fm(0xb8c2d4, { tint, side: THREE.DoubleSide }), { y: .27, s: [girth, 1, .9] });
  };
}

export const DELIVERY_GIRL = { body: 0xf0533a, garment: 'jacket', inner: 0x26305e, pants: 0x26305e, hair: 'short', hairColor: 0x5a2e1e, lashes: true, bags: true, freckles: '#d98a6a',
  shade: true, detail: true, height: .8, expression: 'tired' };
register('bean-delivery-girl', { kind: 'character', tags: ['character', 'cast', 'delivery', 'courier', 'girl', 'woman', 'rich-system'], aliases: ['delivery-girl', 'courier-girl'],
  desc: 'The tired delivery girl (Rich System Ep 4), flat 2D look with the rich finish on, height .8. Coral-red delivery jacket open over a navy tee, a reflective silver stripe across the chest, navy trousers, a navy cap with an orange brim over a dark chestnut ponytail, freckles, tired eye bags, a teal insulated delivery bag on her back (white band, reflective strip, shoulder straps). Faces: tired (default), sigh, glum, shock, stunned, welling, joy (teary joy), thanks, smile. Poses: run, hand_over, check_phone, phone_both, phone_up, mouth_cover, sigh_slump, plus every Rich System and dating pose. holdPhone + phoneScreen work like the Rich System cast; for a readable screen use a separate phone prop.',
  opts: { bagColor: 'bag colour (teal 0x18a08c)', capColor: 'cap crown (navy)', brimColor: 'cap brim (orange)', cap: 'false = no cap (the bun shows)', bag: 'false = no bag', shade: 'true (default)', detail: 'true (default)', tint: 'colour multiplied in', pose: 'see desc', expression: 'see desc' },
  build: (o = {}) => {
    const addons = [stripeAddon(), ponyAddon(o.hairColor ?? DELIVERY_GIRL.hairColor)];
    if (o.cap !== false) addons.push(capAddon(o.capColor ?? 0x26305e, o.brimColor ?? 0xff8a2a));
    if (o.bag !== false) addons.push(bagAddon(o.bagColor ?? 0x18a08c));
    return withHeadPt(makeBean({ ...DELIVERY_GIRL, faces: GIRL_FACES, poses: POSES, ...o, addons, look: 'flat' }));
  } });

// ---- the waiter ----
const WAITERS = [
  { hair: 'swoop', hairColor: 0x1e1a24 },
  { hair: 'bun', hairColor: 0x3a2418, lashes: true, bandColor: 0x1e1a24 },
  { hair: 'short', hairColor: 0x6a4428, stache: '#6a4428', mouthDrop: true },
];
register('bean-waiter', { kind: 'character', tags: ['character', 'extra', 'waiter', 'restaurant', 'staff', 'rich-system'], aliases: ['waiter', 'server'],
  desc: 'Bella Luna waiter (Rich System Ep 4), flat 2D look, rich finish on. A black waistcoat over a crisp white shirt with a red bow tie (the suit garment), black trousers. seed 0 slick dark swoop, 1 dark bun (a waitress), 2 brown crop with a moustache. Poses: every Rich System pose plus hold1 / hold2 / give; a tray rides holdR (serving-tray).',
  opts: { seed: '0..2', pose: 'see desc', expression: 'any', shade: 'true (default)', detail: 'true (default)' },
  build: (o = {}) => withHeadPt(makeBean({ body: 0x22202c, garment: 'suit', tieColor: 0xc8283c, pocketColor: 0xffffff, shirt: 0xffffff, pants: 0x1b1a22, shade: true, detail: true,
    ...WAITERS[(((o.seed ?? 0) % 3) + 3) % 3], height: .84, expression: 'calm', faces: GIRL_FACES, poses: POSES, ...o, look: 'flat' })) });

// ---- the SYSTEM fairy (Rich System Ep 4, 2026-11-15) ----
// No fairy existed as a body (earlier episodes showed the SYSTEM as the system-panel). Designed from the voice brief: "a tiny fairy who is a
// very spoiled little girl", grumpy and huffy. A tiny flat bean (height .3, a head you can still read): pink-blonde pigtails with lilac bows,
// a gold tiara, a lilac sequin party dress with a flared skirt, glowing cyan wings that flap (the system-panel cyan), little white shoes.
// Faces: huffy (arms-crossed default), furious, smug, bored, pout, shocked, sulk. Poses: cross (arms folded), point, tap_wrist, stamp, hips.
export const FAIRY_FACES = { ...GIRL_FACES,
  huffy: { eyes: 'lid', brows: [-.42, -.42], mouth: 'frown', browY: 8, extra: ['blush'] },
  furious: { eyes: 'lid', brows: [-.6, -.6], mouth: 'grit', browY: 12 },
  smug: { eyes: 'lid', brows: [-.2, .2], mouth: 'smirk', browY: [8, -10] },
  bored: { eyes: 'bored', brows: [-.04, .2], mouth: 'sour', browY: [10, -12] },
  pout: { eyes: 'dot', brows: [.36, .36], mouth: 'wavy', browY: -8, extra: ['blush'] },
  shocked: { eyes: 'pin', brows: [.5, .5], mouth: 'gasp', browY: -40 },
  sulk: { eyes: 'downcast', brows: [.3, -.1], mouth: 'sour', browY: [-4, 6], extra: ['blush'] } };
export const FAIRY_POSES = {
  cross: { L: [.5, .9, 2.3], R: [.5, .9, 2.3], head: [-.06, 0, 0], reach: { L: [.14, .36, .26], R: [-.14, .36, .26] } },
  fpoint: { L: [.5, .9, 2.3], R: [.4, 1.5, .2], head: [-.04, 0, 0], reach: { L: [.14, .36, .26] } },
  tap_wrist: { L: [.4, .9, 1.4], R: [.5, .7, 1.7], head: [.2, 0, 0], reach: { L: [-.02, .42, .34], R: [.08, .44, .36] } },
  stamp: { L: [1.3, .8, 1.6], R: [1.3, .8, 1.6], head: [-.12, 0, 0], legL: [.3, .9] },
  fhips: { L: [.95, -.35, 2.0], R: [.95, -.35, 2.0], head: [-.12, 0, 0] },
};
function wingsAddon(col) {
  return (rig, k) => { const { put: P, group: Gp } = k;
    const tex = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d');
      const g = x.createRadialGradient(128, 128, 10, 128, 128, 128); g.addColorStop(0, 'rgba(230,255,255,.95)'); g.addColorStop(.6, 'rgba(127,227,255,.75)'); g.addColorStop(1, 'rgba(127,227,255,.0)');
      x.fillStyle = g; x.beginPath(); x.ellipse(128, 128, 120, 120, 0, 0, 7); x.fill(); x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 6; x.beginPath(); x.ellipse(128, 128, 104, 104, 0, 0, 7); x.stroke();
      x.strokeStyle = 'rgba(255,255,255,.6)'; x.lineWidth = 3; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + Math.cos(i * .5 - .7) * 100, 128 + Math.sin(i * .5 - .7) * 100); x.stroke(); }
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, depthWrite: false, toneMapped: false, color: col });
    const root = Gp(rig.hips, { y: .42, z: -.16 }); const wings = [];
    for (const s of [-1, 1]) { const w = Gp(root, { x: s * .04 }); const up = P(w, new THREE.PlaneGeometry(.62, .46), mat, { x: s * .3, y: .12, rz: s * .5 }); up.userData.noInk = true; up.renderOrder = 3;
      const lo = P(w, new THREE.PlaneGeometry(.42, .3), mat, { x: s * .22, y: -.12, rz: -s * .5 }); lo.userData.noInk = true; lo.renderOrder = 3; wings.push([w, s]); }
    root.userData.update = (sec) => { for (const [w, s] of wings) w.rotation.y = s * (.35 + .45 * Math.sin(sec * 26)); };
  };
}
function tiaraAddon() {
  return (rig, k) => { const { put: P, group: Gp, G: GG, flatMat: fm, inkPart: ink, tint } = k;
    const tg = Gp(rig.head, { y: BR * .9, z: BR * .1, rx: -.25 }); const gold = fm(0xffd23f, { tint });
    ink(P(tg, GG.torus(BR * .42, .022, 24, Math.PI), gold, { rx: 0, s: [1, 1, 1] }), .008);
    for (const [x, h] of [[-.11, .08], [0, .14], [.11, .08]]) ink(P(tg, GG.cone(.035, h, 4), gold, { x, y: .02 + h / 2 }), .006);
    P(tg, GG.sph(.03, 12, 8), fm(0xff4f9a, { tint }), { y: .17 });
  };
}
register('bean-system-fairy', { kind: 'character', tags: ['character', 'cast', 'system', 'fairy', 'rich-system'], aliases: ['system-fairy', 'sys-fairy'],
  desc: 'The SYSTEM as a tiny fairy (Rich System Ep 4): a very spoiled little girl. A tiny flat bean (height .3, so about 0.6 m: float her next to a head), pink-blonde pigtails with lilac bows, a gold tiara with a pink gem, a lilac sequin party dress with a flared skirt, glowing cyan wings that flap fast (the system-panel cyan), lashes, blush. Flat 2D look with the rich finish. Faces: huffy (default), furious, smug, bored, pout, shocked, sulk (+ the delivery-girl faces). Poses: cross (arms folded, default), fpoint, tap_wrist, stamp, fhips, + every Rich System pose. Float her: give `at` a y of about 1.1 to 1.5 and hop: .03 for a bob.',
  opts: { wingColor: 'wing tint (white keeps the cyan)', pose: 'see desc', expression: 'see desc' },
  build: (o = {}) => withHeadPt(makeBean({ body: 0xb98aff, pattern: 'sequin', patternColor: 0xf0dcff, skirt: { len: .22, flare: .6, color: 0xc89cff }, hair: 'pigtails', hairColor: 0xffc2a8, bandColor: 0x9a6ae0,
    lashes: true, blush: true, shade: true, detail: true, height: .24, expression: 'huffy', pose: 'cross', faces: FAIRY_FACES, poses: { ...POSES, ...FAIRY_POSES }, ...o,
    addons: [wingsAddon(o.wingColor ?? 0xffffff), tiaraAddon()], look: 'flat' })) });

// ---- Ethan after the shopping (Rich System Ep 4, 2026-11-15): bean-ethan with the new red sneakers and the big gold watch on ----
import { find } from './registry.js';
function sneakersAddon(color) {
  return (rig, k) => { const { put: P, G: GG, flatMat: fm, inkPart: ink, tint } = k;
    for (const leg of [rig.LL, rig.LR]) { if (!leg?.ankle) continue;
      ink(P(leg.ankle, GG.sph(1, 18, 12), fm(color, { tint }), { y: .0, z: .03, s: [.066, .05, .1] }), .008);   // the red upper
      ink(P(leg.ankle, GG.rbox(.13, .026, .22, .01), fm(0xffffff, { tint }), { y: -.036, z: .032 }), .006);   // the white sole
      P(leg.ankle, GG.box(.08, .012, .012), fm(0xffffff, { tint }), { y: .018, z: .09 }); }   // a white toe stripe
  };
}
register('bean-ethan-rich', { kind: 'character', tags: ['character', 'cast', 'ethan', 'rich-system', 'guy'], aliases: ['ethan-sneakers'],
  desc: 'bean-ethan (Rich System lead) after the Ep 4 shopping: the same Ethan wearing chunky red sneakers with white soles and the big gold watch on his L wrist. Every bean-ethan option works (sneakers: colour).',
  opts: { sneakers: 'sneaker colour (red 0xe2463b)', watch: 'true (default)' },
  build: (o = {}) => find('bean-ethan').build({ watch: true, ...o, addons: [...[].concat(o.addons || []), sneakersAddon(o.sneakers ?? 0xe2463b)] }) });
