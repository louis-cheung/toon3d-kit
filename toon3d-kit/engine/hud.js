// 2D overlays drawn by template/player.js on top of the finished frame (after the grade, so they stay full brightness and crisp).
// Rich System Ep 3 ("Every Lie Pays", 2026-11-14): the LIES counter under the NET WORTH corner, the gold money pops over a head,
// and the slot-machine JACKPOT burst. Everything is a pure function of the shot clock. Sizes are in px at 1080 wide.
import { ease, clamp01 } from './core.js';

const INK = '#1d1324';
const back = (t) => ease.back(clamp01(t));
const out3 = (t) => 1 - Math.pow(1 - clamp01(t), 3);

/** The value of a counter at `sec`: steps [{at, value}] tick, roll {from, to, at: [t0, t1]} counts. Returns [value, pop 0..1]. */
function counterAt(c, sec) {
  let v = c.value, pop = 0;
  if (c.steps) { const p = c.steps.filter((q) => sec >= q.at).pop(); if (p) { v = p.value; pop = Math.max(0, 1 - (sec - p.at) / .25); } }
  if (c.roll && sec >= c.roll.at[0]) { const q = clamp01((sec - c.roll.at[0]) / Math.max(.001, c.roll.at[1] - c.roll.at[0])); v = Math.round(c.roll.from + (c.roll.to - c.roll.from) * (1 - Math.pow(1 - q, 2)));
    pop = q < 1 ? .35 + .35 * Math.abs(Math.sin(sec * 30)) : Math.max(0, 1 - (sec - c.roll.at[1]) / .25); }
  return [v, pop];
}

/** LIES row under the NET WORTH box. Called inside drawCorner's transform (the box's own space: 330 x 116 at 0,0).
 *  lies: { value, steps: [{at, value}], roll: {from, to, at: [t0, t1]}, label ('LIES'), color ('#ff5a7a') } */
export function drawLiesRow(ctx, lies, sec) {
  const [v, pop] = counterAt(lies, sec), col = lies.color || '#ff5a7a', s = 1 + .16 * pop;
  ctx.save(); ctx.translate(0, 128);
  ctx.translate(125, 42); ctx.scale(s, s); ctx.translate(-125, -42);
  if (pop > 0) { ctx.save(); ctx.shadowColor = 'rgba(255,90,122,.9)'; ctx.shadowBlur = 30 * pop; ctx.fillStyle = 'rgba(255,90,122,.45)'; ctx.beginPath(); ctx.roundRect(0, 0, 250, 84, 20); ctx.fill(); ctx.restore(); }
  ctx.fillStyle = 'rgba(42,10,28,.88)'; ctx.beginPath(); ctx.roundRect(0, 0, 250, 84, 20); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = col; ctx.stroke();
  ctx.fillStyle = col; ctx.font = 'bold 30px Helvetica, Arial'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(lies.label || 'LIES', 22, 44);
  ctx.fillStyle = '#ffffff'; ctx.font = '900 54px Helvetica, Arial'; ctx.textAlign = 'right'; ctx.fillText(String(v), 232, 46, 120);
  ctx.restore();
}

/** Gold text with a thick ink outline, a lighter top and a white glint. */
function goldText(ctx, text, px, stroke = .16) {
  ctx.font = `900 ${px}px Helvetica, Arial`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.lineWidth = px * stroke * 2; ctx.strokeStyle = INK; ctx.strokeText(text, 0, 0);
  const g = ctx.createLinearGradient(0, -px * .5, 0, px * .5); g.addColorStop(0, '#fff6b8'); g.addColorStop(.45, '#ffd23a'); g.addColorStop(.55, '#f2b01e'); g.addColorStop(1, '#c97a10');
  ctx.fillStyle = g; ctx.fillText(text, 0, 0);
  ctx.lineWidth = px * .035; ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.strokeText(text, 0, -px * .03);
}
function star4(ctx, x, y, r, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r * .28, y - r * .28); ctx.lineTo(x + r, y); ctx.lineTo(x + r * .28, y + r * .28); ctx.lineTo(x, y + r); ctx.lineTo(x - r * .28, y + r * .28); ctx.lineTo(x - r, y); ctx.lineTo(x - r * .28, y - r * .28); ctx.closePath(); ctx.fill(); }

