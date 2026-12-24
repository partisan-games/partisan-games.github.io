"""Rename nodes of a GLB in place, changing only its JSON chunk, so a Draco-compressed model keeps its binary data as is.

python -B scripts/glb-rename-nodes.py model.glb OLD=NEW [...]
Each OLD must name exactly one node, and NEW no node yet.
"""
import json
import struct
import sys
from pathlib import Path


def read(path):
    data = Path(path).read_bytes()
    length = struct.unpack('<I', data[12:16])[0]
    return json.loads(data[20:20 + length]), data[20 + length:]


def write(path, gltf, rest):
    text = json.dumps(gltf, separators=(',', ':')).encode()
    text += b' ' * (-len(text) % 4)
    header = b'glTF' + struct.pack('<II', 2, 12 + 8 + len(text) + len(rest))
    Path(path).write_bytes(header + struct.pack('<II', len(text), 0x4E4F534A) + text + rest)


def renamed(gltf, pairs):
    nodes = gltf['nodes']
    for old, new in pairs:
        found = [node for node in nodes if node.get('name') == old]
        assert len(found) == 1, f'{old}: {len(found)} nodes'
        assert not any(node.get('name') == new for node in nodes), f'{new}: already there'
        found[0]['name'] = new


if __name__ == '__main__':
    path = sys.argv[1]
    gltf, rest = read(path)
    renamed(gltf, [pair.split('=', 1) for pair in sys.argv[2:]])
    write(path, gltf, rest)
