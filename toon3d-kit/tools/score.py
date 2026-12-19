"""Make a music bed from code (no samples, no licences). Deterministic: same mood + seed = same file.

  .venv/bin/python tools/score.py episodes/<slug>/audio/bed.wav --mood night
  .venv/bin/python tools/score.py out.wav --mood palace --bpm 80 --bars 8 --seed 3
  .venv/bin/python tools/score.py --list

Moods. The house palette since 2026-11-15 (Louis: "like Mozart ... the old classic music vibes" + "a happier one ... flute"):
  classical  Mozart-like: piano or violins or clarinet on the tune over an Alberti bass, F major, 104 bpm. The default.
  happy      flute on the tune, pizzicato oom-pah, a clarinet a third under, a soft violin pad, glockenspiel on cadences.
  sad        felt piano in D minor, slow, a low bowed string. Only when the story itself is sad.
  calm       sparse felt piano (Minecraft-like). Louis found it "a little too sad" for the default; kept for quiet beats.
Older moods, kept for old episodes:
  night   soft late-night keys, round bass, brushed hats.   Texting, bedrooms, quiet irony. (Case 01's bed.)
  playful  bouncy plucks and a walking bass, major key.       Schemes, flirting, things going well.
  tense    low pulse and a minor pad, sparse.                 A plan about to fail, the wait before a payoff.
  march    kick and snare, plucked bass, brass pad.           History, armies, a crowd doing one stupid thing.
  palace   five-note plucked melody over a drone.             Palace drama, idiom stories, old-China settings.
  low      a lonely minor-key keyboard waltz (3/4), small.     Rock bottom played for laughs: a sad-clown waltz.
                                                              Makes a bad day funnier; never cheerful, never dramatic.

For a bed that changes mood with the story (sad opening, silence, then a lift), build one file from timed
sections with tools/bed.py instead of looping one mood under the whole episode.

The file loops cleanly (notes that ring past the end wrap to the start). Point the episode at it with
META.music = { file: 'audio/bed.wav' }. With META.mix set, tools/voice.py puts it at a fixed level under the voice,
so the loudness of this file does not matter. The twist still gets `musicOff: true` on its shot plus a `sting`.
"""
import argparse, pathlib
import numpy as np
import soundfile as sf

SR = 48000
hz = lambda m: 440 * 2 ** ((m - 69) / 12)


def lowpass(x, cutoff):
    """Brick-ish low-pass in the frequency domain (fast, and a loop stays a loop)."""
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 / np.sqrt(1 + (f / cutoff) ** 6); return np.fft.irfft(X, len(x))


class Loop:
    def __init__(self, bpm, bars, seed, meter=4):
        # meter: beats per bar (4; the waltz is 3). wrap: notes ringing past the end wrap to the start (a clean loop);
        # tools/bed.py turns it off and renders one long take instead.
        self.beat = 60 / bpm; self.meter = meter; self.n = int(round(bars * meter * self.beat * SR)); self.x = np.zeros(self.n); self.rng = np.random.default_rng(seed); self.wrap = True

    def add(self, sound, at_beats, gain=1.0):
        i = int(at_beats * self.beat * SR)
        if not self.wrap:
            i = max(0, i); m = max(0, min(len(sound), self.n - i)); self.x[i:i + m] += sound[:m] * gain; return
        i %= self.n; idx = (i + np.arange(len(sound))) % self.n; np.add.at(self.x, idx, sound * gain)

    def t(self, beats): return np.arange(int(beats * self.beat * SR)) / SR

    # ---- instruments (each returns a mono array) ----
    def keys(self, m, beats):
        t = self.t(beats); f = hz(m); return (np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t) + .12 * np.sin(6 * np.pi * f * t)) * np.exp(-t * 1.6) * (1 + .15 * np.sin(2 * np.pi * 5 * t)) * np.minimum(1, t / .004)

    def bass(self, m, beats):
        t = self.t(beats); f = hz(m); return (np.sin(2 * np.pi * f * t) + .2 * np.sin(4 * np.pi * f * t)) * np.minimum(1, t / .01) * np.exp(-t * 2.2)

    def bell(self, m, beats):
        t = self.t(beats); f = hz(m); return (np.sin(2 * np.pi * f * t) + .25 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6)) * np.exp(-t * 3) * np.minimum(1, t / .002)

    def pluck(self, m, beats, bright=6):
        t = self.t(beats); f = hz(m); x = sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (2.5 + k * bright * .5)) / k for k in range(1, 8)); return x * np.minimum(1, t / .002)

    def pad(self, m, beats, cutoff=1400):
        t = self.t(beats); f = hz(m); x = sum(2 * ((f * d * t) % 1) - 1 for d in (1, 1.006, .994, 2.003)) / 4
        return lowpass(x, cutoff) * np.minimum(1, t / (.25 * beats * self.beat)) * np.minimum(1, (t[-1] - t) / (.2 * beats * self.beat) + 1e-3)

    def kick(self):
        t = np.arange(int(.2 * SR)) / SR; return np.sin(2 * np.pi * np.cumsum(110 * np.exp(-t * 25) + 45) / SR) * np.exp(-t / .07) * np.minimum(1, t / .002)

    def snare(self):
        t = np.arange(int(.16 * SR)) / SR; n = self.rng.uniform(-1, 1, len(t)); return (n - lowpass(n, 1500)) * np.exp(-t / .045) * .8 + np.sin(2 * np.pi * 190 * t) * np.exp(-t / .03) * .5

    def hat(self):
        t = np.arange(int(.05 * SR)) / SR; n = self.rng.uniform(-1, 1, len(t)); return (n - lowpass(n, 6000)) * np.exp(-t / .015)


