// =====================================================================================================================
// Laundry and Christmas props (I Love It, Babe, 2026-12-09, asset builder owns this file). All built in code, no images.
//   real-washer       front-loader: a porthole door that opens, a big dial (COLD / WARM / HOT) with a pointer, a hollow drum you can put
//                     the camera in, a load (the face sweater) that spins with the drum, suds, a shake on the fast spin.
//   christmas-tree    an indoor tree (2.1 m): layered branches, warm lights that twinkle, baubles, a star, a tree skirt, presents.
//   fireplace         a white mantel on a brick surround, logs and a live fire with a flickering glow; stockings and a garland optional.
//   wall-calendar     a paper calendar on a nail; flip [t0, t1] sends the pages flying off one by one (time passing).
//   christmas-stocking, garland, snowfall
// Every option is off or the old look by default.
// =====================================================================================================================
import { THREE, toon, toonGloss, glow, G, put, group, ctex, rng, hex, ease, clamp01, lightPool } from '../core.js';
import { register, raw } from '../registry.js';
import { inkPart } from '../character.js';
import { keyAt } from './knit.js';

const PI = Math.PI, c01 = clamp01;
const sstep = (t) => { t = c01(t); return t * t * (3 - 2 * t); };
const prog = (w, sec) => (w ? c01((sec - w[0]) / Math.max(.001, w[1] - w[0])) : 1);
const css = (c) => '#' + new THREE.Color(hex(c)).getHexString();
const ink = (m, w = .006) => inkPart(m, w);
const ENAMEL = () => toonGloss(0xf3f4f6, { cut: .9, gloss: .9 }), CHROME = () => toonGloss(0xd8dce2, { cut: .88, gloss: 1.2 });

