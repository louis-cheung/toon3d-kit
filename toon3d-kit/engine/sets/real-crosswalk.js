// Bows and Toes (Pledge series episode 5, 2026-12-24), asset builder D owns this file. Brief: episodes/bows-and-toes/ASSET-BRIEF.md section D1.
// real-crosswalk: a campus-town crossing on a bright day. HARTWELL's bus is stopped at the line, the walk signal counts down, cars are queued
// both ways, everybody else has already crossed. Every camera is 0.1 to 3 m off the ground, so the road is the scenery.
//
// Layout (metres; ROAD TOP y 0, SIDEWALK TOP y .15). The street is real-main-street's, mounted so that its z -17 is our z 0:
//   the road      x -4..4, along z. The zebra lies across it at z -1.42..1.42, bars every 1.2 m
//   the walk      YOU started at the +x kerb and are heading for -x (ry -1.85, turned a little off the bus), at x 1.9 in front of the bus: spot `you`
//   the bus       in the +x lane, facing -z, its nose at z BUS.nose (2.0). Cars queue behind it, and in the -x lane from z -2.4 back, facing +z
//   the crowd     on the far kerb (x -5..-6.4), facing +x: spots wait1..wait7, ready cast entries from crosswalkCrowd()
//   the sun       from +x, -z, high: it lights the bus's nose, his face and the far shopfronts, and his shadow falls toward the bus
// In a picture that looks at +z, +x is LEFT. Everything is a pure function of the shot second.
import { THREE, toon, toonGloss, glow, G, put, group, rng, ctex, inkAll, timeHook, clamp01, lerp } from '../core.js';
import { register, find, raw } from '../registry.js';
import { preloadMainStreet, coach } from './real-main-street.js';
import { preloadCars } from '../props/real-cars.js';
import { rb } from '../props/real-home.js';
import { M as Q, flat, lawnTree, grassTex } from './real-quad.js';