def night(L, bars):   # Am7 Fmaj7 G Em7, 84 bpm feel
    chords = [[57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65], [52, 55, 59, 62]]
    for b in range(bars):
        c = chords[b % 4]; t0 = b * 4
        for k, m in enumerate(c): L.add(L.keys(m, 4), t0 + k * .017, .16)
        for k, m in enumerate(c): L.add(L.keys(m + 12 if k % 2 else m, 1.4), t0 + 2.5 + k * .014, .07)
        for s, a in [(0, .5), (1.5, .3), (2, .4), (3.5, .25)]: L.add(L.bass(c[0] - 12, .9), t0 + s, a)
        for s in range(8): L.add(L.hat(), t0 + s / 2, .05 if s % 2 else .03)
        for s in (0, 2.5): L.add(L.kick(), t0 + s, .35)
    for m, st in [(76, .5), (79, 1.5), (81, 2.5), (79, 6), (76, 9.5), (74, 10.5), (72, 14.5), (74, 15.5), (76, 18.5), (79, 22), (77, 26.5), (76, 27.5)]:
        if st < bars * 4: L.add(L.bell(m, 2.2), st, .06)
    return 5200


def playful(L, bars):   # C Am F G, bouncing off-beat plucks
    chords = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]]
    for b in range(bars):
        c = chords[b % 4]; t0 = b * 4
        for s in range(4):
            L.add(L.bass(c[0] - 12 + (7 if s == 2 else 0), .5), t0 + s, .5)
            for m in c: L.add(L.pluck(m + 12, .5), t0 + s + .5, .12)
        for s in range(8): L.add(L.hat(), t0 + s / 2, .045 if s % 2 else .02)
        L.add(L.kick(), t0, .3); L.add(L.kick(), t0 + 2, .3)
        tune = [c[2] + 12, c[1] + 12, c[2] + 12, c[0] + 24] if b % 2 == 0 else [c[0] + 24, c[2] + 12, c[1] + 12, c[1] + 12]
        for k, m in enumerate(tune): L.add(L.bell(m, .9), t0 + [0, .75, 1.5, 2.5][k], .07)
    return 7000


def tense(L, bars):   # Dm, a heartbeat pulse and a pad that leans on the flat second
    for b in range(bars):
        t0 = b * 4; root = 38 + (1 if b % 4 == 3 else 0)
        for m in (root + 12, root + 19, root + 24 + 3): L.add(L.pad(m, 4, 900), t0, .1)
        for s in range(8): L.add(L.bass(root, .4), t0 + s / 2, .42 if s % 4 == 0 else .2)
        for s in (0, .5): L.add(L.kick(), t0 + s * .75, .3)
        if b % 2: L.add(L.bell(root + 36 + 3, 3), t0 + 2.5, .05)
        for s in range(16):
            if L.rng.random() < .35: L.add(L.hat(), t0 + s / 4, .02)
    return 3600


def march(L, bars):   # F major, kick on 1 and 3, snare roll into 2 and 4, brass pad
    chords = [[53, 57, 60], [58, 62, 65], [60, 64, 67], [53, 57, 60]]
    for b in range(bars):
        c = chords[b % 4]; t0 = b * 4
        for m in c: L.add(L.pad(m, 4, 1800), t0, .09)
        for s in range(4):
            L.add(L.pluck(c[0] - 12 if s % 2 == 0 else c[2] - 12, .9, 3), t0 + s, .5)
            if s % 2 == 0: L.add(L.kick(), t0 + s, .45)
            else: L.add(L.snare(), t0 + s, .22); L.add(L.snare(), t0 + s - .25, .09)
        for k, m in enumerate([c[0] + 12, c[1] + 12, c[2] + 12, c[1] + 12]): L.add(L.pluck(m, .5), t0 + k + .5, .1)
    return 6000


