"""Prepare measured new side poses; the accepted frontal atlas and shared walk stay untouched."""
from pathlib import Path
from hashlib import sha256
import json
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
data = json.loads((HERE / 'generation.json').read_text(encoding='utf-8-sig'))
source = Image.open(HERE / data['source']).convert('RGBA')
source.putalpha(source.getchannel('A').point(lambda a: 255 if a >= 128 else 0))
width, height = data['cell']
gutter = data['gutter']
ax, ay = data['anchor']
scale = data['standingPixels'] / data['sourceStandingPixels']
atlas = Image.new('RGBA', (4 * (width + 2 * gutter), 4 * (height + 2 * gutter)))
for row in range(4):
    for col in range(4):
        left, right = data['cuts']['xByRow'][row][col:col+2]
        top, bottom = data['cuts']['y'][row:row+2]
        frame = source.crop((left, top, right, bottom))
        box = frame.getbbox()
        assert box is not None, (row, col)
        frame = frame.crop(box)
        frame = frame.resize((round(frame.width * scale), round(frame.height * scale)), Image.Resampling.NEAREST)
        x = ax + round((box[0] - data['roots'][row][col]) * scale)
        y = ay - frame.height
        assert 0 <= x and 0 <= y and x + frame.width <= width and y + frame.height <= height, (row, col, x, y)
        atlas.paste(frame, (col * (width + 2 * gutter) + gutter + x, row * (height + 2 * gutter) + gutter + y))
destination = ROOT / data['output']
atlas.save(destination, lossless=True, exact=True, method=6)
data['sha256'] = {data['source']: sha256((HERE / data['source']).read_bytes()).hexdigest(), data['output']: sha256(destination.read_bytes()).hexdigest()}
(HERE / 'generation.json').write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(atlas.size, destination.name)
