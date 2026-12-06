#!/usr/bin/env python3
"""Places visited more than once: one combined map per place, for the Travel page.

Trip albums (content/photos/<album>/, sections include "travel", with lat/lon of the place looked up by the
Write a Post app) are grouped by place: same city = same lat/lon rounded to 0.1 degree (about 10 km).
For every place with two or more trips this writes
  assets/maps/places/<place>.jpg   a muted OpenStreetMap snapshot covering the photos of all those trips
  data/place_groups/<place>.json         {key, names {lang: city}, albums [...newest first], points [{album, i, mx, my}]}
and removes the files of places that no longer have two trips. Photo locations come from the private
photos/albums/<album>/.meta.json (rounded to about 100 m); only % positions on the image go to git.
Run by scripts/album_map.py (so by the Write a Post app) after every album map; also on its own:
    python3 scripts/place_maps.py
"""
import json
import re
import sys
import tomllib
import unicodedata
from pathlib import Path

from PIL import Image, ImageEnhance

sys.path.insert(0, str(Path(__file__).parent))
from map_snapshots import TILE, lonlat_to_px, tile   # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
ALBUMS = ROOT / "content" / "photos"
OUT_IMG = ROOT / "assets" / "maps" / "places"
OUT_DATA = ROOT / "data" / "place_groups"
LANGS = ("en", "fr", "nl", "ru")
MAXW, MAXH, PAD = 1600, 1600, 110


def front_matter(path):
    text = path.read_text(encoding="utf-8")
    m = re.match(r"\+\+\+\n(.*?)\n\+\+\+", text, re.S)
    return tomllib.loads(m.group(1)) if m else {}


def slug(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-") or "place"


def trips():
    out = []
    for d in sorted(p for p in ALBUMS.iterdir() if p.is_dir()):
        en = d / "index.md"
        if not en.exists():
            continue
        fm = front_matter(en)
        if "travel" not in (fm.get("sections") or []) or "lat" not in fm or fm.get("draft"):
            continue
        names = {}
        for l in LANGS:
            f = d / ("index.md" if l == "en" else f"index.{l}.md")
            if f.exists():
                names[l] = (front_matter(f).get("place") or fm.get("place") or d.name).split(",")[0].strip()
        out.append({"slug": d.name, "date": str(fm.get("date", "")), "lat": fm["lat"], "lon": fm["lon"], "names": names})
    return out


def render(points, out):
    lats = [p[0] for p in points]
    lons = [p[1] for p in points]
    z = 17
    while z > 2:
        x0, y1 = lonlat_to_px(min(lons), min(lats), z)
        x1, y0 = lonlat_to_px(max(lons), max(lats), z)
        if x1 - x0 <= MAXW - 2 * PAD and y1 - y0 <= MAXH - 2 * PAD:
            break
        z -= 1
    x0, y1 = lonlat_to_px(min(lons), min(lats), z)
    x1, y0 = lonlat_to_px(max(lons), max(lats), z)
    W, H = max(int(x1 - x0) + 2 * PAD, 700), max(int(y1 - y0) + 2 * PAD, 600)
    left, top = (x0 + x1) / 2 - W / 2, (y0 + y1) / 2 - H / 2
    img = Image.new("RGB", (W, H))
    for tx in range(int(left // TILE), int((left + W) // TILE) + 1):
        for ty in range(int(top // TILE), int((top + H) // TILE) + 1):
            img.paste(tile(z, tx, ty), (int(tx * TILE - left), int(ty * TILE - top)))
    img = ImageEnhance.Contrast(ImageEnhance.Color(img).enhance(0.25)).enhance(0.9)
    out.parent.mkdir(parents=True, exist_ok=True)
    img.save(out, quality=80, optimize=True, progressive=True)
    return lambda la, lo: tuple(round(v, 1) for v in ((lonlat_to_px(lo, la, z)[0] - left) / W * 100,
                                                       (lonlat_to_px(lo, la, z)[1] - top) / H * 100))


def main():
    groups = {}
    for t in trips():
        groups.setdefault((round(t["lat"], 1), round(t["lon"], 1)), []).append(t)
    keep = set()
    for members in groups.values():
        if len(members) < 2:
            continue
        members.sort(key=lambda t: t["date"], reverse=True)
        key = slug(members[-1]["names"].get("en") or members[-1]["slug"])      # named after the first visit
        names = {l: members[-1]["names"].get(l) or members[-1]["names"].get("en") for l in LANGS}
        pts = []
        for t in members:
            meta_f = ROOT / "photos" / "albums" / t["slug"] / ".meta.json"
            meta = json.loads(meta_f.read_text()) if meta_f.exists() else {}
            items = json.loads((ALBUMS / t["slug"] / "photos.json").read_text())
            for i, p in enumerate(items):
                g = (meta.get(p["name"]) or {}).get("gps")
                if g and not p.get("nomap"):
                    pts.append((t["slug"], i, round(g[0], 3), round(g[1], 3)))
        data = {"key": key, "names": names, "albums": [t["slug"] for t in members], "points": []}
        if pts:
            place = render([(p[2], p[3]) for p in pts], OUT_IMG / f"{key}.jpg")
            seen = set()
            for a, i, la, lo in pts:
                mx, my = place(la, lo)
                if (a, mx, my) in seen:
                    continue                    # one dot per spot and trip
                seen.add((a, mx, my))
                data["points"].append({"album": a, "i": i, "mx": mx, "my": my})
        OUT_DATA.mkdir(parents=True, exist_ok=True)
        (OUT_DATA / f"{key}.json").write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n")
        keep.add(key)
        print(f"place_maps: {key}: {len(members)} trips, {len(data['points'])} dots")
    for d, ext in ((OUT_DATA, ".json"), (OUT_IMG, ".jpg")):
        if d.exists():
            for f in d.glob("*" + ext):
                if f.stem not in keep:
                    f.unlink()


if __name__ == "__main__":
    main()
