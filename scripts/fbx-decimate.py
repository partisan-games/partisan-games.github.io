"""Decimate the one skinned mesh of a binary FBX character to about `triangles`, in Blender, writing only its geometry
and skin weights back into the file: bones, animations, materials and pictures stay byte for byte, since Blender's own
FBX export changes some models' shading and colour. Blender's collapse carries each corner's UV and normal as UV maps,
so seams and hard edges stay, and each point's weights as vertex groups. Only for a model the owner approved; compare
catalogue shots before and after, near and in motion, and the looks made on the model, as the Chetnik on Nikoletina.

python -B scripts/fbx-decimate.py model.fbx TRIANGLES [out.fbx]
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
    part = bpy.data.objects.new('part', mesh)
    bpy.context.scene.collection.objects.link(part)
    weights = given['weights']
    for bone in range(weights.shape[1]):
        group = part.vertex_groups.new(name=str(bone))
        for point in np.flatnonzero(weights[:, bone]):
            group.add([int(point)], float(weights[point, bone]), 'REPLACE')
    decimate = part.modifiers.new('decimate', 'DECIMATE')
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
            left[vertex.index, int(part.vertex_groups[element.group].name)] = element.weight
    np.savez(out, points=points.reshape(-1, 3), triangles=loops.reshape(-1, 3), corners=np.hstack(columns),
             weights=left)


if '--' in sys.argv:
    blender_collapse(*sys.argv[sys.argv.index('--') + 1:])
    sys.exit()

import importlib.util  # noqa: E402
import struct  # noqa: E402
from pathlib import Path  # noqa: E402

from blender_tool import blender  # noqa: E402

# a weight under this is dropped, the rest of the point's weights scaled back to one
LEAST_WEIGHT = 1e-3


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


def read(geometry, clusters):
    """The mesh as the collapse takes it: points, triangles, each corner's UV and normal, each point's weights."""
    points = np.array(fp.array(fp.child(geometry, b'Vertices')[1])).reshape(-1, 3)
    polygons = np.array(fp.array(fp.child(geometry, b'PolygonVertexIndex')[1]))
    assert (polygons[2::3] < 0).all() and (polygons[0::3] >= 0).all() and (polygons[1::3] >= 0).all(), \
        'triangles only'
    triangles = np.where(polygons < 0, ~polygons, polygons).reshape(-1, 3)
    normals = fp.child(geometry, b'LayerElementNormal')
    uvs = fp.child(geometry, b'LayerElementUV')
    for layer, reference in ((normals, b'Direct'), (uvs, b'IndexToDirect')):
        assert fp.read_props(fp.child(layer, b'MappingInformationType')[1], 0, 1)[0][5:] == b'ByPolygonVertex'
        assert fp.read_props(fp.child(layer, b'ReferenceInformationType')[1], 0, 1)[0][5:] == reference
    normal = np.array(fp.array(fp.child(normals, b'Normals')[1])).reshape(-1, 3)
    uv = np.array(fp.array(fp.child(uvs, b'UV')[1])).reshape(-1, 2)[fp.array(fp.child(uvs, b'UVIndex')[1])]
    corners = np.hstack([uv, normal[:, :2], normal[:, 2:], np.zeros((len(normal), 1))])
    weights = np.zeros((len(points), len(clusters)))
    for bone, cluster in enumerate(clusters):
        if any(c[0] == b'Indexes' for c in cluster[3]):
            weights[fp.array(fp.child(cluster, b'Indexes')[1]), bone] = fp.array(fp.child(cluster, b'Weights')[1])
    return dict(points=points, triangles=triangles, corners=corners, weights=weights)


def written(geometry, clusters, mesh):
    """The FBX nodes with the collapsed `mesh` in place of the old one."""
    corners = mesh['corners']
    normal = np.hstack([corners[:, 2:4], corners[:, 4:5]])
    normal /= np.linalg.norm(normal, axis=1, keepdims=True)
    uv, uv_index = np.unique(corners[:, :2], axis=0, return_inverse=True)
    polygons = mesh['triangles'].copy()
    polygons[:, 2] = ~polygons[:, 2]
    fp.set_array(geometry, b'Vertices', kind_of(geometry, b'Vertices'), mesh['points'].ravel().tolist())
    fp.set_array(geometry, b'PolygonVertexIndex', b'i', polygons.ravel().tolist())
    normals = fp.child(geometry, b'LayerElementNormal')
    fp.set_array(normals, b'Normals', kind_of(normals, b'Normals'), normal.ravel().tolist())
    if any(c[0] == b'NormalsW' for c in normals[3]):
        fp.set_array(normals, b'NormalsW', kind_of(normals, b'NormalsW'), [1.0] * len(normal))
    uvs = fp.child(geometry, b'LayerElementUV')
    fp.set_array(uvs, b'UV', kind_of(uvs, b'UV'), uv.ravel().tolist())
    fp.set_array(uvs, b'UVIndex', b'i', uv_index.ravel().tolist())
    weights = np.where(mesh['weights'] < LEAST_WEIGHT, 0, mesh['weights'])
    weights /= weights.sum(axis=1, keepdims=True)
    for bone, cluster in enumerate(clusters):
        if any(c[0] == b'Indexes' for c in cluster[3]):
            points = np.flatnonzero(weights[:, bone])
            fp.set_array(cluster, b'Indexes', b'i', points.tolist())
            fp.set_array(cluster, b'Weights', kind_of(cluster, b'Weights'), weights[points, bone].tolist())


def decimate(path, triangles, out=None):
    head, nodes, footer = fp.load(path)
    (geometry,) = objects_of(nodes, b'Geometry', b'Mesh')
    clusters = objects_of(nodes, b'Deformer', b'Cluster')
    with tempfile.TemporaryDirectory() as folder:
        source, collapsed = os.path.join(folder, 'source.npz'), os.path.join(folder, 'collapsed.npz')
        np.savez(source, **read(geometry, clusters))
        subprocess.run([blender(), '-b', '--factory-startup', '-P', os.path.abspath(__file__), '--', source,
                        collapsed, str(triangles)], check=True, capture_output=True)
        mesh = dict(np.load(collapsed))
    assert (mesh['weights'].sum(axis=1) > 0).all(), 'a point lost all its weights'
    written(geometry, clusters, mesh)
    fp.save(out or path, head, nodes, footer)
    print(f'{path}: {len(mesh["triangles"])} triangles, {len(mesh["points"])} points')


if __name__ == '__main__':
    decimate(sys.argv[1], int(sys.argv[2]), *sys.argv[3:])
