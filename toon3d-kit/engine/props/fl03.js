// Red Flag Tea FL-03 "When he has a girl best friend vs when she has a guy best friend" (2026-11-15). New props only:
//   suspect-board: Mia's full detective board about Jessica over one lunch text (cork, red string, pinned photos, a printed profile,
//                  sticky notes), free-standing on an easel or flat on a wall. Items pop in and the string draws on, both animatable.
//   house-key:     a brass house key on a ring with a pink heart keychain, sized for the flat cast's ball hand (attach to 'holdR' / 'holdL').
// Nothing here changes an older asset. All on-screen text is our own (no logos, no brand UI, no em dashes).
import { THREE, toon, toonGloss, glow, G, put, group, ctex, inkAll } from '../core.js';
import { register } from '../registry.js';

const INK = '#1d1324', PLUM = 0x241726;
const c01 = (t) => Math.max(0, Math.min(1, t));
const back = (t) => { const c = 1.70158, u = c01(t) - 1; return 1 + (c + 1) * u * u * u + c * u * u; };
const MARKER = '"Marker Felt", "Comic Sans MS", "Arial Black", Helvetica';
const PRINT = 'Helvetica, Arial';
function rr(x, X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }
/** a value that is either a number (static) or a [t0, t1] span (0 -> 1 over the span) */
const span = (v, sec) => (Array.isArray(v) ? c01((sec - v[0]) / Math.max(.01, v[1] - v[0])) : c01(v ?? 1));
/** write `text` centred at (cx, cy), shrinking the font so it fits maxW */
function fit(x, text, cx, cy, maxW, px, font = MARKER, weight = '900') {
  x.font = `${weight} ${px}px ${font}`; const w = x.measureText(text).width; if (w > maxW) { px = Math.floor(px * maxW / w); x.font = `${weight} ${px}px ${font}`; }
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, cx, cy); return px;
}
function star4(x, cx, cy, r, col = '#ffffff') { x.save(); x.fillStyle = col; x.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, q = i % 2 ? r * .28 : r; x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } x.closePath(); x.fill(); x.lineWidth = r * .14; x.strokeStyle = INK; x.stroke(); x.restore(); }

