"""Give the pieces of a GLB that look the same one material: materials alike in all but their name become the first of
them, and those no piece uses any more are dropped. Each material is drawn on its own, so this saves draws without
changing what is seen. Run it at import, before any code names the model's materials.

python -B scripts/glb-merge-materials.py model.glb [...]   (rewrites each file in place and prints what it merged)
"""
import json
import struct
import sys
from pathlib import Path


def merge(path):
    data = path.read_bytes()
    magic, version, _ = struct.unpack_from('<4sII', data)
    assert magic == b'glTF' and version == 2, path
    json_length, = struct.unpack_from('<I', data, 12)
    gltf = json.loads(data[20:20 + json_length])
    rest = data[20 + json_length:]
    materials = gltf.get('materials', [])
    looks, first = {}, []
    for index, material in enumerate(materials):
        look = json.dumps({key: value for key, value in material.items() if key != 'name'}, sort_keys=True)
        first.append(looks.setdefault(look, index))
    primitives = [primitive for mesh in gltf.get('meshes', []) for primitive in mesh['primitives']]
    used = sorted({first[primitive['material']] for primitive in primitives if 'material' in primitive})
    renumber = {old: new for new, old in enumerate(used)}
    for primitive in primitives:
        if 'material' in primitive:
            primitive['material'] = renumber[first[primitive['material']]]
    if materials:
        gltf['materials'] = [materials[index] for index in used]
    text = json.dumps(gltf, separators=(',', ':')).encode()
    text += b' ' * (-len(text) % 4)
    path.write_bytes(struct.pack('<4sII', b'glTF', 2, 20 + len(text) + len(rest)) + struct.pack('<I4s', len(text), b'JSON')
                     + text + rest)
    print(f'{path}: {len(materials)} materials -> {len(used)}')


if __name__ == '__main__':
    for name in sys.argv[1:]:
        merge(Path(name))
