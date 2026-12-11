#!/usr/bin/env python3
"""
Build the P986 card catalogue from the ALPHA workbook.

    python3 P986/tools/build_card_data.py --xlsx path/to/P986-ALPHA.xlsx

Needs:  pip install openpyxl

What it does
  1. Reads every sheet of the workbook and keeps the records with Copies > 0.
     Each record is ONE card (physical copy counts are ignored - OOAK).
     Repeated titles with different text stay separate cards.
  2. Looks at the exported images in cards/fronts/NNN.webp. The exports contain
     print copies, so identical images are collapsed (first one wins); what is
     left must line up 1:1, in order, with the workbook records of that sheet.
     If the counts differ the script stops instead of guessing.
  3. Assigns every card the path  cards/<FOLDER>/fronts/XX.webp  (XX = its
     position in the group: 00, 01, ...). NO images are copied or renamed;
     the folders are expected to hold the final exports under those names.
  4. Backs: cards/<FOLDER>/backs/back.webp is the generic back. If
     cards/<FOLDER>/backs/XX_back.webp exists on disk, that card uses it
     instead (found by scanning the folder, so run this AFTER adding the images).
  5. Writes   cards/cards.json     the text database (name, type, mana cost,
                                   rules text, flavour text, image path, ...)
              cards/manifest.json  the light-weight list the gallery loads

Re-run it whenever the workbook or the exports change.
"""
import argparse
import hashlib
import json
import re
import sys
import unicodedata
from collections import OrderedDict, defaultdict
from pathlib import Path

import openpyxl

P986 = Path(__file__).resolve().parent.parent
CARDS = P986 / "cards"

# key, label, folder, workbook sheet, first export id, last export id, landscape
GROUPS = [
    ("npc",    "NPCs",    "NPC",   "Sync NPCs",    0,  19, False),
    ("foe",    "FOEs",    "FOE",   "Sync FOEs",   20,  39, False),
    ("eyes",   "Eyes",    "EYE",   "Sync EYES",   40,  69, False),
    ("ex",     "EX (Blessings, Curses, Keywords)", "EX", "Sync EX", 70, 109, False),
    ("souls",  "Souls",   "SOUL",  "Sync SOULs", 110, 119, False),
    ("items",  "Items",   "ITEM",  "Sync ITEMs", 120, 229, False),
    ("mobs",   "Mobs",    "MOB",   "Sync MOBs",  230, 364, False),
    ("buddys", "Buddies", "BUDDY", "Sync BUDDYs", 365, 379, False),
    ("spells", "Spells",  "SPELL", "Sync Spells3", 380, 549, False),
    ("scenes", "Scenes (Map cards)", "SCENE", "Sync Scene", 550, 613, True),
]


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


def digest(path):
    return hashlib.sha1(Path(path).read_bytes()).hexdigest()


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
        if not re.search(r"[A-Za-z0-9]", name):          # '-' = unfinished placeholder card
            card["placeholder"] = True
            card["_copies"] = max(1, int(float(d.get("Copies"))))   # blank cards players fill in: one entry per copy
        cards.append(card)
    return cards


