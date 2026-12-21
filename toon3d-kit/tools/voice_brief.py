"""Voice an episode with actor's briefs on gemini-2.5-pro-tts, single takes, an audio judge, and hand-set gaps. Additive; voice.py is only
reached through its opt-in META.voice flags (briefInText, keepDynamics, edge).

  .venv/bin/python tools/voice_brief.py <episode dir> takes [--takes 3] [--rows 1,2] [--max-extra 3]   paid (Vertex): 3 takes a line, Whisper, judge, pick
  .venv/bin/python tools/voice_brief.py <episode dir> js                                              write episode.js from <dir>/voice_lines.py + voice/timing.json
  .venv/bin/python tools/voice_brief.py <episode dir> gaps                                            solve lead/hold/pause so every gap hits its target (reads voice/built.json)
  .venv/bin/python tools/voice_brief.py <episode dir> check                                           measure the real speech-to-speech gaps in built.json against the targets

The episode dir holds voice_lines.py (MODEL, VOICES, GROUPS, LINES, LAST_HOLD, brief()). Flow: takes -> js -> voice.py --allow-paid (cached, 0 new calls)
-> gaps -> js -> voice.py -> check. Raw takes (all of them) live in <dir>/voice/raw; the picked take of each line is copied into voice/takes/<key>.wav,
where voice.py finds it (same key formula as voice.py's take_key). Takes are never loudness-normalised.
"""
import argparse, hashlib, importlib.util, json, pathlib, re, subprocess, sys, threading, time
import numpy as np, soundfile as sf
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import voice_duo as D
from alignment import align_words, letters

SR = D.SR
JUDGES = ['gemini-3.1-pro-preview', 'gemini-3.5-flash']
MAXGAP = 0.25                    # META.voice.maxGap: longest pause kept inside a take
EDGE = 0.02                      # META.voice.edge: silence kept each side of a take
FPS = 30
PRICE_J_IN, PRICE_J_OUT = 2.0, 12.0   # assumed judge pricing, USD per 1M tokens (as in voice-test2 notes)
_wlock = threading.Lock()
SHORT = set()                    # rows where the shortest good take wins (--short)

def load_lines(ep_dir):
    spec = importlib.util.spec_from_file_location('voice_lines', ep_dir / 'voice_lines.py'); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m

def clean(t): return re.sub(r'\s+', ' ', t.replace('*', '')).strip()

def model_of(M, l): return getattr(M, 'MODEL_OVERRIDE', {}).get(l['row'], M.MODEL)

def take_key(M, l, model=None):
    """voice.py's take_key for this episode.js (engine gemini, no voice style, delivery = the brief, no take id)."""
    return hashlib.md5('|'.join(['gemini', model or model_of(M, l), M.VOICES[l['who']][0], M.brief(l), l['tts'], '']).encode()).hexdigest()[:16]

# ---------- TTS ----------
def sent_text(M, l):
    return "Director's notes, never to be spoken aloud.\n" + M.brief(l) + "\n\nNow say exactly this line, and nothing else:\n" + l['tts']

def tts_once(M, l, label):
    cfg = {'response_modalities': ['AUDIO'], 'speech_config': {'voice_config': {'prebuilt_voice_config': {'voice_name': M.VOICES[l['who']][0]}}}}
    r = D.client().models.generate_content(model=M.MODEL, contents=[{'role': 'user', 'parts': [{'text': sent_text(M, l)}]}], config=cfg)
    n = len(D.calls); x, sr = D._decode(r, label, M.MODEL, {'voice': M.VOICES[l['who']][0], 'text': l['tts'], 'sent': sent_text(M, l)})
    return x, sr, D.calls[-1]

def tts_retry(M, l, label):
    for k in range(10):
        try: return tts_once(M, l, label)
        except Exception as e:
            msg = str(e)
            if k == 9 or any(s in msg for s in ('PERMISSION_DENIED', 'UNAUTHENTICATED', 'INVALID_ARGUMENT', 'NOT_FOUND')): raise
            wait = 65 if ('429' in msg or 'RESOURCE_EXHAUSTED' in msg) else 5 * (k + 1)
            print(f'  retry {label}: {msg[:70]} ({wait} s)', flush=True); time.sleep(wait)

# ---------- verbatim check, the way voice.py's measured_words and alignment judge a take ----------
def heard_like_voice(cap, xt, asr_prompt):
    with _wlock:
        heard = D.whisper(xt, 'Transcribe exactly. ' + cap if asr_prompt else None)
        if any(re.search(r'\d', w['word']) for w in heard) and not re.search(r'\d', cap):
            heard = D.whisper(xt, 'Transcribe numbers as words. ' + cap)
    return heard

_tidy = None
def voice_tidy(x):
    """voice.py's own tidy(), taken from its source (so it never drifts), with this episode's edge and keepDynamics: exactly what voice.py will hear."""
    global _tidy
    if _tidy is None:
        src = (HERE / 'voice.py').read_text(); src = src[src.index('def tidy('):src.index('_asr = None')]
        g = {'np': np, 'SR': SR, 'MAX_GAP': 0.45}; exec(src, g); _tidy = g['tidy']
    return _tidy(np.asarray(x, dtype=np.float32), EDGE, False, MAXGAP)[0]

def verbatim(cap, x):
    """(ok, heard text, asr_prompt needed). Exact letter match of the whole transcript AND alignment.align_words succeeds."""
    xt = voice_tidy(x); words = cap.split(); target = ''.join(letters(w) for w in words); last = ''
    for ap in (False, True):
        heard = heard_like_voice(cap, xt, ap); last = ' '.join(w['word'] for w in heard)
        if ''.join(letters(w['word']) for w in heard) == target:
            try: align_words(cap, heard); return True, last, ap
            except ValueError: pass
    return False, last, False

# ---------- judge ----------
def wav_bytes(x):
    import io
    b = io.BytesIO(); sf.write(b, x, SR, format='WAV', subtype='PCM_16'); return b.getvalue()

def judge_prompt(brief, spoken):
    return ("You are a casting director for an animated comedy short. Listen to this audio take of ONE line. The actor was briefed:\n" + brief +
            f"\n\nThe line as given to the actor: \"{spoken}\"\n\nScore 1 to 10 how much this sounds like a real actor performing in this scene with those intentions, "
            "neither soft nor cartoonish (10 = indistinguishable from a good comedic actor committed to the scene; 1 = flat TikTok-style TTS, or a cartoon voice, or a "
            "soft sleepy read). Penalise announcer cadence, generic enthusiasm, over-exaggeration, a soft or breathy read, and ignoring the subtext. "
            'Answer ONLY JSON: {"score": <number>, "why": "<max 15 words>"}')

def judge_with(model, x, prompt):
    from google.genai import types as gt
    part = gt.Part.from_bytes(data=wav_bytes(x), mime_type='audio/wav')
    for k in range(2):
        try:
            r = D.client().models.generate_content(model=model, contents=[part, prompt], config={'response_mime_type': 'application/json'})
            um = r.usage_metadata; d = json.loads(r.text); d = d[0] if isinstance(d, list) else d
            return {'judge': model, 'score': float(d['score']), 'why': str(d.get('why', ''))[:120], 'in': um.prompt_token_count, 'out': um.candidates_token_count}
        except Exception as e:
            print(f'  judge fail {model}: {str(e)[:70]}', flush=True); time.sleep(3)
    return None

