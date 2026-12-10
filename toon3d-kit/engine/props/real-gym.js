// Personal Best (2026-12-01, asset builder owns this file): the gym equipment and the small story props, in the realistic style of
// engine/props/real-home.js (real metres, the textured cel material, part-sized ink). No free CC0 gym models were on disk
// (assets/packs has none; nothing new was downloaded overnight), so every piece is built in code.
//   real-flat-bench   a flat bench press station: oxblood pad, black steel frame, uprights with J-hooks, a loaded bar on the hooks (options)
//   barbell           an Olympic bar with 45 lb plates. Attached to a character's hand it sits between BOTH hands every frame (follow)
//   weight-plate      one carryable plate (or a stack), origin at the centre or at the top rim (hangs from a hand)
//   real-squat-rack   a power rack with a racked, loaded bar, a pull-up bar and plates on its storage horns
//   real-dumbbell-rack  a two-tier rack of hex dumbbells (black rubber heads, chrome handles)
//   real-plate-tree   a plate tree with 45s, 25s and 10s
//   real-kettlebell   one kettlebell (weights in colours)
//   gym-tape-square   the yellow-black floor tape square with the big stencil FILMING. DO NOT CROSS (both can draw on over time)
//   water-jug         a gallon water jug (handle at the origin), tips to drink, the water drains
//   selfie-stick      a phone on a telescopic stick; its screen can show a REAL selfie picture (phone-chat liveCam)
//   cash-twenty       one or two made-up twenty dollar bills (no real design)
//   reel-frame        a full-screen reel overlay that glues itself to the camera: handle, 2.1M, progress bar (the shot reads as a clip)
// The phone screens (THE BOYS group chat, the story viewer, the selfie rec UI) are in engine/props/gym-screens.js.
import { THREE, toon, toonGloss, glow, G, put, group, ctex, inkAll, hex } from '../core.js';
import { register, raw } from '../registry.js';
import { part, rb, rmat, realInk, GRAD, CHROME } from './real-home.js';
import { defSeats } from '../acting.js';

