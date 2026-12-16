"""Map a shared, generator-drawn wheel atlas onto existing Panzer II/III wheels.

python -B scripts/glb-tank-wheel-details.py template directory
python -B scripts/glb-tank-wheel-details.py apply source.glb output.glb atlas.png panzer3 prompt.txt
Inputs are uncompressed; positions, normals, shade, hierarchy and tracks stay.
"""
import copy
import importlib.util
import io
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy.spatial import ConvexHull

spec = importlib.util.spec_from_file_location('weld', Path(__file__).with_name('glb-weld.py'))
weld = importlib.util.module_from_spec(spec)
spec.loader.exec_module(weld)
skin, pieces = weld.skin, weld.pieces
LABELS = ['III ROAD', 'III RETURN ROLLER', 'III SPROCKET', 'III IDLER',
          'II ROAD', 'II RETURN ROLLER', 'II SPROCKET', 'II IDLER', 'RUBBER / DARK STEEL']


def template(directory):
    directory.mkdir(parents=True, exist_ok=True)
    image = Image.new('RGB', (1024, 1024), (28, 27, 25))
    draw = ImageDraw.Draw(image)
    for index in range(8):
        x, y = ((index % 3 + .5) * 1024 / 3, (index // 3 + .5) * 1024 / 3)
        r = .42 * 1024 / 3
        draw.ellipse((x-r, y-r, x+r, y+r), fill=(76, 71, 64))
    image.save(directory / 'wheel-template.png')
    guide = image.copy()
    draw = ImageDraw.Draw(guide)
    for index, label in enumerate(LABELS):
        x, y = index % 3 * 1024 / 3, index // 3 * 1024 / 3
        draw.rectangle((x, y, x+1024/3-1, y+1024/3-1), outline=(120, 120, 120), width=2)
        draw.text((x+10, y+8), label, fill=(250, 220, 70), font_size=17)
        cx, cy = x+1024/6, y+1024/6
        draw.line((cx-8, cy, cx+8, cy), fill=(255, 180, 30), width=1)
        draw.line((cx, cy-8, cx, cy+8), fill=(255, 180, 30), width=1)
    guide.save(directory / 'wheel-guide.png')


def wheel_projection(points, forward_axis):
    plane = points[:, [forward_axis, 1]]
    unique = np.unique(plane.round(6), axis=0)
    ring = unique[ConvexHull(unique).vertices]
    fit = np.c_[2*ring, np.ones(len(ring))]
    solution = np.linalg.lstsq(fit, np.sum(ring*ring, axis=1), rcond=None)[0]
    center = solution[:2]
    edge = np.roll(ring, -1, axis=0) - ring
    delta = center-ring
    distance = np.abs(edge[:, 0]*delta[:, 1] - edge[:, 1]*delta[:, 0]) / np.linalg.norm(edge, axis=1)
    # Put the drawn rubber circle inside the angular silhouette. The outer
    # polygon corners sample the atlas's dark rubber, without clipping a rim.
    radius = max(distance.min(), np.abs(plane-center).max() * .42/.485)
    return plane, center, radius


def wheel_uv(points, forward_axis, index):
    plane, center, radius = wheel_projection(points, forward_axis)
    local = (plane-center) / radius * .42
    local[:, 1] *= -1
    return (local + [index % 3 + .5, index // 3 + .5]) / 3


def embed(g, binary, data):
    binary += b'\0' * (-len(binary) % 4)
    vi = len(g['bufferViews'])
    g['bufferViews'].append({'buffer': 0, 'byteOffset': len(binary), 'byteLength': len(data)})
    binary += data
    ii = len(g.setdefault('images', []))
    g['images'].append({'name': 'TankWheelDetails', 'bufferView': vi, 'mimeType': 'image/png'})
    si = len(g.setdefault('samplers', []))
    g['samplers'].append({'magFilter': 9728, 'minFilter': 9984, 'wrapS': 33071, 'wrapT': 33071})
    ti = len(g.setdefault('textures', []))
    g['textures'].append({'name': 'TankWheelDetails', 'source': ii, 'sampler': si})
    g['buffers'][0]['byteLength'] = len(binary)
    return binary, ti


def apply(source, output, atlas, kind, prompt):
    g, binary = skin.glb.read(source)
    worlds = skin.worlds(g)
    image = Image.open(atlas).convert('RGB').resize((512, 512), Image.Resampling.NEAREST)
    image = image.quantize(colors=64, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
    buffer = io.BytesIO()
    image.save(buffer, 'PNG')
    binary, texture = embed(g, binary, buffer.getvalue())
    material = len(g['materials'])
    g['materials'].append({'name': 'WheelDetails', 'doubleSided': True,
                          'extras': {'bare': [.0432, .0363, .0301]},
                          'pbrMetallicRoughness': {'baseColorFactor': [1,1,1,1], 'roughnessFactor': .9,
                                                  'metallicFactor': 0, 'baseColorTexture': {'index': texture}}})
    wheels = []
    for ni, node in enumerate(g['nodes']):
        if 'mesh' not in node:
            continue
        if kind == 'panzer3' and not node.get('name', '').startswith('Tracks_'):
            continue
        for primitive in list(g['meshes'][node['mesh']]['primitives']):
            if kind == 'panzer2' and g['materials'][primitive['material']]['name'] != 'Material.003':
                continue
            positions = skin.accessor(g, binary, primitive['attributes']['POSITION'])
            faces = skin.accessor(g, binary, primitive['indices']).astype(int).reshape(-1, 3)
            world = (np.c_[positions, np.ones(len(positions))] @ worlds[ni].T)[:, :3]
            labels = pieces.pieces(positions, faces)
            uv = np.zeros((len(faces), 3, 2), np.float32)
            selected = np.zeros(len(faces), bool)
            for label in np.unique(labels):
                mine = labels == label
                used = np.unique(faces[mine])
                points = world[used]
                forward = 2 if kind == 'panzer3' else 0
                spread = np.ptp(points[:, [forward, 1]], axis=0)
                if min(spread) < .1 or max(spread) / min(spread) > 1.8:
                    continue
                plane, center, radius = wheel_projection(points, forward)
                if kind == 'panzer3':
                    index = (2 if center[0] > 0 else 3) if max(spread) > .5 else (1 if center[1] > -.3 else 0)
                else:
                    index = 6 if node['name'] in ('Object_38', 'Object_44') else \
                            7 if node['name'] in ('Object_40', 'Object_42') else 4
                # Fit against all component vertices, not a subset of cap corners.
                delta = world[faces[mine]][:, :, [forward, 1]] - center
                delta[..., 1] *= -1
                uv[mine] = (delta / radius * .42 + [index % 3 + .5, index // 3 + .5]) / 3
                selected |= mine
                wheels.append({'node': node['name'], 'type': LABELS[index], 'center': center.tolist(),
                               'radius': float(radius), 'faces': int(mine.sum())})
            if not selected.any():
                continue
            # Split only the selected wheel faces away from a shared material.
            painted = copy.deepcopy(primitive)
            painted['material'] = material
            made = {}
            corners = faces[selected].ravel()
            for name, accessor in primitive['attributes'].items():
                if name in ('TEXCOORD_0', 'TANGENT'):
                    continue
                old = g['accessors'][accessor]
                data = weld.raw(g, binary, accessor)[corners]
                metadata = {k: v for k, v in old.items() if k not in ('bufferView', 'byteOffset')}
                metadata['count'] = len(data)
                binary, made[name] = pieces.appended(g, binary, data.tobytes(), metadata, 34962)
            data = uv[selected].reshape(-1, 2)
            binary, made['TEXCOORD_0'] = pieces.appended(g, binary, data.tobytes(),
                                                       {'componentType': 5126, 'count': len(data), 'type': 'VEC2'}, 34962)
            binary, painted['indices'] = pieces.appended(g, binary, np.arange(len(corners), dtype=np.uint16).tobytes(),
                                                         {'componentType': 5123, 'count': len(corners), 'type': 'SCALAR'}, 34963)
            painted['attributes'] = made
            primitives = g['meshes'][node['mesh']]['primitives']
            if selected.all():
                primitives[primitives.index(primitive)] = painted
            else:
                binary = pieces.with_indices(g, binary, primitive, faces[~selected])
                primitives.append(painted)
    assert wheels, 'no wheel geometry selected'
    g.setdefault('asset', {}).setdefault('extras', {})['wheelArt'] = {
        'generator': 'image_gen', 'prompt': prompt.read_text(encoding='utf-8'),
        'fit': 'centres from convex outlines; circle inside existing silhouette', 'wheelCount': len(wheels)}
    skin.glb.write(output, g, weld.compacted(g, binary))
    output.with_suffix('.wheels.json').write_text(json.dumps(wheels, indent=2))
    image.save(output.with_suffix('.atlas.png'))
    print(kind, len(wheels), 'wheel components painted; geometry and track UVs retained')


if __name__ == '__main__':
    if sys.argv[1] == 'template':
        template(Path(sys.argv[2]))
    else:
        assert sys.argv[1] == 'apply'
        apply(Path(sys.argv[2]), Path(sys.argv[3]), Path(sys.argv[4]), sys.argv[5], Path(sys.argv[6]))
