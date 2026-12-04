// Look presets and the GPU post pass (2026-12-03, Louis: "it doesn't have that vibrant look others have ... maybe the lights").
// Off unless an episode asks: META.look = 'vibrant' (every shot) or shot.look = 'vibrant' | { ...overrides } | false (this shot plain).
// Old episodes have no look and render byte for byte as before.
//
// What 'vibrant' does, measured against codebruh and Rick's Clips frames (references/overnight-2026-12-03/look-and-fx.md):
//   1. light rig: the key (sun) goes warmer and a touch stronger, the sky/ambient goes a little cooler, and a cool rim light
//      comes from behind the subjects (warm key + cool rim is the classic cartoon separation). Mood shots keep their own lights.
//   2. GPU post pass on the finished 3D frame (before the 2D grade and before captions, so captions stay crisp):
//      - selective bloom: only pixels that are BRIGHT AND COLOURFUL glow (lamps, neon, signs, a red shirt in the key).
//        White bean heads are bright but colourless, so they never glow or blow out.
//      - clarity: mid-frequency local contrast (our frames: 0.055, the references: 0.077 to 0.091)
//      - vibrance: lifts dull colours a lot and already-strong ones a little; near-white and near-grey ink are protected
//      - split tone: shadows lean a coloured hue (never grey), upper mids lean warm; pure whites stay white
//      - a gentle S curve
//   3. grade: the usual 2D grade (core.js GRADE) with a stronger vignette and a lower black lift.
// The same pass also carries the GPU parts of the punch FX (engine/punch.js): impact frames, chromatic pulse, shockwave warp.
import { THREE, GRADE, hex } from './core.js';

