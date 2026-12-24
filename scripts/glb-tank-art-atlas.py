"""Prepare a labelled tank paint atlas, then attach the generator's finished art.

python -B scripts/glb-tank-art-atlas.py prepare source.glb prepared.glb directory panzer3
python -B scripts/glb-tank-art-atlas.py attach prepared.glb finished.glb drawing.png
Only armour UVs/materials change; geometry, tracks and moving-node transforms stay.
"""
import copy
import importlib.util
import io
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

spec = importlib.util.spec_from_file_location('weld', Path(__file__).with_name('glb-weld.py'))
weld = importlib.util.module_from_spec(spec)
spec.loader.exec_module(weld)
skin, pieces = weld.skin, weld.pieces
SIZE = 1024
CHARTS = {
    'hull.top': (0, 0, 512, 256), 'hull.front': (512, 0, 768, 192),
    'hull.rear': (768, 0, 1024, 192), 'hull.bottom': (512, 192, 768, 256),
    'hull.left': (0, 256, 512, 448), 'hull.right': (512, 256, 1024, 448),
    'turret.top': (0, 448, 256, 704), 'turret.left': (256, 448, 512, 640),
    'turret.right': (512, 448, 768, 640), 'turret.front': (768, 448, 1024, 640),
    'turret.rear': (256, 640, 512, 832), 'turret.bottom': (512, 640, 768, 704),
    'gun.front': (768, 640, 896, 768), 'gun.rear': (896, 640, 1024, 768),
    'gun.top': (0, 832, 512, 896), 'gun.bottom': (512, 832, 1024, 896),
    'gun.left': (0, 896, 512, 960), 'gun.right': (512, 896, 1024, 960),
}


def append_image(g, binary, image, name):
    binary += b'\0' * (-len(binary) % 4)
    vi = len(g['bufferViews'])
    g['bufferViews'].append({'buffer': 0, 'byteOffset': len(binary), 'byteLength': len(image)})
    binary += image
    ii = len(g.setdefault('images', []))
    g['images'].append({'name': name, 'bufferView': vi, 'mimeType': 'image/png'})
    ti = len(g.setdefault('textures', []))
    si = len(g.setdefault('samplers', []))
    g['samplers'].append({'magFilter': 9728, 'minFilter': 9984, 'wrapS': 33071, 'wrapT': 33071})
    g['textures'].append({'name': name, 'source': ii, 'sampler': si})
    g['buffers'][0]['byteLength'] = len(binary)
    return binary, ti


def group_of(node, material, kind):
    name = node.get('name', '')
    if name.startswith(('track-', 'Tracks_')):
        return None
    if kind == 'panzer2' and material.get('name') not in ('Material.001', 'Material.002'):
        return None
    return name if name in ('gun', 'turret') else 'hull'


def project(points, face, low, high):
    extent = np.maximum(high - low, 1e-9)
    q = (points - low) / extent
    if face == 'top':
        return np.c_[q[:, 0], 1-q[:, 2]]
    if face == 'bottom':
        return np.c_[q[:, 0], q[:, 2]]
    if face == 'left':
        return np.c_[1-q[:, 2], 1-q[:, 1]]
    if face == 'right':
        return np.c_[q[:, 2], 1-q[:, 1]]
    if face == 'front':
        return np.c_[q[:, 0], 1-q[:, 1]]
    return np.c_[1-q[:, 0], 1-q[:, 1]]