def palace(L, bars):   # D pentatonic (D E F# A B) over a low drone, plucked like a zither, with grace notes
    scale = [62, 64, 66, 69, 71, 74, 76, 78, 81]; r = L.rng
    for b in range(0, bars, 2): L.add(L.pad(38, 8, 500), b * 4, .1); L.add(L.pad(45, 8, 600), b * 4, .06)
    i = 4
    for b in range(bars):
        t0 = b * 4
        for s in [0, 1, 1.5, 2.5, 3] if b % 2 == 0 else [0, .5, 1.5, 3]:
            i = int(np.clip(i + r.choice([-2, -1, -1, 1, 1, 2]), 0, len(scale) - 1)); m = scale[i]
            if r.random() < .3: L.add(L.pluck(m + 2, .2, 9), t0 + s - .08, .07)       # quick slide in from above
            L.add(L.pluck(m, 2.5, 4), t0 + s, .2)
        L.add(L.bass(38 if b % 4 < 2 else 33, 3), t0, .35)
        if b % 4 == 3: [L.add(L.pluck(scale[k], 1.5, 5), t0 + 3 + k * .06, .07) for k in range(2, 8)]   # a strum up to close the phrase
        L.add(L.bell(86, 3), t0 + 2, .03)
    return 6500


def tail(x, ms=30):
    """Fade the last ms of a note so a short note never clicks off."""
    n = min(len(x), int(ms / 1000 * SR)); x = x.copy(); x[-n:] *= np.linspace(1, 0, n); return x


def low(L, bars):   # A minor, 3/4: oom on 1, a soft pah-pah on 2 and 3, a lonely detuned keyboard tune that droops at the end
    # A lament bass walking down (A G F E, then A G D E): the sad-clown waltz. Small: no drums, low and narrow, a little wobble.
    prog = [(45, [57, 60, 64]), (43, [57, 60, 64]), (41, [57, 60, 65]), (40, [56, 59, 62]),
            (45, [57, 60, 64]), (43, [57, 60, 64]), (38, [57, 62, 65]), (40, [56, 59, 62])]
    tune = [[(76, 0, 1.5), (74, 1.5, .5), (72, 2, 1)], [(71, 0, 2), (69, 2, 1)], [(72, 0, 1), (69, 1, 1), (65, 2, 1)], [(68, 0, 2.5), (64, 2.5, .5)],
            [(76, 0, 1), (77, 1, .5), (76, 1.5, .5), (74, 2, 1)], [(72, 0, 1.5), (71, 1.5, .5), (69, 2, 1)], [(77, 0, 1), (74, 1, 1), (71, 2, 1)],
            [(71, 0, 1), (70, 1, .34), (69, 1.34, .33), (68, 1.67, 1.33)]]   # the droop: a little chromatic slide down onto G#
    m3 = L.meter
    for b in range(bars):
        bass, ch = prog[b % 8]; t0 = b * m3
        L.add(tail(L.bass(bass, 1.1)), t0, .42)                                                        # oom
        for s in (1, 2):                                                                               # pah, pah (soft, short)
            for k, m in enumerate(ch): L.add(tail(L.keys(m, .55)), t0 + s + k * .012, .05 if s == 1 else .04)
        for m, st, ln in tune[b % 8]:
            sw = (L.rng.random() - .5) * .04                                                           # a little rubato
            L.add(tail(L.keys(m, ln + .6)), t0 + st + sw, .13)
            L.add(tail(L.keys(m + .14, ln + .6)), t0 + st + sw + .006, .06)                            # the out-of-tune double: honky-tonk, sad
        if b % 4 == 3: L.add(tail(L.bell(88, 1.4)), t0 + 2.5, .025)                                  # one tiny high plink to end each phrase
    return 3200


# ---------------------------------------------------------------------------------------------------------------------
# The house sound (Louis, 2026-11-15): "a Minecraft type of theme music, very calm" and "more sad music as well".
# Calm, sparse felt piano in the spirit of ambient game scores: slow, lots of space, simple slightly off-balance tunes,
# a soft synth pad that comes and goes, a big quiet room. Through-composed from a seed, so it never loops audibly and every
# episode gets its own piece in the same style. calm (F major) and sad (D minor) share their notes, so a crossfade between
# them stays in tune. No drums in either.
# ---------------------------------------------------------------------------------------------------------------------
_PIANO = {}


def piano(m, dur, vel=.45, bright=.6):
    """A soft felt-piano note: inharmonic partials, two detuned strings, a two-stage decay, a little hammer thump and a
    damper release `dur` seconds after the strike. Cached, because the tunes reuse their notes."""
    key = (m, round(dur * 4) / 4, round(vel * 20) / 20, bright)
    if key in _PIANO: return _PIANO[key]
    f0 = hz(m); n = int(min(dur + 1.4, 7.5) * SR); t = np.arange(n) / SR
    pitch = 2 ** ((m - 60) / 24); B = .00022 * 2 ** ((m - 60) / 18); x = np.zeros(n)
    for k in range(1, 15):
        fk = k * f0 * np.sqrt(1 + B * k * k)
        if fk > 7000: break
        a = k ** -1.1 * np.exp(-(k - 1) * (.36 - .2 * vel) * (1.5 - bright))
        env = .62 * np.exp(-t * (1.6 + .3 * k) * pitch) + .38 * np.exp(-t * (.28 + .1 * k) * pitch)
        x += a * env * (np.sin(2 * np.pi * fk * t) + .85 * np.sin(2 * np.pi * fk * 1.0008 * t + k))
    h = int(.025 * SR); nz = np.random.default_rng(m).uniform(-1, 1, h); nz = np.convolve(nz, np.ones(24) / 24, 'same')
    x[:h] += nz * np.exp(-np.arange(h) / (.005 * SR)) * 1.2 * vel
    off = int(dur * SR)
    if off < n: x[off:] *= np.exp(-np.arange(n - off) / (.22 * SR))
    x *= np.minimum(1, t / .004) * vel / 2.4
    x[-int(.03 * SR):] *= np.linspace(1, 0, int(.03 * SR))
    _PIANO[key] = x
    return x


