// Episode player: turns an episode file (a list of shots that name library assets) into frames.
// Pure function of the frame number, so frames can render in any order, in parallel, or resume.
import * as L from '../engine/index.js';
import {resolveTiming, captionAt, chunkAt} from './timing.mjs';
import { drawPingOverlay, drawPingTag } from '../engine/props/n06-ping.js';   // N-06 (2026-11-18, off by default): shot.ping (the card overlay) and shot.pingTag (the compact tag on a world point)
import { drawWrappedTurkeyIcon } from '../engine/props/turkey-screens.js';   // The Turkey rewrite (2026-11-22, off by default): texts[].icon 'wrapped-turkey'
const { THREE } = L;

const TRANSITION_FRAMES = 7;

export async function loadEpisode(path, opts = {}) {
  const ep = await import(path);
  // sets that declare preload (the realistic sets, 2026-11-23) load their models and textures before the first frame; no other set has one
  for (const n of new Set(ep.SHOTS.map((s) => s.set).filter(Boolean))) { const sp = L.find(n); if (sp?.preload) await sp.preload(); }
  // opts.fps (render.py --fps, 2026-12-07, off by default): render at another frame rate than META.fps. The voice mix cuts shots on
  // META.fps frames, so each shot keeps exactly round(sec * META.fps) of those frames (60 fps = each 30 fps frame split in two) and the
  // picture stays in sync with voice/mix.wav. meta.timebase is then META.fps; everything keyed in frames is converted (see FU below).
  const base = ep.META.fps || 30, fps = opts.fps || base; let start = 0;
  if (fps !== base && (fps / base) % 1) throw new Error(`--fps ${fps} must be a whole multiple of META.fps ${base}`);
  // voice/built.json (written by tools/voice.py) makes shot lengths, captions and mouths follow the real audio
  let built = null; try { const r = await fetch(path.replace(/[^/]+$/, 'voice/built.json'), { cache: 'no-store' }); if (r.ok) built = await r.json(); } catch (e) { /* not voiced yet */ }
  if (built && built.shots.length !== ep.SHOTS.length) built = null;
  // from (2026-12-14, trial-d-mini, off by default): shot.from = a shot second; the shot plays from that second to its end and the frames
  // before it are skipped (a window of a longer shot, cut on one of its camera cuts). The shot clock is unchanged (every key, cut and
  // line keeps its shot seconds): n is the visible frame count, skip the frames left out, N the full count. Without it nothing changes.
  const shots = ep.SHOTS.map((s0, i) => { const s = withVoice(s0, built?.shots[i]); const n = fps === base ? Math.round(s.sec * fps) : Math.round(s.sec * base) * (fps / base);
    const skip = s.from ? Math.min(n - 1, Math.max(0, Math.ceil(s.from * fps - 1e-6))) : 0;
    const o = { ...s, i, start, n: n - skip, ...(skip ? { skip, N: n } : {}) }; start += n - skip; return o; });
  // carryLine (The Turkey remake, 2026-11-22, off by default): a line-less shot right after a shot whose last take runs past its end (the
  // voice shot's negative hold) picks that take up: its captions, speaker tag and mouth continue on this shot's clock, so one take can be
  // split across a cut (Nora's "Dad, he can't / breathe in there!" over the rain reaction cut). The audio is already placed by voice.py.
  for (const o of shots) if (o.carryLine && o.i > 0 && !o.lines?.length) {
    const p = shots[o.i - 1], ps = p.n / fps, tail = (p.talk || []).filter((l) => l.start + l.dur > ps).map((l) => ({ ...l, start: l.start - ps }));
    if (tail.length) { o.talk = tail; o.caption = tail.map((l) => l.words.map((w) => w[0]).join(' ')).join(' '); o.words = tail.flatMap((l) => l.words.map(([w, t]) => [w, l.start + t])); }
  }
  const meta = { fps, w: 1080, h: 1920, ...ep.META }; if (fps !== base) { meta.fps = fps; meta.timebase = base; }
  return { meta, shots, total: start };
}

/** A shot with `lines: [{who, text}]` gets its length, caption words and talk track from the voice.
 *  Before the voice exists (or if the text changed since), lengths are estimated from the text so stills still work. */
function withVoice(s, b) {
  if (!s.lines?.length) return s;
  const same = b && b.lines.length === s.lines.length && b.lines.every((l, k) => l.words.map((w) => w[0]).join(' ') === s.lines[k].text.split(/\s+/).join(' '));
  if (s.cues && (!same || !b.cues)) throw new Error('Voice cues need a current voice build. Run tools/voice.py.');
  let talk, sec;
  if (same) { talk = b.lines.map((l, k) => ({ ...l, expr: s.lines[k].expr, ...(s.lines[k].capSolo ? { capSolo: true } : {}), ...(s.lines[k].capBreaks ? { capBreaks: s.lines[k].capBreaks } : {}), ...(s.lines[k].think ? { think: true } : {}), ...(s.lines[k].lipsync ? { lipsync: s.lines[k].lipsync } : {}), ...(s.lines[k].tag ? { tag: true } : {}), ...(s.lines[k].stress ? { stress: s.lines[k].stress } : {}) })); sec = b.sec; }   // think (Ep 3 v2): a line he only thinks; lipsync: see the cast loop
  else {
    let t = s.lead ?? .12; talk = s.lines.map((l) => { const ws = l.text.split(/\s+/), dur = .0652 * l.text.replace(/[^A-Za-z0-9]/g, '').length + .567;
      const o = { who: l.who, start: t, dur, expr: l.expr, ...(l.think ? { think: true } : {}), ...(l.lipsync ? { lipsync: l.lipsync } : {}), ...(l.tag ? { tag: true } : {}), ...(l.stress ? { stress: l.stress } : {}), words: ws.map((w, k) => [w, k / ws.length * dur * .92]) }; t += dur + (l.pauseAfter ?? .16); return o; });
    sec = Math.max(t + .12, s.minSec || 0);
  }
  return { ...resolveTiming(s, b?.cues || {}), sec, talk, caption: s.lines.map((l) => l.text).join(' '), words: talk.flatMap((l) => l.words.map(([w, t]) => [w, l.start + t])) };
}

function resolveCam(c, set) { if (!c) return set.cameras.main; if (typeof c === 'string') return set.cameras[c] || set.cameras.main; return { ...set.cameras.main, ...c }; }
function resolveAt(a, set) { if (!a) return [0, 0, 0]; if (typeof a === 'string') return set.spots[a] || [0, 0, 0]; return a; }

