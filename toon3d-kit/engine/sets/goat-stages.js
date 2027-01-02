// goat-stages (Goat Pledge, 2026-12-27; asset builder D owns this file): the exam and the lawn. Two finished sets, staged.
//   goat-exam   real-lecture (midterm look) with its own crowd: busy, stare, SCREAM (the whole hall on its feet, tests raining), YOUR seat with room for the goat, YOUR test with T O B
//   goat-lawn   real-frat-lawn with a drive that runs straight away from the steps and the frat's golf cart (in, park, leave, skid, back)
// Cast helpers (spread them into a shot's cast): examYou, examProf, profStack, examWrite, lawnCrowd, cartSeat, tugOfGoat. Everything is a pure function of the shot second.
import { THREE, G, put, group, ctex, toon, timeHook, rng, clamp01 } from '../core.js';
import { register, raw, find } from '../registry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { addPoses, EXTRA_POSES } from '../character.js';
import { defSeats } from '../acting.js';
import { buildCrowdBaked, CROWD_LOOKS, CROWD_H } from '../crowd-baked.js';
import { preloadRealLecture } from './real-lecture.js';
import { preloadQuad, pathStrip, place } from './real-quad.js';
import { rb, realInk } from '../props/real-home.js';
import { holdOn } from '../cast-rush.js';
import { GOAT_POSES } from '../cast-goat.js';

const PI = Math.PI, V3 = THREE.Vector3, INK = 0x241726;
const ss = (k) => { k = clamp01(k); return k * k * (3 - 2 * k); }, mix = (a, b, k) => a + (b - a) * k, mix3 = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
const NOW = 'CURRENT STYLE (Goat Pledge, 2026-12-27): ', TAGS = ['goat-pledge', 'pledge', 'real'];
/** the value of [[sec, v], ...] (numbers), eased */
const keyed = (K, sec, d = 0) => { if (K == null) return d; if (!Array.isArray(K)) return K === true ? 1 : +K; if (sec <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (sec < K[i][0]) return mix(K[i - 1][1], K[i][1], ss((sec - K[i - 1][0]) / Math.max(1e-4, K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; };

