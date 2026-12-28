#!/bin/sh
# Prepare Poly Haven 1K sources with ImageMagick. Normal maps are OpenGL, linear.
set -eu
for src in green_metal_rust rust_coarse_01;do
 if [ "$src" = green_metal_rust ];then
  name=finish; gain=.24; floor=92; contrast=.98; base=35
 else
  name=alloy; gain=.42; floor=86; contrast=1.15; base=4
 fi
 convert ${src}_diffuse_1k.jpg -resize 512x512 -colorspace Gray -evaluate multiply "$gain" -evaluate add "$floor%" -quality 94 "$name-color.jpg"
 convert ${src}_rough_1k.jpg -resize 512x512 -colorspace Gray -evaluate multiply "$contrast" -evaluate add "$base%" -quality 96 "$name-rough.jpg"
 convert ${src}_nor_gl_1k.jpg -resize 512x512 -sampling-factor 4:4:4 -quality 97 "$name-normal.jpg"
done
