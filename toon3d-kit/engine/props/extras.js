// Small 2D extras for "Her Family Laughed At His $40 Engagement Ring" (2026-11-14), all drawn in code:
//   paintSpeedboat     the family group-chat photo: her husband waving from a speedboat, sailing off (phone-chat message photo: 'speedboat')
//   paintBeachAlone    the sister's story photo: alone on a beach, sunglasses, holding up a bare ring finger with a tan line (story photo: 'beach-alone')
//   paintDiamondAd     the retro 1980s diamond ad, "2 MONTHS' SALARY" (poster style: 'ad')
//   study-page         the study page sliding in, one line blurred out and a magnifier hovering over it
// No logos, no brand names, no real ad copy.
import { THREE, toon, toonGloss, glow, G, put, group, ctex } from '../core.js';
import { register } from '../registry.js';
const INK = '#241726', F = 'Helvetica, Arial';
function rr(x, X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }
function inked(x, fill, lw = 6) { if (fill) { x.fillStyle = fill; x.fill(); } if (lw) { x.lineWidth = lw; x.strokeStyle = INK; x.stroke(); } }
function ell(x, cx, cy, rx, ry, fill, lw = 6, rot = 0) { x.beginPath(); x.ellipse(cx, cy, Math.max(.1, rx), Math.max(.1, ry), rot, 0, Math.PI * 2); inked(x, fill, lw); }
function limb(x, pts, w, col = INK) { x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.lineWidth = w; x.strokeStyle = col; x.lineCap = 'round'; x.lineJoin = 'round'; x.stroke(); }
/** A flat bean head (white egg, plum ink) with simple hair and a face. hair: 'swoop' | 'long' | 'short'; face: 'grin' | 'smug' | 'calm'. */
function bean2D(x, cx, cy, r, o = {}) {
  const lw = Math.max(2, r * .09);
  if (o.hair === 'long') { rr(x, cx - r * 1.05, cy - r * 1.05, r * 2.1, r * 2.2, [r, r, r * .3, r * .3]); inked(x, o.hairColor || '#3a2418', lw); }
  ell(x, cx, cy, r * .9, r, '#fbf8f2', lw);
  if (o.hair === 'swoop' || o.hair === 'short') { x.beginPath(); x.moveTo(cx - r * .9, cy - r * .1); x.quadraticCurveTo(cx - r * 1.0, cy - r * 1.15, cx + r * .1, cy - r * 1.05); x.quadraticCurveTo(cx + r * .95, cy - r * 1.0, cx + r * .88, cy - r * .2);
    x.quadraticCurveTo(cx + r * .4, cy - r * .55, cx - r * .2, cy - r * .45); x.quadraticCurveTo(cx - r * .6, cy - r * .4, cx - r * .9, cy - r * .1); x.closePath(); inked(x, o.hairColor || '#5a3a24', lw); }
  if (o.hair === 'long') { x.beginPath(); x.moveTo(cx - r * .85, cy - r * .2); x.quadraticCurveTo(cx - r * .7, cy - r * 1.05, cx, cy - r * 1.02); x.quadraticCurveTo(cx + r * .7, cy - r * 1.05, cx + r * .85, cy - r * .2); x.quadraticCurveTo(cx + r * .3, cy - r * .7, cx - r * .85, cy - r * .2); inked(x, o.hairColor || '#3a2418', lw); }
  if (o.shades) { rr(x, cx - r * .66, cy - r * .2, r * .55, r * .32, r * .12); inked(x, '#1c1a2e', lw * .7); rr(x, cx + r * .1, cy - r * .2, r * .55, r * .32, r * .12); inked(x, '#1c1a2e', lw * .7); limb(x, [[cx - r * .11, cy - r * .1], [cx + r * .1, cy - r * .1]], lw * .6);
    x.fillStyle = 'rgba(255,255,255,.7)'; x.fillRect(cx - r * .55, cy - r * .15, r * .12, r * .06); x.fillRect(cx + r * .21, cy - r * .15, r * .12, r * .06); }
  else { for (const s of [-1, 1]) ell(x, cx + s * r * .3, cy + r * .02, r * .09, r * .12, INK, 0); }
  x.lineWidth = r * .07; x.strokeStyle = INK; x.beginPath();
  if (o.face === 'grin') { x.arc(cx, cy + r * .3, r * .3, .15 * Math.PI, .85 * Math.PI); x.stroke(); }
  else if (o.face === 'smug') { x.moveTo(cx - r * .16, cy + r * .44); x.quadraticCurveTo(cx + r * .06, cy + r * .54, cx + r * .22, cy + r * .36); x.stroke(); }
  else { x.moveTo(cx - r * .12, cy + r * .46); x.lineTo(cx + r * .12, cy + r * .46); x.stroke(); }
}

