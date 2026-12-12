#!/usr/bin/env python3
"""
Build the P986 card database (P986/cards/cards.json) from the card spreadsheet.

Everything that can change lives in the spreadsheet. To publish a correction:

    1. fix the typo in the Google Sheet
    2. python3 P986/tools/build_card_db.py
    3. commit / upload the new P986/cards/cards.json

Where the sheet comes from (first match wins):
    --xlsx FILE          a downloaded copy (File > Download > Microsoft Excel)
    --url  LINK          a Google Sheets link; downloaded automatically
    tools/sheet_url.txt  the same link saved once, so step 2 needs no arguments
                         (the sheet must be shared as "anyone with the link can view")
    P986/data/*.xlsx or ~/Downloads/P986-ALPHA*.xlsx   the newest one found

Each card gets:  number (the XX of fronts/XX.webp), image, back, name, type,
subtype, rules, flavor, cost (spells) and power / life (FOE, MOB, BUDDY).
The number comes from the image folder: the card files cards/<FOLDER>/fronts/XX.webp
are paired, in order, with the sheet's rows that have Copies > 0. Files that are not
cards of their own (the printed face of a double-sided card) are listed by number in
tools/face_only_fronts.json. If the counts do not match, nothing is written and the
message says which group and which numbers.

Needs:  pip install openpyxl   (Arch: sudo pacman -S python-openpyxl)
"""
import argparse
import json
import re
import sys
import tempfile
import unicodedata
import urllib.request
from collections import OrderedDict
from pathlib import Path

import openpyxl

TOOLS = Path(__file__).resolve().parent
P986 = TOOLS.parent
CARDS = P986 / "cards"
OUT = CARDS / "cards.json"
_fo = TOOLS / "face_only_fronts.json"
FACE_ONLY = json.loads(_fo.read_text()) if _fo.exists() else {}

# key, label, image folder, sheet (tab) name, landscape
GROUPS = [
    ("npc",    "NPCs",    "NPC",   "Sync NPCs",    False),
    ("foe",    "FOEs",    "FOE",   "Sync FOEs",    False),
    ("eyes",   "Eyes",    "EYE",   "Sync EYES",    False),
    ("ex",     "EX (Blessings, Curses, Keywords)", "EX", "Sync EX", False),
    ("souls",  "Souls",   "SOUL",  "Sync SOULs",   False),
    ("items",  "Items",   "ITEM",  "Sync ITEMs",   False),
    ("mobs",   "Mobs",    "MOB",   "Sync MOBs",    False),
    ("buddys", "Buddies", "BUDDY", "Sync BUDDYs",  False),
    ("spells", "Spells",  "SPELL", "Sync Spells3", False),
    ("scenes", "Scenes (Map cards)", "SCENE", "Sync Scene", True),
]

# Sheet columns holding the numbers shown on the card (the cell is an icon file
# name such as "6.svg"; the digit - or X - is the value).
LIFE_POWER_GROUPS = {"foe", "mobs", "buddys"}
LIFE_COLUMN, POWER_COLUMN = "D-Num", "P-Num"


# ---------------------------------------------------------------- text helpers

def clean(value):
    """Workbook text -> plain text. Keeps {icon} tokens, drops layout markup."""
    if value is None:
        return ""
    t = str(value).replace("&amp;", "&")
    t = t.replace("*", "")                              # bold / italic markers
    t = re.sub(r"[ \t]+", " ", t)
    # A line holding only '/' is a layout spacer. If the sentence before it was
    # not finished, the spacer only wrapped the line: join with a space.
    lines, join_next = [], False
    for line in (l.strip() for l in t.splitlines()):
        if line == "/":
            join_next = True
            continue
        if not line:
            continue
        if join_next and lines and not re.search(r"[.!?)…\"”’]$", lines[-1]):
            lines[-1] = f"{lines[-1]} {line}"
        else:
            lines.append(line)
        join_next = False
    t = "\n".join(lines).strip()
    t = re.sub(r" +([.,:;!?])", r"\1", t)                # "word ." -> "word."
    return t


