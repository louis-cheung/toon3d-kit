// Rich System Ep 2 (2026-11-14): paper and small story props (the loan paper with its stamp, the free dealership coffee),
// plus the Instagram-style story screen that phone-chat draws for screen: 'story' (drawStory / storyKey, imported by home.js).
// Everything that changes over a shot is a pure function of time: update(sec), so frames render in any order.
import { THREE, toon, glow, G, put, group, ctex, rng } from '../core.js';
import { register, find, raw } from '../registry.js';
import { paintBeachAlone } from './extras.js';
import { paintYachtStory } from './dreams.js';   // Rich System Ep 3 v2: the 'ethan-yacht' photo
const g0 = () => new THREE.Group();
const c01 = (t) => Math.max(0, Math.min(1, t));
const backOut = (t) => { const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const INK = '#241726', SKIN = '#fbf8f2', F = 'Helvetica, Arial';

// =====================================================================================================================
// 1. The story screen (phone-chat screen: 'story'). Logical screen 600 x 1200 like the other phone screens.
//    The photo (0..PH) is drawn once per preset into its own canvas and cached; the UI is redrawn on top every frame.
// =====================================================================================================================
const SW = 600, SH = 1200, PH = 1080;
function rr(x, X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }
function inked(x, fill, lw = 6) { if (fill) { x.fillStyle = fill; x.fill(); } if (lw) { x.lineWidth = lw; x.strokeStyle = INK; x.stroke(); } }
function ell(x, cx, cy, rx, ry, fill, lw = 6, rot = 0) { x.beginPath(); x.ellipse(cx, cy, Math.max(.1, rx), Math.max(.1, ry), rot, 0, Math.PI * 2); inked(x, fill, lw); }
function poly(x, pts, fill, lw = 6) { x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); inked(x, fill, lw); }
/** A closed, smooth blob through pts (quadratic curves through the midpoints). */
function blob(x, pts, fill, lw = 6) {
  const n = pts.length, mid = (i) => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2];