def bowed(m, seconds, cutoff=1100):
    """A soft bowed low string (cello-ish) for the sad bed: two detuned saws, slow attack and release, a late vibrato."""
    t = np.arange(int(seconds * SR)) / SR
    f = hz(m) * (1 + .0035 * np.sin(2 * np.pi * 5.2 * t) * np.minimum(1, t / 1.2)); ph = np.cumsum(f) / SR
    x = (2 * (ph % 1) - 1) + .6 * (2 * ((ph * 1.004) % 1) - 1)
    env = np.minimum(1, t / .6) * np.minimum(1, (t[-1] - t) / .8 + 1e-3)
    return lowpass(x, cutoff) * env


def reverb(x, wet=.35, rt=3.0, seed=11):
    """A big soft room: convolution with a dark, exponentially decaying noise tail (a 25 ms pre-delay)."""
    n = int(rt * SR); t = np.arange(n) / SR; r = np.random.default_rng(seed)
    ir = lowpass(r.standard_normal(n), 3000) * np.exp(-6.9 * t / rt); ir[:int(.025 * SR)] = 0; ir /= np.sqrt(np.sum(ir ** 2))
    L = 1 << int(np.ceil(np.log2(len(x) + n)))
    y = np.fft.irfft(np.fft.rfft(x, L) * np.fft.rfft(ir, L), L)[:len(x)]
    return x * (1 - wet * .4) + y * wet


# chord = (bass note, three or four voiced tones, pitch-class swaps for the tune over it)
HOUSE = {
    'calm': dict(bpm=66, bright=.55, lo=65, hi=84, steps=[-2, -1, -1, 0, 1, 1, 2], scale=[0, 2, 4, 5, 7, 9, 10], tonic=5, wet=.34,
                 A=[(41, [57, 60, 64], {}), (40, [55, 60, 62], {}), (38, [53, 57, 60], {}), (46, [57, 62, 65], {})],
                 B=[(46, [57, 62, 65], {}), (45, [53, 60, 65], {}), (43, [58, 62, 65], {}), (48, [53, 55, 60], {})]),
    'sad': dict(bpm=56, bright=.45, lo=62, hi=79, steps=[-2, -1, -1, -1, 0, 1, 2], scale=[0, 2, 3, 5, 7, 8, 10], tonic=2, wet=.4,
                A=[(38, [53, 57, 62], {}), (46, [53, 58, 62], {}), (43, [55, 58, 62], {}), (45, [57, 61, 64], {0: 1})],
                B=[(48, [53, 57, 62], {}), (46, [57, 62, 65], {}), (43, [55, 58, 64], {}), (45, [57, 61, 64], {0: 1})]),
}
RHYTHMS = [[(0, 3), (3, 1), (4, 4)], [(0, 1.5), (1.5, .5), (2, 2), (4, 4)], [(1, 1), (2, 1), (3, 5)], [(0, 2), (2, 2), (4, 2), (6, 2)],
           [(0, 4), (4, 1), (5, 3)], [(2, 6)], [(0, 1), (1, 1), (2, 1), (3, 1), (4, 4)], [(.5, .5), (1, 2.5), (4, 1.5), (5.5, 2.5)]]


