"""Prepare SU-76 artwork and SU-85 UVs without changing model geometry or the original looks.

python -B scripts/prepare-su-textures.py su85 source.glb prepared.glb directory
python -B scripts/prepare-su-textures.py finish drawing.png directory
python -B scripts/prepare-su-textures.py su76-materials model.glb
python -B scripts/prepare-su-textures.py retain-detail model.glb
Sources for UV preparation are uncompressed. Finished maps are 512px, 64 colors, no dithering.
"""
import hashlib
import importlib.util
import io
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

spec = importlib.util.spec_from_file_location('atlas', Path(__file__).with_name('glb-tank-art-atlas.py'))
atlas = importlib.util.module_from_spec(spec)
spec.loader.exec_module(atlas)
weld, skin, pieces = atlas.weld, atlas.skin, atlas.pieces

CHARTS = {
    'hull.top': (0, 0, 640, 320), 'hull.front': (640, 0, 832, 256),
    'hull.rear': (832, 0, 1024, 256), 'hull.bottom': (640, 256, 832, 320),
    'hull.left': (0, 320, 512, 512), 'hull.right': (512, 320, 1024, 512),
    'gun.left': (0, 512, 512, 576), 'gun.right': (512, 512, 1024, 576),
    'gun.top': (0, 576, 512, 640), 'gun.bottom': (512, 576, 1024, 640),
    'gun.front': (0, 640, 128, 768), 'gun.rear': (128, 640, 256, 768),
    'wheel.road': (256, 640, 448, 832), 'wheel.idler': (448, 640, 640, 832),
    'wheel.drive': (640, 640, 832, 832), 'track': (832, 640, 1024, 832),
    'wood': (0, 832, 256, 1024), 'rubber': (256, 832, 448, 1024),
    'steel': (448, 832, 640, 1024), 'paint': (640, 832, 1024, 1024),
}


