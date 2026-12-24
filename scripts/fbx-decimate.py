"""Decimate the meshes, skinned or not, of a binary FBX character or prop to about `triangles`, in Blender, writing only its geometry,
each triangle's material and skin weights back into the file: bones, animations, materials and pictures stay byte for
byte, since Blender's own FBX export changes some models' shading and colour. Blender's collapse carries each corner's
UV and normal as UV maps, so seams and hard edges stay, each triangle's material as its material index, and each
point's weights as vertex groups; the head stays whole, as its face spoils first. The model must look the same: compare
catalogue shots before and after, near and in motion, and the looks made on the model, as the Chetnik on Nikoletina.

python -B scripts/fbx-decimate.py model.fbx TRIANGLES [out.fbx] [--island N]
--island: a UV island of at most N triangles stays whole (12; 0 keeps none), as a prop whose patches are its shape.
--keep-materials N,N: keep every point used by these material slots of each mesh, as shared gear that must still fit.
Blender (BLENDER, or the newest under Program Files) collapses the mesh.
"""
import os
import subprocess
import sys
import tempfile

import numpy as np


def blender_collapse(source, out, triangles):
    """Inside Blender: the mesh in `source` (.npz) collapsed to about `triangles`, into `out`."""
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True)
    given = np.load(source)
    mesh = bpy.data.meshes.new('mesh')
    mesh.from_pydata(given['points'].tolist(), [], given['triangles'].tolist())
    corners = given['corners']
    for name, columns in (('uv', corners[:, :2]), ('normal_xy', corners[:, 2:4]), ('normal_z', corners[:, 4:6])):
        mesh.uv_layers.new(name=name).data.foreach_set('uv', columns.ravel())
    # each triangle keeps its material through the collapse, which needs a slot for each
    materials = given['materials']
    for index in range(int(materials.max()) + 1):
        mesh.materials.append(bpy.data.materials.new(str(index)))
    mesh.polygons.foreach_set('material_index', materials)
    part = bpy.data.objects.new('part', mesh)
    bpy.context.scene.collection.objects.link(part)
    weights = given['weights']
    for bone in range(weights.shape[1]):
        group = part.vertex_groups.new(name=str(bone))
        for point in np.flatnonzero(weights[:, bone]):
            group.add([int(point)], float(weights[point, bone]), 'REPLACE')
    decimate = part.modifiers.new('decimate', 'DECIMATE')
    if given['keep'].any():
        kept = part.vertex_groups.new(name='keep')
        kept.add(np.flatnonzero(given['keep']).tolist(), 1, 'REPLACE')
        decimate.vertex_group, decimate.invert_vertex_group = 'keep', True
    decimate.ratio = int(triangles) / len(given['triangles'])
    decimate.use_collapse_triangulate = True
    depsgraph = bpy.context.evaluated_depsgraph_get()
    result = bpy.data.meshes.new_from_object(part.evaluated_get(depsgraph), preserve_all_data_layers=True,
                                             depsgraph=depsgraph)
    result.calc_loop_triangles()
    assert len(result.loop_triangles) == len(result.polygons), 'the collapse left polygons that are not triangles'
    points = np.empty(len(result.vertices) * 3, np.float32)
    result.vertices.foreach_get('co', points)
    loops = np.empty(len(result.loops), np.int32)
    result.loops.foreach_get('vertex_index', loops)
    columns = []
    for name in ('uv', 'normal_xy', 'normal_z'):
        layer = np.empty(len(result.loops) * 2, np.float32)
        result.uv_layers[name].data.foreach_get('uv', layer)
        columns.append(layer.reshape(-1, 2))
    left = np.zeros((len(result.vertices), weights.shape[1]), np.float32)
    for vertex in result.vertices:
        for element in vertex.groups:
            if element.group < weights.shape[1]:
                left[vertex.index, element.group] = element.weight
    kept = np.empty(len(result.polygons), np.int32)
    result.polygons.foreach_get('material_index', kept)
    np.savez(out, points=points.reshape(-1, 3), triangles=loops.reshape(-1, 3), corners=np.hstack(columns),
             weights=left, materials=kept)


if '--' in sys.argv:
    blender_collapse(*sys.argv[sys.argv.index('--') + 1:])
    sys.exit()

import importlib.util  # noqa: E402
import json  # noqa: E402
import struct  # noqa: E402
from pathlib import Path  # noqa: E402

from blender_tool import blender  # noqa: E402

NORMAL_DIGITS = 3
UV_DIGITS = 4
# a weight under this is dropped, the rest of the point's weights scaled back to one
LEAST_WEIGHT = 1e-3
# a mesh of a figure of several under this many triangles stays whole
SMALL = 300
# a UV island of at most this many triangles stays whole
ISLAND = 12
KEEP_MATERIALS = ()


