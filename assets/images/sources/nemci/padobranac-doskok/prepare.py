"""Register drawn landing poses to the existing 180px hanging man, keeping original assets."""
from pathlib import Path
from hashlib import sha256
import json
import numpy as np
from scipy.ndimage import label
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
data = json.loads((HERE / 'generation.json').read_text(encoding='utf-8'))
source = Image.open(HERE / data['source']).convert('RGBA')
W, H, G = 224, 208, 4
atlas = Image.new('RGBA', (8 * (W + 2 * G), 2 * (H + 2 * G)))
scale = 180 / data['sourceStandingPixels']
measurements = {}
for row in range(3):
    xs = data['cuts']['deadX'] if row == 2 else data['cuts']['x']
    ys = data['cuts']['y']
    for col in range(4):
        cell = source.crop((xs[col], ys[row], xs[col + 1], ys[row + 1]))
        a = np.array(cell)
        labs, _ = label(a[:, :, 3] >= 128)
        counts = np.bincount(labs.ravel())
        keep = counts >= 12
        keep[0] = False
        a[:, :, 3] = np.where(keep[labs], 255, 0)
        cell = Image.fromarray(a)
        cell = cell.crop(cell.getbbox())
        cell = cell.resize((round(cell.width * scale), round(cell.height * scale)), Image.Resampling.NEAREST)
        x, y = (W - cell.width) // 2, 196 - cell.height
        assert min(x, y) >= 4 and x + cell.width <= W - 4
        r, c = (0, row * 4 + col) if row < 2 else (1, col)
        atlas.paste(cell, (c * 232 + G + x, r * 216 + G + y))
        measurements[f'{r},{c}'] = [x, y, x + cell.width, 196]
# Exact same equipment, face and scale through the contact frame, before the new movement begins.
reference = Image.open(HERE / data['reference']).convert('RGBA')
atlas.paste((0, 0, 0, 0), (G, G, G + W, G + H))
atlas.paste(reference, (G + 60, G + 16))
measurements['0,0'] = [60, 16, 164, 196]
atlas.paste((0, 0, 0, 0), (0, 0, *atlas.size), atlas.getchannel('A').point(lambda a: 255 if a == 0 else 0))
output = ROOT / data['output']
atlas.save(output, lossless=True, exact=True, method=6)
data['bounds'] = measurements
data['sha256'] = {p: sha256((HERE / p).read_bytes()).hexdigest() for p in (data['reference'], data['source'])}
data['sha256'][data['output']] = sha256(output.read_bytes()).hexdigest()
(HERE / 'generation.json').write_text(json.dumps(data, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
print('Prepared', atlas.size, output.name)
