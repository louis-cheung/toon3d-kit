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

