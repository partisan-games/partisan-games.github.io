"""Bake soot into the pictures of a ruin's GLB, as a fire inside would leave it: dark above each opening, a window or a
breach, less beside it and along the broken tops of its walls, and a thin uneven burn over all, without a triangle
more. A point of a wall is sooty when just behind its face, a little lower, there is no wall but air (smoke rose out
of the opening over it), a little aside (flames licked out of it), or a little higher (the wall ends there). Blender finds where each pixel of a picture lies on the model; the pictures are written
back as WebP, the rest byte for byte. Only for a picture each part of the model uses once; run it on the model before
any soot, as each run darkens again.

python -B scripts/glb-soot.py model.glb HEIGHT [--strength .9]   (HEIGHT: the model's height in metres; rewrites the file)
Blender (BLENDER, or the newest under Program Files) finds the pixels.
"""
import os
import subprocess
import sys
import tempfile

import numpy as np

# how far above an opening smoke darkens a wall, beside it, and below a broken top, in metres
RISE, ASIDE, TOP = 1.6, .5, 1
# the burn over all of a wall, and how dark beside an opening and under a top are, against above an opening
BURN, SIDE_DARK, TOP_DARK = .45, .8, .7
# how far behind a face a wall is looked for, in metres
INSET = .05


def blender_soot(model, height, out):
    """Inside Blender: for each material's base picture, how sooty each of its pixels is, and which pixels the model
    uses, into `out` (.npz, by material name)."""
    import bpy
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=model)
    parts = [o for o in bpy.data.objects if o.type == 'MESH']
    points, triangles = [], []
    for part in parts:
        mesh = part.data
        mesh.calc_loop_triangles()
        start = len(points)
        points += [part.matrix_world @ v.co for v in mesh.vertices]
        triangles += [[start + i for i in t.vertices] for t in mesh.loop_triangles]
    tree = BVHTree.FromPolygons(points, triangles)
    low = min(p.z for p in points)
    metre = (max(p.z for p in points) - low) / float(height)
    up = Vector((0, 0, 1))

    def air(spot, normal):
        if spot.z < low:
            return False
        hit = tree.ray_cast(spot, normal, 2 * INSET * metre)
        return hit[0] is None or hit[1].dot(normal) <= 0

    rises = [d * metre for d in np.linspace(.15, RISE, 8)]
    tops = [d * metre for d in np.linspace(.1, TOP, 5)]
    asides = [d * metre for d in np.linspace(.1, ASIDE, 3)]
    found = {}
    for part in parts:
        mesh = part.data
        uv_layer = mesh.uv_layers.active.data
        for material_index, material in enumerate(mesh.materials):
            picture = next((n.image for n in material.node_tree.nodes if n.type == 'TEX_IMAGE' and n.image and
                            any(link.to_socket.name == 'Base Color' for link in n.outputs['Color'].links)), None)
            if picture is None:
                continue
            width, height_px = picture.size
            soot, used = found.get(material.name, (np.zeros((height_px, width)), np.zeros((height_px, width), bool)))
            for triangle in mesh.loop_triangles:
                if triangle.material_index != material_index:
                    continue
                corners = [part.matrix_world @ mesh.vertices[i].co for i in triangle.vertices]
                normal = (part.matrix_world.to_3x3() @ triangle.normal).normalized()
                along = normal.cross(up)
                along = along.normalized() if along.length > .3 else None
                uv = np.array([uv_layer[i].uv[:] for i in triangle.loops]) * (width, height_px)
                lo = np.floor(uv.min(axis=0)).astype(int)
                hi = np.ceil(uv.max(axis=0)).astype(int)
                (ax, ay), (bx, by), (cx, cy) = uv
                area = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
                if abs(area) < 1e-9:
                    continue
                for y in range(max(lo[1], 0), min(hi[1], height_px)):
                    for x in range(max(lo[0], 0), min(hi[0], width)):
                        px, py = x + .5, y + .5
                        a = ((by - cy) * (px - cx) + (cx - bx) * (py - cy)) / area
                        b = ((cy - ay) * (px - cx) + (ax - cx) * (py - cy)) / area
                        c = 1 - a - b
                        if min(a, b, c) < -.02:
                            continue
                        spot = corners[0] * a + corners[1] * b + corners[2] * c - normal * INSET * metre
                        dark = max([(1 - d / (RISE * metre)) ** 1.5 for d in rises if air(spot - up * d, normal)],
                                   default=0)
                        edge = max([(1 - d / (TOP * metre)) * TOP_DARK for d in tops if air(spot + up * d, normal)],
                                   default=0)
                        beside = max([(1 - d / (ASIDE * metre)) * SIDE_DARK for d in asides for way in (1, -1)
                                      if along and air(spot + along * way * d, normal)], default=0)
                        # pictures run from their bottom row in Blender
                        soot[y, x] = max(soot[y, x], dark, edge, beside, BURN)
                        used[y, x] = True
            found[material.name] = soot, used
    np.savez(out, **{f'soot:{name}': soot for name, (soot, _) in found.items()},
             **{f'used:{name}': used for name, (_, used) in found.items()})


