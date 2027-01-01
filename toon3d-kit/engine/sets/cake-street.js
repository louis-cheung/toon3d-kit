// cake-street (Free Birthday Cake draft 5, 2026-12-27). Owner: asset builder A, see episodes/free-birthday-cake/ASSET-BRIEF-v5.md part A.
// EXT. THE STREET, night coming on: one dead straight street of about 70 tiny restaurants, a glowing cake sign over every door, a cinema at the
// far end. Built the way real-main-street is (baked blocks, additive pools and halos, a shadow box that rides with the lens), at the same dusk.
//
// Layout (metres; x right, y up, the run goes toward -z, the cinema end):
//   road y 0, x -2.7..2.7 · sidewalks top y .12, x 2.7..4.5 each side · shopfronts on x -4.5 and 4.5 · double yellow line on x 0
//   LEFT = -x, RIGHT = +x as seen looking at the cinema (-z)
//   the red DINER   left, z 0..-9, big window z -.5..-6.6, its door at z -7.9 (option door)
//   CHEZ STEVE      left, z -9..-12, right beside it, its door at z -9.85 (option door2): the one the WAITER dives through
//   the restaurants one every 3 m on both sides, z 0..-105, each door open and lit; six more a side behind the lens, z 0..18
//   the CINEMA      across the end, front at z -110
//   a cart may roll down x 0 anywhere from z -3 to z -100 (8 s at 6 m/s = 48 m: the default run is z -14 to -62)
// Everything that moves is a pure function of the shot second.
import { THREE, toon, toonGloss, G, put, group, rng, ctex, inkAll, clamp01, lerp, ease } from '../core.js';
import { register, raw } from '../registry.js';
import { cam } from '../shots.js';
import { rb, boxUV } from '../props/real-home.js';
import { M as Q, flat } from './real-quad.js';
import { preloadMainStreet } from './real-main-street.js';

