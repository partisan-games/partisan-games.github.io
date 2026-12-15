"""Register newly generated Me 262 paint on unchanged source UV coordinates."""
from pathlib import Path
from PIL import Image, ImageDraw
from scipy.ndimage import binary_erosion, distance_transform_edt
import hashlib
import io
import json
import struct
import subprocess
import numpy as np
from prepare_underside import prepare_underside

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
MODEL = ROOT / 'assets/models/aircraft/messerschmitt-me-262/model.glb'
ORIGINAL = MODEL.parent / 'art-source/model.glb'
# Another authorized geometry pass may precede painting. Keep that newer mesh
# as the immutable geometry input instead of restoring the older source mesh.
GEOMETRY = MODEL.parent / 'art-source/geometry.glb'
raw = (GEOMETRY if GEOMETRY.exists() else ORIGINAL).read_bytes()
json_size = struct.unpack_from('<I', raw, 12)[0]
gltf = json.loads(raw[20:20 + json_size])
original_json = json.loads(raw[20:20 + json_size])
binary = raw[28 + json_size:]
old_views = [binary[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']] for v in gltf['bufferViews']]
layout = json.loads((HERE / 'layout.json').read_text())
faces = json.loads((HERE / 'surface-polygons.json').read_text())['cammo']

# Register to one sheet with an affine texture transform, preserving every UV
# attribute. This replaces the old fivefold repeating generic forest pattern.
used_image = Image.new('L', (256, 256))
draw = ImageDraw.Draw(used_image)
for face in faces:
    draw.polygon([tuple((np.array(v['uv']) * layout['scale'] + layout['offset']) * 256) for v in face], fill=255)
used = np.array(used_image) > 0
used_image.save(HERE / 'used-mask.png')
painting = np.array(Image.open(HERE / 'generated.png').convert('RGB').resize((1024, 1024), Image.Resampling.NEAREST))
cells = painting.reshape(256, 4, 256, 4, 3).transpose(0, 2, 1, 3, 4).reshape(256, 256, 16, 3)
grid = np.empty((256, 256, 3), dtype='uint8')
for y in range(256):
    for x in range(256):
        colours, counts = np.unique(cells[y, x], axis=0, return_counts=True)
        grid[y, x] = colours[counts.argmax()]

# Do not let undercoat pixels on a slightly shifted generated edge darken a seam.
interior = binary_erosion(used)
valid_paint = used & (grid.max(axis=2) > 78)
assert valid_paint.sum() > used.sum() * .6
_, nearest_paint = distance_transform_edt(~valid_paint, return_indices=True)
repair = used & ~interior & (grid.max(axis=2) <= 78)
grid[repair] = grid[nearest_paint[0][repair], nearest_paint[1][repair]]
paint_palette = Image.fromarray(grid[used][None]).quantize(24, dither=Image.Dither.NONE)
logical = np.array(Image.fromarray(grid).quantize(palette=paint_palette, dither=Image.Dither.NONE).convert('RGB'))
distance, nearest = distance_transform_edt(~used, return_indices=True)
padding = ~used & (distance <= 4)
logical[padding] = logical[nearest[0][padding], nearest[1][padding]]
assert len(np.unique(logical.reshape(-1, 3), axis=0)) <= 24
maps = {0: Image.fromarray(logical).resize((512, 512), Image.Resampling.NEAREST),
        1: Image.new('RGB', (8, 8), (93, 115, 69))}
replacements = {}
map_report = []
for index, image in maps.items():
    out = io.BytesIO()
    image.save(out, 'WEBP', lossless=True, exact=True, method=6)
    payload = out.getvalue()
    (HERE / f'texture-{index}.webp').write_bytes(payload)
    replacements[gltf['images'][index]['bufferView']] = payload
    gltf['images'][index]['mimeType'] = 'image/webp'
    map_report.append({'image': index, 'size': list(image.size), 'colours': len(image.getcolors()),
                       'sha256': hashlib.sha256(payload).hexdigest()})
for texture in gltf['textures']:
    source = texture.pop('source')
    texture.setdefault('extensions', {})['EXT_texture_webp'] = {'source': source}
for key in ['extensionsUsed', 'extensionsRequired']:
    for extension in ['EXT_texture_webp', 'KHR_texture_transform']:
        if extension not in gltf.setdefault(key, []):
            gltf[key].append(extension)
for sampler in gltf['samplers']:
    sampler['magFilter'], sampler['minFilter'] = 9728, 9986
camouflage = next(m for m in gltf['materials'] if m['name'] == 'cammo')
camouflage['pbrMetallicRoughness']['baseColorTexture'].setdefault('extensions', {})['KHR_texture_transform'] = {
    'scale': layout['scale'], 'offset': layout['offset']}

def linear(colour):
    return [round(c / 255 / 12.92 if c / 255 <= .04045 else ((c / 255 + .055) / 1.055) ** 2.4, 7) for c in colour]

# Existing material partitions already separate the lower coat and canopy.
# Retain those boundaries instead of guessing a new high line on the flanks.
flat_colours = {'material': (172, 188, 190), 'material_6': (172, 188, 190),
                'Color_H10': (81, 117, 137),
                # Remaining flat fittings of the SketchUp source also need sRGB -> linear;
                # preserve their authored colours, alpha and original roughness.
                'Burnt_Umber_1': (7, 3, 2), 'Color_007': (58, 58, 58),
                'Color_003': (170, 170, 170), 'Color_002': (198, 198, 198), 'LightGray': (169, 169, 169)}
for material in gltf['materials']:
    name = material['name']
    if name not in flat_colours:
        continue
    pbr = material['pbrMetallicRoughness']
    alpha = pbr.get('baseColorFactor', [1, 1, 1, 1])[3]
    pbr['baseColorFactor'] = linear(flat_colours[name]) + [alpha]
    if name in {'material', 'material_6', 'Color_H10'}:
        pbr['roughnessFactor'] = .28 if name == 'Color_H10' else .75

rebuilt = bytearray()
unchanged = []
for index, view in enumerate(gltf['bufferViews']):
    rebuilt += b'\0' * (-len(rebuilt) % 4)
    payload = replacements.get(index, old_views[index])
    view['byteOffset'], view['byteLength'] = len(rebuilt), len(payload)
    rebuilt.extend(payload)
    if index not in replacements:
        assert payload == old_views[index]
        unchanged.append({'bufferView': index, 'sha256': hashlib.sha256(payload).hexdigest()})
gltf['buffers'][0]['byteLength'] = len(rebuilt)
rebuilt += b'\0' * (-len(rebuilt) % 4)
description = json.dumps(gltf, separators=(',', ':')).encode()
description += b' ' * (-len(description) % 4)
output = struct.pack('<4sII', b'glTF', 2, 28 + len(description) + len(rebuilt))
output += struct.pack('<I4s', len(description), b'JSON') + description
output += struct.pack('<I4s', len(rebuilt), b'BIN\0') + rebuilt
for key in ['meshes', 'accessors', 'nodes', 'skins', 'animations', 'scenes']:
    assert gltf.get(key) == original_json.get(key), key
for mesh in gltf['meshes']:
    assert all(p.get('mode', 4) != 1 for p in mesh['primitives'])
MODEL.write_bytes(output)
underside_report = prepare_underside()
subprocess.run(['node', str(HERE / 'underside.mjs')], check=True, cwd=ROOT)
output = MODEL.read_bytes()
# Preserve the owner's accepted upper painting, not merely its broad palette.
upper = json.loads((HERE / 'upper-preserved.json').read_text())
assert map_report[0]['sha256'] == upper['upperImageSha256']
assert camouflage == upper['upperMaterial']
report = {
    'method': 'new image_gen painting on clean guide; modal 4x4 cells; 24 colours; existing UVs fitted once with KHR_texture_transform',
    'originalSha256': hashlib.sha256(raw).hexdigest(), 'modelSha256': hashlib.sha256(output).hexdigest(),
    'geometryInput': 'art-source/geometry.glb' if GEOMETRY.exists() else 'art-source/model.glb',
    'originalBytes': len(raw), 'modelBytes': len(output), 'maps': map_report,
    'textureTransform': {'scale': layout['scale'], 'offset': layout['offset']},
    'uvPaddingLogicalPixels': 4, 'unchangedPayloads': unchanged,
    'geometryUVNodesAnimationsUnchanged': True, 'linePrimitives': 0,
    'flatMaterialSRGB': flat_colours, 'insignia': 'source had no insignia; none added',
    'undersidePainting': underside_report,
    'cost': {'triangles': sum(gltf['accessors'][p['indices']]['count'] // 3 for m in gltf['meshes'] for p in m['primitives']),
             'trianglePrimitives': sum(len(m['primitives']) for m in gltf['meshes']),
             'usedSurfaceMaterials': len({p['material'] for m in gltf['meshes'] for p in m['primitives']}),
             'textureSizes': [[512, 512], [8, 8], [512, 512]], 'inGameScenes': 0,
             'decision': 'no geometry changes; larger main sheet replaces a repeating 256px tile, secondary flat image reduced from 256px to 8px'},
    'browserOrModelRenderChecked': False,
}
(HERE / 'preparation.json').write_text(json.dumps(report, indent=2) + '\n', encoding='utf-8')
print(json.dumps({'bytes': len(output), 'colours': map_report[0]['colours'], 'geometryUVNodesAnimationsUnchanged': True, 'linePrimitives': 0}))
