#!/bin/sh
set -eu
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
oz=upstream/ozz-animation
g++ -std=c++17 -Wno-ignored-attributes -O2 -I"$oz/include" gait.cpp "$oz/src/animation/runtime/blending_job.cc" -o "$tmp/gait"
"$tmp/gait" > "$tmp/gait.json"
mv "$tmp/gait.json" gait.json
