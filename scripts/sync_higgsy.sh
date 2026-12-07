#!/bin/sh
# Copy the Higgsy browser game into static/higgsy/ (served at /higgsy/).
# The game's source of truth is its own repo; rebuild it there (npm run build) and rerun this after changes.
set -e
SRC="${HIGGSY_SRC:-$HOME/Work/Developer/Higgsapp/HiggsyMobile/dist}"
DST="$(dirname "$0")/../static/higgsy"
[ -f "$SRC/index.html" ] || { echo "Higgsy not found at $SRC"; exit 1; }
mkdir -p "$DST"
rsync -a --delete "$SRC/" "$DST/"
echo "Higgsy synced from $SRC"
