"""Pack the review-only Vis sea proposal; do not change the scene's selected background."""
from pathlib import Path
from hashlib import sha256
import json
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
metadata = HERE / 'generation.json'
data = json.loads(metadata.read_text(encoding='utf-8'))
source = HERE / data['source']
tile = Image.open(source).convert('RGB').resize((640, 720), Image.Resampling.NEAREST)
atlas = Image.new('RGB', (640, 1440))
atlas.paste(tile, (0, 0))
atlas.paste(tile, (0, 720))
output = ROOT / data['output']
atlas.save(output, lossless=True, exact=True, method=6)
saved = Image.open(output).convert('RGB')
assert saved.tobytes() == atlas.tobytes()
assert saved.crop((0, 0, 640, 720)).tobytes() == saved.crop((0, 720, 640, 1440)).tobytes()
data['size'] = list(saved.size)
data['sourceSize'] = list(Image.open(source).size)
data['sha256'] = {
    data['source']: sha256(source.read_bytes()).hexdigest(),
    data['output']: sha256(output.read_bytes()).hexdigest(),
    data['original']: sha256((ROOT / data['original']).read_bytes()).hexdigest(),
}
metadata.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(f'{output.name}: {saved.size}, {output.stat().st_size} bytes; identical tiles, lossless WebP')
