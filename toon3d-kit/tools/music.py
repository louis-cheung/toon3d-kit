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

