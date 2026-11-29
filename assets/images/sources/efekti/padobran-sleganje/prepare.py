"""Register drawn canvas folds; use the exact accepted airborne dome as the first pose."""
from pathlib import Path
from hashlib import sha256
import json
import numpy as np
from scipy.ndimage import label
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
data = json.loads((HERE / 'generation.json').read_text(encoding='utf-8'))
source = Image.open(HERE / 'poses.png').convert('RGBA')
atlas = Image.new('RGBA', (1696, 264))
for col in range(4):
    if col == 0:
        image = Image.open(HERE / 'kupola-uzor.png').convert('RGBA')
    else:
        image = source.crop((data['cuts'][col], 0, data['cuts'][col + 1], source.height))
    a = np.array(image)
    labs, _ = label(a[:, :, 3] >= 128)
    counts = np.bincount(labs.ravel())
    keep = counts >= 16
    keep[0] = False
    a[:, :, 3] = np.where(keep[labs], 255, 0)
    image = Image.fromarray(a)
    image = image.crop(image.getbbox()).resize(tuple(data['visibleSizes'][col]), Image.Resampling.NEAREST)
    atlas.paste(image, (col * 424 + 4 + (416 - image.width) // 2, 4 + 232 - image.height))
atlas.paste((0, 0, 0, 0), (0, 0, *atlas.size), atlas.getchannel('A').point(lambda a: 255 if a == 0 else 0))
output = ROOT / data['output']
atlas.save(output, lossless=True, exact=True, method=6)
data['sha256'] = {p: sha256((HERE / p).read_bytes()).hexdigest() for p in ('poses.png', 'kupola-uzor.png')}
data['sha256'][data['output']] = sha256(output.read_bytes()).hexdigest()
(HERE / 'generation.json').write_text(json.dumps(data, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
print('Prepared', atlas.size)