def su85(source, output, directory):
    g, binary = skin.glb.read(source)
    worlds = skin.worlds(g)
    parents = {child: i for i, node in enumerate(g['nodes']) for child in node.get('children', [])}
    entries, bounds = [], {}
    for ni, node in enumerate(g['nodes']):
        if 'mesh' not in node:
            continue
        ancestor, gun = ni, False
        while True:
            gun |= g['nodes'][ancestor].get('name') == 'gun'
            if ancestor not in parents:
                break
            ancestor = parents[ancestor]
        group = 'gun' if gun else 'hull'
        for p in g['meshes'][node['mesh']]['primitives']:
            local = skin.accessor(g, binary, p['attributes']['POSITION'])
            world = (np.c_[local, np.ones(len(local))] @ worlds[ni].T)[:, :3]
            # The source faces -z; the labelled projection convention faces +z.
            positions = world @ np.diag([-1., 1., -1.])
            faces = skin.accessor(g, binary, p['indices']).astype(int).reshape(-1, 3)
            entries.append((p, group, positions, faces))
            lo, hi = positions.min(0), positions.max(0)
            if group not in bounds:
                bounds[group] = [lo, hi]
            else:
                bounds[group] = [np.minimum(bounds[group][0], lo), np.maximum(bounds[group][1], hi)]
    template = Image.new('RGB', (1024, 1024), (79, 101, 58))
    draw = ImageDraw.Draw(template)
    for label, rectangle in CHARTS.items():
        color = (44, 44, 39) if label in ('track', 'rubber', 'steel') else (100, 72, 43) if label == 'wood' else (83, 108, 60)
        draw.rectangle(rectangle, fill=color)
        if label.startswith('wheel.'):
            x0, y0, x1, y1 = rectangle
            draw.ellipse((x0+12, y0+12, x1-12, y1-12), fill=(47, 49, 40))
            draw.ellipse((x0+27, y0+27, x1-27, y1-27), fill=(83, 108, 60))
    wheel_parts = 0
    for p, group, positions, faces in entries:
        lo, hi = positions.min(0), positions.max(0)
        spread, center = hi-lo, (hi+lo)/2
        material = g['materials'][p['material']]['name']
        wheel = group == 'hull' and hi[1] < 2.2 and min(spread[[1, 2]]) > .4 and .7 < spread[1]/spread[2] < 1.4
        if wheel:
            wheel_parts += 1
        uv = np.zeros((len(faces), 3, 2), dtype=np.float32)
        triangles = positions[faces]
        normals = np.cross(triangles[:, 1]-triangles[:, 0], triangles[:, 2]-triangles[:, 0])
        axes = np.abs(normals).argmax(1)
        for fi, triangle in enumerate(triangles):
            if material == 'material_4':
                label, projected = 'wood', atlas.project(triangle, 'left', lo, hi)
            elif material == 'material_2':
                label, projected = 'track', atlas.project(triangle, 'left', lo, hi)
            elif material == 'material_1':
                label, projected = 'rubber', atlas.project(triangle, 'left', lo, hi)
            elif wheel:
                label = 'wheel.drive' if center[2] < -6.5 else 'wheel.idler' if center[2] > 4.4 else 'wheel.road'
                radius = max(spread[1], spread[2])/2
                projected = (triangle[:, [2, 1]]-center[[2, 1]]) / radius * [.43, -.43] + .5
            elif group == 'hull' and max(spread) < .55:
                label, projected = 'paint', np.full((3, 2), .5)
            else:
                axis = axes[fi]
                face = (('left', 'right'), ('top', 'bottom'), ('front', 'rear'))[axis][0 if normals[fi, axis] >= 0 else 1]
                label = group+'.'+face
                projected = atlas.project(triangle, face, *bounds[group])
            x0, y0, x1, y1 = CHARTS[label]
            pixels = np.clip(projected, 0, 1)*[x1-x0-16, y1-y0-16]+[x0+8, y0+8]
            uv[fi] = pixels/1024
            if label.startswith(('hull.', 'gun.')):
                draw.polygon([tuple(point) for point in pixels], outline=(117, 137, 83), width=1)
        attributes = {}
        for name, index in p['attributes'].items():
            if name in ('TEXCOORD_0', 'TANGENT'):
                continue
            old = g['accessors'][index]
            data = weld.raw(g, binary, index)[faces.ravel()]
            meta = {key: value for key, value in old.items() if key not in ('bufferView', 'byteOffset')}
            meta['count'] = len(data)
            binary, attributes[name] = pieces.appended(g, binary, data.tobytes(), meta, 34962)
        binary, attributes['TEXCOORD_0'] = pieces.appended(g, binary, uv.reshape(-1, 2).tobytes(),
            {'componentType': 5126, 'count': faces.size, 'type': 'VEC2'}, 34962)
        binary, indices = pieces.appended(g, binary, np.arange(faces.size, dtype=np.uint16).tobytes(),
            {'componentType': 5123, 'count': faces.size, 'type': 'SCALAR'}, 34963)
        p['attributes'], p['indices'] = attributes, indices
    # A white map preserves the original flat colors and lets the existing material-override loader clone a map.
    neutral = io.BytesIO()
    Image.new('RGB', (1, 1), 'white').save(neutral, 'PNG')
    binary, texture = atlas.append_image(g, binary, neutral.getvalue(), 'NeutralOriginalColor')
    for material in g['materials']:
        material.setdefault('pbrMetallicRoughness', {})['baseColorTexture'] = {'index': texture}
    directory.mkdir(parents=True, exist_ok=True)
    template.save(directory/'atlas-template.png')
    guide = template.copy()
    draw = ImageDraw.Draw(guide)
    for label, rectangle in CHARTS.items():
        draw.rectangle(rectangle, outline=(210, 200, 145), width=2)
        draw.text((rectangle[0]+5, rectangle[1]+5), label.upper(), fill=(255, 240, 170), font_size=14)
    guide.save(directory/'atlas-guide.png')
    (directory/'atlas-layout.json').write_text(json.dumps(CHARTS, indent=2)+'\n', encoding='utf-8')
    g.setdefault('asset', {}).setdefault('extras', {})['su85DetailedUv'] = {
        'method': 'box-projected armor, separate circular wheel faces and material charts',
        'originalLook': 'unchanged material colors through a neutral white map',
        'wheelPrimitives': wheel_parts,
        'preserved': 'triangle positions, normals, vertex colors, node hierarchy and motion extras',
    }
    skin.glb.write(output, g, weld.compacted(g, binary))
    print('SU-85 UVs prepared;', wheel_parts, 'wheel primitives; geometry and original colors preserved')


def finish(source, directory):
    directory.mkdir(parents=True, exist_ok=True)
    source_image = Image.open(source).convert('RGB')
    source_image.save(directory/'detail-source.webp', 'WEBP', lossless=True, exact=True, method=6)
    image = source_image.resize((512, 512), Image.Resampling.NEAREST)
    image = image.quantize(colors=64, dither=Image.Dither.NONE).convert('RGB')
    image.save(directory/'detail.webp', 'WEBP', lossless=True, exact=True, method=6)
    print('512px, 64-color detail.webp;', (directory/'detail.webp').stat().st_size, 'bytes;',
        hashlib.sha256((directory/'detail.webp').read_bytes()).hexdigest())


def su76_materials(path):
    """Patch material metadata only; keep the compressed geometry and all image bytes unchanged."""
    palette_spec = importlib.util.spec_from_file_location('vehicle_paints', Path(__file__).with_name('paint-vehicles.py'))
    palette = importlib.util.module_from_spec(palette_spec)
    palette_spec.loader.exec_module(palette)
    g, binary = palette.read_glb(path.read_bytes())
    for material in g['materials']:
        name = material.get('name')
        if name not in ('MI_R24_SU-76', 'belt'):
            continue
        pbr = material.setdefault('pbrMetallicRoughness', {})
        pbr.update(metallicFactor=0, roughnessFactor=.95)
        # An inherited ORM map multiplies roughness by its green channel, including in the bare view.
        pbr.pop('metallicRoughnessTexture', None)
        material.setdefault('extras', {})['bare'] = (palette.from_afar(palette.GREEN_4BO)
            if name == 'MI_R24_SU-76' else palette.TRACK)
    palette.write_glb(path, g, binary)
    print('SU-76 matte materials and separate bare armor/track colors; geometry and images unchanged')