// =====================================================================================================================
// Little drawings used on the board (canvas, flat colour + plum-black ink, like the fast-lane icons)
// =====================================================================================================================
/** Jessica: a flat white cartoon head with a high chestnut ponytail, lashes, a smile and blush. Centred on (cx, cy), head radius r. */
function girlHead(x, cx, cy, r, o = {}) {
  const hair = o.hair || '#6b3424', hairHi = o.hairHi || '#a8603a', lw = Math.max(3, r * .09);
  x.save(); x.translate(cx, cy); x.lineJoin = x.lineCap = 'round'; x.strokeStyle = INK; x.lineWidth = lw;
  // the ponytail swinging out to the right behind the head, with a pink scrunchie
  x.fillStyle = hair; x.beginPath(); x.moveTo(r * .55, -r * .78); x.quadraticCurveTo(r * 1.75, -r * .9, r * 1.55, r * .15); x.quadraticCurveTo(r * 1.45, r * .75, r * 1.05, r * 1.05);
  x.quadraticCurveTo(r * 1.15, r * .45, r * .95, r * .05); x.quadraticCurveTo(r * .85, -r * .3, r * .5, -r * .38); x.closePath(); x.fill(); x.stroke();
  x.strokeStyle = hairHi; x.lineWidth = lw * .7; x.beginPath(); x.moveTo(r * 1.05, -r * .62); x.quadraticCurveTo(r * 1.45, -r * .45, r * 1.3, r * .2); x.stroke(); x.strokeStyle = INK; x.lineWidth = lw;
  x.fillStyle = '#ff5fa2'; x.beginPath(); x.ellipse(r * .78, -r * .66, r * .17, r * .12, .5, 0, 7); x.fill(); x.stroke();
  // the head
  x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(0, 0, r, r * .96, 0, 0, 7); x.fill(); x.stroke();
  // the hair cap: a clean side part swept back to the tie
  x.fillStyle = hair; x.beginPath(); x.moveTo(-r * .98, r * .1); x.quadraticCurveTo(-r * 1.05, -r * .95, r * .1, -r * .98); x.quadraticCurveTo(r * .9, -r * .95, r * .98, -r * .05);
  x.quadraticCurveTo(r * .7, -r * .55, r * .05, -r * .5); x.quadraticCurveTo(-r * .55, -r * .45, -r * .98, r * .1); x.closePath(); x.fill(); x.stroke();
  x.strokeStyle = hairHi; x.lineWidth = lw * .8; x.beginPath(); x.moveTo(-r * .55, -r * .68); x.quadraticCurveTo(-r * .1, -r * .86, r * .35, -r * .8); x.stroke(); x.strokeStyle = INK; x.lineWidth = lw;
  // face: lashes, eyes, smile, blush
  x.fillStyle = INK; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(s * r * .34, r * .04, r * .1, r * .14, 0, 0, 7); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(s * r * .34 + r * .03, -r * .03, r * .035, 0, 7); x.fill(); x.fillStyle = INK;
    x.lineWidth = lw * .6; x.beginPath(); x.moveTo(s * r * .42, -r * .08); x.lineTo(s * r * .52, -r * .16); x.stroke(); x.lineWidth = lw; }
  x.fillStyle = 'rgba(255,110,140,.55)'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(s * r * .55, r * .3, r * .15, r * .09, 0, 0, 7); x.fill(); }
  x.fillStyle = '#d5322c'; x.beginPath(); x.moveTo(-r * .22, r * .36); x.quadraticCurveTo(0, r * .62, r * .22, r * .36); x.closePath(); x.fill(); x.lineWidth = lw * .8; x.stroke();
  x.restore();
}
/** a polaroid-style photo: white border, the picture drawn by fn(x, w, h) inside, a glossy white glare streak. w, h in px. */
function photo(x, w, h, fn) {
  const b = w * .07, ph = h - b * 3.2;
  x.fillStyle = '#fbfaf6'; x.fillRect(0, 0, w, h);
  x.save(); x.beginPath(); x.rect(b, b, w - 2 * b, ph); x.clip(); x.translate(b, b); fn(x, w - 2 * b, ph);
  // glare: a hard white diagonal streak across the top left (glossy print)
  x.globalAlpha = .38; x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(-10, ph * .32); x.lineTo(w * .32, -10); x.lineTo(w * .44, -10); x.lineTo(-10, ph * .46); x.closePath(); x.fill();
  x.globalAlpha = .25; x.beginPath(); x.moveTo(-10, ph * .55); x.lineTo(w * .5, -10); x.lineTo(w * .54, -10); x.lineTo(-10, ph * .6); x.closePath(); x.fill(); x.restore();
  x.lineWidth = 3; x.strokeStyle = 'rgba(29,19,36,.55)'; x.strokeRect(b, b, w - 2 * b, ph);
  x.lineWidth = 6; x.strokeStyle = INK; x.strokeRect(0, 0, w, h);
  // the drawn shadow side of the paper: a darker band along the bottom and right edge (the key light is upper left)
  x.fillStyle = 'rgba(80,60,90,.16)'; x.fillRect(w - b * .55, 4, b * .55 - 3, h - 8); x.fillRect(4, h - b * .55, w - 8, b * .55 - 3);
}
const PHOTOS = {
  // Jessica's face: a selfie on a pink backdrop with confetti dots
  face: (x, w, h) => { x.fillStyle = '#ff9ec7'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd1e4'; for (let i = 0; i < 14; i++) { x.beginPath(); x.arc((i * 61) % w, (i * 97) % h, 6 + (i % 3) * 3, 0, 7); x.fill(); }
    x.fillStyle = '#ffffff'; x.strokeStyle = INK; x.lineWidth = 7; x.beginPath(); x.moveTo(w * .12, h * 1.02); x.quadraticCurveTo(w * .5, h * .7, w * .88, h * 1.02); x.fill(); x.stroke();   // shoulders
    x.fillStyle = '#3a6ee0'; x.beginPath(); x.moveTo(w * .14, h * 1.02); x.quadraticCurveTo(w * .5, h * .74, w * .86, h * 1.02); x.closePath(); x.fill(); x.stroke();
    girlHead(x, w * .44, h * .48, w * .3); },
  // the lunch: a top-down plate (pasta, tomatoes, basil) on a red gingham table, a fork
  lunch: (x, w, h) => { x.fillStyle = '#f4ead2'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(213,50,44,.55)'; for (let i = 0; i < w; i += 36) x.fillRect(i, 0, 18, h); for (let j = 0; j < h; j += 36) x.fillRect(0, j, w, 18);
    x.strokeStyle = INK; x.lineWidth = 7; x.fillStyle = '#ffffff'; x.beginPath(); x.arc(w * .46, h * .52, w * .38, 0, 7); x.fill(); x.stroke(); x.lineWidth = 4; x.strokeStyle = '#c9bfe6'; x.beginPath(); x.arc(w * .46, h * .52, w * .29, 0, 7); x.stroke();
    x.lineWidth = 6; x.strokeStyle = INK; x.fillStyle = '#f6c84a'; x.beginPath(); x.arc(w * .46, h * .52, w * .22, 0, 7); x.fill(); x.stroke(); x.strokeStyle = '#c9901e'; x.lineWidth = 4; for (const [a, b, r] of [[-.08, -.04, .07], [.06, -.06, .08], [0, .06, .07], [.1, .05, .05]]) { x.beginPath(); x.arc(w * (.46 + a), h * (.52 + b), w * r, .3, 5.6); x.stroke(); }
    x.strokeStyle = INK; x.lineWidth = 5; x.fillStyle = '#d5322c'; for (const [a, b] of [[-.07, .02], [.08, -.02], [.0, -.09]]) { x.beginPath(); x.arc(w * (.46 + a), h * (.52 + b), w * .045, 0, 7); x.fill(); x.stroke(); }
    x.fillStyle = '#3aa35a'; for (const [a, b, r] of [[.03, .08, .4], [-.1, -.08, -.6]]) { x.save(); x.translate(w * (.46 + a), h * (.52 + b)); x.rotate(r); x.beginPath(); x.ellipse(0, 0, w * .05, w * .025, 0, 0, 7); x.fill(); x.stroke(); x.restore(); }
    x.fillStyle = '#c9ccd8'; x.lineWidth = 5; x.save(); x.translate(w * .9, h * .5); x.rotate(.15); rr(x, -6, -h * .3, 12, h * .6, 5); x.fill(); x.stroke(); rr(x, -12, -h * .42, 24, h * .14, 4); x.fill(); x.stroke(); x.restore(); },
  // the office: a tall glass tower against a blue sky, grid of windows, a cloud
  office: (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3a8ff0'); g.addColorStop(1, '#bfe4ff'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = '#ffffff'; x.strokeStyle = INK; x.lineWidth = 5; x.beginPath(); x.arc(w * .2, h * .2, 18, Math.PI * .9, Math.PI * 2.1); x.arc(w * .3, h * .16, 22, Math.PI, Math.PI * 2); x.arc(w * .4, h * .22, 16, Math.PI * 1.2, Math.PI * .2); x.closePath(); x.fill(); x.stroke();
    x.lineWidth = 7; x.fillStyle = '#5a6a9a'; x.beginPath(); x.rect(w * .5, h * .12, w * .38, h * .95); x.fill(); x.stroke(); x.fillStyle = '#4a5684'; x.fillRect(w * .76, h * .12 + 4, w * .12 - 4, h * .9);   // its shadow side
    x.fillStyle = '#8a9aca'; x.beginPath(); x.rect(w * .1, h * .4, w * .34, h * .7); x.fill(); x.stroke();
    for (let j = 0; j < 9; j++) for (let i = 0; i < 3; i++) { x.fillStyle = (i + j) % 4 ? '#bfe8ff' : '#ffe08a'; x.fillRect(w * (.54 + i * .11), h * (.17 + j * .09), w * .07, h * .05); }
    for (let j = 0; j < 6; j++) for (let i = 0; i < 3; i++) { x.fillStyle = (i * 2 + j) % 5 ? '#e6f4ff' : '#ffe08a'; x.fillRect(w * (.14 + i * .1), h * (.45 + j * .09), w * .06, h * .05); }
    x.fillStyle = '#2a2233'; x.fillRect(0, h * .94, w, h * .06); },
  // a coffee: top-down latte with a heart in the foam, on a saucer, steam
  coffee: (x, w, h) => { x.fillStyle = '#2f8f86'; x.fillRect(0, 0, w, h); x.fillStyle = '#27786f'; for (let i = 0; i < w + h; i += 30) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i - h, h); x.lineTo(i - h + 12, h); x.lineTo(i + 12, 0); x.fill(); }
    x.strokeStyle = INK; x.lineWidth = 7; x.fillStyle = '#ffffff'; x.beginPath(); x.arc(w * .5, h * .56, w * .42, 0, 7); x.fill(); x.stroke();
    x.beginPath(); x.ellipse(w * .9, h * .56, w * .1, w * .06, 0, 0, 7); x.stroke();
    x.fillStyle = '#ffffff'; x.beginPath(); x.arc(w * .5, h * .56, w * .3, 0, 7); x.fill(); x.stroke();
    x.fillStyle = '#9a5a2a'; x.beginPath(); x.arc(w * .5, h * .56, w * .25, 0, 7); x.fill(); x.lineWidth = 5; x.stroke();
    x.fillStyle = '#fff3e0'; x.save(); x.translate(w * .5, h * .58); const s = w * .16; x.beginPath(); x.moveTo(0, s * .8); x.bezierCurveTo(-s * 1.6, -s * .2, -s * .9, -s * 1.4, 0, -s * .55); x.bezierCurveTo(s * .9, -s * 1.4, s * 1.6, -s * .2, 0, s * .8); x.closePath(); x.fill(); x.restore();
    x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 6; for (const d of [-.12, .08]) { x.beginPath(); x.moveTo(w * (.5 + d), h * .2); x.bezierCurveTo(w * (.44 + d), h * .13, w * (.56 + d), h * .08, w * (.5 + d), 0); x.stroke(); } },
};
/** the printed profile page (our own design: no logo, no real site). w, h in px. */
function profilePage(x, w, h, o) {
  x.fillStyle = '#fbfbf8'; x.fillRect(0, 0, w, h);
  x.fillStyle = '#6b4de6'; x.fillRect(0, 0, w, h * .2);   // a violet header band with a wavy pattern
  x.strokeStyle = 'rgba(255,255,255,.25)'; x.lineWidth = 5; for (let k = 0; k < 3; k++) { x.beginPath(); for (let i = 0; i <= 20; i++) x.lineTo(i * w / 20, h * (.05 + k * .055) + Math.sin(i * .9 + k) * 8); x.stroke(); }
  const ar = w * .2, ax = w * .27, ay = h * .2;   // the round avatar overlapping the band
  x.fillStyle = '#ffd1e4'; x.beginPath(); x.arc(ax, ay, ar, 0, 7); x.fill(); x.save(); x.beginPath(); x.arc(ax, ay, ar, 0, 7); x.clip(); girlHead(x, ax - ar * .1, ay + ar * .12, ar * .62); x.restore();
  x.lineWidth = 8; x.strokeStyle = '#ffffff'; x.beginPath(); x.arc(ax, ay, ar, 0, 7); x.stroke(); x.lineWidth = 5; x.strokeStyle = INK; x.beginPath(); x.arc(ax, ay, ar + 5, 0, 7); x.stroke();
  x.fillStyle = INK; x.textAlign = 'left'; x.textBaseline = 'middle'; x.font = `900 ${Math.round(w * .135)}px ${PRINT}`; x.fillText(o.name, w * .08, h * .42, w * .86);
  // the job line, highlighted in yellow marker by Mia
  x.font = `bold ${Math.round(w * .1)}px ${PRINT}`; const tw = x.measureText(o.role).width;
  x.fillStyle = 'rgba(255,226,60,.85)'; x.save(); x.translate(w * .06, h * .52); x.rotate(-.02); rr(x, 0, -w * .07, tw + w * .06, w * .14, 8); x.fill(); x.restore();
  x.fillStyle = '#3d3450'; x.fillText(o.role, w * .08, h * .525, w * .84);
  x.fillStyle = '#c9c1cf'; for (let i = 0; i < 6; i++) rr(x, w * .08, h * (.62 + i * .055), w * (.84 - (i % 3) * .18), h * .025, 6), x.fill();
  // Mia's red marker: a ring round a line and an arrow
  x.strokeStyle = '#d81f2a'; x.lineWidth = 7; x.beginPath(); x.ellipse(w * .44, h * .73, w * .44, h * .05, -.03, 0, 7); x.stroke();
  x.beginPath(); x.moveTo(w * .9, h * .9); x.quadraticCurveTo(w * .98, h * .82, w * .9, h * .77); x.stroke(); x.beginPath(); x.moveTo(w * .86, h * .79); x.lineTo(w * .9, h * .77); x.lineTo(w * .91, h * .82); x.stroke();
  x.lineWidth = 6; x.strokeStyle = INK; x.strokeRect(0, 0, w, h);
  x.fillStyle = 'rgba(80,60,90,.14)'; x.fillRect(w - 16, 4, 12, h - 8); x.fillRect(4, h - 14, w - 8, 10);   // shadow side of the sheet
}
/** a sticky note: flat top (the glue strip), the bottom edge curling up with a drawn shadow and a lighter curl */
function stickyNote(x, w, h, col, lines) {
  const dark = { '#ffe36a': '#e6c23a', '#ff9ec7': '#e8789f', '#9ff0c0': '#6fcf98', '#8fd0ff': '#5fa8e0' }[col] || 'rgba(0,0,0,.15)';
  x.fillStyle = col; x.beginPath(); x.moveTo(0, 0); x.lineTo(w, 0); x.lineTo(w, h * .86); x.quadraticCurveTo(w * .55, h * .98, w * .1, h); x.lineTo(0, h * .9); x.closePath(); x.fill();
  x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(0, 0, w, h * .12);   // glue strip sheen
  x.fillStyle = dark; x.beginPath(); x.moveTo(w, h * .7); x.lineTo(w, h * .86); x.quadraticCurveTo(w * .55, h * .98, w * .1, h); x.quadraticCurveTo(w * .55, h * .9, w, h * .7); x.fill();   // the curl's shadow side
  x.lineWidth = 6; x.strokeStyle = INK; x.beginPath(); x.moveTo(0, 0); x.lineTo(w, 0); x.lineTo(w, h * .86); x.quadraticCurveTo(w * .55, h * .98, w * .1, h); x.lineTo(0, h * .9); x.closePath(); x.stroke();
  x.fillStyle = INK; const n = lines.length, big = lines.map((l) => (typeof l === 'object' ? l : { t: l, s: 1 }));
  const tot = big.reduce((s, l) => s + l.s, 0), lh = Math.min(h * .62 / tot, h * .36);   // the words sit below the glue strip, clear of the pin
  let y = h * .56 - (tot * lh) / 2 + (big[0].s * lh) / 2;
  big.forEach((l, i) => { fit(x, l.t, w / 2, y, w * .84, Math.round(lh * .92 * l.s), MARKER, '900'); if (i < n - 1) y += (l.s + big[i + 1].s) * lh / 2; });
}

