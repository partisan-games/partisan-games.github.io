"""Pack the generated UV sheets into the sole optimized AB 41 model."""

import copy
import hashlib
import io
import json
import runpy
from pathlib import Path

import numpy as np
from PIL import Image


SOURCE = Path(__file__).resolve().parent
ROOT = SOURCE.parents[4]
MODEL = ROOT / 'assets/models/vehicle/armored-car/ab-41'
MODEL_FILE = MODEL / 'german-dunkelgrau-retopo.glb'


def wheel_image(index, size, sheet, registration):
    """Register each drawn ellipse to the original concentric UV rings.

    The generated hub, rim and tyre have slightly different ellipse centres.
    Interpolating their radii and centres preserves round rings on the model.
    This samples only the new drawing, never original colour pixels.
    """
    target = registration['targets'][str(index)]
    source = registration['drawings'][target['drawing']]
    width, height = size
    yy, xx = np.mgrid[:height, :width]
    dx, dy = (xx + .5) / width - target['center'][0], (yy + .5) / height - target['center'][1]
    radius = np.hypot(dx, dy)
    theta = np.arctan2(dy, dx)
    controls = [0, *target['radii']]
    axes = []
    for axis in range(4):
        values = [ring[axis] for ring in source]
        values.insert(0, values[0] if axis < 2 else 0)
        axes.append(np.interp(radius, controls, values))
    cx, cy, rx, ry = axes
    sx = np.clip(np.rint(cx + np.cos(theta) * rx), 0, sheet.width - 1).astype(int)
    sy = np.clip(np.rint(cy + np.sin(theta) * ry), 0, sheet.height - 1).astype(int)
    pixels = np.asarray(sheet)[sy, sx].copy()
    # Unused corners and edge padding must not repeat the outermost ellipse.
    pixels[radius > target['radii'][-1]] = (26, 26, 24)
    return Image.fromarray(pixels)


def main():
    tools = runpy.run_path(str(ROOT / 'scripts/paint-vehicles.py'))
    original = MODEL_FILE.read_bytes()
    gltf, binary = tools['read_glb'](original)
    before = copy.deepcopy(gltf)
    layout = json.loads((SOURCE / 'layout.json').read_text(encoding='utf-8'))
    calls = json.loads((SOURCE / 'generation.json').read_text(encoding='utf-8'))
    sheets = [Image.open(SOURCE / f'painted-{i}.png').convert('RGB') for i in range(3)]
    wheel_sheet = Image.open(SOURCE / 'painted-wheels.png').convert('RGB')
    wheel_registration = json.loads((SOURCE / 'wheel-registration.json').read_text(encoding='utf-8'))
    palette = Image.open(ROOT / 'assets/images/sources/vehicles/panhard-178-german/body.webp').convert('RGB')
    # One shared material palette includes the approved armor and dark rubber ramps.
    colors = np.asarray(palette).reshape(-1, 3)
    rubber = np.array([[v, v, max(0, v - 2)] for v in range(12, 61, 3)], dtype=np.uint8)
    colors = np.vstack((colors, rubber))
    swatches = Image.fromarray(colors.reshape(1, -1, 3)).quantize(64, dither=Image.Dither.NONE)
    replacements = {}
    textures = []
    for cell in layout['cells']:
        index = cell['image']
        sheet = sheets[cell['sheet']]
        x, y, width, height = cell['rect']
        scale_x, scale_y = sheet.width / layout['sheetSize'], sheet.height / layout['sheetSize']
        bounds = (round(x * scale_x), round(y * scale_y),
                  round((x + width) * scale_x), round((y + height) * scale_y))
        image = sheet.crop(bounds).resize(cell['size'], Image.Resampling.NEAREST)
        if str(index) in wheel_registration['targets']:
            image = wheel_image(index, cell['size'], wheel_sheet, wheel_registration)
        image = image.quantize(palette=swatches, dither=Image.Dither.NONE).convert('RGB')
        stored = io.BytesIO()
        image.save(stored, 'WEBP', lossless=True, exact=True, method=6)
        data = stored.getvalue()
        entry = gltf['images'][index]
        replacements[entry['bufferView']] = lambda old, data=data: data
        entry['mimeType'] = 'image/webp'
        textures.append({'image': index, 'size': cell['size'], 'sha256': hashlib.sha256(data).hexdigest()})
    for material in gltf['materials']:
        pbr = material['pbrMetallicRoughness']
        pbr['roughnessFactor'] = .9
        pbr['metallicFactor'] = 0
        if 'baseColorTexture' not in pbr:
            pbr['baseColorFactor'] = [((v / 255 + .055) / 1.055) ** 2.4 for v in (61, 64, 66)] + [1]
        material.setdefault('extras', {})['look'] = 'Dunkelgrau'
    for sampler in gltf.get('samplers', []):
        sampler['magFilter'] = sampler['minFilter'] = 9728
    rebuilt = tools['with_pictures'](gltf, binary, replacements)
    for key in ('nodes', 'meshes', 'accessors', 'scenes'):
        assert before[key] == gltf[key], key
    for index, (old, new) in enumerate(zip(before['bufferViews'], gltf['bufferViews'], strict=True)):
        if index in replacements:
            continue
        a, b = old.get('byteOffset', 0), new.get('byteOffset', 0)
        assert binary[a:a + old['byteLength']] == rebuilt[b:b + new['byteLength']], index
    output = MODEL_FILE
    tools['write_glb'](output, gltf, rebuilt)
    metadata = {
        'date': '2026-12-14',
        'method': 'Fresh image_gen drawings on three clean geometry-derived UV guide sheets, with a dedicated corrected wheel drawing.',
        'oldTexturePixelsUsedInNewImages': False,
        'rejectedAttempt': 'Procedural recolouring rejected by owner and replaced.',
        'reference': {'path': MODEL_FILE.relative_to(ROOT).as_posix(),
                      'sha256': hashlib.sha256(original).hexdigest()},
        'variant': {'path': output.relative_to(ROOT).as_posix(), 'sha256': hashlib.sha256(output.read_bytes()).hexdigest()},
        'images': textures,
        'materialCount': len(gltf['materials']),
        'geometry': 'Nodes, meshes, accessors and non-image buffer payloads are identical to the original.',
        'scope': 'Owner-requested Dunkelgrau. Place, date and unit unspecified. Hardware details are an artistic reconstruction.',
        'sourceSheets': calls,
        'wheelCorrection': json.loads((SOURCE / 'wheel-generation.json').read_text(encoding='utf-8')),
        'wheelRegistration': wheel_registration,
    }
    (SOURCE / 'preparation.json').write_text(json.dumps(metadata, indent=2) + '\n', encoding='utf-8')
    print('Fresh texture slots:', len(textures))
    print('Variant bytes:', output.stat().st_size)


if __name__ == '__main__':
    main()
