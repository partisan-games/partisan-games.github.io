"""Register the rise and walk to the approved kneeling rifleman's scale and feet, then align the rise cels to his
standing scale. Run after ../prepare.py, whose crouch atlas gives the rise its first cel."""
from pathlib import Path
import sys
from hashlib import sha256
import json
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from scale_alignment import align_rise  # noqa: E402

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[5]
data = json.loads((HERE / 'generation.json').read_text(encoding='utf-8'))
image = Image.open(HERE / data['source']).convert('RGBA')
image.putalpha(image.getchannel('A').point(lambda a: 255 if a >= 190 else 0))
width, height = data['cell']
gutter = data['gutter']
pitch_x, pitch_y = width + 2 * gutter, height + 2 * gutter
atlas = Image.new('RGBA', (8 * pitch_x, 2 * pitch_y))
for source_row in range(3):
    for column in range(4):
        left, right = data['cuts']['x'][column:column + 2]
        top, bottom = data['cuts']['y'][source_row:source_row + 2]
        frame = image.crop((left, top, right, bottom))
        x0, y0, x1, y1 = frame.getbbox()
        frame = frame.crop((x0, y0, x1, y1))
        frame = frame.resize((round(frame.width * data['scale']), round(frame.height * data['scale'])), Image.Resampling.NEAREST)
        x = data['targetHipX'] + round((left + x0 - data['hips'][source_row][column]) * data['scale'])
        y = data['anchor'][1] - frame.height
        assert 0 <= x <= width - frame.width and 0 <= y <= height - frame.height, (source_row, column, x, y)
        row, col = (0, column) if source_row == 0 else (1, (source_row - 1) * 4 + column)
        atlas.paste(frame, (col * pitch_x + gutter + x, row * pitch_y + gutter + y))
# The rise begins exactly in the approved kneeling pose and ends exactly in the standing idle.
old_path = ROOT / 'assets/images/game-ready/vojnici/italijanski-strelac-sprites.webp'
standing_path = ROOT / 'assets/images/game-ready/vojnici/italijanski-strelac-standing.webp'
with Image.open(old_path) as crouch, Image.open(standing_path) as standing:
    align_rise(atlas, crouch.convert('RGBA'), standing.convert('RGBA'))
output = ROOT / data['output']
atlas.save(output, lossless=True, exact=True, method=6)
data['sha256'] = {data['source']: sha256((HERE / data['source']).read_bytes()).hexdigest(),
                  data['output']: sha256(output.read_bytes()).hexdigest(),
                  old_path.relative_to(ROOT).as_posix(): sha256(old_path.read_bytes()).hexdigest(),
                  standing_path.relative_to(ROOT).as_posix(): sha256(standing_path.read_bytes()).hexdigest()}
(HERE / 'generation.json').write_text(json.dumps(data, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
print(f'Packed {atlas.size}, original combat atlas unchanged.')
