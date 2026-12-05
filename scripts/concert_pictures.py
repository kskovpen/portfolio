#!/usr/bin/env python3
"""Find an artist photo on Deezer for each concert in data/concerts.yaml (festivals: the first act listed).
Writes data/concert_artists.json: name -> {picture, link}. Deezer's public search, no login needed.
Run again after adding concerts: python3 scripts/concert_pictures.py
"""
import json, os, re, sys, time, unicodedata, urllib.parse, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "data", "concert_artists.json")


def key(s):
    s = unicodedata.normalize("NFKD", s.replace("œ", "oe").replace("ø", "o")).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]", "", s.replace("&", "and"))


def names():
    out = []
    for line in open(os.path.join(ROOT, "data", "concerts.yaml"), encoding="utf-8"):
        m = re.search(r'artist: "([^"]+)"', line)
        if not m:
            continue
        n = m.group(1)
        if "fest: true" in line:
            n = re.search(r'with: "([^",]+)', line).group(1)
        out.append(n)
    return list(dict.fromkeys(out))


def main():
    have = {}
    try:
        have = json.load(open(OUT, encoding="utf-8"))
    except (OSError, ValueError):
        pass
    res = {}
    for n in names():
        if n in have:
            res[n] = have[n]
            continue
        q = urllib.parse.quote(n)
        try:
            with urllib.request.urlopen(f"https://api.deezer.com/search/artist?q={q}&limit=5", timeout=15) as r:
                data = json.load(r).get("data", [])
        except Exception as e:
            print(f"  {n}: failed ({e})", file=sys.stderr)
            continue
        same = [a for a in data if key(a["name"]) == key(n)]          # same name: take the best-known one
        hit = max(same, key=lambda a: a.get("nb_fan", 0)) if same else None
        if hit and "/artist//" not in hit.get("picture_medium", "/artist//"):
            res[n] = {"picture": hit["picture_medium"], "link": hit["link"]}
            print(f"  {n} -> {hit['name']}")
        else:
            print(f"  {n}: no match", file=sys.stderr)
        time.sleep(0.2)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(res, f, ensure_ascii=False, indent=1)
        f.write("\n")
    print(f"concert_pictures: {len(res)} artists with a photo")


if __name__ == "__main__":
    main()
