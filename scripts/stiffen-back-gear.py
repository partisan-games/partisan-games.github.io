"""
The gear on the back of a rigged figure (a pack, a rolled tent half) moved by its trunk alone: Mixamo binds the ends of
a roll across the back to the shoulders and arms too, so that it stretched into a spike when he raised his rifle
(owner, 2026-12-02, the SS rifleman). Each loose piece of the mesh wholly behind the body loses the weights of the
shoulder, arm and hand bones, the rest of its weights made whole again, or, with none left, goes with the upper spine.

Usage, from the repository root:
  python -B scripts/stiffen-back-gear.py <model.fbx>
The binary FBX is patched in place, only its skin weights: a model written again by Blender comes out shaded and
coloured otherwise.
"""
import importlib
import os
import struct
import sys
import zlib

sys.path.insert(0, os.path.dirname(__file__))
fbx = importlib.import_module('fbx-patch')

# a piece wholly this far behind the middle of the body, as a share of his height, is gear on the back
BEHIND = .02
ARM_BONES = ('Shoulder', 'Arm', 'ForeArm', 'Hand')
ARRAY = {b'd': 'd', b'i': 'i', b'f': 'f', b'l': 'q'}


def array(raw):
    """The numbers of an FBX array property."""
    kind = raw[:1]
    length, encoding, _ = struct.unpack_from('<III', raw, 1)
    body = raw[13:]
    return list(struct.unpack(f'<{length}{ARRAY[kind]}', zlib.decompress(body) if encoding else body))


def packed(kind, numbers):
    """An FBX array property of `numbers`, uncompressed."""
    body = struct.pack(f'<{len(numbers)}{ARRAY[kind]}', *numbers)
    return kind + struct.pack('<III', len(numbers), 0, len(body)) + body


def child(node, name):
    return next(c for c in node[3] if c[0] == name)


def name_of(node):
    return fbx.read_props(node[1], 0, node[2])[1][5:].split(b'\x00')[0].decode()


def id_of(node):
    return struct.unpack('<q', fbx.read_props(node[1], 0, node[2])[0][1:])[0]


def set_array(node, name, kind, numbers):
    """`node` with its child `name` holding `numbers`."""
    i = next(i for i, c in enumerate(node[3]) if c[0] == name)
    c = node[3][i]
    node[3][i] = (c[0], packed(kind, numbers), 1, c[3], c[4])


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


def stiffen(path):
    data = open(path, 'rb').read()
    assert data.startswith(b'Kaydara FBX Binary'), 'binary FBX only'
    fbx.RECORD = struct.Struct('<QQQB' if struct.unpack_from('<I', data, 23)[0] >= 7500 else '<IIIB')
    nodes, at = [], 27
    while True:
        node, at = fbx.read_node(data, at)
        if node is None:
            break
        nodes.append(node)
    footer = data[at:]
    objects = next(n for n in nodes if n[0] == b'Objects')[3]
    geometry = next(n for n in objects if n[0] == b'Geometry')
    points = array(child(geometry, b'Vertices')[1])
    count = len(points) // 3
    xs, ys = points[0::3], points[1::3]
    height = max(ys) - min(ys)
    piece = pieces_of(array(child(geometry, b'PolygonVertexIndex')[1]), count)
    # his mesh stands up along its Y, his arms along its Z, his back towards its +X (the SS rifleman's, as Blender
    # reads it, his face to -Y)
    nearest = {}
    for v in range(count):
        nearest[piece[v]] = min(nearest.get(piece[v], 1e9), xs[v])
    behind = {v for v in range(count) if nearest[piece[v]] > BEHIND * height}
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
                clusters[bones[links[id_of(node)]]] = (node, dict(zip(array(child(node, b'Indexes')[1]),
                                                                      array(child(node, b'Weights')[1]))))
    arm = {bone for bone in clusters
           if any(bone.removeprefix(side).startswith(part) for side in ('Left', 'Right') for part in ARM_BONES)}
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
        set_array(node, b'Indexes', b'i', list(weights))
        set_array(node, b'Weights', b'd', list(weights.values()))
    out, at = bytearray(data[:27]), 27
    for node in nodes:
        written = fbx.write_node(node, at)
        out += written
        at += len(written)
    out += b'\0' * fbx.RECORD.size + footer
    open(path, 'wb').write(out)
    print(f'{path}: {len(set(piece[v] for v in behind))} piece(s) on the back, {moved} vertices moved by the trunk alone')


if __name__ == '__main__':
    stiffen(sys.argv[1])
