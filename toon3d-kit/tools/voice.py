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

