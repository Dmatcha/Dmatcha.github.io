#!/usr/bin/env bash
# Builds every tile folder that dreamer/worldmap.html expects.
#
# Usage:   ./make-tiles.sh [source_dir] [output_dir]
#   source_dir  folder with the two source PNGs   (default: ~/Projects/compresser)
#   output_dir  where the tile folders are written (default: ./dreamer/worldmap)
#
# Needs libvips:  sudo pacman -S libvips
# Tiles are cut from the ORIGINAL PNGs, never from the already-compressed WebPs,
# so the lossy compression is only applied once.
set -euo pipefail

SRC="${1:-$HOME/Projects/compresser}"
OUT="${2:-./dreamer/worldmap}"
REG="$SRC/2026-11-26 Oldworld Loremap Details Regions.png"
GEN="$SRC/2026-11-26 Oldworld Loremap Details Generic.png"

Q_NORMAL=50   # sharp tiles
Q_LOW=10      # "Data saver" tiles

[ -f "$REG" ] || { echo "Missing: $REG" >&2; exit 1; }
[ -f "$GEN" ] || { echo "Missing: $GEN" >&2; exit 1; }
command -v vips >/dev/null || { echo "vips not found (sudo pacman -S libvips)" >&2; exit 1; }
mkdir -p "$OUT"

tile() {   # tile <source png> <folder name> <webp quality>
  echo "==> $2  (Q=$3)"
  rm -rf "${OUT:?}/$2"
  # --background 0   : edge tiles are padded with black (the page background is black)
  # --skip-blanks -1 : never skip tiles, so dark map areas can't go missing
  vips dzsave "$1" "$OUT/$2" --layout google --tile-size 256 \
       --background 0 --skip-blanks -1 \
       --suffix ".webp[Q=$3,smart_subsample=true,effort=6]" \
       2> >(grep -v openslide >&2)
}

tile "$REG" worldmap-regions-web     "$Q_NORMAL"
tile "$GEN" worldmap-generic-web     "$Q_NORMAL"
tile "$REG" worldmap-regions-web-low "$Q_LOW"
tile "$GEN" worldmap-generic-web-low "$Q_LOW"

# Single-file versions (the page only uses worldmap-generic-web.webp as a no-JavaScript fallback)
for f in worldmap-regions-web.webp worldmap-generic-web.webp \
         worldmap-regions-web-low.webp worldmap-generic-web-low.webp; do
  [ -f "$SRC/$f" ] && cp -v "$SRC/$f" "$OUT/$f"
done

top=$(ls "$OUT/worldmap-regions-web" | grep -E '^[0-9]+$' | sort -n | tail -1)
echo
echo "Highest zoom folder: $top   (worldmap.html expects maxNativeZoom: 5)"
[ "$top" = "5" ] || echo "WARNING: set CFG.maxNativeZoom to $top in worldmap.html"
du -sh "$OUT"/worldmap-*-web "$OUT"/worldmap-*-web-low
echo "Tiles: $(find "$OUT"/worldmap-regions-web -name '*.webp' | wc -l) per layer"
