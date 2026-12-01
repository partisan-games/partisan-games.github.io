"""Register generated damage and wreck poses, preserving the accepted healthy plane exactly."""
from pathlib import Path
from hashlib import sha256
import json
from PIL import Image

def prepare(here):
    HERE = Path(here).resolve()
    ROOT = HERE.parents[5]
    data = json.loads((HERE / 'generation.json').read_text(encoding='utf-8'))
    source = Image.open(HERE / data['source']).convert('RGBA')
    reference = ROOT / data['reference']
    original_hash = sha256(reference.read_bytes()).hexdigest()
    original = Image.open(reference).convert('RGBA')
    width, height = data['frame']
    atlas = Image.new('RGBA', (width, height * 3))
    x, y = data['liveOffset']
    atlas.paste(original, (x, y))
    poses = []
    for row in range(2):
        frame = source.crop((0, row * source.height // 2, source.width, (row + 1) * source.height // 2))
        frame.putalpha(frame.getchannel('A').point(lambda a: 255 if a >= 190 else 0))
        box = frame.getchannel('A').getbbox()
        assert box
        poses.append(frame.crop(box))
    target = original.getchannel('A').getbbox()
    scale = (target[2] - target[0]) / poses[0].width
    damaged = original.copy()
    skin = poses[0].resize((target[2] - target[0], target[3] - target[1]), Image.Resampling.NEAREST)
    damaged.paste(skin, target[:2])
    damaged.putalpha(original.getchannel('A'))
    atlas.paste(damaged, (x, y + height))
    damaged_path = ROOT / data['outputs']['damaged']
    damaged.save(damaged_path, lossless=True, exact=True, method=6)
    wreck = poses[1]
    scale = min(scale, (width - 16) / wreck.width, (data['ground'] - 16) / wreck.height)
    wreck = wreck.resize((round(wreck.width * scale), round(wreck.height * scale)), Image.Resampling.NEAREST)
    wx, wy = (width - wreck.width) // 2, data['ground'] - wreck.height
    atlas.paste(wreck, (wx, 2 * height + wy))
    atlas_path = ROOT / data['outputs']['atlas']
    atlas.save(atlas_path, lossless=True, exact=True, method=6)
    with Image.open(atlas_path) as saved:
        saved = saved.convert('RGBA')
        assert saved.tobytes() == atlas.tobytes()
        assert saved.crop((x, y, x + original.width, y + original.height)).tobytes() == original.tobytes()
    with Image.open(damaged_path) as saved:
        assert saved.size == original.size
        assert saved.getchannel('A').tobytes() == original.getchannel('A').tobytes()
    assert sha256(reference.read_bytes()).hexdigest() == original_hash
    data['wreckPlacement'] = [wx, wy, wx + wreck.width, wy + wreck.height]
    data['wreckScale'] = scale
    data['sha256'] = {data['reference']: original_hash, data['source']: sha256((HERE / data['source']).read_bytes()).hexdigest()}
    data['sha256'].update({name: sha256((ROOT / name).read_bytes()).hexdigest() for name in data['outputs'].values()})
    (HERE / 'generation.json').write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print('Healthy pixels and damaged alpha preserved; wreck:', data['wreckPlacement'])
