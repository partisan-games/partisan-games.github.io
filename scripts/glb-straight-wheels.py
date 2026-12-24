"""Turn a GLB's steered wheels straight: each named node that turns its part about the upright by an angle off a
quarter turn gets the nearest quarter turn instead, about the middle of its part, which stays in place. A straight
node is left as it is, so the script can run again.

python -B scripts/glb-straight-wheels.py model.glb NODE [...]   (rewrites the file in place)
"""
import importlib.util
import sys
from pathlib import Path

import numpy as np

spec = importlib.util.spec_from_file_location('without_pieces', Path(__file__).with_name('glb-without-pieces.py'))
pieces = importlib.util.module_from_spec(spec)
spec.loader.exec_module(pieces)
skin = pieces.skin


def corners(gltf, binary, index, place):
    """The corners of node `index` and all under it, placed by `place` on top of their own places below the node."""
    node = gltf['nodes'][index]
    found = []
    if 'mesh' in node:
        for primitive in gltf['meshes'][node['mesh']]['primitives']:
            local = skin.accessor(gltf, binary, primitive['attributes']['POSITION'])
            found.append((np.c_[local, np.ones(len(local))] @ place.T)[:, :3])
    for child in node.get('children', []):
        found += corners(gltf, binary, child, place @ skin.local(gltf['nodes'][child]))
    return found


def straightened(gltf, binary, name):
    index = next(i for i, node in enumerate(gltf['nodes']) if node.get('name') == name)
    node = gltf['nodes'][index]
    matrix = skin.local(node)
    turn = matrix[:3, :3]
    assert np.allclose(turn[1], [0, 1, 0]) and np.allclose(turn[:, 1], [0, 1, 0]), f'{name}: not turned about the upright'
    angle = np.arctan2(turn[0, 2], turn[0, 0])
    straight = np.round(angle / (np.pi / 2)) * np.pi / 2
    print(f'{name}: turned {np.degrees(straight - angle):.2f} degrees')
    if abs(straight - angle) < 1e-6:
        return
    points = np.concatenate(corners(gltf, binary, index, np.eye(4)))
    middle = (points.min(axis=0) + points.max(axis=0)) / 2
    c, s = round(np.cos(straight)), round(np.sin(straight))
    upright = np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]], float)
    placed = np.eye(4)
    placed[:3, :3] = upright
    placed[:3, 3] = turn @ middle + matrix[:3, 3] - upright @ middle
    node.pop('rotation', None), node.pop('translation', None), node.pop('scale', None)
    node['matrix'] = placed.T.reshape(-1).tolist()


if __name__ == '__main__':
    path = Path(sys.argv[1])
    gltf, binary = skin.glb.read(path)
    for name in sys.argv[2:]:
        straightened(gltf, binary, name)
    skin.parts.save(path, gltf, binary)
