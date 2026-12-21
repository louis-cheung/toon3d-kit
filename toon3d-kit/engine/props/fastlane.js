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
  nails: (x) => { x.fillStyle = '#ff4fa3'; rr(x, -22, -6, 44, 50, 10); x.fill(); x.stroke(); x.fillStyle = '#ffffff'; x.globalAlpha = .7; x.fillRect(-14, 2, 6, 30); x.globalAlpha = 1;   // a polish bottle
    x.fillStyle = '#2a2233'; rr(x, -10, -42, 20, 38, 6); x.fill(); x.stroke(); x.fillStyle = '#fff3a8'; for (const [a, b] of [[30, -30], [38, -8], [-34, -26]]) star(x, a, b, 9); },
  dress: (x) => { x.fillStyle = '#c23bd4'; x.beginPath(); x.moveTo(-12, -44); x.lineTo(12, -44); x.lineTo(16, -14); x.lineTo(38, 44); x.lineTo(-38, 44); x.lineTo(-16, -14); x.closePath(); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(-12, -44); x.lineTo(-18, -54); x.moveTo(12, -44); x.lineTo(18, -54); x.stroke(); x.fillStyle = '#ffe7ff'; for (let i = 0; i < 9; i++) { const a = (i * 37) % 60 - 30, b = (i * 23) % 70 - 20; x.beginPath(); x.arc(a * .8, b, 3, 0, 7); x.fill(); } star(x, 26, -30, 10, '#fff3a8'); },
  car: (x) => { x.fillStyle = '#2a2c38'; x.beginPath(); x.moveTo(-48, 18); x.lineTo(-48, 0); x.lineTo(-30, -6); x.lineTo(-16, -26); x.lineTo(18, -26); x.lineTo(32, -6); x.lineTo(48, -2); x.lineTo(48, 18); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = '#9fd8ff'; x.beginPath(); x.moveTo(-12, -20); x.lineTo(0, -20); x.lineTo(0, -6); x.lineTo(-24, -6); x.closePath(); x.fill(); x.stroke(); x.beginPath(); x.moveTo(6, -20); x.lineTo(16, -20); x.lineTo(26, -6); x.lineTo(6, -6); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = '#ffd36a'; x.beginPath(); x.arc(42, 6, 4, 0, 7); x.fill(); x.fillStyle = '#3a3a48'; for (const a of [-28, 28]) { x.beginPath(); x.arc(a, 20, 12, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#c9ccd8'; x.beginPath(); x.arc(a, 20, 5, 0, 7); x.fill(); x.fillStyle = '#3a3a48'; } },
  clock: (x) => { x.fillStyle = '#e2463b'; for (const s of [-1, 1]) { x.beginPath(); x.arc(s * 26, -34, 12, 0, 7); x.fill(); x.stroke(); } x.fillStyle = '#ffffff'; x.beginPath(); x.arc(0, 4, 38, 0, 7); x.fill(); x.lineWidth = 8; x.strokeStyle = '#e2463b'; x.stroke(); x.lineWidth = 6; x.strokeStyle = INK;
    x.beginPath(); x.arc(0, 4, 43, 0, 7); x.stroke(); x.beginPath(); x.moveTo(0, 4); x.lineTo(0, -20); x.moveTo(0, 4); x.lineTo(18, 12); x.stroke(); x.beginPath(); x.moveTo(-20, 42); x.lineTo(-28, 52); x.moveTo(20, 42); x.lineTo(28, 52); x.stroke(); },
  lashes: (x) => { x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(-46, 6); x.quadraticCurveTo(0, -30, 46, 6); x.quadraticCurveTo(0, 36, -46, 6); x.fill(); x.stroke(); x.fillStyle = '#5a3a8a'; x.beginPath(); x.arc(0, 6, 15, 0, 7); x.fill(); x.stroke();
    x.fillStyle = INK; x.beginPath(); x.arc(0, 6, 6, 0, 7); x.fill(); x.lineWidth = 6; for (let i = 0; i < 7; i++) { const t = (i + .5) / 7, px = -42 + t * 84, py = 6 - Math.sin(t * Math.PI) * 18; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + (t - .5) * 18, py - 22, px + (t - .5) * 30, py - 34); x.stroke(); } },
  cologne: (x) => { x.fillStyle = '#3a6ee0'; rr(x, -28, -14, 56, 62, 12); x.fill(); x.stroke(); x.fillStyle = 'rgba(255,255,255,.65)'; x.fillRect(-18, -4, 8, 40); x.fillStyle = '#f3f3f6'; rr(x, -14, 6, 28, 24, 5); x.fill(); x.lineWidth = 4; x.stroke(); x.lineWidth = 6;
    x.fillStyle = '#c9a24a'; rr(x, -10, -36, 20, 22, 4); x.fill(); x.stroke(); x.fillStyle = '#2a2233'; rr(x, -14, -46, 28, 12, 4); x.fill(); x.stroke(); x.fillStyle = '#bfe8ff'; for (const [a, b] of [[24, -46], [34, -38], [30, -54]]) { x.beginPath(); x.arc(a, b, 4, 0, 7); x.fill(); } },
  gas: (x) => { x.fillStyle = '#e2463b'; rr(x, -32, -44, 46, 90, 8); x.fill(); x.stroke(); x.fillStyle = '#ffffff'; rr(x, -24, -34, 30, 24, 4); x.fill(); x.stroke(); x.fillStyle = INK; x.fillRect(-36, 40, 54, 8);
    x.lineWidth = 6; x.beginPath(); x.moveTo(14, -20); x.lineTo(30, -20); x.lineTo(34, 20); x.quadraticCurveTo(36, 30, 28, 30); x.stroke(); x.fillStyle = '#2a2233'; rr(x, 22, -30, 18, 16, 4); x.fill(); x.stroke(); },
  scissors: (x) => { x.fillStyle = '#c9ccd8'; x.save(); x.rotate(-.35); x.beginPath(); x.moveTo(0, 4); x.lineTo(46, -6); x.lineTo(4, -8); x.closePath(); x.fill(); x.stroke(); x.restore(); x.save(); x.rotate(.35); x.beginPath(); x.moveTo(0, -4); x.lineTo(46, 6); x.lineTo(4, 8); x.closePath(); x.fill(); x.stroke(); x.restore();
    x.fillStyle = '#e2463b'; x.lineWidth = 6; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(-24, s * 18, 15, 11, s * .4, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(-24, s * 18, 7, 5, s * .4, 0, 7); x.fill(); x.fillStyle = '#e2463b'; } x.fillStyle = INK; x.beginPath(); x.arc(2, 0, 5, 0, 7); x.fill(); },
  perfume: (x) => { x.fillStyle = '#ff8ac0'; x.beginPath(); x.arc(0, 12, 34, 0, 7); x.fill(); x.stroke(); x.fillStyle = 'rgba(255,255,255,.6)'; x.beginPath(); x.ellipse(-12, 0, 7, 14, .4, 0, 7); x.fill();
    x.fillStyle = '#e6c25a'; rr(x, -9, -32, 18, 14, 3); x.fill(); x.stroke(); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(-26, -36, 10, 0, 7); x.fill(); x.stroke(); x.lineWidth = 5; x.beginPath(); x.moveTo(-16, -36); x.lineTo(-8, -28); x.stroke(); star(x, 30, -30, 10, '#fff3a8'); },
  shirt: (x) => { x.fillStyle = '#2f8f86'; x.beginPath(); x.moveTo(-16, -40); x.lineTo(-46, -26); x.lineTo(-36, -2); x.lineTo(-26, -8); x.lineTo(-26, 44); x.lineTo(26, 44); x.lineTo(26, -8); x.lineTo(36, -2); x.lineTo(46, -26); x.lineTo(16, -40); x.quadraticCurveTo(0, -24, -16, -40); x.fill(); x.stroke();
    x.fillStyle = '#f3f3f6'; x.beginPath(); x.moveTo(-16, -40); x.lineTo(-4, -22); x.lineTo(0, -30); x.lineTo(4, -22); x.lineTo(16, -40); x.quadraticCurveTo(0, -30, -16, -40); x.fill(); x.stroke(); },
  gym: (x) => { x.fillStyle = '#4a4a5a'; x.fillRect(-30, -5, 60, 10); x.strokeRect(-30, -5, 60, 10); for (const s of [-1, 1]) { x.fillStyle = '#2a2233'; rr(x, s * 30 - (s < 0 ? 16 : 0), -30, 16, 60, 5); x.fill(); x.stroke(); x.fillStyle = '#e2463b'; rr(x, s * 46 - (s < 0 ? 10 : 0), -20, 10, 40, 4); x.fill(); x.stroke(); } },
  coffee: (x) => { x.fillStyle = '#f3f3f6'; x.beginPath(); x.moveTo(-28, -24); x.lineTo(28, -24); x.lineTo(22, 40); x.lineTo(-22, 40); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#b5713a'; x.fillRect(-25, -4, 50, 18); x.strokeRect(-25, -4, 50, 18); x.fillStyle = '#2a2233'; rr(x, -32, -36, 64, 14, 5); x.fill(); x.stroke(); },
  heart: (x) => { x.fillStyle = '#e8455a'; x.beginPath(); x.moveTo(0, 34); x.bezierCurveTo(-60, -6, -36, -54, 0, -24); x.bezierCurveTo(36, -54, 60, -6, 0, 34); x.closePath(); x.fill(); x.stroke(); },
  flag: (x) => { x.lineWidth = 7; x.beginPath(); x.moveTo(-26, 46); x.lineTo(-26, -44); x.stroke(); x.fillStyle = '#e2283b'; x.beginPath(); x.moveTo(-24, -42); x.quadraticCurveTo(0, -54, 12, -40); x.quadraticCurveTo(26, -28, 40, -36); x.lineTo(40, 6); x.quadraticCurveTo(26, 14, 12, 2); x.quadraticCurveTo(0, -10, -24, 0); x.closePath(); x.fill(); x.lineWidth = 6; x.stroke();
    x.fillStyle = 'rgba(255,255,255,.45)'; x.beginPath(); x.moveTo(-18, -36); x.quadraticCurveTo(-2, -44, 8, -34); x.lineTo(6, -28); x.quadraticCurveTo(-4, -36, -18, -30); x.fill(); },
  // FL-01 v2 (2026-11-15): a stage mic (the comedian), theatre masks (acting), a show ticket (the waiter)
  mic: (x) => { x.save(); x.rotate(-.5); x.fillStyle = '#2a2233'; rr(x, -9, 2, 18, 52, 7); x.fill(); x.stroke(); x.fillStyle = '#c9ccd8'; x.beginPath(); x.arc(0, -20, 26, 0, 7); x.fill(); x.stroke();
    x.lineWidth = 3; x.strokeStyle = '#8a8ea0'; for (let k = -2; k <= 2; k++) { x.beginPath(); x.moveTo(-22, -20 + k * 8); x.lineTo(22, -20 + k * 8); x.stroke(); x.beginPath(); x.moveTo(k * 8, -44); x.lineTo(k * 8, 4); x.stroke(); }
    x.lineWidth = 6; x.strokeStyle = INK; x.beginPath(); x.arc(0, -20, 26, 0, 7); x.stroke(); x.fillStyle = '#e2463b'; rr(x, -13, 2, 26, 10, 3); x.fill(); x.stroke(); x.restore(); star(x, 34, -34, 10); star(x, -38, 26, 8); },
  masks: (x) => { const face = (cx, cy, r, col, happy) => { x.save(); x.translate(cx, cy); x.rotate(happy ? -.22 : .22); x.fillStyle = col; x.beginPath(); x.moveTo(-r, -r * .7); x.quadraticCurveTo(0, -r * 1.05, r, -r * .7); x.quadraticCurveTo(r * 1.02, r * .55, 0, r * 1.05); x.quadraticCurveTo(-r * 1.02, r * .55, -r, -r * .7); x.closePath(); x.fill(); x.stroke();
      x.fillStyle = INK; for (const s2 of [-1, 1]) { x.beginPath(); x.ellipse(s2 * r * .38, -r * .18, r * .2, r * .13, s2 * (happy ? -.3 : .3), 0, 7); x.fill(); }
      x.lineWidth = 5; x.beginPath(); if (happy) { x.moveTo(-r * .42, r * .32); x.quadraticCurveTo(0, r * .78, r * .42, r * .32); x.closePath(); x.fill(); } else { x.moveTo(-r * .38, r * .6); x.quadraticCurveTo(0, r * .2, r * .38, r * .6); x.stroke(); } x.restore(); };
    face(16, 8, 34, '#6bb8ff', false); x.lineWidth = 6; face(-16, -6, 34, '#ffd23f', true); },
  ticket: (x) => { x.fillStyle = '#ffd23f'; x.beginPath(); x.moveTo(-48, -28); x.lineTo(48, -28); x.lineTo(48, -10); x.arc(48, 0, 10, -Math.PI / 2, Math.PI / 2, true); x.lineTo(48, 28); x.lineTo(-48, 28); x.lineTo(-48, 10); x.arc(-48, 0, 10, Math.PI / 2, -Math.PI / 2, true); x.closePath(); x.fill(); x.stroke();
    x.lineWidth = 4; x.setLineDash([6, 6]); x.beginPath(); x.moveTo(22, -24); x.lineTo(22, 24); x.stroke(); x.setLineDash([]); x.fillStyle = INK; x.font = '900 22px Helvetica, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('SHOW', -14, 1); star(x, 35, 0, 8, '#e2463b'); },
};
function star(x, cx, cy, r, col = '#fff3a8') { x.save(); x.fillStyle = col; x.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr2 = i % 2 ? r * .32 : r; x.lineTo(cx + Math.cos(a) * rr2, cy + Math.sin(a) * rr2); } x.closePath(); x.fill(); x.lineWidth = 2.5; x.strokeStyle = INK; x.stroke(); x.restore(); }
/** Draw a named icon centred on (0, 0), about `size` px across (the drawings are made at 100 px). */
export function fastIcon(x, name, size = 100) {
  const f = ICONS[name]; if (!f) return; x.save(); x.scale(size / 100, size / 100); x.lineWidth = 6; x.strokeStyle = INK; x.lineJoin = x.lineCap = 'round'; f(x); x.restore();
}
export const FAST_ICONS = Object.keys(ICONS);

// =====================================================================================================================
// phone-pay: a phone-chat phone (same case, hand and light options) showing our own generic payment app ('PAYUP' by default; violet header, no real brand).
//   mode 'incoming': "<from> requested", the amount huge, a note pill, DECLINE / PAY. popAt: the request card pops in.
//   mode 'compose' : "Request from <to>", the amount and note typed in (amountAt / noteAt typing spans, or drafts), REQUEST pressed at
//                    sentAt (it turns green, "Requested!"). Logical screen 600 x 1200.
// =====================================================================================================================
export const PAYREQ_DEFAULTS = { mode: 'incoming', app: 'PAYUP', from: 'MIA', to: 'MIA', amount: '$312.00', note: 'dinner + extras', appColor: '#6b4de6', avatarColor: '#f08aa0', popAt: null, sentAt: null, declineAt: null };
const PSW = 600;
function pAvatar(x, cx, cy, r, name, color) {
  x.fillStyle = color; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.lineWidth = Math.max(4, r * .13); x.strokeStyle = INK; x.stroke();
  x.fillStyle = '#ffffff'; x.font = `900 ${Math.round(r * 1.15)}px Helvetica, Arial`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText((name || '?')[0].toUpperCase(), cx, cy + r * .06);
}
function typed(text, span, sec) { if (!span) return text; const k = c01((sec - span[0]) / Math.max(.01, span[1] - span[0])); return text.slice(0, Math.ceil(text.length * k)); }
export function drawPayReq(x, st) {
  const sec = st.sec, col = st.appColor || '#6b4de6';
  x.fillStyle = col; x.fillRect(0, 80, PSW, 130); x.fillStyle = '#ffffff'; x.textBaseline = 'middle'; x.textAlign = 'left'; x.font = '900 64px Helvetica, Arial'; x.fillText(st.app || 'PAYUP', 36, 146);
  x.font = 'bold 34px Helvetica, Arial'; x.textAlign = 'right'; x.fillText(st.mode === 'compose' ? 'New request' : 'Requests', PSW - 34, 148);
  x.fillStyle = '#efe9fb'; x.fillRect(0, 210, PSW, 990);
  if (st.mode === 'compose') {
    pAvatar(x, PSW / 2, 330, 74, st.to, st.avatarColor); x.fillStyle = INK; x.textAlign = 'center'; x.font = 'bold 40px Helvetica, Arial'; x.fillText('Request from', PSW / 2, 448); x.font = '900 60px Helvetica, Arial'; x.fillText(st.to, PSW / 2, 506);
    const amt = typed(st.amount, st.amountAt, sec), note = st.draft != null && st.draft !== '' ? st.draft : typed(st.note, st.noteAt, sec);
    x.font = '900 150px Helvetica, Arial'; x.fillText(amt || '$0', PSW / 2, 660, PSW - 40);
    x.fillStyle = '#ffffff'; rr(x, 34, 770, PSW - 68, 130, 34); x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke();
    x.fillStyle = note ? INK : '#b3aabd'; x.font = note ? '900 56px Helvetica, Arial' : 'bold 42px Helvetica, Arial'; x.fillText(note || "What's it for?", PSW / 2, 836, PSW - 110);
    const typingNote = st.noteAt && sec >= st.noteAt[0] && sec < st.noteAt[1]; if (typingNote && Math.floor(sec * 2.4) % 2 === 0) { const w = x.measureText(note).width; x.fillStyle = col; x.fillRect(PSW / 2 + w / 2 + 6, 808, 7, 58); }
    const sent = st.sentAt != null && sec >= st.sentAt, press = st.sentAt != null ? c01(1 - Math.abs(sec - st.sentAt) / .15) : 0;
    x.save(); x.translate(PSW / 2, 1040); x.scale(1 - .08 * press, 1 - .08 * press); x.fillStyle = sent ? '#2f9a5a' : col; rr(x, -230, -72, 460, 144, 72); x.fill(); x.lineWidth = 7; x.strokeStyle = INK; x.stroke();
    x.fillStyle = '#ffffff'; x.font = '900 62px Helvetica, Arial'; x.textAlign = 'center'; x.fillText(sent ? 'Requested!' : 'REQUEST', 0, 4, 420); x.restore();
    return;
  }
  // incoming: the request card pops in (scale and a little bounce)
  const k = st.popAt != null ? c01((sec - st.popAt) / .3) : 1; if (k <= 0) { x.fillStyle = '#9a90b0'; x.font = 'bold 40px Helvetica, Arial'; x.textAlign = 'center'; x.fillText('No new requests', PSW / 2, 640); return; }
  const s = .4 + .6 * back(k); x.save(); x.translate(PSW / 2, 650); x.scale(s, s); x.translate(-PSW / 2, -650);
  x.save(); x.shadowColor = 'rgba(40,20,80,.3)'; x.shadowBlur = 30; x.fillStyle = '#ffffff'; rr(x, 22, 250, PSW - 44, 900, 46); x.fill(); x.restore(); x.lineWidth = 8; x.strokeStyle = INK; rr(x, 22, 250, PSW - 44, 900, 46); x.stroke();
  pAvatar(x, PSW / 2, 368, 74, st.from, st.avatarColor); x.fillStyle = INK; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 56px Helvetica, Arial'; x.fillText(st.from + ' requested', PSW / 2, 498, PSW - 80);
  x.font = '900 158px Helvetica, Arial'; x.fillStyle = '#d5322c'; x.fillText(st.amount, PSW / 2, 650, PSW - 70);
  x.font = '900 46px Helvetica, Arial'; const nw = Math.min(PSW - 100, x.measureText(st.note).width + 64); x.fillStyle = '#efe9fb'; rr(x, PSW / 2 - nw / 2, 752, nw, 88, 44); x.fill(); x.lineWidth = 4; x.strokeStyle = '#c9bfe6'; x.stroke(); x.fillStyle = INK; x.fillText(st.note, PSW / 2, 798, PSW - 130);
  const dk = st.declineAt != null ? c01(1 - Math.abs(sec - st.declineAt) / .15) : 0, declined = st.declineAt != null && sec >= st.declineAt;
  x.save(); x.translate(168, 990); x.scale(1 - .1 * dk, 1 - .1 * dk); x.fillStyle = declined ? '#ffd9d6' : '#ffffff'; rr(x, -124, -62, 248, 124, 62); x.fill(); x.lineWidth = 8; x.strokeStyle = '#d5322c'; x.stroke(); x.fillStyle = '#d5322c'; x.font = '900 46px Helvetica, Arial'; x.fillText('DECLINE', 0, 3, 216); x.restore();
  x.save(); x.translate(PSW - 168, 990); x.fillStyle = declined ? '#b9b2c2' : col; rr(x, -124, -62, 248, 124, 62); x.fill(); x.lineWidth = 7; x.strokeStyle = INK; x.stroke(); x.fillStyle = '#ffffff'; x.font = '900 56px Helvetica, Arial'; x.fillText('PAY', 0, 3); x.restore();
  x.restore();
}
function pStatus(x, clock) {
  x.fillStyle = INK; x.font = '900 34px Helvetica, Arial'; x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillText(clock, 40, 44);
  for (let i = 0; i < 4; i++) x.fillRect(430 + i * 14, 56 - (i + 1) * 7, 9, (i + 1) * 7);
  x.lineWidth = 4; x.strokeStyle = INK; rr(x, 500, 30, 56, 28, 8); x.stroke(); x.fillRect(506, 36, 34, 16); x.fillRect(558, 38, 6, 12);
}
/** Cache key for the payreq screen: only what changes what is visible. */
export function payReqKey(st) {
  const s = st.sec, k = {};
  if (st.popAt != null) k.pop = Math.round(c01((s - st.popAt) / .3) * 20);
  if (st.amountAt) k.amt = Math.round(c01((s - st.amountAt[0]) / Math.max(.01, st.amountAt[1] - st.amountAt[0])) * 40);
  if (st.noteAt) { k.note = Math.round(c01((s - st.noteAt[0]) / Math.max(.01, st.noteAt[1] - st.noteAt[0])) * 60); k.caret = Math.floor(s * 2.4) % 2; }
  if (st.sentAt != null) k.sent = Math.round(c01((s - st.sentAt + .15) / .3) * 10);
  if (st.declineAt != null) k.dec = Math.round(c01((s - st.declineAt + .15) / .3) * 10);
  return JSON.stringify(k);
}

// =====================================================================================================================
// nails: long almond nails fanned out of a ball hand. Attach with attach: { cast, hand: 'L' | 'R' } (the hand's -y is the way the fingers point).
// =====================================================================================================================
function glitterTex(color) {
  return ctex(128, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, color); g.addColorStop(.5, '#ffffff'); g.addColorStop(.62, color); g.addColorStop(1, color); x.fillStyle = color; x.fillRect(0, 0, w, h);
    x.globalAlpha = .55; x.fillStyle = g; x.fillRect(w * .2, 0, w * .22, h); x.globalAlpha = 1;
    for (let i = 0; i < 90; i++) { const px = (i * 53) % w, py = (i * 97) % h, r = 2 + (i % 3); x.fillStyle = i % 4 ? 'rgba(255,255,255,.9)' : '#fff3a8'; x.beginPath(); x.moveTo(px, py - r * 1.6); x.lineTo(px + r * .5, py); x.lineTo(px, py + r * 1.6); x.lineTo(px - r * .5, py); x.closePath(); x.fill(); } }, { key: 'nail-glitter-' + color });
}
register('nails', {
  tags: ['nails', 'manicure', 'hand', 'glam', 'dating', 'fastlane'], aliases: ['long-nails', 'acrylics'],
  desc: 'Long sparkly almond nails (acrylics) for a ball hand: four nails fanned out of the hand like fingertips, a glitter finish with a white sheen and a few twinkles. Attach to a character hand: attach { cast, hand: "L" | "R" } (the nails point along the hand\'s -y, the way the forearm runs). twinkle: [sec, ...] flashes a star glint on the nails.',
  opts: { color: "nail colour ('#ff4fa3' hot pink)", len: 'nail length in m (.075)', w: 'nail width in m (.02)', spread: 'fan angle in radians (.95)', n: 'number of nails (4)', twinkle: '[sec, ...]: a star glint flashes on the nails (.35 s each)', glint: 'true = a glint star is built (default true)' },
  inkWidth: .0035,
  build: ({ color = '#ff4fa3', len = .075, w = .02, spread = .95, n = 4, twinkle = [], glint = true } = {}) => {
    const g = new THREE.Group(), m = glow(0xffffff, { map: glitterTex(color) });
    const nail = new THREE.SphereGeometry(1, 16, 12); nail.scale(w / 2, len / 2, w * .32); nail.translate(0, -len / 2, 0);
    for (let i = 0; i < n; i++) { const a = (i / Math.max(1, n - 1) - .5) * spread, p = group(g, { rz: a }); p.position.set(Math.sin(a) * .045, -Math.cos(a) * .045, .012); put(p, nail, m, {}); }
    const stars = [];
    if (glint) for (let i = 0; i < 2; i++) { const t = ctex(64, 64, (x) => { star(x, 32, 32, 28, '#ffffff'); }, { key: 'nail-star' }); const sp = put(g, G.plane(.05, .05), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }), { x: (i - .5) * .05, y: -.09 - i * .01, z: .03, noInk: true, shadow: false }); sp.userData.billboard = true; sp.visible = false; stars.push(sp); }
    g.userData.update = (sec) => { for (const [i, sp] of stars.entries()) { const tw = twinkle.map((t0) => sec - t0 - i * .08).find((u) => u >= 0 && u < .35); sp.visible = tw != null; if (tw != null) sp.scale.setScalar(.4 + Math.sin(tw / .35 * Math.PI) * 1.2); } };
    g.userData.update(0); return g;
  },
});

