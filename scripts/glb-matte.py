"""Sets the metalness of a GLB's materials that leave it out to 0, as a Sketchfab glTF often does: glTF then takes 1,
and the blue channel of `metallicRoughnessTexture` makes the model shine like polished steel. Their roughness map
stays; a material that names its metalness keeps it.

python -B scripts/glb-matte.py model.glb...
"""
import importlib.util
import sys
from pathlib import Path

spec = importlib.util.spec_from_file_location('pv', Path(__file__).with_name('paint-vehicles.py'))
pv = importlib.util.module_from_spec(spec)
spec.loader.exec_module(pv)

for path in map(Path, sys.argv[1:]):
    gltf, binary = pv.read_glb(path.read_bytes())
    unnamed = [m for m in gltf['materials'] if 'metallicFactor' not in m.setdefault('pbrMetallicRoughness', {})]
    for material in unnamed:
        material['pbrMetallicRoughness']['metallicFactor'] = 0
    if unnamed:
        pv.write_glb(path, gltf, binary)
    print(path, len(unnamed), 'matte')
