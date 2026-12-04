"""
The gear on the back of a rigged figure (a pack, a rolled tent half) moved by its trunk alone: Mixamo binds the ends of
a roll across the back to the shoulders and arms too, so that it stretched into a spike when he raised his rifle
(owner, 2026-12-02, the SS rifleman). Each loose piece of the mesh wholly behind the body loses the weights of the
shoulder, arm and hand bones, and of the neck and head, as Mixamo binds the top of a pack to the head too (Pop
Vlado), the rest of its weights made whole again, or, with none left, goes with the upper spine.

Usage, from the repository root:
  python -B scripts/stiffen-back-gear.py <model.fbx> [--back +x|-x|+y|-y|+z|-z] [--up x|y|z] [--behind SHARE]
--back is the axis of the mesh his back faces, +x by default, and --up the one he stands along, y by default (the SS
rifleman's); Blender's export keeps its own axes in the mesh (Pop Vlado's: --back +y --up z). The right axes find the
pieces of his gear, wrong ones none or much of his body. --behind is how far behind the middle of the body, as a share of
his height, a piece wholly is to be gear on the back, .02 by default; Pop Vlado's pack touches his back, .015.
The binary FBX is patched in place, only its skin weights: a model written again by Blender comes out shaded and
coloured otherwise.
"""
import importlib
import os
import struct
import sys

sys.path.insert(0, os.path.dirname(__file__))
fbx = importlib.import_module('fbx-patch')

# a piece wholly this far behind the middle of the body, as a share of his height, is gear on the back
BEHIND = .02
ARM_BONES = ('Shoulder', 'Arm', 'ForeArm', 'Hand')
HEAD_BONES = ('Neck', 'Head')


def name_of(node):
    return fbx.read_props(node[1], 0, node[2])[1][5:].split(b'\x00')[0].decode()


def id_of(node):
    return struct.unpack('<q', fbx.read_props(node[1], 0, node[2])[0][1:])[0]


def pieces_of(polygons, count):
    """Each vertex's loose piece, as the polygons join them."""
    parent = list(range(count))

    def root(v):
        while parent[v] != v:
            parent[v] = parent[parent[v]]
            v = parent[v]
        return v
    first = None
    for index in polygons:
        vertex = index if index >= 0 else ~index
        if first is None:
            first = vertex
        else:
            parent[root(vertex)] = root(first)
        if index < 0:
            first = None
    return [root(v) for v in range(count)]


def stiffen(path, back='+x', up='y', share=BEHIND):
    head, nodes, footer = fbx.load(path)
    objects = next(n for n in nodes if n[0] == b'Objects')[3]
    geometry = next(n for n in objects if n[0] == b'Geometry')
    points = fbx.array(fbx.child(geometry, b'Vertices')[1])
    count = len(points) // 3
    sign, axis = (-1 if back[0] == '-' else 1), 'xyz'.index(back[1])
    xs, ys = [sign * x for x in points[axis::3]], points['xyz'.index(up)::3]
    height = max(ys) - min(ys)
    piece = pieces_of(fbx.array(fbx.child(geometry, b'PolygonVertexIndex')[1]), count)
    # `xs` run from his face towards his back, `ys` from his feet up
    nearest = {}
    for v in range(count):
        nearest[piece[v]] = min(nearest.get(piece[v], 1e9), xs[v])
    behind = {v for v in range(count) if nearest[piece[v]] > share * height}
    bones = {id_of(n): name_of(n).split(':')[-1].removeprefix('mixamorig') for n in objects if n[0] == b'Model'}
    links = {}
    for connection in next(n for n in nodes if n[0] == b'Connections')[3]:
        props = fbx.read_props(connection[1], 0, connection[2])
        if props[0][5:] == b'OO':
            links[struct.unpack('<q', props[2][1:])[0]] = struct.unpack('<q', props[1][1:])[0]
    clusters = {}
    for node in objects:
        if node[0] == b'Deformer' and fbx.read_props(node[1], 0, node[2])[2][5:] == b'Cluster':
            if any(c[0] == b'Indexes' for c in node[3]):
                clusters[bones[links[id_of(node)]]] = (node, dict(zip(fbx.array(fbx.child(node, b'Indexes')[1]),
                                                                      fbx.array(fbx.child(node, b'Weights')[1]))))
    arm = {bone for bone in clusters
           if any(bone.removeprefix(side).startswith(part) for side in ('Left', 'Right') for part in ARM_BONES)
           or bone.startswith(HEAD_BONES)}
    moved = 0
    for v in behind:
        held = {bone: weights[v] for bone, (_, weights) in clusters.items() if v in weights}
        if not set(held) & arm:
            continue
        moved += 1
        for bone in held:
            clusters[bone][1].pop(v)
        kept = {bone: weight for bone, weight in held.items() if bone not in arm}
        total = sum(kept.values()) or None
        for bone, weight in (kept.items() if total else [('Spine1', 1)]):
            clusters[bone][1][v] = weight / (total or 1)
    for node, weights in clusters.values():
        fbx.set_array(node, b'Indexes', b'i', list(weights))
        fbx.set_array(node, b'Weights', b'd', list(weights.values()))
    fbx.save(path, head, nodes, footer)
    print(f'{path}: {len(set(piece[v] for v in behind))} piece(s) on the back, {moved} vertices moved by the trunk alone')


if __name__ == '__main__':
    option = lambda name, default: sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default
    stiffen(sys.argv[1], option('--back', '+x'), option('--up', 'y'), float(option('--behind', BEHIND)))