// =====================================================================================================================
// suspect-board
// =====================================================================================================================
const PXM = 900;   // texture px per metre on the board
/** a flat card mesh (w x h metres) with a drop shadow drawn into its texture (offset down and right: key light upper left) */
function cardMesh(w, h, draw, mat, { pad = .05, shadow = true, key } = {}) {
  const P = Math.round(pad * PXM), W = Math.round(w * PXM), H = Math.round(h * PXM);
  const t = ctex(W + 2 * P, H + 2 * P, (x) => {
    if (shadow) { x.save(); x.shadowColor = 'rgba(40,18,10,.55)'; x.shadowBlur = 18; x.shadowOffsetX = 10; x.shadowOffsetY = 14; x.fillStyle = 'rgba(40,18,10,.35)'; x.fillRect(P + 4, P + 4, W - 8, H - 8); x.restore(); }
    x.save(); x.translate(P, P); x.lineJoin = x.lineCap = 'round'; draw(x, W, H); x.restore(); }, { key });
  t.anisotropy = 8;
  const m = mat(t), mesh = new THREE.Mesh(G.plane(w + 2 * pad, h + 2 * pad), m); mesh.userData.noInk = true; mesh.castShadow = false; mesh.receiveShadow = true; return mesh;
}
function woodTex(base, key) {
  return ctex(256, 64, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(60,24,8,.35)'; x.lineWidth = 2;
    for (let j = 0; j < 7; j++) { x.beginPath(); for (let i = 0; i <= 16; i++) x.lineTo(i * 16, 6 + j * 9 + Math.sin(i * .7 + j * 2) * 2.5); x.stroke(); }
    x.fillStyle = 'rgba(60,24,8,.4)'; x.beginPath(); x.ellipse(170, 30, 10, 4, 0, 0, 7); x.fill(); }, { key, repeat: [1, 1] });
}
function corkTex(w, h) {
  return ctex(Math.round(w * 700), Math.round(h * 700), (x, W, H) => {
    x.fillStyle = '#cf9a5e'; x.fillRect(0, 0, W, H); let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 2600; i++) { x.fillStyle = r() < .5 ? 'rgba(120,64,24,.32)' : 'rgba(255,232,186,.32)'; const d = 2 + r() * 3; x.fillRect(r() * W, r() * H, d, d); }
    for (let i = 0; i < 26; i++) { x.fillStyle = 'rgba(70,36,14,.55)'; x.beginPath(); x.arc(r() * W, r() * H, 2.5, 0, 7); x.fill(); }   // old pin holes
    // the frame's drawn shadow on the cork: along the top and left inner edges (key light upper left)
    const g1 = x.createLinearGradient(0, 0, 0, 34); g1.addColorStop(0, 'rgba(70,30,10,.55)'); g1.addColorStop(1, 'rgba(70,30,10,0)'); x.fillStyle = g1; x.fillRect(0, 0, W, 34);
    const g2 = x.createLinearGradient(0, 0, 30, 0); g2.addColorStop(0, 'rgba(70,30,10,.5)'); g2.addColorStop(1, 'rgba(70,30,10,0)'); x.fillStyle = g2; x.fillRect(0, 0, 30, H);
  }, { key: 'fl03-cork' });
}
/** a push pin: a glossy dome on a collar, a hard white highlight dot. Own thin ink (the board's ink is too fat for it). */
function pushPin(parent, x, y, color, z = .0) {
  const p = group(parent, { x, y, z }), m = toonGloss(color, { gloss: 1.2, cut: .93 });
  put(p, G.cyl(.011, .013, .008, 16), toon(new THREE.Color(color).multiplyScalar(.7).getHex()), { z: .004, rx: Math.PI / 2 });
  const dome = put(p, G.sph(.016, 18, 14), m, { z: .014, s: [1, 1, .75] });
  inkAll(p, .0028); p.traverse((o) => { if (o.isMesh && !o.userData.isInk) o.userData.noInk = true; });
  put(p, G.sph(.0045, 10, 8), glow(0xffffff), { x: -.006, y: .006, z: .0255, noInk: true, shadow: false });
  dome.castShadow = true; return p;
}

