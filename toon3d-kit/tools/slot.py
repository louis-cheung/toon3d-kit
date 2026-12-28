"""Heavy-job queue: runs a command when one of this Mac's slots is free, so several chats never render at the same time.

  .venv/bin/python tools/slot.py -- .venv/bin/python template/render.py episodes/<slug>/episode.js

Renders, full still sets, clip checks and reels go through it. Three slots by default (SLOTS=n to change). It waits its turn, prints
how long it waited, and exits with the command's own code. A crashed job frees its slot by itself (file locks).
"""
import fcntl, os, pathlib, subprocess, sys, time
N = int(os.environ.get('SLOTS', 3)); D = pathlib.Path('/tmp/toon3d-slots'); D.mkdir(exist_ok=True)
cmd = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
if not cmd: raise SystemExit(__doc__)
t = time.time()
while True:
    for k in range(N):
        f = open(D / f'{k}.lock', 'w')
        try: fcntl.flock(f, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except OSError: f.close(); continue
        print(f'[slot {k + 1} of {N}, waited {time.time() - t:.0f} s]', flush=True); sys.exit(subprocess.run(cmd).returncode)
    time.sleep(2)
