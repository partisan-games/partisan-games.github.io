"""The pictures of the markings a model wears as add-ons (AR-48), drawn as pixel art in assets/images/markings:

- cross: the Balkenkreuz of 1940 to 1943, black edged in white, its arms reaching their ends black;
- swastika: the Luftwaffe fin band of 1939 to 1941, a black swastika on its corner in a white disc on a red band;
- ndh: the red and white chequerboard of the NDH air force, five by five, white in its corners, as on its Do 17s;
- red-star: the red star of the partisans and the Red Army, without an edge (owner);
- white-star: the white star of the western Allies;
- star-and-bars: the star and bars of American aircraft from 1943, white edged in Insignia Blue;
- serbian-tricolor: the Serbian tricolour of the insurgents of 1941, red, blue and white from the top, without arms;
- number-421: a turret number in red edged in white, as on a Panzer III of 1941.

Each is drawn pixel by pixel, PIXELS high, in its own colours only, every pixel opaque or clear.

python -B scripts/marking-pictures.py
"""
from pathlib import Path

import numpy as np
from PIL import Image

OUT = Path(__file__).resolve().parents[1] / 'assets/images/markings'
PIXELS = 32
CLEAR, BLACK, WHITE, RED = (0, 0, 0, 0), (20, 20, 20, 255), (240, 238, 230, 255), (200, 20, 20, 255)
# Insignia Blue (ANA 605) of American aircraft markings, an approximation
BLUE = (35, 48, 85, 255)
TRICOLOR_BLUE = (20, 60, 150, 255)
# the digits, five pixels wide and seven high
DIGITS = {'1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
          '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
          '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010']}


def picture(colours, grid):
    return Image.fromarray(np.array(colours, 'uint8')[grid], 'RGBA')


def edged(mask):
    """The pixels next to a mask, sideways or up and down, that are not in it."""
    near = np.zeros_like(mask)
    near[1:] |= mask[:-1]
    near[:-1] |= mask[1:]
    near[:, 1:] |= mask[:, :-1]
    near[:, :-1] |= mask[:, 1:]
    return near & ~mask


