"""Drop the triangles of a GLB that no eye can see: a triangle lying inside another part or pressed on one, from none of
whose points a ray over its face gets out of the model. Each triangle is tried from its middle and from points on the
way to its corners and edge middles, so a small or partly covered one that shows anywhere stays; a two-sided material
is tried from both faces, and glass or a cut-out picture hides nothing behind it. A part used by several nodes keeps a
triangle any of them shows. The places, pictures and materials of what stays are as they were.

The parts a game moves, and everything under them, stay whole and hide nothing, since a turn or a drop shows what they
covered: by the names the game looks for, propellers and spinners, control surfaces, bombs and landing gear, a turret
and its gun, wheels, rods, steering and gates; every node marked `moves` in its extras (core3d/geometry/mergeParts.js);
and the nodes named with `--keep`, such as a part a scene finds by its own name.

blender -b --factory-startup -P scripts/glb-without-hidden.py -- model.glb [...] [--keep NODE,NODE...]
    (rewrites the files in place)
"""
import importlib.util
import json
import re
import sys
from math import cos, sin, sqrt
from pathlib import Path

import numpy as np
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

# how many rays leave each point, spread over its side of the face
RAYS = 40

# the nodes a game moves: the parts it finds by name (data/modelParts.json), and propellers, a tank's own gun (FT-17),
# gates and searchlights some scenes look for by their own names
PARTS = json.loads((Path(__file__).parent.parent / 'data' / 'modelParts.json').read_text(encoding='utf-8'))
_standard = [PARTS[key] for key in ('turret', 'gun', 'muzzle', 'elevator', 'pilot')] + PARTS['tracks'] + PARTS['ailerons']
MOVING = re.compile('|'.join([f'^{re.escape(name)}$' for name in _standard]
                             + [f'^{re.escape(PARTS[key])}' for key in ('rudder', 'wheelPrefix', 'steerPrefix', 'rodPrefix', 'gearPrefix', 'bombPrefix')]
                             + [r'propel', r'spinner', r'^GUN_FT17P_LP$', r'^Gate(Left|Right)$', r'^SearchlightAim$']), re.IGNORECASE)


def module(name, file):
    spec = importlib.util.spec_from_file_location(name, Path(__file__).with_name(file))
    loaded = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(loaded)
    return loaded


def hemisphere(count=RAYS):
    """Directions over a face whose normal is +z, spread evenly and as many near the normal as light comes from."""
    return [Vector((sqrt((i + .5) / count) * cos(i * 2.39996), sqrt((i + .5) / count) * sin(i * 2.39996),
                    sqrt(1 - (i + .5) / count))) for i in range(count)]


# the model's axes: the bottom of a narrow, deep tube along one, as a jet's nozzle or a gun's muzzle, is seen only along
# it, a direction the spread round its own tilted face may miss
AXES = [Vector(axis) * sign for axis in ((1, 0, 0), (0, 1, 0), (0, 0, 1)) for sign in (1, -1)]


def sees_out(corners, normal, tree, directions, reach=1e-4):
    """Whether a ray from some point of the face with these corners, over the side its `normal` points to, leaves the
    model: from its middle and from points on the way to every corner and edge middle, spread round the normal and
    along the model's axes."""
    tangent = normal.orthogonal().normalized()
    frame = Matrix((tangent, normal.cross(tangent), normal)).transposed()
    rays = [frame @ direction for direction in directions] + [axis for axis in AXES if axis.dot(normal) > 0]
    middle = sum(corners, Vector()) / len(corners)
    edges = [a.lerp(b, .5) for a, b in zip(corners, corners[1:] + corners[:1])]
    for point in [middle] + [middle.lerp(c, t) for c in corners + edges for t in (.45, .9)]:
        start = point + normal * reach
        for ray in rays:
            if tree.ray_cast(start, ray)[0] is None:
                return True
    return False


def moving_nodes(gltf, keep=()):
    """The indices of the nodes a game moves, or that hang under one."""
    nodes = gltf['nodes']
    moved = set()

    def mark(i):
        moved.add(i)
        for child in nodes[i].get('children', []):
            mark(child)
    for i, node in enumerate(nodes):
        name = node.get('name', '')
        if MOVING.search(name) or name in keep or node.get('extras', {}).get('moves'):
            mark(i)
    return moved


def without_hidden(gltf, binary, weld, skin, pieces, keep=()):
    """The bytes without the triangles no eye sees, and how many went."""
    world = skin.worlds(gltf)
    moved = moving_nodes(gltf, keep)
    drawn = []
    for i, node in enumerate(gltf['nodes']):
        if 'mesh' not in node or i not in world:
            continue
        for primitive in gltf['meshes'][node['mesh']]['primitives']:
            if primitive.get('mode', 4) != 4:
                continue
            if i in moved:
                drawn.append((primitive, None, None))
                continue
            local = skin.accessor(gltf, binary, primitive['attributes']['POSITION'])
            points = (np.c_[local, np.ones(len(local))] @ world[i].T)[:, :3]
            triangles = weld.corners(gltf, binary, primitive, len(local)).reshape(-1, 3).astype(np.int64)
            drawn.append((primitive, points, triangles))
    # a moving part stays whole, even where a node that keeps still draws the same mesh
    fixed = {id(primitive) for primitive, points, _ in drawn if points is None}
    drawn = [part for part in drawn if part[1] is not None]
    places = np.concatenate([points for _, points, _ in drawn])
    offsets = np.cumsum([0] + [len(points) for _, points, _ in drawn])
    # glass and cut-out pictures are seen through, so they hide nothing behind them
    faces = np.concatenate([triangles + offset for (primitive, _, triangles), offset in zip(drawn, offsets)
                            if opaque(gltf, primitive) and id(primitive) not in fixed] or [np.zeros((0, 3), np.int64)])
    tree = BVHTree.FromPolygons([Vector(p) for p in places], faces.tolist())
    # a ray starts this far off its face: far enough not to hit it, near enough not to pass a part pressed on it
    reach = np.linalg.norm(np.ptp(places, axis=0)) * 1e-5
    directions = hemisphere()
    shown = {}
    for primitive, points, triangles in drawn:
        material = gltf['materials'][primitive['material']] if 'material' in primitive else {}
        both = material.get('doubleSided', False)
        seen = shown.setdefault(id(primitive), (primitive, triangles, np.full(len(triangles), id(primitive) in fixed)))[2]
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
    args = sys.argv[sys.argv.index('--') + 1:]
    keep = ()
    if '--keep' in args:
        at = args.index('--keep')
        keep = tuple(args[at + 1].split(','))
        del args[at:at + 2]
    for name in args:
        path = Path(name)
        gltf, binary = skin.glb.read(path)
        before = sum(len(weld.corners(gltf, binary, p, gltf['accessors'][p['attributes']['POSITION']]['count'])) // 3
                     for mesh in gltf['meshes'] for p in mesh['primitives'] if p.get('mode', 4) == 4)
        binary, dropped = without_hidden(gltf, binary, weld, skin, pieces, keep)
        if dropped:
            skin.glb.write(path, gltf, binary)
        print(f'{name}: {before} -> {before - dropped} triangles')
