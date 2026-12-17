"""Refit existing moving belts to a convex outside silhouette, preserving the rest.

python -B scripts/glb-refit-belts.py input.glb output.glb [source-before-belts.glb]
Inputs are uncompressed. The optional source supplies the intact static track.
The existing belt sets the gauge and link count. Only belt accessors are replaced.
"""
import importlib.util
import argparse
from pathlib import Path

import numpy as np
from scipy.spatial import ConvexHull

spec = importlib.util.spec_from_file_location('weld', Path(__file__).with_name('glb-weld.py'))
weld = importlib.util.module_from_spec(spec)
spec.loader.exec_module(weld)
skin, pieces = weld.skin, weld.pieces


def hull(points):
    points = np.unique(np.asarray(points).round(6), axis=0)
    return points[ConvexHull(points).vertices]


def offset(ring, gap):
    """Parallel outward offset of a CCW convex polygon."""
    result = []
    for i, point in enumerate(ring):
        a, b = point - ring[i - 1], ring[(i + 1) % len(ring)] - point
        a, b = a / np.linalg.norm(a), b / np.linalg.norm(b)
        normals = np.array([[a[1], -a[0]], [b[1], -b[0]]])
        shift = np.linalg.solve(normals, np.full(2, gap)) if abs(np.linalg.det(normals)) > 1e-8 else normals[0] * gap
        result.append(point + shift)
    return np.array(result)


def belt_arrays(ring, across, thickness, links, inner=None):
    """Build the strips, optionally using a separately fitted inner contour."""
    inner = offset(ring, -thickness) if inner is None else np.asarray(inner)
    lengths = np.linalg.norm(np.roll(ring, -1, axis=0) - ring, axis=1)
    run = np.r_[0, np.cumsum(lengths)]
    pitch = run[-1] / links
    positions, normals, uv = [], [], []

    def strip(first, second, v0, v1, reverse=False):
        for i in range(len(ring)):
            j = (i + 1) % len(ring)
            quad = np.array([first[i], first[j], second[j], second[i]])
            coords = np.array([[run[i] / pitch, v0], [run[i+1] / pitch, v0],
                               [run[i+1] / pitch, v1], [run[i] / pitch, v1]])
            for indices in ((0, 1, 2), (0, 2, 3)):
                indices = list(indices[::-1] if reverse else indices)
                triangle = quad[indices]
                normal = np.cross(triangle[1] - triangle[0], triangle[2] - triangle[0])
                normal /= max(np.linalg.norm(normal), 1e-20)
                positions.extend(triangle)
                normals.extend([normal] * 3)
                uv.extend(coords[indices])

    near, far = across
    def at(profile, x):
        return np.c_[np.full(len(profile), x), profile]
    # ring coordinates are local (y,z), whose CCW outward direction is (dz,-dy).
    strip(at(ring, near), at(ring, far), 0, 1)
    strip(at(inner, near), at(inner, far), 0, 1, reverse=True)
    strip(at(ring, far), at(inner, far), 1, .85)
    strip(at(ring, near), at(inner, near), 0, .15, reverse=True)
    return {name: np.array(values, np.float32) for name, values in
            [('POSITION', positions), ('NORMAL', normals), ('TEXCOORD_0', uv)]}, pitch


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    parser.add_argument('target', type=Path)
    parser.add_argument('reference', nargs='?', type=Path)
    parser.add_argument('--links', type=int)
    args = parser.parse_args()
    source, target = args.source, args.target
    g, binary = skin.glb.read(source)
    worlds = skin.worlds(g)
    reference = skin.glb.read(args.reference) if args.reference else None
    for ni, node in enumerate(g['nodes']):
        if node.get('name') not in ('track-left', 'track-right'):
            continue
        p = g['meshes'][node['mesh']]['primitives'][0]
        positions = skin.accessor(g, binary, p['attributes']['POSITION'])
        original = hull(positions[:, 1:])
        perimeter = np.linalg.norm(np.roll(original, -1, axis=0) - original, axis=1).sum()
        links = args.links or round(perimeter / node['extras']['linkPitch'])
        points = positions[:, 1:].tolist()
        if reference:
            rg, rb = reference
            rw = skin.worlds(rg)
            inverse = np.linalg.inv(worlds[ni])
            for ri, rn in enumerate(rg['nodes']):
                if 'mesh' not in rn or not rn.get('name', '').startswith('Tracks_'):
                    continue
                for rp in rg['meshes'][rn['mesh']]['primitives']:
                    v = skin.accessor(rg, rb, rp['attributes']['POSITION'])
                    local = (np.c_[v, np.ones(len(v))] @ (inverse @ rw[ri]).T)[:, :3]
                    # Each track receives its own side, not the opposite wheel set.
                    local = local[local[:, 0] * positions[:, 0].mean() > 0]
                    points.extend(local[:, 1:].tolist())
        ring = hull(points)
        height = np.ptp(ring[:, 0])
        ring = offset(ring, height * .009)
        arrays, pitch = belt_arrays(ring, (positions[:, 0].min(), positions[:, 0].max()), height * .035, links)
        for name, values in arrays.items():
            metadata = {'componentType': 5126, 'count': len(values), 'type': 'VEC2' if name == 'TEXCOORD_0' else 'VEC3'}
            if name == 'POSITION':
                metadata.update(min=values.min(0).tolist(), max=values.max(0).tolist())
            binary, p['attributes'][name] = pieces.appended(g, binary, values.tobytes(), metadata, 34962)
        p['attributes'] = {name: p['attributes'][name] for name in arrays}
        count = len(arrays['POSITION'])
        binary, p['indices'] = pieces.appended(g, binary, np.arange(count, dtype=np.uint16).tobytes(),
                                              {'componentType': 5123, 'count': count, 'type': 'SCALAR'}, 34963)
        node['extras']['linkPitch'] = pitch
        print(node['name'], len(ring), 'profile corners;', links, 'links; pitch', round(pitch, 6))
    skin.glb.write(target, g, weld.compacted(g, binary))


if __name__ == '__main__':
    main()
