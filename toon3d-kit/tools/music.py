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

MAJ = np.array([6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88])
MIN = np.array([6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17])
NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']


def decode(p):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                       capture_output=True)
    return np.frombuffer(r.stdout, dtype=np.float32).copy()


def stft_mag(x, n=2048, hop=512):
    if len(x) < n: x = np.pad(x, (0, n - len(x)))
    frames = np.lib.stride_tricks.sliding_window_view(x, n)[::hop]
    return np.abs(np.fft.rfft(frames * np.hanning(n), axis=1)).astype(np.float32), hop


def analyse(x):
    """Numbers that matter for picking a bed, from a mono 22.05 kHz signal."""
    out = {'seconds': round(len(x) / SR, 1)}
    if len(x) < SR * 3: return out
    S, hop = stft_mag(x); fps = SR / hop; f = np.fft.rfftfreq(2048, 1 / SR)
    # energy over time (1 s blocks)
    blk = SR; nb = len(x) // blk
    rms = np.sqrt(np.mean(x[:nb * blk].reshape(nb, blk) ** 2, axis=1) + 1e-12); db = 20 * np.log10(rms)
    body = np.percentile(db, 75); out['loud'] = round(float(body), 1)
    sm = np.convolve(db, np.ones(2) / 2, 'same')
    out['intro'] = int(np.argmax(sm > body - 6))
    w = 4
    if nb > 2 * w + 4:
        avg = np.convolve(db, np.ones(w) / w, 'valid'); jump = avg[w:] - avg[:-w]
        k = int(np.argmax(jump[4:])) + 4; out['drop'] = k + w; out['drop_db'] = round(float(jump[k]), 1)
    # dynamics: how far the quiet parts sit under the body
    out['dyn'] = round(float(body - np.percentile(db, 10)), 1)
    # brightness, bass
    spec = S.mean(axis=0); p = spec ** 2
    out['bright'] = int((f * spec).sum() / max(spec.sum(), 1e-9))
    out['bass'] = round(float(p[f < 150].sum() / max(p.sum(), 1e-12)), 2)
    # onset envelope -> punch + tempo
    L = np.log1p(S[:, (f > 30) & (f < 8000)] * 10)
    flux = np.maximum(np.diff(L, axis=0), 0).sum(axis=1)
    flux = flux - np.convolve(flux, np.ones(16) / 16, 'same'); flux = np.maximum(flux, 0)
    out['punch'] = round(float(flux.mean() / max(L.sum(axis=1).mean(), 1e-9) * 100), 2)
    e = flux - flux.mean(); ac = np.correlate(e, e, 'full')[len(e) - 1:]; ac /= max(ac[0], 1e-9)
    lags = np.arange(len(ac)); bpm = 60 * fps / np.maximum(lags, 1)
    ok = (bpm >= 55) & (bpm <= 200)
    prior = np.exp(-.5 * (np.log2(bpm / 115) / .9) ** 2)
    score = np.where(ok, ac * prior, -1); lag = int(np.argmax(score))
    out['bpm'] = int(round(60 * fps / lag)) if lag else None
    out['beat'] = round(float(ac[lag]), 2) if lag else 0      # how strong/steady the pulse is
    # key (chroma over 60 Hz..5 kHz)
    sel = (f > 60) & (f < 5000); pc = np.round(12 * np.log2(f[sel] / 261.63)).astype(int) % 12
    chroma = np.bincount(pc, weights=(S[:, sel] ** 2).sum(axis=0), minlength=12); chroma /= chroma.max()
    best = (-2, 0, 'major')
    for r in range(12):
        for prof, mode in ((MAJ, 'major'), (MIN, 'minor')):
            c = np.corrcoef(chroma, np.roll(prof, r))[0, 1]
            if c > best[0]: best = (c, r, mode)
    out['key'] = f'{NAMES[best[1]]} {best[2]}'; out['key_conf'] = round(float(best[0]), 2)
    return out


