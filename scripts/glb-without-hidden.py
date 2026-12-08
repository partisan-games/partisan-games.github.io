"""Drop the triangles of a GLB that no eye can see: a triangle lying inside another part or pressed on one, from none of
whose points a ray over its face gets out of the model. Each triangle is tried from its middle and from points on the
way to its corners and edge middles, so a small or partly covered one that shows anywhere stays; a two-sided material
is tried from both faces, and glass or a cut-out picture hides nothing behind it. A part used by several nodes keeps a
triangle any of them shows. The places, pictures and materials of what stays are as they were.

blender -b --factory-startup -P scripts/glb-without-hidden.py -- model.glb [...]   (rewrites the files in place)
"""
import importlib.util
import sys
from math import cos, sin, sqrt
from pathlib import Path

import numpy as np
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

# how many rays leave each point, spread over its side of the face
RAYS = 40


def module(name, file):
    spec = importlib.util.spec_from_file_location(name, Path(__file__).with_name(file))
    loaded = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(loaded)
    return loaded


def hemisphere(count=RAYS):
    """Directions over a face whose normal is +z, spread evenly and as many near the normal as light comes from."""
    return [Vector((sqrt((i + .5) / count) * cos(i * 2.39996), sqrt((i + .5) / count) * sin(i * 2.39996),
                    sqrt(1 - (i + .5) / count))) for i in range(count)]


def sees_out(corners, normal, tree, directions, reach=1e-4):
    """Whether a ray from some point of the face with these corners, over the side its `normal` points to, leaves the
    model: from its middle and from points on the way to every corner and edge middle."""
    tangent = normal.orthogonal().normalized()
    frame = Matrix((tangent, normal.cross(tangent), normal)).transposed()
    middle = sum(corners, Vector()) / len(corners)
    edges = [a.lerp(b, .5) for a, b in zip(corners, corners[1:] + corners[:1])]
    for point in [middle] + [middle.lerp(c, t) for c in corners + edges for t in (.45, .9)]:
        start = point + normal * reach
        for direction in directions:
            if tree.ray_cast(start, frame @ direction)[0] is None:
                return True
    return False


def without_hidden(gltf, binary, weld, skin, pieces):
    """The bytes without the triangles no eye sees, and how many went."""
    world = skin.worlds(gltf)
    drawn = []
    for i, node in enumerate(gltf['nodes']):
        if 'mesh' not in node or i not in world:
            continue
        for primitive in gltf['meshes'][node['mesh']]['primitives']:
            if primitive.get('mode', 4) != 4:
                continue
            local = skin.accessor(gltf, binary, primitive['attributes']['POSITION'])
            points = (np.c_[local, np.ones(len(local))] @ world[i].T)[:, :3]
            triangles = weld.corners(gltf, binary, primitive, len(local)).reshape(-1, 3).astype(np.int64)
            drawn.append((primitive, points, triangles))
    places = np.concatenate([points for _, points, _ in drawn])
    offsets = np.cumsum([0] + [len(points) for _, points, _ in drawn])
    # glass and cut-out pictures are seen through, so they hide nothing behind them
    faces = np.concatenate([triangles + offset for (primitive, _, triangles), offset in zip(drawn, offsets)
                            if opaque(gltf, primitive)] or [np.zeros((0, 3), np.int64)])
    tree = BVHTree.FromPolygons([Vector(p) for p in places], faces.tolist())
    # a ray starts this far off its face: far enough not to hit it, near enough not to pass a part pressed on it
    reach = np.linalg.norm(np.ptp(places, axis=0)) * 1e-5
    directions = hemisphere()
    shown = {}
    for primitive, points, triangles in drawn:
        material = gltf['materials'][primitive['material']] if 'material' in primitive else {}
        both = material.get('doubleSided', False)
        seen = shown.setdefault(id(primitive), (primitive, triangles, np.zeros(len(triangles), bool)))[2]
        for t, triangle in enumerate(triangles):
            if seen[t]:
                continue
            corners = [Vector(points[k]) for k in triangle]
            normal = (corners[1] - corners[0]).cross(corners[2] - corners[0])
            if normal.length < 1e-12:  # a sliver, too thin to try
                seen[t] = True
                continue
            normal.normalize()
            seen[t] = any(sees_out(corners, side, tree, directions, reach) for side in ([normal, -normal] if both else [normal]))
    dropped, hidden = 0, set()
    for primitive, triangles, seen in shown.values():
        if not seen.all():
            dropped += int((~seen).sum())
            if seen.any():
                binary = pieces.with_indices(gltf, binary, primitive, triangles[seen])
            else:
                hidden.add(id(primitive))
    if hidden:
        without_primitives(gltf, hidden)
    return weld.compacted(gltf, binary), dropped


def opaque(gltf, primitive):
    """Whether the material of a primitive hides what lies behind it: not blended, nor cut out by its picture."""
    material = gltf['materials'][primitive['material']] if 'material' in primitive else {}
    return material.get('alphaMode', 'OPAQUE') == 'OPAQUE'


def without_primitives(gltf, hidden):
    """Without the primitives whose ids are in `hidden`, and without the meshes left with none: glTF allows no empty
    mesh, so the nodes that drew one keep their place without it."""
    for mesh in gltf['meshes']:
        mesh['primitives'] = [p for p in mesh['primitives'] if id(p) not in hidden]
    kept = [i for i, mesh in enumerate(gltf['meshes']) if mesh['primitives']]
    for node in gltf['nodes']:
        if 'mesh' in node:
            if node['mesh'] in kept:
                node['mesh'] = kept.index(node['mesh'])
            else:
                del node['mesh']
    gltf['meshes'] = [gltf['meshes'][i] for i in kept]


if __name__ == '__main__':
    weld = module('weld', 'glb-weld.py')
    skin, pieces = weld.skin, weld.pieces
    for name in sys.argv[sys.argv.index('--') + 1:]:
        path = Path(name)
        gltf, binary = skin.glb.read(path)
        before = sum(len(weld.corners(gltf, binary, p, gltf['accessors'][p['attributes']['POSITION']]['count'])) // 3
                     for mesh in gltf['meshes'] for p in mesh['primitives'] if p.get('mode', 4) == 4)
        binary, dropped = without_hidden(gltf, binary, weld, skin, pieces)
        if dropped:
            skin.glb.write(path, gltf, binary)
        print(f'{name}: {before} -> {before - dropped} triangles')
