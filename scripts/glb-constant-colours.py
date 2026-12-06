"""Move a GLB's vertex colours that are the same on every corner of a part into its material: three.js multiplies the
base colour by the vertex colour, so the base colour times that one colour draws the same, and the part loses its
COLOR_0, which kept it from being merged with parts without one. A material its parts use with different colours is
copied, one per colour. Parts whose corners differ in colour keep theirs.

python -B scripts/glb-constant-colours.py model.glb [...]   (rewrites each file in place and prints what it moved)
"""
import importlib.util
import sys
from pathlib import Path

import numpy as np

spec = importlib.util.spec_from_file_location('without_skin', Path(__file__).with_name('glb-without-skin.py'))
skin = importlib.util.module_from_spec(spec)
spec.loader.exec_module(skin)
parts = skin.parts


def constant(gltf, binary, primitive):
    """The one colour, as RGBA, on every corner of the part, or None."""
    rows = skin.accessor(gltf, binary, primitive['attributes']['COLOR_0'])
    if not np.all(rows == rows[0]):
        return None
    return [*rows[0], 1][:4]


def moved(gltf, binary):
    """How many parts gave their colour to their material."""
    copies, count = {}, 0
    for mesh in gltf['meshes']:
        for primitive in mesh['primitives']:
            if 'COLOR_0' not in primitive['attributes'] or 'material' not in primitive:
                continue
            colour = constant(gltf, binary, primitive)
            if colour is None:
                continue
            key = (primitive['material'], tuple(round(c, 6) for c in colour))
            if key not in copies:
                material = dict(gltf['materials'][primitive['material']])
                pbr = material['pbrMetallicRoughness'] = dict(material.get('pbrMetallicRoughness', {}))
                pbr['baseColorFactor'] = [a * b for a, b in zip(pbr.get('baseColorFactor', [1, 1, 1, 1]), colour)]
                gltf['materials'].append(material)
                copies[key] = len(gltf['materials']) - 1
            primitive['material'] = copies[key]
            del primitive['attributes']['COLOR_0']
            count += 1
    return count


if __name__ == '__main__':
    for name in sys.argv[1:]:
        path = Path(name)
        gltf, binary = skin.glb.read(path)
        count = moved(gltf, binary)
        parts.save(path, gltf, binary)
        print(f'{path}: {count} parts gave their colour to {len(gltf["materials"])} materials')
