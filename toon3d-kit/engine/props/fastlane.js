// Red Flag Tea fast lane (FL-01 "Splitting the bill", 2026-11-15). Everything the fast-lane template needs that the library lacked:
//   3D:  nails (long sparkly nails on a ball hand), table-phone (a phone lying on a table that buzzes and lights up),
//        terminal-hand (a waiter's arm reaching in and setting a card terminal down).
//   phone-pay (a phone-chat phone showing our own generic payment app, light mode, no real brand): an incoming request or composing one.
//   2D overlays (player: shot.fl): the end pill, ping cards (payment requests sliding in), two running tallies, item icon pops.
// All new; nothing here changes an older asset. Sizes for the 2D layer are px at 1080 wide.
import { THREE, toon, glow, G, put, group, ctex } from '../core.js';
import { register, raw } from '../registry.js';

const INK = '#1d1324', PLUM = 0x241726;
const c01 = (t) => Math.max(0, Math.min(1, t));
const back = (t) => { const c = 1.70158, u = c01(t) - 1; return 1 + (c + 1) * u * u * u + c * u * u; };
const out3 = (t) => 1 - Math.pow(1 - c01(t), 3);
const sstep = (t) => { const k = c01(t); return k * k * (3 - 2 * k); };
function rr(x, X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }

// =====================================================================================================================
// Item icons, drawn in code (flat colour + ink outline). icon(ctx, name, size): centred on 0,0, about `size` px across.
// plate, nails, dress, car, clock, lashes, cologne, gas, scissors, perfume, shirt, gym, flag, heart, coffee, ticket
// =====================================================================================================================
const ICONS = {
  plate: (x) => { x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(-4, 14, 46, 28, 0, 0, 7); x.fill(); x.stroke(); x.lineWidth = 4; x.strokeStyle = '#c9bfe6'; x.beginPath(); x.ellipse(-4, 14, 34, 19, 0, 0, 7); x.stroke(); x.lineWidth = 6; x.strokeStyle = INK;   // a plate of spaghetti
    x.fillStyle = '#f6c84a'; x.beginPath(); x.ellipse(-4, 6, 28, 18, 0, 0, 7); x.fill(); x.stroke(); x.lineWidth = 4; x.strokeStyle = '#c9901e'; for (const [a, b, r] of [[-14, 4, 9], [2, 0, 10], [-4, 12, 8], [10, 10, 7]]) { x.beginPath(); x.arc(a, b, r, .3, 5.6); x.stroke(); }
    x.lineWidth = 6; x.strokeStyle = INK; x.fillStyle = '#d5322c'; for (const [a, b] of [[-10, -2], [8, 4]]) { x.beginPath(); x.arc(a, b, 7, 0, 7); x.fill(); x.stroke(); }
    x.fillStyle = '#c9ccd8'; x.save(); x.translate(38, -10); x.rotate(.5); rr(x, -4, -34, 8, 50, 3); x.fill(); x.stroke(); rr(x, -9, -46, 18, 16, 3); x.fill(); x.stroke(); x.restore(); },
