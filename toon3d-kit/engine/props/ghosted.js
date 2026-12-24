// Ghosted In Person (2026-11-23, asset builder): the props the episode needs that the library did not have, built in the
// real-living style (RULES L2: real proportions in metres, modelled detail, our cel material with the ink outline; no logos).
//   tv-picture      a TV picture (beach kiss / football / movie night), switchable in a shot, flickers; the set real-living draws it on its TV
//   fries-carton    a paper scoop of fries (countable, fries vanish one by one with eat: [sec, ...]), and fry (one fry for a hand)
//   takeout-bag     a kraft paper delivery bag, folded top that opens, steam
//   tv-remote       a black TV remote
//   phone-order     a chunky light-mode phone in a ball hand: a made-up delivery app, "Large fries", "Order" pressed, "Order placed"
//   flip-clock      a bedside flip clock, 3:11 flipping to 3:12 AM on a cue, digits glow so they read in moonlight
//   duvet-white     ONE white quilted duvet in every state: bed (over two sleepers), rolling into a cocoon (roll), cocoon, hood (worn over
//                   head and shoulders, face showing), and soaked (wet / wetAt: darker and shiny)
//   bible           a black leather Bible with gold edges and a gold cross; dropAt makes it fall, tumble and land flat
//   holy-water      a clear bottle with a blue cross, water inside, a cap that pops off (uncapAt)
//   water-fling     fx: holy water flung in an arc from the bottle to a target, a splash burst where it hits
//   drips           fx: water dripping off a soaked head, looping
// Everything moving is a pure function of shot seconds (userData.update(sec)), so stills and re-renders match.
import { THREE, toon, toonGloss, glow, G, put, group, ctex, rng, hex, inkAll } from '../core.js';
import { register, raw } from '../registry.js';
import { rb } from './real-home.js';

const PI = Math.PI;
const c01 = (v) => Math.max(0, Math.min(1, v)), smooth = (t) => t * t * (3 - 2 * t), out3 = (t) => 1 - Math.pow(1 - t, 3);
const css = (c) => '#' + new THREE.Color(hex(c)).getHexString();
const hash = (a) => { const v = Math.sin(a * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

