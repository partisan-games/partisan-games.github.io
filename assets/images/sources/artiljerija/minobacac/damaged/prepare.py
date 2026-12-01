"""Register generated damage skins to the unchanged parts, preserving their size and alpha."""
from pathlib import Path
from hashlib import sha256
import json
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[5]
data = json.loads((HERE / 'generation.json').read_text(encoding='utf-8'))
source = Image.open(HERE / data['source']).convert('RGBA')
folder = ROOT / data['outputFolder']
data['outputs'] = {}
for row, name in enumerate(data['parts']):
    original_path = folder / (name + '.webp')
    original_hash = sha256(original_path.read_bytes()).hexdigest()
    original = Image.open(original_path).convert('RGBA')
    alpha = original.getchannel('A')
    target = alpha.getbbox()
    frame = source.crop((0, source.height * row // 3, source.width, source.height * (row + 1) // 3))
    mask = frame.getchannel('A').point(lambda a: 255 if a >= 190 else 0)
    box = mask.getbbox()
    assert box is not None
    frame = frame.crop(box).resize((target[2] - target[0], target[3] - target[1]), Image.Resampling.NEAREST)
    output = original.copy()
    # Geometry belongs to the existing parts; the generator supplies the newly drawn damage.
    output.paste(frame, target[:2])
    output.putalpha(alpha)
    path = folder / (name + '-damaged.webp')
    output.save(path, lossless=True, exact=True, method=6)
    with Image.open(path) as saved:
        assert saved.size == original.size
        assert saved.getchannel('A').tobytes() == alpha.tobytes()
        assert saved.convert('RGBA').tobytes() == output.tobytes()
    assert sha256(original_path.read_bytes()).hexdigest() == original_hash
    assert output.tobytes() != original.tobytes()
    data['outputs'][name] = {'src': path.relative_to(ROOT).as_posix(), 'size': list(output.size),
                             'sourceBounds': list(box), 'targetBounds': list(target),
                             'sha256': sha256(path.read_bytes()).hexdigest(), 'originalSha256': original_hash}
    print(name, output.size, 'original alpha and geometry preserved')
data['sha256'] = {name: sha256((HERE / name).read_bytes()).hexdigest() for name in [data['source'], data['reference']]}
(HERE / 'generation.json').write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