def module(name, file):
    spec = importlib.util.spec_from_file_location(name, Path(__file__).with_name(file))
    loaded = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(loaded)
    return loaded


fp = module('fbx_patch', 'fbx-patch.py')


def objects_of(nodes, kind, subclass=None):
    found = next(n for n in nodes if n[0] == b'Objects')[3]
    return [n for n in found if n[0] == kind and
            (subclass is None or fp.read_props(n[1], 0, n[2])[2][5:] == subclass)]


def kind_of(node, name):
    return fp.child(node, name)[1][:1]


def indexed(layer, name):
    """Whether the layer keeps its values once each and points at them from each corner, by `name`."""
    return any(c[0] == name for c in layer[3])


def by_polygon(geometry):
    """Whether the mesh gives each triangle its own material, rather than one to all."""
    layer = next((c for c in geometry[3] if c[0] == b'LayerElementMaterial'), None)
    return layer is not None and fp.read_props(fp.child(layer, b'MappingInformationType')[1], 0, 1)[0][5:] == b'ByPolygon'


def cut(points, polygons):
    """Each triangle as three corners of `polygons`, a polygon of more corners cut as three.js cuts it
    ([fbx-triangles.mjs](fbx-triangles.mjs)), since a fan from its first corner draws a concave polygon or a bent quad
    otherwise."""
    ends = np.flatnonzero(polygons < 0)
    starts = np.concatenate([[0], ends[:-1] + 1])
    if (ends - starts == 2).all():
        return np.column_stack([starts, starts + 1, starts + 2])
    place = np.where(polygons < 0, ~polygons, polygons)
    with tempfile.TemporaryDirectory() as folder:
        given, cuts = os.path.join(folder, 'polygons.json'), os.path.join(folder, 'triangles.json')
        with open(given, 'w') as file:
            json.dump([points[place[start:end + 1]].tolist() for start, end in zip(starts, ends)], file)
        root = Path(__file__).parent.parent
        subprocess.run(['node', '--import', './tests/unit/setup/register.js', 'scripts/fbx-triangles.mjs', given, cuts],
                       check=True, cwd=root)
        with open(cuts) as file:
            triangles = json.load(file)
    return np.array([[start + i for i in triangle] for start, polygon in zip(starts, triangles) for triangle in polygon]
                    ).reshape(-1, 3)


def read(geometry, clusters):
    """The mesh as the collapse takes it: points, triangles, each corner's UV and normal, each point's weights."""
    points = np.array(fp.array(fp.child(geometry, b'Vertices')[1])).reshape(-1, 3)
    polygons = np.array(fp.array(fp.child(geometry, b'PolygonVertexIndex')[1]))
    fans = cut(points, polygons)
    triangles = np.where(polygons < 0, ~polygons, polygons)[fans]
    normals = next((c for c in geometry[3] if c[0] == b'LayerElementNormal'), None)
    uvs = fp.child(geometry, b'LayerElementUV')
    for layer, references in ((normals, (b'Direct', b'IndexToDirect')), (uvs, (b'IndexToDirect',))):
        if layer is None:
            continue
        assert fp.read_props(fp.child(layer, b'MappingInformationType')[1], 0, 1)[0][5:] == b'ByPolygonVertex'
        assert fp.read_props(fp.child(layer, b'ReferenceInformationType')[1], 0, 1)[0][5:] in references
    uv = np.array(fp.array(fp.child(uvs, b'UV')[1])).reshape(-1, 2)[fp.array(fp.child(uvs, b'UVIndex')[1])]
    # a mesh without normals gets them from three.js, flat, as the collapsed triangles will too
    normal = np.zeros((len(uv), 3)) if normals is None else np.array(fp.array(fp.child(normals, b'Normals')[1])).reshape(-1, 3)
    if normals is not None and indexed(normals, b'NormalsIndex'):
        normal = normal[fp.array(fp.child(normals, b'NormalsIndex')[1])]
    corners = np.hstack([uv, normal[:, :2], normal[:, 2:], np.zeros((len(normal), 1))])[fans.ravel()]
    materials = np.zeros(len(triangles), np.int32)
    if by_polygon(geometry):
        polygon_of = np.cumsum(polygons < 0) - (polygons < 0)
        materials[:] = np.array(fp.array(fp.child(fp.child(geometry, b'LayerElementMaterial'), b'Materials')[1]))[
            polygon_of[fans[:, 0]]]
    weights = np.zeros((len(points), len(clusters)))
    for bone, cluster in enumerate(clusters):
        if any(c[0] == b'Indexes' for c in cluster[3]):
            weights[fp.array(fp.child(cluster, b'Indexes')[1]), bone] = fp.array(fp.child(cluster, b'Weights')[1])
    return dict(points=points, triangles=triangles, corners=corners, weights=weights, materials=materials)