// ---------- the speedboat (a chat photo, w x h px, animated by sec) ----------
/** He went big: her husband waving from a speedboat, sailing off. Draws into x at (0, 0, w, h). sec drives the bob, the wave and the wake. */
export function paintSpeedboat(x, w, h, sec = 0) {
  x.save(); x.beginPath(); x.rect(0, 0, w, h); x.clip();
  const sky = x.createLinearGradient(0, 0, 0, h * .55); sky.addColorStop(0, '#5fb4f0'); sky.addColorStop(1, '#c8ecff'); x.fillStyle = sky; x.fillRect(0, 0, w, h * .55);
  ell(x, w * .82, h * .16, w * .07, w * .07, '#ffe27a', 0); for (const [cx, cy, s] of [[.2, .14, 1], [.55, .1, .7]]) { x.fillStyle = '#ffffff'; for (const [dx, dy, r] of [[0, 0, 22], [24, -8, 26], [50, 0, 20]]) { x.beginPath(); x.arc(w * cx + dx * s, h * cy + dy * s, r * s, 0, 7); x.fill(); } }
  x.fillStyle = '#5e9c55'; x.beginPath(); x.moveTo(0, h * .5); x.quadraticCurveTo(w * .15, h * .42, w * .32, h * .5); x.fill();   // a far island
  const sea = x.createLinearGradient(0, h * .5, 0, h); sea.addColorStop(0, '#2f8fcf'); sea.addColorStop(1, '#1a5a9a'); x.fillStyle = sea; x.fillRect(0, h * .5, w, h * .5);
  x.strokeStyle = 'rgba(255,255,255,.45)'; x.lineWidth = 4; for (let i = 0; i < 7; i++) { const yy = h * (.58 + i * .06), off = (sec * 40 + i * 37) % 80; x.beginPath(); for (let X = -off; X < w; X += 80) { x.moveTo(X, yy); x.quadraticCurveTo(X + 20, yy - 6, X + 40, yy); } x.stroke(); }
  // the boat: sailing right, bobbing
  const bx = w * .38 + Math.sin(sec * .8) * 6, by = h * .7 + Math.sin(sec * 3.1) * 4, s = w / 520, tilt = Math.sin(sec * 2.3) * .03;
  x.save(); x.translate(bx, by); x.rotate(tilt - .04); x.scale(s, s);
  x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.moveTo(-170, 14); x.quadraticCurveTo(-320, 4, -420, 30); x.quadraticCurveTo(-300, 30, -170, 34); x.fill();   // wake
  x.beginPath(); x.moveTo(-160, -10); x.lineTo(150, -16); x.quadraticCurveTo(210, -14, 230, 2); x.quadraticCurveTo(150, 40, -140, 34); x.closePath(); inked(x, '#ffffff', 7);   // hull
  x.fillStyle = '#e2463b'; x.beginPath(); x.moveTo(-150, 6); x.lineTo(196, 0); x.lineTo(186, 12); x.lineTo(-146, 18); x.closePath(); x.fill();
  x.beginPath(); x.moveTo(10, -14); x.lineTo(60, -60); x.lineTo(80, -60); x.lineTo(60, -15); x.closePath(); inked(x, 'rgba(180,230,255,.85)', 5);   // windshield
  // him: standing in the back, one arm waving big
  const hx = -70, hy = -60; rr(x, hx - 30, hy - 6, 60, 60, 24); inked(x, '#2f8f86', 6);
  const wave = Math.sin(sec * 9) * .45; limb(x, [[hx + 22, hy + 6], [hx + 52, hy - 30], [hx + 52 + Math.sin(wave) * 34, hy - 64 - Math.cos(wave) * 6]], 7); ell(x, hx + 52 + Math.sin(wave) * 34, hy - 66 - Math.cos(wave) * 6, 9, 9, INK, 0);
  limb(x, [[hx - 22, hy + 6], [hx - 30, hy + 36]], 7);
  bean2D(x, hx, hy - 46, 34, { hair: 'short', hairColor: '#c9a25e', face: 'grin', shades: true });
  x.restore();
  x.restore();
}
// ---------- the sister's beach story photo (600 x 1080 logical, drawn once) ----------
export function paintBeachAlone(x) {
  const W = 600, H = 1080; const sky = x.createLinearGradient(0, 0, 0, H * .45); sky.addColorStop(0, '#ff9a6a'); sky.addColorStop(.6, '#ffc07a'); sky.addColorStop(1, '#ffe2a8'); x.fillStyle = sky; x.fillRect(0, 0, W, H * .45);
  ell(x, W * .5, H * .42, 90, 90, '#fff2b0', 0); const sea = x.createLinearGradient(0, H * .42, 0, H * .6); sea.addColorStop(0, '#4a8fd0'); sea.addColorStop(1, '#2a6aaa'); x.fillStyle = sea; x.fillRect(0, H * .42, W, H * .18);
  x.fillStyle = 'rgba(255,240,200,.6)'; for (let i = 0; i < 6; i++) x.fillRect(W * .5 - 70 + i * 6, H * .45 + i * 20, 140 - i * 12, 6);
  x.fillStyle = '#f2d9a6'; x.fillRect(0, H * .6, W, H * .4); x.fillStyle = '#e8c88e'; for (let i = 0; i < 40; i++) x.fillRect((i * 97) % W, H * .62 + ((i * 53) % 380), 10, 4);
  x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = 6; x.beginPath(); x.moveTo(0, H * .6); for (let X = 0; X <= W; X += 40) x.quadraticCurveTo(X + 20, H * .6 + 10, X + 40, H * .6); x.stroke();
  // a palm on the left
  limb(x, [[60, H * .78], [90, H * .5], [120, H * .3]], 18, '#8a5a3a'); for (const a of [-2.6, -2, -1.2, -.5, .2]) { x.save(); x.translate(120, H * .3); x.rotate(a); ell(x, 70, 0, 80, 18, '#3f8a45', 4); x.restore(); }
  // her: big, centre, sunglasses, one hand up showing the bare finger with a pale tan line where the ring was
  const cx = 330, cy = 520, r = 120;
  rr(x, cx - r * .72, cy + r * .82, r * 1.44, r * 1.6, r * .6); inked(x, '#ff5f9a', 8);
  const hx = cx - r * 1.38, hy = cy + r * .05;   // her left hand up beside her face: a ball hand, the ring finger up, a pale tan line where the ring was
  limb(x, [[cx - r * .55, cy + r * 1.1], [cx - r * 1.2, cy + r * .75], [hx, hy + r * .3]], 15);
  limb(x, [[hx, hy], [hx, hy - r * .62]], r * .2); ell(x, hx, hy + r * .06, r * .3, r * .3, INK, 0);
  rr(x, hx - r * .13, hy - r * .4, r * .26, r * .11, r * .05); x.fillStyle = '#f6e6cc'; x.fill();
  x.strokeStyle = '#ffffff'; x.lineWidth = 6; for (const [a, b, c, d] of [[-.32, -.62, -.46, -.74], [.3, -.6, .46, -.7], [0, -.86, 0, -1.02]]) { x.beginPath(); x.moveTo(hx + a * r, hy + b * r); x.lineTo(hx + c * r, hy + d * r); x.stroke(); }   // little shine marks round the bare finger
  bean2D(x, cx, cy, r, { hair: 'long', hairColor: '#3a2418', face: 'smug', shades: true });
}
// ---------- the retro diamond ad (poster style 'ad') ----------
/** A 1980s-style print ad: cream halftone paper, sunset stripes, a huge sparkling diamond, a chunky serif headline. W x H canvas px. */
export function paintDiamondAd(x, W, H, o = {}) {
  const title = o.title || "2 MONTHS'\nSALARY", sub = o.sub ?? 'THE RING SHE DESERVES', year = o.year ?? '1985';
  x.fillStyle = '#f4e8cf'; x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(200,160,110,.18)'; for (let yy = 0; yy < H; yy += 14) for (let xx = (yy / 14 % 2) * 7; xx < W; xx += 14) { x.beginPath(); x.arc(xx, yy, 2.2, 0, 7); x.fill(); }   // halftone
  const top = H * .07, bh = H * .46; ['#2b2060', '#7a2a86', '#d0407a', '#f07a5a', '#f5b04a'].forEach((c, i) => { x.fillStyle = c; x.fillRect(W * .07, top + i * bh / 5, W * .86, bh / 5 + 1); });   // sunset stripes
  x.fillStyle = 'rgba(255,240,200,.95)'; x.beginPath(); x.arc(W / 2, top + bh * .78, W * .2, Math.PI, 0); x.fill();   // the sun on the horizon
  x.lineWidth = 8; x.strokeStyle = INK; x.strokeRect(W * .07, top, W * .86, bh);
  // the diamond
  const cx = W / 2, cy = top + bh * .5, s = W * .26, P = (a, b) => [cx + a * s, cy + b * s];
  const facet = (pts, c) => { x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(...P(a, b)) : x.moveTo(...P(a, b)))); x.closePath(); x.fillStyle = c; x.fill(); x.lineWidth = 5; x.strokeStyle = INK; x.stroke(); };
  facet([[-1, -.2], [-.55, -.65], [.55, -.65], [1, -.2], [0, .95]], '#a8dcf5'); facet([[-.55, -.65], [.55, -.65], [.3, -.2], [-.3, -.2]], '#ffffff');
  facet([[-1, -.2], [-.55, -.65], [-.3, -.2]], '#d9f2ff'); facet([[1, -.2], [.55, -.65], [.3, -.2]], '#7cc0ea'); facet([[-.3, -.2], [.3, -.2], [0, .95]], '#c8ecff'); facet([[.3, -.2], [1, -.2], [0, .95]], '#6ab0e0');
  x.fillStyle = '#ffffff'; for (const [a, b, z] of [[.75, -.85, .2], [-.9, -.75, .13], [.95, .25, .1]]) { const [px, py] = P(a, b), r = z * s; x.beginPath(); x.moveTo(px, py - r); x.quadraticCurveTo(px + r * .15, py - r * .15, px + r, py); x.quadraticCurveTo(px + r * .15, py + r * .15, px, py + r); x.quadraticCurveTo(px - r * .15, py + r * .15, px - r, py); x.quadraticCurveTo(px - r * .15, py - r * .15, px, py - r); x.fill(); x.lineWidth = 3; x.strokeStyle = INK; x.stroke(); }
  // headline
  const lines = String(title).split('\n'), px = Math.round(W * .17); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `900 ${px}px Georgia, 'Times New Roman', serif`;
  lines.forEach((l, i) => { const yy = top + bh + H * .09 + i * px * 1.02; x.fillStyle = '#d0407a'; x.fillText(l, W / 2 + px * .06, yy + px * .06, W * .9); x.fillStyle = '#2b2060'; x.fillText(l, W / 2, yy, W * .9); });
  if (sub) { x.font = `bold ${Math.round(W * .05)}px ${F}`; x.fillStyle = '#7a2a86'; x.fillText(sub, W / 2, top + bh + H * .09 + lines.length * px * 1.02 + W * .02, W * .86); }
  x.fillStyle = 'rgba(80,60,40,.45)'; for (let i = 0; i < 3; i++) x.fillRect(W * .22, H * .935 + i * 9 - 18, W * .56 - i * 40, 4);   // small print
  if (year) { x.save(); x.translate(W * .86, H * .07); x.rotate(.2); rr(x, -W * .1, -W * .045, W * .2, W * .09, 10); inked(x, '#f5b04a', 5); x.fillStyle = INK; x.font = `900 ${Math.round(W * .055)}px ${F}`; x.fillText(year, 0, 2); x.restore(); }
  x.lineWidth = 14; x.strokeStyle = '#c9a24a'; x.strokeRect(7, 7, W - 14, H - 14);
}

