"""Register four newly drawn quiet idle poses, then apply reviewed front-cap insignia."""
from pathlib import Path
from hashlib import sha256
from runpy import run_path
import json
import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
data = json.loads((HERE / 'generation.json').read_text(encoding='utf-8'))
badge_root = HERE.parent / 'cap-stars'
badge_data = json.loads((badge_root / 'generation.json').read_text(encoding='utf-8'))
marks_path = badge_root / 'marks.json'
records = json.loads(marks_path.read_text())
record = next(item for item in records if item['name'] == 'kurir')
before = Image.open(HERE / data['baseAtlas']).convert('RGBA')
source = Image.open(HERE / data['source']).convert('RGBA')
reference = Image.open(HERE / data['reference']).convert('RGBA')
base_hash = sha256((HERE / data['baseAtlas']).read_bytes()).hexdigest()
target = ROOT / data['runtimeOutput']
current_hash = sha256(target.read_bytes()).hexdigest()
previous = badge_data['outputs'][record['src']]['sha256']
assert current_hash in (base_hash, previous, data.get('outputSha256')), 'Courier changed externally; review before overwriting'

def measure(image):
    alpha = image.getchannel('A').point(lambda a: 255 if a >= 128 else 0)
    image.putalpha(alpha)
    box = alpha.getbbox()
    band = alpha.crop((0, box[3] - 8, image.width, box[3])).getbbox()
    return box, (band[0] + band[2]) / 2

target_box, target_feet = measure(reference)
cells = [source.crop((i * source.width // 4, 0, (i + 1) * source.width // 4, source.height)) for i in range(4)]
first, _ = measure(cells[0])
scale = (target_box[3] - target_box[1]) / (first[3] - first[1])
atlas = before.copy()
placements = []
for i, cell in enumerate(cells):
    box, foot = measure(cell)
    pose = cell.crop(box)
    pose = pose.resize((round(pose.width * scale), round(pose.height * scale)), Image.Resampling.NEAREST)
    x = round(target_feet - (foot - box[0]) * scale)
    y = target_box[3] - pose.height
    assert 0 <= x and 0 <= y and x + pose.width < 288 and y + pose.height <= 256
    ox, oy = i * 296 + 4, 3 * 264 + 4
    atlas.paste((0, 0, 0, 0), (ox, oy, ox + 288, oy + 256))
    atlas.paste(pose, (ox + x, oy + y))
    placements.append([x, y, x + pose.width, y + pose.height])

old, new = np.asarray(before), np.asarray(atlas)
assert np.array_equal(old[:3 * 264], new[:3 * 264])
assert np.array_equal(old[4 * 264:], new[4 * 264:]), 'Changed another action row'
registered = HERE / data['output']
atlas.save(registered, lossless=True, exact=True, method=6)
registered_hash = sha256(registered.read_bytes()).hexdigest()
record['backup'] = '../courier-idle/registered-base.webp'
record['baseSha256'] = registered_hash
record['marks'] = [mark for mark in record['marks'] if mark['cell'][0] != 3]
for col in range(4):
    record['marks'].append({'cell': [3, col], 'at': [col * 296 + 4 + 143, 3 * 264 + 4 + 64],
                            'size': 5, 'angle': 0, 'badge': '../bearer-cap-cleanup/star.png',
                            'review': 'Fixed front-panel centre in all four newly drawn idle poses; five-point authored star.'})
record['review'] = 'New four-pose quiet idle with fixed head/cap placement and a small sharp star; other action placements retained.'
marks_path.write_text(json.dumps(records, indent=2) + '\n')
target.write_bytes(registered.read_bytes())
data['placements'] = placements
data['scale'] = scale
data['sourceSha256'] = sha256((HERE / data['source']).read_bytes()).hexdigest()
data['baseSha256'] = base_hash
data['outputSha256'] = registered_hash
(HERE / 'generation.json').write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
run_path(str(badge_root / 'prepare.py'), run_name='__main__')
finished = Image.open(target).convert('RGBA')
frames = [finished.crop((col * 296 + 4, 3 * 264 + 4, col * 296 + 292, 3 * 264 + 260)) for col in range(4)]
hashes = [sha256(frame.tobytes()).hexdigest() for frame in frames]
assert len(set(hashes)) == 4, 'Idle must contain four actual drawings, not duplicate alternating poses'
badges = []
for frame in frames:
    pixels = np.asarray(frame.crop((139, 60, 148, 69))).astype(float)
    red = (pixels[:, :, 0] > 170) & (pixels[:, :, 0] > pixels[:, :, 1] * 2) & (pixels[:, :, 0] > pixels[:, :, 2] * 2)
    badges.append(red & (pixels[:, :, 3] >= 128))
assert badges[0].sum() == 12 and all(np.array_equal(badges[0], badge) for badge in badges[1:]), 'Idle star moved or was clipped'
data['idleFrameSha256'] = hashes
data['star'] = {'centre': [143, 64], 'size': [5, 5], 'sameMaskInAllFrames': True}
(HERE / 'generation.json').write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print('Prepared four distinct whole idle poses at', placements)
