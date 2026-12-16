"""Build a <=2500 triangle Horch from an uncompressed GLB, preserving its node rig.

Blender -b --factory-startup -P scripts/bake-horch-lowpoly.py -- source.glb out.glb geometry.json
The new UV atlases bake the source colour, tangent normals and metal/roughness.
"""
import importlib.util
import json
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix
from mathutils.bvhtree import BVHTree

spec = importlib.util.spec_from_file_location('weld', Path(__file__).with_name('glb-weld.py'))
weld = importlib.util.module_from_spec(spec)
spec.loader.exec_module(weld)
skin, pieces = weld.skin, weld.pieces
source, output, geometry = map(Path, sys.argv[sys.argv.index('--') + 1:])
gltf, binary = skin.glb.read(source)
worlds = skin.worlds(gltf)
scratch = output.parent / 'bake'
scratch.mkdir(parents=True, exist_ok=True)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
scene = bpy.context.scene


def select(objects, active=None):
    bpy.ops.object.select_all(action='DESELECT')
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = active or objects[0]


source_materials = json.loads(json.dumps(gltf['materials']))
image_cache = {}


def source_image(info, color):
    tex = gltf['textures'][info['index']]
    ii = tex.get('source', tex.get('extensions', {}).get('EXT_texture_webp', {}).get('source'))
    key = (ii, color)
    if key not in image_cache:
        entry = gltf['images'][ii]
        view = gltf['bufferViews'][entry['bufferView']]
        path = scratch / f'pixels-{ii}.webp'
        path.write_bytes(binary[view.get('byteOffset', 0):view.get('byteOffset', 0) + view['byteLength']])
        image = bpy.data.images.load(str(path.resolve()), check_existing=False)
        image.colorspace_settings.name = 'sRGB' if color else 'Non-Color'
        image_cache[key] = np.array(image.pixels[:]).reshape(image.size[1], image.size[0], 4)
    return image_cache[key]


def sample(info, uv, color=False):
    image = source_image(info, color)
    h, w, _ = image.shape
    xy = (uv % 1) * [w, h] - .5
    xy0 = np.floor(xy).astype(int)
    f = xy - xy0
    x, y = xy0.T
    return ((image[y % h, x % w] * (1 - f[:, 0, None]) + image[y % h, (x + 1) % w] * f[:, 0, None]) * (1 - f[:, 1, None]) +
            (image[(y + 1) % h, x % w] * (1 - f[:, 0, None]) + image[(y + 1) % h, (x + 1) % w] * f[:, 0, None]) * f[:, 1, None])


def unit(values):
    return values / np.maximum(np.linalg.norm(values, axis=-1, keepdims=True), 1e-15)


def basis(points, uv, normals):
    a, b = points[..., 1, :] - points[..., 0, :], points[..., 2, :] - points[..., 0, :]
    u, v = uv[..., 1, :] - uv[..., 0, :], uv[..., 2, :] - uv[..., 0, :]
    det = u[..., 0] * v[..., 1] - u[..., 1] * v[..., 0]
    det = np.where(np.abs(det) < 1e-15, 1e-15, det)
    tangent = (a * v[..., 1, None] - b * u[..., 1, None]) / det[..., None]
    bitangent = (b * u[..., 0, None] - a * v[..., 0, None]) / det[..., None]
    tangent = unit(tangent - normals * np.sum(tangent * normals, axis=-1, keepdims=True))
    cross = np.cross(normals, tangent)
    handed = np.where(np.sum(cross * bitangent, axis=-1, keepdims=True) < 0, -1, 1)
    return tangent, cross * handed