// =====================================================================================================================
// table-phone: a phone lying face up on a table; it buzzes (jitters) and lights up. Wraps phone-chat (any of its options in `phone`).
// =====================================================================================================================
register('table-phone', {
  tags: ['phone', 'table', 'buzz', 'notification', 'dating', 'fastlane'], aliases: ['buzzing-phone'],
  desc: 'A phone lying face up on a table top (origin under its centre, put it at the table-top height). buzz: [[t0, t1], ...] it jitters and skitters a little on the table while it buzzes. phone: any phone-chat options (screen, banner, owner, offUntil ...), so it can wake and show a notification banner on the buzz.',
  opts: { buzz: '[[t0, t1], ...] spans when it buzzes', phone: 'phone-chat options ({ owner: "mia", banner: {name, text, at}, offUntil })', h: 'phone height (.2)', amp: 'buzz strength (1)' },
  inkWidth: .004,
  build: ({ buzz = [], phone = {}, h = .2, amp = 1 } = {}) => {
    const g = new THREE.Group(), inner = group(g), ph = raw('phone-chat', { h, hand: false, halo: false, lightPower: 1.2, ...phone });
    ph.rotation.x = -Math.PI / 2; ph.position.y = h * .04; inner.add(ph);
    const upd = ph.userData.update;
    g.userData.update = (sec) => { upd?.(sec); const on = buzz.find(([a, b]) => sec >= a && sec < b);
      if (on) { const u = sec - on[0]; inner.position.set(Math.sin(u * 95) * .004 * amp, 0, Math.cos(u * 77) * .003 * amp); inner.rotation.y = Math.sin(u * 83) * .05 * amp + u * .05 * amp; }
      else { const done = buzz.filter(([, b]) => sec >= b).reduce((s, [a, b]) => s + (b - a), 0); inner.position.set(0, 0, 0); inner.rotation.y = done * .05 * amp; } };
    g.userData.update(0); return g;
  },
});

