// Rich System Ep 5 "Mom's Setup" (2026-11-15): the restaurant as a hall to walk through (rows 11-12: he walks to the bar,
// then back across the room beside the gold champagne cart while every diner turns).
// Built ON the existing 'restaurant' set (its builder is called with the same setOpts, practical light on by default), never forked.
// What it adds, all inside the same 16 x 15 m room:
//   - a long bar along the right wall (counter front at x 6.3, from z -4.4 to 2.6), joining the old back-right counter in an L:
//     a glossy dark wood front with a brass foot rail, a marble top at y 1.1, five stools, a lit back bar of bottles on glowing shelves
//     against the right wall, three globe pendants with pools on the bar top, a rack of glasses, a card-terminal spot at the near end.
//   - a polished floor: a real planar mirror over the wood (engine/props/ep05.js planarReflector), so the gold cart, the lamps,
//     the diners and the walker reflect.
//   - two more diner tables flanking the walk lane, so the walk passes people.
// The hero booth stays where Ep 3 put it: booth-table at the origin (his bench -x, hers +x). The walk lane runs from the booth's
// open side to the bar's near end. Coordinates in the desc and in set.points.
import { THREE, toon, toonGloss, glow, G, put, group, ctex, rng, pointLight, lightPool, timeHook } from '../core.js';
import { register, raw, find } from '../registry.js';
import { planarReflector } from '../props/ep05.js';

const BAR = { x: 6.3, z0: -4.4, z1: 2.6, top: 1.1, d: .62 };   // counter front face at x 6.3; the counter runs to x 6.92; the bartender stands at x 7.15
const backBarTex = () => ctex(512, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2a1a3a'); g.addColorStop(1, '#4a2a4a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.strokeStyle = 'rgba(230,194,90,.35)'; x.lineWidth = 3; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, h); x.stroke(); } }, { key: 'rhBack', repeat: [4, 1] });
const frontTex = () => ctex(512, 256, (x, w, h) => { x.fillStyle = '#3a1f2a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { const gx = i * 64; const gr = x.createLinearGradient(gx, 0, gx + 64, 0); gr.addColorStop(0, 'rgba(0,0,0,.25)'); gr.addColorStop(.4, 'rgba(255,220,200,.10)'); gr.addColorStop(1, 'rgba(0,0,0,.25)'); x.fillStyle = gr; x.fillRect(gx + 4, 20, 56, h - 40); }
  x.fillStyle = '#d9a441'; x.fillRect(0, 10, w, 6); x.fillRect(0, h - 16, w, 6); }, { key: 'rhFront', repeat: [6, 1] });
const marbleTex = () => ctex(512, 128, (x, w, h) => { x.fillStyle = '#efe8e0'; x.fillRect(0, 0, w, h); const r = rng(6); x.strokeStyle = 'rgba(120,110,140,.35)'; x.lineWidth = 2; for (let i = 0; i < 10; i++) { x.beginPath(); let px = r() * w, py = 0; x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (r() - .5) * 90; py += h / 6; x.lineTo(px, py); } x.stroke(); } }, { key: 'rhMarble', repeat: [5, 1] });