def projected(group, material):
    """Closest-surface baking also covers inward low faces that a cage ray misses."""
    maps = {key: np.zeros((512, 512, 4), np.float32) for key in ('color', 'normal', 'orm')}
    pbr = material.get('pbrMetallicRoughness', {})
    for _, _, _, high, low in group:
        hd, ld = high.data, low.data
        positions = np.array([v.co[:] for v in hd.vertices])
        faces = np.array([p.vertices[:] for p in hd.polygons])
        source_uv = np.array([d.uv[:] for d in hd.uv_layers.active.data]).reshape(-1, 3, 2)
        source_normals = np.array([n.vector[:] for n in hd.corner_normals]).reshape(-1, 3, 3)
        surface = BVHTree.FromPolygons(positions.tolist(), faces.tolist(), all_triangles=True)
        metal = material.get('name') == 'metal1'
        ao_reach = np.linalg.norm(np.ptp(positions, axis=0)) * .055
        low_positions = np.array([v.co[:] for v in ld.vertices])
        low_uv = np.array([d.uv[:] for d in ld.uv_layers.active.data])
        low_normals = np.array([n.vector[:] for n in ld.corner_normals])
        ld.calc_loop_triangles()
        for triangle in ld.loop_triangles:
            loops = np.array(triangle.loops)
            uv = low_uv[loops]
            pixels = uv * 512 - .5
            minimum = np.maximum(np.floor(pixels.min(0)).astype(int), 0)
            maximum = np.minimum(np.ceil(pixels.max(0)).astype(int), 511)
            x, y = np.meshgrid(np.arange(minimum[0], maximum[0] + 1), np.arange(minimum[1], maximum[1] + 1))
            xy = np.c_[x.ravel(), y.ravel()]
            matrix = np.c_[pixels[1] - pixels[0], pixels[2] - pixels[0]]
            if abs(np.linalg.det(matrix)) < 1e-12:
                continue
            bc = (xy - pixels[0]) @ np.linalg.inv(matrix).T
            bc = np.c_[1 - bc.sum(1), bc]
            inside = (bc >= -1e-6).all(1)
            xy, bc = xy[inside], bc[inside]
            if not len(xy):
                continue
            low_points = low_positions[np.array(triangle.vertices)]
            queries = bc @ low_points
            nearest = [surface.find_nearest(q) for q in queries]
            fi = np.array([n[2] for n in nearest])
            points = positions[faces[fi]]
            q = np.array([n[0][:] for n in nearest])
            a, b, c = points[:, 0], points[:, 1], points[:, 2]
            ab, ac, aq = b - a, c - a, q - a
            d00, d01, d11 = np.sum(ab * ab, 1), np.sum(ab * ac, 1), np.sum(ac * ac, 1)
            d20, d21 = np.sum(aq * ab, 1), np.sum(aq * ac, 1)
            denominator = np.maximum(d00 * d11 - d01 * d01, 1e-20)
            v, w = (d11 * d20 - d01 * d21) / denominator, (d00 * d21 - d01 * d20) / denominator
            weights = np.c_[1 - v - w, v, w]
            at = np.einsum('ij,ijk->ik', weights, source_uv[fi])
            color = np.tile(pbr.get('baseColorFactor', [1, 1, 1, 1]), (len(at), 1))
            if 'baseColorTexture' in pbr:
                color = color * sample(pbr['baseColorTexture'], at, True)
            orm = np.tile([0., pbr.get('roughnessFactor', 1), pbr.get('metallicFactor', 1), 1.], (len(at), 1))
            if 'metallicRoughnessTexture' in pbr:
                orm[:, 1:3] *= sample(pbr['metallicRoughnessTexture'], at)[:, 1:3]
            sn = unit(np.einsum('ij,ijk->ik', weights, source_normals[fi]))
            if metal:
                # Bake the occlusion of the source hub holes and fasteners onto
                # the closed low rim, without retaining their small geometry.
                ref = np.tile([0., 1., 0.], (len(sn), 1))
                ref[np.abs(sn[:, 1]) > .9] = [1., 0., 0.]
                tangent = unit(np.cross(ref, sn))
                bitangent = np.cross(sn, tangent)
                blocked = np.zeros(len(sn))
                origins = q + sn * ao_reach * .003
                for angle in np.arange(12) * 2 * np.pi / 12:
                    directions = unit(sn * .5 + tangent * np.cos(angle) + bitangent * np.sin(angle))
                    blocked += np.array([surface.ray_cast(origin, direction, ao_reach)[0] is not None
                                         for origin, direction in zip(origins, directions)])
                color[:, :3] *= (1 - .65 * blocked / 12)[:, None]
            if 'normalTexture' in material:
                normal = sample(material['normalTexture'], at)[:, :3] * 2 - 1
                normal[:, :2] *= material['normalTexture'].get('scale', 1)
                st, sb = basis(points, source_uv[fi], sn)
                # Blender UV is vertically flipped relative to the original glTF.
                sn = unit(st * normal[:, 0, None] - sb * normal[:, 1, None] + sn * normal[:, 2, None])
            ln = unit(bc @ low_normals[loops])
            # A nearest inner/back face of thin sheet metal can have the opposite
            # normal. It must not paint a reversed normal onto the outer shell.
            sn = np.where((np.sum(sn * ln, axis=1) < .5)[:, None], ln, sn)
            lt, lb = basis(np.broadcast_to(low_points, (len(at), 3, 3)), np.broadcast_to(uv, (len(at), 3, 2)), ln)
            normal = np.c_[np.sum(sn * lt, 1), -np.sum(sn * lb, 1), np.sum(sn * ln, 1)] * .5 + .5
            maps['color'][xy[:, 1], xy[:, 0]] = color
            maps['orm'][xy[:, 1], xy[:, 0]] = orm
            maps['normal'][xy[:, 1], xy[:, 0]] = np.c_[normal, np.ones(len(at))]
    # Five pixels of nearest valid texel dilation, shared by all three maps.
    from collections import deque
    valid = maps['color'][:, :, 3] > 0
    queue = deque((int(y), int(x), 0) for y, x in np.argwhere(valid))
    while queue:
        y, x, distance = queue.popleft()
        if distance == 5:
            continue
        for yy, xx in ((y-1, x), (y+1, x), (y, x-1), (y, x+1)):
            if 0 <= yy < 512 and 0 <= xx < 512 and not valid[yy, xx]:
                valid[yy, xx] = True
                for values in maps.values():
                    values[yy, xx] = values[y, x]
                queue.append((yy, xx, distance+1))
    return maps


