"""The render gate (RULES 20): template/render.py refuses a frame render until the stills have passed.

  .venv/bin/python tools/gate.py episodes/<slug>/episode.js                                   # show the gate, exit 1 if shut
  .venv/bin/python tools/gate.py episodes/<slug>/episode.js --scores "story 8 | staging 8 | ..." --scores "..." --scores "..."   # three verifiers
  .venv/bin/python tools/gate.py episodes/<slug>/episode.js --scores "..." --scores "..." --scores "..." --blocking 2
      # --blocking counts the fixes marked blocking by at least 2 of the 3 verifiers on the same shot (the director counts them)

The gate opens only when all of this is true for the episode file exactly as it is now:
  1. tools/review.py ran its clip check on it and found no clipping (it writes review/gate.json),
  2. three fresh verifiers' seven scores (STYLE.md 10b) were recorded here (one --scores each, run in parallel on the
     same stills; Louis, 2026-11-24: "let's switch to 3"). The medians are recorded for comparison but never block
     (RULES 20, 23; 2026-11-27: scores check clarity and craft, never taste),
  3. no fix was marked blocking by 2 or more of them (blocking = a viewer can't follow or read it).
Editing episode.js shuts it again: re-run tools/stills.py and tools/review.py, then record the new scores.
There is no override flag. Stills (render.py --stills, tools/stills.py) are never gated.

Trials (Louis, 2026-12-15: "Two rounds in a row"): an internal trial that never posts sets `trial: true` in its META. Record
the shots blocked by 2 of 3 verifiers with --blocked-shots 0a,3b (instead of --blocking). A shot then shuts the gate only
when it was also blocked in the round before (history in review/gate-history.json, kept across fixes). A round with new
blockers and no earlier round stays shut until one more round of three fresh verifiers. Real episodes are unchanged.
"""
import argparse, hashlib, json, pathlib, re, statistics, sys, time

AREAS = ['story', 'staging', 'characters', 'colour', 'depth', 'variety', 'continuity']
MIN = 6   # shown as a warning only since 2026-11-27; it no longer shuts the gate
VERIFIERS = 3   # RULES 20, 2026-11-24: three fresh verifiers per round; the gate reads the median of each area

def _local_imports(ep, seen=None):
    """Files the episode imports from its own folder ('./x.js', followed recursively). Engine imports ('../../engine/...') are not included."""
    ep = pathlib.Path(ep).resolve(); seen = seen if seen is not None else set(); out = []
    for rel in re.findall(r"""from\s+['"](\./[^'"]+)['"]|import\(\s*['"](\./[^'"]+)['"]""", ep.read_text(errors='ignore')):
        q = (ep.parent / (rel[0] or rel[1])).resolve()
        if q.exists() and q not in seen: seen.add(q); out += [q] + _local_imports(q, seen)
    return out
def sha(ep):
    """The episode file's hash, plus every file it imports from its own folder (2026-11-24: editing a shot file like
    face-blend-test/build.js shut nothing before). With no local imports it is the plain file hash, so old stamps stay valid."""
    h = hashlib.sha256(pathlib.Path(ep).read_bytes()); extra = sorted(_local_imports(ep))
    if not extra: return h.hexdigest()
    for q in extra: h.update(str(q.name).encode()); h.update(q.read_bytes())
    return h.hexdigest()
def is_trial(ep): return bool(re.search(r"\btrial\s*:\s*true", pathlib.Path(ep).read_text(errors='ignore')))
def hist_path(ep): return pathlib.Path(ep).resolve().parent / 'review' / 'gate-history.json'
def path(ep): return pathlib.Path(ep).resolve().parent / 'review' / 'gate.json'
def load(ep):
    p = path(ep)
    try: return json.loads(p.read_text()) if p.exists() else {}
    except ValueError: return {}

def stamp_clip(ep, state, frames=0, shots=()):
    """Called by tools/review.py. state: 'pass', 'fail' or 'not-run'. Scores recorded for an older episode file are dropped."""
    g = load(ep); h = sha(ep)
    if g.get('sha') != h: g = {}
    g.update(sha=h, clip=state, clipFrames=frames, clipShots=list(shots), clipAt=time.strftime('%Y-%m-%d %H:%M'))
    path(ep).parent.mkdir(exist_ok=True); path(ep).write_text(json.dumps(g, indent=1)); return g

