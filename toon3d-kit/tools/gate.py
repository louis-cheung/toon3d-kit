"""The gate (RULES 20): one still reviewer opens the render; one motion reviewer on the rendered cut opens delivery.

  .venv/bin/python tools/gate.py episodes/<slug>/episode.js                                   # show both gates, exit 1 if the render gate is shut
  .venv/bin/python tools/gate.py episodes/<slug>/episode.js --scores "story 8 | staging 8 | ..." --blocking N
      # the still reviewer (review/BRIEF.md from tools/review.py): its SCORES line and its BLOCKING fixes the director accepts
  .venv/bin/python tools/gate.py episodes/<slug>/episode.js --motion "contact 8 | travel 8 | ..." --cut <cut.mp4> --blocking N
      # the motion reviewer (review/motion/MOTION-BRIEF.md from tools/motion_review.py on that cut)
  .venv/bin/python tools/gate.py episodes/<slug>/episode.js --deliver                         # exit 0 only when the cut passed

Render gate (template/render.py refuses frames until it is open, draft --scale renders included), for the episode file as it is now:
  1. tools/review.py ran its clip check and found no clipping (it writes review/gate.json),
  2. one fresh still reviewer's seven scores are recorded (extra sets are fine; the median is kept),
  3. no BLOCKING still fix is open (blocking = a viewer can't follow or read it).
Delivery gate (the cut may go to Louis): the render gate, plus one fresh motion reviewer's seven scores on a cut rendered from this
exact episode file, with no BLOCKING motion fix open. Scores are recorded for comparison and never block (RULES 20, 23: they judge
clarity and craft, never taste). A BLOCKING fix the director rejects is written in BUILD.md with the reason, not silently dropped.
Editing episode.js (or a file it imports from its own folder) shuts both: new stills, tools/review.py, new reviews. No override flag.
Stills (render.py --stills, tools/stills.py) are never gated.

Trials (Louis, 2026-12-15: "Two rounds in a row"): an internal trial that never posts sets `trial: true` in its META. Record the
shots the reviewer marked BLOCKING with --blocked-shots 0a,3b (instead of --blocking; "" for none). A shot then shuts its gate only
when the same stage's reviewer also blocked it the round before (review/gate-history.json, kept across fixes). A round with new
blockers and no earlier round of that stage stays shut until one more fresh review. Real episodes are unchanged.
"""
import argparse, hashlib, json, pathlib, re, statistics, sys, time

AREAS = ['story', 'staging', 'characters', 'colour', 'depth', 'variety', 'continuity']        # still review (tools/review.py)
MOTION = ['contact', 'travel', 'weight', 'continuity', 'acting', 'drift', 'focus']            # motion review (tools/motion_review.py)
MIN = 6   # a median under it is printed as a note only; it never shuts a gate

def _local_imports(ep, seen=None):
    """Files the episode imports from its own folder ('./x.js', followed recursively). Engine imports ('../../engine/...') are not included."""
    ep = pathlib.Path(ep).resolve(); seen = seen if seen is not None else set(); out = []
    for rel in re.findall(r"""from\s+['"](\./[^'"]+)['"]|import\(\s*['"](\./[^'"]+)['"]""", ep.read_text(errors='ignore')):
        q = (ep.parent / (rel[0] or rel[1])).resolve()
        if q.exists() and q not in seen: seen.add(q); out += [q] + _local_imports(q, seen)
    return out
def sha(ep):
    """The episode file's hash, plus every file it imports from its own folder. With no local imports it is the plain file hash."""
    h = hashlib.sha256(pathlib.Path(ep).read_bytes()); extra = sorted(_local_imports(ep))
    if not extra: return h.hexdigest()
    for q in extra: h.update(str(q.name).encode()); h.update(q.read_bytes())
    return h.hexdigest()
