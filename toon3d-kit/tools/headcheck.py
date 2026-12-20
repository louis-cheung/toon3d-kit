"""Head-in-frame check (2026-11-24): is every character's whole head inside the picture?

  .venv/bin/python tools/headcheck.py episodes/<slug>/episode.js                 # first, middle and last frame of every shot
  .venv/bin/python tools/headcheck.py episodes/<slug>/episode.js --shots 1,2 --pts .1,.5,.9

For each sampled frame it poses the shot (the player's posed(f), nothing is drawn), projects five points round each visible
character's head (top of the hair, both sides, the chin, the centre) through the shot camera and prints the heads that are cut by
the frame edge (CUT: a point outside the picture) or sit under the caption band (CAP: the chin below 320 px from the bottom, where
the caption and speaker tag go). Reaction cuts (shot.reaction) are close-ups on purpose and are skipped. A head that is wholly out of
frame (behind or beside the lens) is not listed: that character is simply not in the shot. Exit 1 when any CUT is found.
A deliberate crop (Astra review 2026-12-19): shot.cropHead = true (every head in the shot) or ['A', 'B'] (those cast ids) lists that
head as CROP, which is allowed and does not fail the check. Use it for a framing chosen on purpose (a tight two-shot, a head cut by the
top of a close-up), never to silence a mistake.
Read only: it changes nothing.

  .venv/bin/python tools/headcheck.py episodes/<slug>/episode.js --safe --occlude

