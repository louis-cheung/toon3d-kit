// The Girlfriend Who Snores (2026-12-27): THE STREET (night) and THE LOT (the next morning). Owner D, see episodes/the-girlfriend-who-snores/ASSET-BRIEF.md
//
// STREET coordinates (metres, ground 0, x right, z toward the camera): the wind blows toward -x.
//   Kevin's front door   the threshold is (0, .45, 0), on a stoop z .1 .. 1.5 (top y .45). His house stands behind it, z -6 .. 0
//   your house           x 9 .. 17, its lit bedroom window in the left wall at (9, 2.35, .6), facing Kevin's door
//   the road             comes in along z 9.5 from the right, bends away in front of Kevin's and climbs the hill between two rows of houses
//   houses 1 .. 7        left and right of that road, going away up the hill (HOUSES); `block` looks straight up it
// LOT coordinates are the BEDROOM's (bed centre x .3, headboard z -2.5, floor y 0), so every bed pose and spot carries over; the street is
// the same ground, moved by LOT_OFF.
//
// Everything that moves is a pure function of the shot second. Houses are baked (one mesh per material), trees share a few bent geometries.
import { THREE, toon, glow, G, put, group, ctex, rng, inkAll, lightPool, clamp01, lerp } from '../core.js';
import { register, raw, asset, find } from '../registry.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { part, rb, rmat, boxUV, realInk, preloadRealTextures } from '../props/real-home.js';
import { preloadCars } from '../props/real-cars.js';
import { asWind } from '../props/snores-wind.js';

