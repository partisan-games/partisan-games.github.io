"""Prepare the generated first-person overlays at the rifle sprite's resolution."""

from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import binary_erosion, distance_transform_edt


SOURCE = Path(__file__).resolve().parent
OUTPUT = SOURCE.parents[2] / 'game-ready/rajlovac-fps'
SIZE = (576, 280)


def prepare(name):
    with Image.open(SOURCE / f'{name}-generated.png') as picture:
        rgba = np.array(picture.convert('RGBA').resize(SIZE, Image.Resampling.NEAREST))
    rgb = rgba[..., :3]
    visible = rgba[..., 3] >= 128
    edge = visible & ~binary_erosion(visible, iterations=3, border_value=1)
    red, green, blue = rgb.astype(int).transpose(2, 0, 1)
    matte = edge & (red >= 198) & (red - blue >= 115) & ((red - green >= 68) | (green >= 188))
    nearest = distance_transform_edt(~(visible & ~matte), return_distances=False, return_indices=True)
    rgb[matte] = rgb[tuple(nearest[:, matte])]

    # Derive the palette from opaque pixels so their transparent surround cannot tint it.
    palette = Image.fromarray(rgb[visible][None, ...]).quantize(96, dither=Image.Dither.NONE)
    output = Image.fromarray(rgb).quantize(palette=palette, dither=Image.Dither.NONE).convert('RGBA')
    output.putalpha(Image.fromarray(np.where(visible, 255, 0).astype(np.uint8)))
    output.save(OUTPUT / f'{name}.webp', lossless=True, method=6)


if __name__ == '__main__':
    OUTPUT.mkdir(parents=True, exist_ok=True)
    for weapon in ('mp40', 'bren'):
        prepare(weapon)
