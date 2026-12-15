"""Register a newly generated painting; keep every mesh and animation byte unchanged.

python -B assets/images/sources/aircraft/heinkel-he-111-b/prepare.py
"""
from pathlib import Path
from PIL import Image, ImageFilter
import hashlib
import importlib.util
import io
import json
import struct
import subprocess
import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
MODEL = ROOT / 'assets/models/aircraft/heinkel-he-111-b/model.glb'
ORIGINAL = MODEL.parent / 'art-source/model.glb'
SOURCE = MODEL.parent / 'art-source/marked.glb'
if not SOURCE.exists():
    SOURCE.write_bytes(ORIGINAL.read_bytes())
ORIGINAL = SOURCE
raw = ORIGINAL.read_bytes()
json_size = struct.unpack_from('<I', raw, 12)[0]
gltf = json.loads(raw[20:20 + json_size])
binary = raw[28 + json_size:]
old_views = [binary[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']] for v in gltf['bufferViews']]

# A modal 4x4 cell, rather than an averaged colour, makes the logical pixel grid exact.
painting = np.array(Image.open(HERE / 'generated.png').convert('RGB').resize((1024, 1024), Image.Resampling.NEAREST))
cells = painting.reshape(256, 4, 256, 4, 3).transpose(0, 2, 1, 3, 4).reshape(256, 256, 16, 3)
grid = np.empty((256, 256, 3), dtype='uint8')
for y in range(256):
    for x in range(256):
        colours, counts = np.unique(cells[y, x], axis=0, return_counts=True)
        grid[y, x] = colours[counts.argmax()]

# Reserve the painted blue panes so a small glazing area cannot quantize to olive.
from PIL import ImageDraw
faces = json.loads((HERE / 'surface-polygons.json').read_text())['He111H-3_eng_03']
used = Image.new('L', (256, 256))
pen = ImageDraw.Draw(used)
for face in faces:
    pen.polygon([tuple(np.array(v['uv']) * 256) for v in face], fill=255)
used = np.array(used.filter(ImageFilter.MaxFilter(5))) > 0
grid[~used] = (63, 74, 48)
rgb = grid.astype(int)
blue = used & (rgb[:, :, 2] > rgb[:, :, 0] + 10) & (rgb[:, :, 2] >= rgb[:, :, 1] - 5)
assert blue.sum() > 300
green_palette = Image.fromarray(grid[used & ~blue][None]).quantize(32, dither=Image.Dither.NONE).getpalette()[:96]
blue_palette = Image.fromarray(grid[blue][None]).quantize(12, dither=Image.Dither.NONE).getpalette()[:36]
palette = Image.new('P', (1, 1))
entries = green_palette + blue_palette + [25, 28, 27, 211, 214, 202]
palette.putpalette(entries + entries[-3:] * ((768 - len(entries)) // 3))
painted = Image.fromarray(grid).quantize(palette=palette, dither=Image.Dither.NONE).convert('RGB')

# Keep the original small identification silhouettes, not the photographed paint around them.
# They are not legible enough to assert a unit or to invent a replacement code.
source = np.array(Image.open(HERE / 'baseline-0.webp').convert('RGB'))
code_region = np.zeros((512, 512), dtype=bool)
code_region[224:255, 135:154] = True
ink = code_region & (source.max(axis=2) < 38)
code_mask = Image.fromarray((ink * 255).astype('uint8'))
code_mask.save(HERE / 'identification-mask.png')
surface = painted.resize((512, 512), Image.Resampling.NEAREST)
surface.paste((25, 28, 27), (0, 0), code_mask)

# The blueprint's two tiny UV triangles are plain underside paint; the spinner
# strip samples only dark metal. These maps have no unique painted detail.
maps = {0: surface, 1: Image.new('RGB', (8, 8), (137, 163, 171)),
        2: Image.open(HERE / 'baseline-2.webp').convert('RGB').resize((16, 16), Image.Resampling.NEAREST).quantize(4, dither=Image.Dither.NONE).convert('RGB')}
replacements = {}
map_report = []
for index, image in maps.items():
    out = io.BytesIO()
    image.save(out, 'WEBP', lossless=True, exact=True, method=6)
    data = out.getvalue()
    (HERE / f'texture-{index}.webp').write_bytes(data)
    replacements[gltf['images'][index]['bufferView']] = data
    map_report.append({'image': index, 'size': list(image.size), 'colours': len(image.getcolors()), 'sha256': hashlib.sha256(data).hexdigest()})

def linear(colour):
    return [round(c / 255 / 12.92 if c / 255 <= .04045 else ((c / 255 + .055) / 1.055) ** 2.4, 7) for c in colour]

# These surfaces have zero-area UVs. Match their existing flat materials to the
# new painted palette without changing their topology, UVs or alpha contract.
for index, colour in [(0, (63, 74, 48)), (1, (137, 163, 171)), (4, (74, 112, 137))]:
    pbr = gltf['materials'][index]['pbrMetallicRoughness']
    alpha = pbr.get('baseColorFactor', [1, 1, 1, 1])[3]
    pbr['baseColorFactor'] = linear(colour) + [alpha]
    if index == 4:
        pbr['roughnessFactor'] = .32
for sampler in gltf.get('samplers', []):
    sampler['magFilter'], sampler['minFilter'] = 9728, 9986

# Existing geometric symbols are registered as removable catalogue additions.
spec = importlib.util.spec_from_file_location('marking_pictures', ROOT / 'scripts/marking-pictures.py')
markings = importlib.util.module_from_spec(spec)
spec.loader.exec_module(markings)
old_mark = np.array(markings.swastika())
black = np.all(old_mark[:, :, :3] == [20, 20, 20], axis=2)
yy, xx = np.where(black)
black = black[yy.min():yy.max() + 1, xx.min():xx.max() + 1]
mask = Image.new('L', (32, 32))
native = Image.fromarray((black * 255).astype('uint8'))
mask.paste(native, ((32 - native.width) // 2, (32 - native.height) // 2))
emblem = Image.new('RGBA', (32, 32))
emblem.paste((211, 214, 202, 255), (0, 0), mask.filter(ImageFilter.MaxFilter(3)))
emblem.paste((25, 28, 27, 255), (0, 0), mask)
emblem_path = ROOT / 'assets/images/markings/luftwaffe-fin.webp'
emblem.save(emblem_path, lossless=True, exact=True, method=6)
assert set(np.unique(np.array(emblem.getchannel('A')))) <= {0, 255}

faces = json.loads((HERE / 'surface-polygons.json').read_text())['He111H-3_eng_03']
places = []
def to_gltf(vector):
    x, y, z = vector
    return [round(float(x), 6), round(float(z), 6), round(float(-y), 6)]

for kind, pixel, width, height, up in [
    ('cross', (171, 245), 96, 84, (0, 0, 1)),
    ('cross', (253, 160), 165, 113, (0, -1, 0)),
    ('luftwaffe-fin', (86, 302), 73, 67, (0, 0, 1)),
]:
    selected = []
    for face in faces:
        uv = np.array([v['uv'] for v in face])
        xyz = np.array([v['point'] for v in face])
        try:
            weights = np.linalg.solve(np.vstack([uv.T, np.ones(3)]), [pixel[0] / 512, pixel[1] / 512, 1])
        except np.linalg.LinAlgError:
            continue
        if min(weights) < -1e-5:
            continue
        at = xyz.T @ weights
        if any(np.linalg.norm(at - point) < 1 for point in selected):
            continue
        normal = np.cross(xyz[1] - xyz[0], xyz[2] - xyz[0])
        normal /= np.linalg.norm(normal)
        place = {'mark': kind, 'at': to_gltf(at), 'normal': to_gltf(normal), 'up': to_gltf(up), 'width': width, 'height': height}
        if pixel == (171, 245):
            place['acrossMaterials'] = True
        places.append(place)
        selected.append(at)
    assert len(selected) == 2, (kind, len(selected))

def update_json(path, mutate):
    # Read first, validate a sibling file, then atomically replace the original.
    content = json.loads(path.read_text(encoding='utf-8'))
    mutate(content)
    temporary = path.with_suffix(path.suffix + '.new')
    temporary.write_text(json.dumps(content, ensure_ascii=True, indent=1) + '\n', encoding='utf-8')
    assert json.loads(temporary.read_text(encoding='utf-8')) == content
    temporary.replace(path)

update_json(ROOT / 'data/markings.json', lambda d: d.update({'aircraft/heinkel-he-111-b/model.glb': {'wehrmacht': places}}))

# Rebuild the container, copying every non-image payload byte-for-byte.
rebuilt = bytearray()
unchanged = []
for index, view in enumerate(gltf['bufferViews']):
    while len(rebuilt) % 4:
        rebuilt.append(0)
    data = replacements.get(index, old_views[index])
    view['byteOffset'], view['byteLength'] = len(rebuilt), len(data)
    rebuilt.extend(data)
    if index not in replacements:
        assert data == old_views[index]
        unchanged.append({'bufferView': index, 'sha256': hashlib.sha256(data).hexdigest(), 'bytes': len(data)})
gltf['buffers'][0]['byteLength'] = len(rebuilt)
rebuilt += b'\0' * (-len(rebuilt) % 4)
description = json.dumps(gltf, separators=(',', ':')).encode()
description += b' ' * (-len(description) % 4)
output = struct.pack('<4sII', b'glTF', 2, 28 + len(description) + len(rebuilt))
output += struct.pack('<I4s', len(description), b'JSON') + description
output += struct.pack('<I4s', len(rebuilt), b'BIN\0') + rebuilt
original_json = json.loads(raw[20:20 + json_size])
for key in ['meshes', 'accessors', 'nodes', 'animations', 'skins', 'scenes']:
    assert gltf.get(key) == original_json.get(key), key
assert gltf['materials'][4]['alphaMode'] == original_json['materials'][4]['alphaMode']
MODEL.write_bytes(output)

# The catalogue swaps maps on the same model. Its photographic alternative must
# therefore also be clear underneath the six separate markings, avoiding doubles.
# Keep the untouched incoming GLB in marked.glb; remove only symbol ink in this copy.
clean_photo = source.copy()
removed = np.zeros((512, 512), dtype=bool)
for left, top, right, bottom in [(153, 219, 191, 273), (234, 145, 278, 176), (74, 281, 100, 326)]:
    crop = source[top:bottom, left:right].astype(float)
    low, high = crop.min(axis=2), crop.max(axis=2)
    erase = (high < 65) | ((low > 145) & (high - low < 70))
    # Keep boundary samples fixed; harmonic fill carries surrounding paint inwards.
    erase[[0, -1], :] = False
    erase[:, [0, -1]] = False
    filled = crop.copy()
    for _ in range(900):
        neighbours = (np.roll(filled, 1, 0) + np.roll(filled, -1, 0) + np.roll(filled, 1, 1) + np.roll(filled, -1, 1)) / 4
        filled[erase] = neighbours[erase]
    clean_photo[top:bottom, left:right] = np.clip(filled, 0, 255).astype('uint8')
    removed[top:bottom, left:right] |= erase
assert np.array_equal(clean_photo[~removed], source[~removed])
Image.fromarray((removed * 255).astype('uint8')).save(HERE / 'original-marking-mask.png')
photo_out = io.BytesIO()
Image.fromarray(clean_photo).save(photo_out, 'WEBP', lossless=True, exact=True, method=6)
other_json = json.loads(raw[20:20 + json_size])
other_binary = bytearray()
for index, view in enumerate(other_json['bufferViews']):
    other_binary += b'\0' * (-len(other_binary) % 4)
    data = photo_out.getvalue() if index == other_json['images'][0]['bufferView'] else old_views[index]
    view['byteOffset'], view['byteLength'] = len(other_binary), len(data)
    other_binary.extend(data)
other_json['buffers'][0]['byteLength'] = len(other_binary)
other_binary += b'\0' * (-len(other_binary) % 4)
other_description = json.dumps(other_json, separators=(',', ':')).encode()
other_description += b' ' * (-len(other_description) % 4)
other = struct.pack('<4sII', b'glTF', 2, 28 + len(other_description) + len(other_binary))
other += struct.pack('<I4s', len(other_description), b'JSON') + other_description
other += struct.pack('<I4s', len(other_binary), b'BIN\0') + other_binary
(MODEL.parent / 'art-source/model.glb').write_bytes(other)
subprocess.run(['node', str(HERE / 'underside.mjs')], check=True, cwd=ROOT)
output = MODEL.read_bytes()
underside = json.loads((HERE / 'underside.json').read_text(encoding='utf-8'))
report = {
    'method': 'new image_gen painting on clean UV guide; 4x4 modal grid; 46-colour palette; detached native pixel markings',
    'originalSha256': hashlib.sha256(raw).hexdigest(), 'outputSha256': hashlib.sha256(output).hexdigest(),
    'originalBytes': len(raw), 'outputBytes': len(output), 'textures': map_report,
    'basePreparationUnchangedPayloads': unchanged, 'geometryUVNodesAnimationsUnchanged': True,
    'meshPrimitiveLayoutUnchanged': False, 'underside': underside,
    'markings': places, 'markingNotes': 'Existing mirrored UV locations transferred to both fuselage sides, both wing tops and both fin sides. Wing footprint simplified to rectangular decal bounds. No new army or unit attribution; unreadable code retained as silhouettes.',
    'cost': {'triangles': 2774, 'materials': 7, 'baseDrawCalls': 11, 'markingDecals': 6, 'inGameScenes': 0, 'geometryOptimization': 'already simplified from 6192; no remeshing; existing underside faces share flat material'},
    'browserOrModelRenderChecked': False,
}
(HERE / 'preparation.json').write_text(json.dumps(report, indent=2) + '\n', encoding='utf-8')
print(json.dumps({'outputBytes': len(output), 'originalBytes': len(raw), 'geometryUVNodesAnimationsUnchanged': True, 'markings': len(places)}))
