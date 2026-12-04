#!/bin/sh
# The 2D side atlases of the 3D soldiers (game-ready/vojnici/*-iz-3d): Blender frames, pixel art, atlas.
# Run from the project root with Blender 4.5; the frames go to $1 (a temporary folder).
set -e
T="${1:?a temporary folder}"; B="${BLENDER:-/c/Program Files/Blender Foundation/Blender 4.5/blender.exe}"; H="$(pwd -W 2>/dev/null || pwd)"
M="$H/assets/models/character/soldier"; R="$H/assets/models/weapon/rifle.fbx"; D="$H/scripts/sprites-from-3d"
mkdir -p "$T/raw"
# soldier | model | picture | standing height and ground in Blender units, from measuring the model
for spec in "nemac|german-soldier/model.fbx|german-soldier/german-soldier-pixel-art/uniform-feldgrau-hair.webp|2.4697|0.0421" \
  "nikoletina|soviet-partisan/model.fbx|soviet-partisan/nikoletina-pixel-art.webp|2.4926|0.0231" "cetnik|cetnik/model.fbx|-|2.4863|0.0001"; do
  IFS='|' read n f p t g <<EOT
$spec
EOT
  [ "$p" != "-" ] && p="$M/$p"
  for c in "idle|Rifle Idle|4|1" "walk|Rifle Walk|8|1" "run|Rifle Run|8|1" "attack|Firing Rifle|4|0" "hit|Rifle Hit Flinch|4|0" "dead|Rifle Death|4|0"; do
    IFS='|' read k clip cnt loc <<EOT
$c
EOT
    "$B" -b -P "$D/render.py" -- "$M/$f" "$p" "$M/animations/$clip.fbx" "$R" "$T/raw/${n}_${k}" "$cnt" "$t" "$g" "$loc" >/dev/null
  done
done
python "$D/ink.py" "$T/raw" "$T/px" 32
python "$D/pack.py" "$T/px" "$H/assets/images/game-ready/vojnici"
