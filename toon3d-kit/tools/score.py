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
