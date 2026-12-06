"""Peko's cap as a look of the common partisan cap: his cap pictures, cut from the wool uniform's cap, laid back where
they were cut from, and his oval cockade on its front, its red star a little smaller than the raised star of Koča's cap
and under the common red star drawn over it, its oval on the cloth round it.

python -B assets/images/sources/partizani/peko-dapcevic/cap-art.py   (from the repository root)
"""
import json
import runpy
from pathlib import Path

import numpy as np
from PIL import Image

here = Path(__file__).parent
soldiers = Path('assets/models/character/soldier')
preparation = json.loads((here / 'preparation.json').read_text())['cap']
faces = json.loads((here.parent / 'pop-vlado-pixel-art' / 'cap-uv.json').read_text())['faces']
interpolate = runpy.run_path(str(here.parent / 'savo-pixel-art' / 'prepare.py'))['interpolate']

# the raised star of Koča's cap, in his model's units, from its tips: the middle and height of its outline
star = {'x': -.0045, 'y': 2.4008, 'height': .0306}
# the cockade's red star a little smaller than the raised star, which the common star covers, so that its oval ends
# above the cap's rim
fill = .85


def red(pixels):
    return (pixels[..., 0] > 120) & (pixels[..., 0] > pixels[..., 1] * 1.6) & (pixels[..., 3] > 128)


def cap_art(cap, badge, size, output):
    """`cap` laid where it was cut from on a `size` square map, `badge` over the star; saved as `output`."""
    source = preparation['sourceSize'][0]
    left, top, right, bottom = (round(edge * size / source) for edge in preparation['crop'])
    picture = Image.open(soldiers / cap).convert('RGB')
    art = Image.new('RGB', (size, size), picture.getpixel((0, 0)))
    art.paste(picture.resize((right - left, bottom - top), Image.NEAREST), (left, top))
    pixels = np.array(art)
    oval = np.array(Image.open(soldiers / badge).convert('RGBA'))
    # its star: the red of its upper half, without the flag's red stripe below it
    ys, xs = np.nonzero(red(oval[:oval.shape[0] // 2 + oval.shape[0] // 8]))
    middle = ((xs.min() + xs.max() + 1) / 2 / oval.shape[1], (ys.min() + ys.max() + 1) / 2 / oval.shape[0])
    height = star['height'] * fill * oval.shape[0] / (ys.max() + 1 - ys.min())
    width = height * oval.shape[1] / oval.shape[0]
    interpolate.__globals__['SIZE'] = size
    for face in faces:
        if face['normal'][2] <= .15:
            continue
        sample = interpolate([(*uv, *point) for uv, point in zip(face['uv'], face['position'])])
        if sample is None:
            continue
        xs, ys, position = sample
        u = (position[:, 0] - star['x']) / width + middle[0]
        v = (star['y'] - position[:, 1]) / height + middle[1]
        inside = (u >= 0) & (u < 1) & (v >= 0) & (v < 1)
        colour = oval[(v[inside] * oval.shape[0]).astype(int), (u[inside] * oval.shape[1]).astype(int)]
        alpha = colour[:, 3:] / 255
        pixels[ys[inside], xs[inside]] = (colour[:, :3] * alpha + pixels[ys[inside], xs[inside]] * (1 - alpha)).round()
    Image.fromarray(pixels).save(soldiers / output, lossless=True, exact=True, method=6)


cap_art('peko-dapcevic/cap.webp', 'peko-dapcevic/cap-badge.webp', 1024, 'peko-dapcevic/cap-art.webp')
cap_art('peko-dapcevic/pixel-art/cap.webp', 'peko-dapcevic/pixel-art/cap-badge.webp', 512,
        'peko-dapcevic/pixel-art/cap-art.webp')
