// Personal Best (2026-12-01, asset builder owns this file): the gym cast on the flat rig with the anime face (RULES L1).
//   bean-trent     big, tall and calm (height .98, girth 1.18): a coral headband over short hair, a navy long-sleeve compression shirt with
//                  lighter panel seams and coral piping, black training shorts, white socks, grey trainers. Walks in lunges (lungeKeys).
//   bean-big-mike  Big Mike (bean-mike is the Rich System bus driver): huge and wide (height 1.0, girth 1.6), a buzz cut and a full dark beard, a heather-grey hoodie with the sleeves
//                  cut off (frayed armholes, hood down, drawstrings), bare arms, dark shorts. Poses spot_hover, thumbs_up.
//   bean-hydrate   the hydrate guy: wide, a lime tank top, a backwards red cap, grey shorts; holds the water-jug (poses jug_hold, jug_drink).
//   bean-gymgoer   a gym regular for the background: variant 0..3 (tank / tee colours, hair, shorts), all tagged for crowd use.
//   bean-boi gym: true   the hero in gym clothes: a black tank top, grey shorts with a stripe, a brown leather lifting belt, white trainers.
// The neighbour in a robe is bean-neighbour (cast-seven.js): give him phone: { screen: 'camera' } and pose film_up.
// Poses (every flat bean; arms are [out, forward, elbow]): bench_rest / bench_down / bench_up / bench_rack (lying on the bench: put the
// character at the real-gym spot bench, or benchLie(at, ry) of a real-flat-bench prop, ry = the bench's ry), bench_sit / bench_cheer
// (sitting astride the bench: seat benchStraddle), lunge_L / lunge_R / lunge_up and the selfie versions, spot_hover, thumbs_up, fold_arms,
// carry_plates, drag_bench, lie_flat, lie_stairs, film_up, cash_out, jug_hold, jug_drink, point_up_lying.
import { THREE, put, hex, ctex } from './core.js';
import { register, find } from './registry.js';
import { makeBean, EXPRESSIONS, RICH_FLAT_POSES, addPoses } from './character.js';
import { GYM_LOOK } from './cast-boi.js';

const css = (c) => '#' + new THREE.Color(hex(c)).getHexString();
const shade = (c, k) => '#' + new THREE.Color(hex(c)).multiplyScalar(k).getHexString();
const SKIN = 0xfbf3ea;
const withHeadPt = (root) => { const rig = root.userData.rig; if (rig && rig.head) rig.headPt = { hand: rig.head }; return root; };
const irisOf = (o, iris) => (o.anime === true ? { anime: { iris } } : {});