// =====================================================================================================================
// terminal-hand: a waiter's arm (white shirt sleeve, black cuff, ball hand) reaches in and sets a card terminal down at the origin.
// =====================================================================================================================
register('terminal-hand', {
  tags: ['waiter', 'hand', 'arm', 'terminal', 'pay', 'restaurant', 'fastlane'], aliases: ['waiter-hand'],
  desc: "A waiter's arm reaching into frame and setting a tap-to-pay card terminal down. Origin = where the terminal lands (on the table top); the arm comes from direction `from` (unit vector in the prop's space, default from +x and above). place: [t0, t1] the hand carries the terminal in and sets it down by t1 (a little bounce), then the arm pulls back out over the next .45 s; the terminal stays. terminal: card-terminal options (amount, merchant, paidAt). elbow (FL-01 round 1, off by default): { fore, to } = a bent arm: the forearm runs `fore` m along `from`, then an elbow ball and the upper arm runs on along `to` (out of frame). blink: true = a small light on the terminal blinks (it is alive in a held frame).",
  opts: { place: '[t0, t1] carry in and set down (default [0, .5])', from: '[x, y, z] direction the arm comes from ([1, .45, .25])', reach: 'how far away it starts, m (1.1)', sleeve: 'sleeve colour (0xf6f3ec white shirt)', cuff: 'cuff colour (0x1c1830)', terminal: 'card-terminal options', size: 'terminal size (1)',
    elbow: '{ fore: forearm length m (.4), to: [x, y, z] upper-arm direction } a bent arm (default: one straight sleeve)', blink: 'true = a blinking light on the terminal (off by default)', blinkColor: "the light's colour (0x3dff8a)", out: 'how far the arm pulls back after the set-down, in units of reach (1.3)' },
  inkWidth: .006,
  build: ({ place = [0, .5], from = [1, .45, .25], reach = 1.1, sleeve = 0xf6f3ec, cuff = 0x1c1830, terminal = {}, size = 1, elbow = null, blink = false, blinkColor = 0x3dff8a, out: outR = 1.3 } = {}) => {
    const g = new THREE.Group(), term = raw('card-terminal', { merchant: 'THE BISTRO', amount: '$60.00', size, ...terminal }); g.add(term);
    const fl = Math.hypot(...from), dir = new THREE.Vector3(from[0] / fl, from[1] / fl, from[2] / fl);
    const arm = group(g), hand = put(arm, G.sph(.05, 18, 14), toon(PLUM), {});   // the ball hand grips the terminal's back edge
    const sl = group(arm);
    if (!elbow) { const len = 1.2; put(sl, G.cyl(.042, .046, len, 14), toon(sleeve), { y: len / 2 + .07 }); put(sl, G.cyl(.05, .05, .05, 14), toon(cuff), { y: .075 }); sl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); }
    else {   // forearm (cuff + sleeve) along dir, an elbow ball, the upper arm along elbow.to
      const fore = elbow.fore ?? .4, t = elbow.to || [0, 1, .3], tl = Math.hypot(...t), d2 = new THREE.Vector3(t[0] / tl, t[1] / tl, t[2] / tl), sm = toon(sleeve);
      put(sl, G.cyl(.058, .058, .065, 14), toon(cuff), { y: .08 }); put(sl, G.cyl(.066, .074, fore, 14), sm, { y: .11 + fore / 2 }); sl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      const ePos = dir.clone().multiplyScalar(.11 + fore); put(arm, G.sph(.078, 16, 12), sm, { x: ePos.x, y: ePos.y, z: ePos.z });
      const up = group(arm); up.position.copy(ePos); put(up, G.cyl(.078, .086, 1.4, 14), sm, { y: .7 }); up.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d2);
    }
    let led = null;
    if (blink) { const lg = group(term, { y: .17 * size, rx: -.52 }); led = put(lg, G.sph(.007 * size, 10, 8), glow(blinkColor), { x: .04 * size, y: .085 * size, z: .02 * size, noInk: true, shadow: false }); }
    const grip = new THREE.Vector3(0, .3 * size, -.06 * size);   // the hand on the top back edge of the terminal's head, clear of its screen
    g.userData.update = (sec) => {
      term.userData.update?.(sec);
      const k = sstep((sec - place[0]) / Math.max(.01, place[1] - place[0])), off = (1 - k) * reach, bounce = k >= 1 ? Math.max(0, .012 * Math.sin(c01((sec - place[1]) / .18) * Math.PI)) : 0;
      term.position.copy(dir).multiplyScalar(off); term.position.y += bounce; term.visible = sec >= place[0] - .001;
      const out = sstep((sec - place[1] - .08) / .45); arm.position.copy(term.position).add(grip).addScaledVector(dir, out * reach * outR); arm.visible = term.visible && out < 1;
      if (led) led.visible = sec >= place[1] && ((sec - place[1]) % .7) < .42;
    };
    g.userData.update(0); return g;
  },
});

