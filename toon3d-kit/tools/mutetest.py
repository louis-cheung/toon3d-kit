"""The sound-off picture test (2026-11-24): can a stranger follow the story from the picture alone?

  .venv/bin/python tools/mutetest.py episodes/<slug>/episode.js              # renders stills-mute/ (stills.py --mute), then packs
  .venv/bin/python tools/mutetest.py episodes/<slug>/episode.js --no-render  # pack the stills-mute/ already there

Every shot's first and last frame plus the middle of every camera angle inside it (an insert cut mid-shot is the picture the story
hangs on, so it must reach the reader; a shot with no cuts gives first, middle, last), rendered with ?mute=1 (no captions, speaker tags, tags or stamps; the story text such as the
frame-1 hook and in-world screens such as a phone stay, because a muted phone viewer sees them; --mute-all drops the story text too), packed in order into numbered strips: review/mute/strip_01.jpg, strip_02.jpg ... Each row is one shot
(its number on the left), left to right its start, the middle of each camera angle, and its end. Plus review/mute/MUTE.md, the brief for the reader.

Then give MUTE.md and the strips to a FRESH agent that has never seen the script (Read tool only) and save its answer as
review/mute_v<N>.md. The brief gives no script, no names and no hints on purpose: what the reader cannot name, the picture does not say.
"""
import argparse, pathlib, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
a = argparse.ArgumentParser(); a.add_argument('episode'); a.add_argument('--no-render', action='store_true'); a.add_argument('--per-strip', type=int, default=4)
a.add_argument('--scale', type=float, default=.5, help='render scale for stills-mute (default .5: the reader sees 270 px wide frames anyway)'); a.add_argument('--gpu', action='store_true'); a.add_argument('--mute-all', action='store_true')
A = a.parse_args()
ep = pathlib.Path(A.episode).resolve(); src = ep.parent / 'stills-mute'; out = ep.parent / 'review' / 'mute'

