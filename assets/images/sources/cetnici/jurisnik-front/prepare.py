"""Pack the trial's measured poses at one physical scale with transparent gutters."""
from pathlib import Path
from hashlib import sha256
import json
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
data = json.loads((HERE / 'generation.json').read_text(encoding='utf-8'))
image = Image.open(HERE / data['source']).convert('RGBA')
image.putalpha(image.getchannel('A').point(lambda a: 255 if a >= 128 else 0))
width, height = data['cell']
gutter = data['gutter']
ax, ay = data['anchor']
scale = data['standingPixels'] / data['sourceStandingPixels']
atlas = Image.new('RGBA', (4 * (width + 2 * gutter), 5 * (height + 2 * gutter)))
for row, order in enumerate(data['orders']):
    for column, index in enumerate(order):
        left, right = data['cuts']['x'][index:index + 2]
        top, bottom = data['cuts']['y'][row:row + 2]
        frame = image.crop((left, top, right, bottom))
        x0, y0, x1, y1 = frame.getbbox()
        frame = frame.crop((x0, y0, x1, y1))
        frame = frame.resize((round(frame.width * scale), round(frame.height * scale)), Image.Resampling.NEAREST)
        x = ax + round((left + x0 - data['hips'][row][index]) * scale)
        y = ay - frame.height
        assert 0 <= x <= width - frame.width and 0 <= y <= height - frame.height, (row, column, x, y)
        atlas.paste(frame, (column * (width + 2 * gutter) + gutter + x,
                           row * (height + 2 * gutter) + gutter + y))
atlas.paste((0, 0, 0, 0), (0, 0, *atlas.size), atlas.getchannel('A').point(lambda a: 255 if a == 0 else 0))
destination = ROOT / data['output']
atlas.save(destination, lossless=True, exact=True, method=6)
data['sha256'] = {data['source']: sha256((HERE / data['source']).read_bytes()).hexdigest(),
                  data['output']: sha256(destination.read_bytes()).hexdigest()}
(HERE / 'generation.json').write_text(json.dumps(data, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
print(f'Packed {atlas.size}: {destination.name}')
