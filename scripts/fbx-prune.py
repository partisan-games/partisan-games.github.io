"""Lighten a binary FBX without changing what three.js draws: remove the points no polygon uses, merge points at one
place with the same skin weights, and keep each normal and UV once, a normal within a thousandth and a UV within a
tenth of a texel of a 1024 picture. Polygons, their corners, edges, materials, bones, animations and pictures stay as
they are.

python -B scripts/fbx-prune.py model.fbx [out.fbx]
"""
import importlib.util
import sys
from pathlib import Path

import numpy as np


def module(name, file):
    spec = importlib.util.spec_from_file_location(name, Path(__file__).with_name(file))
    loaded = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(loaded)
    return loaded


decimation = module('fbx_decimate', 'fbx-decimate.py')
fp = decimation.fp
NORMAL_DIGITS, UV_DIGITS = decimation.NORMAL_DIGITS, decimation.UV_DIGITS


def has(node, name):
    return any(c[0] == name for c in node[3])


def numbers(node, name):
    return np.array(fp.array(fp.child(node, name)[1]))


def kind(layer):
    return fp.read_props(fp.child(layer, b'ReferenceInformationType')[1], 0, 1)[0][5:]


def mapping(layer):
    return fp.read_props(fp.child(layer, b'MappingInformationType')[1], 0, 1)[0][5:]


def once(layer, values_name, index_name, width, digits):
    """`layer`, mapped by polygon corner, with each of its values once, pointed at by index."""
    values = numbers(layer, values_name).reshape(-1, width)
    if kind(layer) == b'IndexToDirect':
        values = values[numbers(layer, index_name).astype(np.int64)]
    values, index = np.unique(values.round(digits), axis=0, return_inverse=True)
    decimation.each_once(layer, index_name, index.ravel().tolist())
    fp.set_array(layer, values_name, b'f', values.ravel().tolist())


def pruned(geometry, clusters):
    """The points of `geometry` that its polygons use, those at one place with the same weights merged."""
    points = numbers(geometry, b'Vertices').reshape(-1, 3)
    polygons = numbers(geometry, b'PolygonVertexIndex').astype(np.int64)
    corners = np.where(polygons < 0, ~polygons, polygons)
    weights = np.zeros((len(points), len(clusters)))
    for bone, cluster in enumerate(clusters):
        if has(cluster, b'Indexes'):
            weights[numbers(cluster, b'Indexes').astype(np.int64), bone] = numbers(cluster, b'Weights')
    used = np.unique(corners)
    kept, index = np.unique(np.hstack([points[used], weights[used]]), axis=0, return_inverse=True)
    of_point = np.zeros(len(points), np.int64)
    of_point[used] = index.ravel()
    corners = of_point[corners]
    fp.set_array(geometry, b'Vertices', b'f', kept[:, :3].ravel().tolist())
    fp.set_array(geometry, b'PolygonVertexIndex', b'i', np.where(polygons < 0, ~corners, corners).tolist())
    for bone, cluster in enumerate(clusters):
        if has(cluster, b'Indexes'):
            moved = np.flatnonzero(kept[:, 3 + bone])
            fp.set_array(cluster, b'Indexes', b'i', moved.tolist())
            fp.set_array(cluster, b'Weights', b'f', kept[moved, 3 + bone].tolist())
    return len(points), len(kept)


def prune(path, out=None):
    head, nodes, footer = fp.load(path)
    geometries = decimation.objects_of(nodes, b'Geometry', b'Mesh')
    before = after = 0
    for geometry in geometries:
        if any(c[0] == b'LayerElementNormal' and mapping(c) != b'ByPolygonVertex' for c in geometry[3]) or \
                any(c[0] == b'LayerElementUV' and mapping(c) != b'ByPolygonVertex' for c in geometry[3]):
            continue
        clusters = decimation.clusters_of(nodes, geometry) if len(geometries) > 1 \
            else decimation.objects_of(nodes, b'Deformer', b'Cluster')
        had, has_now = pruned(geometry, clusters)
        before, after = before + had, after + has_now
        for layer in geometry[3]:
            if layer[0] == b'LayerElementNormal':
                once(layer, b'Normals', b'NormalsIndex', 3, NORMAL_DIGITS)
                layer[3][:] = [c for c in layer[3] if c[0] != b'NormalsW']
            elif layer[0] == b'LayerElementUV':
                once(layer, b'UV', b'UVIndex', 2, UV_DIGITS)
    fp.save(out or path, head, nodes, footer)
    print(f'{path}: {before} -> {after} points')


if __name__ == '__main__':
    prune(*sys.argv[1:])