// =====================================================================================================================
// 2D overlays (player: shot.fl = { pill, pings, tallies, items }). Pure functions of the shot clock; drawn after the grade.
// =====================================================================================================================
function pillDraw(ctx, p, sec) {
  const t0 = p.at ?? 0; if (sec < t0) return; const u = sec - t0, k = back(u / .28), a = c01(u / .08);
  const px = p.px ?? 96, text = String(p.text ?? "who's right? 🚩"), y = p.y ?? 820;
  ctx.save(); ctx.translate(540, y - 90 * (1 - out3(u / .2))); ctx.rotate((p.rot ?? -.035) + .12 * (1 - k)); ctx.scale(.35 + .65 * k, .35 + .65 * k); ctx.globalAlpha = a;
  ctx.font = `900 ${px}px Helvetica, Arial`; const flag = p.flag ?? / ?🚩$/.test(text), label = flag ? text.replace(/ ?🚩$/, '') : text;
  const tw = ctx.measureText(label).width, iw = flag ? px * 1.05 : 0, W = Math.min(940, tw + iw + px * 1.1), H = px * 1.75;
  ctx.save(); ctx.shadowColor = 'rgba(20,8,30,.45)'; ctx.shadowBlur = 36; ctx.shadowOffsetY = 14; ctx.fillStyle = p.bg || '#ffffff'; rr(ctx, -W / 2, -H / 2, W, H, H / 2); ctx.fill(); ctx.restore();
  ctx.lineWidth = 12; ctx.strokeStyle = INK; rr(ctx, -W / 2, -H / 2, W, H, H / 2); ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = p.rim || '#e2283b'; rr(ctx, -W / 2 + 14, -H / 2 + 14, W - 28, H - 28, (H - 28) / 2); ctx.stroke();
  ctx.fillStyle = p.color || INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, -iw / 2, px * .05, 940 - iw - px);
  if (flag) { ctx.save(); ctx.translate(W / 2 - px * .5 - iw / 2 - px * .05, -px * .05); ctx.rotate(Math.sin(u * 7) * .08); fastIcon(ctx, 'flag', px * 1.15); ctx.restore(); }
  ctx.restore();
  if (u < .6) { ctx.save(); ctx.translate(540, y); ctx.globalAlpha = 1 - u / .6; for (let i = 0; i < 12; i++) { const an = i * Math.PI / 6 + .2, r = 160 + 380 * out3(u / .6); star(ctx, Math.cos(an) * r, Math.sin(an) * r * .55, 16, i % 2 ? '#fff3a8' : '#ffffff'); } ctx.restore(); }
}
// a ping card: [icon] FROM requested / the item / the amount. side 'L' slides in from the left, 'R' from the right.
const PING_W = 760, PING_H = 176;
function pingDraw(ctx, p, x, y, sc, alpha, sec) {
  const col = p.color || (p.side === 'R' ? '#3a6ee0' : '#ff4f8b');
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.globalAlpha = alpha;
  ctx.save(); ctx.shadowColor = 'rgba(20,8,30,.4)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12; ctx.fillStyle = '#ffffff'; rr(ctx, -PING_W / 2, -PING_H / 2, PING_W, PING_H, 40); ctx.fill(); ctx.restore();
  ctx.lineWidth = 9; ctx.strokeStyle = INK; rr(ctx, -PING_W / 2, -PING_H / 2, PING_W, PING_H, 40); ctx.stroke();
  ctx.fillStyle = col; rr(ctx, -PING_W / 2 + 4, -PING_H / 2 + 4, 22, PING_H - 8, [36, 0, 0, 36]); ctx.fill();
  ctx.fillStyle = '#f6f1fb'; ctx.beginPath(); ctx.arc(-PING_W / 2 + 104, 0, 60, 0, 7); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = col; ctx.stroke();
  ctx.save(); ctx.translate(-PING_W / 2 + 104, 2); fastIcon(ctx, p.icon || 'heart', 84); ctx.restore();
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.font = '900 34px Helvetica, Arial'; ctx.fillText((p.from || 'MIA') + (p.verb ?? ' requested'), -PING_W / 2 + 186, -42, 330);
  ctx.fillStyle = INK; ctx.font = '900 56px Helvetica, Arial'; ctx.fillText(p.item || 'half my lashes', -PING_W / 2 + 186, 22, 340);
  ctx.textAlign = 'right'; ctx.fillStyle = '#d5322c'; ctx.font = '900 78px Helvetica, Arial'; ctx.fillText(p.amount || '$40', PING_W / 2 - 32, 6, 210);
  ctx.restore();
}
// pings: the newest card slides in from its side to the slot (y), each older card is pushed up one step and shrinks; at most `keep` shown
//   (FL-01 round 1, off by default) enter: 'pop' = the card pops in place (a short 70 px nudge from its side, scale and fade in) instead of
//   sliding in from off screen, so no frame ever shows a card cut by the frame edge; scale: card size (1); x: the cards' centre in px (540).
function pingsDraw(ctx, P, sec) {
  const list = (P.list || []).filter((p) => sec >= p.at), keep = P.keep ?? 3, y0 = P.y ?? 720, step = P.step ?? 150, S = P.scale ?? 1, cx = P.x ?? 540, pop = P.enter === 'pop';
  list.slice(-keep - 1).forEach((p, i, arr) => {
    const age = arr.length - 1 - i;   // 0 = newest
    let y = y0, sc = 1, a = 1, x = cx;
    const u = sec - p.at, kin = out3(u / .22); x = cx + (p.side === 'R' ? 1 : -1) * (pop ? 70 : 900) * (1 - kin);
    if (age > 0) { const pushK = out3((sec - arr[i + 1].at) / .2); const lvl = age - 1 + pushK; y = y0 - step * lvl - (lvl > 0 ? 0 : 0); sc = 1 - .1 * lvl; a = age >= keep ? 1 - pushK : 1 - .18 * lvl; x = cx; }
    else { sc = 1 + .08 * Math.max(0, Math.sin(c01((u - .18) / .18) * Math.PI)); if (pop) { sc *= .72 + .28 * out3(u / .16); a = c01(u / .08); } }
    if (a > .01) pingDraw(ctx, p, x, y, sc * S, a, sec);
  });
}
// tallies: [{ label, side: 'L' | 'R', color, steps: [{at, value: number}], value, prefix ('$') }] boxes at the top corners (inside the safe zone)
function talliesDraw(ctx, T, sec) {
  for (const t of T) {
    if (t.at != null && sec < t.at) continue; const k = t.at != null ? back((sec - t.at) / .25) : 1;
    let v = t.value ?? 0, pop = 0, from = v, st = null;
    for (const s of t.steps || []) if (sec >= s.at) { from = v; v = s.value; st = s; }
    const dp = t.decimals ?? 0, rnd = (n) => (dp ? Math.round(n * 10 ** dp) / 10 ** dp : Math.round(n));   // decimals (FL-01 v2, default 0): $17.50
    if (st) { const q = c01((sec - st.at) / .3); v = rnd(from + (v - from) * out3(q)); pop = Math.max(0, 1 - (sec - st.at) / .35); }
    const W = 330, H = 128, X = t.side === 'R' ? 940 - W : 56, Y = t.y ?? 178, col = t.color || (t.side === 'R' ? '#3a6ee0' : '#ff4f8b');
    ctx.save(); ctx.translate(X + W / 2, Y + H / 2); ctx.scale(k * (1 + .14 * pop), k * (1 + .14 * pop)); ctx.translate(-W / 2, -H / 2);
    if (pop > 0) { ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = 40 * pop; ctx.fillStyle = col; rr(ctx, 0, 0, W, H, 26); ctx.fill(); ctx.restore(); }
    ctx.fillStyle = 'rgba(255,255,255,.96)'; rr(ctx, 0, 0, W, H, 26); ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = col; rr(ctx, 4, 4, W - 8, 40, [22, 22, 0, 0]); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.font = '900 30px Helvetica, Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t.label || 'SHE WANTS', W / 2, 25, W - 30);
    ctx.fillStyle = INK; ctx.font = '900 66px Helvetica, Arial'; ctx.fillText((t.prefix ?? '$') + (dp ? v.toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp }) : v.toLocaleString('en-US')), W / 2, 88, W - 30);
    ctx.restore();
  }
}
// items: [{ at, icon, text, x (0..1 of the width), y (px), size (px, 150), until, rot }] an icon pops in with its label under it, then bobs
function itemsDraw(ctx, I, sec) {
  for (const it of I) {
    const t0 = it.at ?? 0; if (sec < t0 || (it.until != null && sec >= it.until)) continue; const u = sec - t0, k = back(u / .24), sz = it.size ?? 150;
    // fly: { at, to: [x 0..1, y px], dur (.32) } (FL-01 v2, off by default): the item shrinks and flies into a tally box, gone on arrival
    const fk = it.fly ? out3((sec - it.fly.at) / (it.fly.dur ?? .32)) : 0; if (fk >= 1) continue;
    const ix = it.fly ? 1080 * ((it.x ?? .5) + ((it.fly.to?.[0] ?? .5) - (it.x ?? .5)) * fk) : 1080 * (it.x ?? .5), iy = it.fly ? (it.y ?? 600) + ((it.fly.to?.[1] ?? 270) - (it.y ?? 600)) * fk : (it.y ?? 600);
    ctx.save(); ctx.translate(ix, iy + Math.sin(u * 3 + t0 * 5) * 6 * (1 - fk)); if (fk > 0) ctx.scale(1 - .75 * fk, 1 - .75 * fk); ctx.rotate((it.rot ?? 0) * Math.sin(u * 2.4)); ctx.scale(.2 + .8 * k, .2 + .8 * k);
    ctx.save(); ctx.shadowColor = 'rgba(20,8,30,.35)'; ctx.shadowBlur = 24; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, sz * .62, 0, 7); ctx.fill(); ctx.restore();
    ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(0, 0, sz * .62, 0, 7); ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = it.color || '#ff4f8b'; ctx.beginPath(); ctx.arc(0, 0, sz * .62 - 10, 0, 7); ctx.stroke();
    fastIcon(ctx, it.icon, sz * .78);
    if (it.text) { const px = it.px ?? Math.round(sz * .42); ctx.font = `900 ${px}px Helvetica, Arial`; const w = ctx.measureText(it.text).width + 36; ctx.fillStyle = it.color || '#ff4f8b'; rr(ctx, -w / 2, sz * .5, w, px * 1.25, px * .62); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(it.text, 0, sz * .5 + px * .66); }
    if (u < .45) { ctx.globalAlpha = 1 - u / .45; for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4 + .4, r = sz * (.7 + .8 * out3(u / .45)); star(ctx, Math.cos(an) * r, Math.sin(an) * r, 11); } }
    ctx.restore();
  }
}
/** The fast-lane overlay pass. fl = { pill: {text, at, y, px, flag, rot, rim}, pings: {list: [{at, side, from, item, amount, icon, color}], y, step, keep},
 *  tallies: [{label, side, color, value, steps, at}], items: [{at, icon, text, x, y, size, until, color}] }. */
