#!/usr/bin/env python3
"""Put the Strava run photos online for the Running page.

Reads photos/strava/manifest.json (written by fetch_strava_photos.py; the photos stay on this Mac),
makes web versions (800 and 1600 px WebP, no EXIF), uploads them to Cloudflare R2 under strava/,
removes ones no longer in the manifest, and writes data/strava_photos.json: the list the Running page
uses online (photo key, size, run name, date and distance). Only that list goes to git.

Uses the R2 settings of the Write a Post app (~/Library/Application Support/Write a Post/r2.json)
and its R2 client (POST_EDITOR_DIR, default ~/Sites/post-editor/editor).
Usage: python3 scripts/upload_strava_photos.py
On any problem it prints a warning and leaves data/strava_photos.json as it was.
"""
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "photos", "strava")
WEB = os.path.join(SRC, "web")
DONE = os.path.join(SRC, ".uploaded.json")
OUT = os.path.join(ROOT, "data", "strava_photos.json")
SIZES = (800, 1600)
SUPPORT = os.environ.get("POST_EDITOR_SUPPORT") or os.path.expanduser("~/Library/Application Support/Write a Post")


def load(path, default):
    try:
        with open(path) as f:
            return json.load(f)
    except (OSError, ValueError):
        return default


def main():
    photos = load(os.path.join(SRC, "manifest.json"), None)
    if not photos:
        print("upload_strava_photos: no photos/strava/manifest.json; nothing to do")
        return 0
    try:
        from PIL import Image
        sys.path.insert(0, os.environ.get("POST_EDITOR_DIR") or os.path.expanduser("~/Sites/post-editor/editor"))
        from r2 import R2
        s = load(os.path.join(SUPPORT, "r2.json"), {})
        client = R2(s["account_id"], s["access_key_id"], s["secret_access_key"], s["bucket"])
    except Exception as e:  # never break the local build because of this
        print(f"upload_strava_photos: skipped ({e})", file=sys.stderr)
        return 0

    os.makedirs(WEB, exist_ok=True)
    done = set(load(DONE, []))
    items, want = [], set()
    for p in photos:
        src = os.path.join(ROOT, p["file"])
        if not os.path.exists(src):
            continue
        stem = os.path.relpath(src, SRC).rsplit(".", 1)[0].replace(os.sep, "-")   # e.g. 20996116189-1
        with Image.open(src) as im:
            im = im.convert("RGB")
            for size in SIZES:
                local = os.path.join(WEB, f"{stem}-{size}.webp")
                if not os.path.exists(local):
                    v = im.copy()
                    v.thumbnail((size, size), Image.LANCZOS)
                    v.save(local, "WEBP", quality=80, method=6)       # WebP from PIL: no EXIF written
                want.add(f"strava/{stem}-{size}.webp")
            w, h = im.size
        items.append({"key": stem, "w": w, "h": h, "name": p.get("name", ""), "caption": p.get("caption", ""),
                      "date": p.get("date", ""), "km": p.get("km"), "url": p.get("url", "")})

    try:
        for key in sorted(want - done):
            with open(os.path.join(WEB, os.path.basename(key)), "rb") as f:
                client.put(key, f.read(), "image/webp")
            done.add(key)
        for key in sorted(done - want):
            try:
                client.delete(key)
            except Exception:
                pass
            done.discard(key)
    except Exception as e:
        print(f"upload_strava_photos: upload failed ({e}); keeping the old list", file=sys.stderr)
        with open(DONE, "w") as f:
            json.dump(sorted(done), f, indent=1)
        return 0
    with open(DONE, "w") as f:
        json.dump(sorted(done), f, indent=1)
    with open(OUT, "w") as f:
        json.dump(items, f, ensure_ascii=False, indent=1)
        f.write("\n")
    print(f"upload_strava_photos: {len(items)} photos online -> {os.path.relpath(OUT, ROOT)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
