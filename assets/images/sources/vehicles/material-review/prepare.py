"""Apply the vehicle material review to current assets, preserving inputs and measuring each change."""
from copy import deepcopy
from hashlib import sha256
from io import BytesIO
import importlib.util
import json
from pathlib import Path
import struct
import subprocess
import sys
from tempfile import TemporaryDirectory

import numpy as np
from PIL import Image


SOURCE = Path(__file__).resolve().parent
ROOT = SOURCE.parents[4]
MODELS = ROOT / 'assets/models'
RECORD = SOURCE / 'preparation.json'
records = json.loads(RECORD.read_text(encoding='utf-8')) if RECORD.exists() else {}


def load_module(name):
    spec = importlib.util.spec_from_file_location(name, ROOT / 'scripts' / name)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


weld = load_module('glb-weld.py')
glb = weld.skin.glb


def digest(data):
    return sha256(data).hexdigest()


def apply(relative, operation):
    path = MODELS / relative
    current = path.read_bytes()
    if relative in records:
        if digest(current) == records[relative]['outputSha256']:
            return
        assert digest(current) == records[relative]['inputSha256'], f'Changed after review: {relative}'
    backup = SOURCE / 'before' / relative
    backup.parent.mkdir(parents=True, exist_ok=True)
    if backup.exists():
        assert backup.read_bytes() == current, relative
    else:
        with backup.open('xb') as target:
            target.write(current)
    with TemporaryDirectory(prefix='partisan-vehicle-materials-') as temporary:
        candidate = Path(temporary) / path.name
        candidate.write_bytes(current)
        details = operation(candidate)
        result = candidate.read_bytes()
    assert path.read_bytes() == current, f'Concurrent edit: {relative}'
    new = path.with_suffix(path.suffix + '.new')
    assert not new.exists()
    new.write_bytes(result)
    new.replace(path)
    records[relative] = {'inputSha256': digest(current), 'outputSha256': digest(result),
                         'bytesBefore': len(current), 'bytesAfter': len(result), **details}
    if result == current:
        assert backup.read_bytes() == current
        backup.unlink()
    RECORD.write_text(json.dumps(records, indent=2) + '\n', encoding='utf-8')
    print(relative, len(current), '->', len(result))


def resize_picture(path):
    with Image.open(path) as original:
        size = original.size
        lossless = original.getcolors(256) is not None
        image = original.convert('RGBA' if 'A' in original.getbands() else 'RGB')
        image.thumbnail((512, 512), Image.Resampling.LANCZOS)
    image.save(path, format='WEBP', lossless=lossless, quality=90, exact=True, method=6)
    return {'pixelsBefore': size, 'pixelsAfter': image.size, 'lossless': lossless}


def image_bytes(gltf, binary, index):
    image = gltf['images'][index]
    view = gltf['bufferViews'][image['bufferView']]
    start = view.get('byteOffset', 0)
    return binary[start:start + view['byteLength']]


def replace_image(path, index, image):
    gltf, binary = glb.read(path)
    original = deepcopy(gltf)
    before_views = [binary[view.get('byteOffset', 0):view.get('byteOffset', 0) + view['byteLength']]
                    for view in gltf['bufferViews']]
    out = BytesIO()
    image.save(out, 'WEBP', lossless=True, exact=True, method=6)
    image_view = gltf['images'][index]['bufferView']
    assert gltf['images'][index]['mimeType'] == 'image/webp'
    rebuilt = bytearray()
    for i, view in enumerate(gltf['bufferViews']):
        data = out.getvalue() if i == image_view else before_views[i]
        rebuilt += b'\0' * (-len(rebuilt) % 4)
        view['byteOffset'], view['byteLength'] = len(rebuilt), len(data)
        rebuilt += data
    gltf['buffers'][0]['byteLength'] = len(rebuilt)
    glb.write(path, gltf, bytes(rebuilt))
    checked, body = glb.read(path)
    for key in ('meshes', 'nodes', 'materials', 'accessors', 'animations', 'skins'):
        assert checked.get(key) == original.get(key), key
    for i, view in enumerate(checked['bufferViews']):
        if i != image_view:
            start = view.get('byteOffset', 0)
            assert body[start:start + view['byteLength']] == before_views[i]


def sdkfz233(path):
    before, body = glb.read(path)
    image = Image.open(BytesIO(image_bytes(before, body, 0))).convert('RGBA')
    size = image.size
    image.thumbnail((512, 512), Image.Resampling.LANCZOS)
    replace_image(path, 0, image)
    return {'pixelsBefore': size, 'pixelsAfter': image.size,
            'geometryAndOtherMaps': 'identical bytes', 'lossless': True}


def br50(path):
    gltf, binary = glb.read(path)
    color = np.asarray(Image.open(BytesIO(image_bytes(gltf, binary, 0))).convert('RGBA'))
    packed = np.array(Image.open(BytesIO(image_bytes(gltf, binary, 1))).convert('RGB'))
    red, green, blue, alpha = [color[:, :, i].astype(np.int16) for i in range(4)]
    black_paint = (np.maximum.reduce((red, green, blue)) < 85) & (
        np.maximum.reduce((red, green, blue)) - np.minimum.reduce((red, green, blue)) < 18)
    red_paint = (red > 70) & (red > green * 1.8) & (red > blue * 1.8)
    mask = (black_paint | red_paint) & (alpha >= 128)
    original = packed.copy()
    packed[:, :, 1][mask] = np.maximum(packed[:, :, 1][mask], 217)
    assert np.array_equal(original[:, :, (0, 2)], packed[:, :, (0, 2)])
    assert np.array_equal(original[~mask], packed[~mask])
    replace_image(path, 1, Image.fromarray(packed))
    return {'paintTexels': int(mask.sum()), 'changedTexels': int(np.any(original != packed, axis=2).sum()),
            'paintRoughnessMinimum': 217 / 255, 'redAndBlueChannels': 'identical',
            'geometryAlbedoAlphaAndMaterials': 'identical bytes'}


