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

