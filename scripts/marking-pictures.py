"""The pictures of the markings a model wears as add-ons (AR-48), drawn as pixel art in assets/images/markings:

- cross: the Balkenkreuz of 1940 to 1943, black edged in white, its arms reaching their ends black;
- swastika: the Luftwaffe fin band of 1939 to 1941, a black swastika on its corner in a white disc on a red band;
- ndh: the red and white chequerboard of the NDH air force, five by five, white in its corners, as on its Do 17s;
- red-star: the red star of the partisans, edged in white.

Each is drawn pixel by pixel, PIXELS high, in its own colours only, every pixel opaque or clear.

python -B scripts/marking-pictures.py
"""
from pathlib import Path

import numpy as np
from PIL import Image

OUT = Path(__file__).resolve().parents[1] / 'assets/images/markings'
PIXELS = 32
CLEAR, BLACK, WHITE, RED = (0, 0, 0, 0), (20, 20, 20, 255), (240, 238, 230, 255), (200, 20, 20, 255)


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


def red_star():
    y, x = np.mgrid[:PIXELS, :PIXELS] + .5
    middle, reach = PIXELS / 2, PIXELS / 2 - 1
    # each point folded into the tenth of the star around its nearest tip, the tip straight up
    distance = np.hypot(x - middle, y - middle - .5)
    turn = np.abs((np.arctan2(x - middle, middle + .5 - y) + np.pi / 5) % (2 * np.pi / 5) - np.pi / 5)
    point = np.stack([distance * np.sin(turn), distance * np.cos(turn)], -1)
    tip, notch = np.array([0, reach]), reach * .382 * np.array([np.sin(np.pi / 5), np.cos(np.pi / 5)])
    side = notch - tip
    star = (point - tip) @ np.array([side[1], -side[0]]) >= 0
    return picture([CLEAR, WHITE, RED], np.where(star, 2, np.where(edged(star), 1, 0)))

if __name__ == '__main__':
    OUT.mkdir(exist_ok=True)
    for draw in (cross, swastika, ndh, red_star):
        draw().save(OUT / f"{draw.__name__.replace('_', '-')}.webp", lossless=True)
