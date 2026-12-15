"""Set pieces of a GLB's mesh apart as nodes of their own, so a game can move them, as wheels that roll: the connected
pieces of triangles lying wholly inside each box become one node, NAME_1 for the first box, NAME_2 for the next, in
the place of the node they came from. A box is given in the model's own coordinates, as its nodes place it; no
triangle is added or lost, and the script prints what each node took.

python -B scripts/glb-pieces-apart.py model.glb NAME X0,Y0,Z0:X1,Y1,Z1 [...] [--from=NODE] [--reaching=Z]   (rewrites the file in place)

`--from` takes pieces only from the node named, and `--reaching` only pieces with a corner at least as far ahead as
Z, where a box around a propeller would also hold whole parts behind its hub, as the exhausts and cylinders of the
Hs 123 (2).
"""
import importlib.util
import sys
from pathlib import Path

import numpy as np

spec = importlib.util.spec_from_file_location('without_pieces', Path(__file__).with_name('glb-without-pieces.py'))
pieces = importlib.util.module_from_spec(spec)
spec.loader.exec_module(pieces)
skin = pieces.skin


def apart(gltf, binary, name, boxes, source_name=None, reaching=None):
    nodes = gltf['nodes']
    assert not any(node.get('name', '').startswith(name + '_') for node in nodes), 'already apart'
    parents = {child: i for i, node in enumerate(nodes) for child in node.get('children', [])}
    for number, (low, high) in enumerate(boxes, 1):
        world = skin.worlds(gltf)
        taken = []
        for i, node in enumerate(list(nodes)):
            if 'mesh' not in node or source_name and node.get('name') != source_name:
                continue
            moved = []
            for primitive in gltf['meshes'][node['mesh']]['primitives']:
                local = skin.accessor(gltf, binary, primitive['attributes']['POSITION'])
                placed = (np.c_[local, np.ones(len(local))] @ world[i].T)[:, :3]
                triangles = skin.accessor(gltf, binary, primitive['indices']).astype(np.uint32).reshape(-1, 3)
                piece = pieces.pieces(local, triangles)
                inside = np.zeros(len(triangles), bool)
                for p in np.unique(piece):
                    corners = placed[triangles[piece == p].reshape(-1)]
                    if np.all(corners >= low) and np.all(corners <= high) and (reaching is None or corners[:, 2].max() >= reaching):
                        inside |= piece == p
                if not inside.any():
                    continue
                own = {key: value for key, value in primitive.items() if key != 'attributes'}
                own['attributes'] = dict(primitive['attributes'])
                binary = pieces.with_indices(gltf, binary, own, triangles[inside])
                if inside.all():
                    moved.append(primitive)
                else:
                    binary = pieces.with_indices(gltf, binary, primitive, triangles[~inside])
                taken.append((i, own, inside.sum()))
            # a primitive taken whole leaves its mesh; a mesh left with none leaves its node
            mesh = gltf['meshes'][node['mesh']]
            if len(moved) == len(mesh['primitives']):
                del node['mesh']
            elif moved:
                mesh['primitives'] = [primitive for primitive in mesh['primitives'] if primitive not in moved]
        assert taken, f'{name}_{number}: no piece inside its box'
        # pieces of several nodes become one when the nodes stand in one place, as a SketchUp export's node per material
        sources = {i for i, *_ in taken}
        source = taken[0][0]
        assert all(parents.get(i) == parents.get(source) and np.allclose(skin.local(nodes[i]), skin.local(nodes[source]))
                   for i in sources), f'{name}_{number}: its pieces are under nodes placed apart'
        gltf['meshes'].append({'name': f'{name}_{number}', 'primitives': [own for _, own, _ in taken]})
        place = {key: nodes[source][key] for key in ('matrix', 'translation', 'rotation', 'scale') if key in nodes[source]}
        nodes.append({'name': f'{name}_{number}', 'mesh': len(gltf['meshes']) - 1, **place})
        if source in parents:
            nodes[parents[source]]['children'].append(len(nodes) - 1)
        else:
            gltf['scenes'][gltf.get('scene', 0)]['nodes'].append(len(nodes) - 1)
        print(f'{name}_{number}: {sum(count for *_, count in taken)} triangles from {nodes[source].get("name")}')
    return binary


if __name__ == '__main__':
    path = Path(sys.argv[1])
    gltf, binary = skin.glb.read(path)
    source_name = next((word[len('--from='):] for word in sys.argv[3:] if word.startswith('--from=')), None)
    reaching = next((float(word[len('--reaching='):]) for word in sys.argv[3:] if word.startswith('--reaching=')), None)
    boxes = [pieces.box(text) for text in sys.argv[3:] if not text.startswith('--')]
    binary = apart(gltf, binary, sys.argv[2], boxes, source_name, reaching)
    skin.parts.save(path, gltf, binary)
