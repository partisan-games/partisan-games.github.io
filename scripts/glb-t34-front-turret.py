"""Refit T-34 lowpoly belts to its shared wheels and prepare independent turret-side UV charts.

prepare source.glb prepared.glb directory; attach prepared.glb output.glb drawing.png directory
Uncompressed GLB input. Positions outside belts, rigging, shared wheels and roof UVs stay.
"""
import importlib.util
import io
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

spec = importlib.util.spec_from_file_location('refit', Path(__file__).with_name('glb-refit-belts.py'))
refit = importlib.util.module_from_spec(spec)
spec.loader.exec_module(refit)
weld, skin, pieces = refit.weld, refit.skin, refit.pieces
CHARTS = {'left': (354, 279, 482, 311), 'right': (311, 317, 439, 349),
          'front': (311, 349, 439, 381), 'rear': (313, 401, 441, 433)}
# The retained generator-painted panels form a compact 256x64 sheet, independent of the model's UV layout.
PAINT_CROPS = {'left': (0, 0, 128, 32), 'right': (128, 0, 256, 32),
               'front': (0, 32, 128, 64), 'rear': (128, 32, 256, 64)}


def image_bytes(g, binary, index=0):
    view = g['bufferViews'][g['images'][index]['bufferView']]
    start = view.get('byteOffset', 0)
    return binary[start:start+view['byteLength']]


def simplify_outer(ring, count):
    """Remove least-cost support edges, keeping every original point inside the convex outline."""
    while len(ring) > count:
        choices = []
        for i in range(len(ring)):
            a, b, c, d = [ring[j % len(ring)] for j in (i-1, i, i+1, i+2)]
            matrix = np.array([b-a, -(d-c)]).T
            if abs(np.linalg.det(matrix)) < 1e-9:
                continue
            t, u = np.linalg.solve(matrix, c-a)
            if t < 1 or u > 0:
                continue
            point = a+t*(b-a)
            cost = abs(np.cross(point-b, c-b).item())
            choices.append((cost, i, point))
        if not choices:
            raise ValueError('Cannot simplify outside profile safely')
        _, i, point = min(choices, key=lambda x: x[0])
        ring = np.roll(ring, -i, axis=0)
        ring = np.vstack([point, ring[2:]])
    return ring


