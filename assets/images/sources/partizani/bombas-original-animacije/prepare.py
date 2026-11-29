"""Prepare the approved original's action drawings without changing physics or Bombas2."""
from pathlib import Path
from runpy import run_path
from hashlib import sha256
import json
import numpy as np
from scipy.ndimage import label
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
data = json.loads((HERE / 'generation.json').read_text(encoding='utf-8'))
source = Image.open(HERE / data['source']).convert('RGBA')
W = H = 256
G = 4
atlas = Image.new('RGBA', (8 * (W + 2 * G), 3 * (H + 2 * G)))
measurements = {}

def cell(row, col):
    image = source.crop((col * 256, row * 256, (col + 1) * 256, (row + 1) * 256))
    a = np.array(image)
    labs, _ = label(a[:, :, 3] >= 128)
    counts = np.bincount(labs.ravel())
    keep = counts >= 12
    keep[0] = False
    a[:, :, 3] = np.where(keep[labs], 255, 0)
    return Image.fromarray(a)

def put(image, row, col, scale, offset):
    b = image.getbbox()
    frame = image.crop(b)
    frame = frame.resize((round(frame.width * scale), round(frame.height * scale)), Image.Resampling.NEAREST)
    x, y = round(offset + b[0] * scale), 213 - frame.height
    assert min(x, y) >= 4 and x + frame.width <= 252, (row, col, x, y, frame.size)
    atlas.paste(frame, (col * 264 + G + x, row * 264 + G + y))
    measurements[f'{row},{col}'] = [x, y, x + frame.width, 213]

scale = 180 / 226
for row in range(4):
    for col in range(4):
        image = cell(row, col)
        dest = (0, col) if row == 0 else (1, (row - 1) * 4 + col) if row < 3 else (0, col + 4)
        offset = 128 - 128 * scale
        if row == 3:
            b = image.getbbox()
            offset = (W - round((b[2] - b[0]) * scale)) / 2 - b[0] * scale
        put(image, *dest, scale, offset)

hx, hy = data['sourceReleaseHand']
scale = (213 - data['releaseHand'][1]) / (data['sourceThrowFeet'] - hy)
offset = data['releaseHand'][0] - hx * scale
for i in range(8):
    put(cell(4 + i // 4, i % 4), 2, i, scale, offset)

# Idle poses stay whole: copying horizontal strips would cut across the raised rifle and arms.
first = atlas.crop((G, G, G + W, G + H))
# Begin and end the throw in the same ready pose, including the next grenade.
for col in (0, 7):
    atlas.paste(first, (col * 264 + G, 2 * 264 + G))
    measurements[f'2,{col}'] = measurements['0,0']
atlas.paste((0, 0, 0, 0), (0, 0, *atlas.size), atlas.getchannel('A').point(lambda a: 255 if a == 0 else 0))
output = ROOT / data['output']
atlas.save(output, lossless=True, exact=True, method=6)
data['bounds'] = measurements
data['sha256'] = {p: sha256((ROOT / p).read_bytes()).hexdigest() for p in (data['reference'], data['output'])}
data['sha256'][data['source']] = sha256((HERE / data['source']).read_bytes()).hexdigest()
(HERE / 'generation.json').write_text(json.dumps(data, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
print('Prepared', atlas.size, output.name)

# Keep the owner-requested unmarked profile cap when the action atlas is rebuilt.
run_path(str(HERE.parent / 'grenadier-cap-cleanup' / 'prepare.py'), run_name='__main__')