records = []
for ni, node in enumerate(gltf['nodes']):
    if 'mesh' not in node:
        continue
    for pi, p in enumerate(gltf['meshes'][node['mesh']]['primitives']):
        positions = skin.accessor(gltf, binary, p['attributes']['POSITION'])
        faces = weld.corners(gltf, binary, p, len(positions)).reshape(-1, 3)
        data = bpy.data.meshes.new(f'high-{ni}-{pi}')
        data.from_pydata(positions.tolist(), [], faces.tolist())
        uv = skin.accessor(gltf, binary, p['attributes']['TEXCOORD_0'])
        layer = data.uv_layers.new(name='UVMap')
        for loop in data.loops:
            layer.data[loop.index].uv = (uv[loop.vertex_index][0], 1 - uv[loop.vertex_index][1])
        normals = skin.accessor(gltf, binary, p['attributes']['NORMAL'])
        data.normals_split_custom_set_from_vertices(normals.tolist())
        for poly in data.polygons:
            poly.use_smooth = True
        high = bpy.data.objects.new(data.name, data)
        scene.collection.objects.link(high)
        high.matrix_world = Matrix(worlds[ni].tolist())
        m = p['material']
        low_data = bpy.data.meshes.new(f'low-{ni}-{pi}')
        low = bpy.data.objects.new(low_data.name, low_data)
        scene.collection.objects.link(low)
        low.matrix_world = high.matrix_world.copy()
        records.append((ni, p, m, high, low))

replacements = json.loads(geometry.read_text())
assert len(replacements) == len(records)
retained = []
opaque = []
for record, replacement in zip(records, replacements):
    ni, p, m, _, low = record
    assert ni == replacement['node'] and m == replacement['material']
    if not replacement['faces']:
        gltf['meshes'][gltf['nodes'][ni]['mesh']]['primitives'].remove(p)
        continue
    retained.append(record)
    if replacement.get('opaque'):
        opaque.append(p)
    data = low.data
    data.from_pydata(replacement['positions'], [], replacement['faces'])
    for poly in data.polygons:
        poly.use_smooth = True
    data.set_sharp_from_angle(angle=.65)
    data.calc_loop_triangles()
records = retained

