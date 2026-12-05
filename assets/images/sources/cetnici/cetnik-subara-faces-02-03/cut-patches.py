"""Cuts the two drawn faces out of their whole pixel art atlases into patches the game paints over the face of any
look: the rectangle that paintFace of ChetnikSubara.js paints (310, 285, 280 x 270 on the 1024 atlas), its alpha the
face mask. Run from the repository root: python assets/images/sources/cetnici/cetnik-subara-faces-02-03/cut-patches.py"""
from pathlib import Path
from PIL import Image

here = Path(__file__).parent
out = Path('assets/models/character/soldier/soviet-partisan/cetnik-faces')
box = (310, 285, 590, 555)
mask = Image.open(here / 'face-mask.png').convert('L')
for name in ('angular', 'full'):
    patch = Image.open(here / f'atlas-{name}.webp').convert('RGB').crop(box)
    patch.putalpha(mask)
    patch.save(out / f'face-{name}.webp', lossless=True, exact=True, method=6)
