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