def slug(text):
    t = unicodedata.normalize("NFKD", str(text)).encode("ascii", "ignore").decode()
    t = re.sub(r"[^a-z0-9]+", "-", t.lower()).strip("-")
    return t


def split_type(line):
    """'Basic — Adventure Action' -> ('Basic', 'Adventure Action')."""
    line = clean(line)
    parts = re.split(r"\s+[—–ー-]\s+|\s+[—–ー]$|[—–ー]\s+", line, maxsplit=1)
    if len(parts) == 2:
        return parts[0].strip(" ~"), parts[1].strip()
    return line.strip(" ~—ー"), ""


def stat(value):
    """'6.svg' -> 6, 'X.svg' -> 'X', empty -> None."""
    if value in (None, ""):
        return None
    t = re.sub(r"\.\w+$", "", str(value).strip())
    return int(t) if t.isdigit() else (t or None)


# ------------------------------------------------------------- workbook reading

def read_records(wb, sheet, key):
    ws = wb[sheet]
    rows = ws.iter_rows(values_only=True)
    header = list(next(rows))
    out = []
    for raw in rows:
        d = dict(zip(header, raw))
        copies = d.get("Copies")
        if copies in (None, ""):
            continue
        try:
            if float(copies) == 0:
                continue
        except ValueError:
            continue
        out.append(d)

    cards = []
    for d in out:
        if key == "scenes":
            name = clean(d.get("TITLE"))
            type_, subtype = split_type(d.get("SUBTYPE"))
            panels = [clean(d.get(c)) for c in ("Desc-Left", "Desc-Middle", "Desc-Right")]
            panels = [p for p in panels if p]
            card = OrderedDict(
                name=name, type=type_, subtype=subtype,
                typeLine=clean(d.get("SUBTYPE")),
                cost=[], costText="",
                rules="\n".join(panels), rulesPanels=panels,
                flavor=clean(d.get("flavour")), intro=clean(d.get("bumper")),
            )
            if d.get("ID#") not in (None, ""):
                card["sceneNo"] = str(d["ID#"])
        else:
            name = clean(d.get("Name"))
            type_, subtype = split_type(d.get("Type"))
            cost_text = clean(d.get("textcost")) if "textcost" in d else ""
            card = OrderedDict(
                name=name, type=type_, subtype=subtype,
                typeLine=clean(d.get("Type")),
                cost=re.findall(r"\{([^}]+)\}", cost_text), costText=cost_text,
                rules=clean(d.get("Rules Text")), flavor=clean(d.get("Flavor Text")),
            )
            if key in LIFE_POWER_GROUPS:
                card["power"] = stat(d.get(POWER_COLUMN))
                card["life"] = stat(d.get(LIFE_COLUMN))
        if not re.search(r"[A-Za-z0-9]", name):          # '-' = blank card players fill in
            card["placeholder"] = True
            card["_copies"] = max(1, int(float(d.get("Copies"))))   # one entry per printed copy
        cards.append(card)
    return cards


# ------------------------------------------------------------- finding the sheet

def sheet_download(link):
    m = re.search(r"/d/([\w-]+)", link)
    if not m:
        sys.exit(f"Not a Google Sheets link: {link}")
    url = f"https://docs.google.com/spreadsheets/d/{m.group(1)}/export?format=xlsx"
    dest = Path(tempfile.mkdtemp()) / "sheet.xlsx"
    try:
        urllib.request.urlretrieve(url, dest)
    except Exception as err:
        sys.exit(f"Could not download the sheet ({err}). Is it shared as 'anyone with the link can view'?")
    return dest


