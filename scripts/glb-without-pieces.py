"""Take pieces off a GLB whose parts are all one mesh: each connected piece of triangles that lies wholly inside one of
the boxes goes, the rest of its mesh stays. A box is given in the model's own coordinates, as its nodes place it, and
the script prints what it took, to check against what was meant.

python -B scripts/glb-without-pieces.py model.glb X0,Y0,Z0:X1,Y1,Z1 [...]   (rewrites the file in place)
"""
import importlib.util
import struct
import sys
from pathlib import Path

import numpy as np

spec = importlib.util.spec_from_file_location('without_skin', Path(__file__).with_name('glb-without-skin.py'))
skin = importlib.util.module_from_spec(spec)
spec.loader.exec_module(skin)


def pieces(positions, triangles):
    """The piece of each triangle: triangles that share a corner, by its place, are one piece."""
    _, corner = np.unique(positions.round(5), axis=0, return_inverse=True)
    parent = np.arange(corner.max() + 1)

    def root(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    for a, b, c in corner.reshape(-1)[triangles]:
        for other in (b, c):
            ra, ro = root(a), root(other)
            if ra != ro:
                parent[ro] = ra
    return np.array([root(corner.reshape(-1)[t[0]]) for t in triangles])


def without(gltf, binary, boxes):
    world = skin.worlds(gltf)
    for i, node in enumerate(gltf['nodes']):
        if 'mesh' not in node:
            continue
        for primitive in gltf['meshes'][node['mesh']]['primitives']:
            local = skin.accessor(gltf, binary, primitive['attributes']['POSITION'])
            placed = (np.c_[local, np.ones(len(local))] @ world[i].T)[:, :3]
            triangles = skin.accessor(gltf, binary, primitive['indices']).astype(np.uint32).reshape(-1, 3)
            piece = pieces(local, triangles)
            gone = np.zeros(len(triangles), bool)
            for low, high in boxes:
                for p in np.unique(piece):
                    corners = placed[triangles[piece == p].reshape(-1)]
                    if np.all(corners >= low) and np.all(corners <= high):
                        print(f'{node.get("name")}: a piece of {np.sum(piece == p)} triangles, '
                              f'{corners.min(axis=0).round(3)} to {corners.max(axis=0).round(3)}')
                        gone |= piece == p
            if gone.any():
                binary = with_indices(gltf, binary, primitive, triangles[~gone])
    return binary


def appended(gltf, binary, data, accessor, target):
    """The bytes with `data` added as a view of its own, and the index of `accessor`, which reads it."""
    binary += b'\0' * (-len(binary) % 4)
    gltf['bufferViews'].append({'buffer': 0, 'byteOffset': len(binary), 'byteLength': len(data), 'target': target})
    gltf['accessors'].append({**accessor, 'bufferView': len(gltf['bufferViews']) - 1})
    binary += data
    gltf['buffers'][0]['byteLength'] = len(binary)
    return binary, len(gltf['accessors']) - 1


def with_indices(gltf, binary, primitive, triangles):
    """
    The primitive drawing only `triangles`, with only their corners: a loader measures a model by all its corners,
    also those no triangle draws. The new data is added at the end of the bytes.
    """
    used, triangles = np.unique(triangles, return_inverse=True)
    for name, index in primitive['attributes'].items():
        old = gltf['accessors'][index]
        view = gltf['bufferViews'][old['bufferView']]
        size = np.dtype(skin.COMPONENTS[old['componentType']]).itemsize * skin.WIDTH[old['type']]
        stride = view.get('byteStride', size)
        start = view.get('byteOffset', 0) + old.get('byteOffset', 0)
        data = b''.join(binary[start + v * stride:start + v * stride + size] for v in used)
        accessor = {k: v for k, v in old.items() if k not in ('bufferView', 'byteOffset', 'min', 'max')}
        accessor['count'] = len(used)
        if name == 'POSITION':
            points = skin.accessor(gltf, binary, index)[used]
            accessor.update(min=points.min(axis=0).tolist(), max=points.max(axis=0).tolist())
        binary, primitive['attributes'][name] = appended(gltf, binary, data, accessor, 34962)
    # two bytes an index while the corners fit in them, as models mostly come
    small = len(used) < 65535
    binary, primitive['indices'] = appended(gltf, binary, triangles.astype(np.uint16 if small else np.uint32).tobytes(),
                                            {'componentType': 5123 if small else 5125, 'count': triangles.size,
                                             'type': 'SCALAR'}, 34963)
    return binary


def box(text):
    low, high = text.split(':')
    return np.array([float(v) for v in low.split(',')]), np.array([float(v) for v in high.split(',')])


if __name__ == '__main__':
    path = Path(sys.argv[1])
    gltf, binary = skin.glb.read(path)
    binary = without(gltf, binary, [box(text) for text in sys.argv[2:]])
    skin.parts.save(path, gltf, binary)
