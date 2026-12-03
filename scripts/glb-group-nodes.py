"""Gather a GLB's nodes under one new node NAME, in their common parent, so a game can move them as one part, as the
separate blades of a propeller that turn together; the new node does not move them, so the model looks the same.

python -B scripts/glb-group-nodes.py model.glb NAME NODE [...]   (rewrites the file in place)
"""
import importlib.util
import sys
from pathlib import Path

spec = importlib.util.spec_from_file_location('without_pieces', Path(__file__).with_name('glb-without-pieces.py'))
pieces = importlib.util.module_from_spec(spec)
spec.loader.exec_module(pieces)
skin = pieces.skin


def grouped(gltf, name, names):
    nodes = gltf['nodes']
    assert not any(node.get('name') == name for node in nodes), f'{name}: already there'
    members = [next(i for i, node in enumerate(nodes) if node.get('name') == member) for member in names]
    holders = [node for node in nodes if set(members) & set(node.get('children', []))]
    assert len(holders) == 1 and set(members) <= set(holders[0]['children']), 'the nodes have no one common parent'
    holder = holders[0]
    holder['children'] = [child for child in holder['children'] if child not in members] + [len(nodes)]
    nodes.append({'name': name, 'children': members})


if __name__ == '__main__':
    path = Path(sys.argv[1])
    gltf, binary = skin.glb.read(path)
    grouped(gltf, sys.argv[2], sys.argv[3:])
    skin.parts.save(path, gltf, binary)
