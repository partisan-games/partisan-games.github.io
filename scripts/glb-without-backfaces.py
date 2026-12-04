"""Drop the hidden twins of a GLB's two-sided faces. SketchUp exports each face twice, once per side, with opposite
windings: a model drawn single-sided shows only the twin that faces the eye, so half its triangles are often inside a
closed body, where no eye ever sees them. The model is drawn from VIEWS directions round it, front faces only, as a
game draws it; of each pair of twins, a twin never seen goes, and a thin sheet seen from both sides keeps both. Faces
without a twin stay as they are.

python -B scripts/glb-without-backfaces.py model.glb [...]   (rewrites the files in place and prints what it dropped)
"""
import importlib.util
import sys
from collections import defaultdict
from pathlib import Path

import numpy as np
from numba import njit

spec = importlib.util.spec_from_file_location('weld', Path(__file__).with_name('glb-weld.py'))
weld = importlib.util.module_from_spec(spec)
spec.loader.exec_module(weld)
skin, pieces = weld.skin, weld.pieces

# how many directions the model is drawn from, and how many pixels a side each picture has
VIEWS, SIZE = 96, 384


def directions(count):
    """Directions spread evenly over the sphere."""
    i = np.arange(count) + .5
    up = 1 - 2 * i / count
    turn = np.pi * (1 + 5 ** .5) * i
    side = np.sqrt(1 - up * up)
    return np.c_[side * np.cos(turn), up, side * np.sin(turn)]


@njit(cache=False)
def seen_from(faces, look, right, up, size, seen):
    """Marks in `seen` each triangle that is nearest the eye on some pixel, drawn from `look` with back faces culled."""
    count = len(faces)
    flat = np.empty((count, 3, 3))
    for t in range(count):
        for k in range(3):
            p = faces[t, k]
            flat[t, k, 0] = p[0] * right[0] + p[1] * right[1] + p[2] * right[2]
            flat[t, k, 1] = p[0] * up[0] + p[1] * up[1] + p[2] * up[2]
            flat[t, k, 2] = -(p[0] * look[0] + p[1] * look[1] + p[2] * look[2])
    low, high = flat[:, :, :2].min(), flat[:, :, :2].max()
    scale = (size - 1) / (high - low)
    depth = np.full((size, size), np.inf)
    nearest = np.full((size, size), -1)
    for t in range(count):
        ax, ay = (flat[t, 0, 0] - low) * scale, (flat[t, 0, 1] - low) * scale
        bx, by = (flat[t, 1, 0] - low) * scale, (flat[t, 1, 1] - low) * scale
        cx, cy = (flat[t, 2, 0] - low) * scale, (flat[t, 2, 1] - low) * scale
        area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay)
        if area <= 0:  # its back is to the eye, or it is seen edge on
            continue
        for y in range(max(0, int(min(ay, by, cy))), min(size - 1, int(max(ay, by, cy)) + 1) + 1):
            for x in range(max(0, int(min(ax, bx, cx))), min(size - 1, int(max(ax, bx, cx)) + 1) + 1):
                w0 = ((bx - x) * (cy - y) - (cx - x) * (by - y)) / area
                w1 = ((cx - x) * (ay - y) - (ax - x) * (cy - y)) / area
                w2 = 1 - w0 - w1
                if w0 < 0 or w1 < 0 or w2 < 0:
                    continue
                z = w0 * flat[t, 0, 2] + w1 * flat[t, 1, 2] + w2 * flat[t, 2, 2]
                if z < depth[y, x]:
                    depth[y, x], nearest[y, x] = z, t
    for y in range(size):
        for x in range(size):
            if nearest[y, x] >= 0:
                seen[nearest[y, x]] = True


def without_backfaces(gltf, binary):
    """The bytes without the twins never seen, and how many triangles went."""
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
    faces = np.concatenate([points[triangles] for _, points, triangles in drawn])
    faces -= faces.reshape(-1, 3).mean(0)
    seen = np.zeros(len(faces), np.bool_)
    for look in directions(VIEWS):
        right = np.cross(look, [0, 1, 0] if abs(look[1]) < .9 else [1, 0, 0])
        right /= np.linalg.norm(right)
        # the eye is on the side of `look`: right × up = look, so a face turned to it has a positive area
        seen_from(faces, look, right, np.cross(look, right), SIZE, seen)
    dropped, start, done = 0, 0, set()
    for primitive, points, triangles in drawn:
        visible = seen[start:start + len(triangles)]
        start += len(triangles)
        if id(primitive) in done:
            continue
        done.add(id(primitive))
        twins = defaultdict(list)
        for t, corners in enumerate(np.round(points[triangles], 5)):
            twins[tuple(sorted(map(tuple, corners)))].append(t)
        hidden = [t for pair in twins.values() if len(pair) == 2 for t in pair if not visible[t]
                  and visible[pair[0] if t == pair[1] else pair[1]]]
        if hidden:
            dropped += len(hidden)
            binary = pieces.with_indices(gltf, binary, primitive, np.delete(triangles, hidden, axis=0))
    return weld.compacted(gltf, binary), dropped


if __name__ == '__main__':
    for name in sys.argv[1:]:
        path = Path(name)
        gltf, binary = skin.glb.read(path)
        before = sum(len(weld.corners(gltf, binary, p, gltf['accessors'][p['attributes']['POSITION']]['count'])) // 3
                     for mesh in gltf['meshes'] for p in mesh['primitives'] if p.get('mode', 4) == 4)
        binary, dropped = without_backfaces(gltf, binary)
        if dropped:
            skin.glb.write(path, gltf, binary)
        print(f'{name}: {before} -> {before - dropped} triangles')