def _house(L, bars, mood):
    P = HOUSE[mood]; r = L.rng; M = L.meter; sad = mood == 'sad'
    scale = [o * 12 + P['tonic'] + d for o in range(2, 8) for d in P['scale']]; scale = [m for m in scale if P['lo'] - 3 <= m <= P['hi'] + 3]
    near = lambda m: min(range(len(scale)), key=lambda i: abs(scale[i] - m))
    # three phrase shapes (a rhythm and a contour) make the theme; the piece keeps coming back to them, varied
    shapes = [(RHYTHMS[i], [int(r.choice(P['steps'])) for _ in range(8)]) for i in r.choice(len(RHYTHMS), 3, replace=False)]
    # (progression, intensity) per 4-bar line: 0 chords only, 1 tune, 2 tune + pad, 3 tune an octave up + pad.
    # Drawn from its own generator for a fixed 100 lines, so the piece is the same whatever length is rendered.
    rf = np.random.default_rng(int(r.integers(1 << 30))); form = [('A', 0), ('A', 1)]
    while len(form) < 100 or len(form) * 4 < bars + 4:
        form += [('A', int(rf.choice([1, 2]))), ('B', int(rf.choice([1, 2, 2]))), ('A', int(rf.choice([2, 3]))), ('B', int(rf.choice([0, 1])))]
    cur = near((P['lo'] + P['hi']) // 2)
    for b in range(bars):
        prog, inten = form[b // 4]; bass, tones, swap = P[prog][b % 4]; t0 = b * M
        jit = lambda: (r.random() - .5) * .03
        # left hand: the bass (and a soft octave under it), then the chord, struck or broken, held with the pedal
        L.add(piano(bass, M * L.beat + .5, .3, P['bright']), t0 + jit())
        if inten >= 2: L.add(piano(bass - 12, 3, .1, .4), t0 + .02)
        pat = r.choice(['block', 'broken', 'broken', 'sparse'] if inten else ['block', 'sparse'])
        hold = M * L.beat
        if pat == 'block': [L.add(piano(m, hold, .2 + .04 * k, P['bright']), t0 + .03 * (k + 1)) for k, m in enumerate(tones)]
        elif pat == 'broken': [L.add(piano(m, hold - k * L.beat, .2 + .03 * k, P['bright']), t0 + 1 + k + jit()) for k, m in enumerate(tones[:3])]
        else: L.add(piano(tones[-1], hold / 2, .2, P['bright']), t0 + 2 + jit())
        if inten >= 2 or (sad and inten >= 1):   # the pad (calm) or a low bowed string (sad) under the line
            if sad: L.add(bowed(bass + 12, M * L.beat + .6), t0, .05)
            else: [L.add(L.pad(m, M + .5, 1100), t0, .018) for m in (bass + 12, tones[0], tones[2])]
        # right hand: one phrase every two bars, from the theme shapes, starting on a chord tone
        if b % 2 == 0 and inten >= 1 and r.random() > .15:
            rhythm, contour = shapes[int(r.choice([0, 0, 1, 1, 2]))]
            ct = [m + 12 * o for m in tones for o in (1, 2) if P['lo'] <= m + 12 * o <= P['hi']]
            i = near(min(ct, key=lambda m: abs(m - scale[cur]))) if ct else cur; up = 12 if inten == 3 and scale[i] + 12 <= P['hi'] + 7 else 0
            for k, (st, ln) in enumerate(rhythm):
                if k: i = int(np.clip(i + contour[k % len(contour)] + (-1 if sad and r.random() < .25 else 0), 0, len(scale) - 1))
                m = scale[i]; pc = (m % 12)
                bass2, tones2, swap2 = P[prog][(b + int(st >= M)) % 4]
                m += swap2.get(pc, pc) - pc
                vel = .4 + .1 * (k == 0) + .06 * r.random() + .05 * (inten >= 2)
                L.add(piano(m + up, ln * L.beat + .3, vel, P['bright'] + .1), t0 + st + jit())
            cur = i
        if r.random() < .12 and inten: L.add(piano(scale[-1] + (12 if not sad else 0), 1.5, .14, .8), t0 + M - 1 + jit())   # a far, high note
    L.x = reverb(L.x, P['wet'], 3.2 if sad else 2.8, seed=3)
    return 4200 if sad else 5200


def calm(L, bars): return _house(L, bars, 'calm')
def sad(L, bars): return _house(L, bars, 'sad')


# ---------------------------------------------------------------------------------------------------------------------
# The orchestra (Louis, 2026-11-15, second pass): the calm piano was "a little too sad ... the entire video is pretty
# upbeat". He wants "Mozart ... the old classic music vibes" as the default, and "a happier one ... some flute ... a whole
# orchestra type of beat, but ... more toned down". Both are in F major, the relative key of `sad` (D minor), so any
# crossfade between the three stays in tune. Written like a Classical-era piece: 4-bar question and answer phrases
# (a half cadence, then a full one), a theme that comes back, Alberti bass, oom-pah pizzicato, a trill before the cadence.
# ---------------------------------------------------------------------------------------------------------------------
_NOTE = {}


def _cached(fn):
    def w(*a):
        k = (fn.__name__,) + tuple(round(v, 3) if isinstance(v, float) else v for v in a)
        if k not in _NOTE: _NOTE[k] = fn(*a)
        return _NOTE[k]
    return w


def _tt(sec): return np.arange(max(1, int(sec * SR))) / SR
def _env(t, dur, a, r): return np.minimum(1, t / a) * np.clip((dur + r - t) / r, 0, 1)
def _vib(t, rate, depth, delay=.2, seed=0): return 1 + depth * np.sin(2 * np.pi * rate * t + seed) * np.clip((t - delay) / .35, 0, 1)


@_cached
def flute(m, dur, vel=.5):
    """A wooden concert flute: nearly pure tone, a little breath, a soft chiff at the start, vibrato that blooms late."""
    t = _tt(dur + .12); ph = 2 * np.pi * np.cumsum(hz(m) * _vib(t, 5.1, .0045, .15, m)) / SR
    x = np.sin(ph) + .2 * np.sin(2 * ph) + .08 * np.sin(3 * ph) + .025 * np.sin(4 * ph)
    nz = np.random.default_rng(m).standard_normal(len(t)); breath = lowpass(nz, 2600) * .05 * (1 + .5 * np.sin(ph / 2))
    swell = 1 + .12 * np.clip(t / max(dur, .1), 0, 1)
    return ((x * swell + breath) * _env(t, dur, .04, .09) + nz * np.exp(-t / .01) * .08) * vel * .55


@_cached
def strings(m, dur, vel=.4, att=.1):
    """A small, soft violin section: five detuned players with their own vibrato, darker when played softly."""
    t = _tt(dur + .3); x = np.zeros(len(t)); r = np.random.default_rng(int(m * 7))
    for d in (-8, -3, 0, 3, 8):
        ph = np.cumsum(hz(m) * 2 ** (d / 1200) * _vib(t, 5.2 + r.random() * .7, .004, .12, r.random() * 6)) / SR
        x += 2 * (ph % 1) - 1
    return lowpass(x / 5, 1200 + 2400 * vel) * _env(t, dur, att, .25) * vel * .75


@_cached
def pizz(m, vel=.5):
    """A plucked string (pizzicato): bright for an instant, then a round, short ring."""
    t = _tt(.9 if m < 55 else .55); f = hz(m); dk = 2 ** ((m - 48) / 24)
    x = sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (6 + 4 * k) * dk) / k ** 1.3 for k in range(1, 9))
    return x * np.minimum(1, t / .002) * vel * .8


