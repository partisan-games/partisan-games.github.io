"""Take the skeleton off a GLB whose parts it only carries, each vertex wholly on one bone that leaves it where its node
puts it: each skinned part is drawn and moved on its own, and parts of one material cannot be merged into one draw.
A skin that bends or moves a part is refused.

python -B scripts/glb-without-skin.py model.glb   (rewrites the file in place)
"""
import importlib.util
import sys
from pathlib import Path

import numpy as np

spec = importlib.util.spec_from_file_location('without_parts', Path(__file__).with_name('glb-without-parts.py'))
parts = importlib.util.module_from_spec(spec)
spec.loader.exec_module(parts)
glb = parts.glb

COMPONENTS = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
WIDTH = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}


def accessor(gltf, binary, index):
    a = gltf['accessors'][index]
    view = gltf['bufferViews'][a['bufferView']]
    kind, width = np.dtype(COMPONENTS[a['componentType']]), WIDTH[a['type']]
    stride = view.get('byteStride', kind.itemsize * width)
    start = view.get('byteOffset', 0) + a.get('byteOffset', 0)
    rows = np.ndarray((a['count'], width), kind, binary, start, (stride, kind.itemsize))
    values = rows.astype(float)
    return values / np.iinfo(kind).max if a.get('normalized') else values


def local(node):
    if 'matrix' in node:
        return np.array(node['matrix']).reshape(4, 4).T
    x, y, z, w = node.get('rotation', [0, 0, 0, 1])
    m = np.eye(4)
    m[:3, :3] = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
                          [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
                          [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]]) * node.get('scale', [1, 1, 1])
    m[:3, 3] = node.get('translation', [0, 0, 0])
    return m


def worlds(gltf):
    out = {}

    def walk(i, parent):
        out[i] = parent @ local(gltf['nodes'][i])
        for child in gltf['nodes'][i].get('children', []):
            walk(child, out[i])
    for i in gltf['scenes'][gltf.get('scene', 0)]['nodes']:
        walk(i, np.eye(4))
    return out


def unskinned(gltf, binary):
    world = worlds(gltf)
    for i, node in enumerate(gltf['nodes']):
        if 'skin' not in node:
            continue
        skin = gltf['skins'][node['skin']]
        inverse = accessor(gltf, binary, skin['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1)
        bones = np.array([world[j] @ m for j, m in zip(skin['joints'], inverse)])
        for primitive in gltf['meshes'][node['mesh']]['primitives'] if 'mesh' in node else []:
            attributes = primitive['attributes']
            weights = accessor(gltf, binary, attributes.pop('WEIGHTS_0'))
            joints = accessor(gltf, binary, attributes.pop('JOINTS_0')).astype(int)
            assert np.all(weights.max(axis=1) > .999), f'{node.get("name")}: a vertex hangs on several bones'
            bone = joints[np.arange(len(joints)), weights.argmax(axis=1)]
            assert np.allclose(bones[bone], world[i], atol=1e-4), f'{node.get("name")}: its bones move it'
        del node['skin']
    del gltf['skins']


if __name__ == '__main__':
    path = Path(sys.argv[1])
    gltf, binary = glb.read(path)
    unskinned(gltf, binary)
    parts.save(path, gltf, binary)
