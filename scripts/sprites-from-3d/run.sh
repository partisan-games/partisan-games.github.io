#!/bin/sh
# The 2D side atlas of a 3D soldier of the catalogue, as the catalogue builds him: his poses from the game's code,
# drawn by Blender 4.5 with black lines, made pixel art and packed in game-ready/vojnici/<name>/side.webp.
# Run from the project root: run.sh <temporary folder> <name> <story> <look> <weapon>, as
# run.sh /tmp/x nemac-strelac nemacki-vojnik-3d feldgrau karabiner-98
set -e
T="${1:?a temporary folder}"; NAME="${2:?a name}"; B="${BLENDER:-/c/Program Files/Blender Foundation/Blender 4.5/blender.exe}"
D="scripts/sprites-from-3d"
mkdir -p "$T/raw"
echo '{"idle":[4,true],"walk":[8,true],"run":[8,true],"attack":[4,false],"hit":[4,false],"dead":[4,false]}' > "$T/clips.json"
node --disable-warning=ExperimentalWarning --import ./tests/unit/setup/register.js "$D/poses.js" "$3" "$4" "$5" "$T/clips.json" "$T/$NAME.json"
"$B" -b -P "$D/draw.py" -- "$T/$NAME.json" "$T/raw/$NAME" >/dev/null 2>&1
python "$D/ink.py" "$T/raw" "$T/px" 32
python "$D/pack.py" "$T/px" "$T/raw" assets/images/game-ready/vojnici "$NAME"
