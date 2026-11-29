"""Pack whole generated hit poses, retaining the reference's foot contact and scale."""
from pathlib import Path
from runpy import run_path
from hashlib import sha256
import json
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
data = json.loads((HERE / 'generation.json').read_text(encoding='utf-8'))
source = Image.open(HERE / data['source']).convert('RGBA')
reference = Image.open(HERE / data['reference']).convert('RGBA')

def measure(image):
    alpha = image.getchannel('A').point(lambda a: 255 if a >= 128 else 0)
    box = alpha.getbbox()
    feet = alpha.crop((0, box[3] - 10, image.width, box[3])).getbbox()
    return box, (feet[0] + feet[2]) / 2

target, target_x = measure(reference)
cells = [source.crop((i * source.width // 4, 0, (i + 1) * source.width // 4, source.height)) for i in range(4)]
first, _ = measure(cells[0])
scale = (target[3] - target[1]) / (first[3] - first[1])
atlas = Image.new('RGBA', (1056, 264))
placements = []
for i, image in enumerate(cells):
    box, foot_x = measure(image)
    pose = image.crop(box)
    pose = pose.resize((round(pose.width * scale), round(pose.height * scale)), Image.Resampling.NEAREST)
    x = round(target_x - (foot_x - box[0]) * scale)
    y = target[3] - pose.height
    assert x >= 0 and y >= 0 and x + pose.width <= 256 and y + pose.height <= 256
    atlas.paste(pose, (i * 264 + 4 + x, 4 + y))
    placements.append([x, y, x + pose.width, y + pose.height])
output = ROOT / data['output']
atlas.save(output, lossless=True, exact=True, method=6)
data['placements'] = placements
data['scale'] = scale
data['sha256'] = {name: sha256((HERE / name).read_bytes()).hexdigest() for name in [data['source'], data['reference']]}
data['sha256'].update({name: sha256((ROOT / name).read_bytes()).hexdigest() for name in [data['baseAtlas'], data['output']]})
(HERE / 'generation.json').write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

run_path(str(HERE.parent / 'grenadier-cap-cleanup' / 'prepare.py'), run_name='__main__')
