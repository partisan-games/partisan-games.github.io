"""Change only the red front collector swatches of the two existing engine atlases."""
from pathlib import Path
from PIL import Image
from scipy.ndimage import distance_transform_edt
import hashlib
import io
import json
import struct
import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
MODEL = ROOT / 'assets/models/aircraft/bristol-beaufighter/model.glb'
generated = Image.open(HERE / 'generated.png').convert('RGB').resize((1024, 1024), Image.Resampling.NEAREST)
replacements = {}
images = []
for slot, index in enumerate([10, 16]):
    original = np.array(Image.open(HERE / f'baseline-{index}.png').convert('RGB'))
    colour = original.astype(float)
    red = (colour[:, :, 0] > 80) & (colour[:, :, 0] > colour[:, :, 1] * 1.6) & (colour[:, :, 0] > colour[:, :, 2] * 1.6)
    assert red.sum() > 20000
    metal = np.array(generated.crop((slot * 512, 0, (slot + 1) * 512, 512)))
    valid = red & (metal.max(axis=2) < 120) & (metal[:, :, 1].astype(int) <= metal[:, :, 0].astype(int) + 8) & (metal[:, :, 2].astype(int) <= metal[:, :, 1].astype(int) + 8)
    assert valid.sum() > red.sum() * .8
    _, nearest = distance_transform_edt(~valid, return_indices=True)
    repair = red & ~valid
    metal[repair] = metal[nearest[0][repair], nearest[1][repair]]
    palette = Image.fromarray(metal[red][None]).quantize(8, dither=Image.Dither.NONE)
    metal = np.array(Image.fromarray(metal).quantize(palette=palette, dither=Image.Dither.NONE).convert('RGB'))
    result = original.copy()
    result[red] = metal[red]
    assert np.array_equal(result[~red], original[~red])
    assert result[red].max() < 120
    assert not ((result[red, 0].astype(float) > result[red, 1] * 1.6) & (result[red, 0] > 80)).any()
    mask = Image.fromarray((red * 255).astype('uint8'))
    mask.save(HERE / f'mask-{index}.png')
    output = io.BytesIO()
    Image.fromarray(result).save(output, 'WEBP', lossless=True, exact=True, method=6)
    replacements[index] = output.getvalue()
    (HERE / f'texture-{index}.webp').write_bytes(replacements[index])
    images.append({'image': index, 'changedPixels': int(red.sum()),
        'medianMetalSRGB': np.median(result[red], axis=0).tolist(),
        'pixelsOutsideMaskUnchanged': True, 'sha256': hashlib.sha256(replacements[index]).hexdigest()})

raw = MODEL.read_bytes()
size = struct.unpack_from('<I', raw, 12)[0]
gltf = json.loads(raw[20:20 + size])
before = json.loads(raw[20:20 + size])
binary = raw[28 + size:]
targets = {gltf['images'][i]['bufferView']: payload for i, payload in replacements.items()}
rebuilt = bytearray()
unchanged = []
for index, view in enumerate(gltf['bufferViews']):
    offset = view.get('byteOffset', 0)
    old = binary[offset:offset + view['byteLength']]
    payload = targets.get(index, old)
    rebuilt += b'\0' * (-len(rebuilt) % 4)
    view['byteOffset'], view['byteLength'] = len(rebuilt), len(payload)
    rebuilt.extend(payload)
    if index not in targets:
        assert payload == old
        unchanged.append({'bufferView': index, 'sha256': hashlib.sha256(payload).hexdigest()})
gltf['buffers'][0]['byteLength'] = len(rebuilt)
rebuilt += b'\0' * (-len(rebuilt) % 4)
description = json.dumps(gltf, separators=(',', ':')).encode()
description += b' ' * (-len(description) % 4)
output = struct.pack('<4sII', b'glTF', 2, 28 + len(description) + len(rebuilt))
output += struct.pack('<I4s', len(description), b'JSON') + description
output += struct.pack('<I4s', len(rebuilt), b'BIN\0') + rebuilt
for key in ['meshes', 'accessors', 'nodes', 'materials', 'textures', 'samplers', 'animations', 'skins', 'scenes']:
    assert gltf.get(key) == before.get(key), key
MODEL.write_bytes(output)
report = {'method': 'local image_gen edit transferred through original saturated-red pixel masks',
    'modelSha256': hashlib.sha256(output).hexdigest(), 'textures': images,
    'unchangedPayloads': unchanged, 'geometryUVMaterialsNodesAnimationsUnchanged': True,
    'other24ImagesUnchanged': True, 'browserOrModelRenderChecked': False}
(HERE / 'preparation.json').write_text(json.dumps(report, indent=2) + '\n', encoding='utf-8')
print(json.dumps({'textures': images, 'allOtherImagesAndGeometryUnchanged': True}))
