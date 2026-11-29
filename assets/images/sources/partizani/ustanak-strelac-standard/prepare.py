"""Register approved combat poses and generated actions; no procedural drawing."""
from pathlib import Path
from hashlib import sha256
import json
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
data = json.loads((HERE / 'generation.json').read_text(encoding='utf-8'))
source = Image.open(HERE / 'poses.png').convert('RGBA')
base = Image.open(ROOT / data['reference']).convert('RGBA')
W, H, G = 256, 224, 4
atlas = Image.new('RGBA', (8 * (W + 2 * G), 5 * (H + 2 * G)))
measurements = {}

def clean(im):
    im.putalpha(im.getchannel('A').point(lambda a: 255 if a >= 128 else 0))
    return im

def put(im, row, col, scale, hip, target_height=None):
    im = clean(im)
    box = im.getbbox()
    im = im.crop(box)
    im = im.resize((round(im.width * scale), target_height or round(im.height * scale)), Image.Resampling.NEAREST)
    x = max(8, round(75 + (box[0] - hip) * scale))
    y = 196 - im.height
    assert x + im.width <= W - 4 and y >= 4, (row, col, x, y, im.size)
    atlas.paste(im, (col * (W + 2 * G) + G + x, row * (H + 2 * G) + G + y))
    measurements[f'{row},{col}'] = [x, y, x + im.width, 196]

for row in range(2):
    for col in range(4):
        cell = base.crop((col * base.width // 4, row * base.height // 2,
                          (col + 1) * base.width // 4, (row + 1) * base.height // 2))
        put(cell, 0, col + row * 4, 140 / 255, 103)

# Measured cuts include every rifle and complete fallen figure, with no adjacent pose.
ys = [0, 260, 505, 750, 960, 1210, 1410, 1659]
cuts = {0: [0, 237, 477, 730, 948], 5: [0, 232, 449, 675, 948], 6: [0, 225, 435, 670, 948]}
hips = [[67, 307, 550, 795], [73, 320, 568, 797], [76, 319, 564, 799],
        [74, 318, 562, 800], [77, 321, 566, 800], [76, 302, 540, 815], [74, 306, 533, 810]]
for row in range(7):
    xs = cuts.get(row, [0, 237, 474, 711, 948])
    for col in range(4):
        dest = ((1, col) if row == 0 else (2, col + (row - 1) * 4) if row in (1, 2)
                else (1, col + 4) if row == 3 else (4, col) if row == 4
                else (3, col) if row == 5 else (3, col + 4))
        scale = 180 / 232
        cell = source.crop((xs[col], ys[row], xs[col + 1], ys[row + 1]))
        put(cell, *dest, scale, hips[row][col] - xs[col])

# The rise starts with the exact approved idle pose, not a second interpretation of it.
atlas.paste(atlas.crop((G, G, G + W, G + H)), (G, H + 3 * G))
measurements['1,0'] = measurements['0,0']
atlas.paste((0, 0, 0, 0), (0, 0, *atlas.size), atlas.getchannel('A').point(lambda a: 255 if a == 0 else 0))
output = ROOT / data['output']
atlas.save(output, lossless=True, exact=True, method=6)
data['bounds'] = measurements
data['sha256'] = {p: sha256((ROOT / p).read_bytes()).hexdigest() for p in (data['reference'], data['output'])}
data['sha256']['poses.png'] = sha256((HERE / 'poses.png').read_bytes()).hexdigest()
(HERE / 'generation.json').write_text(json.dumps(data, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
print(f'Packed {atlas.size}: {output.name}')