def prepare(source, target, directory):
    directory.mkdir(parents=True, exist_ok=True)
    g, binary = skin.glb.read(source)
    worlds = skin.worlds(g)
    original = Image.open(io.BytesIO(image_bytes(g, binary))).convert('RGB')
    original.save(directory/'original-atlas.webp', lossless=True)
    original.save(directory/'atlas-template.png')
    wheel_points = []
    for ni, node in enumerate(g['nodes']):
        if not node.get('name', '').startswith('rolling-') or 'mesh' not in node:
            continue
        for primitive in g['meshes'][node['mesh']]['primitives']:
            v = skin.accessor(g, binary, primitive['attributes']['POSITION'])
            wheel_points.extend((np.c_[v, np.ones(len(v))] @ worlds[ni].T)[:, :3])
    for ni, node in enumerate(g['nodes']):
        if node.get('name') not in ('track-left', 'track-right'):
            continue
        p = g['meshes'][node['mesh']]['primitives'][0]
        positions = skin.accessor(g, binary, p['attributes']['POSITION'])
        old = refit.hull(positions[:, 1:])
        old_count = g['accessors'][p['indices']]['count']//24
        wheel_local = (np.c_[wheel_points, np.ones(len(wheel_points))] @ np.linalg.inv(worlds[ni]).T)[:, :3]
        thickness = .027
        around_wheels = refit.offset(refit.hull(wheel_local[:, 1:]), thickness+.008)
        ring = refit.hull(np.vstack([old, around_wheels]))
        ring = simplify_outer(ring, old_count)
        arrays, pitch = refit.belt_arrays(ring, (positions[:, 0].min(), positions[:, 0].max()), thickness, 72)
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
        print(node['name'], 'profile corners', len(old), '->', len(ring), 'triangles', count//3)
    protected = Image.new('L', (512, 512))
    protected_draw = ImageDraw.Draw(protected)
    guide = original.copy()
    draw = ImageDraw.Draw(guide)
    for label, rectangle in CHARTS.items():
        draw.rectangle(rectangle, fill=(65, 80, 115), outline=(255, 220, 70), width=1)
        draw.text((rectangle[0]+5, rectangle[1]+5), label.upper(), fill=(255, 220, 70))
    for ni, node in enumerate(g['nodes']):
        if 'mesh' not in node or node.get('name', '').startswith('track-'):
            continue
        for p in g['meshes'][node['mesh']]['primitives']:
            if p.get('material') != 0:
                continue
            faces = skin.accessor(g, binary, p['indices']).astype(int).reshape(-1, 3)
            old_uv = skin.accessor(g, binary, p['attributes']['TEXCOORD_0'])[faces]
            if node.get('name') != 'turret':
                for triangle in old_uv:
                    protected_draw.polygon([tuple(x*512) for x in triangle], fill=255)
                continue
            v = skin.accessor(g, binary, p['attributes']['POSITION'])
            world = (np.c_[v, np.ones(len(v))] @ worlds[ni].T)[:, :3]
            triangles = world[faces]
            normals = np.cross(triangles[:, 1]-triangles[:, 0], triangles[:, 2]-triangles[:, 0])
            lo, hi = world.min(0), world.max(0)
            q = (triangles-lo)/(hi-lo)
            new_uv = old_uv.copy()
            for fi, normal in enumerate(normals):
                axis = abs(normal).argmax()
                if axis == 1:
                    for triangle in [old_uv[fi]]:
                        protected_draw.polygon([tuple(x*512) for x in triangle], fill=255)
                    continue
                face = ('left' if normal[0] > 0 else 'right') if axis == 0 else ('front' if normal[2] > 0 else 'rear')
                horizontal = (1-q[fi, :, 2] if face == 'left' else q[fi, :, 2]) if axis == 0 else (q[fi, :, 0] if face == 'front' else 1-q[fi, :, 0])
                projected = np.c_[horizontal, 1-q[fi, :, 1]]
                x0, y0, x1, y1 = CHARTS[face]
                pixels = projected * [x1-x0-6, y1-y0-6] + [x0+3, y0+3]
                new_uv[fi] = pixels/512
            made = {}
            for name, index in p['attributes'].items():
                if name in ('TEXCOORD_0', 'TANGENT'):
                    continue
                data = weld.raw(g, binary, index)[faces.ravel()]
                metadata = {k: v for k, v in g['accessors'][index].items() if k not in ('bufferView', 'byteOffset')}
                metadata['count'] = len(data)
                binary, made[name] = pieces.appended(g, binary, data.tobytes(), metadata, 34962)
            data = new_uv.reshape(-1, 2).astype(np.float32)
            binary, made['TEXCOORD_0'] = pieces.appended(g, binary, data.tobytes(),
                {'componentType': 5126, 'count': len(data), 'type': 'VEC2'}, 34962)
            binary, p['indices'] = pieces.appended(g, binary, np.arange(faces.size, dtype=np.uint16).tobytes(),
                {'componentType': 5123, 'count': faces.size, 'type': 'SCALAR'}, 34963)
            p['attributes'] = made
    protected = protected.filter(ImageFilter.MaxFilter(3))
    protected.save(directory/'preserve-mask.png')
    guide.save(directory/'atlas-guide.png')
    (directory/'layout.json').write_text(json.dumps(CHARTS, indent=2))
    skin.glb.write(target, g, weld.compacted(g, binary))


def attach(source, target, drawing, directory):
    g, binary = skin.glb.read(source)
    original = Image.open(directory/'original-atlas.webp').convert('RGB')
    painted = Image.open(drawing).convert('RGB')
    # Keep the accepted atlas palette and crisp pixels; adding thousands of near-identical generated shades
    # would discard WebP's compact palette encoding for the entire texture.
    palette = original.quantize(colors=256, dither=Image.Dither.NONE)
    painted = painted.quantize(palette=palette, dither=Image.Dither.NONE).convert('RGB')
    result = original.copy()
    for label, rectangle in CHARTS.items():
        crop = tuple(round(value*painted.size[i % 2]/(256 if i % 2 == 0 else 64))
                     for i, value in enumerate(PAINT_CROPS[label]))
        fitted = painted.crop(crop).resize((rectangle[2]-rectangle[0], rectangle[3]-rectangle[1]), Image.Resampling.NEAREST)
        result.paste(fitted, rectangle[:2])
    result.paste(original, (0, 0), Image.open(directory/'preserve-mask.png'))
    result.save(directory/'finished-atlas.webp', lossless=True, exact=True, method=6)
    buffer = io.BytesIO()
    result.save(buffer, 'WEBP', lossless=True, exact=True, method=6)
    raw = buffer.getvalue()
    binary += b'\0'*(-len(binary)%4)
    view = len(g['bufferViews'])
    g['bufferViews'].append({'buffer': 0, 'byteOffset': len(binary), 'byteLength': len(raw)})
    binary += raw
    g['images'][0] = {'name': 'T34_Detailed_Turret', 'mimeType': 'image/webp', 'bufferView': view}
    g.setdefault('asset', {}).setdefault('extras', {})['turretArt'] = {
        'generator': 'image_gen', 'prompt': (directory/'prompt.txt').read_text(encoding='utf-8'),
        'layout': CHARTS, 'paintCropsAt256x64px': PAINT_CROPS,
        'preservation': 'existing atlas outside turret-side charts, plus all other used UV pixels'}
    skin.glb.write(target, g, weld.compacted(g, binary))


if __name__ == '__main__':
    if sys.argv[1] == 'prepare':
        prepare(*map(Path, sys.argv[2:]))
    else:
        attach(*map(Path, sys.argv[2:]))
