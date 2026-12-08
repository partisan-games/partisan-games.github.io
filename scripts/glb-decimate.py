"""Decimate a GLB's static meshes to about `triangles` in all, in Blender, changing nothing but their geometry: nodes,
names, materials and pictures stay as they are. Blender's collapse keeps each corner attribute of a triangle as a UV
map, so it keeps seams. Parts of fewer than `keep` triangles, glass, and parts whose shape, picture or shading would
change visibly, or that would stretch a triangle across a texture seam, give up less or stay whole. Compare renders
before and after: the model must look the same. With `--only`, only the parts of the nodes named, and those under
them, are decimated, to about `triangles` among them, as a plane's propellers; with `--materials`, only the parts of the
materials named, to about `triangles` among them, as the tracks of a tank, which hold most of a printed model's corners.

blender -b --factory-startup -P scripts/glb-decimate.py -- model.glb TRIANGLES [out.glb] [--keep 64] [--tolerance .002]
    [--texels .003] [--shading .15] [--only NODE,NODE...] [--materials NAME,NAME...]

The limits measure the worst corners, so a model whose picture slides only on small parts seen from afar, as the
bogies of a wagon, may take looser ones (`--texels 1 --shading 3`); then the renders decide.
"""
import importlib.util
import sys
from pathlib import Path

import bmesh
import bpy
import mathutils.bvhtree
import numpy as np

here = Path(__file__).parent


def module(name, file):
    spec = importlib.util.spec_from_file_location(name, here / file)
    loaded = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(loaded)
    return loaded


weld = module('weld', 'glb-weld.py')
skin, pieces = weld.skin, weld.pieces


def triangles_of(gltf, binary, primitive, count):
    return weld.corners(gltf, binary, primitive, count).reshape(-1, 3)


def decimable(gltf, primitive):
    # glass shows every change of the parts behind it
    clear = gltf['materials'][primitive['material']].get('alphaMode') == 'BLEND' if 'material' in primitive else False
    return not clear and primitive.get('mode', 4) == 4 and 'targets' not in primitive and \
        not any(name.startswith(('JOINTS_', 'WEIGHTS_')) for name in primitive['attributes'])


def pictured(gltf, primitive):
    """Whether the primitive's material shows a picture through its TEXCOORD_0, so a slid or torn UV would show."""
    material = gltf['materials'][primitive['material']] if 'material' in primitive else {}
    textures = [key for part in (material, material.get('pbrMetallicRoughness', {})) for key in part
                if key.endswith('Texture')]
    return 'TEXCOORD_0' in primitive['attributes'] and bool(textures)


