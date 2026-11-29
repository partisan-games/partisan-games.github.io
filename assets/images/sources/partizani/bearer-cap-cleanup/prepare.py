"""Clean only cap-edge red spill and register the image-generated insignia on the front panel."""
from pathlib import Path
from hashlib import sha256
import json
import numpy as np
from scipy.ndimage import distance_transform_edt
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
data = json.loads((HERE / 'generation.json').read_text(encoding='utf-8'))
before = Image.open(HERE / data['baseAtlas']).convert('RGBA')
after = before.copy()
source = Image.open(HERE / data['source']).convert('RGBA')
colours = np.asarray(source).astype(float)
red = (colours[:, :, 0] > 150) & (colours[:, :, 0] > colours[:, :, 1] * 2) & (colours[:, :, 0] > colours[:, :, 2] * 2) & (colours[:, :, 3] >= 128)
source.putalpha(Image.fromarray((red * 255).astype('uint8')))
star = source.crop(source.getbbox())
star.save(HERE / 'star.png')

# Hand-reviewed cap rectangles and physical front-panel centres in each original cell.
caps = [
    [0, 0, [119, 27, 168, 49], [146, 39], 0],
    [0, 1, [120, 27, 169, 49], [147, 39], 0],
    [0, 2, [120, 27, 169, 49], [147, 39], 0],
    [0, 3, [120, 27, 169, 49], [147, 39], 0],
    [1, 0, [119, 22, 168, 44], [146, 34], 0],
    [1, 1, [119, 23, 168, 46], [146, 35], 0],
    [1, 2, [119, 26, 168, 48], [146, 38], 0],
    [1, 3, [119, 23, 169, 46], [147, 35], 0],
    [2, 0, [121, 26, 171, 50], [149, 39], 0],
    [2, 1, [109, 31, 160, 60], [140, 45], 15],
    [2, 2, [116, 31, 165, 56], [145, 44], 10],
    [2, 3, [116, 26, 167, 53], [145, 40], 10],
    [3, 0, [111, 19, 162, 43], [139, 31], 5],
    [3, 1, [98, 34, 150, 63], [128, 47], 15],
    [3, 2, [155, 110, 205, 145], [184, 130], -15],
    [3, 3, [224, 173, 262, 219], None, 0],
]
allowed = np.zeros((before.height, before.width), dtype=bool)
changed_per_cap = []
for row, column, box, centre, angle in caps:
    ox, oy = column * 360 + 4, row * 264 + 4
    left, top, right, bottom = box
    region = (ox + left, oy + top, ox + right, oy + bottom)
    patch = np.asarray(before.crop(region)).copy()
    rgb = patch[:, :, :3].astype(float)
    spill = ((rgb[:, :, 0] > 10) & (rgb[:, :, 0] > rgb[:, :, 1] * 1.35)
             & (rgb[:, :, 0] > rgb[:, :, 2] * 1.4)
             & (rgb[:, :, 0] - rgb[:, :, 1] > (rgb[:, :, 1] - rgb[:, :, 2]) * 2.2)
             & (patch[:, :, 3] > 0))
    # Restore the nearest surviving local cap/contour pixels where the original generated red streak obscured them.
    nearest = distance_transform_edt(spill, return_distances=False, return_indices=True)
    clean_rgb = patch[nearest[0], nearest[1], :3]
    patch[:, :, :3][spill] = clean_rgb[spill]
    after.paste(Image.fromarray(patch), region[:2])
    allowed[oy + top:oy + bottom, ox + left:ox + right] |= spill
    if centre is not None:
        badge = star.resize((5, 5), Image.Resampling.NEAREST).rotate(angle, expand=True, resample=Image.Resampling.NEAREST)
        x, y = ox + centre[0] - badge.width // 2, oy + centre[1] - badge.height // 2
        mask = badge.getchannel('A')
        after.paste(badge, (x, y), mask)
        allowed[y:y + badge.height, x:x + badge.width] |= np.asarray(mask) > 0
    changed_per_cap.append({'cell': [row, column], 'capBox': box, 'starCentre': centre, 'angle': angle, 'removedSpillPixels': int(spill.sum())})

after.putalpha(before.getchannel('A'))
changed = np.any(np.asarray(before) != np.asarray(after), axis=2)
assert not (changed & ~allowed).any(), 'Changed actor pixels outside cap correction masks'
assert before.getchannel('A').tobytes() == after.getchannel('A').tobytes()
output = ROOT / data['output']
original_hash = sha256((HERE / data['baseAtlas']).read_bytes()).hexdigest()
assert sha256(output.read_bytes()).hexdigest() in (original_hash, data.get('outputSha256')), 'Atlas changed externally; review before overwriting'
after.save(output, lossless=True, exact=True, method=6)
assert Image.open(output).convert('RGBA').tobytes() == after.tobytes()
data['caps'] = changed_per_cap
data['sourceSha256'] = sha256((HERE / data['source']).read_bytes()).hexdigest()
data['baseSha256'] = original_hash
data['outputSha256'] = sha256(output.read_bytes()).hexdigest()
data['changedPixels'] = int(changed.sum())
data['alphaUnchanged'] = True
(HERE / 'generation.json').write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print('Changed cap pixels:', int(changed.sum()), 'spill removed:', sum(c['removedSpillPixels'] for c in changed_per_cap))
