"""Smooth a GLB whose every triangle is flat, as the STL imports were before stl-to-glb.py smoothed them: corners in one
place whose triangles meet at less than ANGLE (30° by default) share one normal, the triangles' normals weighed by
their area, and the shade of their corners (COLOR_0) is made one too, so the corners weld into one vertex
(scripts/glb-weld.py runs after). Edges sharper than ANGLE stay sharp; no corner moves. A model already smooth, with
less than 1.8 vertices to a triangle, is left as it is (a flat one has nearly three; flat plates that share
normals bring a boxy one near two). Reads a model without Draco
(scripts/glb-draco.mjs --undo).

python -B scripts/glb-smooth.py [--angle=DEG] model.glb [...]   (rewrites the files in place)
"""
import importlib.util
import math
import sys
from pathlib import Path

import numpy as np

spec = importlib.util.spec_from_file_location('weld', Path(__file__).with_name('glb-weld.py'))
weld = importlib.util.module_from_spec(spec)
spec.loader.exec_module(weld)
pieces, skin = weld.pieces, weld.skin


FLAT = 1.8


def flat(gltf):
    vertices = sum(gltf['accessors'][p['attributes']['POSITION']]['count'] for m in gltf['meshes'] for p in m['primitives'])
    triangles = sum(gltf['accessors'][p['indices']]['count'] // 3 if 'indices' in p else
                    gltf['accessors'][p['attributes']['POSITION']]['count'] // 3 for m in gltf['meshes'] for p in m['primitives'])
    return vertices > FLAT * triangles


def groups(positions, normals, cos):
    """The smoothing group of each corner: corners in one place whose triangles' normals are within the angle, joined
    through each other."""
    _, place = np.unique(positions.round(5), axis=0, return_inverse=True)
    place = place.ravel()
    parent = np.arange(len(place))

    def root(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    order = np.argsort(place, kind='stable')
    bounds = np.flatnonzero(np.diff(place[order])) + 1
    for same in np.split(order, bounds):
        if len(same) < 2:
            continue
        close = normals[same] @ normals[same].T >= cos
        for i, j in zip(*np.nonzero(np.triu(close, 1))):
            ri, rj = root(same[i]), root(same[j])
            if ri != rj:
                parent[rj] = ri
    return np.array([root(i) for i in range(len(place))])


def smoothed(gltf, binary, primitive, cos):
    a = primitive['attributes']
    index = weld.corners(gltf, binary, primitive, gltf['accessors'][a['POSITION']]['count'])
    positions = skin.accessor(gltf, binary, a['POSITION'])[index].astype(np.float64)
    triangles = positions.reshape(-1, 3, 3)
    cross = np.cross(triangles[:, 1] - triangles[:, 0], triangles[:, 2] - triangles[:, 0])
    length = np.linalg.norm(cross, axis=1, keepdims=True)
    unit = np.repeat(np.divide(cross, length, out=np.zeros_like(cross), where=length > 0), 3, axis=0)
    weighted = np.repeat(cross, 3, axis=0)  # twice the area, along the normal
    group = groups(positions, unit, cos)
    _, group = np.unique(group, return_inverse=True)
    group = group.ravel()
    summed = np.zeros((group.max() + 1, 3))
    np.add.at(summed, group, weighted)
    norm = np.linalg.norm(summed, axis=1, keepdims=True)
    normal = np.where(norm > 0, summed / np.where(norm > 0, norm, 1), 0)[group]
    normal = np.where(np.linalg.norm(normal, axis=1, keepdims=True) > 0, normal, unit)
    made = {}
    for name, old in a.items():
        accessor = gltf['accessors'][old]
        data = skin.accessor(gltf, binary, old)[index]
        if name == 'NORMAL':
            data = normal.astype(np.float32)
        elif name == 'COLOR_0':
            values = data.astype(np.float64)
            shade = np.zeros((group.max() + 1, values.shape[1]))
            np.add.at(shade, group, values)
            shade /= np.bincount(group)[:, None]
            data = shade[group]
        kind = skin.COMPONENTS[accessor['componentType']]
        if accessor['componentType'] != 5126:  # the reader gives a normalized integer as 0..1: back to its whole range
            data = np.rint(data * (np.iinfo(kind).max if accessor.get('normalized') else 1))
            if name == 'COLOR_0':  # the shade keeps its brightness: a wrong range turned whole models black once
                assert abs(data.mean() / (np.iinfo(kind).max if accessor.get('normalized') else 1) - values.mean()) < .02
        data = np.ascontiguousarray(data.reshape(len(index), -1))
        new = {k: v for k, v in accessor.items() if k not in ('bufferView', 'byteOffset', 'min', 'max', 'sparse')}
        new['count'] = len(index)
        if name == 'POSITION':
            new.update(min=data.min(axis=0).tolist(), max=data.max(axis=0).tolist())
        binary, made[name] = pieces.appended(gltf, binary, data.astype(kind).tobytes(),
                                             new, 34962)
    if 'NORMAL' not in made:
        binary, made['NORMAL'] = pieces.appended(gltf, binary, normal.astype(np.float32).tobytes(),
                                                 {'componentType': 5126, 'count': len(index), 'type': 'VEC3'}, 34962)
    primitive['attributes'] = made
    primitive.pop('indices', None)
    return binary


if __name__ == '__main__':
    angle = next((float(a.split('=')[1]) for a in sys.argv[1:] if a.startswith('--angle=')), 30)
    for name in (a for a in sys.argv[1:] if not a.startswith('--')):
        path = Path(name)
        gltf, binary = skin.glb.read(path)
        assert 'KHR_draco_mesh_compression' not in gltf.get('extensionsUsed', []), f'{name}: undo Draco first'
        if not flat(gltf):
            print(f'{name}: not flat, left as it is')
            continue
        for mesh in gltf['meshes']:
            for p in mesh['primitives']:
                assert p.get('mode', 4) == 4 and 'targets' not in p, f'{name}: not plain triangles'
                binary = smoothed(gltf, binary, p, math.cos(math.radians(angle)))
        binary = weld.welded(gltf, binary)
        skin.glb.write(path, gltf, weld.compacted(gltf, binary))
        vertices = sum(gltf['accessors'][p['attributes']['POSITION']]['count'] for m in gltf['meshes'] for p in m['primitives'])
        print(f'{name}: smooth, {vertices} vertices')
