"""Prepare a single comparison pose; never replace runtime actors."""
from pathlib import Path
from hashlib import sha256
import json
import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
data = json.loads((HERE / 'generation.json').read_text(encoding='utf-8'))
im = Image.open(HERE / data['source']).convert('RGBA')
a = np.array(im)
a[a[:, :, 3] < 128] = 0
a[a[:, :, 3] >= 128, 3] = 255
im = Image.fromarray(a)
frame = im.crop(im.getbbox())
frame = frame.resize((round(frame.width * 180 / frame.height), 180), Image.Resampling.NEAREST)
output = ROOT / data['output']
frame.save(output, lossless=True, exact=True, method=6)
old = Image.open(HERE / data['reference']).convert('RGBA')
old = old.crop(old.getbbox())
old = old.resize((round(old.width * 180 / old.height), 180), Image.Resampling.NEAREST)
preview = Image.new('RGB', (520, 360), (119, 117, 104))
draw = ImageDraw.Draw(preview)
for x, image, title in ((20, old, 'ORIGINAL'), (280, frame, 'PROBA')):
    preview.paste(image, (x + (220 - image.width) // 2, 40), image)
    draw.text((x + 70, 15), title, fill=(245, 240, 223))
    small = image.resize((round(image.width * 70 / 180), 70), Image.Resampling.NEAREST)
    preview.paste(small, (x + (220 - small.width) // 2, 260), small)
preview.save(HERE / data['comparison'])
data['sha256'] = {p: sha256((HERE / p).read_bytes()).hexdigest() for p in (data['source'], data['reference'])}
data['sha256'][data['output']] = sha256(output.read_bytes()).hexdigest()
(HERE / 'generation.json').write_text(json.dumps(data, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
print('Trial prepared:', frame.size, '; runtime unchanged.')
