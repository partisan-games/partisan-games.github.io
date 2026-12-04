"""Weld a GLB's identical vertices: corners whose every attribute is the same, byte for byte, become one vertex, and
vertices no triangle uses are gone. Every triangle keeps exactly its corners, so the model looks the same; the script
checks that before it writes, and leaves a file it would not make smaller as it is. An accessor reading part of a
shared view gets a view of its own.

python -B scripts/glb-weld.py model.glb [...]   (rewrites the files in place)
"""
import importlib.util
import sys
from pathlib import Path

import numpy as np

spec = importlib.util.spec_from_file_location('without_pieces', Path(__file__).with_name('glb-without-pieces.py'))
pieces = importlib.util.module_from_spec(spec)
spec.loader.exec_module(pieces)
skin = pieces.skin


def raw(gltf, binary, index):
    """The accessor's elements, each as its own row of bytes."""
    a = gltf['accessors'][index]
    assert 'sparse' not in a and 'bufferView' in a, 'sparse or empty accessor'
    view = gltf['bufferViews'][a['bufferView']]
    size = np.dtype(skin.COMPONENTS[a['componentType']]).itemsize * skin.WIDTH[a['type']]
    stride = view.get('byteStride', size)
    start = view.get('byteOffset', 0) + a.get('byteOffset', 0)
    return np.ndarray((a['count'], size), np.uint8, binary, start, (stride, 1)).copy()


def sources(primitive):
    """Every accessor a vertex reads: its attributes and those of its morph targets, in a fixed order."""
    return [('', k, v) for k, v in sorted(primitive['attributes'].items())] + \
        [(t, k, v) for t, target in enumerate(primitive.get('targets', [])) for k, v in sorted(target.items())]


def corners(gltf, binary, primitive, count):
    if 'indices' in primitive:
        return skin.accessor(gltf, binary, primitive['indices']).astype(np.int64).ravel()
    return np.arange(count)


def drawn(gltf, binary, primitive):
    """What the primitive draws: each corner with all its bytes, and how it is drawn."""
    rows = np.hstack([raw(gltf, binary, i) for _, _, i in sources(primitive)])
    return rows[corners(gltf, binary, primitive, len(rows))], primitive.get('mode', 4)


def welded(gltf, binary):
    groups = {}
    for mesh in gltf['meshes']:
        for p in mesh['primitives']:
            groups.setdefault(tuple(i for _, _, i in sources(p)), []).append(p)
    for accessors, primitives in groups.items():
        rows = np.hstack([raw(gltf, binary, i) for i in accessors])
        used = [corners(gltf, binary, p, len(rows)) for p in primitives]
        first = np.unique(np.concatenate(used))
        unique, where, inverse = np.unique(rows[first], axis=0, return_index=True, return_inverse=True)
        if len(unique) == len(rows):
            continue
        order = np.argsort(where)  # the kept vertices in the order they came, as caches draw them best
        rank = np.empty_like(order)
        rank[order] = np.arange(len(order))
        new = np.full(len(rows), -1)
        new[first] = rank[inverse.ravel()]
        kept = first[where[order]]
        names = sources(primitives[0])
        made = {}
        for (target, name, old) in names:
            a = gltf['accessors'][old]
            data = raw(gltf, binary, old)[kept]
            accessor = {k: v for k, v in a.items() if k not in ('bufferView', 'byteOffset', 'min', 'max')}
            accessor['count'] = len(kept)
            if 'min' in a:
                values = skin.accessor(gltf, binary, old)[kept]
                values = values if not a.get('normalized') else values * np.iinfo(skin.COMPONENTS[a['componentType']]).max
                accessor.update(min=values.min(axis=0).tolist(), max=values.max(axis=0).tolist())
                if a['componentType'] != 5126:
                    accessor.update(min=[int(v) for v in accessor['min']], max=[int(v) for v in accessor['max']])
            binary, made[(target, name)] = pieces.appended(gltf, binary, data.tobytes(), accessor, 34962)
        for p, c in zip(primitives, used):
            p['attributes'] = {k: made[('', k)] for k in p['attributes']}
            if 'targets' in p:
                p['targets'] = [{k: made[(t, k)] for k in target} for t, target in enumerate(p['targets'])]
            small = len(kept) < 65535
            binary, p['indices'] = pieces.appended(
                gltf, binary, new[c].astype(np.uint16 if small else np.uint32).tobytes(),
                {'componentType': 5123 if small else 5125, 'count': c.size, 'type': 'SCALAR'}, 34963)
    return binary


