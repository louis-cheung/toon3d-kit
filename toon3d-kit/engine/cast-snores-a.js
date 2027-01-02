// The Girlfriend Who Snores (2026-12-31): BEDROOM EXTRAS for shots 0, 1, 2, 3, 7, 8, 9 (builder A). On top of engine/cast-snores.js, which stays as it is.
//   saMouth({ wind, open })   addon for bean-sn-mia: her mouth WIDE open through the whole breath (roaring on the blast, a big O on the pull, open and still in the pause). Use with a sa_sleep face.
//   saPhone({ keys, wind })   addon for bean-sn-you: the phone stands in his hand, recording (a big red dot). keys [[sec, { up, face }], ...]: which way its top points and its screen looks, in the world.
//   sa-duvet                  her half of the cover, with its top edge on keys (pulled up to the chin). saEdge(o, sec, x) = where a hand holds it.
//   poses sa_*, faces SA_MIA / SA_YOU / SA_KEVIN (cast option faces)
import { THREE, put, group, ctex, inkAll } from './core.js';
import { register, raw, find } from './registry.js';
import { addPoses } from './character.js';
import { noClip, BLDof, tubeMesh, setTube, evenCurve } from './cast-pledge.js';
import { makeShade } from './props/snores-bits.js';
import { snPoint } from './cast-snores.js';
import { asWind, sway, lung } from './props/snores-wind.js';
import { realInk, rmat } from './props/real-home.js';
import { BED } from './props/real-bedroom.js';
import './sets/real-sn-rooms.js';

const PI = Math.PI, V3 = THREE.Vector3, INK = '#241726', HR = .42;
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sst = (x) => { x = cl(x); return x * x * (3 - 2 * x); };
/** [[sec, number | array], ...] eased between keys */
export const saKeys = (K, sec) => { if (sec <= K[0][0]) return K[0][1]; for (let j = 1; j < K.length; j++) if (sec <= K[j][0]) { const a = K[j - 1], b = K[j], u = (sec - a[0]) / Math.max(1e-3, b[0] - a[0]), e = b[2] === 'in' ? u * u : b[2] === 'out' ? 1 - (1 - u) ** 2.4 : b[2] === 'lin' ? u : sst(u); return Array.isArray(a[1]) ? a[1].map((v, i) => v + (b[1][i] - v) * e) : a[1] + (b[1] - a[1]) * e; } return K[K.length - 1][1]; };
const post = (rig, f) => { const u = rig.hips.parent.userData; (u.snPost ??= []).push(f); };

