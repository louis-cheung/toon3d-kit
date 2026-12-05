// The Shake Machine (2026-12-01): props for the shake shop, from Louis's reference photos in references/from-louis/shake-machine/
// (counter-wide.png, counter-menus.png: a herringbone wood counter, glass sneeze guard, chalkboard menus, diamond-tile walls,
// lit back shelves; mixer-waring-3-spindle.webp, mixer-avamix-3-spindle.png: a three-spindle drink mixer). Built in code in the
// realistic style of engine/props/real-home.js (real metres, textured cel material, part-sized ink).
// Not imported by engine/index.js yet (two sessions never edit the same file): the episode or boards file imports
// engine/sets/shake-shop.js, which imports this file.
//   soft-serve-machine  THE shake machine (Louis 2026-12-02): floor soft-serve on casters in the mixer's look
//   spindle-mixer   a three-spindle drink mixer: graphite body, black top, three blue timer screens, steel cups on the spindles
//   dumpster        a green steel dumpster with two black lids that open on a back hinge (lid 0..1, or keys)
//   chalk-menu      a chalkboard menu in a light wood frame (title and chalk rows)
//   pickup-truck, generator, breaker-panel, drive-thru-sign, headlamp: the back lot and the ending (2026-12-02, built in code, reference pending)
// Textures shared with the set: herringboneTex (the counter front), diamondTex (the tiled walls).
import { THREE, toon, toonGloss, glow, G, put, group, ctex } from '../core.js';
import { register } from '../registry.js';
import { part, rb, rmat, realInk, GRAD } from './real-home.js';

const PI = Math.PI;
const keyed = (v, sec) => { if (!Array.isArray(v)) return v; if (sec <= v[0][0]) return v[0][1]; for (let i = 1; i < v.length; i++) if (sec <= v[i][0]) { const [t0, a] = v[i - 1], [t1, b] = v[i], k = (sec - t0) / Math.max(1e-3, t1 - t0), e = k * k * (3 - 2 * k); return a + (b - a) * e; } return v[v.length - 1][1]; };
const inWin = (sec, wins) => !!wins && wins.some(([a, b]) => sec >= a && sec <= b);

