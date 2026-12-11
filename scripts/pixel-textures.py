"""Pixel art of a shared texture, the picture a model is dressed in from assets/images/textures, and of a picture of a
model's own folder, beside an FBX (AR-51, owner).

The picture is cut to half its side with a box filter, so a pixel is the average of the four it covers and a repeating
picture still repeats, and painted in a few colours of its own, without dithering. It goes, as lossless WebP, to
textures/pixel-art/ under the same path; a model's own picture is drawn from its copy in art-source/ and takes its place.
Every picture of a folder of OWN_FOLDERS is drawn so, but its plain grey stand-in. A picture's transparency, as of a
railing, is cut with it and kept whole or none. A model takes either with `pixelated`, so it is drawn by the nearest
pixel.

python -B scripts/pixel-textures.py
"""
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageEnhance

ASSETS = Path(__file__).resolve().parents[1] / 'assets'
TEXTURES = ASSETS / 'images/textures'
MODELS = ASSETS / 'models'
PIXEL_ART = ASSETS.parent / 'data/pixelArt.json'
# each picture by its colours: plain concrete needs few
PICTURES = {'terrain/beton.gif': 8, 'terrain/concrete.jpg': 8, 'walls/concrete_wall_2b.jpg': 10, 'terrain/rocks.jpg': 12,
            'walls/stone-wall.jpg': 12}
OWN_PICTURES = {'building/factory/factory_tex.webp': 14, 'building/crveni-krst/materials.webp': 16,
                'vehicle/truck/henschel-33/44a06d37-fadd-4986-8b9e-99761cd7bbf1.webp': 16,
                'item/barrel/None_baseColor.webp': 10, 'item/first-aid-kit/texture.webp': 10}
# the town's houses, each folder's pictures in as many colours
OWN_FOLDERS = {f'building/town/{house}': 12 for house in (
    'european-building', 'apartment', 'building', 'cornershop', 'storey-house', 'simple-house', 'common-house', 'house',
    'rock-house', 'cabin', 'old-house', 'kraljevo-court', 'ruins-building', 'ruined-building')}


def pixel_art(source, colours):
    with Image.open(source) as image:
        alpha = image.getchannel('A') if 'A' in image.getbands() else None
        picture = image.convert('RGB')
    size = (max(picture.width // 2, 1), max(picture.height // 2, 1))
    small = ImageEnhance.Contrast(picture.resize(size, Image.Resampling.BOX)).enhance(1.15)
    out = small.quantize(colours, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
    if alpha is None:
        return out
    # a pixel a quarter covered is kept, or thin bars thin out
    whole = np.asarray(alpha.resize(size, Image.Resampling.BOX)) >= 64
    return Image.fromarray(np.dstack([np.asarray(out), np.where(whole, 255, 0).astype(np.uint8)]))


def record(pairs, worn='original'):
    """Writes into PIXEL_ART each file a model wears, by its path under assets/, with the file of its other look: under
    `original` a pixel art worn with its original, under `pixelArt` an original worn with its pixel art. The catalogue
    reads it to offer both looks, `Pixel art` and `Osnovna`."""
    known = json.loads(PIXEL_ART.read_text(encoding='utf-8')) if PIXEL_ART.exists() else {}
    for side in ('original', 'pixelArt'):
        known.setdefault(side, {})
        for path in pairs:
            known[side].pop(path, None)
    known[worn].update(pairs)
    known = {side: dict(sorted(known[side].items())) for side in ('original', 'pixelArt')}
    PIXEL_ART.write_text(json.dumps(known, indent=1) + '\n', encoding='utf-8', newline='\n')


def own(picture, colours):
    """The pixel art of a model's own `picture` in its place, drawn from its copy in art-source/."""
    target = MODELS / picture
    source = target.parent / 'art-source' / target.name
    if not source.exists():
        source.parent.mkdir(exist_ok=True)
        source.write_bytes(target.read_bytes())
    pixel_art(source, colours).save(target, lossless=True, method=6)
    record({target.relative_to(ASSETS).as_posix(): source.relative_to(ASSETS).as_posix()})


if __name__ == '__main__':
    for picture, colours in PICTURES.items():
        target = (TEXTURES / 'pixel-art' / picture).with_suffix('.webp')
        target.parent.mkdir(parents=True, exist_ok=True)
        pixel_art(TEXTURES / picture, colours).save(target, lossless=True, method=6)
        record({target.relative_to(ASSETS).as_posix(): (TEXTURES / picture).relative_to(ASSETS).as_posix()})
    for picture, colours in OWN_PICTURES.items():
        own(picture, colours)
    for folder, colours in OWN_FOLDERS.items():
        pictures = {path.name for path in (MODELS / folder).glob('*.webp')} | {
            path.name for path in (MODELS / folder / 'art-source').glob('*.webp')}
        for name in sorted(pictures - {'default-grey.webp'}):
            own(f'{folder}/{name}', colours)
