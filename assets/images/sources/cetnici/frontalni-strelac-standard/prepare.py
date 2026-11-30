"""Pack measured soldier clips with one scale and transparent cell gutters."""
from pathlib import Path
from hashlib import sha256
import argparse
import json
from PIL import Image

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('source', nargs='?', type=Path, default=Path(__file__).resolve().parent)
HERE = parser.parse_args().source.resolve()
ROOT = HERE.parents[4]
data = json.loads((HERE / 'generation.json').read_text(encoding='utf-8'))
image = Image.open(HERE / data['source']).convert('RGBA')
image.putalpha(image.getchannel('A').point(lambda a: 255 if a >= data['alphaThreshold'] else 0))
width, height = data['cell']
gutter = data['gutter']
scale = data['standingPixels'] / data['sourceStandingPixels']
row_count = data.get('rowCount', 6)
atlas = Image.new('RGBA', (4 * (width + 2 * gutter), row_count * (height + 2 * gutter)))
for row in range(row_count):
    cuts = data['rowCuts'].get(str(row), data['cuts']['x'])
    for column in range(4):
        left, right = cuts[column:column + 2]
        top, bottom = data['cuts']['y'][row:row + 2]
        frame = image.crop((left, top, right, bottom))
        x0, y0, x1, y1 = frame.getbbox()
        frame = frame.crop((x0, y0, x1, y1))
        size = (round(frame.width * scale), data['standingPixels'] if row == 0 and data.get('forceIdleHeight', True) else round(frame.height * scale))
        frame = frame.resize(size, Image.Resampling.NEAREST)
        x = data['anchor'][0] + round((left + x0 - data['hips'][row][column]) * scale)
        y = data['anchor'][1] - frame.height
        assert 0 <= x <= width - frame.width and 0 <= y <= height - frame.height, (row, column, x, y)
        atlas.paste(frame, (column * (width + 2 * gutter) + gutter + x,
                           row * (height + 2 * gutter) + gutter + y))
# Keep the cap/face and planted boots steady; breathing remains in the separately drawn chest and hands.
first = atlas.crop((gutter, gutter, gutter + width, gutter + height))
for column in range(1, 4) if data.get('stabilizeIdleBands', True) else ():
    for top, bottom in ((0, 50), (160, height)):
        atlas.paste(first.crop((0, top, width, bottom)),
                    (column * (width + 2 * gutter) + gutter, gutter + top))
atlas.paste((0, 0, 0, 0), (0, 0, *atlas.size), atlas.getchannel('A').point(lambda a: 255 if a == 0 else 0))
destination = ROOT / data['output']
atlas.save(destination, lossless=True, exact=True, method=6)
assert Image.open(destination).convert('RGBA').tobytes() == atlas.tobytes()
for row in range(row_count):
    for column in range(4):
        cell = atlas.crop((column * (width + 2 * gutter), row * (height + 2 * gutter),
                           (column + 1) * (width + 2 * gutter), (row + 1) * (height + 2 * gutter)))
        for edge in [(0, 0, cell.width, gutter), (0, cell.height - gutter, cell.width, cell.height),
                     (0, 0, gutter, cell.height), (cell.width - gutter, 0, cell.width, cell.height)]:
            assert cell.crop(edge).getchannel('A').getbbox() is None
data['sha256'] = {data['source']: sha256((HERE / data['source']).read_bytes()).hexdigest(),
                  data['output']: sha256(destination.read_bytes()).hexdigest()}
(HERE / 'generation.json').write_text(json.dumps(data, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
print(f'Packed {atlas.size}: {destination.name}')
