"""Fit the generated shattered mortar to its physical footprint and fixed ground anchor."""
from pathlib import Path
from hashlib import sha256
import json
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[5]
data = json.loads((HERE / 'generation.json').read_text(encoding='utf-8'))
source = Image.open(HERE / data['source']).convert('RGBA')
source.putalpha(source.getchannel('A').point(lambda a: 255 if a >= 190 else 0))
box = source.getchannel('A').getbbox()
assert box
art = source.crop(box)
left, top, right, bottom = data['contentBox']
scale = min((right - left) / art.width, (bottom - top) / art.height)
art = art.resize((round(art.width * scale), round(art.height * scale)), Image.Resampling.NEAREST)
x = data['ground'][0] - art.width // 2
y = data['ground'][1] - art.height
assert left <= x and top <= y and x + art.width <= right and y + art.height <= bottom
output = Image.new('RGBA', tuple(data['size']))
output.paste(art, (x, y))
path = ROOT / data['output']
output.save(path, lossless=True, exact=True, method=6)
with Image.open(path) as check:
    assert check.size == tuple(data['size'])
    assert check.convert('RGBA').tobytes() == output.tobytes()
    assert check.getchannel('A').getbbox()[3] == data['ground'][1]
data['sourceBounds'] = list(box)
data['placements'] = [x, y, x + art.width, y + art.height]
data['sha256'] = {name: sha256((HERE / name).read_bytes()).hexdigest() for name in [data['source'], *data['references']]}
data['outputSha256'] = sha256(path.read_bytes()).hexdigest()
(HERE / 'generation.json').write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print('Wreck:', output.size, 'visible bounds:', data['placements'], 'ground:', data['ground'])
