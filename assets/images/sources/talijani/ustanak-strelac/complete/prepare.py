"""Separate generated silhouettes and register whole cels at the accepted rifleman's scale."""
from pathlib import Path
from hashlib import sha256
import json
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[5]
data = json.loads((HERE / 'generation.json').read_text(encoding='utf-8'))
W, H, G = 440, 400, 4
PX, PY = W + 2 * G, H + 2 * G

def silhouettes(path, rows):
    source = Image.open(path).convert('RGBA')
    width, height = source.size
    alpha = source.getchannel('A').point(lambda a: 255 if a >= 190 else 0)
    active = bytearray(alpha.tobytes())
    blobs = []
    for seed in range(len(active)):
        if not active[seed]:
            continue
        active[seed] = 0
        stack, pixels = [seed], []
        while stack:
            p = stack.pop()
            pixels.append(p)
            x, y = p % width, p // width
            for q in ([p - 1] if x else []) + ([p + 1] if x + 1 < width else []) + ([p - width] if y else []) + ([p + width] if y + 1 < height else []):
                if active[q]:
                    active[q] = 0
                    stack.append(q)
        xs, ys = [p % width for p in pixels], [p // width for p in pixels]
        blobs.append({'pixels': pixels, 'box': [min(xs), min(ys), max(xs) + 1, max(ys) + 1]})
    major = [blob for blob in blobs if len(blob['pixels']) > 500]
    assert len(major) == rows * 4, [(len(b['pixels']), b['box']) for b in major]
    major.sort(key=lambda b: (round(((b['box'][1] + b['box'][3]) / 2) / (height / rows) - .5), b['box'][0]))
    for blob in blobs:
        if len(blob['pixels']) > 500:
            continue
        x = (blob['box'][0] + blob['box'][2]) / 2
        y = (blob['box'][1] + blob['box'][3]) / 2
        closest = min(major, key=lambda b: max(b['box'][0] - x, 0, x - b['box'][2]) ** 2 + max(b['box'][1] - y, 0, y - b['box'][3]) ** 2)
        closest['pixels'].extend(blob['pixels'])
    frames = []
    for blob in major:
        raw = bytearray(width * height)
        for p in blob['pixels']:
            raw[p] = 255
        mask = Image.frombytes('L', source.size, bytes(raw))
        box = mask.getbbox()
        frame = source.crop(box)
        frame.putalpha(mask.crop(box))
        frames.append(frame)
    return frames

def foot_center(frame):
    feet = frame.getchannel('A').crop((0, frame.height - 8, frame.width, frame.height)).getbbox()
    return (feet[0] + feet[2]) / 2

def write_atlas(name, frames, scale, centers, baseline=340):
    columns = 8 if name == 'run' else 4
    atlas = Image.new('RGBA', (columns * PX, ((len(frames) + columns - 1) // columns) * PY))
    placements = []
    for index, frame in enumerate(frames):
        pose = frame.resize((round(frame.width * scale), round(frame.height * scale)), Image.Resampling.NEAREST)
        x, y = round(centers[index] - pose.width / 2), baseline - pose.height
        assert 0 <= x and 0 <= y and x + pose.width <= W and y + pose.height <= H, (name, index, x, y, pose.size)
        atlas.paste(pose, ((index % columns) * PX + G + x, (index // columns) * PY + G + y))
        placements.append([x, y, x + pose.width, y + pose.height])
    path = ROOT / data['outputs'][name]
    atlas.save(path, lossless=True, exact=True, method=6)
    with Image.open(path) as saved:
        assert saved.convert('RGBA').tobytes() == atlas.tobytes()
    alpha = atlas.getchannel('A')
    for index in range(len(frames)):
        x0, y0 = (index % columns) * PX, (index // columns) * PY
        for box in [(x0, y0, x0 + PX, y0 + G), (x0, y0 + H + G, x0 + PX, y0 + PY),
                    (x0, y0, x0 + G, y0 + PY), (x0 + W + G, y0, x0 + PX, y0 + PY)]:
            assert not alpha.crop(box).getbbox(), (name, index, 'gutter')
    data.setdefault('placements', {})[name] = placements
    print(name, placements)

for view in ['side', 'front']:
    frames = silhouettes(HERE / (view + '.png'), 2)
    # Last hit cel is the recovered upright figure; one scale applies throughout the fall.
    scale = 295 / frames[3].height
    centers = [137 + (f.width / 2 - foot_center(f)) * scale for f in frames[:5]] + [160, 220, 220]
    write_atlas(view, frames, scale, centers)
    # End a recovered hit on the accepted idle pose, without a size/weapon jump.
    output = ROOT / data['outputs'][view]
    atlas = Image.open(output).convert('RGBA')
    suffix = '-spreda' if view == 'front' else ''
    idle = Image.open(ROOT / f'assets/images/game-ready/vojnici/italijanski-strelac-standing{suffix}.webp').convert('RGBA')
    atlas.paste(idle.crop((4, 4, 444, 404)), (3 * PX + G, G))
    atlas.save(output, lossless=True, exact=True, method=6)

motion = silhouettes(HERE / 'motion.png', 3)
scale = 295 / motion[11].height
write_atlas('run', motion[:8], scale, [150] * 8)
write_atlas('rise', motion[8:], scale, [137] * 4)
# Match transition endpoints exactly to the unchanged accepted frontal poses.
path = ROOT / data['outputs']['rise']
atlas = Image.open(path).convert('RGBA')
for column, reference, source_cell in [(0, 'italijanski-strelac-spreda.webp', (4, 4, 444, 404)),
                                      (3, 'italijanski-strelac-standing-spreda.webp', (4, 4, 444, 404))]:
    original = Image.open(ROOT / 'assets/images/game-ready/vojnici' / reference).convert('RGBA')
    atlas.paste(original.crop(source_cell), (column * PX + G, G))
atlas.save(path, lossless=True, exact=True, method=6)
data['sha256'] = {name: sha256((HERE / name).read_bytes()).hexdigest() for name in ['side.png', 'front.png', 'motion.png']}
data['sha256'].update({name: sha256((ROOT / name).read_bytes()).hexdigest() for name in data['outputs'].values()})
(HERE / 'generation.json').write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
