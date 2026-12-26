#!/bin/sh
set -eu
rc=upstream/recastnavigation/Recast
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
g++ -O2 -std=c++17 -I"$rc/Include" -Iupstream/raylib/src sidewalks.cpp "$rc"/Source/*.cpp -o "$tmp/bake"
"$tmp/bake" > "$tmp/nav.json"
mv "$tmp/nav.json" sidewalks.json