# These small panels must physically intersect the exterior shell. A bounding
# box overlap is insufficient: a collapsed corner can leave the panel floating.
by_name = {gltf['nodes'][ni]['name']: low for ni, _, _, _, low in records}
body_vertices, body_faces = [], []
for number in (24, 29, 32, 36, 47):
    low = by_name[f'defaultMaterial.{number:03d}']
    offset = len(body_vertices)
    body_vertices.extend([(low.matrix_world @ vertex.co)[:] for vertex in low.data.vertices])
    low.data.calc_loop_triangles()
    body_faces.extend([[v + offset for v in triangle.vertices] for triangle in low.data.loop_triangles])
body_surface = BVHTree.FromPolygons(body_vertices, body_faces, all_triangles=True)
for number in (1, 7, 10, 19, 21, 26, 37, 42, 46):
    name = f'defaultMaterial.{number:03d}'
    low = by_name[name]
    panel_surface = BVHTree.FromPolygons([(low.matrix_world @ v.co)[:] for v in low.data.vertices],
                                         [t.vertices[:] for t in low.data.loop_triangles], all_triangles=True)
    assert body_surface.overlap(panel_surface), f'{name} detached from the exterior shell'
print('Verified nine panel attachments against the exterior surface', flush=True)

count = sum(len(low.data.loop_triangles) for _, _, _, _, low in records)
print('TOTAL', count, flush=True)
assert count <= 2500, f'budget exceeded: {count}'

for m, material in enumerate(source_materials):
    group = [r for r in records if r[2] == m]
    lows = [r[4] for r in group]
    highs = [r[3] for r in group]
    if not group:
        continue
    # UV packing across all low objects of the same material, without joining the rig.
    select(lows)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=.012)
    bpy.ops.object.mode_set(mode='OBJECT')
    original = gltf['materials'][m]
    pbr = original.setdefault('pbrMetallicRoughness', {})
    maps = projected(group, source_materials[m])
    for channel in ('color', 'normal', 'orm'):
        image = bpy.data.images.new(f'{m}-{channel}', width=512, height=512, alpha=False)
        image.colorspace_settings.name = 'sRGB' if channel == 'color' else 'Non-Color'
        image.pixels.foreach_set(maps[channel].ravel())
        path = scratch / f'{m}-{channel}.png'
        image.filepath_raw = str(path.resolve())
        image.file_format = 'PNG'
        image.save()
        start = len(binary)
        binary += b'\0' * (-start % 4)
        start = len(binary)
        raw = path.read_bytes()
        binary += raw
        view = len(gltf['bufferViews'])
        gltf['bufferViews'].append({'buffer': 0, 'byteOffset': start, 'byteLength': len(raw)})
        ii = len(gltf['images'])
        gltf['images'].append({'bufferView': view, 'mimeType': 'image/png'})
        ti = len(gltf['textures'])
        gltf['textures'].append({'source': ii})
        info = {'index': ti}
        if channel == 'color':
            pbr['baseColorTexture'], pbr['baseColorFactor'] = info, [1, 1, 1, pbr.get('baseColorFactor', [1, 1, 1, 1])[3]]
        elif channel == 'normal':
            original['normalTexture'] = {**info, 'scale': [.8, .25, 0, .4, .6][m]}
        else:
            pbr['metallicRoughnessTexture'] = info
            # the map holds the metalness, but a factor of 1 is glTF's default, which the Draco pass leaves out, and a
            # material without its metalness fails the assets test; a map without metal names 0, which reads the same
            metallic = maps['orm'][..., 2].max() > 0
            pbr['metallicFactor'], pbr['roughnessFactor'] = (1 if metallic else 0), 1
        print('BAKED', material.get('name'), channel, flush=True)
    original.pop('occlusionTexture', None)

if opaque:
    window_material = len(gltf['materials'])
    gltf['materials'].append({'name': 'OpaqueWindows', 'alphaMode': 'OPAQUE',
                             'doubleSided': True,
                             'pbrMetallicRoughness': {'baseColorFactor': [.022, .04, .055, 1],
                                                     'metallicFactor': .35, 'roughnessFactor': .18}})
    for p in opaque:
        p['material'] = window_material

