"""Owner-approved technical flattening of the existing sprite, not a newly drawn mine.

python -B assets/images/sources/items/krupanj-mine/prepare.py
"""
from pathlib import Path
from PIL import Image, ImageEnhance
import hashlib
import json

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
SOURCE = HERE / 'original.png'
TARGET = ROOT / 'assets/images/game-ready/predmeti/krupanj-mine.webp'

original = Image.open(SOURCE).convert('RGBA')
assert original.size == (67, 50)
# Centre remains (33.5, 25), and the 67 x 50 frame still drives the same collision rectangle.
flat = original.resize((67, 32), Image.Resampling.NEAREST)
alpha = flat.getchannel('A')
colour = ImageEnhance.Color(flat.convert('RGB')).enhance(.55)
colour = ImageEnhance.Brightness(colour).enhance(.72)
colour = colour.quantize(24, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGBA')
colour.putalpha(alpha)
result = Image.new('RGBA', original.size)
result.paste(colour, (0, 9))
TARGET.parent.mkdir(parents=True, exist_ok=True)
result.save(TARGET, 'WEBP', lossless=True, exact=True, method=6)
metadata = {
    'date': '2026-12-15',
    'method': 'technical transformation of existing art, explicitly approved by owner',
    'source': SOURCE.relative_to(ROOT).as_posix(),
    'sourceSha256': hashlib.sha256(SOURCE.read_bytes()).hexdigest(),
    'output': TARGET.relative_to(ROOT).as_posix(),
    'outputSha256': hashlib.sha256(TARGET.read_bytes()).hexdigest(),
    'frame': [67, 50], 'visibleResize': [67, 32], 'offset': [0, 9],
    'scale': .75, 'gameDimensions': [50.25, 37.5],
    'saturation': .55, 'brightness': .72, 'colours': 24,
    'notes': 'Original silhouette compressed vertically; no new drawing, no new historical identification, no collision or gameplay changes. Failed image generation is recorded separately in generation.json.',
}
(HERE / 'source.json').write_text(json.dumps(metadata, indent=2) + '\n', encoding='utf-8')
print(json.dumps({'file': metadata['output'], 'size': result.size, 'bbox': result.getbbox()}))
