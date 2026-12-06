"""Make Jablanica's WebP uniform from the accepted PNG, at quality 90 as the other photographs (owner)."""
from pathlib import Path

from PIL import Image, ImageChops

folder = Path(__file__).resolve().parent.parent / 'assets/models/character/soldier/partisan'
source = folder / 'partisan-wool-uniform.png'
destination = source.with_suffix('.webp')

with Image.open(source) as image:
    image.save(destination, format='WEBP', quality=90, method=6)
    with Image.open(destination) as prepared:
        difference = max(high for _, high in ImageChops.difference(image.convert('RGB'), prepared.convert('RGB')).getextrema())

original = source.stat().st_size
size = destination.stat().st_size
print(f'{original:,} -> {size:,} bytes ({(1 - size / original) * 100:.1f}% smaller); a pixel differs by at most {difference}')
