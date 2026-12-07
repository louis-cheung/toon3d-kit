"""Review page: scrub a rendered episode, click a moment, a shot or a caption, type a note.
  .venv/bin/python tools/review_page.py episodes/<slug>/episode.js [--video path/to/out.mp4] [--port 8765] [--no-open] [--refresh]
Notes are saved on every change to episodes/<slug>/review/louis-notes.json and review/LOUIS-NOTES.md (time, frame, shot, caption line, tag,
the note in Louis's exact words, a frame grab at review/louis-notes/fNNNNN.jpg). A builder starts a fix round by reading LOUIS-NOTES.md.
Local only: the server listens on 127.0.0.1, no network, no CDN. Shot and caption timing come from the episode itself (headless Chromium
loading template/player.html, the same way render.py does) and are cached in review/info.json (rebuilt when episode.js or voice/ changes).
"""
import sys, os, json, re, argparse, threading, http.server, functools, pathlib, subprocess, time, webbrowser, uuid
ROOT = pathlib.Path(__file__).resolve().parent.parent
a = argparse.ArgumentParser(); a.add_argument('episode'); a.add_argument('--video'); a.add_argument('--port', type=int, default=8765)
a.add_argument('--no-open', action='store_true'); a.add_argument('--refresh', action='store_true', help='rebuild the cached shot/caption info'); A = a.parse_args()
EP = pathlib.Path(A.episode).resolve(); EDIR = EP.parent; SLUG = EDIR.name
VIDEO = pathlib.Path(A.video).resolve() if A.video else EDIR / 'render' / 'out.mp4'
if not VIDEO.exists(): raise SystemExit(f'No video at {VIDEO}. Render the episode first or pass --video path/to/file.mp4')
RV = EDIR / 'review'; GRABS = RV / 'louis-notes'; RV.mkdir(exist_ok=True); GRABS.mkdir(exist_ok=True)
NOTES_JSON, NOTES_MD, INFO_JSON = RV / 'louis-notes.json', RV / 'LOUIS-NOTES.md', RV / 'info.json'
TAGS = ['picture', 'voice', 'timing', 'caption', 'sound', 'story']

