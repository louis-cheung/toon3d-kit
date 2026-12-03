// Personal Best (2026-12-01, asset builder owns this file): three phone-chat screens, our own generic UI (no real logos or app names),
// light mode, chunky type that reads at phone size. Any phone-chat (real: true recommended) shows them with screen: '<name>'.
//   boys       the group chat THE BOYS: video bubbles from the boys (each a 315 bench clip with a play button and a length), then
//              your message typed in the input field and sent ("315 tomorrow. watch."); v4.1 reply: a friend's typing dots, then his big reply
//   gymstory   the story viewer: page 'mine' = your story (a picture of you on the bench at home, LET'S GO sticker) with the bottom
//              bar "Seen by 14" and an eye icon; page 'repost' = the next story: "jay.lifts reposted a reel", the reel inside it with
//              the caption "bro 💀💀💀" and ▶ 2.1M. Switch with screens: [{ at, page: 'repost' }]; tapAt draws a tap ripple.
//   rec        a camera recording UI for a liveCam phone (selfie-stick): a red REC pill with a running timer, a record button; the
//              picture shows through (without liveCam a dark preview shows instead)
import { EXTRA_SCREENS } from './home.js';
import { textSkulls } from './real-gym.js';

const PI = Math.PI, c01 = (t) => Math.max(0, Math.min(1, t)), back = (t) => { const c = 1.70158; t = c01(t); return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const FONT = '-apple-system, Helvetica Neue, Helvetica, Arial';
const AV = { JAY: '#3c7be0', DEV: '#e8792e', MARCUS: '#2f9e6a', YOU: '#7b5ad0' };
const avC = (n) => AV[String(n || '').toUpperCase()] || '#8a6ad8';
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s) % 60).padStart(2, '0')}`;

/** A tiny bench clip picture (for video bubbles and the story): dark gym, a figure under a loaded bar, a number. */
function benchPic(x, X, Y, W, H, o = {}) {
  x.save(); x.beginPath(); x.roundRect(X, Y, W, H, o.r ?? 26); x.clip();
  const g = x.createLinearGradient(0, Y, 0, Y + H); g.addColorStop(0, o.top ?? '#3b3f4a'); g.addColorStop(1, o.bot ?? '#1d1f25'); x.fillStyle = g; x.fillRect(X, Y, W, H);
  x.fillStyle = o.wall ?? 'rgba(255,220,160,.12)'; x.fillRect(X + W * .08, Y + H * .1, W * .3, H * .35);   // a window glow
  const cx = X + W * .5, fy = Y + H * (o.fy ?? .74), s = Math.min(H / 300, W / 380) * (o.k ?? 1);
  x.fillStyle = '#5a2028'; x.fillRect(cx - 90 * s, fy - 18 * s, 180 * s, 18 * s); x.fillStyle = '#111'; x.fillRect(cx - 10 * s, fy, 20 * s, 40 * s);   // bench
  x.fillStyle = o.shirt ?? '#2b2d36'; x.beginPath(); x.ellipse(cx - 10 * s, fy - 34 * s, 66 * s, 22 * s, 0, 0, 7); x.fill();                      // body lying
  x.fillStyle = '#fbf8f4'; x.strokeStyle = '#241726'; x.lineWidth = 5 * s; x.beginPath(); x.arc(cx - 92 * s, fy - 50 * s, 34 * s, 0, 7); x.fill(); x.stroke();   // head
  x.fillStyle = '#241726'; for (const e of [-10, 10]) { x.beginPath(); x.arc(cx - 92 * s + e * s, fy - 58 * s, 4 * s, 0, 7); x.fill(); } x.beginPath(); x.ellipse(cx - 92 * s, fy - 40 * s, 9 * s, 6 * s, 0, 0, 7); x.fill();   // a face: eyes and an open mouth
  const by = fy - (o.up ? 150 : 96) * s; x.strokeStyle = '#2a2233'; x.lineWidth = 7 * s; x.beginPath(); x.moveTo(cx - 40 * s, fy - 40 * s); x.lineTo(cx - 30 * s, by); x.moveTo(cx + 20 * s, fy - 40 * s); x.lineTo(cx + 30 * s, by); x.stroke();
  x.strokeStyle = '#c9ced6'; x.lineWidth = 8 * s; x.beginPath(); x.moveTo(cx - 150 * s, by); x.lineTo(cx + 150 * s, by); x.stroke();
  x.fillStyle = '#17181c'; for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) { x.beginPath(); x.roundRect(cx + sx * (110 + i * 13) * s - 6 * s, by - 52 * s, 12 * s, 104 * s, 4 * s); x.fill(); }
  if (o.label) { x.fillStyle = 'rgba(0,0,0,.45)'; x.beginPath(); x.roundRect(X + 18, Y + 18, 150, 70, 18); x.fill(); x.fillStyle = '#ffffff'; x.font = `900 52px ${FONT}`; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(o.label, X + 34, Y + 55); }
  x.restore();
}
function playBtn(x, cx, cy, r) { x.fillStyle = 'rgba(255,255,255,.92)'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.fillStyle = '#1d1f25'; x.beginPath(); x.moveTo(cx - r * .3, cy - r * .45); x.lineTo(cx - r * .3, cy + r * .45); x.lineTo(cx + r * .5, cy); x.closePath(); x.fill(); }
function tapRipple(x, cx, cy, k) { if (k <= 0 || k >= 1) return; x.save(); x.globalAlpha = 1 - k; x.fillStyle = 'rgba(120,120,140,.5)'; x.beginPath(); x.arc(cx, cy, 30 + 70 * k, 0, 7); x.fill(); x.fillStyle = 'rgba(40,34,51,.55)'; x.beginPath(); x.arc(cx, cy, 30, 0, 7); x.fill(); x.restore(); }