def run_tool(script, path):
    command = [sys.executable, '-B'] if script.endswith('.py') else ['node']
    subprocess.run([*command, str(ROOT / 'scripts' / script), str(path)], cwd=ROOT, check=True)
    if script == 'glb-merge-materials.py':
        # Keep Unicode node names compact, instead of expanding every character into JSON escapes.
        data = path.read_bytes()
        length = struct.unpack_from('<I', data, 12)[0]
        document = json.loads(data[20:20 + length])
        body = data[20 + length:]
        text = json.dumps(document, ensure_ascii=False, separators=(',', ':')).encode('utf-8')
        text += b' ' * (-len(text) % 4)
        path.write_bytes(struct.pack('<4sII', b'glTF', 2, 20 + len(text) + len(body))
                         + struct.pack('<I4s', len(text), b'JSON') + text + body)
    return {'tool': script}


def opel(path):
    gltf, binary = glb.read(path)
    hull = next(material for material in gltf['materials'] if material['name'] == 'OpelBlitzHull.001')
    texture = gltf['textures'][hull['emissiveTexture']['index']]
    image_index = texture.get('source', texture.get('extensions', {}).get('EXT_texture_webp', {}).get('source'))
    pixels = Image.open(BytesIO(image_bytes(gltf, binary, image_index))).convert('RGB')
    assert all(maximum == 0 for minimum, maximum in pixels.getextrema())
    del hull['emissiveTexture']
    hull.pop('emissiveFactor', None)

    def texture_slots(value):
        if isinstance(value, dict):
            for key, child in value.items():
                if key.endswith('Texture') and isinstance(child, dict) and 'index' in child:
                    yield child
                else:
                    yield from texture_slots(child)
        elif isinstance(value, list):
            for child in value:
                yield from texture_slots(child)

    slots = list(texture_slots(gltf.get('materials', [])))
    used = sorted({slot['index'] for slot in slots})
    for slot in slots:
        slot['index'] = used.index(slot['index'])
    before_textures = len(gltf['textures'])
    gltf['textures'] = [gltf['textures'][index] for index in used]
    holders = []
    for texture in gltf['textures']:
        if 'source' in texture:
            holders.append(texture)
        holders.extend(value for value in texture.get('extensions', {}).values() if 'source' in value)
    used = sorted({holder['source'] for holder in holders})
    for holder in holders:
        holder['source'] = used.index(holder['source'])
    before_images = len(gltf['images'])
    gltf['images'] = [gltf['images'][index] for index in used]
    glb.write(path, gltf, weld.compacted(gltf, binary))
    return {'removedBlackEmission': True, 'texturesRemoved': before_textures - len(gltf['textures']),
            'imagesRemoved': before_images - len(gltf['images']), 'effectiveEmission': [0, 0, 0]}


def boat(path):
    text = path.read_text(encoding='utf-8')
    line = 'map_Kd default-grey.jpg'
    assert text.count(line) == 1
    path.write_text(text.replace(line + '\n', ''), encoding='utf-8')
    return {'removedMissingTexture': 'default-grey.jpg', 'materialValues': 'identical'}


if __name__ == '__main__':
    phase = sys.argv[1]
    if phase == 'maps':
        for part in ('body', 'running-gear', 'turret'):
            apply(f'tank/hotchkiss-h35/art-source/dunkelgrau-{part}.webp', resize_picture)
        apply('tank/tiger-i/a80e4e1c-82ed-4e8f-9efc-2c3f907dbb71.webp', resize_picture)
        apply('vehicle/car/volkswagen-typ-82e/ColormapGloss1_baseColor.webp', resize_picture)
        apply('vehicle/armored-car/sdkfz-233/model.glb', sdkfz233)
    elif phase == 'br50':
        apply('vehicle/train/br50/model.glb', br50)
        apply('vehicle/train/br50/art-source/model.glb', br50)
    elif phase == 'delivery':
        for name in ('model.glb', 'german-dunkelgrau.glb'):
            apply('vehicle/armored-car/sdkfz-222/' + name, lambda path: run_tool('glb-draco.mjs', path))
        for name in ('tank/t-34-85/pixel.glb', 'vehicle/train/br57-armored-tender/model.glb'):
            apply(name, lambda path: run_tool('glb-textures-webp.py', path))
    elif phase == 'materials':
        for name in ('tank/su-85/model.glb', 'tank/su-100/model.glb'):
            apply(name, lambda path: run_tool('glb-merge-materials.py', path))
    elif phase == 'opel':
        apply('vehicle/truck/opel-blitz/model.glb', opel)
        apply('vehicle/truck/opel-blitz/art-source/model.glb', opel)
    elif phase == 'archives':
        apply('ship/boat/E8WFREKPO0G38Y7T5BWRIUJV6.mtl', boat)
        apply('vehicle/truck/truck-siluete.fbx', lambda path: run_tool('fbx-dull-sheen.py', path))
    else:
        raise SystemExit('Choose maps, br50, delivery, materials, opel or archives.')
