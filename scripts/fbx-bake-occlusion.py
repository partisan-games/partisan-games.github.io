"""Bake the shade of corners into a binary FBX model without pictures, as glb-bake-occlusion.py does into a GLB: each
point of its meshes gets a colour (LayerElementColor) as dark as the model hides the sky from it. Blender reads where
each point lies in the model; the colours are written into the file as it is, the rest byte for byte. Run again, it
bakes anew; a mesh with colours of its own is left as it is.

python -B scripts/fbx-bake-occlusion.py model.fbx [...]   (rewrites the files in place)
Blender (BLENDER, or the newest under Program Files) reads the models.
"""
import json
import os
import subprocess
import sys
import tempfile


def blender_points(model, out):
    """Inside Blender: each mesh of `model`, by its object's name, its points and normals in the model, its triangles."""
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.fbx(filepath=model)
    meshes = {}
    for part in (part for part in bpy.data.objects if part.type == 'MESH'):
        mesh, world = part.data, part.matrix_world
        turn = world.to_3x3().inverted().transposed()
        mesh.calc_loop_triangles()
        meshes[part.name] = {
            'points': [list(world @ v.co) for v in mesh.vertices],
            'normals': [list((turn @ v.normal).normalized()) for v in mesh.vertices],
            'triangles': [list(t.vertices) for t in mesh.loop_triangles],
        }
    with open(out, 'w') as file:
        json.dump(meshes, file)


if '--' in sys.argv:
    blender_points(*sys.argv[sys.argv.index('--') + 1:])
    sys.exit()

import importlib.util  # noqa: E402
import struct  # noqa: E402
from pathlib import Path  # noqa: E402

import numpy as np  # noqa: E402
from blender_tool import blender  # noqa: E402


def module(name, file):
    spec = importlib.util.spec_from_file_location(name, Path(__file__).with_name(file))
    loaded = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(loaded)
    return loaded


bake = module('glb_bake_occlusion', 'glb-bake-occlusion.py')
fp = module('fbx_patch', 'fbx-patch.py')


def S(text):
    return b'S' + struct.pack('<I', len(text)) + text


def I(number):  # noqa: E743
    return b'I' + struct.pack('<i', number)


def leaf(name, *props):
    return (name, b''.join(props), len(props), [], False)


def colours(shade):
    """A LayerElementColor of one grey a point, sRGB as the FBX loader of three.js reads it."""
    grey = np.where(shade <= .0031308, shade * 12.92, 1.055 * shade ** (1 / 2.4) - .055)
    rgba = np.c_[grey, grey, grey, np.ones(len(grey))].reshape(-1).tolist()
    return (b'LayerElementColor', I(0), 1, [
        leaf(b'Version', I(101)), leaf(b'Name', S(bake.NAME.encode())),
        leaf(b'MappingInformationType', S(b'ByVertice')), leaf(b'ReferenceInformationType', S(b'Direct')),
        (b'Colors', fp.packed(b'd', rgba), 1, [], False),
    ], True)


def name_of(node):
    return fp.read_props(node[1], 0, node[2])[1][5:].split(b'\x00')[0].decode()


def own_name(layer):
    named = next((c for c in layer[3] if c[0] == b'Name'), None)
    return named and fp.read_props(named[1], 0, 1)[0][5:].decode()


def baked(path, meshes):
    """The FBX at `path` with each geometry's points shaded by how much sky they see, by the `meshes` Blender read."""
    head, nodes, footer = fp.load(path)
    objects = next(n for n in nodes if n[0] == b'Objects')[3]
    connections = next(n for n in nodes if n[0] == b'Connections')[3]
    models = {fp.ids(n)[0]: name_of(n) for n in objects if n[0] == b'Model'}
    geometries = {fp.ids(n)[0]: n for n in objects if n[0] == b'Geometry'}
    geometry_of = {}
    for c in connections:
        child, parent = fp.ids(c)
        if child in geometries and parent in models:
            geometry_of.setdefault(models[parent], geometries[child])
    if any(own_name(layer) != bake.NAME for g in geometries.values() for layer in g[3] if layer[0] == b'LayerElementColor'):
        return None
    drawn = [(name, np.array(m['points']), np.array(m['normals']), np.array(m['triangles'], dtype=np.int64))
             for name, m in meshes.items() if name in geometry_of and m['triangles']]
    every = np.concatenate([points for _, points, _, _ in drawn])
    reach = bake.REACH * (every.max(0) - every.min(0)).max()
    faces = np.concatenate([points[triangles] for _, points, _, triangles in drawn])
    corners, edges1, edges2 = faces[:, 0].copy(), (faces[:, 1] - faces[:, 0]).copy(), (faces[:, 2] - faces[:, 0]).copy()
    rays = bake.hemisphere(bake.RAYS)
    shaded = {}
    for name, points, normals, _ in drawn:
        sky = bake.open_sky(points, normals, corners, edges1, edges2, rays, reach)
        shaded[id(geometry_of[name])] = bake.DEEPEST + (1 - bake.DEEPEST) * sky
    for geometry in geometries.values():
        count = len(fp.array(fp.child(geometry, b'Vertices')[1])) // 3
        # a geometry no part shows is lit all over, as the loader paints a material's every mesh by its colours
        shade = shaded.get(id(geometry), np.ones(count))
        assert len(shade) == count, f'{path}: Blender read {len(shade)} points of a geometry of {count}'
        geometry[3][:] = [c for c in geometry[3] if c[0] != b'LayerElementColor']
        at = next(i for i, c in enumerate(geometry[3]) if c[0] == b'LayerElementMaterial')
        geometry[3].insert(at, colours(shade))
        layer = next((c for c in geometry[3] if c[0] == b'Layer'), None)
        if layer and not any(fp.read_props(fp.child(e, b'Type')[1], 0, 1)[0][5:] == b'LayerElementColor'
                             for e in layer[3] if e[0] == b'LayerElement'):
            layer[3].append((b'LayerElement', b'', 0, [leaf(b'Type', S(b'LayerElementColor')), leaf(b'TypedIndex', I(0))], True))
    fp.save(path, head, nodes, footer)
    return True


if __name__ == '__main__':
    for path in sys.argv[1:]:
        with tempfile.TemporaryDirectory() as folder:
            out = os.path.join(folder, 'meshes.json')
            subprocess.run([blender(), '-b', '--factory-startup', '-P', os.path.abspath(__file__), '--',
                            os.path.abspath(path), out], check=True, capture_output=True)
            meshes = json.load(open(out))
        if baked(path, meshes) is None:
            print(f'{path}: its meshes have colours of their own, left as it is')
