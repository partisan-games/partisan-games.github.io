"""
The German rifleman's cap in the shape of the army's mountain cap (owner, 2026-12-03): his model's is an upright
cylinder with a flat top and a turned-up flap standing out round it like a ring. The flap is drawn in to lie on the
crown, the crown narrows towards its top and falls towards the back of the head, and the peak is shorter. Only the
points of the cap and of the head under it move, the head as the crown above it, so it stays covered; no face is added.

Usage, from the repository root, once on the downloaded model:
  python -B scripts/reshape-german-cap.py
The binary FBX is patched in place, only its points and the normals of the faces they move.
"""
import importlib
import math
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
fbx = importlib.import_module('fbx-patch')

MODEL = 'assets/models/character/soldier/german-soldier/model.fbx'

# his model is up along x and faces +y, his left +z; the cap as measured on it
BAND = 1.10, 1.173            # the turned-up flap, from its lower to its upper edge
CROWN = 1.171                 # where the crown rises from the flap
MIDDLE = -.0945               # the middle of the crown front to back
SEMI = .1515, .105            # the crown's half depth and half width where it rises
PEAK = .058, 1.085, 1.103     # the peak's root, front of the crown, and the height of its rim
NARROWER = .15                # how much narrower the crown is at its top
BACK = .55                    # the share of its height the crown keeps at the back of the head
FLUSH = .1                    # the share by which the flap stays out from the crown
ROOM = .04                    # how far out of the head under it the flap stays, a share of the crown's size


def lowered(x, y):
    """The height of a point of the crown or of the head under it, the crown falling towards the back."""
    if x <= CROWN:
        return x
    front = min(max((y + .25) / .31, 0), 1)
    return CROWN + (x - CROWN) * (BACK + (1 - BACK) * front)


def narrowed(x, y, z):
    """A point above where the crown rises, drawn towards the crown's middle the higher it is."""
    share = 1 - NARROWER * min(max((x - CROWN) / .08, 0), 1)
    return MIDDLE + (y - MIDDLE) * share, z * share


def around(y, z):
    """Where a point lies round the crown's middle: how far out, the crown's edge 1, and which way."""
    return math.hypot((y - MIDDLE) / SEMI[0], z / SEMI[1]), math.atan2(z / SEMI[1], (y - MIDDLE) / SEMI[0])


def drawn_in(y, z, under):
    """
    A point of the flap outside the crown, brought to lie on it, but still outside the head under it, `under` how far
    out the head reaches each way.
    """
    out, way = around(y, z)
    if out <= 1:
        return y, z
    head = max((reach for at, reach in under if abs(math.remainder(at - way, math.tau)) < .35), default=0)
    share = max(1 + (out - 1) * FLUSH, min(head + ROOM, out)) / out
    return MIDDLE + (y - MIDDLE) * share, z * share


def pieces(count, triangles):
    """The pieces of the mesh, as the root point of each point's piece."""
    parent = list(range(count))

    def root(a):
        while parent[a] != a:
            parent[a] = parent[parent[a]]
            a = parent[a]
        return a
    for a, b, c in triangles:
        parent[root(b)] = root(a)
        parent[root(c)] = root(a)
    return [root(i) for i in range(count)]


def normal(points, triangle):
    a, b, c = (points[i] for i in triangle)
    u = [b[k] - a[k] for k in range(3)]
    v = [c[k] - a[k] for k in range(3)]
    n = (u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0])
    length = math.sqrt(sum(c * c for c in n)) or 1
    return tuple(c / length for c in n)


def turned(vector, start, end):
    """`vector` turned as `start` turns to `end`, both unit vectors (Rodrigues)."""
    axis = (start[1] * end[2] - start[2] * end[1], start[2] * end[0] - start[0] * end[2],
            start[0] * end[1] - start[1] * end[0])
    sin = math.sqrt(sum(c * c for c in axis))
    cos = sum(a * b for a, b in zip(start, end))
    if sin < 1e-9:
        return vector
    k = tuple(c / sin for c in axis)
    cross = (k[1] * vector[2] - k[2] * vector[1], k[2] * vector[0] - k[0] * vector[2],
             k[0] * vector[1] - k[1] * vector[0])
    dot = sum(a * b for a, b in zip(k, vector))
    return tuple(vector[i] * cos + cross[i] * sin + k[i] * dot * (1 - cos) for i in range(3))


def reshape(path=MODEL):
    head, nodes, footer = fbx.load(path)
    objects = next(n for n in nodes if n[0] == b'Objects')[3]
    geometry = next(n for n in objects if n[0] == b'Geometry')
    flat = fbx.array(fbx.child(geometry, b'Vertices')[1])
    points = [tuple(flat[i:i + 3]) for i in range(0, len(flat), 3)]
    corners = [i if i >= 0 else ~i for i in fbx.array(fbx.child(geometry, b'PolygonVertexIndex')[1])]
    triangles = [corners[i:i + 3] for i in range(0, len(corners), 3)]
    piece = pieces(len(points), triangles)
    members = {}
    for point, root in enumerate(piece):
        members.setdefault(root, []).append(point)
    # the flap: the pieces all between its edges, standing out of the crown
    flap = {p for group in members.values() if all(BAND[0] - .002 <= points[p][0] <= BAND[1] + .002 for p in group)
            for p in group}
    assert max(abs(points[p][2]) for p in flap) > .11, 'the cap is reshaped already'
    # the peak: the pieces all at the height of its rim
    peak = {p for group in members.values() if all(PEAK[1] - .001 <= points[p][0] <= PEAK[2] + .001 for p in group)
            and max(points[p][1] for p in group) > PEAK[0] + .03 for p in group}
    # the head under the flap: the points of the other pieces at its height, inside it
    caps = flap | peak | {p for group in members.values() if min(points[p][0] for p in group) > CROWN - .002
                          for p in group}
    under = [around(y, z)[::-1] for p, (x, y, z) in enumerate(points)
             if p not in caps and BAND[0] - .01 <= x <= BAND[1] + .01 and around(y, z)[0] < 1.2]
    moved = list(points)
    for p, (x, y, z) in enumerate(points):
        if p in flap:
            y, z = drawn_in(y, z, under)
        if p in peak and y > PEAK[0]:
            y = PEAK[0] + (y - PEAK[0]) * .8
        if x > CROWN:
            y, z = narrowed(x, y, z)
            x = lowered(x, y)
        moved[p] = (x, y, z)
    changed = {p for p in range(len(points)) if moved[p] != points[p]}
    layer = fbx.child(geometry, b'LayerElementNormal')
    normals = fbx.array(fbx.child(layer, b'Normals')[1])
    for t, triangle in enumerate(triangles):
        if not changed.intersection(triangle):
            continue
        start, end = normal(points, triangle), normal(moved, triangle)
        for k in range(3):
            at = (3 * t + k) * 3
            normals[at:at + 3] = turned(tuple(normals[at:at + 3]), start, end)
    fbx.set_array(geometry, b'Vertices', b'd', [c for point in moved for c in point])
    fbx.set_array(layer, b'Normals', b'd', normals)
    fbx.save(path, head, nodes, footer)
    print(f'{path}: {len(changed)} points of the cap moved')


if __name__ == '__main__':
    reshape()
