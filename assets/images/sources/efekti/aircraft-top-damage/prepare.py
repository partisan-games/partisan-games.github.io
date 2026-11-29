"""Pack the three painted damage decals without editing the original aircraft."""
from pathlib import Path
from hashlib import sha256
import json
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
path = HERE / 'generation.json'
data = json.loads(path.read_text(encoding='utf-8'))
source = Image.open(HERE / 'decals.png').convert('RGBA')
width, height = source.size
size, gutter = 256, 4
atlas = Image.new('RGBA', (3 * (size + 2 * gutter), size + 2 * gutter))
for i in range(3):
    frame = source.crop((round(i * width / 3), 0, round((i + 1) * width / 3), height))
    frame = frame.resize((size, size), Image.Resampling.NEAREST)
    atlas.paste(frame, (i * (size + 2 * gutter) + gutter, gutter))
output = ROOT / data['output']
atlas.save(output, lossless=True, exact=True, method=6)
data['sha256'] = {'decals.png': sha256((HERE / 'decals.png').read_bytes()).hexdigest(),
                  data['output']: sha256(output.read_bytes()).hexdigest()}
data['cell'] = [size, size]
data['gutter'] = gutter
path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(output.name, atlas.size, output.stat().st_size)
