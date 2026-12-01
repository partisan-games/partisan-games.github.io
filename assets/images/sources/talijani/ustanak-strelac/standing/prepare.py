"""Register standing supplements without changing the approved kneeling/walking atlases."""
from pathlib import Path
from hashlib import sha256
import json
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[5]
data = json.loads((HERE / 'generation.json').read_text(encoding='utf-8'))
source = Image.open(HERE / data['source']).convert('RGBA')
source.putalpha(source.getchannel('A').point(lambda a: 255 if a >= 190 else 0))
reference_path = ROOT / 'assets/images/game-ready/vojnici/italijanski-strelac-hod.webp'
reference = Image.open(reference_path).convert('RGBA').crop((1348, 4, 1788, 404))
target = reference.getchannel('A').getbbox()

def foot_center(image):
    box = image.getchannel('A').getbbox()
    feet = image.getchannel('A').crop((0, box[3] - 8, image.width, box[3])).getbbox()
    return (feet[0] + feet[2]) / 2

foot = foot_center(reference)
width, height = data['cell']
gutter = data['gutter']
pitch_x, pitch_y = width + gutter * 2, height + gutter * 2
data['placements'] = {}
data['muzzles'] = {'side': [270, 100], 'front': [125, 112]}
for row, view in enumerate(['side', 'front']):
    poses = []
    placements = []
    for column in range(3):
        frame = source.crop((column * source.width // 3, row * source.height // 2,
                             (column + 1) * source.width // 3, (row + 1) * source.height // 2))
        box = frame.getchannel('A').getbbox()
        if column == 0:
            scale = (target[3] - target[1]) / (box[3] - box[1])
        center = foot_center(frame)
        pose = frame.crop(box)
        pose = pose.resize((round(pose.width * scale), round(pose.height * scale)), Image.Resampling.NEAREST)
        x = round(foot - (center - box[0]) * scale)
        y = target[3] - pose.height
        assert 0 <= x and x + pose.width <= width and 0 <= y and y + pose.height <= height
        poses.append((pose, x, y))
        placements.append([x, y, x + pose.width, y + pose.height])
    atlas = Image.new('RGBA', (4 * pitch_x, 2 * pitch_y))
    # A stable single idle cel; aim, recoil, recovery, aim use separately drawn poses.
    for atlas_row, order in enumerate([[0, 0, 0, 0], [1, 2, 1, 1]]):
        for column, index in enumerate(order):
            pose, x, y = poses[index]
            atlas.paste(pose, (column * pitch_x + gutter + x, atlas_row * pitch_y + gutter + y))
    output = ROOT / data['outputs'][view]
    atlas.save(output, lossless=True, exact=True, method=6)
    with Image.open(output) as check:
        assert check.convert('RGBA').tobytes() == atlas.tobytes()
    alpha = atlas.getchannel('A')
    for column in range(4):
        for atlas_row in range(2):
            x0, y0 = column * pitch_x, atlas_row * pitch_y
            assert not alpha.crop((x0, y0, x0 + pitch_x, y0 + gutter)).getbbox()
            assert not alpha.crop((x0, y0 + height + gutter, x0 + pitch_x, y0 + pitch_y)).getbbox()
            assert not alpha.crop((x0, y0, x0 + gutter, y0 + pitch_y)).getbbox()
            assert not alpha.crop((x0 + width + gutter, y0, x0 + pitch_x, y0 + pitch_y)).getbbox()
    data['placements'][view] = placements
    print(view, placements)
data['sha256'] = {name: sha256((ROOT / name).read_bytes()).hexdigest()
                  for name in [*data['outputs'].values(), reference_path.relative_to(ROOT).as_posix()]}
data['sourceSha256'] = sha256((HERE / data['source']).read_bytes()).hexdigest()
(HERE / 'generation.json').write_text(json.dumps(data, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
