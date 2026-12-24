"""Drop the lines SketchUp exports over every edge of a GLB (primitives of `mode: 1`, materials `edge_color…`), which
show as a mesh drawn over a light model; a node left without a mesh keeps its place. Run on a plain GLB, before
glb-unused-attributes.mjs, which drops what the lines leave unused, and glb-merge-materials.py.

python -B scripts/glb-without-lines.py model.glb [...]   (rewrites the files in place and prints what it dropped)
"""
import json
import struct
import sys
from pathlib import Path

LINES = 1


def without_lines(path):
    data = path.read_bytes()
    json_length, = struct.unpack_from('<I', data, 12)
    gltf = json.loads(data[20:20 + json_length])
    rest = data[20 + json_length:]
    dropped = 0
    for mesh in gltf.get('meshes', []):
        kept = [primitive for primitive in mesh['primitives'] if primitive.get('mode', 4) != LINES]
        dropped += len(mesh['primitives']) - len(kept)
        mesh['primitives'] = kept
    empty = {index for index, mesh in enumerate(gltf.get('meshes', [])) if not mesh['primitives']}
    for node in gltf.get('nodes', []):
        if node.get('mesh') in empty:
            del node['mesh']
    text = json.dumps(gltf, separators=(',', ':')).encode()
    text += b' ' * (-len(text) % 4)
    path.write_bytes(struct.pack('<4sII', b'glTF', 2, 20 + len(text) + len(rest)) + struct.pack('<I4s', len(text), b'JSON')
                     + text + rest)
    print(f'{path}: {dropped} line primitives dropped')


if __name__ == '__main__':
    for name in sys.argv[1:]:
        without_lines(Path(name))
