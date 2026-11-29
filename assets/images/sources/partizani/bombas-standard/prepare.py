"""Register real drawings to the original body and release point, without changing gameplay."""
from pathlib import Path
from hashlib import sha256
import json
from PIL import Image
import numpy as np
from scipy.ndimage import label

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
data = json.loads((HERE / 'generation.json').read_text(encoding='utf-8'))
W = H = 256
G = 4
atlas = Image.new('RGBA', (8 * (W + 2 * G), 3 * (H + 2 * G)))
bounds = {}

def clean(im):
    a = np.array(im.convert('RGBA'))
    labs, _ = label(a[:, :, 3] >= 128)
    counts = np.bincount(labs.ravel())
    keep = counts >= 12
    keep[0] = False
    a[:, :, 3] = np.where(keep[labs], 255, 0)
    return Image.fromarray(a)

def put(cell, row, col, scale, offset_x, feet=213):
    b = cell.getbbox()
    frame = cell.crop(b)
    frame = frame.resize((round(frame.width * scale), round(frame.height * scale)), Image.Resampling.NEAREST)
    x, y = round(offset_x + b[0] * scale), feet - frame.height
    assert x >= 4 and y >= 4 and x + frame.width <= W - 4, (row, col, x, y, frame.size)
    atlas.paste(frame, (col * (W + 2 * G) + G + x, row * (H + 2 * G) + G + y))
    bounds[f'{row},{col}'] = [x, y, x + frame.width, feet]

im = Image.open(HERE / data['source']).convert('RGBA')
scale = 180 / 214
for row in range(4):
    cuts = [0, 260, 505, 738, 1024] if row == 3 else [0, 256, 512, 768, 1024]
    for col in range(4):
        cell = clean(im.crop((cuts[col], row * 256, cuts[col + 1], (row + 1) * 256)))
        dest = (0, col) if row == 0 else (1, (row - 1) * 4 + col) if row < 3 else (0, col + 4)
        # Preserve a common body centre; long fallen poses need room on both sides.
        offset = 128 - 128 * scale if row != 3 else (256 - round((cell.getbbox()[2] - cell.getbbox()[0]) * scale)) / 2 - cell.getbbox()[0] * scale
        put(cell, *dest, scale, offset)

im = Image.open(HERE / data['throwSource']).convert('RGBA')
# Native empty-hand point (294,68) and boot line418 are measured in its source cell.
scale = (213 - data['releaseHand'][1]) / (418 - 68)
offset = data['releaseHand'][0] - 294 * scale
for i in range(8):
    row, col = divmod(i, 4)
    cell = clean(im.crop((col * im.width // 4, row * im.height // 2,
                          (col + 1) * im.width // 4, (row + 1) * im.height // 2)))
    put(cell, 2, i, scale, offset)

# Cap/face and planted boots stay steady; the independently drawn chest/hands retain breathing.
first = atlas.crop((G, G, G + W, G + H))
for col in range(1, 4):
    for top, bottom in ((0, 80), (190, H)):
        atlas.paste(first.crop((0, top, W, bottom)), (col * (W + 2 * G) + G, G + top))
atlas.paste((0, 0, 0, 0), (0, 0, *atlas.size), atlas.getchannel('A').point(lambda a: 255 if a == 0 else 0))
output = ROOT / data['output']
atlas.save(output, lossless=True, exact=True, method=6)
data['bounds'] = bounds
data['sha256'] = {p: sha256((ROOT / p).read_bytes()).hexdigest() for p in (data['reference'], data['referenceThrow'], data['output'])}
for p in ('poses.png', 'throw.png', 'throw-alpha.png'):
    data['sha256'][p] = sha256((HERE / p).read_bytes()).hexdigest()
(HERE / 'generation.json').write_text(json.dumps(data, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
print('Prepared', atlas.size, output.name)
