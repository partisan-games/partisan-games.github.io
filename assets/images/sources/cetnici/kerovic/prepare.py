"""Pack generated Kerović poses at one measured scale, preserving crisp pixels."""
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
for original, expected in data.get('approvedOriginal', {}).get('preserve', {}).items():
    assert sha256((ROOT / original).read_bytes()).hexdigest() == expected, f'Approved original changed: {original}'
width, height = data['cell']
gutter = data['gutter']
ax, ay = data['anchor']
hashes = {'reference.jpg': sha256((HERE / 'reference.jpg').read_bytes()).hexdigest()}
measurements = {}

for view, spec in data['sheets'].items():
    image = Image.open(HERE / spec['source']).convert('RGBA')
    # Generated background haze has very low alpha, outside the drawn figure.
    image.putalpha(image.getchannel('A').point(lambda a: 255 if a >= 128 else 0))
    scale = data['standingPixels'] / spec['sourceStandingPixels']
    atlas = Image.new('RGBA', (4 * (width + 2 * gutter), 6 * (height + 2 * gutter)))
    boxes = []
    for row in range(6):
        xs = spec.get('rowCuts', {}).get(str(row), spec['x'])
        for column in range(4):
            left, right = xs[column:column + 2]
            top, bottom = spec['y'][row:row + 2]
            frame = image.crop((left, top, right, bottom))
            box = frame.getbbox()
            assert box, (view, row, column, 'empty pose')
            x0, y0, x1, y1 = box
            frame = frame.crop(box)
            frame = frame.resize((round(frame.width * scale), round(frame.height * scale)), Image.Resampling.NEAREST)
            hip = spec['hips'][row][column]
            x = ax + round((left + x0 - hip) * scale)
            y = ay - frame.height - spec.get('lift', {}).get(str(row), [0] * 4)[column]
            assert 0 <= x <= width - frame.width and 0 <= y <= height - frame.height, (view, row, column, x, y)
            atlas.paste(frame, (column * (width + 2 * gutter) + gutter + x,
                               row * (height + 2 * gutter) + gutter + y))
            boxes.append({'row': row, 'column': column, 'sourceBox': [left + x0, top + y0, left + x1, top + y1],
                          'packedBox': [x, y, x + frame.width, y + frame.height]})
    # Canonical transparent RGB and fully empty gutters prevent sampling streaks.
    atlas.paste((0, 0, 0, 0), (0, 0, *atlas.size), atlas.getchannel('A').point(lambda a: 255 if a == 0 else 0))
    output = ROOT / spec['output']
    atlas.save(output, lossless=True, exact=True, method=6)
    assert Image.open(output).convert('RGBA').tobytes() == atlas.tobytes()
    for row in range(6):
        for column in range(4):
            cell = atlas.crop((column * (width + 2 * gutter), row * (height + 2 * gutter),
                               (column + 1) * (width + 2 * gutter), (row + 1) * (height + 2 * gutter)))
            for edge in [(0, 0, cell.width, gutter), (0, cell.height - gutter, cell.width, cell.height),
                         (0, 0, gutter, cell.height), (cell.width - gutter, 0, cell.width, cell.height)]:
                assert cell.crop(edge).getchannel('A').getbbox() is None
    hashes[spec['source']] = sha256((HERE / spec['source']).read_bytes()).hexdigest()
    hashes[spec['output']] = sha256(output.read_bytes()).hexdigest()
    measurements[view] = boxes
    print(f'{view}: {atlas.size}, scale={scale:.5f}, {output.stat().st_size} bytes; RGBA and gutters verified')

data['sha256'] = hashes
(HERE / 'generation.json').write_text(json.dumps(data, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
(HERE / 'measurements.json').write_text(json.dumps(measurements, indent=2) + '\n', encoding='utf-8')