def each_once(layer, name, index):
    """`layer` keeping its values once each, pointed at from each corner by `index` under `name`."""
    reference = next(i for i, c in enumerate(layer[3]) if c[0] == b'ReferenceInformationType')
    old = layer[3][reference]
    layer[3][reference] = (old[0], fp.string(b'IndexToDirect'), 1, old[3], old[4])
    if not indexed(layer, name):
        values = next(i for i, c in enumerate(layer[3]) if c[0] in (b'Normals', b'UV'))
        layer[3].insert(values + 1, (name, b'', 0, [], layer[3][values][4]))
    fp.set_array(layer, name, b'i', index)


def written(geometry, clusters, mesh):
    """The FBX nodes with the collapsed `mesh` in place of the old one."""
    corners = mesh['corners']
    # a normal within a thousandth, and a UV within a tenth of a texel of a 1024 picture, look the same, and let
    # neighbouring corners share one value
    uv, uv_index = np.unique(corners[:, :2].round(UV_DIGITS), axis=0, return_inverse=True)
    polygons = mesh['triangles'].copy()
    polygons[:, 2] = ~polygons[:, 2]
    # three.js draws in single precision, so the file keeps no more
    fp.set_array(geometry, b'Vertices', b'f', mesh['points'].ravel().tolist())
    fp.set_array(geometry, b'PolygonVertexIndex', b'i', polygons.ravel().tolist())
    normals = next((c for c in geometry[3] if c[0] == b'LayerElementNormal'), None)
    if normals is not None:
        normal = np.hstack([corners[:, 2:4], corners[:, 4:5]])
        length = np.linalg.norm(normal, axis=1, keepdims=True)
        # Some imported corners have no normal. Keep zero rather than exporting NaN.
        normal /= np.where(length > 0, length, 1)
        normal, normal_index = np.unique(normal.round(NORMAL_DIGITS), axis=0, return_inverse=True)
        each_once(normals, b'NormalsIndex', normal_index.ravel().tolist())
        fp.set_array(normals, b'Normals', b'f', normal.ravel().tolist())
        normals[3][:] = [c for c in normals[3] if c[0] != b'NormalsW']
    uvs = fp.child(geometry, b'LayerElementUV')
    fp.set_array(uvs, b'UV', b'f', uv.ravel().tolist())
    fp.set_array(uvs, b'UVIndex', b'i', uv_index.ravel().tolist())
    if by_polygon(geometry):
        fp.set_array(fp.child(geometry, b'LayerElementMaterial'), b'Materials', b'i', mesh['materials'].tolist())
    # the old polygons' edges, which the triangles no longer have
    geometry[3][:] = [child for child in geometry[3] if child[0] != b'Edges']
    if not clusters:
        return
    weights = np.where(mesh['weights'] < LEAST_WEIGHT, 0, mesh['weights'])
    weights /=weights.sum(axis=1, keepdims=True)
    for bone, cluster in enumerate(clusters):
        if any(c[0] == b'Indexes' for c in cluster[3]):
            points = np.flatnonzero(weights[:, bone])
            fp.set_array(cluster, b'Indexes', b'i', points.tolist())
            fp.set_array(cluster, b'Weights', b'f', weights[points, bone].tolist())


def clusters_of(nodes, geometry):
    """The bones' clusters of the skin that moves `geometry`, none for a mesh no skin moves."""
    links = [fp.ids(c)[:2] for c in next(n for n in nodes if n[0] == b'Connections')[3]]
    clusters = {fp.ids(n)[0]: n for n in objects_of(nodes, b'Deformer', b'Cluster')}
    skins = {fp.ids(n)[0] for n in objects_of(nodes, b'Deformer', b'Skin')}
    skin = next((child for child, parent in links if parent == fp.ids(geometry)[0] and child in skins), None)
    if skin is None:
        return []
    return [clusters[child] for child, parent in links if parent == skin and child in clusters]


def collapsible(geometry):
    """Whether the collapse can carry the mesh's UV and normals, if it has them: given for each polygon corner."""
    layers = [c for c in geometry[3] if c[0] in (b'LayerElementNormal', b'LayerElementUV')]
    return any(c[0] == b'LayerElementUV' for c in layers) and all(
        fp.read_props(fp.child(c, b'MappingInformationType')[1], 0, 1)[0][5:] == b'ByPolygonVertex' for c in layers)


