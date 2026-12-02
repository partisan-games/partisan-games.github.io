"""
A low poly figure shaded smooth, without a single new face: its mesh splits its points at the seams of its texture, each
copy with its own normal, so that the figure looked hewn (owner, 2026-12-03, the simple German rifleman). Each point
takes the normal of all the faces round its place that turn less than `ANGLE` from its own, so that only edges
sharper than that, as a helmet's rim or a sole's, stay sharp.

Usage, from the repository root:
  python -B scripts/smooth-normals.py <model.fbx> [angle in degrees]
The binary FBX is patched in place, only its normals: a model written again by Blender comes out shaded and coloured
otherwise.
"""
import importlib
import math
import os
import sys
from collections import defaultdict

sys.path.insert(0, os.path.dirname(__file__))
fbx = importlib.import_module('fbx-patch')

ANGLE = 60


def polygons_of(indices):
    """The polygons of an FBX `PolygonVertexIndex`, each a list of its points."""
    polygons, polygon = [], []
    for index in indices:
        polygon.append(index if index >= 0 else ~index)
        if index < 0:
            polygons.append(polygon)
            polygon = []
    return polygons


def face_normal(points, polygon):
    """The normal of `polygon`, as long as twice its area (Newell's)."""
    x = y = z = 0
    for a, b in zip(polygon, polygon[1:] + polygon[:1]):
        (ax, ay, az), (bx, by, bz) = points[a], points[b]
        x += (ay - by) * (az + bz)
        y += (az - bz) * (ax + bx)
        z += (ax - bx) * (ay + by)
    return x, y, z


def unit(vector):
    length = math.sqrt(sum(c * c for c in vector)) or 1
    return tuple(c / length for c in vector)


def smooth(path, angle=ANGLE):
    head, nodes, footer = fbx.load(path)
    objects = next(n for n in nodes if n[0] == b'Objects')[3]
    limit = math.cos(math.radians(angle))
    for geometry in (n for n in objects if n[0] == b'Geometry'):
        layer = fbx.child(geometry, b'LayerElementNormal')
        mapping = fbx.read_props(fbx.child(layer, b'MappingInformationType')[1], 0, 1)[0][5:]
        assert mapping == b'ByVertice', f'normals {mapping.decode()}, not by point'
        flat = fbx.array(fbx.child(geometry, b'Vertices')[1])
        points = [tuple(flat[i:i + 3]) for i in range(0, len(flat), 3)]
        polygons = polygons_of(fbx.array(fbx.child(geometry, b'PolygonVertexIndex')[1]))
        faces = [(polygon, face_normal(points, polygon)) for polygon in polygons]
        place = [tuple(round(c, 5) for c in point) for point in points]
        own, around = defaultdict(list), defaultdict(list)
        for face, (polygon, _) in enumerate(faces):
            for point in polygon:
                own[point].append(face)
                around[place[point]].append(face)
        # the faces round each place in groups that turn less than the angle from one to the next, a point's own
        # faces always in one
        group = {}
        for at, near in around.items():
            parent = {face: face for face in near}

            def root(face):
                while parent[face] != face:
                    face = parent[face]
                return face
            for point in {p for face in near for p in faces[face][0] if place[p] == at}:
                for face in own[point][1:]:
                    parent[root(face)] = root(own[point][0])
            for i, a in enumerate(near):
                for b in near[i + 1:]:
                    if sum(x * y for x, y in zip(unit(faces[a][1]), unit(faces[b][1]))) > limit:
                        parent[root(b)] = root(a)
            for face in near:
                group[at, face] = root(face)
        normals = []
        for point in range(len(points)):
            mine = group[place[point], own[point][0]] if own[point] else None
            near = [faces[face][1] for face in around[place[point]] if group[place[point], face] == mine]
            normals += unit([sum(n[i] for n in near) for i in range(3)]) if near else (0, 0, 1)
        fbx.set_array(layer, b'Normals', b'd', normals)
        fbx.set_array(layer, b'NormalsIndex', b'i', list(range(len(points))))
    fbx.save(path, head, nodes, footer)
    print(f'{path}: smoothed at {angle} degrees')


if __name__ == '__main__':
    smooth(sys.argv[1], *(float(a) for a in sys.argv[2:3]))
