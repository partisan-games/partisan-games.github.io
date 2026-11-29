"""Crop/register generated action drawings to the unchanged approved combat atlases."""
from pathlib import Path
from hashlib import sha256
import json
import numpy as np
from scipy.ndimage import label
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
data = json.loads((HERE / 'generation.json').read_text(encoding='utf-8'))
width, height = data['cell']
g = data['gutter']
for actor in data['actors']:
    image = Image.open(HERE / actor['source']).convert('RGBA')
    atlas = Image.new('RGBA', (4 * (width + 2 * g), 2 * (height + 2 * g)))
    measurements = {}
    frames = []
    for row in range(2):
        cells = []
        for col in range(4):
            xs, ys = actor['cuts'][row], actor['sourceRows']
            cell = image.crop((xs[col], ys[row], xs[col + 1], ys[row + 1]))
            pixels = np.array(cell)
            labs, _ = label(pixels[:, :, 3] >= 128)
            counts = np.bincount(labs.ravel())
            keep = counts >= 12
            keep[0] = False
            pixels[:, :, 3] = np.where(keep[labs], 255, 0)
            cell = Image.fromarray(pixels)
            cells.append(cell.crop(cell.getbbox()))
        frames.append(cells)
    scale = actor['targetHeight'] / frames[0][0].height
    for row, cells in enumerate(frames):
        for col, cell in enumerate(cells):
            cell = cell.resize((round(cell.width * scale), round(cell.height * scale)), Image.Resampling.NEAREST)
            x, y = (width - cell.width) // 2, 312 - cell.height
            assert x >= g and y >= g, (actor['key'], row, col, cell.size)
            atlas.paste(cell, (col * (width + 2 * g) + g + x, row * (height + 2 * g) + g + y))
            measurements[f'{row},{col}'] = [x, y, x + cell.width, 312]
    atlas.paste((0, 0, 0, 0), (0, 0, *atlas.size), atlas.getchannel('A').point(lambda a: 255 if a == 0 else 0))
    output = ROOT / actor['output']
    atlas.save(output, lossless=True, exact=True, method=6)
    actor['bounds'] = measurements
    b, r = measurements['0,0'], actor['referenceBounds']
    rw, rh = actor['referenceSize']
    actor['anchor'] = [(b[0] + b[2]) / 2 + rw / 2 - (r[0] + r[2]) / 2,
                       b[3] + rh * .965 - r[3]]
    actor['sha256'] = {p: sha256((ROOT / p).read_bytes()).hexdigest() for p in (actor['output'], actor['reference'])}
    actor['sha256'][actor['source']] = sha256((HERE / actor['source']).read_bytes()).hexdigest()
    print(actor['key'], atlas.size, 'hit bounds', b, 'anchor', actor['anchor'])
(HERE / 'generation.json').write_text(json.dumps(data, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
