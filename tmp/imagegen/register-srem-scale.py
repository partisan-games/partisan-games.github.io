from pathlib import Path
from PIL import Image
import json
import hashlib

root = Path(__file__).resolve().parents[2]
folder = root / 'assets/images/background/srem-crno-belo'
old = json.loads((folder / 'registration.json').read_text(encoding='utf-8'))
for name, entry in old.items():
    entry['size'] = list(Image.open(folder / name).size)
    entry['sha256'] = hashlib.sha256((folder / name).read_bytes()).hexdigest()
measurements = {
    'jesen-1944.png': {'ground': 900, 'doorBoundsApprox': [302, 836, 324, 877]},
    'batina.png': {'ground': 930, 'doorBoundsApprox': [276, 863, 300, 914]},
    'prolece-1945.png': {'ground': 930, 'doorBoundsApprox': [311, 854, 339, 899]},
}
for name, measure in measurements.items():
    bounds = measure['doorBoundsApprox']
    metres = (bounds[3] - bounds[1]) * 74.8 / 1536
    assert 1.8 <= metres <= 2.5
    old[name].update(measure, doorHeightMetresApprox=round(metres, 2))
    print(name, 'door metres', round(metres, 2))
(folder / 'registration.json').write_text(json.dumps(old, indent=2) + '\n', encoding='utf-8')
json.loads((folder / 'prompts.json').read_text(encoding='utf-8'))
prompts = json.loads((root / 'tmp/imagegen/srem-scale-prompts.json').read_text(encoding='utf-8'))
(folder / 'prompts.json').write_text(json.dumps(prompts, indent=2) + '\n', encoding='utf-8')
thumb = root / 'assets/images/scenes/tenkici.webp'
Image.open(root / 'test-results/probe/srem-scale-autumn.png').convert('RGB').resize((600, 338), Image.Resampling.LANCZOS).save(thumb, quality=90, method=6)
version = hashlib.sha256(thumb.read_bytes()).hexdigest()[:10]
index = root / 'index.html'
text = index.read_text(encoding='utf-8')
before = '/assets/images/scenes/tenkici.webp?v=e8403ad029'
assert text.count(before) == 1
index.write_text(text.replace(before, '/assets/images/scenes/tenkici.webp?v=' + version), encoding='utf-8')
print('thumbnail', version)
