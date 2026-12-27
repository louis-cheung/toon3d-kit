// real-campus-hill (Bows and Toes, 2026-12-24; asset builder E owns this file): the long steep campus hill, from the crosswalk's kerb down to the DINING HALL.
// Built from real-quad's pieces (imported, never edited). A pure function of the shot second.
//
// THE HILL. d = metres travelled down the middle of the path (0 = the kerb at the top), side = metres to HIS left (+x) or right (-x); downhill is +z.
//   d 0..0.5 the flat sidewalk; 3..38 steep (18 deg); 45..54 a gentler terrace (8.6 deg) with the fountain at d 50; 60..64 steep; 73..80 flat; the doors at d 80.
//   path: smooth concrete, |side| < 1.5 (brick edges), a brick circle r 4.6 round the fountain (go round it at side +-2.75); mown grass out to |side| 14.
//   hillPoint(d, side, up)  -> [x, y, z], `up` metres off the ground along the ground's normal (a skateboard's deck height)
//   hillSlope(d)            -> the slope there in radians, + = down
// A BODY ON IT: cast entry { at: hillPoint(d, side), ry: 0, rx: hillSlope(d) }. rx = +slope is right for EVERY ry (the hill falls along world +z).
// THE RIDE: ride = [[sec, d, side?], ...] (smooth through the keys, never backwards). hillRide(ride, {...}) spreads into a cast entry, hillCam(ride, marks)
//   is a camera that rides along, hillSplit(ride) makes the two halves that pass the fountain on both sides, hillJumpers(ride) the students who leap clear.
import { THREE, toon, toonGloss, glow, G, put, group, rng, ctex, timeHook, clamp01 } from '../core.js';
import { register, raw } from '../registry.js';
import { addPoses } from '../character.js';
import { boxUV } from '../props/real-home.js';
import { preloadQuad, once, tm, tint, M, place, hall, clockTower, lawnTree, grassTex, lampPost, bench, hedge, far, QUAD_LIGHT } from './real-quad.js';

const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), ss = (k) => { k = clamp01(k); return k * k * (3 - 2 * k); };

// =====================================================================================================================
// the hill as numbers
// =====================================================================================================================
const A1 = .314, A2 = .15, TH = [[.5, 0], [3, A1], [38, A1], [45, A2], [54, A2], [60, A1], [64, A1], [73, 0]];
export const HILL = { length: 80, slope: A1, terrace: A2, fountain: 50, doors: 80, path: 1.5, grass: 14, goRound: 2.75, fountainR: 1.8 };
/** The slope at d (radians, + = down). */
export function hillSlope(d) { if (d <= TH[0][0]) return 0; for (let i = 1; i < TH.length; i++) if (d < TH[i][0]) return TH[i - 1][1] + (TH[i][1] - TH[i - 1][1]) * ss((d - TH[i - 1][0]) / (TH[i][0] - TH[i - 1][0])); return 0; }
const DS = .05, NT = Math.round(HILL.length / DS), TY = new Float64Array(NT + 1), TZ = new Float64Array(NT + 1);
for (let i = 1; i <= NT; i++) { const a = hillSlope((i - .5) * DS); TY[i] = TY[i - 1] - Math.sin(a) * DS; TZ[i] = TZ[i - 1] + Math.cos(a) * DS; }
const tab = (T, d, over) => { if (d <= 0) return over ? d : 0; if (d >= HILL.length) return T[NT] + (over ? d - HILL.length : 0); const k = d / DS, i = Math.min(NT - 1, Math.floor(k)); return T[i] + (T[i + 1] - T[i]) * (k - i); };
HILL.drop = -TY[NT]; HILL.bottom = TY[NT]; HILL.doorZ = TZ[NT];
/** World [x, y, z] at d metres down the path, `side` metres to his left (+x), `up` metres off the ground along its normal. */
export function hillPoint(d, side = 0, up = 0) { const a = hillSlope(d); return [side, tab(TY, d, false) + Math.cos(a) * up, tab(TZ, d, true) + Math.sin(a) * up]; }
const dOfZ = (z) => { if (z <= 0) return z; if (z >= HILL.doorZ) return HILL.length + z - HILL.doorZ; let a = 0, b = NT; while (b - a > 1) { const m = (a + b) >> 1; if (TZ[m] <= z) a = m; else b = m; } return (a + (z - TZ[a]) / (TZ[b] - TZ[a])) * DS; };
/** Ground height anywhere: exact on the path and the mown grass, softly rolling further out. */
export const hillGround = (x, z) => { const w = ss((Math.abs(x) - 14) / 14) * ss((HILL.doorZ + 6 - z) / 26); return (z < -1.95 ? -.12 : tab(TY, dOfZ(z), false)) + (w ? w * (1.1 + .9 * Math.sin(z * .09 + x * .05) + .5 * Math.sin(x * .13 - z * .05)) : 0); };

