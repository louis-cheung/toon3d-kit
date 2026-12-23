// =====================================================================================================================
// Knit kit (I Love It, Babe, 2026-12-09, asset builder owns this file). Everything is built in code: no images, no downloads.
//
//   cast option  sweater: { face, style: 'knit' | 'print', size: 1 | 'huge', wreck: [...], expr, color, unravel, knit }
//                Any flat cast member (bean-boi, a girlfriend preset, ...) wears a sweater with a FACE on the chest. The face is drawn
//                from the cast's own anime face code: the named cast is built once off screen and its face canvas, hair style and
//                hair colour are read back, so the portrait is that character. Hooked in through WEAR.sweater (engine/registry.js), so it
//                works on every character asset and is off unless a cast entry sets it.
//   knit-sweater  the sweater on its own (held up, folded on a seat, crumpled in a drum, doll-sized), same face option, a care tag
//                 that reads HAND WASH COLD and flaps.
//   yarn-unravel  one long yarn line peeling off a spinning character and trailing away down a street, driven by the shot clock.
//   knit-on       two needles flying round a standing character while the sweater grows up the body row by row; the last stitch is
//                 knotted at the neck.
//   yarn-ball, knitting-needles, big-scissors, airtag
//   phone screen  'tracker' on phone-chat (EXTRA_SCREENS): our own item-finder map, a bus route, a moving sweater pin, a YOU pin, zoom out.
// Every option is off by default; nothing here changes an older episode.
// =====================================================================================================================
import { THREE, toon, toonGloss, glow, G, put, group, ctex, rng, hex, ease, clamp01, inkBias } from '../core.js';
import { register, raw, WEAR } from '../registry.js';
import { makeBean, inkPart, inkPartForce, limbTubeGeo } from '../character.js';
import { EXTRA_SCREENS } from './home.js';

