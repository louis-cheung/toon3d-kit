// Goat Pledge v5 (Pledge series, 2026-12-27; the "v5 cast" builder owns this file): hands fly to a face, so somebody lets go of the goat.
//   goat-v5              the goat of cast-goat.js, exactly, plus moves: she is let go of (lands softly by herself, insulted) and hugged back up.
//   letGo({...})         ONE let-go for the two of them: { him, goat, slice }. to: 'mouth' | 'eyes' | 'pizza'. back: he hugs her again, one arm after the other.
//   pizzaSlice({...})    addon: the slice goes from where it lies to his mouth, then in. (letGo gives it to you when to is 'pizza')
//   bean-toby-bare       Toby for the naked run: skin-coloured, no detail, a blurred patch that is ALWAYS on. leaf_hold, leaf_run, leafRun({...}).
//   bean-brother-pjs     three brothers in pajamas (variant 0..2). Tanner: bean-tanner-pjs (already there).
//   stairsDown({...})    a run down the frat house stairs, a foot on every step. groupTurn({...}): the slow turn of the heads, grins growing.
//   seatBeside, besideHim, COUCH: where she lands. V5_POSES at the bottom. Put HIM before HER in the cast list.
// Everything is a pure function of the shot second.
import { THREE, G, put, group, ctex, hex } from './core.js';
import { register, find, raw } from './registry.js';
import { addPoses, beatAt, EXTRA_POSES, EXPRESSIONS } from './character.js';
import { PLEDGE_SKIN as SKIN, glide } from './cast-pledge.js';
import { GOAT_POSES } from './cast-goat.js';

const PI = Math.PI, TAU = PI * 2, V3 = THREE.Vector3, V = (x = 0, y = 0, z = 0) => new V3(x, y, z), Q4 = THREE.Quaternion, M4 = THREE.Matrix4, INK = 0x241726, ONE = V(1, 1, 1);
const cl = (x) => Math.max(0, Math.min(1, x)), sst = (x) => { x = cl(x); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
const eu = (r, o = 'XYZ') => new Q4().setFromEuler(new THREE.Euler(r[0], r[1], r[2], o));

