"""Lower the two existing Ju 88 body crosses along their UV circumference.

No new painting: native geometric insignia and local removal of their old ink.
"""
from pathlib import Path
from PIL import Image, ImageDraw
import hashlib
import io
import json
import struct
import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
MODEL = ROOT / 'assets/models/aircraft/junkers-ju-88/model.glb'
original = Image.open(HERE / 'baseline.webp').convert('RGB')
source = np.array(original)
result = source.copy()
erased = np.zeros(source.shape[:2], dtype=bool)
centres = [(78, 117), (434, 114)]

# Remove only the cross-shaped old symbol footprints, with one pixel of edge
# allowance for the source's filtered ink. Harmonic fill carries nearby paint in.
for cx, cy in centres:
    mask = Image.new('L', original.size)
    pen = ImageDraw.Draw(mask)
    pen.rectangle((cx - 6, cy - 3, cx + 6, cy + 3), fill=255)
    pen.rectangle((cx - 3, cy - 6, cx + 3, cy + 6), fill=255)
    selected = np.array(mask) > 0
    left, top, right, bottom = cx - 9, cy - 9, cx + 10, cy + 10
    patch = result[top:bottom, left:right].astype(float)
    inside = selected[top:bottom, left:right]
    for _ in range(700):
        neighbour = (np.roll(patch, 1, 0) + np.roll(patch, -1, 0) + np.roll(patch, 1, 1) + np.roll(patch, -1, 1)) / 4
        patch[inside] = neighbour[inside]
    result[top:bottom, left:right] = np.clip(patch, 0, 255).astype('uint8')
    erased |= selected

# This is the project's editable native geometric insignia, not generated art.
cross = Image.open(ROOT / 'assets/images/markings/cross.webp').convert('RGBA')
cross = cross.crop(cross.getchannel('A').getbbox()).resize((13, 13), Image.Resampling.NEAREST)
final = Image.fromarray(result)
allowed = Image.fromarray((erased * 255).astype('uint8'))
ink_mask = Image.new('L', original.size)
for cx, cy in centres:
    destination = (cx - 6, cy - 8 - 6)
    final.paste(cross, destination, cross)
    allowed.paste(255, destination, cross.getchannel('A'))
    ink_mask.paste(255, destination, cross.getchannel('A'))
assert np.array_equal(np.array(final)[np.array(allowed) == 0], source[np.array(allowed) == 0])
allowed.save(HERE / 'changed-mask.png')
ink_mask.save(HERE / 'cross-mask.png')
final.save(HERE / 'texture.webp', lossless=True, exact=True, method=6)

surfaces = json.loads((HERE / 'surface-polygons.json').read_text())
def world_at(px, py):
    for face in surfaces:
        uv = np.array([[v['uv'][0], 1 - v['uv'][1]] for v in face])
        try:
            weights = np.linalg.solve(np.vstack([uv.T, np.ones(3)]), [(px + .5) / 512, (py + .5) / 512, 1])
        except np.linalg.LinAlgError:
            continue
        if min(weights) >= -1e-5:
            return np.array([v['point'] for v in face]).T @ weights
    raise ValueError((px, py))

old_points = [world_at(cx, cy) for cx, cy in centres]
new_points = [world_at(cx, cy - 8) for cx, cy in centres]
old_gap = abs(old_points[0][0] - old_points[1][0])
new_gap = abs(new_points[0][0] - new_points[1][0])
assert new_gap > old_gap * 1.5
assert all(new[2] < old[2] for new, old in zip(new_points, old_points))
# Sample every opaque pixel of the shifted symbols on the actual UV surfaces.
extents = []
for cx, cy in centres:
    points = [world_at(cx - 6 + x, cy - 14 + y) for y, x in np.argwhere(np.array(cross.getchannel('A')) > 0)]
    extents.append((min(p[0] for p in points), max(p[0] for p in points)))
gap = extents[1][0] - extents[0][1]
assert gap > .15, gap

raw = MODEL.read_bytes()
json_size = struct.unpack_from('<I', raw, 12)[0]
gltf = json.loads(raw[20:20 + json_size])
before = json.loads(raw[20:20 + json_size])
binary = raw[28 + json_size:]
target = gltf['images'][12]['bufferView']
replacement = (HERE / 'texture.webp').read_bytes()
rebuilt = bytearray()
unchanged = []
for index, view in enumerate(gltf['bufferViews']):
    offset = view.get('byteOffset', 0)
    old = binary[offset:offset + view['byteLength']]
    data = replacement if index == target else old
    rebuilt += b'\0' * (-len(rebuilt) % 4)
    view['byteOffset'], view['byteLength'] = len(rebuilt), len(data)
    rebuilt.extend(data)
    if index != target:
        assert data == old
        unchanged.append(hashlib.sha256(data).hexdigest())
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
report = {
    'method': 'local relocation of two existing native geometric body crosses, eight UV pixels toward the flanks',
    'originalTextureSha256': hashlib.sha256((HERE / 'baseline.webp').read_bytes()).hexdigest(),
    'textureSha256': hashlib.sha256(replacement).hexdigest(), 'modelSha256': hashlib.sha256(output).hexdigest(),
    'image': 12, 'oldCentres': centres, 'newCentres': [(x, y - 8) for x, y in centres],
    'oldWorldCentres': [p.tolist() for p in old_points], 'newWorldCentres': [p.tolist() for p in new_points],
    'topViewCentreSeparationBefore': float(old_gap), 'topViewCentreSeparationAfter': float(new_gap),
    'topViewInkGapAfter': float(gap), 'pixelsOutsideMaskUnchanged': True,
    'geometryUVNodesMaterialsAnimationsUnchanged': True, 'otherPayloadSha256': unchanged,
    'browserOrModelRenderChecked': False,
}
(HERE / 'preparation.json').write_text(json.dumps(report, indent=2) + '\n', encoding='utf-8')
print(json.dumps({k: report[k] for k in ['topViewCentreSeparationBefore', 'topViewCentreSeparationAfter', 'topViewInkGapAfter', 'geometryUVNodesMaterialsAnimationsUnchanged']}))