@_cached
def reed(m, dur, vel=.4):
    """A clarinet: odd harmonics, woody, very little vibrato."""
    t = _tt(dur + .1); ph = 2 * np.pi * np.cumsum(hz(m) * _vib(t, 4.6, .002, .25, m)) / SR
    x = np.sin(ph) + .42 * np.sin(3 * ph) + .2 * np.sin(5 * ph) + .08 * np.sin(7 * ph) + .07 * np.sin(2 * ph)
    return lowpass(x, 2600) * _env(t, dur, .035, .08) * vel * .5


@_cached
def bassoon(m, dur, vel=.4):
    """A soft bassoon for the bass line: a reedy low saw, short and round."""
    t = _tt(dur + .08); ph = np.cumsum(np.full(len(t), hz(m))) / SR
    x = lowpass((2 * (ph % 1) - 1) + .3 * np.sin(2 * np.pi * ph), 750)
    return x * _env(t, dur, .025, .07) * vel * .9


@_cached
def glock(m, vel=.3):
    """A glockenspiel ping for the sparkle on a cadence."""
    t = _tt(1.4); f = hz(m)
    x = np.sin(2 * np.pi * f * t) + .3 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 7) + .12 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 12)
    return x * np.exp(-t * 2.4) * np.minimum(1, t / .001) * vel * .5


FMAJ = [5, 7, 9, 10, 0, 2, 4]   # F G A Bb C D E: degree 1..7


def chord(deg):
    """Pitch classes of a diatonic chord in F. 57 = V7."""
    if deg == 57: return [0, 4, 7, 10]
    return [FMAJ[(deg - 1 + i) % 7] for i in (0, 2, 4)]


def _root(deg): return 0 if deg == 57 else FMAJ[deg - 1]


# 4-bar phrases, two chords a bar. The antecedent stops on V (a question), the consequent lands on I (the answer).
PHRASES = {'A': ([1, 1, 4, 1, 2, 5, 5, 5], [1, 1, 4, 1, 2, 57, 1, 1]),
           'B': ([6, 4, 2, 5, 1, 6, 2, 5], [4, 4, 1, 6, 2, 57, 1, 1])}
CELLS = [[(0, 1), (1, 1), (2, 2)], [(0, .5), (.5, .5), (1, .5), (1.5, .5), (2, 1), (3, 1)], [(0, 1.5), (1.5, .5), (2, 1), (3, 1)],
         [(0, 1), (1, .5), (1.5, .5), (2, 1), (3, .5), (3.5, .5)], [(0, 2), (2, 1), (3, 1)], [(0, .75), (.75, .25), (1, 1), (2, 1), (3, 1)]]
RUN = [(k * .5, .5) for k in range(8)]


def _theme(r):
    """A theme: rhythm cells and contours for the first two bars (repeated, so the ear catches it) and a third bar."""
    c1, c3 = r.choice(len(CELLS), 2, replace=False)
    dirs = lambda n: [int(r.choice([-1, -1, 1, 1, 2, -2, 0])) for _ in range(n)]
    return {'cells': [CELLS[c1], CELLS[c1], CELLS[c3] if r.random() < .5 else RUN], 'dirs': [dirs(8), dirs(8), [1] * 8 if r.random() < .6 else [-1] * 8]}


