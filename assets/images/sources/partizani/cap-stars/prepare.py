"""Register the generated insignia on reviewed cap coordinates; preserve every other pixel."""
from pathlib import Path
from hashlib import sha256
import json
import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
data = json.loads((HERE / 'generation.json').read_text(encoding='utf-8'))
records = json.loads((HERE / 'marks.json').read_text(encoding='utf-8'))
star = Image.open(HERE / 'generated-star.png').convert('RGBA')
# Remove the generator's unwanted translucent halo; keep only the opaque drawn insignia.
star.putalpha(star.getchannel('A').point(lambda a: 255 if a >= 250 else 0))
star = star.crop(star.getbbox())
star.save(HERE / 'badge.png')
results = {}
for record in records:
    output = ROOT / 'assets/images' / record['src']
    backup = HERE / record['backup']
    before = Image.open(backup).convert('RGBA')
    current_hash = sha256(output.read_bytes()).hexdigest()
    previous_hash = data.get('outputs', {}).get(record['src'], {}).get('sha256')
    assert current_hash in (record['baseSha256'], previous_hash), 'Source changed; review cap coordinates before overwriting ' + str(output)
    after = before.copy()
    allowed = Image.new('L', before.size)
    for mark in record['marks']:
        authored = Image.open(HERE / mark['badge']).convert('RGBA') if mark.get('badge') else star
        if mark['size'] <= 2:
            # At this scale the owner allows a red dot; sample the authored star's opaque centre.
            centre = authored.crop((authored.width // 2, authored.height // 2, authored.width // 2 + 1, authored.height // 2 + 1))
            stamp = centre.resize((mark['size'], mark['size']), Image.Resampling.NEAREST)
        else:
            stamp = authored.resize((mark['size'], mark['size']), Image.Resampling.NEAREST)
        stamp = stamp.rotate(mark['angle'], expand=True, resample=Image.Resampling.NEAREST)
        x = mark['at'][0] - stamp.width // 2
        y = mark['at'][1] - stamp.height // 2
        base = before.crop((x, y, x + stamp.width, y + stamp.height))
        mask = np.asarray(stamp.getchannel('A')) >= 128
        mask &= np.asarray(base.getchannel('A')) >= 128
        mask = Image.fromarray((mask * 255).astype('uint8'))
        after.paste(stamp, (x, y), mask)
        allowed.paste(mask, (x, y), mask)
    after.putalpha(before.getchannel('A'))
    changed = np.any(np.asarray(before) != np.asarray(after), axis=2)
    assert not (changed & (np.asarray(allowed) == 0)).any(), 'Changed pixels outside the insignia masks'
    assert before.getchannel('A').tobytes() == after.getchannel('A').tobytes()
    after.save(output, lossless=True, exact=True, method=6)
    assert Image.open(output).convert('RGBA').tobytes() == after.tobytes()
    results[record['src']] = {'sha256': sha256(output.read_bytes()).hexdigest(),
                             'baseSha256': record['baseSha256'], 'marks': len(record['marks']),
                             'changedPixels': int(changed.sum()), 'alphaUnchanged': True}
    print(record['name'], len(record['marks']), 'marks;', int(changed.sum()), 'changed pixels')
data['outputs'] = results
(HERE / 'generation.json').write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
