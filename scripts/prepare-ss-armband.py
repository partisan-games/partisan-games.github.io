"""
The party armband of the SS models (core3d/actor/derived/ww2/partyArmband.js), whose swastika shows clearly: its
picture, embedded in the SS rifleman's model, four times as large, with the swastika of the model's decal picture in
black in its white disc. The decal itself shows grey and white on the white disc, as its picture lost its
transparency (owner, 2026-12-02).

Usage, from the repository root:
  python -B scripts/prepare-ss-armband.py
"""
import io
import re

import numpy as np
from PIL import Image

SOLDIERS = 'assets/models/character/soldier'
SOURCE = f'{SOLDIERS}/nazi/model.fbx'
OUTPUT = f'{SOLDIERS}/nazi/armband.webp'
SCALE = 4
# the white disc on the armband's red stripe, centre and diameter, in pixels of the embedded picture
DISC = (105, 64), 33
# the swastika in the decal picture, as the decal on the sleeve shows it
GLYPH = (51, 84, 113, 148)
# its span, of the disc's diameter
SPAN = .74
BLACK = (18, 16, 16)


def embedded(fbx, name):
    """The picture embedded in `fbx` right after its file name `name`."""
    found = re.search(re.escape(name.encode()) + rb'.{0,99}?(\xff\xd8\xff)', fbx, re.DOTALL)
    picture = Image.open(io.BytesIO(fbx[found.start(1):]))
    picture.load()
    return picture.convert('RGB')


def main():
    fbx = open(SOURCE, 'rb').read()
    band = embedded(fbx, '278A3880.jpg')
    band = band.resize((band.width * SCALE, band.height * SCALE), Image.Resampling.BICUBIC)
    glyph = np.asarray(embedded(fbx, '17B14C80.jpg').crop(GLYPH).convert('L')).astype(float)
    # white strokes on a grey ground, to an opacity
    background = np.percentile(glyph, 40)
    mask = Image.fromarray((np.clip((glyph - background) / (255 - background), 0, 1) * 255).astype('uint8'))
    mask = mask.crop(mask.point(lambda value: 255 if value > 128 else 0).getbbox())
    (x, y), diameter = DISC
    side = round(diameter * SCALE * SPAN)
    mask = mask.resize((side, side), Image.Resampling.LANCZOS)
    corner = (round(x * SCALE - side / 2), round(y * SCALE - side / 2))
    band.paste(Image.new('RGB', mask.size, BLACK), corner, mask)
    band.save(OUTPUT, lossless=True, method=6)
    print('Wrote', OUTPUT, band.size)


if __name__ == '__main__':
    main()