export const SUSPECT_DEFAULTS = {
  name: 'JESSICA', who: 'Jessica R.', role: 'Marketing',
  notes: [{ t: ['LUNCH??'], col: '#ff9ec7' }, { t: ['FROM', 'WORK?'], col: '#ffe36a' }, { t: [{ t: 'TOMORROW', s: .8 }, { t: '12PM', s: 1.3 }], col: '#ffe36a' }, { t: ['WHY THE', 'SMILEY'], col: '#ff9ec7' }],
};
register('suspect-board', {
  tags: ['board', 'cork', 'investigation', 'detective', 'conspiracy', 'red-string', 'jealous', 'dating', 'red-flag-tea', 'fastlane'], aliases: ['investigation-board', 'conspiracy-board', 'detective-board'],
  desc: "Mia's full detective investigation board over one lunch text (Red Flag Tea FL-03). A 1.6 x 1.1 m cork board in a wooden frame: a JESSICA header card in big black marker with a red marker circle round it, a printed profile page (our own design: violet band, round avatar of a ponytail girl, 'Jessica R.', 'Marketing' highlighted yellow, grey text bars, red marker), four pinned polaroids (Jessica's face, a lunch plate, an office tower, a latte with a heart), yellow and pink sticky notes (LUNCH??, FROM WORK?, TOMORROW 12PM, WHY THE SMILEY), red and blue push pins with a white highlight, and red string zig-zagging pin to pin. Front faces +z. stand: true = on a wooden easel, origin on the floor under the board (board 0.72 to 1.82 m up); stand: false = flat, origin at the board's centre (hang it on a wall about 1.5 m up, z just off the wall). pop and strings take a number (static) or [t0, t1] (animate over those seconds): items pop in header first, then photos, then notes; the string draws on pin to pin.",
  opts: { stand: 'true = free-standing on an easel (default), false = flat board to hang on a wall', pop: '0..1 how many items are pinned up (1), or [t0, t1] they pop in one by one over those seconds (header, photos, profile, notes)',
    strings: '0..1 how much of the red string is drawn (1), or [t0, t1] it draws on over those seconds', tilt: 'rad, a small turn of the board in its own plane (0)', name: "header card text ('JESSICA')", who: "profile name ('Jessica R.')", role: "profile job line ('Marketing')",
    notes: "[{t: ['LINE', ...], col}] four sticky notes (LUNCH??, FROM WORK?, TOMORROW 12PM, WHY THE SMILEY); a line can be {t, s} for a size", lift: 'how much the paper ignores the room light, 0..1 (.45): keeps the paper bright in a dark set', stringW: 'string thickness m (.009)' },
  inkWidth: .006,
  build: (o = {}) => {
    const { stand = true, pop = 1, strings = 1, tilt = 0, lift = .45, stringW = .009 } = o, d = { ...SUSPECT_DEFAULTS, ...o };
    const BW = 1.6, BH = 1.1, FR = .065, CW = BW - 2 * FR, CH = BH - 2 * FR, Y0 = stand ? 1.27 : 0;
    const root = new THREE.Group(), lean = group(root, { y: Y0, z: stand ? .02 : 0, rx: stand ? -.09 : 0 }), board = group(lean, { rz: tilt });
    const paper = (t) => new THREE.MeshToonMaterial({ color: 0xffffff, map: t, transparent: true, alphaTest: .02, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: lift, gradientMap: toon(0xffffff).gradientMap });
    // ---- the board: back panel, cork, wooden frame (top and left lit, bottom and right in the drawn shadow, a highlight streak on the top rail)
    put(board, G.box(BW - .02, BH - .02, .03), toon(0x5a3424), { z: -.02 });
    put(board, G.plane(CW, CH), new THREE.MeshToonMaterial({ color: 0xffffff, map: corkTex(CW, CH), emissive: 0xffffff, emissiveMap: corkTex(CW, CH), emissiveIntensity: lift * .5, gradientMap: toon(0xffffff).gradientMap }), { z: -.004, noInk: true });
    const lit = toon(0xffffff, { map: woodTex('#b06a36', 'fl03-wood-lit') }), shade = toon(0xffffff, { map: woodTex('#7a4220', 'fl03-wood-shade') });
    put(board, G.rbox(BW, FR, .05, .012), lit, { y: BH / 2 - FR / 2, z: .006 }); put(board, G.rbox(BW, FR, .05, .012), shade, { y: -BH / 2 + FR / 2, z: .006 });
    put(board, G.rbox(FR, BH - FR * 2 + .004, .05, .012), lit, { x: -BW / 2 + FR / 2, z: .006 }); put(board, G.rbox(FR, BH - FR * 2 + .004, .05, .012), shade, { x: BW / 2 - FR / 2, z: .006 });
    put(board, G.box(BW - .12, .008, .004), glow(0xffe2b8), { y: BH / 2 - .016, z: .033, noInk: true, shadow: false });   // hard highlight streak on the top rail
    put(board, G.box(.008, BH - .2, .004), glow(0xffd2a0), { x: -BW / 2 + .016, z: .033, noInk: true, shadow: false });
    // ---- the items. at [x, y] on the cork (m, centre 0), size [w, h], rot (rad), pins [[px, py, colour]] in the item's own space, z layer
    const RED = 0xe2283b, BLUE = 0x2f6fe0, items = [];
    const add = (name, at, size, rot, draw, pins, opts = {}) => {
      const g = group(board, { x: at[0], y: at[1], z: .004 + items.length * .0016, rz: rot }), m = cardMesh(size[0], size[1], draw, paper, { key: 'fl03-' + name + JSON.stringify(opts.key || ''), pad: opts.pad, shadow: opts.shadow });
      g.add(m); const ps = pins.map(([px, py, c]) => { pushPin(g, px, py, c, .002); const cs = Math.cos(rot), sn = Math.sin(rot); return [at[0] + px * cs - py * sn, at[1] + px * sn + py * cs]; });
      items.push({ g, pins: ps }); return items.length - 1; };
    // 0 the header: JESSICA in marker on a white card, a red marker circle round it (drawn over the card, past its edges)
    add('header', [0, .32], [.72, .22], -.025, (x, w, h) => {
      x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(80,60,90,.14)'; x.fillRect(w - 14, 4, 10, h - 8); x.fillRect(4, h - 12, w - 8, 8); x.lineWidth = 6; x.strokeStyle = INK; x.strokeRect(0, 0, w, h);
      x.fillStyle = '#16121c'; fit(x, d.name, w / 2, h * .54, w * .76, Math.round(h * .8), MARKER, '900');
      x.strokeStyle = '#e0202c'; x.lineWidth = 11; for (const [k, ry] of [[0, -.04], [1, .03]]) { x.beginPath(); x.ellipse(w / 2 + k * 6, h / 2 + k * 4, w * .5 - k * 6, h * .68 + k * 5, ry, k ? .4 : -.2, k ? 6.2 : 6.5); x.stroke(); }
    }, [[-.315, .01, BLUE], [.315, -.01, RED]], { pad: .12, shadow: true, key: d.name });   // pins in the card's end margins: the string never crosses the name
    // 1-4 the photos (polaroids)
    const PH = (name, at, sz, rot, pinC) => add('photo-' + name, at, sz, rot, (x, w, h) => photo(x, w, h, PHOTOS[name]), [[0, sz[1] / 2 - .03, pinC]]);
    PH('face', [.3, .01], [.28, .33], .05, RED);
    PH('lunch', [-.12, .0], [.26, .3], -.05, RED);
    PH('office', [.2, -.32], [.25, .27], .06, BLUE);
    PH('coffee', [.58, -.28], [.24, .28], -.07, RED);
    // 5 the profile printout
    add('profile', [-.52, -.14], [.36, .5], -.035, (x, w, h) => profilePage(x, w, h, { name: d.who, role: d.role }), [[-.12, .22, BLUE], [.12, .22, RED]], { key: d.who + d.role });
    // 6-9 sticky notes
    // notes sit at the edges; each pin goes in a top corner of the glue strip (the side the string leaves from), clear of the words
    const N = d.notes, nAt = [[-.58, .33, .06, .075], [.57, .37, -.05, -.075], [-.13, -.33, .04, .075], [.6, .1, -.08, -.075]];
    N.slice(0, 4).forEach((n, i) => add('note' + i, [nAt[i][0], nAt[i][1]], [.22, .22], nAt[i][2], (x, w, h) => stickyNote(x, w, h, n.col, n.t), [[nAt[i][3], .088, i % 2 ? BLUE : RED]], { pad: .04, key: JSON.stringify(n) }));
    // Mia's red marker straight on the cork, in the gaps: question marks (their own layer: they appear with the last items, not before the board fills)
    const doodle = put(board, G.plane(CW, CH), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, map: ctex(Math.round(CW * 700), Math.round(CH * 700), (x, W, H) => {
      const M = (u, v) => [(u + CW / 2) * W / CW, (CH / 2 - v) * H / CH]; x.fillStyle = '#d81f2a'; x.textAlign = 'center'; x.textBaseline = 'middle';
      for (const [u, v, t, px, r2] of [[.085, -.09, '?!', 62, .15], [-.42, .16, '?', 58, -.2], [.42, -.06, '??', 44, .1], [-.27, -.44, '?', 40, .25]]) { const [cx, cy] = M(u, v); x.save(); x.translate(cx, cy); x.rotate(r2); x.font = `900 ${px}px ${MARKER}`; x.fillText(t, 0, 0); x.restore(); }
    }, { key: 'fl03-doodles' }) }), { z: -.002, noInk: true, shadow: false });
    // ---- the red string: zig-zag pin to pin, a slight sag, drawn on in order (canvas overlay above the paper, under the pin heads)
    const P = (i, k = 0) => items[i]?.pins[k];
    // strings run pin to pin and never across the big words. items: 0 header (pins L, R), 1 face, 2 lunch, 3 office, 4 coffee, 5 profile (pins L, R), 6 LUNCH??, 7 FROM WORK?, 8 TOMORROW 12PM, 9 WHY THE SMILEY
    const path = [[P(6), P(0, 0)], [P(0, 1), P(1)], [P(1), P(2)], [P(2), P(5, 1)], [P(1), P(9)], [P(0, 1), P(7)], [P(8), P(3)], [P(3), P(4)], [P(1), P(4)]].filter(([a, b]) => a && b);
    const segs = path.map(([a, b]) => { const len = Math.hypot(b[0] - a[0], b[1] - a[1]), sag = .025 + len * .03, c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - sag]; return { a, b, c, len }; });
    const total = segs.reduce((s, q) => s + q.len, 0);
    const SPX = 1100, SW = Math.round(CW * SPX), SH = Math.round(CH * SPX), cv = document.createElement('canvas'); cv.width = SW; cv.height = SH; const sx = cv.getContext('2d');
    const stex = new THREE.CanvasTexture(cv); stex.colorSpace = THREE.SRGBColorSpace; stex.anisotropy = 8;
    const toPx = ([u, v]) => [(u + CW / 2) * SPX, (CH / 2 - v) * SPX];
    const qpt = (q, t) => { const m = 1 - t; return [m * m * q.a[0] + 2 * m * t * q.c[0] + t * t * q.b[0], m * m * q.a[1] + 2 * m * t * q.c[1] + t * t * q.b[1]]; };
    let lastS = -1;
    const drawString = (k) => { const key = Math.round(k * 400); if (key === lastS) return; lastS = key; sx.clearRect(0, 0, SW, SH); sx.lineCap = sx.lineJoin = 'round';
      let left = k * total; const runs = [];
      for (const q of segs) { if (left <= 0) break; const f = Math.min(1, left / q.len); left -= q.len; const pts = []; for (let i = 0; i <= 28; i++) pts.push(toPx(qpt(q, f * i / 28))); runs.push(pts); }
      const stroke = (wid, col, dx = 0, dy = 0) => { sx.strokeStyle = col; sx.lineWidth = wid; for (const pts of runs) { sx.beginPath(); pts.forEach(([u, v], i) => (i ? sx.lineTo(u + dx, v + dy) : sx.moveTo(u + dx, v + dy))); sx.stroke(); } };
      stroke(stringW * SPX * 1.2, 'rgba(40,14,10,.32)', 6, 9);   // its drawn shadow on the cork
      stroke(stringW * SPX + 6, INK); stroke(stringW * SPX, '#e3202e'); stroke(stringW * SPX * .25, 'rgba(255,160,160,.8)', -1, -2);   // ink, red, a thin sheen
      stex.needsUpdate = true; };
    const sm = new THREE.MeshToonMaterial({ color: 0xffffff, map: stex, transparent: true, alphaTest: .02, emissive: 0xffffff, emissiveMap: stex, emissiveIntensity: lift, gradientMap: toon(0xffffff).gradientMap });
    put(board, G.plane(CW, CH), sm, { z: .004 + items.length * .0016 + .004, noInk: true, shadow: false });
    // pin heads sit above the string: lift each item's pins over the string layer
    const strZ = .004 + items.length * .0016 + .004;
    items.forEach(({ g }) => g.children.forEach((c) => { if (c.isGroup) c.position.z = strZ - g.position.z + .002; }));
    // ---- the easel
    if (stand) {
      const ew = toon(0xffffff, { map: woodTex('#c88a4c', 'fl03-easel') }), ed = toon(0xffffff, { map: woodTex('#8a5228', 'fl03-easel-d') });
      const beam = (par, a, b, m, t = .05) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], len = Math.hypot(dx, dy, dz), mesh = put(par, G.rbox(t, len, t * .8, .01), m, { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, z: (a[2] + b[2]) / 2 });
        mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx, dy, dz).normalize()); return mesh; };
      // two front legs behind the board (lean space: the floor is at y -Y0), splayed out at the feet, poking up over the top; the shadow-side leg darker
      for (const s2 of [-1, 1]) beam(lean, [s2 * .66, -Y0 - .02, -.07], [s2 * .4, BH / 2 + .14, -.07], s2 < 0 ? ew : ed);
      beam(root, [0, BH / 2 + Y0 + .1, -.2], [0, -.01, -.75], ed);   // the back leg
      put(lean, G.rbox(1.3, .05, .11, .012), ew, { y: -BH / 2 - .02, z: .03 });   // the ledge the board sits on
      put(lean, G.box(1.24, .008, .004), glow(0xffe2b8), { y: -BH / 2 + .001, z: .087, noInk: true, shadow: false });
      put(lean, G.rbox(.6, .05, .05, .01), ed, { y: -.2, z: -.07 });   // a cross bar between the legs, behind the board
      put(lean, G.rbox(.14, .07, .07, .012), ed, { y: BH / 2 + .03, z: -.04 });   // top clamp
    }
    // ---- animation: items pop in order with an overshoot, the string draws on
    const n = items.length, dur = .3;
    const order = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];   // header, face, lunch, office, coffee, profile, notes
    root.userData.update = (sec) => {
      const pk = span(pop, sec);
      order.forEach((idx, i) => { const it = items[idx]; if (!it) return; const s0 = i / Math.max(1, n - 1) * (1 - dur), k = pk >= 1 ? 1 : c01((pk - s0) / dur);
        it.g.visible = k > 0; it.g.scale.setScalar(Math.max(.001, k >= 1 ? 1 : back(k))); });
      doodle.visible = pk >= .85;
      drawString(span(strings, sec));
    };
    root.userData.update(0); return root;
  },
});

