#!/usr/bin/env python3
"""Write last-updated.json: {"<html path>": "YYYY-MM-DD"} from each file's last git commit.
Run from the repo root (needs full git history). Used by the GitHub Action."""
import json, os, subprocess
from pathlib import Path

env = dict(os.environ, TZ="Asia/Tokyo")
files = subprocess.check_output(["git", "ls-files", "-z", "*.html"], text=True).split("\0")
out = {}
for f in sorted(x for x in files if x):
    d = subprocess.check_output(
        ["git", "log", "-1", "--date=format-local:%Y-%m-%d", "--format=%cd", "--", f],
        text=True, env=env).strip()
    if d:
        out[f] = d
Path("last-updated.json").write_text(json.dumps(out, indent=1, ensure_ascii=False) + "\n")
print(f"{len(out)} pages stamped")