def newest_source(ep): return max([pathlib.Path(ep).resolve()] + _local_imports(ep), key=lambda q: q.stat().st_mtime).stat().st_mtime
def is_trial(ep): return bool(re.search(r"\btrial\s*:\s*true", pathlib.Path(ep).read_text(errors='ignore')))
def hist_path(ep): return pathlib.Path(ep).resolve().parent / 'review' / 'gate-history.json'
def path(ep): return pathlib.Path(ep).resolve().parent / 'review' / 'gate.json'
def load(ep):
    p = path(ep)
    try: return json.loads(p.read_text()) if p.exists() else {}
    except ValueError: return {}
def cut_id(mp4): st = pathlib.Path(mp4).stat(); return f'{st.st_size}:{int(st.st_mtime)}'

def stamp_clip(ep, state, frames=0, shots=()):
    """Called by tools/review.py. state: 'pass', 'fail' or 'not-run'. Reviews recorded for an older episode file are dropped."""
    g = load(ep); h = sha(ep)
    if g.get('sha') != h: g = {}
    g.update(sha=h, clip=state, clipFrames=frames, clipShots=list(shots), clipAt=time.strftime('%Y-%m-%d %H:%M'))
    path(ep).parent.mkdir(exist_ok=True); path(ep).write_text(json.dumps(g, indent=1)); return g

def problems(ep):
    """Why the RENDER gate is shut, as plain sentences. Empty: the render may run. template/render.py calls this."""
    g = load(ep)
    if not g: return ['No stills review on record. Run tools/stills.py, then tools/review.py.']
    if g.get('sha') != sha(ep): return ['The episode file changed after its stills review. Re-run tools/stills.py and tools/review.py, then a fresh still review.']
    out = []
    if g.get('clip') == 'fail': out.append(f"Clipping in shots {g.get('clipShots')}. Fix it and re-run tools/review.py.")
    elif g.get('clip') != 'pass': out.append('The clip check did not run. Re-run tools/review.py without --no-clip.')
    if not g.get('scores'): out.append('No still review recorded. One fresh shot-verifier reads review/BRIEF.md, then tools/gate.py --scores "<SCORES line>" --blocking N.')
    elif g.get('blocking'): out.append(f"{g['blocking']} BLOCKING still fix(es) open. One fix round, new stills, new review.")
    elif g.get('trialPending'): out.append(f"Trial: shots {g['trialPending']} blocked for the first time. Run one more fresh still review (fixed or not); only a shot blocked two rounds in a row shuts the gate.")
    return out

def cut_problems(ep):
    """Why the DELIVERY gate is shut: the render gate, then the motion review of a cut rendered from this episode file."""
    out = problems(ep)
    if out: return out
    m = load(ep).get('motion')
    if not m: return ['No motion review recorded. Render, run tools/motion_review.py on the cut, one fresh shot-verifier in motion mode, then tools/gate.py --motion "<MOTION line>" --cut <mp4> --blocking N.']
    q = pathlib.Path(m['cut'])
    if not q.exists() or cut_id(q) != m.get('cutId'): out.append(f'The reviewed cut {q.name} is gone or was re-rendered after its motion review. Run tools/motion_review.py on it again.')
    elif m.get('blocking'): out.append(f"{m['blocking']} BLOCKING motion fix(es) open. One fix round, new stills and still review, new render, new motion review.")
    elif m.get('trialPending'): out.append(f"Trial: spans {m['trialPending']} blocked for the first time in motion. One more fresh motion review; only a span blocked two rounds in a row shuts the gate.")
    return out

def parse(text, areas, flag):
    s = {k: int(v) for k, v in re.findall(r'([a-z]+)\s+(\d+)', text.lower())}
    missing = [k for k in areas if k not in s]
    if missing: raise SystemExit(f'{flag} is missing: {", ".join(missing)}')
    return {k: s[k] for k in areas}