def prepare(source, output, directory, kind):
    g, binary = skin.glb.read(source)
    world = skin.worlds(g)
    selected, bounds = [], {}
    for ni, node in enumerate(g['nodes']):
        if 'mesh' not in node:
            continue
        for p in g['meshes'][node['mesh']]['primitives']:
            group = group_of(node, g['materials'][p['material']], kind)
            if group is None:
                continue
            local = skin.accessor(g, binary, p['attributes']['POSITION'])
            positions = (np.c_[local, np.ones(len(local))] @ world[ni].T)[:, :3]
            if kind == 'panzer2':
                # This source points along +x, unlike Panzer III's +z. Atlas
                # semantics use +z ahead and +x to the vehicle's left.
                positions = positions @ np.array([[0., 0., 1.], [0., 1., 0.], [-1., 0., 0.]])
            elif kind == 'sdkfz233':
                positions = positions @ np.diag([-1., 1., -1.])
            faces = skin.accessor(g, binary, p['indices']).astype(int).reshape(-1, 3)
            selected.append((p, group, positions, faces))
            if group not in bounds:
                bounds[group] = [positions.min(0), positions.max(0)]
            else:
                bounds[group] = [np.minimum(bounds[group][0], positions.min(0)),
                                 np.maximum(bounds[group][1], positions.max(0))]
    assert selected
    template = Image.new('RGB', (SIZE, SIZE), (38, 44, 47))
    draw = ImageDraw.Draw(template)
    guide = []
    new_materials = {}
    for p, group, positions, faces in selected:
        uv = np.zeros((len(faces), 3, 2))
        triangles = positions[faces]
        normals = np.cross(triangles[:, 1] - triangles[:, 0], triangles[:, 2] - triangles[:, 0])
        axis = np.abs(normals).argmax(1)
        for fi, triangle in enumerate(triangles):
            sign = normals[fi, axis[fi]] >= 0
            face = (('left', 'right'), ('top', 'bottom'), ('front', 'rear'))[axis[fi]][0 if sign else 1]
            label = group + '.' + face
            x0, y0, x1, y1 = CHARTS[label]
            lo, hi = bounds[group]
            projected = np.clip(project(triangle, face, lo, hi), 0, 1)
            pixels = projected * [x1-x0-16, y1-y0-16] + [x0+8, y0+8]
            uv[fi] = pixels / SIZE
            draw.polygon([tuple(x) for x in pixels], fill=(77, 86, 91))
            guide.append((label, pixels.tolist()))
        # Expand corners so shared palette UVs can become independent charts.
        made = {}
        for name, index in p['attributes'].items():
            if name in ('TEXCOORD_0', 'TANGENT'):
                continue
            old = g['accessors'][index]
            data = weld.raw(g, binary, index)[faces.ravel()]
            metadata = {k: v for k, v in old.items() if k not in ('bufferView', 'byteOffset')}
            metadata['count'] = len(data)
            binary, made[name] = pieces.appended(g, binary, data.tobytes(), metadata, 34962)
        data = uv.reshape(-1, 2).astype(np.float32)
        binary, made['TEXCOORD_0'] = pieces.appended(g, binary, data.tobytes(),
                                                  {'componentType': 5126, 'count': len(data), 'type': 'VEC2'}, 34962)
        binary, indices = pieces.appended(g, binary, np.arange(faces.size, dtype=np.uint16).tobytes(),
                                          {'componentType': 5123, 'count': faces.size, 'type': 'SCALAR'}, 34963)
        original_material = p['material']
        if original_material not in new_materials:
            mat = copy.deepcopy(g['materials'][original_material])
            mat['name'] = mat.get('name', 'paint') + '_DetailedArmor'
            mat.setdefault('pbrMetallicRoughness', {}).update(baseColorFactor=[1,1,1,1], metallicFactor=0, roughnessFactor=.9)
            mat.pop('normalTexture', None)
            mat.pop('occlusionTexture', None)
            new_materials[original_material] = len(g['materials'])
            g['materials'].append(mat)
        p['material'] = new_materials[original_material]
        p['attributes'], p['indices'] = made, indices
    directory.mkdir(parents=True, exist_ok=True)
    template.save(directory / 'atlas-template.png')
    annotated = template.copy()
    d = ImageDraw.Draw(annotated)
    for label, rectangle in CHARTS.items():
        d.rectangle(rectangle, outline=(180, 180, 180), width=2)
        d.text((rectangle[0]+10, rectangle[1]+10), label.upper(), fill=(255, 220, 70), stroke_width=1, font_size=17)
    annotated.save(directory / 'atlas-guide.png')
    (directory / 'atlas-layout.json').write_text(json.dumps(CHARTS, indent=2))
    buffer = io.BytesIO()
    template.save(buffer, 'PNG')
    binary, texture = append_image(g, binary, buffer.getvalue(), 'DetailedTankAtlas')
    for index in new_materials.values():
        g['materials'][index]['pbrMetallicRoughness']['baseColorTexture'] = {'index': texture}
    skin.glb.write(output, g, weld.compacted(g, binary))
    print('Prepared', len(selected), 'armour primitives; original positions, normals and moving nodes retained')


def attach(source, output, drawing, prompt=None):
    g, binary = skin.glb.read(source)
    image = Image.open(drawing).convert('RGB').resize((512, 512), Image.Resampling.NEAREST)
    image = image.quantize(colors=64, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
    buffer = io.BytesIO()
    image.save(buffer, 'PNG')
    binary, texture = append_image(g, binary, buffer.getvalue(), 'DetailedTankAtlasFinished')
    for material in g['materials']:
        if material.get('name', '').endswith('_DetailedArmor'):
            material['pbrMetallicRoughness']['baseColorTexture'] = {'index': texture}
    if prompt:
        g.setdefault('asset', {}).setdefault('extras', {})['textureArt'] = {
            'generator': 'image_gen', 'prompt': prompt.read_text(encoding='utf-8'),
            'layout': 'labelled armour box projections; track geometry and images excluded',
            'preparedAtlas': '512px, 64 colours, no dithering'}
    skin.glb.write(output, g, weld.compacted(g, binary))
    image.save(output.with_suffix('.png'))
    print('Attached 512px/64-colour generator-painted atlas; moving tracks untouched')


if __name__ == '__main__':
    if sys.argv[1] == 'prepare':
        prepare(Path(sys.argv[2]), Path(sys.argv[3]), Path(sys.argv[4]), sys.argv[5])
    else:
        assert sys.argv[1] == 'attach'
        attach(*map(Path, sys.argv[2:]))