def _vary(theme, r, bar2):
    """The same theme, its first bar kept (that is the hook), the rest written again: no phrase comes back note for note."""
    t = {'cells': list(theme['cells']), 'dirs': [list(d) for d in theme['dirs']]}
    dirs = lambda n: [int(r.choice([-1, -1, 1, 1, 2, -2, 0])) for _ in range(n)]
    if bar2: t['cells'][1] = CELLS[int(r.choice(len(CELLS)))]; t['dirs'][1] = dirs(8)
    t['cells'][2] = RUN if r.random() < .35 else CELLS[int(r.choice(len(CELLS)))]
    t['dirs'][2] = ([1] * 8 if r.random() < .5 else [-1] * 8) if t['cells'][2] is RUN else dirs(8)
    return t


def _melody(r, theme, prog, scale, start, answer, trill):
    """Notes (beat, length, midi) for one 4-bar phrase over `prog` (8 half-bar chords)."""
    near = lambda m: min(range(len(scale)), key=lambda j: abs(scale[j] - m))
    i = start; out = []
    for bar in range(3):
        for k, (st, ln) in enumerate(theme['cells'][bar]):
            ct = chord(prog[bar * 2 + (st >= 2)]); d = theme['dirs'][bar][k % 8]
            if k == 0 and bar == 0: pass
            elif (st in (0, 2) or ln >= 1) and theme['cells'][bar] is not RUN:   # strong: a chord tone, in the contour's direction
                cand = [j for j in range(len(scale)) if scale[j] % 12 in ct]
                up = [j for j in cand if j > i]; dn = [j for j in cand if j < i]
                i = (min(up) if up else max(dn)) if d > 0 else (max(dn) if dn else min(up)) if d < 0 else min(cand, key=lambda j: abs(j - i))
            else: i += (1 if d >= 0 else -1)
            if i < 1 or i > len(scale) - 2: i = int(np.clip(i, 1, len(scale) - 2)); theme['dirs'][bar][k % 8] *= -1
            out.append((bar * 4 + st, ln, scale[i]))
    # the cadence bar: the answer goes 3-2-1 down onto F; the question stops on a note of C (G or E or C)
    if answer:
        t = [j for j in range(2, len(scale)) if scale[j] % 12 == 9]; a = min(t, key=lambda j: abs(j - i)); notes = [(12, 1, scale[a]), (13, 1, scale[a - 1]), (14, 2, scale[a - 2])]
        if trill:   # a trill on the 2, Mozart's favourite way to say "here comes the end"
            notes = [notes[0]] + [(13 + q * .125, .125, scale[a - 1 + (q % 2 == 0)]) for q in range(8)] + [notes[2]]
        out += notes
    else:
        g = [j for j in range(len(scale) - 2) if scale[j] % 12 in (7, 4)]; e = min(g, key=lambda j: abs(j - i))
        out += [(12, 1, scale[e + 2]), (13, 1, scale[e + 1]), (14, 2, scale[e])]
    return out, i


def _bar_halves(prog, bar): return prog[bar * 2], prog[bar * 2 + 1]


def _voice(pcs, lo, hi):
    """Close voicing of the pitch classes between lo and hi."""
    return sorted(m for m in range(lo, hi) if m % 12 in pcs)[:4]


ORCH = {   # per period, who plays the tune and what goes under it (cycled through the piece)
    'classical': [dict(tune='piano', under=['alberti']), dict(tune='strings', under=['alberti', 'cello']),
                  dict(tune='reed', under=['alberti', 'pad']), dict(tune='piano', under=['alberti', 'pad', 'cello'], double='strings')],
    'happy': [dict(tune='flute', under=['oompah']), dict(tune='flute', under=['oompah', 'pad'], double='reed'),
              dict(tune='strings_stacc', under=['oompah', 'bassoon'], sparkle=True), dict(tune='flute', under=['oompah', 'pad', 'bassoon'], double='reed', sparkle=True)],
}
CLASSIC = {'classical': dict(bpm=104, lo=65, hi=86, wet=.22, rt=2.2, order='AABA'), 'happy': dict(bpm=118, lo=69, hi=91, wet=.2, rt=1.8, order='AABA')}