def collapsed(positions, corners, triangles, ratio, watched=()):
    """
    The triangles left after Blender collapses them by `ratio`: their corners' places and attribute rows, how far the
    surface strays, and how far the `watched` attributes (`start`, `width`, `unit`) drift on it.
    """
    places, vertex = np.unique(positions.round(6), axis=0, return_inverse=True)
    vertex = vertex.ravel()
    width = corners.shape[1]
    mesh = bmesh.new()
    verts = [mesh.verts.new(p) for p in places]
    layers = [mesh.loops.layers.uv.new(f'a{i}') for i in range((width + 1) // 2)]
    padded = np.hstack([corners, np.zeros((len(corners), width % 2))])
    for triangle in triangles:
        at = vertex[triangle]
        if len(set(at)) < 3:
            continue
        try:
            face = mesh.faces.new([verts[i] for i in at])
        except ValueError:  # the same triangle twice
            continue
        for loop, corner in zip(face.loops, triangle):
            for i, layer in enumerate(layers):
                loop[layer].uv = padded[corner, 2 * i:2 * i + 2]
    data = bpy.data.meshes.new('part')
    mesh.to_mesh(data)
    mesh.free()
    obj = bpy.data.objects.new('part', data)
    bpy.context.scene.collection.objects.link(obj)
    decimate = obj.modifiers.new('decimate', 'DECIMATE')
    decimate.decimate_type, decimate.ratio, decimate.use_collapse_triangulate = 'COLLAPSE', ratio, True
    bpy.context.view_layer.update()
    evaluated = obj.evaluated_get(bpy.context.evaluated_depsgraph_get())
    result = evaluated.to_mesh()
    result.calc_loop_triangles()
    loops = np.array([t.loops[:] for t in result.loop_triangles]).ravel()
    co = np.array([v.co[:] for v in result.vertices])
    loop_vertex = np.array([l.vertex_index for l in result.loops])
    surface = mathutils.bvhtree.BVHTree.FromPolygons([c for c in co], [t.vertices[:] for t in result.loop_triangles])
    whole = mathutils.bvhtree.BVHTree.FromPolygons([p for p in places], [vertex[t] for t in triangles])
    # how far either surface strays from the other
    error = max(max(surface.find_nearest(place)[3] for place in places),
                max((whole.find_nearest(c)[3] for c in co), default=0))
    blended = np.hstack([np.array([d.uv[:] for d in result.uv_layers[f'a{i}'].data])[loops] for i in range(len(layers))])         if layers else np.zeros((len(loops), 0))
    evaluated.to_mesh_clear()
    bpy.data.objects.remove(obj)
    bpy.data.meshes.remove(data)
    points = co[loop_vertex[loops]]
    drifts = [drift(positions, corners[:, start:start + size], triangles, points, blended[:, start:start + size], surface, unit)
              for start, size, unit in watched]
    return points, blended[:, :width], error, drifts


def drift(positions, values, triangles, points, new_values, surface, unit):
    """
    How far an attribute, such as the picture's point or the normal (a `unit` one), drifts at the original corners:
    each corner's own value against the one the new triangles nearby show there, the closest of them, so a corner on a
    seam or a hard edge is met by the triangle on its side.
    """
    if not values.shape[1]:
        return 0
    if unit:
        values = values / np.maximum(np.linalg.norm(values, axis=1, keepdims=True), 1e-20)
    new = points.reshape(-1, 3, 3)
    new_uv = new_values.reshape(-1, 3, values.shape[1])
    reach = np.linalg.norm(np.ptp(positions, axis=0)) * .002
    slid = []
    for corner in np.unique(triangles):
        place = positions[corner]
        _, _, _, distance = surface.find_nearest(place)
        shown = [barycentric(place, *new[f]) @ new_uv[f]
                 for _, _, f, _ in surface.find_nearest_range(place, distance + reach)]
        if unit:
            shown = [s / max(np.linalg.norm(s), 1e-20) for s in shown]
        slid.append(min((np.linalg.norm(s - values[corner]) for s in shown), default=0))
    # a few corners meet no triangle of theirs, where a sliver or a part inside another is gone
    return np.percentile(slid, 99)


def barycentric(point, a, b, c):
    """The weights of `a`, `b` and `c` at the point's projection on their triangle, held within it."""
    ab, ac, ap = b - a, c - a, point - a
    d00, d01, d11, d20, d21 = ab @ ab, ab @ ac, ac @ ac, ap @ ab, ap @ ac
    denominator = d00 * d11 - d01 * d01
    if abs(denominator) < 1e-20:
        return np.array([1., 0., 0.])
    v = (d11 * d20 - d01 * d21) / denominator
    w = (d00 * d21 - d01 * d20) / denominator
    weights = np.clip([1 - v - w, v, w], 0, None)
    return weights / weights.sum() if weights.sum() > 0 else np.array([1., 0., 0.])


def stretch(places, uvs):
    """How far each triangle reaches across its picture for its size: one spanning a seam reaches very far."""
    edges = lambda points: np.linalg.norm(points.reshape(-1, 3, points.shape[1]) -
                                          np.roll(points.reshape(-1, 3, points.shape[1]), 1, axis=1), axis=2)
    return edges(uvs).max(axis=1) / np.maximum(edges(places).max(axis=1), 1e-20)


def stored(values, name, accessor):
    """The attribute's values as the accessor stores them, fixed up after interpolation."""
    if name == 'NORMAL':
        values = values / np.maximum(np.linalg.norm(values, axis=1, keepdims=True), 1e-12)
    elif name == 'TANGENT':
        values[:, :3] /= np.maximum(np.linalg.norm(values[:, :3], axis=1, keepdims=True), 1e-12)
        values[:, 3] = np.where(values[:, 3] < 0, -1, 1)
    elif name.startswith('COLOR_'):
        values = values.clip(0, 1)
    kind = skin.COMPONENTS[accessor['componentType']]
    if kind == np.float32:
        return values.astype(np.float32)
    top = np.iinfo(kind).max if accessor.get('normalized') else 1
    return np.round(values * top).clip(np.iinfo(kind).min, np.iinfo(kind).max).astype(kind)


def meshes_under(gltf, names):
    """The meshes of the nodes named and of all under them."""
    found, meshes = [i for i, node in enumerate(gltf['nodes']) if node.get('name') in names], set()
    assert len({gltf['nodes'][i]['name'] for i in found}) == len(names), f'not all found: {names}'
    while found:
        node = gltf['nodes'][found.pop()]
        if 'mesh' in node:
            meshes.add(node['mesh'])
        found += node.get('children', [])
    return meshes


def decimated(gltf, binary, target, keep, tolerance, texels, shading, only=None, materials=None):
    under = meshes_under(gltf, only) if only else range(len(gltf['meshes']))
    named = lambda p: materials is None or gltf['materials'][p.get('material', 0)].get('name') in materials
    chosen = [{'primitives': [p for p in gltf['meshes'][i]['primitives'] if named(p)]} for i in sorted(under)]
    groups = {}
    for mesh in chosen:
        for p in mesh['primitives']:
            if decimable(gltf, p):
                groups.setdefault((p.get('indices'), tuple(sorted(p['attributes'].items()))), []).append(p)
    count = lambda p: gltf['accessors'][p['indices']]['count'] // 3 if 'indices' in p else \
        gltf['accessors'][p['attributes']['POSITION']]['count'] // 3
    every = sum(count(p) for mesh in chosen for p in mesh['primitives'])
    big = [ps for ps in groups.values() if count(ps[0]) >= keep]
    heavy = sum(count(ps[0]) for ps in big)
    assert heavy, 'no part to decimate: each is too small, glass or animated'
    ratio = (target - (every - heavy)) / heavy
    assert 0 < ratio < 1, f'{every} triangles, {heavy} of them in parts to decimate: {target} cannot be reached'
    # how far a part may move, a share of the largest part's size, which is the model's in its own units
    span = max(np.linalg.norm(np.ptp(skin.accessor(gltf, binary, ps[0]['attributes']['POSITION']), axis=0)) for ps in big)
    for primitives in big:
        p = primitives[0]
        before = count(p)
        names = sorted(n for n in p['attributes'] if n != 'POSITION')
        positions = skin.accessor(gltf, binary, p['attributes']['POSITION'])
        corners = np.hstack([skin.accessor(gltf, binary, p['attributes'][n]) for n in names]) if names else \
            np.zeros((len(positions), 0))
        triangles = triangles_of(gltf, binary, p, len(positions))
        offsets = np.cumsum([0] + [skin.WIDTH[gltf['accessors'][p['attributes'][n]]['type']] for n in names])
        uv = offsets[names.index('TEXCOORD_0')] if 'TEXCOORD_0' in names else 0
        normal = offsets[names.index('NORMAL')] if 'NORMAL' in names else None
        shown = pictured(gltf, p)
        watched = [(uv, 2, False) if shown else (0, 0, False),
                   (normal, 3, True) if normal is not None else (0, 0, False)]
        reach = stretch(positions[triangles.ravel()], corners[triangles.ravel(), uv:uv + 2]).max() if shown else 0
        # a part that would change too much, as a turret whose shell sinks into its guns, gives up less or nothing
        for share in (ratio, (2 * ratio + 1) / 3, (ratio + 2) / 3, 1):
            if share == 1:
                break
            places, attributes, error, (slide, turn) = collapsed(positions, corners, triangles, share, watched)
            # a triangle stretched far across the picture, spanning a seam, shows as a stray streak
            torn = shown and stretch(places, attributes[:, uv:uv + 2]).max() > 2 * reach
            if error <= tolerance * span and slide <= texels and turn <= shading and not torn:
                break
        if share == 1:
            print(f'  {before} triangles kept, {error / span:.2%} off, picture {slide:.4f} slid, light {turn:.3f} turned')
            continue
        rows = np.hstack([places, attributes])
        unique, inverse = np.unique(rows, axis=0, return_inverse=True)
        made = {}
        start = 3
        for name in ['POSITION', *names]:
            old = gltf['accessors'][p['attributes'][name]]
            width = skin.WIDTH[old['type']]
            values = unique[:, :3] if name == 'POSITION' else unique[:, start:start + width]
            if name != 'POSITION':
                start += width
            data = stored(values.copy(), name, old)
            accessor = {k: v for k, v in old.items() if k not in ('bufferView', 'byteOffset', 'min', 'max')}
            accessor['count'] = len(unique)
            if name == 'POSITION':
                accessor.update(min=values.min(axis=0).tolist(), max=values.max(axis=0).tolist())
            binary, made[name] = pieces.appended(gltf, binary, data.tobytes(), accessor, 34962)
        small = len(unique) < 65535
        binary, indices = pieces.appended(
            gltf, binary, inverse.ravel().astype(np.uint16 if small else np.uint32).tobytes(),
            {'componentType': 5123 if small else 5125, 'count': inverse.size, 'type': 'SCALAR'}, 34963)
        for each in primitives:
            each['attributes'] = dict(made)
            each['indices'] = indices
        print(f'  {before} -> {inverse.size // 3} triangles, {error / span:.2%} off, picture {slide:.4f} slid, light {turn:.3f} turned')
    return binary


if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--') + 1:]
    # at nearly every corner: the shape may move 0.002 of the model's size, the picture slide 0.003 of its width, three
    # pixels of a 1024 one, and the normal turn 0.15, about 9 degrees
    keep, tolerance, texels, shading = 64, .002, .003, .15
    def option(name, default, kind=float):
        if name not in args:
            return default
        at = args.index(name)
        value = kind(args[at + 1])
        del args[at:at + 2]
        return value

    tolerance, keep = option('--tolerance', tolerance), option('--keep', keep, int)
    texels, shading = option('--texels', texels), option('--shading', shading)
    only = option('--only', None, lambda names: names.split(','))
    materials = option('--materials', None, lambda names: names.split(','))
    source, target = Path(args[0]), int(args[1])
    out = Path(args[2]) if len(args) > 2 else source
    gltf, binary = skin.glb.read(source)
    binary = decimated(gltf, binary, target, keep, tolerance, texels, shading, only, materials)
    skin.glb.write(out, gltf, weld.compacted(gltf, binary))
    print(f'{source}: {source.stat().st_size} -> {out.stat().st_size} bytes')
