// Armrest Dibs (2026-12-02, episode builder): the economy cabin's props, in the realistic style of engine/props/real-home.js (real metres
// scaled to the cast, the textured cel material, part-sized ink). No free plane models are on disk (assets/packs has none) and nothing
// was downloaded, so every piece is built in code. No real airline, brand or logo anywhere: the cabin's own made-up names only.
//   plane-seat-row    a 3-seat economy row unit: navy fabric seats with cream headrest covers, a grey plastic shell, tray tables, seat
//                     pockets with a safety card, a steel frame. Four armrests (0 outer left .. 3 outer right), each 'on' | 'up' | 'off' |
//                     'stump' (the post with a snapped hinge and two sheared bolts). The engine of the episode's joke.
//   plane-armrest     one armrest snapped off at the hinge (the grey bar, the dark pad, the front cap, the recline button, the broken
//                     hinge lug with two bolt holes). Hold it, hug it, carry it; origin at its middle.
//   boarding-pass     a boarding pass card, 23A big, a barcode, a blue band (our own made-up airline, AIR BOI). Face +z.
//   pretzel-bag       a foil snack pouch of pretzels (torn: true = ripped open at the top).
//   plastic-cup       a clear plastic cup of ginger ale with ice (level 0..1).
//   ginger-ale-can    the soda-can in green, our own brand ZING (empty, ring pull open).
//   drink-cart        the aluminium galley trolley: two doors, latches, a red stripe, cans, cups and an ice bucket on top.
//   bin-arm           the hero's arm hanging limp out of a shut overhead bin (black leather sleeve, zipped cuff, white mitten hand), with a
//                     swing after the slam. For the last frame of Armrest Dibs, where the rest of him is behind the bin door.
import { THREE, toon, toonGloss, glow, G, put, group, ctex } from '../core.js';
import { register, raw } from '../registry.js';
import { part, rb, realInk, GRAD, CHROME, STEEL } from './real-home.js';

