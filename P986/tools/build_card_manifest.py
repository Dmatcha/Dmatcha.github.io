#!/usr/bin/env python3
"""
Build the gallery's card manifest and shared card backs.

What it does
  1. Looks at every card ID in GROUPS (a contiguous ID range per card type).
  1b. Drops print copies: if several IDs have byte-identical fronts, only the
      first is listed, so every card appears once in the gallery.
  2. Reads the existing per-card backs (cards/backs/NNN_back.webp), finds which
     ones are byte-identical, and writes ONE shared file per distinct back:
         cards/<FOLDER>/back.webp      (the back most cards in the group use)
         cards/<FOLDER>/back-2.webp    (any other distinct back in the group)
         ...
  3. Writes cards/manifest.json, which gallery.js reads.

It never moves, renames or deletes anything in cards/fronts or cards/backs, so
player*.html, host*.html and dreamer/*.html keep working. Safe to re-run.

When you add or re-export cards:  edit GROUPS below if the ID ranges changed,
then run   python3 P986/tools/build_card_manifest.py

Later, if you move fronts into e.g. cards/NPC/front/, change FRONT_PATTERN (or a
single group's "front") and re-run - nothing else needs to change.
"""
import hashlib
import json
import shutil
import sys
from collections import OrderedDict
from pathlib import Path

P986 = Path(__file__).resolve().parent.parent          # .../P986
CARDS = P986 / "cards"

# Paths in the manifest are relative to P986/gallery.html.
FRONT_PATTERN = "cards/fronts/{id}.webp"                # {id} -> 000, 001, ...
OLD_BACK_PATTERN = "backs/{id}_back.webp"               # relative to cards/

# key, label, folder, first id, last id (inclusive), landscape?
GROUPS = [
    ("npc",    "NPCs",                         "NPC",     0,  19, False),
    ("foe",    "FOEs",                         "FOE",    20,  39, False),
    ("eyes",   "Eyes",                         "EYE",    40,  69, False),
    ("ex",     "EX (Blessings, Curses, Keywords)", "EX",  70, 109, False),
    ("souls",  "Souls",                        "SOUL",  110, 119, False),
    ("items",  "Items",                        "ITEM",  120, 229, False),
    ("mobs",   "Mobs",                         "MOB",   230, 364, False),
    ("buddys", "Buddies",                      "BUDDY", 365, 379, False),
    ("spells", "Spells",                       "SPELL", 380, 549, False),
    ("scenes", "Scenes",                       "SCENE", 550, 613, True),
]


def digest(path: Path) -> str:
    return hashlib.sha1(path.read_bytes()).hexdigest()


def main() -> int:
    if not (CARDS / "fronts").is_dir() or not (CARDS / "backs").is_dir():
        print(f"Expected {CARDS}/fronts and /backs to exist.", file=sys.stderr)
        return 1

    covered = set()
    groups_out = []
    bytes_before = bytes_after = 0

    for key, label, folder, first, last, landscape in GROUPS:
        all_ids = list(range(first, last + 1))
        covered.update(all_ids)

        # The images on disk are print copies (e.g. 3 identical Eyes cards).
        # The gallery shows every card once, so keep only the first of each
        # byte-identical front.
        ids = []
        seen_fronts = set()
        for i in all_ids:
            front = CARDS / FRONT_PATTERN.replace("cards/", "").format(id=f"{i:03d}")
            if not front.exists():
                print(f"  ! missing front for {i:03d} ({key})", file=sys.stderr)
                continue
            fh = digest(front)
            if fh in seen_fronts:
                continue
            seen_fronts.add(fh)
            ids.append(i)

        # id -> content hash of its current back
        by_hash = OrderedDict()                      # hash -> [ids], first-seen order
        src_for_hash = {}
        for i in ids:
            back = CARDS / OLD_BACK_PATTERN.format(id=f"{i:03d}")
            if not back.exists():
                print(f"  ! missing back for {i:03d} ({key})", file=sys.stderr)
                continue
            h = digest(back)
            by_hash.setdefault(h, []).append(i)
            src_for_hash.setdefault(h, back)
            bytes_before += back.stat().st_size

        # most common back becomes back.webp, the rest back-2.webp, back-3.webp ...
        ordered = sorted(by_hash.items(), key=lambda kv: (-len(kv[1]), kv[1][0]))
        outdir = CARDS / folder
        outdir.mkdir(exist_ok=True)
        wanted = set()
        default_url = None
        overrides = {}
        for n, (h, members) in enumerate(ordered, start=1):
            name = "back.webp" if n == 1 else f"back-{n}.webp"
            wanted.add(name)
            dest = outdir / name
            if not dest.exists() or digest(dest) != h:
                shutil.copyfile(src_for_hash[h], dest)
            bytes_after += dest.stat().st_size
            url = f"cards/{folder}/{name}"
            if n == 1:
                default_url = url
            else:
                for i in members:
                    overrides[str(i)] = url

        # drop stale back-N files from an earlier run
        for stale in outdir.glob("back*.webp"):
            if stale.name not in wanted:
                stale.unlink()

        entry = OrderedDict(
            key=key, label=label, folder=folder, landscape=landscape,
            front=FRONT_PATTERN, back=default_url,
        )
        if overrides:
            entry["backOverrides"] = overrides
        entry["ids"] = ids
        groups_out.append(entry)
        print(f"{folder:6} ids {first:03d}-{last:03d}: {len(all_ids):3} images -> "
              f"{len(ids):3} unique cards, {len(ordered)} distinct back(s)")

    # anything on disk that no group claims?
    on_disk = {int(p.stem) for p in (CARDS / "fronts").glob("*.webp") if p.stem.isdigit()}
    orphans = sorted(on_disk - covered)
    if orphans:
        print(f"\n! {len(orphans)} front image(s) are not in any group "
              f"(first: {orphans[:5]}). Add them to GROUPS.", file=sys.stderr)

    manifest = OrderedDict(version=1, groups=groups_out)
    (CARDS / "manifest.json").write_text(json.dumps(manifest, indent=1) + "\n")

    print(f"\nWrote {CARDS / 'manifest.json'}")
    print(f"Backs: {bytes_before/1e6:.1f} MB across all cards -> "
          f"{bytes_after/1e6:.1f} MB of shared backs")
    return 0


if __name__ == "__main__":
    sys.exit(main())