// ---------- the study page ----------
const ROWY = new Map();   // canvas y of the blurred row per page texture (so the magnifier lands on it)
register('study-page', { inkWidth: .004,
  tags: ['paper', 'study', 'science', 'document', 'research', 'red-flag-tea', 'explain'], aliases: ['research-paper', 'study-paper'],
  desc: 'A printed study page (portrait, .42 x .6 m) in big readable type: a journal header, a title, authors and year, grey body lines, and a small results table (RING SPEND / DIVORCE RISK) with one row blurred out. A magnifier (gold rim, glass lens with a white glint, a dark handle) hovers over the blurred line and drifts on it. Faces +z, origin at the page centre. No journal logos.',
  opts: { title: "'WEDDING SPENDING AND HOW LONG MARRIAGES LAST'", authors: "'Francis-Tan & Mialon'", year: "'2014'", rows: "[['$500 - $2,000', '1.00'], ['$2,000 - $4,000', '1.3x'], ['UNDER $500', '???']]", blurRow: 'index of the row that is blurred (2)', journal: "header line ('JOURNAL OF ECONOMICS  ·  VOL. 53'); false = none", magnifier: 'false = no magnifier', w: 'page width m (.42)', tilt: 'page roll rad (-.04)' },
  build: ({ title = 'WEDDING SPENDING AND HOW LONG MARRIAGES LAST', authors = 'Francis-Tan & Mialon', year = '2014', rows = [['$500 - $2,000', '1.00'], ['$2,000 - $4,000', '1.3x'], ['UNDER $500', '???']], blurRow = 2, magnifier = true, w = .42, tilt = -.04, journal = 'JOURNAL OF ECONOMICS  ·  VOL. 53' } = {}) => {
    const g = new THREE.Group(), h = w / .7, W = 840, H = 1200, key = 'study:' + title + authors + year + JSON.stringify(rows) + blurRow + journal;
    const t = ctex(W, H, (x) => {
      x.fillStyle = '#fbf8f1'; x.fillRect(0, 0, W, H); x.strokeStyle = '#d8d0c0'; x.lineWidth = 6; x.strokeRect(3, 3, W - 6, H - 6);
      x.fillStyle = '#7d7488'; x.font = `bold 26px ${F}`; x.textAlign = 'left'; if (journal) x.fillText(journal, 60, 70); x.fillRect(60, 88, W - 120, 3);   // journal: false = no header line (2026-11-14)
      x.fillStyle = INK; x.font = `900 56px ${F}`; const words = title.split(' '); let line = '', yy = 160; for (const wd of words) { const tt = line ? line + ' ' + wd : wd; if (x.measureText(tt).width > W - 120) { x.fillText(line, 60, yy); line = wd; yy += 64; } else line = tt; } x.fillText(line, 60, yy);
      x.fillStyle = '#5a5268'; x.font = `bold 34px ${F}`; x.fillText(authors + ', ' + year, 60, yy + 62);
      x.fillStyle = '#cfc8d6'; for (let i = 0; i < 6; i++) x.fillRect(60, yy + 110 + i * 34, W - 120 - (i === 5 ? 260 : (i * 37) % 90), 14);
      const ty = yy + 340; x.fillStyle = INK; x.font = `900 32px ${F}`; x.fillText('RING SPEND', 70, ty); x.textAlign = 'right'; x.fillText('DIVORCE RISK', W - 70, ty); x.textAlign = 'left'; x.fillRect(60, ty + 18, W - 120, 4);
      rows.forEach(([a, b], i) => { const ry = ty + 80 + i * 74; x.font = `bold 40px ${F}`; x.fillStyle = INK; x.fillText(a, 70, ry); x.textAlign = 'right'; x.fillStyle = i === 1 ? '#d5322c' : INK; x.fillText(b, W - 70, ry); x.textAlign = 'left'; x.fillStyle = '#e3dccc'; x.fillRect(60, ry + 26, W - 120, 2); });
      x.fillStyle = '#cfc8d6'; for (let i = 0; i < 5; i++) x.fillRect(60, ty + 80 + rows.length * 74 + 30 + i * 34, W - 120 - (i * 53) % 120, 14);
      if (blurRow != null && rows[blurRow]) {   // the one line he skipped: smeared out
        const ry = ty + 80 + blurRow * 74; ROWY.set(key, ry); const c = document.createElement('canvas'); c.width = W; c.height = 90; const cx = c.getContext('2d'); cx.fillStyle = '#fbf8f1'; cx.fillRect(0, 0, W, 90);
        cx.font = `bold 40px ${F}`; cx.fillStyle = INK; cx.fillText(rows[blurRow][0], 70, 55); cx.textAlign = 'right'; cx.fillText(rows[blurRow][1], W - 70, 55);
        x.fillStyle = '#fbf8f1'; x.fillRect(50, ry - 50, W - 100, 82); x.save(); x.filter = 'blur(11px)'; x.drawImage(c, 0, ry - 55); x.restore();
        x.fillStyle = 'rgba(120,110,140,.25)'; x.fillRect(56, ry - 40, W - 112, 58);
      }
    }, { key });
    const page = group(g, { rz: tilt });
    put(page, G.box(w + .012, h + .012, .006), toon(0xe8e0d0), { z: -.004 });
    put(page, G.plane(w, h), toon(0xffffff, { map: t }), { z: .0005, noInk: true });
    if (magnifier) {   // the magnifier hovering over the blurred row, drifting on it
      const ry = ROWY.has(key) ? (.5 - (ROWY.get(key) - 12) / H) * h : 0, mg = group(page, { x: -w * .12, y: ry, z: .05 });
      put(mg, G.torus(w * .13, w * .016, 40), toonGloss(0xd9a83a, { cut: .9 }), {});
      const lens = put(mg, G.cyl(w * .125, w * .125, .004, 40), toonGloss(0xdff2ff, { transparent: true, opacity: .28, cut: .88, gloss: 1.3, depthWrite: false }), { rx: Math.PI / 2, noInk: true }); lens.renderOrder = 3;
      put(mg, G.box(w * .07, w * .016, .002), glow(0xffffff), { x: -w * .05, y: w * .06, z: .004, rz: .6, noInk: true, shadow: false });
      const hd = group(mg, { rz: -.75 }); put(hd, G.cyl(w * .022, w * .026, w * .3, 12), toonGloss(0x3a2418, { cut: .9 }), { y: -w * .28 }); put(hd, G.cyl(w * .03, w * .03, w * .03, 12), toonGloss(0xd9a83a), { y: -w * .14 });
      g.userData.update = (sec) => { mg.position.x = -w * .12 + Math.sin(sec * 1.4) * w * .1; mg.position.y = ry + Math.sin(sec * 2.3) * w * .02; mg.rotation.z = Math.sin(sec * 1.1) * .08; };
      g.userData.update(0);
    }
    return g;
  } });