/** Money pops: shot.pops = [{ at, text: '+$10,000', size: 1 | 2 | 3, label: 'BIG LIE', cast: i, dx, dy, x, y, life }].
 *  size 1 small gold (font 96), 2 twice the size with a label pill, 3 the biggest with a sunburst. cast: anchored over that
 *  character's head (anchor(i) gives its screen px); else x, y as fractions of the frame. dx, dy: px offsets. life: seconds on screen (1.15). */
export function drawPops(ctx, pops, sec, meta, anchor) {
  if (!pops) return; const W = meta.w / 1080;
  for (const p of pops) {
    const life = p.life ?? 1.15, age = sec - p.at; if (age < 0 || age > life) continue;
    let ax, ay; const a = p.cast != null && anchor ? anchor(p.cast) : null;
    if (a) { ax = a[0] / W; ay = a[1] / W; } else { ax = (p.x ?? .5) * 1080; ay = (p.y ?? .3) * meta.h / W; }
    ax += p.dx || 0; ay += p.dy || 0;
    const sz = p.size || 1, px = [0, 96, 150, 196][Math.min(3, sz)];
    ctx.save(); ctx.font = `900 ${px}px Helvetica, Arial`; const half = ctx.measureText(p.text).width / 2 + px * .2; ctx.restore();
    ax = Math.max(half + 20, Math.min(1080 - 140 - half, ax));   // the whole word inside the frame and clear of the right 140 px
    ay = Math.max(170 + 60 * sz + (p.label ? px * .9 : 0), ay);
    const k = back(age / .2), fade = clamp01((life - age) / .25), rise = 70 * out3(age / life);
    ctx.save(); ctx.scale(W, W); ctx.translate(ax, ay - rise);
    if (sz >= 3) { ctx.save(); ctx.rotate(age * .8); ctx.globalAlpha = .55 * fade * clamp01(age / .15); for (let i = 0; i < 14; i++) { ctx.rotate(Math.PI / 7); ctx.fillStyle = i % 2 ? '#ffd23a' : '#ff9a2a'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-60, -520); ctx.lineTo(60, -520); ctx.closePath(); ctx.fill(); } ctx.restore(); }
    ctx.globalAlpha = fade; const sc = .3 + .7 * k; ctx.scale(sc, sc); ctx.rotate((p.rot ?? -.06) * (1 - k * .5));
    // burst ring and sparkles on the pop
    if (age < .45) { const q = age / .45; ctx.save(); ctx.globalAlpha = fade * (1 - q); ctx.strokeStyle = '#fff3a0'; ctx.lineWidth = 12 * (1 - q) + 2; ctx.beginPath(); ctx.ellipse(0, 0, px * (1.4 + 1.6 * q), px * (.7 + .8 * q), 0, 0, 7); ctx.stroke();
      for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4 + .4, r = px * (1.2 + 1.8 * q); star4(ctx, Math.cos(an) * r * 1.3, Math.sin(an) * r * .6, px * .22 * (1 - q), i % 2 ? '#ffffff' : '#ffe36a'); } ctx.restore(); }
    goldText(ctx, p.text, px);
    if (p.label) { ctx.save(); ctx.translate(0, -px * .92); ctx.rotate(.05); const lp = Math.round(px * .38); ctx.font = `900 ${lp}px Helvetica, Arial`; const tw = ctx.measureText(p.label).width + lp * 1.1;
      ctx.fillStyle = '#e2283f'; ctx.beginPath(); ctx.roundRect(-tw / 2, -lp * .72, tw, lp * 1.44, lp * .4); ctx.fill(); ctx.lineWidth = lp * .16; ctx.strokeStyle = INK; ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(p.label, 0, lp * .05); ctx.restore(); }
    ctx.restore();
  }
}

/** The slot-machine JACKPOT: jackpot = { at, spin (1.1 s of reels), title ('JACKPOT'), amount ('+$1,000,000'), until (sec it flies off up to the
 *  corner; omit = stays), symbols (['7','7','7']), y (cabinet centre as a fraction of the height, .43), scale (cabinet size, 1) }. A gold cabinet slams in over the middle of the frame with three spinning reels and
 *  chasing bulbs; the reels stop one by one; on the last a white flash, a rotating sunburst fills the frame, JACKPOT and the amount
 *  burst out with coins flying. */
