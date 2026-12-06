#!/usr/bin/env python3
"""Small map for a photo album: where its photos were taken.

Reads the photo locations kept privately on this Mac (photos/albums/<album>/.meta.json, written when the
photos come in), rounds them to about 100 m, draws a muted OpenStreetMap snapshot of the area into
content/photos/<album>/map.jpg and stores each photo's position on that image (mx, my in %) in the album's
photos.json. Exact coordinates never leave this Mac; the website only gets the picture and the % positions.
Tiles: tile.openstreetmap.org via scripts/map_snapshots.py (cached, low volume, credited under the map).

Usage: python3 scripts/album_map.py <album> [--force]
"""
import json
import math
import sys
from pathlib import Path

from PIL import Image, ImageEnhance, ImageOps

sys.path.insert(0, str(Path(__file__).parent))
from map_snapshots import TILE, lonlat_to_px, tile   # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
MAXW, MAXH, PAD = 1600, 1600, 110    # the map is cut to the area of the photos (largest zoom that fits)


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if not args:
        sys.exit(__doc__)
    slug = args[0]
    bundle = ROOT / "content" / "photos" / slug
    meta = json.loads((ROOT / "photos" / "albums" / slug / ".meta.json").read_text())
    items = json.loads((bundle / "photos.json").read_text())
    pts = {}
    for p in items:
        g = (meta.get(p["name"]) or {}).get("gps")
        if g and not p.get("nomap"):
            pts[p["name"]] = (round(g[0], 3), round(g[1], 3))          # about 100 m
    if not pts:
        sys.exit(f"album_map: no photo locations for {slug}")
    lats = [v[0] for v in pts.values()]
    lons = [v[1] for v in pts.values()]
    z = 17
    while z > 2:
        x0, y1 = lonlat_to_px(min(lons), min(lats), z)
        x1, y0 = lonlat_to_px(max(lons), max(lats), z)
        if x1 - x0 <= MAXW - 2 * PAD and y1 - y0 <= MAXH - 2 * PAD:
            break
        z -= 1
    x0, y1 = lonlat_to_px(min(lons), min(lats), z)
    x1, y0 = lonlat_to_px(max(lons), max(lats), z)
    W = max(int(x1 - x0) + 2 * PAD, 700)
    H = max(int(y1 - y0) + 2 * PAD, 600)
    left, top = (x0 + x1) / 2 - W / 2, (y0 + y1) / 2 - H / 2
    out = bundle / "map.jpg"
    if "--force" in sys.argv or not out.exists() or json.loads((ROOT / "photos" / "albums" / slug / ".map.json").read_text() if (ROOT / "photos" / "albums" / slug / ".map.json").exists() else "{}") != {"z": z, "left": left, "top": top, "w": W, "h": H}:
        img = Image.new("RGB", (W, H))
        for tx in range(int(left // TILE), int((left + W) // TILE) + 1):
            for ty in range(int(top // TILE), int((top + H) // TILE) + 1):
                img.paste(tile(z, tx, ty), (int(tx * TILE - left), int(ty * TILE - top)))
        img = ImageEnhance.Color(img).enhance(0.25)                       # muted, so the markers stand out
        img = ImageEnhance.Contrast(img).enhance(0.9)
        img.save(out, quality=80, optimize=True, progressive=True)
        (ROOT / "photos" / "albums" / slug / ".map.json").write_text(json.dumps({"z": z, "left": left, "top": top, "w": W, "h": H}))
    for p in items:
        p.pop("mx", None); p.pop("my", None)
        if p["name"] in pts:
            la, lo = pts[p["name"]]
            x, y = lonlat_to_px(lo, la, z)
            p["mx"], p["my"] = round((x - left) / W * 100, 1), round((y - top) / H * 100, 1)
    (bundle / "photos.json").write_text(json.dumps(items, indent=1, ensure_ascii=False) + "\n")
    print(f"album_map: {slug}: map at zoom {z}, {len(pts)} of {len(items)} photos placed")
    import place_maps                     # places visited more than once: combined maps
    place_maps.main()


if __name__ == "__main__":
    main()