# ------------------------------------------------------------------------ main

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--xlsx", required=True, help="path to P986-ALPHA.xlsx")
    args = ap.parse_args()

    wb = openpyxl.load_workbook(args.xlsx, data_only=True)

    all_cards, manifest_groups, db_groups = [], [], []
    used_ids = defaultdict(int)
    problems = []
    total = 0

    for key, label, folder, sheet, first, last, landscape in GROUPS:
        records = read_records(wb, sheet, key)

        # Old flat exports (cards/fronts/NNN.webp), if still present, are used
        # as a sanity check: identical print copies are collapsed and the count
        # must equal the workbook. Without them the workbook order is trusted.
        ids = []
        if (CARDS / "fronts").is_dir():
            seen = set()
            for i in range(first, last + 1):
                f = CARDS / "fronts" / f"{i:03d}.webp"
                if f.exists() and digest(f) not in seen:
                    seen.add(digest(f))
                    ids.append(i)
            if len(ids) != len(records):
                problems.append(f"{key}: {len(records)} workbook cards but {len(ids)} distinct images "
                                f"in exports {first:03d}-{last:03d}")
                continue
        else:
            ids = list(range(len(records)))

        # Naming convention (the images themselves are never copied or renamed):
        #   cards/<FOLDER>/fronts/XX.webp   XX = position in the group, 00, 01, ...
        #   cards/<FOLDER>/backs/00_back.webp  default back of the group
        #   cards/<FOLDER>/backs/XX_back.webp  only for cards whose back differs
        # Blank placeholder cards (e.g. the buddy players draw themselves) are
        # kept once per printed copy; every other card stays one-of-a-kind.
        exp_ids, exp_recs = [], []
        for i, rec in zip(ids, records):
            for _ in range(rec.pop("_copies", 1)):
                exp_ids.append(i)
                exp_recs.append(OrderedDict(rec))
        ids, records = exp_ids, exp_recs
        width = max(2, len(str(len(records) - 1)))
        fronts_dir = CARDS / folder / "fronts"
        if fronts_dir.is_dir():
            have = sorted(int(p.stem) for p in fronts_dir.glob("*.webp") if p.stem.isdigit())
            if have != list(range(len(records))):
                extra = [f"{n:02d}" for n in have if n >= len(records)]
                gaps = [f"{n:02d}" for n in range(len(records)) if n not in have]
                problems.append(
                    f"{key}: workbook has {len(records)} cards but {fronts_dir} holds {len(have)} numbered fronts"
                    + (f"; no workbook row for: {', '.join(extra)}" if extra else "")
                    + (f"; missing files: {', '.join(gaps)}" if gaps else ""))
                continue

        backs_dir = CARDS / folder / "backs"
        default_back = f"cards/{folder}/backs/back.webp"

        g_cards, overrides = [], {}
        for n, (i, rec) in enumerate(zip(ids, records)):
            base = f"{key}-{slug(rec['name']) or 'placeholder'}"
            used_ids[base] += 1
            cid = base if used_ids[base] == 1 else f"{base}-{used_ids[base]}"
            xx = f"{n:0{width}d}"
            card = OrderedDict(id=cid, group=key)
            card.update(rec)
            card["image"] = f"cards/{folder}/fronts/{xx}.webp"
            card["export"] = f"{i:03d}"
            all_cards.append(card)
            g_cards.append(card)
            if (backs_dir / f"{xx}_back.webp").exists():       # special back found on disk
                overrides[cid] = f"cards/{folder}/backs/{xx}_back.webp"

        # The generic back is only needed by cards that have no XX_back.webp of their own.
        if backs_dir.is_dir() and not (backs_dir / "back.webp").exists() and len(overrides) < len(g_cards):
            problems.append(f"{key}: {backs_dir}/back.webp (generic back) is missing, and "
                            f"{len(g_cards) - len(overrides)} card(s) have no XX_back.webp")

        entry = OrderedDict(key=key, label=label, folder=folder, landscape=landscape,
                            back=default_back)
        if overrides:
            entry["backOverrides"] = overrides
        entry["cards"] = [OrderedDict(id=c["id"], name=c["name"], front=c["image"]) for c in g_cards]
        manifest_groups.append(entry)
        db_groups.append(OrderedDict(key=key, label=label, folder=folder,
                                     landscape=landscape, count=len(g_cards)))
        total += len(g_cards)
        print(f"{folder:6} {len(g_cards):3} cards  ({len(overrides)} special back(s) found)")

    if problems:
        print("\nNOT WRITTEN - fix these first:", file=sys.stderr)
        for p in problems:
            print("  -", p, file=sys.stderr)
        sys.exit(1)

    (CARDS / "manifest.json").write_text(
        json.dumps(OrderedDict(version=2, groups=manifest_groups), ensure_ascii=False, indent=1) + "\n")
    (CARDS / "cards.json").write_text(
        json.dumps(OrderedDict(version=1, groups=db_groups, cards=all_cards),
                   ensure_ascii=False, indent=1) + "\n")
    print(f"\n{total} cards -> cards/cards.json, cards/manifest.json")
    ph = [c["id"] for c in all_cards if c.get("placeholder")]
    if ph:
        print("Placeholder cards (name is '-'): " + ", ".join(ph))


if __name__ == "__main__":
    main()