register('restaurant-hall', {
  kind: 'set', tags: ['restaurant', 'bar', 'hall', 'interior', 'evening', 'dinner', 'reflection', 'rich-system', 'ep05'], aliases: ['restaurant-bar', 'restaurant-walk'],
  desc: "The 'restaurant' set (built by its own builder, same setOpts; practical light on by default) turned into a hall to walk through. Adds a long bar along the right wall (front face at x 6.3, z -4.4..2.6, marble top y 1.1, a glossy wine-red front with gold bands, a brass foot rail, five stools, a glowing back bar of bottles on the right wall, globe pendants with pools on the bar), a polished floor that REALLY reflects (the gold cart, lamps, diners), and two more diner tables beside the walk lane. " +
    'Key places: the hero booth = booth-table at the origin (as in Ep 3); boothExit [1.0, 0, .9] (step out of the booth, her side); the lane runs boothExit -> lane1 [2.6, 0, .5] -> lane2 [4.2, 0, .1] -> bar [5.75, 0, -.4] (customer at the bar, facing +x, ry PI/2); terminal = the card-terminal on the bar top at [6.45, 1.1, -.4] (ry -PI/2, facing the customer); bartender [7.15, 0, -.4] (facing -x); cartStart [5.55, 0, -1.6] (the cart waits by the bar, facing -x toward the booth: ry PI); cartEnd [1.35, 0, .55] (beside the booth). Diners at the new tables: diner1..diner4. ' +
    'Cameras: hall (wide from the front left: the booth, the lane, the bar and the diners in one frame), bar (at the bar, over the customer toward the terminal and the back bar), lane (low, from the bar end down the lane toward the booth, the walker comes at the lens with the floor reflecting), follow (behind the walker, drone height, from the booth toward the bar), main = hall; plus the restaurant cameras (wide, close, and its old main as restMain).',
  opts: { practical: 'true (default here) = the restaurant practical light', reflect: 'false = no floor mirror', shine: 'floor mirror strength (.32)', terminal: 'true | card-terminal opts {amount, paidAt, merchant} = put the terminal on the bar (default false: the episode places it at spots.terminal)', diners: 'false = no extra diner tables', '...': 'any restaurant setOpts (door, street, rug)' },
  build: (o = {}) => {
    const out = find('restaurant').build({ practical: true, ...o });
    const g = out.root, { reflect = true, shine = .32, terminal = false, diners = true } = o;
    const wood = toonGloss(0x5a2a2a, { cut: .9, gloss: 1.0 }), brass = toonGloss(0xd9a441, { cut: .9, gloss: 1.1 });
    const L = BAR.z1 - BAR.z0, zc = (BAR.z0 + BAR.z1) / 2, xc = BAR.x + BAR.d / 2;
    // the counter
    put(g, G.box(BAR.d, BAR.top - .06, L), wood, { x: xc, y: (BAR.top - .06) / 2, z: zc });
    put(g, G.plane(L, BAR.top - .16), toon(0xffffff, { map: frontTex() }), { x: BAR.x - .003, y: (BAR.top - .06) / 2, z: zc, ry: -Math.PI / 2, noInk: true });
    put(g, G.box(BAR.d + .14, .06, L + .1), toonGloss(0xffffff, { map: marbleTex(), cut: .9, gloss: .9 }), { x: xc - .05, y: BAR.top - .03, z: zc });
    put(g, G.box(.04, .04, L), brass, { x: BAR.x - .1, y: .2, z: zc }); for (let i = 0; i <= 5; i++) put(g, G.box(.1, .03, .03), brass, { x: BAR.x - .05, y: .2, z: BAR.z0 + .2 + i * (L - .4) / 5, noInk: true });
    put(g, G.box(.03, .05, L), brass, { x: BAR.x - .07, y: BAR.top - .08, z: zc, noInk: true });   // brass lip under the top
    // stools
    for (let i = 0; i < 5; i++) { const z = BAR.z0 + .9 + i * 1.0; if (Math.abs(z - -.4) < .45) continue; const s = group(g, { x: BAR.x - .45, z });
      put(s, G.cyl(.21, .2, .08, 20), toonGloss(0x7a1a2a, { cut: .92 }), { y: .78 }); put(s, G.cyl(.03, .04, .74, 10), brass, { y: .38 }); put(s, G.torus(.15, .012, 16), brass, { y: .3, rx: Math.PI / 2, noInk: true }); put(s, G.cyl(.18, .2, .03, 18), brass, { y: .015 }); }
    // the back bar on the right wall: glowing shelves of bottles, a mirror strip
    put(g, G.box(.08, 2.2, L), toon(0xffffff, { map: backBarTex() }), { x: 7.76, y: 1.95, z: zc });
    put(g, G.box(.36, .9, L), toon(0x3a1f2a), { x: 7.6, y: .45, z: zc }); put(g, G.box(.4, .04, L), toon(0xc9955a), { x: 7.6, y: .92, z: zc });   // back counter (bartender side)
    const BC = [0x2f8f6a, 0x8a3a2a, 0xc0392b, 0x2f6a8f, 0xb79cf0, 0xd9a441, 0x5a1a2a, 0xe6c25a], r = rng(12);
    for (const [k, y] of [[0, 1.35], [1, 1.85], [2, 2.35]]) { const sh = put(g, G.box(.28, .03, L - .2), toon(0xc9955a), { x: 7.6, y, z: zc }); const strip = put(g, G.box(.02, .02, L - .2), glow(k === 1 ? 0xff9ad0 : 0xffd38a), { x: 7.47, y: y - .025, z: zc, noInk: true }); strip.userData.practical = true;
