"""Find assets for a scene without reading ASSETS.md (RULES.md P5).

Usage (from toon3d-kit/):
    .venv/bin/python tools/find_asset.py ring
    .venv/bin/python tools/find_asset.py "fancy restaurant" phone receipt
    .venv/bin/python tools/find_asset.py --kind set beach

Each argument is one thing the script needs; words inside quotes are searched together. It scores every catalog
entry (assets/catalog.json) on name, aliases, tags and description, and prints the best hits with the line in
ASSETS.md where the full entry lives, so only those lines need reading. Realistic-style assets (tag 'real', RULES L2) rank first
and are marked [current style]. No hit means it has to be built: ask Louis
for a reference first if it is a new kind of asset.
"""
import argparse
import json
import re
from pathlib import Path

KIT = Path(__file__).resolve().parent.parent
CATALOG = KIT / "assets" / "catalog.json"
ASSETS_MD = KIT / "ASSETS.md"

# A few everyday words the catalog spells differently. Add a pair here when a search misses something that exists.
SYNONYMS = {
    "guy": ["man", "boy"], "girl": ["woman"], "woman": ["girl"], "man": ["guy"],
    "restaurant": ["diner", "bistro", "cafe"], "cafe": ["coffee", "restaurant"], "bar": ["pub", "club"],
    "apartment": ["home", "flat", "room"], "house": ["home"], "car": ["vehicle", "sedan"],
    "phone": ["cell", "smartphone", "chat"], "text": ["chat", "message"], "money": ["cash", "bill", "dollar"],
    "bill": ["check", "receipt"], "check": ["bill", "receipt"], "date": ["dating"], "gym": ["fitness"],
    "office": ["work", "desk"], "school": ["class", "classroom"], "ring": ["engagement", "jewel"],
}


def stem(w):
    w = w.lower()
    for suf in ("ies", "es", "s"):
        if len(w) > 3 and w.endswith(suf):
            return w[: -len(suf)] + ("y" if suf == "ies" else "")
    return w


def words(text):
    return [stem(w) for w in re.findall(r"[a-zA-Z0-9]+", text or "")]