def triangles_of(geometry):
    return len(fp.array(fp.child(geometry, b'PolygonVertexIndex')[1])) // 3


def small_islands(mesh):
    """Each point of a UV island of at most ISLAND triangles, as a badge or a pupil drawn on a patch of its own, which
    a collapse would wipe out first."""
    triangles, uv = mesh['triangles'], np.round(mesh['corners'][:, :2], UV_DIGITS).reshape(-1, 3, 2)
    corners = {}
    ids = np.array([[corners.setdefault((triangles[t, k], *uv[t, k]), len(corners)) for k in range(3)]
                    for t in range(len(triangles))])
    parent = list(range(len(corners)))

    def root(i):
        while parent[i] != i:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i
    for a, b, c in ids:
        parent[root(b)] = parent[root(c)] = root(a)
    island = np.array([root(a) for a in ids[:, 0]])
    small = np.bincount(island, minlength=len(corners))[island] <= ISLAND
    keep = np.zeros(len(mesh['points']), bool)
    keep[triangles[small].ravel()] = True
    return keep


def bones_of(nodes, clusters):
    """The name of the bone each cluster belongs to, which the cluster itself may leave empty."""
    names = {fp.ids(n)[0]: fp.read_props(n[1], 0, n[2])[1][5:].split(b'\x00')[0] for n in objects_of(nodes, b'Model')}
    links = [fp.ids(c)[:2] for c in next(n for n in nodes if n[0] == b'Connections')[3]]
    bone_of = {parent: names[child] for child, parent in links if child in names}
    return [bone_of.get(fp.ids(cluster)[0], b'') for cluster in clusters]


def head(mesh, bones):
    """Each point the head bone moves most, as the face, which a collapse spoils before anything else."""
    moved = [bone.endswith(b':Head') for bone in bones]
    if not any(moved):
        return np.zeros(len(mesh['points']), bool)
    return mesh['weights'][:, np.flatnonzero(moved)].sum(axis=1) > .5


def collapsed(geometry, clusters, bones, triangles, folder):
    """The mesh of `geometry` collapsed in Blender to about `triangles`, its small UV islands and its head whole."""
    source, out = os.path.join(folder, 'source.npz'), os.path.join(folder, 'collapsed.npz')
    mesh = read(geometry, clusters)
    keep = small_islands(mesh) | head(mesh, bones)
    if KEEP_MATERIALS:
        keep[mesh['triangles'][np.isin(mesh['materials'], KEEP_MATERIALS)].ravel()] = True
    np.savez(source, **mesh, keep=keep)
    subprocess.run([blender(), '-b', '--factory-startup', '-P', os.path.abspath(__file__), '--', source, out,
                    str(triangles)], check=True, capture_output=True)
    mesh = dict(np.load(out))
    assert not clusters or (mesh['weights'].sum(axis=1) > 0).all(), 'a point lost all its weights'
    return mesh


def decimate(path, triangles, out=None):
    """The model at about `triangles`: a figure of several meshes loses the same share of each, but keeps its small
    ones, under SMALL triangles, whole, as a collapse would break them first, and those without UV for each corner,
    which it cannot carry."""
    head, nodes, footer = fp.load(path)
    geometries = objects_of(nodes, b'Geometry', b'Mesh')
    sizes = [triangles_of(geometry) for geometry in geometries]
    whole = [not collapsible(geometry) or len(geometries) > 1 and size < SMALL for geometry, size in zip(geometries, sizes)]
    kept = sum(size for size, stays in zip(sizes, whole) if stays)
    share = (triangles - kept) / (sum(sizes) - kept)
    total = 0
    with tempfile.TemporaryDirectory() as folder:
        for geometry, size, stays in zip(geometries, sizes, whole):
            if stays:
                total += size
                continue
            clusters = clusters_of(nodes, geometry) if len(geometries) > 1 else objects_of(nodes, b'Deformer', b'Cluster')
            mesh = collapsed(geometry, clusters, bones_of(nodes, clusters), round(size * share), folder)
            written(geometry, clusters, mesh)
            total += len(mesh['triangles'])
    fp.save(out or path, head, nodes, footer)
    print(f'{path}: {total} triangles')


if __name__ == '__main__':
    given = sys.argv[1:]
    if '--island' in given:
        at = given.index('--island')
        ISLAND = int(given[at + 1])
        del given[at:at + 2]
    if '--keep-materials' in given:
        at = given.index('--keep-materials')
        KEEP_MATERIALS = tuple(map(int, given[at + 1].split(',')))
        del given[at:at + 2]
    decimate(given[0], int(given[1]), *given[2:])
