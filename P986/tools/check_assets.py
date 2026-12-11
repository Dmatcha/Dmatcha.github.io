#!/usr/bin/env python3
"""List every image the gallery would request that is missing or suspiciously blank.
    python3 P986/tools/check_assets.py          (run from anywhere)
Needs Pillow only for the blank-image check (sudo pacman -S python-pillow)."""
import json, sys
from pathlib import Path

P986 = Path(__file__).resolve().parent.parent
m = json.loads((P986 / "cards" / "manifest.json").read_text())
try:
    from PIL import Image
except ImportError:
    Image = None

def blank(path):
    if Image is None:
        return False
    im = Image.open(path).convert("L").resize((32, 32))
    lo, hi = im.getextrema()
    return hi - lo < 6            # essentially one flat colour

bad = 0
def check(label, rel):
    global bad
    p = P986 / rel
    if not p.exists():
        print(f"MISSING  {label}: {rel}"); bad += 1
    elif blank(p):
        print(f"BLANK    {label}: {rel}"); bad += 1

for g in m["groups"]:
    check(f"{g['key']} generic back", g["back"])
    for rel in g.get("backOverrides", {}).values():
        check(f"{g['key']} special back", rel)
    for c in g["cards"]:
        check(f"{g['key']} {c['name']}", c["front"])
for g in m["groups"]:
    listed = {Path(c["front"]).name for c in g["cards"]}
    for p in sorted((P986 / "cards" / g["folder"] / "fronts").glob("*.webp")):
        if p.name not in listed:
            print(f"UNUSED   {g['key']}: cards/{g['folder']}/fronts/{p.name} is not in the manifest (no workbook row)"); bad += 1
print(f"\n{bad} problem(s)" if bad else "\nall referenced images exist")
sys.exit(1 if bad else 0)
