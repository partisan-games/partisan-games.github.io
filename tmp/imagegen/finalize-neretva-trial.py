from pathlib import Path
from PIL import Image
import hashlib
import json

root = Path(__file__).resolve().parents[2]
folder = root / 'assets/images/background/neretva-proba'
Image.open(root / 'test-results/probe/neretva-monochrome-trial.png').convert('RGB').save(folder / 'kadar.webp', quality=90, method=6)
record = {p.name: {'size': list(Image.open(p).size), 'sha256': hashlib.sha256(p.read_bytes()).hexdigest()}
          for p in folder.iterdir() if p.suffix in ('.png', '.webp')}
(folder / 'registration.json').write_text(json.dumps(record, indent=2) + '\n', encoding='utf-8')

plan = root / 'docs/PLAN.md'
before = plan.read_text(encoding='utf-8')
snapshot = root / 'tmp/imagegen/PLAN-before-neretva-trial.md'
with snapshot.open('x', encoding='utf-8') as f:
    f.write(before)
old = 'Ideja za probu [selektivne boje](ART.md#pozadine-i-scene) u [Neretvi](http://localhost:8080/#neretva), po uzoru na Beograd: pozadine, sneg, teren i zakloni crno-beli, vojnici i efekti u boji. Pripremiti zaseban izbor izgleda uz sačuvan postojeći prikaz u boji za neposredno poređenje; probu ne postavljati automatski kao podrazumevani izgled.'
new = 'Za eventualni nastavak probe [selektivne boje](ART.md#pozadine-i-scene), polazni uzor je [probni kadar prve etape](../assets/images/background/neretva-proba/kadar.webp), sa [novim crtežom i metapodacima](../assets/images/background/neretva-proba/README.md). Preostaje pripremiti ostale etape i povezati zaseban izbor kompletnog izgleda uz sačuvan prikaz u boji za poređenje; probu ne postavljati automatski kao podrazumevani izgled.'
assert before.count(old) == 1
after = before.replace(old, new)
assert after.replace(new, old) == before
assert plan.read_text(encoding='utf-8') == before
plan.write_text(after, encoding='utf-8')
assert plan.read_text(encoding='utf-8').replace(new, old) == before
print('Saved trial frame, source registration; unrelated plan sections unchanged.')
