"""Register the new generated painting on unchanged Ju 87 UVs and replace image payloads only.

python -B assets/images/sources/aircraft/ju-87-lowpoly-2/prepare.py
"""
from pathlib import Path
from PIL import Image, ImageFilter
import hashlib
import importlib.util
import io
import json
import struct
import numpy as np
from details import refine

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
MODEL = ROOT / 'assets/models/aircraft/junkers-ju-87-lowpoly-2/model.glb'
ORIGINAL = MODEL.parent / 'art-source/model.glb'
if not ORIGINAL.exists():
    ORIGINAL.parent.mkdir(parents=True, exist_ok=True)
    ORIGINAL.write_bytes(MODEL.read_bytes())
raw = ORIGINAL.read_bytes()
json_size = struct.unpack_from('<I', raw, 12)[0]
gltf = json.loads(raw[20:20 + json_size])
binary = raw[28 + json_size:]


def payload(view):
    offset = view.get('byteOffset', 0)
    return binary[offset:offset + view['byteLength']]


old_views = [payload(view) for view in gltf['bufferViews']]
layout = json.loads((HERE / 'layout.json').read_text())
painting = Image.open(HERE / 'generated.png').convert('RGB').resize((1024, 1024), Image.Resampling.NEAREST)
maps = {}
for entry in layout:
    x, y, width, height = entry['rect']
    maps[entry['image']] = painting.crop((x, y, x + width, y + height)).resize((width // 2, height // 2), Image.Resampling.NEAREST)

# Opaque undercoat at UV boundaries: the generator's unused dark-green background must not stain the blue belly.
under = np.array(maps[7])
unpainted = under[:, :, 2].astype(float) < under[:, :, 1] * .82
under[unpainted] = (139, 163, 169)
maps[7] = Image.fromarray(under)
# The rubber tread wraps outside its circular hub UV; keep that surrounding area rubber, not green paint.
tyre = np.array(maps[6])
green = (tyre[:, :, 1].astype(int) > tyre[:, :, 0] + 3) & (tyre[:, :, 1].astype(int) > tyre[:, :, 2] + 3)
tyre[green] = (36, 38, 37)
maps[6] = Image.fromarray(tyre)
clean_side = maps[2].copy()
clean_maps = {index: image.copy() for index, image in maps.items()}

# Keep only existing identification pixels, not old camouflage or weathering. No new unit or aircraft identity.
regions = {
    2: {'ink': [(86, 31, 92, 47), (83, 37, 95, 43)],
        'raw': [(114, 10, 122, 23)], 'dark': [(75, 35, 84, 42), (96, 35, 104, 42)], 'yellow': [(98, 26, 106, 41)]},
    8: {'ink': [(25, 66, 31, 88), (21, 72, 37, 81)], 'yellow': [(34, 104, 50, 128)]},
    7: {'ink': [(55, 70, 62, 99), (51, 79, 74, 90)], 'dark': [(4, 60, 20, 83)], 'yellow': [(0, 56, 29, 91)]},
}
for index, kinds in regions.items():
    original = Image.open(HERE / f'baseline-{index}.webp').convert('RGB')
    pixels = np.array(original)
    low, high = pixels.min(axis=2), pixels.max(axis=2)
    masks = {}
    for kind, rectangles in kinds.items():
        area = np.zeros(pixels.shape[:2], dtype=bool)
        for left, top, right, bottom in rectangles:
            area[top:bottom, left:right] = True
        if kind in ['ink', 'raw']:
            selected = area & ((high < 62) | ((low > 167) & (high.astype(int) - low < 48)))
        elif kind == 'dark':
            selected = area & (high < 62)
        else:
            selected = area & (pixels[:, :, 0] > 145) & (pixels[:, :, 1] > 130) & (pixels[:, :, 2] < pixels[:, :, 1] * .84)
        mask = Image.fromarray((selected * 255).astype('uint8')).resize(maps[index].size, Image.Resampling.NEAREST)
        colour = {'ink': None, 'raw': None, 'dark': (25, 28, 27), 'yellow': (190, 170, 76)}[kind]
        if kind == 'raw':
            overlay = original.resize(maps[index].size, Image.Resampling.NEAREST)
        elif colour is None:
            clean = np.where((high < 62)[:, :, None], np.array([25, 28, 27]), np.array([211, 214, 202])).astype('uint8')
            overlay = Image.fromarray(clean).resize(maps[index].size, Image.Resampling.NEAREST)
        else:
            overlay = Image.new('RGB', maps[index].size, colour)
        maps[index].paste(overlay, (0, 0), mask)
        mask.save(HERE / f'markings-{index}-{kind}.png')

# One measured hard-edged palette for all painted materials; no dithering or generated soft pixels.
strip = Image.new('RGB', (256, sum(image.height for image in maps.values())))
offset = 0
for image in maps.values():
    strip.paste(image, (0, offset))
    offset += image.height
base_palette = strip.quantize(44, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).getpalette()[:44 * 3]
palette = Image.new('P', (1, 1))
reserved = [25, 28, 27, 211, 214, 202, 190, 170, 76]
palette.putpalette(base_palette + reserved + [0] * (768 - len(base_palette) - len(reserved)))
replacements = {}
map_report = []
marking_source = ROOT / 'scripts/marking-pictures.py'
spec = importlib.util.spec_from_file_location('marking_pictures', marking_source)
markings = importlib.util.module_from_spec(spec)
spec.loader.exec_module(markings)
# Reuse the project's editable pixel marking geometry, with a transparent white outline, not its red flag.
native = np.array(markings.swastika())
black = np.all(native[:, :, :3] == markings.BLACK[:3], axis=2)
mask = Image.fromarray((black * 255).astype('uint8'))
bounds = mask.getbbox()
symbol = Image.new('L', (bounds[2] - bounds[0] + 4, bounds[3] - bounds[1] + 4))
symbol.paste(mask.crop(bounds), (2, 2))
outline = symbol.filter(ImageFilter.MaxFilter(3))
tail_mark = Image.new('RGBA', symbol.size)
tail_mark.paste((211, 214, 202, 255), (0, 0), outline)
tail_mark.paste((25, 28, 27, 255), (0, 0), symbol)
tail_mark.save(HERE / 'tail-marking.webp', lossless=True, exact=True, method=6)
for index, image in maps.items():
    image = image.quantize(palette=palette, dither=Image.Dither.NONE).convert('RGB')
    if index == 2:
        # More texels only for this small marking. Existing side paint is replicated with nearest pixels unchanged.
        image = image.resize((512, 256), Image.Resampling.NEAREST)
        area = np.zeros((64, 128), dtype=bool)
        area[8:28, 111:124] = True
        region = Image.fromarray((area * 255).astype('uint8')).resize(image.size, Image.Resampling.NEAREST)
        clean = clean_side.quantize(palette=palette, dither=Image.Dither.NONE).convert('RGB').resize(image.size, Image.Resampling.NEAREST)
        image.paste(clean, (0, 0), region)
        stamp = tail_mark.resize((44, 64), Image.Resampling.NEAREST)
        image.paste(stamp, (448, 40), stamp)
        stamp.getchannel('A').save(HERE / 'tail-marking-mask.png')
        region.save(HERE / 'tail-repair-region.png')
        assert set(np.unique(np.array(stamp.getchannel('A')))) <= {0, 255}
        assert set(map(tuple, np.unique(np.array(stamp)[:, :, :3].reshape(-1, 3), axis=0))) <= {(0, 0, 0), (25, 28, 27), (211, 214, 202)}
    image = refine(image, index, clean_maps[index], palette)
    out = io.BytesIO()
    image.save(out, 'WEBP', lossless=True, exact=True, method=6)
    data = out.getvalue()
    (HERE / f'texture-{index}.webp').write_bytes(data)
    view_index = gltf['images'][index]['bufferView']
    replacements[view_index] = data
    gltf['images'][index]['mimeType'] = 'image/webp'
    map_report.append({'image': index, 'size': list(image.size), 'colours': len(image.getcolors()), 'sha256': hashlib.sha256(data).hexdigest()})

# Images converted from PNG need the same WebP extension route as the model's existing WebP textures.
for texture in gltf['textures']:
    index = texture.get('extensions', {}).get('EXT_texture_webp', {}).get('source', texture.get('source'))
    if index in maps:
        texture.setdefault('extensions', {})['EXT_texture_webp'] = {'source': index}
        texture.pop('source', None)
for sampler in gltf.get('samplers', []):
    sampler['magFilter'] = 9728
    sampler['minFilter'] = 9986

rebuilt = bytearray()
geometry = []
for index, view in enumerate(gltf['bufferViews']):
    while len(rebuilt) % 4:
        rebuilt.append(0)
    data = replacements.get(index, old_views[index])
    view['byteOffset'], view['byteLength'] = len(rebuilt), len(data)
    rebuilt.extend(data)
    if index not in replacements:
        assert data == old_views[index]
        geometry.append({'bufferView': index, 'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest()})
gltf['buffers'][0]['byteLength'] = len(rebuilt)
while len(rebuilt) % 4:
    rebuilt.append(0)
description = json.dumps(gltf, separators=(',', ':')).encode()
description += b' ' * (-len(description) % 4)
output = struct.pack('<4sII', b'glTF', 2, 28 + len(description) + len(rebuilt))
output += struct.pack('<I4s', len(description), b'JSON') + description
output += struct.pack('<I4s', len(rebuilt), b'BIN\x00') + rebuilt
MODEL.write_bytes(output)

source_gltf = json.loads(raw[20:20 + json_size])
for key in ['meshes', 'accessors', 'nodes', 'animations', 'scenes', 'skins']:
    assert gltf.get(key) == source_gltf.get(key), key
report = {'method': 'new image_gen painting on clean existing UV guide, registered and quantized without remeshing',
          'originalSha256': hashlib.sha256(raw).hexdigest(), 'outputSha256': hashlib.sha256(output).hexdigest(),
          'originalBytes': len(raw), 'outputBytes': len(output), 'textures': map_report,
          'unchangedPayloads': geometry, 'geometryUVNodesAnimationsUnchanged': True,
          'markings': 'existing identification positions preserved; tail emblem replaced with crisp two-colour pixel geometry from scripts/marking-pictures.py, without red flag or disc; no new unit attribution',
          'localDetails': {'glass': 'six reserved steel-blue colours from the generated glazing', 'rearBand': {'modelSpaceY': [2.2285, 2.6891], 'maxLateralDistance': .35, 'colour': [205, 180, 64], 'continuousAcross': ['side', 'top', 'underside']}},
          'browserOrModelRenderChecked': False}
(HERE / 'preparation.json').write_text(json.dumps(report, indent=2) + '\n', encoding='utf-8')
print(json.dumps({'outputBytes': len(output), 'images': len(maps), 'geometryUVNodesAnimationsUnchanged': True}))
