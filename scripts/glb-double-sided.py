"""Draw a GLB's two-sided sheets as one face: of each pair of twins in one primitive, the same corners with opposite
windings, as SketchUp exports a face seen from both sides, one goes and the other moves to a double-sided copy of the
material, which three.js lights from the side the eye is on, as the twin was. The material itself stays one-sided, as
its other faces show only their front: an inner face drawn from behind would show through the outer one it lies on.
Decimation cannot collapse a sheet whose two sides share its corners, so this comes before it. Twins in different materials, a wing grey below and camouflaged above, stay.

python -B scripts/glb-double-sided.py model.glb [...]   (rewrites the files in place and prints what it dropped)
"""
import importlib.util
import sys
from pathlib import Path

import numpy as np

spec = importlib.util.spec_from_file_location('weld', Path(__file__).with_name('glb-weld.py'))
weld = importlib.util.module_from_spec(spec)
spec.loader.exec_module(weld)
skin, pieces = weld.skin, weld.pieces


def two_sided(gltf, material):
    """The index of a double-sided copy of the material, made once."""
    name = gltf['materials'][material].get('name', '') + ' two-sided'
    for i, made in enumerate(gltf['materials']):
        if made.get('name') == name:
            return i
    gltf['materials'].append(dict(gltf['materials'][material], name=name, doubleSided=True))
    return len(gltf['materials']) - 1


def single_sided(gltf, binary):
    """The bytes with one face of each pair of twins, and how many triangles went."""
    dropped, done = 0, set()
    for mesh in gltf['meshes']:
        for primitive in mesh['primitives']:
            if primitive.get('mode', 4) != 4 or id(primitive) in done:
                continue
            done.add(id(primitive))
            points = skin.accessor(gltf, binary, primitive['attributes']['POSITION'])
            triangles = weld.corners(gltf, binary, primitive, len(points)).reshape(-1, 3).astype(np.int64)
            _, place = np.unique(points.round(5), axis=0, return_inverse=True)
            place = place.ravel()[triangles]
            unpaired, sheets, twins = {}, [], set()
            for t, corners in enumerate(place):
                key = tuple(sorted(corners))
                if key in unpaired and len(set(key)) == 3:
                    sheets.append(unpaired.pop(key))
                    twins.add(t)
                else:
                    unpaired[key] = t
            if sheets:
                dropped += len(twins)
                faces = [t for t in range(len(triangles)) if t not in twins and t not in set(sheets)]
                sheet = dict(primitive, attributes=dict(primitive['attributes']),
                             material=two_sided(gltf, primitive['material']))
                binary = pieces.with_indices(gltf, binary, sheet, triangles[sheets])
                binary = pieces.with_indices(gltf, binary, primitive, triangles[faces])
                mesh['primitives'].append(sheet)
                done.add(id(sheet))
    return weld.compacted(gltf, binary), dropped


if __name__ == '__main__':
    for name in sys.argv[1:]:
        path = Path(name)
        gltf, binary = skin.glb.read(path)
        binary, dropped = single_sided(gltf, binary)
        if dropped:
            skin.glb.write(path, gltf, binary)
        print(f'{name}: {dropped} twins dropped')
