#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
sculta eval --strict --scene --out "$work/raw.glb" workshop/rim.sculta
hullyeah eval --in "$work/raw.glb" --out "$work/rim.glb" -e '| weld(preserve_parts=true) | fix_normals() | assert(watertight)'
jolteon render "$work/rim.glb" --mode pt --spp 12 --env studio_3point --az 10 --el 65 --res 256x160 --out "$work/rim.png"
bonedry eval --out "$work/walk.glb" workshop/step.bd
gzip -nc "$work/rim.glb" > "$work/rim.bytes"
python3 workshop/stride.py "$work/walk.glb"
cp "$work/rim.bytes" "$work/rim.png" godot/