def _orchestra(L, bars, mood):
    P = CLASSIC[mood]; r = L.rng; b4 = L.beat
    scale = [o * 12 + pc for o in range(3, 9) for pc in sorted(FMAJ)]; scale = sorted(m for m in scale if P['lo'] <= m <= P['hi'])
    themes = {'A': _theme(r), 'B': _theme(r)}
    jit = lambda: (r.random() - .5) * .016
    home = {k: min([j for j in range(len(scale)) if scale[j] % 12 in chord(d)], key=lambda j: abs(j - (len(scale) // 2 - 1)))
            for k, d in (('A', 1), ('B', 6))}
    period = 0; used = {}
    while period * 8 < bars:
        part = P['order'][period % len(P['order'])]; orch = ORCH[mood][period % len(ORCH[mood])]; t0 = period * 8 * 4
        dyn = .85 + .15 * (period % 4 == 3)
        for half, prog in enumerate(PHRASES[part]):
            base = t0 + half * 16
            if base / 4 >= bars: break
            used[part] = used.get(part, 0) + 1; th = themes[part] if used[part] == 1 else _vary(themes[part], r, bar2=used[part] > 2)
            notes, _ = _melody(r, {'cells': list(th['cells']), 'dirs': [list(d) for d in th['dirs']]}, prog, scale,
                               home[part], answer=half == 1, trill=(half == 1 and mood == 'classical' and period % 2 == 1))
            for st, ln, m in notes:
                v = (.5 + .1 * (st % 4 == 0) + .08 * (8 <= st < 12)) * dyn; at = base + st + jit(); sec = ln * b4
                tune = orch['tune']
                if tune == 'piano': L.add(piano(m, sec + .15, v * .9, .85), at)
                elif tune == 'flute': L.add(flute(m, sec * .92, v), at)
                elif tune == 'reed': L.add(reed(m, sec * .9, v), at)
                elif tune == 'strings': L.add(strings(m, sec * .95, v * .9, .07), at)
                elif tune == 'strings_stacc': L.add(strings(m, min(sec, b4) * .55, v * .9, .02), at)
                if orch.get('double') == 'reed': L.add(reed(m - (3 if m % 12 in (9, 4) else 4), sec * .88, v * .55), at)   # a third below
                if orch.get('double') == 'strings' and ln >= 1: L.add(strings(m - 12, sec, v * .45, .12), at)
            if orch.get('sparkle') and half == 1: L.add(glock(notes[-1][2] + 12, .35), base + 14)
            for bar in range(4):
                for h, deg in enumerate(_bar_halves(prog, bar)):
                    at = base + bar * 4 + h * 2; pcs = chord(deg); root = _root(deg)
                    bass = 41 + (root - 5) % 12 - (12 if (root - 5) % 12 > 6 else 0)   # F2..C3 region
                    if 'alberti' in orch['under']:
                        bot = [m for m in range(50, 62) if m % 12 == root][0]
                        third = [m for m in range(bot + 1, bot + 12) if m % 12 == pcs[1]][0]; fifth = [m for m in range(bot + 1, bot + 12) if m % 12 == pcs[2]][0]
                        for q, m in enumerate([bot, fifth, third, fifth]): L.add(piano(m, b4 * .5 + .1, .14 + .04 * (q == 0), .7), at + q * .5 + jit())
                    if 'cello' in orch['under']: L.add(strings(bass, 2 * b4 * .9, .35, .06), at)
                    if 'pad' in orch['under']: [L.add(strings(m, 2 * b4, .2, .25), at) for m in _voice(pcs, 57, 70)[:3]]
                    if 'oompah' in orch['under']:
                        L.add(pizz(bass, .55), at)
                        for m in _voice(pcs, 57, 69)[:3]: L.add(pizz(m, .2), at + 1 + jit())
                    if 'bassoon' in orch['under']: L.add(bassoon(bass + 12, b4 * .45, .4), at + .02); L.add(bassoon(bass + 12 + 7 - 12, b4 * .45, .3), at + 1 + .02)
        period += 1
    L.x = reverb(L.x, P['wet'], P['rt'], seed=5)
    return 9000


def classical(L, bars): return _orchestra(L, bars, 'classical')
def happy(L, bars): return _orchestra(L, bars, 'happy')


MOODS = {'classical': (classical, CLASSIC['classical']['bpm']), 'happy': (happy, CLASSIC['happy']['bpm']),
         'calm': (calm, HOUSE['calm']['bpm']), 'sad': (sad, HOUSE['sad']['bpm']),
         'night': (night, 84), 'playful': (playful, 112), 'tense': (tense, 92), 'march': (march, 108), 'palace': (palace, 76), 'low': (low, 92)}
METER = {'low': 3}   # beats per bar where it is not 4

if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('out', nargs='?'); a.add_argument('--mood', default='night', choices=list(MOODS)); a.add_argument('--bpm', type=float)
    a.add_argument('--bars', type=int, default=8); a.add_argument('--seed', type=int, default=7); a.add_argument('--list', action='store_true'); A = a.parse_args()
    if A.list or not A.out: print(__doc__); raise SystemExit
    fn, bpm = MOODS[A.mood]; L = Loop(A.bpm or bpm, A.bars, A.seed, METER.get(A.mood, 4)); cutoff = fn(L, A.bars)
    x = lowpass(L.x, cutoff); x = (x / max(1e-9, np.abs(x).max()) * .8).astype(np.float32)
    out = pathlib.Path(A.out); out.parent.mkdir(parents=True, exist_ok=True); sf.write(out, x, SR)
    print(f'{A.mood}: {len(x) / SR:.1f} s loop at {A.bpm or bpm:g} bpm -> {out}')