export function drawJackpot(ctx, jp, sec, meta) {
  if (!jp) return; const t = sec - jp.at; if (t < 0) return; const W = meta.w / 1080, H = meta.h / W, spin = jp.spin ?? 1.1;
  const until = jp.until ?? 1e9, gone = clamp01((sec - until) / .35); if (gone >= 1) return;
  const won = t >= spin, tw = t - spin, cx = 540, cy = H * (jp.y ?? .43), JS = jp.scale ?? 1;   // y / scale (Ep 3 v2, 2026-11-15, default .43 / 1): where the cabinet sits and how big
  ctx.save(); ctx.scale(W, W);
  // the sunburst behind everything, after the win
  if (won) { ctx.save(); ctx.globalAlpha = .5 * clamp01(tw / .2) * (1 - gone); ctx.translate(cx, cy); ctx.rotate(tw * .6); for (let i = 0; i < 18; i++) { ctx.rotate(Math.PI / 9); ctx.fillStyle = i % 2 ? '#ffd23a' : '#ff8a1e'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-170, -1500); ctx.lineTo(170, -1500); ctx.closePath(); ctx.fill(); } ctx.restore(); }
  // the cabinet: slams in from big; flies off up-left toward the corner at `until`
  const slam = clamp01(t / .16), s0 = 1.7 - .7 * out3(slam), fly = out3(gone);
  ctx.save(); ctx.translate(cx + (220 - cx) * fly, cy + (250 - cy) * fly); const sc = s0 * (1 - .8 * fly) * JS; ctx.scale(sc, sc); ctx.globalAlpha = clamp01(t / .08) * (1 - gone);
  const bw = 900, bh = 400;
  ctx.fillStyle = '#7a1630'; ctx.beginPath(); ctx.roundRect(-bw / 2 - 30, -bh / 2 - 30, bw + 60, bh + 60, 60); ctx.fill(); ctx.lineWidth = 16; ctx.strokeStyle = INK; ctx.stroke();
  const gg = ctx.createLinearGradient(0, -bh / 2, 0, bh / 2); gg.addColorStop(0, '#fff2a0'); gg.addColorStop(.5, '#f2b01e'); gg.addColorStop(1, '#b8700e');
  ctx.lineWidth = 22; ctx.strokeStyle = gg; ctx.beginPath(); ctx.roundRect(-bw / 2 - 8, -bh / 2 - 8, bw + 16, bh + 16, 44); ctx.stroke();
  // chasing bulbs round the frame
  const nb = 26; for (let i = 0; i < nb; i++) { const u = i / nb, per = 2 * (bw + bh), d = u * per; let bx, by;
    if (d < bw) { bx = -bw / 2 + d; by = -bh / 2 - 30; } else if (d < bw + bh) { bx = bw / 2 + 30; by = -bh / 2 + (d - bw); } else if (d < 2 * bw + bh) { bx = bw / 2 - (d - bw - bh); by = bh / 2 + 30; } else { bx = -bw / 2 - 30; by = bh / 2 - (d - 2 * bw - bh); }
    const on = (Math.floor(t * (won ? 14 : 9)) + i) % 3 === 0; ctx.fillStyle = on ? '#ffffff' : '#ffcf4a'; ctx.beginPath(); ctx.arc(bx, by, on ? 13 : 10, 0, 7); ctx.fill(); if (on) { ctx.fillStyle = 'rgba(255,240,180,.4)'; ctx.beginPath(); ctx.arc(bx, by, 26, 0, 7); ctx.fill(); } }
  // three reels
  const SYM = ['7', '$', '♦', 'BAR', '🍒', '$', '7', '♣'], target = jp.symbols || ['7', '7', '7'];
  for (let r = 0; r < 3; r++) {
    const rx = -bw / 2 + 30 + r * (bw - 60) / 3, rw = (bw - 60) / 3 - 20, stopAt = spin * (.55 + .225 * r), stopped = t >= stopAt;
    ctx.save(); ctx.beginPath(); ctx.roundRect(rx, -bh / 2 + 30, rw, bh - 60, 24); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.clip();
    const sh = 150; let off;
    if (stopped) { const q = clamp01((t - stopAt) / .18); off = -Math.sin(q * Math.PI) * 26 * (1 - q); }
    else off = ((t * 2600 + r * 300) % sh);
    const center = rx + rw / 2;
    if (stopped) { reelSym(ctx, target[r], center, off, won); reelSym(ctx, SYM[(r + 3) % SYM.length], center, off - sh, false, .5); reelSym(ctx, SYM[(r + 5) % SYM.length], center, off + sh, false, .5); }
    else { ctx.globalAlpha = .85; for (let j = -2; j <= 2; j++) reelSym(ctx, SYM[(j + 8 + Math.floor(t * 17 + r * 3)) % SYM.length], center, off + j * sh - sh / 2, false, .9, true); ctx.globalAlpha = 1; }
    const sg = ctx.createLinearGradient(0, -bh / 2 + 30, 0, bh / 2 - 30); sg.addColorStop(0, 'rgba(60,20,40,.45)'); sg.addColorStop(.25, 'rgba(60,20,40,0)'); sg.addColorStop(.75, 'rgba(60,20,40,0)'); sg.addColorStop(1, 'rgba(60,20,40,.45)'); ctx.fillStyle = sg; ctx.fillRect(rx, -bh / 2, rw, bh);
    ctx.restore(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.beginPath(); ctx.roundRect(rx, -bh / 2 + 30, rw, bh - 60, 24); ctx.stroke();
  }
  if (won) { const q = clamp01(tw / .5); ctx.strokeStyle = `rgba(255,60,90,${.9 * (1 - q * .4)})`; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-bw / 2 + 20, 0); ctx.lineTo(bw / 2 - 20, 0); ctx.stroke(); }
  // JACKPOT over the cabinet, the amount under it
  if (won) {
    const k1 = back(tw / .22), k2 = back((tw - .12) / .25), wob = Math.sin(tw * 9) * .03;
    ctx.save(); ctx.translate(0, -bh / 2 - 175); ctx.scale(.2 + .8 * k1 + wob, .2 + .8 * k1 - wob); ctx.rotate(-.04); goldText(ctx, jp.title || 'JACKPOT', 190, .12); ctx.restore();
    if (tw > .12) { ctx.save(); ctx.translate(0, bh / 2 + 165); ctx.scale(.2 + .8 * k2, .2 + .8 * k2); goldText(ctx, jp.amount || '+$1,000,000', 150, .13); ctx.restore(); }
  }
  ctx.restore();
  // coins flying out, and a white flash on the win
  if (won && !gone) {
    for (let i = 0; i < 34; i++) { const an = i * 2.399 + (i % 3) * .2, sp = 900 + (i * 137 % 700), q = tw * (.9 + (i % 5) * .08); if (q > 2.2) continue;
      const x = cx + Math.cos(an) * sp * q, y = cy + Math.sin(an) * sp * q * .8 + 900 * q * q; if (y > H + 80) continue;
      ctx.save(); ctx.translate(x, y); ctx.scale(Math.abs(Math.cos(tw * 9 + i)) * .9 + .1, 1); ctx.fillStyle = '#ffd23a'; ctx.beginPath(); ctx.arc(0, 0, 30, 0, 7); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      ctx.fillStyle = '#c97a10'; ctx.font = '900 34px Helvetica, Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('$', 0, 2); ctx.restore(); }
    if (tw < .2) { ctx.fillStyle = `rgba(255,255,240,${.85 * (1 - tw / .2)})`; ctx.fillRect(0, 0, 1080, H); }
  }
  ctx.restore();
}
function reelSym(ctx, s, x, y, glowOn, scale = 1, blur = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale * (blur ? 1.35 : 1));
  if (glowOn) { ctx.shadowColor = 'rgba(255,60,90,.9)'; ctx.shadowBlur = 30; }
  if (s === '7') { ctx.font = '900 150px Helvetica, Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 16; ctx.strokeStyle = INK; ctx.strokeText('7', 0, 6); ctx.fillStyle = '#e2283f'; ctx.fillText('7', 0, 6); ctx.lineWidth = 5; ctx.strokeStyle = '#ffd23a'; ctx.strokeText('7', 0, 6); }
  else if (s === '$') { ctx.font = '900 130px Helvetica, Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.strokeText('$', 0, 6); ctx.fillStyle = '#2fae5a'; ctx.fillText('$', 0, 6); }
  else if (s === 'BAR') { ctx.fillStyle = INK; ctx.fillRect(-80, -34, 160, 68); ctx.fillStyle = '#ffffff'; ctx.font = '900 54px Helvetica, Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('BAR', 0, 3); }
  else { ctx.font = '900 110px Helvetica, Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = s === '♦' ? '#3a7be0' : s === '♣' ? '#2a8a4a' : '#e2283f'; ctx.fillText(s, 0, 6); }
  ctx.restore();
}

/** The thought-bubble icon (Rich System Ep 3 v2, 2026-11-15): a small white comic cloud with an ink outline beside a head while that
 *  character only THINKS a line (line.think in the episode; the player calls this, nothing changes for other lines). Two little puffs
 *  trail down toward the head, three dots pulse inside (or glyph: '$', '!', any short text). It pops in at the line's start, bobs, and
 *  pops out at its end. head = [x, y] screen px of the top of the head; o = shot.thinkIcon: { side (1 = screen right of the head, -1 left),
 *  dx, dy (px at 1080 wide), size (1 = about 150 px wide), glyph, color (the dots, ink) }. age = seconds into the line, left = seconds to its end. */
export function drawThink(ctx, head, age, left, meta, o = {}) {
  if (!head) return; const W = meta.w / 1080, sd = o.side ?? 1, sz = o.size ?? 1, H = meta.h / W;
  const k = back(age / .22) * clamp01(left / .14), bob = Math.sin(age * 4.2) * 6;
  let x = head[0] / W + sd * (o.dx ?? 150) * sz, y = head[1] / W + (o.dy ?? -50) * sz + bob;
  const R = 74 * sz; x = Math.max(R + 30, Math.min(1080 - 140 - R, x)); y = Math.max(170 + R, Math.min(H - 340 - R, y));
  const hx = head[0] / W, hy = head[1] / W + 30;
  ctx.save(); ctx.scale(W, W); ctx.globalAlpha = clamp01(age / .08) * clamp01(left / .1);
  // trail puffs from the head up to the cloud
  for (const [u, r] of [[.28, 11], [.55, 17]]) { const px = hx + (x - hx) * u, py = hy + (y - hy) * u; const kk = back((age - u * .1) / .2) * k;
    ctx.beginPath(); ctx.arc(px, py, r * sz * kk + .01, 0, 7); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 6 * sz; ctx.strokeStyle = INK; ctx.stroke(); }
  ctx.translate(x, y); ctx.scale(.2 + .8 * k, .2 + .8 * k); ctx.rotate(-.05 * sd);
  const B = [[-.52, .08, .42], [-.22, -.3, .46], [.22, -.32, .48], [.55, -.02, .42], [.32, .3, .4], [-.2, .32, .42]];
  ctx.fillStyle = INK; for (const [bx, by, br] of B) { ctx.beginPath(); ctx.arc(bx * R * 1.15, by * R, br * R + 7, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#ffffff'; for (const [bx, by, br] of B) { ctx.beginPath(); ctx.arc(bx * R * 1.15, by * R, br * R, 0, 7); ctx.fill(); }
  ctx.fillStyle = 'rgba(200,205,235,.55)'; ctx.beginPath(); ctx.ellipse(0, R * .3, R * .7, R * .16, 0, 0, Math.PI); ctx.fill();   // a soft drawn shade under the cloud
  if (o.glyph) { ctx.font = `900 ${Math.round(R * .95)}px Helvetica, Arial`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.strokeText(o.glyph, 0, 4); ctx.fillStyle = o.color || '#ffc93a'; ctx.fillText(o.glyph, 0, 4); }
  else for (let i = 0; i < 3; i++) { const ph = clamp01(Math.sin(age * 7 - i * .9) * .5 + .5); ctx.beginPath(); ctx.arc((i - 1) * R * .38, -R * .02 - ph * 7, R * (.1 + .03 * ph), 0, 7); ctx.fillStyle = o.color || INK; ctx.fill(); }
  ctx.restore();
}
