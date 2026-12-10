"""The pictures of the markings a model wears as add-ons (AR-48), drawn to their standard shapes in assets/images/markings:

- cross: the Balkenkreuz of 1940 to 1943, black edged in white, its arms reaching their ends black, as glb-decals.py draws it;
- swastika: the Luftwaffe fin band of 1939 to 1941, a black swastika on its corner in a white disc on a red band;
- ndh: the red and white chequerboard of the NDH air force, five by five, white in its corners, as on its Do 17s;
- red-star: the red star of the partisans, edged in white, as glb-decals.py draws it.

python -B scripts/marking-pictures.py
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parents[1] / 'assets/images/markings'
SIDE = 128
BLACK, WHITE, RED = (20, 20, 20, 255), (240, 238, 230, 255), (200, 20, 20, 255)


def cross():
    image = Image.new('RGBA', (SIDE, SIDE))
    draw = ImageDraw.Draw(image)
    middle, reach = SIDE / 2, SIDE * .46

    def arms(thickness, colour):
        half = SIDE * thickness / 2
        draw.rectangle((middle - reach, middle - half, middle + reach, middle + half), colour)
        draw.rectangle((middle - half, middle - reach, middle + half, middle + reach), colour)
    arms(.34, WHITE)
    for x0, y0, x1, y1 in ((0, 0, .08, 1), (.92, 0, 1, 1), (0, 0, 1, .08), (0, .92, 1, 1)):
        draw.rectangle((x0 * SIDE, y0 * SIDE, x1 * SIDE, y1 * SIDE), (0, 0, 0, 0))
    arms(.2, BLACK)
    return image


def swastika():
    wide = round(SIDE * 2.5)
    image = Image.new('RGBA', (wide, SIDE), RED)
    draw = ImageDraw.Draw(image)
    x, y, radius = wide * .6, SIDE / 2, SIDE * .4
    draw.ellipse((x - radius, y - radius, x + radius, y + radius), WHITE)
    # an upright swastika, its arms turned clockwise, drawn on its own and set on its corner
    side = round(radius * 2)
    sign = Image.new('RGBA', (side, side))
    pen = ImageDraw.Draw(sign)
    middle, arm, bar = side / 2, radius * .52, radius * .1
    for x0, y0, x1, y1 in ((-arm, 0, arm, 0), (0, -arm, 0, arm), (arm, 0, arm, arm), (0, arm, -arm, arm),
                           (-arm, 0, -arm, -arm), (0, -arm, arm, -arm)):
        pen.rectangle((middle + min(x0, x1) - bar, middle + min(y0, y1) - bar,
                       middle + max(x0, x1) + bar, middle + max(y0, y1) + bar), BLACK)
    sign = sign.rotate(45, Image.Resampling.BICUBIC)
    image.alpha_composite(sign, (round(x - radius), round(y - radius)))
    return image


def ndh():
    image = Image.new('RGBA', (SIDE, SIDE))
    draw = ImageDraw.Draw(image)
    step = SIDE / 5
    for row in range(5):
        for column in range(5):
            draw.rectangle((column * step, row * step, (column + 1) * step - 1, (row + 1) * step - 1),
                           WHITE if (row + column) % 2 == 0 else RED)
    return image


def red_star():
    image = Image.new('RGBA', (SIDE, SIDE))
    x, y, reach = SIDE / 2, SIDE * .53, SIDE * .47
    points = [(x + reach * (1 if k % 2 == 0 else .382) * np.sin(k * np.pi / 5),
               y - reach * (1 if k % 2 == 0 else .382) * np.cos(k * np.pi / 5)) for k in range(10)]
    ImageDraw.Draw(image).polygon(points, fill=RED, outline=WHITE, width=5)
    return image


if __name__ == '__main__':
    OUT.mkdir(exist_ok=True)
    for draw in (cross, swastika, ndh, red_star):
        draw().save(OUT / f"{draw.__name__.replace('_', '-')}.webp", lossless=True)
