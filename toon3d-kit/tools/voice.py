"""Voice an episode and build its soundtrack. The voice drives the picture.

  .venv/bin/python tools/voice.py episodes/<slug>/episode.js                  # engine from META.voice.engine (default gemini, paid)
  .venv/bin/python tools/voice.py episodes/<slug>/episode.js --engine kokoro  # free, local
  .venv/bin/python tools/voice.py episodes/<slug>/episode.js --engine say     # free, macOS voice, timing tests only
  .venv/bin/python tools/voice.py episodes/<slug>/episode.js --dry            # list lines and estimated length, voice nothing
  .venv/bin/python tools/voice.py episodes/<slug>/episode.js --mix punch --mix-name mix_punch   # punch mix beside the live one (2026-12-03)

Reads every shot's `lines: [{who, text, delivery, ends, pauseAfter}]` (`ends`: falls | rises | cut, optional, how the line lands) and writes, next to the episode:
  voice/takes/<hash>.wav   one raw take per line, cached by engine+voice+style+text (re-runs only voice changed lines)
  voice/built.json         per shot: real length, and per line: start, length, word times, mouth levels per frame
  voice/mix.wav            voice + SFX (shot.sfx) + music (META.music), ready for render.py
The player reads built.json, so shot lengths, captions and mouths follow the audio.

Uncached Gemini takes require --allow-paid after approval. Caption timing uses local Whisper.
Gemini key: GEMINI_API_KEY from toon3d-kit/.env (never printed). Cost estimate goes to voice/cost.json.

Gemini backend (added 2026-11-13). Default `aistudio`: the API key above, Tier 1 = 100 requests per model per day.
`vertex`: the same model and voices through Google Cloud Vertex AI, billed post-pay to the project, no 100-a-day cap.
  One-time setup: `gcloud auth application-default login`, then in toon3d-kit/.env:
      VERTEX_PROJECT=<cloud project id>     VERTEX_LOCATION=global      (us or eu also work)
  Switch with any one of (first wins):  --backend vertex  |  META.voice.backend: 'vertex'  |  GEMINI_BACKEND=vertex in .env
The backend is not part of the take key, so cached takes are reused whichever backend voiced them; switching re-voices nothing.
"""
import sys, os, re, json, io, time, base64, hashlib, argparse, pathlib, subprocess, tempfile, shutil, math
import numpy as np, soundfile as sf
from alignment import align_words, resolve_cues, resolve_timing, BLEEP

ROOT = pathlib.Path(__file__).resolve().parent.parent
SR = 48000
BLEEP_HZ, BLEEP_PAD, BLEEP_DUCK = 1000, .03, -40   # the swear bleep (RULES 13): tone, seconds it overhangs the word each side, voice duck dB
LEAD, TAIL, GAP = 0.12, 0.28, 0.16          # silence before the first line, after the last, between lines (seconds)
MAX_GAP = 0.45                               # internal pauses in a take are capped to this
PRICE_IN, PRICE_OUT = 0.50, 10.00            # USD per 1M tokens, upper bound for the lite TTS model
DEFAULT_MODEL = 'gemini-3.8-flash-lite-tts'
# How a line ends (a line's `ends` field, 2026-12-06). Each says the target; none names the thing to avoid. On trial until an A/B by ear.
ENDS = {'falls': 'Ends low, the last word drops like a full stop.', 'rises': 'A real question, rising on the last word.', 'cut': 'Cut off mid-word.'}

a = argparse.ArgumentParser(); a.add_argument('episode'); a.add_argument('--engine'); a.add_argument('--dry', action='store_true'); a.add_argument('--allow-paid', action='store_true', help='Explicit permission for uncached paid TTS')
a.add_argument('--backend', choices=['aistudio', 'vertex'], help='Where Gemini TTS calls go (default: META.voice.backend, then GEMINI_BACKEND in .env, then aistudio)')
# Punch mix (2026-12-03, off by default; see "Punch mix" below the level lock). --mix punch turns it on for this run without editing the
# episode; --mix-name writes <name>.wav / <name>_report.json instead of mix.wav and leaves built.json alone (a trial mix beside the live one).
a.add_argument('--mix', choices=['punch'], help='Mix mode for this run (default: META.mix)'); a.add_argument('--mix-name', default='mix', help='Output name for the mix (default mix)')
a.add_argument('--punch-cues', help="JSON of dead stops and hits for the punch mix (default: META.mix.cues, then audio/punch.json beside the episode)"); A = a.parse_args()
ep_path = pathlib.Path(A.episode).resolve(); out = ep_path.parent / 'voice'; takes = out / 'takes'


def load_episode(p):
    """Copy the episode to a .mjs and let node print META and SHOTS as JSON. The copy sits next to the episode (as in review.py), so an episode
    that imports another (trial versions, episodes/trial-no-phones, 2026-12-14) resolves its relative imports; an episode with no imports
    loads exactly as before."""
    m = pathlib.Path(p).resolve().parent / '.voice-episode.mjs'; shutil.copy(p, m)
    try:
        js = "import(process.argv[1]).then(m=>console.log(JSON.stringify({META:m.META,SHOTS:m.SHOTS})))"
        return json.loads(subprocess.run(['node', '-e', js, str(m)], check=True, capture_output=True, text=True).stdout)
    finally: m.unlink(missing_ok=True)


def clean(text): return re.sub(r'\s+', ' ', BLEEP.sub('', text).replace('*', '')).strip()   # [bleep] is a mix mark, never read aloud
def estimate(text): return 0.0652 * len(re.sub(r'[^A-Za-z0-9]', '', text)) + 0.567