// =====================================================================================================================
// house-key: a brass house key on a split ring with a pink heart keychain, for the flat cast's ball hand
// =====================================================================================================================
function keyShape() {   // key units: the bow is a circle R .24 at (0, 0), the blade runs down to y -.97, the teeth on the +x edge
  const s = new THREE.Shape(), R = .24, aR = Math.atan2(-Math.sqrt(R * R - .1 * .1), .1), aL = Math.atan2(-Math.sqrt(R * R - .07 * .07), -.07);
  s.moveTo(-.07, -Math.sqrt(R * R - .07 * .07)); s.lineTo(-.07, -.9); s.lineTo(-.02, -.97); s.lineTo(.1, -.9);
  for (const [x, y] of [[.1, -.86], [.16, -.82], [.1, -.76], [.1, -.7], [.17, -.65], [.11, -.59], [.15, -.53], [.1, -.48], [.1, -.4]]) s.lineTo(x, y);
  s.lineTo(.1, -Math.sqrt(R * R - .1 * .1)); s.absarc(0, 0, R, aR, aL + Math.PI * 2, false);
  const h = new THREE.Path(); h.absarc(0, .085, .07, 0, Math.PI * 2, true); s.holes.push(h); return s;
}
function heartShape(r) { const s = new THREE.Shape(); s.moveTo(0, -r * .95); s.bezierCurveTo(-r * 1.6, r * .05, -r * .85, r * 1.25, 0, r * .45); s.bezierCurveTo(r * .85, r * 1.25, r * 1.6, r * .05, 0, -r * .95); return s; }
/** a ShapeGeometry with its UVs normalised to the shape's bounding box, so a canvas drawn over the same box lines up */
function shapeFace(shape, bb) { const g = new THREE.ShapeGeometry(shape, 24), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - bb[0]) / (bb[2] - bb[0]), (p.getY(i) - bb[1]) / (bb[3] - bb[1])); uv.needsUpdate = true; return g; }
const KEY_BB = [-.26, -1.0, .26, .26];
function keyFaceTex(mirror) {   // painted brass: a darker shadow shape down the +x side, a groove down the blade, hard white highlight streaks on the bow and blade
  return ctex(256, 640, (x, w, h) => {
    const X = (u) => (mirror ? (KEY_BB[2] - u) : (u - KEY_BB[0])) / (KEY_BB[2] - KEY_BB[0]) * w, Y = (v) => (KEY_BB[3] - v) / (KEY_BB[3] - KEY_BB[1]) * h;
    x.fillStyle = '#f0b93c'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#c4861c'; x.beginPath(); x.moveTo(X(.03), Y(.26)); x.lineTo(X(.3), Y(.26)); x.lineTo(X(.3), Y(-1)); x.lineTo(X(.04), Y(-1)); x.lineTo(X(.04), Y(-.3)); x.quadraticCurveTo(X(.2), Y(-.1), X(.03), Y(.26)); x.fill();   // shadow side
    x.strokeStyle = '#9a6412'; x.lineWidth = 7; x.beginPath(); x.moveTo(X(.0), Y(-.3)); x.lineTo(X(.0), Y(-.86)); x.stroke();   // the groove
    x.strokeStyle = '#ffffff'; x.lineCap = 'round'; x.lineWidth = 10; x.beginPath(); x.arc(X(0), Y(0), w * .33, Math.PI * 1.05, Math.PI * 1.4); x.stroke();
    x.lineWidth = 7; x.beginPath(); x.moveTo(X(-.045), Y(-.32)); x.lineTo(X(-.045), Y(-.6)); x.stroke();
    x.fillStyle = 'rgba(29,19,36,.5)'; x.beginPath(); x.arc(X(0), Y(-.12), 9, 0, 7); x.fill();   // a stamped dot
  }, { key: 'fl03-keyface' + (mirror ? 'm' : '') });
}
register('house-key', {
  tags: ['key', 'house-key', 'keys', 'keychain', 'door', 'apartment', 'hand', 'dating', 'red-flag-tea', 'fastlane'], aliases: ['door-key', 'spare-key', 'keyring'],
  desc: "A single brass house key on a silver split ring with a pink heart keychain (Red Flag Tea FL-03: Tyler's own key to their place). Oversized a little so it reads at phone size in a medium shot (about 20 cm long, the cast's phones are 20 to 26 cm). Made for the flat cast's ball hand: attach { cast, hand: 'holdR' } (or 'holdL'; that anchor stays upright) with at [0, 0, .02]. Origin = the centre of the ball hand. hold 'dangle' (default): the ring is hooked in the fingers, the key and the heart hang below the hand and swing a little; hold 'up': the key is pinched in the fist, blade pointing up over the hand, the ring and heart hang below. Brass with a painted shadow side and hard white highlights, a glossy heart with a highlight. glint: a white star flash on the blade.",
  opts: { hold: "'dangle' (key hangs below the hand, default) | 'up' (blade pointing up out of the fist)", size: 'scale (1 = a 20 cm key)', glint: '0..1 = a white star glint on the blade at that strength (0 = none), or [sec, ...] = it flashes at those seconds (.4 s each)',
    swing: 'how much it swings while hanging (1; 0 = still)', tag: "heart colour ('#ff4fa3'), or false = no keychain", turn: 'rad, turns the key and tag about the vertical (.25) so the ring reads' },
  inkWidth: .0028,
  build: ({ hold = 'dangle', size = 1, glint = 0, swing = 1, tag = '#ff4fa3', turn = .25 } = {}) => {
    const root = new THREE.Group(), U = .2 / 1.23 * size, g = group(root, { s: U }), up = hold === 'up';
    const pend = group(g), sw = group(pend, { ry: turn });
    // the ring: hooked in the hand (dangle) or hanging under the fist (up)
    const ringY = up ? -.46 : -.62, ring = put(pend, G.torus(.2, .022, 40), toonGloss(0xd9dee8, { gloss: 1.1 }), { y: ringY, ry: 1.15 });
    // the key: an extruded brass blank, painted faces front and back
    const sh = keyShape(), kb = group(up ? g : sw, up ? { x: .02, y: .33, rz: Math.PI - .08 } : { x: -.05, y: ringY - .2 - .085, rz: -.14 });
    put(kb, new THREE.ExtrudeGeometry(sh, { depth: .045, bevelEnabled: true, bevelThickness: .012, bevelSize: .012, bevelSegments: 2, curveSegments: 24 }), toon(0xc4861c), { z: -.0225 });
    put(kb, shapeFace(sh, KEY_BB), toon(0xffffff, { map: keyFaceTex(false), emissive: 0xffffff, emissiveMap: keyFaceTex(false), emissiveIntensity: .25 }), { z: .0355, noInk: true, shadow: false });
    put(kb, shapeFace(sh, KEY_BB), toon(0xffffff, { map: keyFaceTex(true), side: THREE.BackSide }), { z: -.0355, noInk: true, shadow: false });
    // the heart keychain on a short chain off the ring's bottom
    if (tag) { const hg = group(sw, { x: up ? 0 : .1, y: ringY - .2, rz: up ? 0 : .55 });
      for (let i = 0; i < 2; i++) put(hg, G.torus(.035, .011, 14), toonGloss(0xd9dee8), { y: -.04 - i * .065, ry: i % 2 ? Math.PI / 2 : 0 });
      const hs = heartShape(.2), hcol = new THREE.Color(tag);
      const heart = group(hg, { y: -.32 }); put(heart, new THREE.ExtrudeGeometry(hs, { depth: .06, bevelEnabled: true, bevelThickness: .02, bevelSize: .02, bevelSegments: 3, curveSegments: 24 }), toonGloss(hcol.getHex(), { gloss: 1.2, cut: .94 }), { z: -.03 });
      // painted shading on the heart's face (a canvas over the shape): a darker crescent down the shadow side (right), a hard white streak on the upper left lobe
      const hbb = [-.33, -.2, .33, .26], H2 = (u, v, W, H) => [(u - hbb[0]) / (hbb[2] - hbb[0]) * W, (hbb[3] - v) / (hbb[3] - hbb[1]) * H];
      const ht = ctex(256, 180, (x, W, H) => { const P = (u, v) => H2(u, v, W, H), base = '#' + hcol.getHexString(), dk = '#' + hcol.clone().multiplyScalar(.68).getHexString();
        x.fillStyle = base; x.fillRect(0, 0, W, H);
        x.fillStyle = dk; x.beginPath(); x.moveTo(...P(0, -.19)); x.bezierCurveTo(...P(.3, .0), ...P(.3, .3), ...P(.08, .2)); x.bezierCurveTo(...P(.2, .2), ...P(.22, -.02), ...P(0, -.19)); x.fill();
        x.strokeStyle = '#ffffff'; x.lineCap = 'round'; x.lineWidth = 11; x.beginPath(); x.moveTo(...P(-.2, .06)); x.quadraticCurveTo(...P(-.21, .19), ...P(-.1, .21)); x.stroke(); }, { key: 'fl03-heart' + hcol.getHexString() });
      put(heart, shapeFace(hs, hbb), new THREE.MeshBasicMaterial({ map: ht, toneMapped: false }), { z: .0505, noInk: true, shadow: false }); }
    // glint: a white four-point star on the blade (billboard)
    const gt = ctex(96, 96, (x) => { star4(x, 48, 48, 44); }, { key: 'fl03-glint' });
    const gl = put(kb, G.plane(.5, .5), new THREE.MeshBasicMaterial({ map: gt, transparent: true, depthWrite: false, toneMapped: false }), { x: .14, y: -.55, z: .09, noInk: true, shadow: false }); gl.userData.billboard = true; gl.renderOrder = 4;
    root.userData.update = (sec) => {
      if (!up) { const a = swing; pend.rotation.z = (Math.sin(sec * 2.6) * .09 + Math.sin(sec * 1.3 + 1) * .04) * a; pend.rotation.x = Math.sin(sec * 1.9 + .5) * .05 * a; }
      else { pend.rotation.z = Math.sin(sec * 2.6) * .06 * swing; }
      if (Array.isArray(glint)) { const u = glint.map((t0) => sec - t0).find((v) => v >= 0 && v < .4); gl.visible = u != null; if (u != null) gl.scale.setScalar(.25 + Math.sin(u / .4 * Math.PI) * 1.0); }
      else { gl.visible = glint > 0; gl.scale.setScalar(Math.max(.001, glint)); gl.rotation.z = 0; }
    };
    root.userData.update(0); return root;
  },
});