def blockers(ep, A, stage):
    """(blocking count, first-time trial blockers) for this round. Trials go through the two-rounds-in-a-row history."""
    if A.blocked_shots is None:
        if is_trial(ep): raise SystemExit('This is a trial (META trial: true): record blockers with --blocked-shots 0a,3b ("" for none).')
        return A.blocking, []
    if not is_trial(ep): raise SystemExit('--blocked-shots is for trials only (META trial: true). Real episodes use --blocking.')
    now = sorted({x.strip() for x in A.blocked_shots.split(',') if x.strip()})
    hp = hist_path(ep); hist = json.loads(hp.read_text()) if hp.exists() else []
    same = [h for h in hist if h.get('stage', 'still') == stage]; prev = set(same[-1]['blocked']) if same else None
    twice = [x for x in now if prev is not None and x in prev]; pending = [x for x in now if prev is None]
    hist.append({'round': len(same) + 1, 'stage': stage, 'blocked': now, 'at': time.strftime('%Y-%m-%d %H:%M')}); hp.write_text(json.dumps(hist, indent=1))
    print(f"trial {stage} round {len(same) + 1}: blocked now {now or 'none'}; blocked two rounds in a row: {twice or 'none'}")
    return len(twice), pending

def report(sets, areas):
    med = {k: statistics.median_low([x[k] for x in sets]) for k in areas}
    print('scores: ' + ' | '.join(f'{k} {med[k]}' for k in areas))
    low = [f'{k} {med[k]}' for k in areas if med[k] < MIN]
    if low: print(f"note: under {MIN} ({', '.join(low)}); recorded, not blocking. Only BLOCKING fixes shut a gate.")
    return med

if __name__ == '__main__':
    a = argparse.ArgumentParser(description='The render and delivery gate (RULES 20).')
    a.add_argument('episode'); a.add_argument('--scores', action='append', help='the still reviewer\'s SCORES line')
    a.add_argument('--motion', action='append', help='the motion reviewer\'s MOTION line'); a.add_argument('--cut', help='the MP4 the motion reviewer saw')
    a.add_argument('--blocking', type=int, default=0); a.add_argument('--blocked-shots', default=None); a.add_argument('--deliver', action='store_true', help='exit 0 only if the cut may go to Louis')
    A = a.parse_args(); ep = A.episode
    if A.scores and A.motion: raise SystemExit('Record one review at a time: --scores (stills) or --motion (the cut).')
    if A.scores or A.motion:
        g = load(ep)
        if g.get('sha') != sha(ep): raise SystemExit('Not recorded: tools/review.py has not run on this version of the episode file.')
    if A.scores:
        sets = [parse(t, AREAS, '--scores') for t in A.scores]; med = report(sets, AREAS); b, pend = blockers(ep, A, 'still')
        g.update(scores=med, scoreSets=sets, blocking=b, trialPending=pend, scoredAt=time.strftime('%Y-%m-%d %H:%M')); g.pop('motion', None)
        path(ep).write_text(json.dumps(g, indent=1))
    if A.motion:
        if problems(ep): raise SystemExit('Not recorded: the render gate is not open for this episode file, so no cut of it can be reviewed yet.')
        if not A.cut or not pathlib.Path(A.cut).exists(): raise SystemExit('--motion needs --cut <the MP4 the motion reviewer saw>.')
        if pathlib.Path(A.cut).stat().st_mtime < newest_source(ep): raise SystemExit(f'Not recorded: {A.cut} is older than the episode file. Render it again, then review.')
        sets = [parse(t, MOTION, '--motion') for t in A.motion]; med = report(sets, MOTION); b, pend = blockers(ep, A, 'motion')
        g['motion'] = {'scores': med, 'scoreSets': sets, 'blocking': b, 'trialPending': pend, 'cut': str(pathlib.Path(A.cut).resolve()), 'cutId': cut_id(A.cut), 'at': time.strftime('%Y-%m-%d %H:%M')}
        path(ep).write_text(json.dumps(g, indent=1))
    why, cwhy = problems(ep), cut_problems(ep)
    print('RENDER GATE OPEN: the render may run.' if not why else 'RENDER GATE SHUT:\n' + '\n'.join('  - ' + w for w in why))
    if not why: print('CUT PASSED: it may go to Louis.' if not cwhy else 'CUT NOT PASSED:\n' + '\n'.join('  - ' + w for w in cwhy))
    sys.exit(1 if (cwhy if A.deliver else why) else 0)
