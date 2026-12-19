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

