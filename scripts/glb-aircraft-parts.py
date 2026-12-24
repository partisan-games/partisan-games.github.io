"""Give a one-colour aircraft from a print STL its parts: the triangles of the material `paint` that face down take the
material `under`, those whose middle lies in a box take `glass`, and the nodes whose name starts with `Propeller`
take `propeller`. Triangles keep their corners, so nothing moves; the colours come from scripts/paint-vehicles.py
(GLB_COLOURS). Boxes are in the model's own coordinates, as its nodes place it (y up). Reads a model without Draco
(scripts/glb-draco.mjs --undo).

python -B scripts/glb-aircraft-parts.py model.glb [--down=0.3] [--glass=X0,Y0,Z0:X1,Y1,Z1 ...]   (in place)
"""
import importlib.util
import sys
from pathlib import Path

import numpy as np

spec = importlib.util.spec_from_file_location('weld', Path(__file__).with_name('glb-weld.py'))
weld = importlib.util.module_from_spec(spec)
spec.loader.exec_module(weld)
pieces, skin = weld.pieces, weld.skin


def material(gltf, name):
    """The index of the material `name`, made as a matte copy of `paint` when the file lacks it."""
    names = [m.get('name') for m in gltf['materials']]
    if name in names:
        return names.index(name)
    made = {k: v for k, v in gltf['materials'][names.index('paint')].items() if k != 'extras'}
    if name == 'glass':  # the one shiny part of a matte aircraft
        made = {**made, 'pbrMetallicRoughness': {**made.get('pbrMetallicRoughness', {}), 'roughnessFactor': .3}}
    gltf['materials'].append({**made, 'name': name})
    return len(gltf['materials']) - 1


def split(gltf, binary, mesh, world, down, glass):
    paint = [m.get('name') for m in gltf['materials']].index('paint')
    kept = []
    for p in mesh['primitives']:
        if p.get('material') != paint:
            kept.append(p)
            continue
        index = weld.corners(gltf, binary, p, gltf['accessors'][p['attributes']['POSITION']]['count']).reshape(-1, 3)
        points = skin.accessor(gltf, binary, p['attributes']['POSITION'])
        points = points @ world[:3, :3].T + world[:3, 3]
        corners = points[index]
        normal = np.cross(corners[:, 1] - corners[:, 0], corners[:, 2] - corners[:, 0])
        length = np.linalg.norm(normal, axis=1)
        facing = np.divide(normal[:, 1], length, out=np.zeros(len(length)), where=length > 0)
        middle = corners.mean(axis=1)
        part = np.where(facing < -down, 'under', 'paint').astype(object)
        for lo, hi in glass:
            part[np.all((middle >= lo) & (middle <= hi), axis=1)] = 'glass'
        for name in ('paint', 'under', 'glass'):
            chosen = index[part == name]
            if not len(chosen):
                continue
            small = chosen.max() < 65535
            new = {**p, 'attributes': dict(p['attributes']), 'material': material(gltf, name)}
            binary, new['indices'] = pieces.appended(
                gltf, binary, chosen.astype(np.uint16 if small else np.uint32).tobytes(),
                {'componentType': 5123 if small else 5125, 'count': chosen.size, 'type': 'SCALAR'}, 34963)
            kept.append(new)
            print(f'  {name}: {len(chosen)} triangles')
    mesh['primitives'] = kept
    return binary


if __name__ == '__main__':
    path = Path(sys.argv[1])
    down = next((float(a.split('=')[1]) for a in sys.argv[2:] if a.startswith('--down=')), .3)
    glass = [tuple(np.array([float(v) for v in c.split(',')]) for c in a.split('=')[1].split(':'))
             for a in sys.argv[2:] if a.startswith('--glass=')]
    gltf, binary = skin.glb.read(path)
    assert 'KHR_draco_mesh_compression' not in gltf.get('extensionsUsed', []), 'undo Draco first'
    world = skin.worlds(gltf)
    for i, node in enumerate(gltf['nodes']):
        if 'mesh' not in node:
            continue
        mesh = gltf['meshes'][node['mesh']]
        if node.get('name', '').startswith('Propeller'):
            for p in mesh['primitives']:
                p['material'] = material(gltf, 'propeller')
        else:
            binary = split(gltf, binary, mesh, world[i], down, glass)
    skin.glb.write(path, gltf, weld.compacted(gltf, binary))