_asr = None
def vocals(x):
    """Words Whisper hears in the loudest 20 s stretch (the chorus if there is one). Instrumentals give ~0."""
    global _asr
    if _asr is None:
        from faster_whisper import WhisperModel
        root = str(KIT / 'models' / 'whisper')
        try: _asr = WhisperModel('small.en', download_root=root, device='mps', compute_type='float16')   # Apple GPU: ~2x
        except Exception: _asr = WhisperModel('small.en', download_root=root, device='cpu', compute_type='int8')
    n = 20 * SR
    if len(x) < n: wins = [x]
    else:
        e = np.convolve(x ** 2, np.ones(SR) / SR, 'valid')[::SR // 4]
        i = int(np.argmax(np.convolve(e, np.ones(80) / 80, 'valid'))) * (SR // 4)
        wins = [x[i:i + n]]
    words, text = 0, []
    for w in wins:
        w16 = np.interp(np.arange(0, len(w), SR / 16000), np.arange(len(w)), w).astype(np.float32)
        segs, _ = _asr.transcribe(w16, language='en', vad_filter=True, word_timestamps=True, beam_size=1,
                                  condition_on_previous_text=False)
        for s in segs:
            good = [wd for wd in (s.words or []) if wd.probability > .5]
            if s.no_speech_prob < .6 and good: words += len(good); text.append(s.text.strip())
    return words, ' '.join(text)[:140]


def rights(name):
    n = name.lower()
    if re.search(r'\bncs\b|no.?copyright|copyright.?free|royalty.?free|audio library', n): return 'free'
    if 'epidemic' in n: return 'epidemic'
    return 'claim'


def slug(stem):
    s = unicodedata.normalize('NFKD', stem).encode('ascii', 'ignore').decode().lower()
    s = re.sub(r'\(\d+\s*kbps\)|official( music)? video|\bofficial\b|lyrics?.*$', '', s)
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')[:48] or 'track'


def save(tracks, old=None):
    """Write the catalogue. Mid-scan saves keep the not-yet-rescanned entries, so bed.py can read it while a scan runs."""
    done = {t['md5'] for t in tracks}
    rest = [t for h, t in (old or {}).items() if h not in done]
    tmp = OUT.with_suffix('.tmp')
    tmp.write_text(json.dumps({'root': str(LIB.relative_to(KIT.parent)), 'tracks': tracks + rest}, indent=1)); tmp.replace(OUT)


def scan(args):
    files = sorted(p for p in LIB.rglob('*') if p.suffix.lower() in AUDIO and p.is_file())
    old = {t['md5']: t for t in json.loads(OUT.read_text())['tracks']} if OUT.exists() and not args.fresh else {}
    groups = {}
    for p in files:
        h = hashlib.md5(p.read_bytes()).hexdigest(); groups.setdefault(h, []).append(p)
    print(f'{len(files)} files, {len(groups)} unique', flush=True)
    tracks, ids = [], set()
    for k, (h, ps) in enumerate(sorted(groups.items(), key=lambda g: str(g[1][0]))):
        ps.sort(key=lambda p: (p.parent.name.lower() in SKIP_TAGS, len(str(p))))
        tags = sorted({p.parent.name for p in ps if p.parent.name.lower() not in SKIP_TAGS})
        src = ps[0]; base = slug(src.stem); tid = base; n = 2
        while tid in ids: tid = f'{base}-{n}'; n += 1
        ids.add(tid)
        if h in old and old[h].get('bpm') is not None:
            t = old[h]; t.update(id=tid, path=str(src.relative_to(LIB)), copies=[str(p.relative_to(LIB)) for p in ps], tags=tags)
            if args.no_vocals or 'vocal_words' in t: tracks.append(t); continue
            x = decode(src); t['vocal_words'], t['heard'] = vocals(x); tracks.append(t)
            print(f'[{k + 1}/{len(groups)}] {tid}  words={t["vocal_words"]}', flush=True)
            if (k + 1) % 20 == 0: save(tracks, old)
            continue
        x = decode(src)
        t = dict(id=tid, md5=h, name=src.stem, path=str(src.relative_to(LIB)), copies=[str(p.relative_to(LIB)) for p in ps],
                 tags=tags, best='BEST' in tags, rights=rights(src.stem))
        t.update(analyse(x))
        if not args.no_vocals and len(x): t['vocal_words'], t['heard'] = vocals(x)
        tracks.append(t)
        print(f'[{k + 1}/{len(groups)}] {tid}  {t.get("bpm")} bpm  {t.get("key")}  words={t.get("vocal_words")}', flush=True)
        if (k + 1) % 20 == 0: save(tracks, old)
    save(tracks)
    print(f'wrote {OUT} ({len(tracks)} tracks)')


def load():
    return json.loads(OUT.read_text())['tracks']


def track(tid):
    """The library entry for an id (used by bed.py)."""
    for t in load():
        if t['id'] == tid: return t, LIB / t['path']
    raise SystemExit(f'no library track "{tid}" (tools/music.py find WORDS)')


if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest='cmd', required=True)
    s = sub.add_parser('scan'); s.add_argument('--fresh', action='store_true'); s.add_argument('--no-vocals', action='store_true')
    sub.add_parser('show').add_argument('id'); sub.add_parser('find').add_argument('words', nargs='+')
    A = ap.parse_args()
    if A.cmd == 'scan': scan(A)
    elif A.cmd == 'show': print(json.dumps(track(A.id)[0], indent=1))
    else:
        q = [w.lower() for w in A.words]
        for t in load():
            hay = ' '.join([t['id'], t['name'], *t['tags']]).lower()
            if all(w in hay for w in q):
                print(f"{t['id']:42s} {t.get('seconds', 0):6.0f}s {t.get('bpm') or '-':>4} bpm  {t.get('key', ''):9s} "
                      f"words={t.get('vocal_words', '?'):<3} {t['rights']:8s} {', '.join(t['tags'])}")
