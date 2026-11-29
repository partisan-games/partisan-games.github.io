"""Register whole standing poses beside the unchanged approved partisan atlas."""
from pathlib import Path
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
    feet = alpha.crop((0, box[3] - 8, image.width, box[3])).getbbox()
    image.putalpha(alpha)
    return box, (feet[0] + feet[2]) / 2

target, foot = measure(reference)
cells = [source.crop((c * source.width // 4, r * source.height // 2,
                     (c + 1) * source.width // 4, (r + 1) * source.height // 2)) for r in range(2) for c in range(4)]
first, _ = measure(cells[0])
scale = (target[3] - target[1]) / (first[3] - first[1])
atlas = Image.new('RGBA', (1056, 464))
placements, muzzles = [], []
for i, image in enumerate(cells):
    box, center = measure(image)
    pose = image.crop(box)
    pose = pose.resize((round(pose.width * scale), round(pose.height * scale)), Image.Resampling.NEAREST)
    x = round(foot - (center - box[0]) * scale)
    y = target[3] - pose.height
    assert x >= 0 and y >= 0 and x + pose.width <= 256 and y + pose.height <= 224
    atlas.paste(pose, ((i % 4) * 264 + 4 + x, (i // 4) * 232 + 4 + y))
    placements.append([x, y, x + pose.width, y + pose.height])
    if i >= 4:
        edge = pose.getchannel('A').crop((pose.width - 2, 0, pose.width, pose.height)).getbbox()
        muzzles.append([x + pose.width - 1, y + (edge[1] + edge[3]) / 2])
output = ROOT / data['output']
atlas.save(output, lossless=True, exact=True, method=6)
data['placements'] = placements
data['muzzles'] = muzzles
data['scale'] = scale
data['sha256'] = {name: sha256((HERE / name).read_bytes()).hexdigest() for name in [data['source'], data['reference']]}
data['sha256'].update({name: sha256((ROOT / name).read_bytes()).hexdigest() for name in [data['baseAtlas'], data['output']]})
(HERE / 'generation.json').write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print('Muzzle positions:', muzzles)
