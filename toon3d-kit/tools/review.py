"""Pack an episode for the scored review: numbered contact sheets plus one brief the verifier reads.

  .venv/bin/python tools/stills.py episodes/<slug>/episode.js        # first, if the stills are missing or stale
  .venv/bin/python tools/review.py episodes/<slug>/episode.js        # writes episodes/<slug>/review/
  .venv/bin/python tools/review.py episodes/<slug>/episode.js --ref ../references/be-honest-refs

Writes review/sheet_1.jpg (and sheet_2.jpg past 12 shots): the middle frame of every shot with a big shot number.
--cuts (2026-11-25, Ghosted v3): after `tools/stills.py --cuts`, a shot with camera cuts inside it shows one tile per camera
(8a, 8b, ...: the middle of each camera span) instead of one middle frame, so an insert or a reaction cut inside a long
shot reaches the verifier. Without --cuts the sheets are exactly as before.
Writes review/ref.jpg when --ref points at a folder of reference frames (what a 10 looks like).
Writes review/BRIEF.md: the rubric, the line each shot must show, the machine numbers, and the answer format.

It also runs the clip check (tools/clipcheck.py, PLAYBOOK 12 rule 38) over every 2nd frame of the episode: any character passing
through a seat, a table, a wall or another character marks those shots CLIP in red on the sheets, is listed in the brief, and makes
this script exit 1. Clipping fails the stills: fix it before the scored review and before the full render. --no-clip skips it.

Beside it, tools/shot_lint.py and tools/headcheck.py run on the same file (2026-12-27): their notes go into the brief as leads, and
the ones that break a rule are kept in review/tools.json for tools/rules_gate.py.

Then ONE fresh shot-verifier (never the agent that built the episode) reads BRIEF.md and the sheets and answers with seven scores,
its fixes and one row per RULES clause; save the reply word for word and file it with tools/rules_gate.py --record still, which
passes the scores on to tools/gate.py and opens the render (RULES 20). Scores are recorded, never blocking (RULES 20, 23).
Stills cannot show motion: after the render, tools/motion_review.py packs the moving cut for the motion reviewer.
"""
import argparse, concurrent.futures, json, pathlib, re, subprocess, sys, tempfile, shutil
from PIL import Image, ImageDraw, ImageFont