if '--' in sys.argv:
    blender_soot(*sys.argv[sys.argv.index('--') + 1:])
    sys.exit()

import io  # noqa: E402
import json  # noqa: E402
import struct  # noqa: E402

from PIL import Image  # noqa: E402
from scipy import ndimage  # noqa: E402
from blender_tool import blender  # noqa: E402

SOOT = np.array([16, 13, 11])


def uneven(shape, seed=7):
    """Smoke's unevenness over a picture: smooth blotches from about one to three tenths of its side, about 1 on average, from none to twice."""
    rng = np.random.default_rng(seed)
    total = np.zeros(shape)
    for blotch, weight in ((shape[0] / 8, .6), (shape[0] / 24, .3), (shape[0] / 64, .1)):
        total += weight * ndimage.gaussian_filter(rng.standard_normal(shape), blotch, mode='wrap')
    total /= total.std() * 1.5
    return np.clip(1 + total, 0, 2)


def sooted(picture, soot, used, strength):
    """The picture darkened by `soot`, spread a few pixels past the parts' edges so mipmaps show no seam."""
    _, nearest = ndimage.distance_transform_edt(~used, return_indices=True)
    soot = ndimage.gaussian_filter(soot[tuple(nearest)], 1.5)
    soot = np.clip(soot * uneven(soot.shape), 0, 1)[::-1]
    pixels = np.asarray(picture.convert('RGBA')).astype(float)
    mix = (strength * soot)[..., None]
    pixels[..., :3] = pixels[..., :3] * (1 - mix) + SOOT * mix
    return Image.fromarray(pixels.round().astype(np.uint8), 'RGBA' if picture.mode == 'RGBA' else None).convert(
        picture.mode if picture.mode in ('RGB', 'RGBA') else 'RGB')


def soot_glb(path, height, strength=.9):
    data = open(path, 'rb').read()
    json_length, = struct.unpack_from('<I', data, 12)
    gltf = json.loads(data[20:20 + json_length])
    binary = data[20 + json_length + 8:]
    with tempfile.TemporaryDirectory() as folder:
        out = os.path.join(folder, 'soot.npz')
        subprocess.run([blender(), '-b', '--factory-startup', '-P', os.path.abspath(__file__), '--',
                        os.path.abspath(path), str(height), out], check=True, capture_output=True)
        found = dict(np.load(out))
    pictures = {}
    for material in gltf['materials']:
        if f'soot:{material.get("name")}' not in found:
            continue
        texture = gltf['textures'][material['pbrMetallicRoughness']['baseColorTexture']['index']]
        image = texture.get('extensions', {}).get('EXT_texture_webp', {}).get('source', texture.get('source'))
        pictures[gltf['images'][image]['bufferView']] = material['name']
    views = gltf['bufferViews']
    chunks = []
    for index, view in enumerate(views):
        chunk = binary[view.get('byteOffset', 0):view.get('byteOffset', 0) + view['byteLength']]
        if index in pictures:
            name = pictures[index]
            picture = sooted(Image.open(io.BytesIO(chunk)), found[f'soot:{name}'], found[f'used:{name}'], strength)
            written = io.BytesIO()
            picture.save(written, 'WEBP', quality=90)
            chunk = written.getvalue()
            next(image for image in gltf['images'] if image.get('bufferView') == index)['mimeType'] = 'image/webp'
        chunks.append(chunk)
    rebuilt = bytearray()
    for view, chunk in zip(views, chunks):
        rebuilt += b'\0' * (-len(rebuilt) % 4)
        view['byteOffset'], view['byteLength'] = len(rebuilt), len(chunk)
        rebuilt += chunk
    rebuilt += b'\0' * (-len(rebuilt) % 4)
    gltf['buffers'][0]['byteLength'] = len(rebuilt)
    for texture in gltf['textures']:
        if 'source' in texture and gltf['images'][texture['source']].get('mimeType') == 'image/webp':
            texture.setdefault('extensions', {})['EXT_texture_webp'] = {'source': texture.pop('source')}
            for key in ('extensionsUsed', 'extensionsRequired'):
                if 'EXT_texture_webp' not in gltf.setdefault(key, []):
                    gltf[key].append('EXT_texture_webp')
    text = json.dumps(gltf, separators=(',', ':')).encode()
    text += b' ' * (-len(text) % 4)
    open(path, 'wb').write(struct.pack('<4sII', b'glTF', 2, 12 + 8 + len(text) + 8 + len(rebuilt))
                           + struct.pack('<I4s', len(text), b'JSON') + text
                           + struct.pack('<I4s', len(rebuilt), b'BIN\0') + bytes(rebuilt))
    print(f'{path}: soot in {len(pictures)} pictures')


if __name__ == '__main__':
    args = sys.argv[1:]
    strength = float(args[args.index('--strength') + 1]) if '--strength' in args else .9
    soot_glb(args[0], float(args[1]), strength)
