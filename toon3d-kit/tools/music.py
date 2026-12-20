"""Louis's music library: scan it once, then pick tracks by scene (Louis, 2026-11-15: "analysis them and write down where
to use them in what scenario so it'll be braindead later").

  .venv/bin/python tools/music.py scan            # (re)build audio/library.json from references/from-louis/music
  .venv/bin/python tools/music.py show ID         # one track's numbers
  .venv/bin/python tools/music.py find WORDS      # search ids, names and Louis's folder tags

The guide that says which track goes on which scene is audio/MUSIC.md. tools/bed.py plays a library track with
--section track:ID:START:END (it pauses and resumes like the procedural moods).

What scan measures, per unique file (copies in several of Louis's folders are merged; the folders become tags):
  seconds, bpm, key, loud (dBFS RMS of the loud part), bright (spectral centroid Hz), bass (share of energy < 150 Hz),
  punch (how percussive), intro (s until the track reaches its body), drop (s of the biggest energy jump),
  vocals (words Whisper hears in the loudest 20 s: 0 = instrumental), rights (free / epidemic / claim).
"""
import argparse, hashlib, json, pathlib, re, subprocess, sys, unicodedata
import numpy as np

KIT = pathlib.Path(__file__).resolve().parent.parent
LIB = KIT.parent / 'references' / 'from-louis' / 'music'
OUT = KIT / 'audio' / 'library.json'
SR = 22050
AUDIO = ('.mp3', '.m4a', '.wav', '.aac', '.flac', '.ogg')
SKIP_TAGS = {'all songs', 'music 1', 'songs'}

MAJ = np.array([6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88])
MIN = np.array([6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17])
NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']


def decode(p):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                       capture_output=True)
    return np.frombuffer(r.stdout, dtype=np.float32).copy()


def stft_mag(x, n=2048, hop=512):
    if len(x) < n: x = np.pad(x, (0, n - len(x)))
    frames = np.lib.stride_tricks.sliding_window_view(x, n)[::hop]
    return np.abs(np.fft.rfft(frames * np.hanning(n), axis=1)).astype(np.float32), hop


def analyse(x):
    """Numbers that matter for picking a bed, from a mono 22.05 kHz signal."""
    out = {'seconds': round(len(x) / SR, 1)}
    if len(x) < SR * 3: return out
    S, hop = stft_mag(x); fps = SR / hop; f = np.fft.rfftfreq(2048, 1 / SR)
    # energy over time (1 s blocks)
    blk = SR; nb = len(x) // blk
    rms = np.sqrt(np.mean(x[:nb * blk].reshape(nb, blk) ** 2, axis=1) + 1e-12); db = 20 * np.log10(rms)
    body = np.percentile(db, 75); out['loud'] = round(float(body), 1)
    sm = np.convolve(db, np.ones(2) / 2, 'same')
    out['intro'] = int(np.argmax(sm > body - 6))
    w = 4
    if nb > 2 * w + 4:
        avg = np.convolve(db, np.ones(w) / w, 'valid'); jump = avg[w:] - avg[:-w]
        k = int(np.argmax(jump[4:])) + 4; out['drop'] = k + w; out['drop_db'] = round(float(jump[k]), 1)
    # dynamics: how far the quiet parts sit under the body
    out['dyn'] = round(float(body - np.percentile(db, 10)), 1)
    # brightness, bass
    spec = S.mean(axis=0); p = spec ** 2
    out['bright'] = int((f * spec).sum() / max(spec.sum(), 1e-9))
    out['bass'] = round(float(p[f < 150].sum() / max(p.sum(), 1e-12)), 2)
    # onset envelope -> punch + tempo
    L = np.log1p(S[:, (f > 30) & (f < 8000)] * 10)
    flux = np.maximum(np.diff(L, axis=0), 0).sum(axis=1)
    flux = flux - np.convolve(flux, np.ones(16) / 16, 'same'); flux = np.maximum(flux, 0)