# Keep empty transform nodes, but remove their now absent mesh attachments.
for node in gltf['nodes']:
    if 'mesh' in node and not gltf['meshes'][node['mesh']]['primitives']:
        del node['mesh']

for ni, p, m, high, low in records:
    data = low.data
    data.calc_loop_triangles()
    loops = np.array([t.loops[:] for t in data.loop_triangles]).ravel()
    vertices = np.array([l.vertex_index for l in data.loops])[loops]
    positions = np.array([v.co[:] for v in data.vertices])[vertices].astype(np.float32)
    normals = np.array([n.vector[:] for n in data.corner_normals])[loops].astype(np.float32)
    uv = np.array([v.uv[:] for v in data.uv_layers.active.data])[loops].astype(np.float32)
    uv[:, 1] = 1 - uv[:, 1]
    made = {}
    for name, values, kind in [('POSITION', positions, 'VEC3'), ('NORMAL', normals, 'VEC3'), ('TEXCOORD_0', uv, 'VEC2')]:
        accessor = {'componentType': 5126, 'count': len(values), 'type': kind}
        if name == 'POSITION':
            accessor.update(min=values.min(axis=0).tolist(), max=values.max(axis=0).tolist())
        binary, made[name] = pieces.appended(gltf, binary, values.tobytes(), accessor, 34962)
    binary, indices = pieces.appended(gltf, binary, np.arange(len(positions), dtype=np.uint16).tobytes(),
                                      {'componentType': 5123, 'count': len(positions), 'type': 'SCALAR'}, 34963)
    p['attributes'], p['indices'] = made, indices

# One mesh (and the donor's UVs) for all six wheels. Node transforms alone
# place/mirror them; the four rolling nodes retain their motion metadata.
nodes_by_name = {node.get('name'): (index, node) for index, node in enumerate(gltf['nodes'])}
donor_index, donor = nodes_by_name['wheel-front-left']
donor_mesh = donor['mesh']
donor_rubber = next(low for ni, _, m, _, low in records if ni == donor_index and m == 0)
rubber_points = np.array([v.co[:] for v in donor_rubber.data.vertices])
donor_radius = np.linalg.norm(rubber_points[:, 1:], axis=1).max()
donor_width = np.ptp(rubber_points[:, 0])
donor_center = (rubber_points[:, 0].min() + rubber_points[:, 0].max()) / 2
for name in ('wheel-front-right', 'wheel-rear-left', 'wheel-rear-right'):
    _, node = nodes_by_name[name]
    node['mesh'] = donor_mesh
    if name.endswith('right'):
        node['scale'] = [-1, 1, 1]

spares_index, spares_parent = nodes_by_name['defaultMaterial']
spares_rubber = next(low for ni, _, m, _, low in records if ni == spares_index and m == 0)
spare_points = np.array([v.co[:] for v in spares_rubber.data.vertices])
for sign, side in ((-1, 'right'), (1, 'left')):
    points = spare_points[spare_points[:, 0] * sign > 0]
    center = (points.min(0) + points.max(0)) / 2
    radial_scale = np.linalg.norm(points[:, 1:] - center[1:], axis=1).max() / donor_radius
    axial_scale = sign * np.ptp(points[:, 0]) / donor_width
    shift = center.copy()
    shift[0] -= axial_scale * donor_center
    index = len(gltf['nodes'])
    gltf['nodes'].append({'name': f'spare-{side}', 'mesh': donor_mesh,
                          'translation': shift.tolist(),
                          'scale': [axial_scale, radial_scale, radial_scale]})
    spares_parent.setdefault('children', []).append(index)
del spares_parent['mesh']
nodes_by_name['defaultMaterial.012'][1].pop('mesh')

# The spare-wheel covers are intentionally absent. Remove them after baking so
# the approved geometry and atlas layout of all other panels stay unchanged.
for number in (37, 46):
    node = nodes_by_name[f'defaultMaterial.{number:03d}'][1]
    mesh = gltf['meshes'][node.pop('mesh')]
    count -= sum(gltf['accessors'][p['indices']]['count'] // 3 for p in mesh['primitives'])

skin.glb.write(output, gltf, weld.compacted(gltf, binary))
print('WROTE', output, count, flush=True)
