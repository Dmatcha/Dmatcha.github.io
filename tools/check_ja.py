#!/usr/bin/env python3
"""List map entries whose Japanese text is missing or older than the English. Run from the repo root."""
import hashlib, json

def load(p):
    with open(p, encoding="utf-8") as f:
        return json.load(f)

ja = load("dreamer/worldmap/features.ja.json")
bad = 0
for f in load("dreamer/worldmap/features.json")["features"]:
    text = "\x00".join(f.get(k, "") for k in ("name", "summary", "description"))
    sha = hashlib.sha1(text.encode()).hexdigest()[:10]
    entry = ja.get(f["id"])
    if entry is None:
        print("missing:", f["id"]); bad += 1
    elif entry.get("src") != sha:
        print("English changed:", f["id"]); bad += 1
print(f"{bad} to update" if bad else "Japanese map text is up to date")