def cross():
    grid = np.zeros((PIXELS, PIXELS), int)
    for thickness, colour in ((PIXELS * 5 // 16, 2), (PIXELS * 3 // 16, 1)):
        start = (PIXELS - thickness) // 2
        grid[start:start + thickness, 1:-1] = colour
        grid[1:-1, start:start + thickness] = colour
    return picture([CLEAR, BLACK, WHITE], grid)


def swastika():
    grid = np.full((PIXELS, round(PIXELS * 2.5)), 3)
    cx, cy = round(grid.shape[1] * .6), PIXELS // 2
    y, x = np.mgrid[:PIXELS, :grid.shape[1]]
    grid[(x - cx + .5) ** 2 + (y - cy + .5) ** 2 <= (PIXELS * .4) ** 2] = 2
    # an upright swastika, its arms turned clockwise, set on its corner: a step along its arms is a diagonal step, its line as high as a tenth of the band so it holds together
    arm = PIXELS // 8
    for (u0, v0), (u1, v1) in (((-arm, 0), (arm, 0)), ((0, -arm), (0, arm)), ((arm, 0), (arm, arm)),
                               ((0, arm), (-arm, arm)), ((-arm, 0), (-arm, -arm)), ((0, -arm), (arm, -arm))):
        steps = max(abs(u1 - u0), abs(v1 - v0))
        for k in range(steps + 1):
            u, v = u0 + (u1 - u0) * k // steps, v0 + (v1 - v0) * k // steps
            grid[cy + u + v - PIXELS // 32:cy + u + v + PIXELS // 10 + 1, cx + u - v] = 1
    return picture([CLEAR, BLACK, WHITE, RED], grid)


def ndh():
    side = PIXELS - PIXELS % 5
    cells = np.add.outer(np.arange(side) * 5 // side, np.arange(side) * 5 // side) % 2
    return picture([WHITE, RED], cells)


def star_mask(size, reach):
    """A five-pointed star `size` pixels square, its tip straight up, `reach` from its middle to a tip."""
    y, x = np.mgrid[:size, :size] + .5
    middle = size / 2
    # each point folded into the tenth of the star around its nearest tip, the tip straight up
    distance = np.hypot(x - middle, y - middle - .5)
    turn = np.abs((np.arctan2(x - middle, middle + .5 - y) + np.pi / 5) % (2 * np.pi / 5) - np.pi / 5)
    point = np.stack([distance * np.sin(turn), distance * np.cos(turn)], -1)
    tip, notch = np.array([0, reach]), reach * .382 * np.array([np.sin(np.pi / 5), np.cos(np.pi / 5)])
    side = notch - tip
    return (point - tip) @ np.array([side[1], -side[0]]) >= 0


def red_star():
    return picture([CLEAR, RED], star_mask(PIXELS, PIXELS / 2).astype(int))


def white_star():
    return picture([CLEAR, WHITE], star_mask(PIXELS, PIXELS / 2).astype(int))


def star_and_bars():
    grid = np.zeros((PIXELS, PIXELS * 2), int)
    y, x = np.mgrid[:PIXELS, :PIXELS * 2] + .5
    disc = np.hypot(x - PIXELS, y - PIXELS / 2) <= PIXELS / 2 - 1
    bars = (np.abs(y - PIXELS / 2) <= PIXELS / 8) & (np.abs(x - PIXELS) <= PIXELS - 2)
    grid[bars | disc] = 2
    grid[edged(bars | disc)] = 1
    grid[bars & ~disc] = 2
    grid[1:-1][edged(bars[1:-1] & ~disc[1:-1]) & ~disc[1:-1]] = 1
    grid[disc] = 1
    star = np.zeros_like(disc)
    star[:, PIXELS // 2:PIXELS // 2 + PIXELS] = star_mask(PIXELS, PIXELS / 2 - 2)
    grid[star] = 2
    return picture([CLEAR, BLUE, WHITE], grid)


def serbian_tricolor():
    grid = np.repeat(np.arange(3), PIXELS // 3 + 1)[:PIXELS][:, None].repeat(PIXELS * 3 // 2, 1)
    return picture([RED, TRICOLOR_BLUE, WHITE], grid)


# the flag of docs/OZNAKE.md, drawn from its picture by Chromium, as Python reads no SVG
CHETNIK_FLAG = Path(__file__).resolve().parents[1] / 'docs/references/ww2-yu/cetnicke-uniforme/zastava.png'


def chetnik_flag():
    """The Chetniks' black flag, of docs/OZNAKE.md; twice as many pixels high as the others, so its words still read."""
    flag = Image.open(CHETNIK_FLAG).convert('L')
    high = PIXELS * 2
    grid = np.asarray(flag.resize((round(high * flag.width / flag.height), high), Image.LANCZOS)) > 110
    return picture([(24, 24, 24, 255), WHITE], grid.astype(int))


def number_421():
    grid = np.zeros((PIXELS, PIXELS * 2), int)
    scale = PIXELS // 10
    digits = [np.kron(np.array([[int(c) for c in row] for row in DIGITS[d]]), np.ones((scale, scale), int)) for d in '421']
    width = sum(d.shape[1] for d in digits) + scale * 2
    x, top = (grid.shape[1] - width) // 2, (PIXELS - digits[0].shape[0]) // 2
    for digit in digits:
        grid[top:top + digit.shape[0], x:x + digit.shape[1]] |= digit
        x += digit.shape[1] + scale
    red = grid == 1
    return picture([CLEAR, WHITE, RED], np.where(red, 2, np.where(edged(red), 1, 0)))


if __name__ == '__main__':
    OUT.mkdir(exist_ok=True)
    for draw in (cross, swastika, ndh, red_star, white_star, star_and_bars, number_421, serbian_tricolor, chetnik_flag):
        draw().save(OUT / f"{draw.__name__.replace('_', '-')}.webp", lossless=True)