export function drawFastlane(ctx, fl, sec, meta) {
  if (!fl) return; ctx.save(); ctx.scale(meta.w / 1080, meta.w / 1080);
  if (fl.items) itemsDraw(ctx, fl.items, sec);
  if (fl.tallies) talliesDraw(ctx, fl.tallies, sec);
  if (fl.pings) pingsDraw(ctx, fl.pings, sec);
  if (fl.pill) pillDraw(ctx, fl.pill, sec);
  ctx.restore();
}

// The phone-pay prop: builds a phone-chat phone (its case, hand, light) and lays the payment-app screen over its screen.
// (A new asset, not a phone-chat screen option, so engine/props/home.js stays untouched while other builds edit it.)
register('phone-pay', {
  tags: ['phone', 'pay', 'payment', 'request', 'money', 'split', 'dating', 'fastlane'], aliases: ['pay-phone', 'request-phone'],
  desc: "Hand-held phone (the phone-chat case, hand and light) showing our own generic payment app, light mode, chunky and readable at phone size. mode 'incoming': '<from> requested', the amount huge in red, a note pill, DECLINE / PAY (popAt pops the card in). mode 'compose': 'Request from <to>', the amount and note type in (amountAt / noteAt spans), REQUEST pressed at sentAt turns green 'Requested!'. screens: [{at, ...opts}] changes anything mid-shot. No real brand: app name PAYUP in a violet bar by default.",
  opts: { mode: "'incoming' | 'compose'", app: "app name in the header ('PAYUP')", appColor: "header and button colour ('#6b4de6')", from: "incoming: who asks ('MIA')", to: "compose: who you ask ('MIA')", amount: "'$312.00'", note: "note line ('dinner + extras')",
    avatarColor: "the other person's avatar colour", popAt: 'incoming: sec the request card pops in', declineAt: 'incoming: sec DECLINE is pressed', amountAt: 'compose: [t0, t1] the amount types in', noteAt: 'compose: [t0, t1] the note types in', sentAt: 'compose: sec REQUEST is pressed',
    clock: "status bar time ('9:41')", screens: '[{at, ...opts}] later entries override from their time on', h: 'phone height in m (.3)', owner: "phone-chat case: 'leo' | 'mia'", caseColor: 'case colour', hand: "phone-chat hand: 'small' | true | false", light: 'screen light (true)', lightPower: 'screen light strength (2.4)', halo: 'glow card (true)' },
  inkWidth: .006,
  build: (o = {}) => {
    const { h = .3, owner = 'leo', caseColor, hand = false, light = true, lightPower = 2.4, halo = true } = o;
    const ph = raw('phone-chat', { h, owner, ...(caseColor != null ? { caseColor } : {}), hand, light, lightPower, halo, screen: 'lock', lockText: '' });
    const w = h * .5, d = h * .075, SS = 1.25, cv = document.createElement('canvas'); cv.width = PSW * SS; cv.height = 1200 * SS; const x = cv.getContext('2d');
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const base = { ...PAYREQ_DEFAULTS, clock: '9:41', ...o }; let last = '';
    const redraw = (sec) => { let st = { ...base }; for (const e of (base.screens || []).slice().sort((a, b) => a.at - b.at)) if (sec >= e.at) { const { at, ...r } = e; st = { ...st, ...r }; }
      st.sec = sec; const k = JSON.stringify([st.mode, st.amount, st.note, st.from, st.to, payReqKey(st)]); if (k === last) return; last = k;
      x.setTransform(SS, 0, 0, SS, 0, 0); x.lineCap = x.lineJoin = 'round'; x.fillStyle = '#f6f2ea'; x.fillRect(0, 0, PSW, 1200); pStatus(x, st.clock); drawPayReq(x, st); tex.needsUpdate = true; };
    redraw(0);
    put(ph, G.plane(w * .9, h * .94), glow(0xffffff, { map: tex }), { z: Math.max(d / 2 + .0015, d * .55 + .001) + .0006, noInk: true, shadow: false });
    const up0 = ph.userData.update; ph.userData.update = (sec) => { up0?.(sec); redraw(sec); };
    // grip (FL-01 round 1, off by default): a hand holding the phone from its bottom edge, no arm: a ball palm under the bottom edge,
    // the thumb lying over the right edge of the screen, three fingertips curled round the left edge. Use with hand: false.
    if (o.grip) { const m = toon(PLUM), gp = group(ph);
      put(gp, G.sph(h * .13, 18, 14), m, { x: w * .42, y: -h * .47, z: -d * .7, s: [1, .85, .7], noInk: true });
      const th = put(gp, G.cap(h * .036, h * .1, 10), m, { x: w * .5, y: -h * .25, z: d * .62, rz: .5, noInk: true });
      for (let i = 0; i < 3; i++) put(gp, G.sph(h * .034, 12, 10), m, { x: -w * .5 - h * .006, y: -h * (.1 + i * .085), z: d * .15, noInk: true });
      th.userData.thumb = true; }
    // sway (FL-01 round 1, off by default): a number (1 = gentle) = the hand-held sway, a slow drift and wobble on top of the prop's rot keys.
    // The phone sits in a wrapper group so the player's rot keys (on the wrapper) and the sway (on the phone) add up.
    if (o.sway) { const wrap = new THREE.Group(), A = +o.sway, rate = +(o.swayRate ?? 1); wrap.add(ph);   // swayRate: speed of the sway (1)
      wrap.userData.update = (t) => { const sec = t * rate; ph.rotation.set(Math.sin(sec * 1.3 + .4) * .018 * A, Math.sin(sec * .9 + 1.1) * .03 * A, Math.sin(sec * 1.1 + 2) * .016 * A);
        ph.position.set(Math.sin(sec * .8) * .0035 * A, Math.sin(sec * 1.25 + .7) * .003 * A, 0); };
      wrap.userData.update(0); return wrap; }
    return ph;
  },
});

