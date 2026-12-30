"""Do old episodes still render the same? (2026-12-24) Draws the same frames of the same episodes from two copies of the kit and compares every byte.

  .venv/bin/python tools/same_pixels.py <other kit folder> [--episodes a,b,c,d] [--per 4] [--scale .5]

Both copies are only read. Frames are spread over the episode. Exit 1 when any frame differs.
"""
import sys, argparse, threading, http.server, functools, pathlib, hashlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
a = argparse.ArgumentParser(); a.add_argument('other'); a.add_argument('--episodes', default='elephant-walk,monkey-pledge,tiktok-pledge,free-trial-ended,rush-week'); a.add_argument('--per', type=int, default=4); a.add_argument('--scale', type=float, default=.5); A = a.parse_args()
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
ARGS = ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] if sys.platform == 'darwin' else ['--enable-gpu', '--ignore-gpu-blocklist']
bad = n = 0
with sync_playwright() as p:
    for ep in A.episodes.split(','):
        H = []
        for root in (pathlib.Path(A.other).resolve(), ROOT):
            srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=str(root))); threading.Thread(target=srv.serve_forever, daemon=True).start()
            b = p.chromium.launch(args=ARGS); pg = b.new_page(); pg.goto(f'http://127.0.0.1:{srv.server_address[1]}/template/player.html?ep=/episodes/{ep}/episode.js&scale={A.scale}'); pg.wait_for_function('window.ready===true', timeout=240000)
            tot = pg.evaluate('info.total'); fs = [round((k + .5) * tot / A.per) for k in range(A.per)]; H.append([hashlib.sha256(pg.evaluate(f'frame({f});out.toDataURL("image/png")').encode()).hexdigest() for f in fs]); b.close(); srv.shutdown()
        for f, x, y in zip(fs, *H): n += 1; bad += x != y; print(f"{ep:22} frame {f:5}  {'same' if x == y else 'DIFFERENT'}  {x[:12]}", flush=True)
print(f'{n - bad} of {n} frames byte-identical'); sys.exit(1 if bad else 0)
