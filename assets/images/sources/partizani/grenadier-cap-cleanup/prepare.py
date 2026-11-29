"""Apply the generated clean-cap decision only within reviewed original badge regions."""
from pathlib import Path
from hashlib import sha256
import json
import numpy as np
from scipy.ndimage import distance_transform_edt
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
data = json.loads((HERE / 'generation.json').read_text(encoding='utf-8'))
records = json.loads((HERE / 'caps.json').read_text(encoding='utf-8'))
results = {}
for record in records:
    source = HERE / record['source']
    target = ROOT / 'assets/images/game-ready/vojnici' / record['source']
    original_hash = sha256(source.read_bytes()).hexdigest()
    previous_hash = data.get('outputs', {}).get(record['source'], {}).get('sha256')
    assert sha256(target.read_bytes()).hexdigest() in (original_hash, previous_hash), 'Atlas changed externally; review the cap masks first'
    before = Image.open(source).convert('RGBA')
    after = before.copy()
    allowed = np.zeros((before.height, before.width), dtype=bool)
    for cap in record['caps']:
        row, col = cap['cell']
        left, top, right, bottom = cap['badgeBox']
        ox, oy = col * 264 + 4, row * 264 + 4
        # Extra context supplies the original cap and ink palette without touching that context.
        x, y = ox + left - 6, oy + top - 6
        patch = np.asarray(before.crop((x, y, ox + right + 6, oy + bottom + 6))).copy()
        rgb = patch[:, :, :3].astype(float)
        grey = (np.abs(rgb[:, :, 0] - rgb[:, :, 1]) < 16) & (np.abs(rgb[:, :, 1] - rgb[:, :, 2]) < 16)
        grey &= patch[:, :, 3] >= 128
        assert grey.any(), 'Missing original cap palette'
        nearest = distance_transform_edt(~grey, return_distances=False, return_indices=True)
        palette = patch[nearest[0], nearest[1], :3]
        red = (rgb[:, :, 0] > 30) & (rgb[:, :, 0] > rgb[:, :, 1] * 1.55) & (rgb[:, :, 0] > rgb[:, :, 2] * 1.55)
        red &= patch[:, :, 3] > 0
        mask = np.zeros(red.shape, dtype=bool)
        mask[5:bottom-top+7, 5:right-left+7] = True
        red &= mask
        patch[:, :, :3][red] = palette[red]
        after.paste(Image.fromarray(patch), (x, y))
        allowed[y:y+patch.shape[0], x:x+patch.shape[1]] |= red
    changed = np.any(np.asarray(before) != np.asarray(after), axis=2)
    assert not (changed & ~allowed).any(), 'Changed pixels outside original cap badges'
    assert before.getchannel('A').tobytes() == after.getchannel('A').tobytes()
    after.save(target, lossless=True, exact=True, method=6)
    assert Image.open(target).convert('RGBA').tobytes() == after.tobytes()
    results[record['source']] = {'sha256': sha256(target.read_bytes()).hexdigest(), 'baseSha256': original_hash,
                                 'poses': len(record['caps']), 'changedPixels': int(changed.sum()), 'alphaUnchanged': True}
    print(record['source'], len(record['caps']), 'cap regions;', int(changed.sum()), 'pixels cleaned')
data['outputs'] = results
data['sourceSha256'] = sha256((HERE / data['source']).read_bytes()).hexdigest()
(HERE / 'generation.json').write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
