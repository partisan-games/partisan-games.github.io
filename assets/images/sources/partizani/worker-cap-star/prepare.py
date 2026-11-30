"""Composite only the generated red badge onto the two unchanged cap maps."""
from pathlib import Path
from PIL import Image
import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
OUTPUT = ROOT / 'assets/models/character/soldier/resistance-fighter/worker-cap-star'
OUTPUT.mkdir(exist_ok=True)
image = Image.open(HERE / 'generated.png').convert('RGBA')
rgb = np.asarray(image).astype('int16')
mask = (rgb[:, :, 0] > 50) & (rgb[:, :, 0] > rgb[:, :, 1] * 1.7) & (rgb[:, :, 0] > rgb[:, :, 2] * 1.7)
image.putalpha(Image.fromarray((mask * 255).astype('uint8')))
badge = image.crop(image.getbbox()).resize((28, 27), Image.Resampling.LANCZOS)
# The front island runs downwards in world space: flip the badge, not the cap.
badge = badge.transpose(Image.Transpose.FLIP_TOP_BOTTOM)
for name, source in [('original', HERE / 'original-cap.png'),
                     ('pixel-art', ROOT / 'assets/models/character/soldier/resistance-fighter/crni-pixel-art/cap.webp')]:
    cap = Image.open(source).convert('RGBA')
    cap.alpha_composite(badge, (139, 117))
    cap.save(OUTPUT / f'{name}.webp', lossless=True, exact=True, method=6)
