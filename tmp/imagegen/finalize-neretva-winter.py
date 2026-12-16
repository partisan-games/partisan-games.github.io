from pathlib import Path
from PIL import Image
import hashlib
import json

root = Path(__file__).resolve().parents[2]
folder = root / 'assets/images/background/neretva-zima'
record = {p.name: {'size': list(Image.open(p).size), 'sha256': hashlib.sha256(p.read_bytes()).hexdigest()}
          for p in folder.iterdir() if p.suffix in ('.png', '.webp')}
(folder / 'registration.json').write_text(json.dumps(record, indent=2) + '\n', encoding='utf-8')
thumb = root / 'assets/images/scenes/neretva.webp'
Image.open(root / 'test-results/probe/neretva-winter-first.png').convert('RGB').resize((600, 338), Image.Resampling.LANCZOS).save(thumb, quality=90, method=6)
version = hashlib.sha256(thumb.read_bytes()).hexdigest()[:10]
index = root / 'index.html'
before = index.read_text(encoding='utf-8')
old = '/assets/images/scenes/neretva.webp?v=308c6a02d2'
assert before.count(old) == 1
index.write_text(before.replace(old, '/assets/images/scenes/neretva.webp?v=' + version), encoding='utf-8')

plan = root / 'docs/PLAN.md'
before = plan.read_text(encoding='utf-8')
with (root / 'tmp/imagegen/PLAN-before-neretva-winter.md').open('x', encoding='utf-8') as f:
    f.write(before)
start = before.index('**Ideje za probu**')
end = before.index('Redosled:', start)
table = before[start:end]
assert table.count('| 15 |') == 1
assert len([line for line in table.splitlines() if line.startswith('|')]) == 3
start2 = before.index('<a id="neretva-selective-color"></a>')
end2 = before.index('<a id="krupanj-enemy-fire-sound"></a>', start2)
detail = before[start2:end2]
assert detail.count('\n## ') == 1
after = before.replace(table, '', 1).replace(detail, '', 1)
# Exact comparison of every byte outside the two intended removed sections.
assert after == before[:start] + before[end:start2] + before[end2:]
assert plan.read_text(encoding='utf-8') == before
plan.write_text(after, encoding='utf-8')
assert plan.read_text(encoding='utf-8') == before[:start] + before[end:start2] + before[end2:]
print('Saved winter asset metadata, thumbnail', version, 'and removed only the rejected monochrome plan item.')