def find_sheet(args):
    if args.xlsx:
        return Path(args.xlsx)
    if args.url:
        return sheet_download(args.url)
    saved = TOOLS / "sheet_url.txt"
    if saved.exists() and saved.read_text().strip():
        return sheet_download(saved.read_text().strip())
    found = list((P986 / "data").glob("*.xlsx")) + list(Path.home().glob("Downloads/P986-ALPHA*.xlsx"))
    if not found:
        sys.exit("No spreadsheet found. Use --xlsx FILE, --url LINK, or save a link in tools/sheet_url.txt")
    return max(found, key=lambda p: p.stat().st_mtime)


# ------------------------------------------------------------------------ main

def numbered_fronts(folder):
    d = CARDS / folder / "fronts"
    if not d.is_dir():
        return None
    return sorted((p.stem for p in d.glob("*.webp") if p.stem.isdigit()), key=int)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--xlsx", help="path to a downloaded copy of the sheet")
    ap.add_argument("--url", help="Google Sheets link")
    args = ap.parse_args()

    path = find_sheet(args)
    print(f"Sheet: {path}")
    wb = openpyxl.load_workbook(path, data_only=True)

    all_cards, groups, problems = [], [], []
    used_ids = {}

    for key, label, folder, sheet, landscape in GROUPS:
        if sheet not in wb.sheetnames:
            problems.append(f"{key}: the sheet has no tab called '{sheet}'")
            continue
        records = []
        for rec in read_records(wb, sheet, key):
            for _ in range(rec.pop("_copies", 1)):
                records.append(OrderedDict(rec))

        # which image files are cards? every numbered front except the face-only ones
        stems = numbered_fronts(folder)
        skip = {int(n) for n in FACE_ONLY.get(folder, [])}
        if stems is None:                                    # no images here (yet): assume 00, 01, ...
            width = 3 if len(records) > 100 else 2
            stems = [f"{n:0{width}d}" for n in range(len(records))]
        else:
            stems = [s for s in stems if int(s) not in skip]
            if len(stems) != len(records):
                more = len(stems) - len(records)
                problems.append(
                    f"{key}: the sheet has {len(records)} cards (Copies > 0) but {folder}/fronts has "
                    f"{len(stems)} card images" + (f" (after skipping face-only {sorted(skip)})" if skip else "")
                    + (f" - {more} image(s) too many; if they are the other face of a double-sided card, "
                       f"add their numbers to tools/face_only_fronts.json" if more > 0
                       else f" - {-more} image(s) missing, or sheet rows with Copies = 0 that need 1"))
                continue

        backs = CARDS / folder / "backs"
        has_dir = backs.is_dir()
        generic = f"cards/{folder}/backs/back.webp"
        if has_dir and not (backs / "back.webp").exists():
            generic = None

        for stem, rec in zip(stems, records):
            base = f"{key}-{slug(rec['name']) or 'placeholder'}"
            used_ids[base] = used_ids.get(base, 0) + 1
            cid = base if used_ids[base] == 1 else f"{base}-{used_ids[base]}"
            special = f"cards/{folder}/backs/{stem}_back.webp"
            card = OrderedDict(id=cid, group=key, number=stem,
                               image=f"cards/{folder}/fronts/{stem}.webp",
                               back=special if has_dir and (backs / f"{stem}_back.webp").exists() else generic)
            card.update(rec)
            all_cards.append(card)
        groups.append(OrderedDict(key=key, label=label, folder=folder, landscape=landscape, count=len(records)))
        print(f"{folder:6} {len(records):3} cards")

    if problems:
        print("\nNOT WRITTEN - fix these first:", file=sys.stderr)
        for p in problems:
            print("  -", p, file=sys.stderr)
        sys.exit(1)

    OUT.write_text(json.dumps(OrderedDict(version=2, groups=groups, cards=all_cards),
                              ensure_ascii=False, indent=1) + "\n")
    print(f"\n{len(all_cards)} cards -> {OUT.relative_to(P986.parent)}")


if __name__ == "__main__":
    main()