def retain_detail(path):
    """Keep only the accepted look, with external WebP maps and unchanged compressed geometry bytes."""
    g, binary = skin.glb.read(path)
    is_su76 = path.parent.name == 'su-76'
    names = {'MI_R24_SU-76'} if is_su76 else {'material', 'material_1', 'material_2', 'material_4'}
    sampler = len(g.setdefault('samplers', []))
    g['samplers'].append({'magFilter': 9728, 'minFilter': 9984, 'wrapS': 10497, 'wrapT': 10497})
    painted = set()
    for material in g['materials']:
        if material.get('name') not in names:
            continue
        pbr = material['pbrMetallicRoughness']
        if not is_su76:
            linear = pbr.get('baseColorFactor', [1, 1, 1, 1])[:3]
            material.setdefault('extras', {}).setdefault('bare',
                [12.92*c if c <= .0031308 else 1.055*c**(1/2.4)-.055 for c in linear])
        pbr['baseColorFactor'] = [.72, 1, .9, 1] if is_su76 else [1, 1, 1, 1]
        material.setdefault('extras', {})['look'] = 'Detaljna'
        texture = g['textures'][pbr['baseColorTexture']['index']]
        texture['sampler'] = sampler
        image_index = texture.get('source', texture.get('extensions', {}).get('EXT_texture_webp', {}).get('source'))
        texture.pop('source', None)
        texture.setdefault('extensions', {})['EXT_texture_webp'] = {'source': image_index}
        if image_index in painted:
            continue
        painted.add(image_index)
        image = g['images'][image_index]
        assert (path.parent/'detail.webp').is_file()
        image.clear()
        image.update(name='DetailedSUAtlas', mimeType='image/webp', uri='detail.webp')
    for key in ('extensionsUsed', 'extensionsRequired'):
        if 'EXT_texture_webp' not in g.setdefault(key, []):
            g[key].append('EXT_texture_webp')
    # Drop abandoned albedo/ORM/neutral-image bytes without decoding or re-encoding any Draco primitive.
    refs = []
    def texture_refs(value):
        if isinstance(value, dict):
            for key, child in value.items():
                if key.endswith('Texture') and isinstance(child, dict) and 'index' in child:
                    refs.append(child)
                else:
                    texture_refs(child)
        elif isinstance(value, list):
            for child in value:
                texture_refs(child)
    texture_refs(g['materials'])
    used = sorted({ref['index'] for ref in refs})
    g['textures'] = [g['textures'][index] for index in used]
    for ref in refs:
        ref['index'] = used.index(ref['index'])
    sources = list(weld.holders(g['textures'], 'source'))
    used = sorted({ref['source'] for ref in sources})
    g['images'] = [g['images'][index] for index in used]
    for ref in sources:
        ref['source'] = used.index(ref['source'])
    for index, image in enumerate(g['images']):
        if 'bufferView' not in image:
            continue
        view = g['bufferViews'][image['bufferView']]
        start = view.get('byteOffset', 0)
        payload = binary[start:start+view['byteLength']]
        filename = 'links.webp' if image.get('name') == 'links' else f'support-{index}.webp'
        Image.open(io.BytesIO(payload)).verify()
        (path.parent/filename).write_bytes(payload)
        name = image.get('name', filename)
        image.clear()
        image.update(name=name, mimeType='image/webp', uri=filename)
    samplers = list(weld.holders(g['textures'], 'sampler'))
    used = sorted({ref['sampler'] for ref in samplers})
    g['samplers'] = [g['samplers'][index] for index in used]
    for ref in samplers:
        ref['sampler'] = used.index(ref['sampler'])
    users = list(weld.holders(g, 'bufferView'))
    used = sorted({ref['bufferView'] for ref in users})
    packed = b''
    for index in used:
        view = g['bufferViews'][index]
        start = view.get('byteOffset', 0)
        chunk = binary[start:start+view['byteLength']]
        packed += b'\0'*(-len(packed) % 4)
        view['byteOffset'] = len(packed)
        packed += chunk
    for ref in users:
        ref['bufferView'] = used.index(ref['bufferView'])
    g['bufferViews'] = [g['bufferViews'][index] for index in used]
    g['buffers'][0]['byteLength'] = len(packed)
    uv_notes = g.get('asset', {}).get('extras', {}).get('su85DetailedUv')
    if uv_notes:
        uv_notes.pop('originalLook', None)
        uv_notes['appearance'] = 'accepted detailed painting through external WebP maps'
    skin.glb.write(path, g, packed)
    print(path.parent.name, 'accepted detailed look uses external WebP maps; unused image payloads removed')


if __name__ == '__main__':
    {'su85': su85, 'finish': finish, 'su76-materials': su76_materials,
     'retain-detail': retain_detail}[sys.argv[1]](*map(Path, sys.argv[2:]))
