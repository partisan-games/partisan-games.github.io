"""Merge a GLB's still parts into one mesh per material, each part placed where its node put it, so a model of many
parts is drawn once per material. The nodes KEEP (a propeller the game turns) and all under them stay as they are.

python -B scripts/glb-merge-meshes.py model.glb [KEEP ...]   (rewrites the file in place)
"""
import importlib.util
import sys
from pathlib import Path

import numpy as np

spec = importlib.util.spec_from_file_location('without_pieces', Path(__file__).with_name('glb-without-pieces.py'))
pieces = importlib.util.module_from_spec(spec)
spec.loader.exec_module(pieces)
skin = pieces.skin
parts = skin.parts


def kept_nodes(gltf, names):
    found = [i for i, node in enumerate(gltf['nodes']) if node.get('name') in names]
    assert len(found) == len(names), f'not found: {set(names) - {gltf["nodes"][i].get("name") for i in found}}'
    out = set()

    def walk(i):
        out.add(i)
        for child in gltf['nodes'][i].get('children', []):
            walk(child)
    for i in found:
        walk(i)
    return out


def merged(gltf, binary, keep):
    world = skin.worlds(gltf)
    groups = {}
    for i, node in enumerate(gltf['nodes']):
        if i in keep and 'mesh' in node:
            # copied into views of their own, as the views they read may be shared with the merged parts
            for p in gltf['meshes'][node['mesh']]['primitives']:
                binary = pieces.with_indices(gltf, binary, p, skin.accessor(gltf, binary, p['indices']).astype(int).ravel())
        if i in keep or i not in world or 'mesh' not in node:
            continue
        m = world[i]
        normal = np.linalg.inv(m[:3, :3]).T
        for p in gltf['meshes'][node.pop('mesh')]['primitives']:
            assert p.get('mode', 4) == 4 and 'targets' not in p, f'{node.get("name")}: not plain triangles'
            names = tuple(sorted(p['attributes']))
            assert names == ('NORMAL', 'POSITION', 'TEXCOORD_0') or names == ('NORMAL', 'POSITION'), names
            a = {k: skin.accessor(gltf, binary, v) for k, v in p['attributes'].items()}
            count = len(a['POSITION'])
            a['POSITION'] = a['POSITION'] @ m[:3, :3].T + m[:3, 3]
            n = a['NORMAL'] @ normal.T
            a['NORMAL'] = n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
            corners = (skin.accessor(gltf, binary, p['indices']).astype(int).ravel() if 'indices' in p
                       else np.arange(count)).reshape(-1, 3)
            if np.linalg.det(m[:3, :3]) < 0:
                corners = corners[:, ::-1]
            groups.setdefault((p.get('material'), names), []).append((a, corners))
    primitives = []
    for (material, names), items in groups.items():
        offsets = np.cumsum([0] + [len(a['POSITION']) for a, _ in items])
        corners = np.concatenate([c + o for (_, c), o in zip(items, offsets)]).ravel()
        primitive = {'attributes': {}, **({'material': material} if material is not None else {})}
        for name in names:
            data = np.concatenate([a[name] for a, _ in items]).astype(np.float32)
            accessor = {'componentType': 5126, 'count': len(data), 'type': f'VEC{data.shape[1]}'}
            if name == 'POSITION':
                accessor.update(min=data.min(axis=0).tolist(), max=data.max(axis=0).tolist())
            binary, primitive['attributes'][name] = pieces.appended(gltf, binary, data.tobytes(), accessor, 34962)
        small = corners.max() < 65535
        binary, primitive['indices'] = pieces.appended(
            gltf, binary, corners.astype(np.uint16 if small else np.uint32).tobytes(),
            {'componentType': 5123 if small else 5125, 'count': corners.size, 'type': 'SCALAR'}, 34963)
        primitives.append(primitive)
    gltf['meshes'].append({'name': 'Body', 'primitives': primitives})
    gltf['nodes'].append({'name': 'Body', 'mesh': len(gltf['meshes']) - 1})
    gltf['scenes'][gltf.get('scene', 0)]['nodes'].append(len(gltf['nodes']) - 1)
    return binary


if __name__ == '__main__':
    path = Path(sys.argv[1])
    gltf, binary = skin.glb.read(path)
    binary = merged(gltf, binary, kept_nodes(gltf, sys.argv[2:]))
    parts.save(path, gltf, binary)
