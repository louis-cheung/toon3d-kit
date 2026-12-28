"""The motion review pack (RULES 14, 15, 20): a model reviewer cannot play video, so this lays a rendered cut out for one.

  .venv/bin/python tools/motion_review.py <cut.mp4> --episode episodes/<slug>/episode.js   # writes episodes/<slug>/review/motion/
  .venv/bin/python tools/motion_review.py <cut.mp4> --out <dir>                             # any video; words from Whisper
  Options: --fps 8 (strip rate)  --per-row 6 (frames a row)  --threshold .25 (ffmpeg scene cut)  --from 30 --to 40 (one stretch)
           --asr (Whisper on the video's audio even when built.json matches)

Writes, in the output folder:
  strip_NN.jpg      every camera span (cut to cut) at 8 frames a second, one row = 0.75 s, with the spoken words placed under
                    the frame where each starts and a grey bar where no one speaks. Contact, travel, weight, acting, drift.
  cuts_NN.jpg       continuity: the last frame before every cut beside the first frame after it, with the words around
                    the cut. Props that teleport, vanish or change hands between shots.
  motion.json       cuts, spans and words, for the director.
  MOTION-BRIEF.md   what to judge and the answer shape. One fresh shot-verifier reads it (motion mode), then tools/rules_gate.py --record motion.
Cuts come from ffmpeg scene detection on the video itself, so camera cuts and inserts inside a voice shot are found; a fast
whip or flash can add an extra cut, which costs one harmless pair. Spans are named by episode shot (6a, 6b = shot 6, first and
second camera) when the episode's voice/built.json matches the video's length, else c01, c02. Words come from that built.json,
else from local Whisper on the video's own audio. Nothing here scores anything: it is what the reviewer looks at.
"""
import argparse, json, pathlib, re, shutil, subprocess, sys, tempfile
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent)); import rules_gate
from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
a = argparse.ArgumentParser()
a.add_argument('video'); a.add_argument('--episode'); a.add_argument('--out')
a.add_argument('--fps', type=float, default=8); a.add_argument('--per-row', type=int, default=6); a.add_argument('--rows', type=int, default=4)
a.add_argument('--tile', type=int, default=256, help='strip tile width in px'); a.add_argument('--threshold', type=float, default=.25)
a.add_argument('--from', dest='t0', type=float, default=0); a.add_argument('--to', dest='t1', type=float); a.add_argument('--asr', action='store_true')
A = a.parse_args()
V = pathlib.Path(A.video).resolve(); EP = pathlib.Path(A.episode).resolve() if A.episode else None
OUT = pathlib.Path(A.out).resolve() if A.out else (EP.parent / 'review' / 'motion' if EP else V.parent / (V.stem + '_motion'))
OUT.mkdir(parents=True, exist_ok=True)
for old in list(OUT.glob('strip_*.jpg')) + list(OUT.glob('cuts_*.jpg')): old.unlink()

def run(cmd): return subprocess.run([str(c) for c in cmd], capture_output=True, text=True)
def font(size):
    for f in ('/System/Library/Fonts/Helvetica.ttc', '/System/Library/Fonts/Supplemental/Arial Bold.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'):
        try: return ImageFont.truetype(f, size)
        except OSError: pass
    return ImageFont.load_default()
F14, F18, F22, F30, F44 = font(14), font(18), font(22), font(30), font(44)
def clean(w): return re.sub(r'\[bleep(?:=[^\]]*)?\]|\*', '', w)