def problems(ep):
    """Why the gate is shut, as plain sentences. An empty list means the render may run."""
    g = load(ep)
    if not g: return ['No stills review on record. Run tools/stills.py, then tools/review.py.']
    if g.get('sha') != sha(ep): return ['The episode file changed after its stills review. Re-run tools/stills.py and tools/review.py, then record new scores.']
    out = []
    if g.get('clip') == 'fail': out.append(f"Clipping in shots {g.get('clipShots')}. Fix it and re-run tools/review.py.")
    elif g.get('clip') != 'pass': out.append('The clip check did not run. Re-run tools/review.py without --no-clip.')
    s = g.get('scores')
    if not s: out.append(f'No verifier scores recorded. Have {VERIFIERS} fresh agents read review/BRIEF.md, then run tools/gate.py with one --scores each.')
    elif len(g.get('scoreSets') or []) < VERIFIERS: out.append(f"Only {len(g.get('scoreSets') or [])} verifier score set(s) on record; RULES 20 needs {VERIFIERS}. Re-run {VERIFIERS} fresh verifiers and record all of them.")
    elif g.get('blocking'): out.append(f"{g['blocking']} fix(es) marked blocking by 2 or more verifiers. One fix round, new stills, new review.")
    elif g.get('trialPending'): out.append(f"Trial: shots {g['trialPending']} blocked for the first time. Run one more round of {VERIFIERS} fresh verifiers (fixed or not); only a shot blocked two rounds in a row shuts the gate.")
    return out

def parse_scores(text):
    s = {k: int(v) for k, v in re.findall(r'([a-z]+)\s+(\d+)', text.lower())}
    missing = [k for k in AREAS if k not in s]
    if missing: raise SystemExit(f'--scores is missing: {", ".join(missing)}')
    return {k: s[k] for k in AREAS}

if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('episode'); a.add_argument('--scores', action='append'); a.add_argument('--blocking', type=int, default=0); a.add_argument('--blocked-shots', default=None); A = a.parse_args()
    if A.scores:
        g = load(A.episode)
        if g.get('sha') != sha(A.episode): raise SystemExit('Scores not recorded: tools/review.py has not run on this version of the episode file.')
        if len(A.scores) < VERIFIERS: raise SystemExit(f'Scores not recorded: RULES 20 needs {VERIFIERS} fresh verifiers, one --scores each (got {len(A.scores)}).')
        sets = [parse_scores(t) for t in A.scores]; med = {k: statistics.median_low([x[k] for x in sets]) for k in AREAS}
        blocking, pending = A.blocking, []
        if A.blocked_shots is not None:
            if not is_trial(A.episode): raise SystemExit('--blocked-shots is for trials only (META trial: true). Real episodes use --blocking.')
            now = sorted({x.strip() for x in A.blocked_shots.split(',') if x.strip()})
            hp = hist_path(A.episode); hist = json.loads(hp.read_text()) if hp.exists() else []
            prev = set(hist[-1]['blocked']) if hist else None
            twice = [x for x in now if prev is not None and x in prev]
            blocking = len(twice); pending = [x for x in now if prev is None and x not in twice]
            hist.append({'round': len(hist) + 1, 'blocked': now, 'at': time.strftime('%Y-%m-%d %H:%M')}); hp.write_text(json.dumps(hist, indent=1))
            print(f"trial round {len(hist)}: blocked now {now or 'none'}; blocked two rounds in a row: {twice or 'none'}")
        elif is_trial(A.episode): raise SystemExit('This is a trial (META trial: true): record blockers with --blocked-shots 0a,3b (empty string for none).')
        g.update(scores=med, scoreSets=sets, blocking=blocking, trialPending=pending, scoredAt=time.strftime('%Y-%m-%d %H:%M')); path(A.episode).write_text(json.dumps(g, indent=1))
        print('median: ' + ' | '.join(f'{k} {med[k]}' for k in AREAS))
        low = [f'{k} {med[k]}' for k in AREAS if med[k] < MIN]
        if low: print(f"note: median under {MIN} ({', '.join(low)}); recorded, not blocking. Only blocking fixes shut the gate.")
    why = problems(A.episode)
    print('GATE OPEN: the render may run.' if not why else 'GATE SHUT:\n' + '\n'.join('  - ' + w for w in why))
    sys.exit(1 if why else 0)