// =====================================================================================================================
// check-closed: the check in a closed leather folder, lying on the table, with a gold CHECK stamp and the receipt sticking out of the far end
// showing only its TOTAL line. drop: [t0, t1] it falls in from above and slaps down at t1 with a bounce (frame 1 of a skit).
// =====================================================================================================================
register('check-closed', {
  tags: ['restaurant', 'bill', 'check', 'folder', 'money', 'dating', 'fastlane'], aliases: ['check-slam', 'closed-check'],
  desc: 'The check in a closed leather folder lying on a table (origin under its near edge centre, at table-top height; long side along z, the receipt tongue at the far end, -z, reading upright from a camera at +z). A gold CHECK stamp on the cover; the tongue shows only "TOTAL" and the amount, big. drop: [t0, t1] falls in from dropH above (tilted toward the camera, turning a little) and slaps down at t1, bounces twice. tilt: rest tilt in rad (the far end lifted, the cover turned toward the camera) so a low camera can read it.',
  opts: { total: "amount on the receipt ('$60.00')", label: "gold stamp on the cover ('CHECK')", color: 'leather colour (0x5b1e2d oxblood)', drop: '[t0, t1] fall in and slap down (null = lying there)', dropH: 'fall height m (.55)', dropFrom: '[x, y, z] where the fall starts, in the prop\'s own units (default [0, dropH, 0], straight down); a +z part tosses it in from the camera side', fallTilt: 'tilt while falling, rad (.7)', tilt: 'rest tilt, rad (0)', w: 'width m (.13)', l: 'length m (.24)' },
  inkWidth: .005,
  build: ({ total = '$60.00', label = 'CHECK', color = 0x5b1e2d, drop = null, dropH = .55, dropFrom = null, fallTilt = .7, tilt = 0, w = .13, l = .24 } = {}) => {
    const DF = dropFrom || [0, dropH, 0];
    const g = new THREE.Group(), lift = group(g), piv = group(lift, { z: 0 }), body = group(piv, { z: -l / 2 });
    const c = new THREE.Color(color), hex = '#' + c.getHexString(), dark = '#' + c.clone().multiplyScalar(.6).getHexString();
    const cover = ctex(260, 480, (x, W, H) => { x.fillStyle = hex; x.fillRect(0, 0, W, H); x.strokeStyle = dark; x.lineWidth = 3; x.setLineDash([10, 8]); x.strokeRect(14, 14, W - 28, H - 28); x.setLineDash([]);
      x.save(); x.translate(W / 2, H / 2); x.fillStyle = '#f2c14e'; x.strokeStyle = '#7a4a10'; x.lineWidth = 3; x.font = '900 64px Helvetica, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(label, 0, 0, W - 40);
      x.fillRect(-80, 46, 160, 6); x.fillRect(-80, -52, 160, 6); x.restore(); }, { key: 'check-cover' + label + hex });
    put(body, G.rbox(w, .02, l, .006), toon(color), { y: .01 });
    put(body, G.plane(w * .96, l * .96), toon(0xffffff, { map: cover }), { y: .0245, rx: -Math.PI / 2, noInk: true, shadow: false });   // above the rbox bevel (top at .0236)
    const tongueL = l * .36, rec = ctex(320, 200, (x, W, H) => { x.fillStyle = '#fbf7ee'; x.fillRect(0, 0, W, H); x.fillStyle = '#2a2233'; x.fillRect(14, 34, W - 28, 5);
      x.textBaseline = 'middle'; x.font = '900 40px Helvetica, Arial'; x.textAlign = 'left'; x.fillText('TOTAL', 14, 92); x.font = '900 60px Helvetica, Arial'; x.fillStyle = '#c7362c'; x.textAlign = 'right'; x.fillText(total, W - 12, 92, W - 150); }, { key: 'check-tongue2' + total });
    put(body, G.box(w * .84, .003, tongueL), toon(0xfbf7ee), { y: .012, z: -l / 2 - tongueL / 2 + .01 });
    put(body, G.plane(w * .82, tongueL * .96), toon(0xffffff, { map: rec }), { y: .0142, z: -l / 2 - tongueL / 2 + .01, rx: -Math.PI / 2, noInk: true, shadow: false });
    // the pivot is the near edge (z = 0): a rest tilt lifts the far end
    g.userData.update = (sec) => {
      let x = 0, y = 0, z = 0, rx = tilt, rz = 0;
      if (drop) { const [t0, t1] = drop;
        if (sec < t1) { const k = c01((sec - t0) / Math.max(.01, t1 - t0)); x = DF[0] * (1 - k); y = DF[1] * (1 - k * k); z = DF[2] * (1 - k); rx = tilt + (fallTilt - tilt) * (1 - k * k); rz = .25 * (1 - k); }
        else { const u = sec - t1; if (u < .16) { const b = Math.sin(u / .16 * Math.PI); y = .045 * b; rx = tilt + .12 * b; } else if (u < .26) { const b = Math.sin((u - .16) / .1 * Math.PI); y = .012 * b; rx = tilt + .04 * b; } } }
      lift.position.set(x, y, z); piv.rotation.set(rx, 0, rz);
    };
    g.userData.update(0); return g;
  },
});