// ---------- a glowing neon sign face (GAS & SNACKS), used by storefront gas: true ----------
const neonCache = new Map();
/** A dark sign box face with neon lettering: lines [[text, colour], ...]. Returns a cached CanvasTexture (W x H px). */
export function neonSignTex(lines = [['GAS &', '#ff8a2a'], ['SNACKS', '#ffd34a']], W = 1024, H = 512) {
  const key = JSON.stringify(lines) + W + H; if (neonCache.has(key)) return neonCache.get(key);
  const t = ctex(W, H, (x) => {
    x.fillStyle = '#16123a'; rr(x, 10, 10, W - 20, H - 20, 40); x.fill(); x.lineWidth = 16; x.strokeStyle = '#ff9a3a'; x.stroke(); x.lineWidth = 6; x.strokeStyle = '#fff1d6'; x.stroke();
    const n = lines.length, lh = (H - 80) / n;
    lines.forEach(([text, col], i) => { const cy = 40 + lh * (i + .5), px = Math.min(lh * .78, (W - 120) / Math.max(1, text.length) * 1.75);
      x.save(); x.font = `900 ${px}px ${F}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
      x.shadowColor = col; x.shadowBlur = px * .6; x.fillStyle = col; x.fillText(text, W / 2, cy); x.shadowBlur = px * .25; x.fillText(text, W / 2, cy);
      x.shadowBlur = 0; x.lineWidth = px * .045; x.strokeStyle = '#fff6e6'; x.strokeText(text, W / 2, cy); x.restore(); });
  }, { key: 'neon' + key });
  neonCache.set(key, t); return t;
}