def holders(value, key):
    """Every dictionary in the JSON that names an index under `key`, extensions too."""
    if isinstance(value, dict):
        if key in value:
            yield value
        for child in value.values():
            yield from holders(child, key)
    elif isinstance(value, list):
        for child in value:
            yield from holders(child, key)


def compacted(gltf, binary):
    """Without the accessors and the bytes nothing reads any more; materials, pictures and the rest stay as they are."""
    rest = {k: v for k, v in gltf.items() if k not in ('accessors', 'bufferViews')}
    readers = [h for h in holders(rest, 'indices') if isinstance(h['indices'], int)]
    attributes = [h for h in holders(gltf['meshes'], 'attributes')]
    named = [(d, k) for p in attributes for d in [p['attributes'], *p.get('targets', [])] for k in d]
    named += [(h, 'indices') for h in readers]
    named += [(s, k) for s in gltf.get('skins', []) for k in ['inverseBindMatrices'] if k in s]
    named += [(s, k) for a in gltf.get('animations', []) for s in a['samplers'] for k in ('input', 'output')]
    keep = sorted({d[k] for d, k in named})
    for d, k in named:
        d[k] = keep.index(d[k])
    gltf['accessors'] = [gltf['accessors'][i] for i in keep]
    # an accessor reading part of a shared view gets its own, else the view keeps the bytes of parts that are gone
    indices = {d[k] for d, k in named if k == 'indices'}
    for i, a in enumerate(gltf['accessors']):
        if 'bufferView' not in a or 'sparse' in a:
            continue
        rows, old = raw(gltf, binary, i), gltf['bufferViews'][a['bufferView']]
        if rows.nbytes == old['byteLength'] or (i not in indices and rows.shape[1] % 4):
            continue
        binary += b'\0' * (-len(binary) % 4)
        target = {'target': old['target']} if 'target' in old else {}
        gltf['bufferViews'].append({'buffer': 0, 'byteOffset': len(binary), 'byteLength': rows.nbytes, **target})
        binary += rows.tobytes()
        a['bufferView'] = len(gltf['bufferViews']) - 1
        a.pop('byteOffset', None)
    users = list(holders([gltf['accessors'], rest], 'bufferView'))
    views = sorted({h['bufferView'] for h in users})
    out = b''
    for view in (gltf['bufferViews'][i] for i in views):
        start = view.get('byteOffset', 0)
        chunk = binary[start:start + view['byteLength']]
        out += b'\0' * (-len(out) % 4)
        view['byteOffset'] = len(out)
        out += chunk
    for h in users:
        h['bufferView'] = views.index(h['bufferView'])
    gltf['bufferViews'] = [gltf['bufferViews'][i] for i in views]
    gltf['buffers'][0]['byteLength'] = len(out)
    return out


if __name__ == '__main__':
    for name in sys.argv[1:]:
        path = Path(name)
        before = path.stat().st_size
        gltf, binary = skin.glb.read(path)
        try:
            meshes = [[drawn(gltf, binary, p) for p in mesh['primitives']] for mesh in gltf['meshes']]
            binary = welded(gltf, binary)
        except AssertionError as error:
            print(f'{name}: left as it is, {error}')
            continue
        out = path.with_suffix('.welded.glb')
        skin.glb.write(out, gltf, compacted(gltf, binary))
        gltf, binary = skin.glb.read(out)
        for mesh, old in zip(gltf['meshes'], meshes):
            for p, (rows, mode) in zip(mesh['primitives'], old):
                now, now_mode = drawn(gltf, binary, p)
                assert mode == now_mode and np.array_equal(rows, now), f'{name}: a corner changed'
        if out.stat().st_size < before:
            out.replace(path)
            print(f'{name}: {before} -> {path.stat().st_size}')
        else:
            out.unlink()