// =====================================================================================================================
// point-hand: a big readable pointing finger (and a thumb knuckle) for a ball hand. Attach to a character hand: attach { cast, hand }.
// The finger points along the hand's -y (the way the forearm runs). nail: a colour = a long glitter nail on the fingertip (Mia).
// =====================================================================================================================
register('point-hand', {
  tags: ['hand', 'point', 'finger', 'accuse', 'gesture', 'fastlane'], aliases: ['pointing-finger', 'finger-point'],
  desc: 'A big readable index finger for the flat cast\'s ball hands (the built-in finger is too small to read in a two-shot). Attach to a hand: attach { cast, hand: "L" | "R" }; it points along the hand\'s -y. A thumb knuckle on the side so it reads as a hand. nail: colour = a long sparkly nail on the tip. show: [t0, t1] visible window (sec).',
  opts: { len: 'finger length m (.1)', r: 'finger radius m (.021)', bend: 'wrist bend, rad about the hand\'s x (0): tips the finger off the forearm line so a raised arm can still point level', color: 'ink colour (0x241726, the cast limbs)', nail: "colour of a long nail on the tip (null = none), e.g. '#ff4fa3'", show: '[t0, t1] visible only then' },
  inkWidth: .003,
  build: ({ len = .1, r = .021, color = PLUM, nail = null, show = null, bend = 0 } = {}) => {
    const g0 = new THREE.Group(), g = group(g0, { rx: bend }), m = toon(color);
    put(g, G.cap(r, len, 10), m, { y: -.03 - len / 2, noInk: true });
    put(g, G.sph(r * 1.25, 12, 10), m, { x: .03, y: -.03, z: .012, noInk: true });
    if (nail) { const nm = glow(0xffffff, { map: glitterTex(nail) }), ng = new THREE.SphereGeometry(1, 14, 10); ng.scale(r * .95, r * 2.6, r * .5); put(g, ng, nm, { y: -.03 - len - r * 1.4, z: r * .35 }); }
    g0.userData.update = (sec) => { if (show) g0.visible = sec >= show[0] && sec < show[1]; };
    g0.userData.update(0); return g0;
  },
});
