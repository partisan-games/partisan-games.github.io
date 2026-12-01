"""The final scale alignment of the rifleman's crouch and rise cels, from the measurements in scale-alignment/generation.json."""

import json
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
alignment = json.loads((HERE / "scale-alignment" / "generation.json").read_text(encoding="utf-8"))
CEL_WIDTH, CEL_HEIGHT = alignment["geometry"]["paddedCell"]


def cel_box(column, row):
    return (column * CEL_WIDTH, row * CEL_HEIGHT, (column + 1) * CEL_WIDTH, (row + 1) * CEL_HEIGHT)


def nearest(length, scale):
    """The source pixel of each pixel of a side shrunk by `scale`: the one under its centre, as ImageMagick's point
    filter picks it (Pillow's NEAREST picks a few others)."""
    size = round(length * scale)
    return np.minimum(np.floor((np.arange(size) + .5) * length / size).astype(int), length - 1)


def rescaled(cel, frame):
    """A whole padded cel shrunk by the frame's recorded scale with nearest pixels, placed at its recorded offset."""
    pixels = np.asarray(cel)
    small = Image.fromarray(pixels[nearest(cel.height, frame["scale"])][:, nearest(cel.width, frame["scale"])])
    out = Image.new("RGBA", cel.size)
    out.paste(small, tuple(frame["offset"]))
    return out


def align_crouch(atlas):
    """Each of the sixteen crouch cels, in row-major order, at the standing rifleman's scale."""
    for frame in alignment["crouchFrames"]:
        row, column = divmod(frame["frame"], 4)
        box = cel_box(column, row)
        atlas.paste(rescaled(atlas.crop(box), frame), box[:2])


def align_rise(atlas, crouch, standing):
    """The four rise cels at the start of the walk atlas's top row: the aligned crouch's first cel, the two middle cels
    at their recorded scale, and the standing idle's first cel; the rest of the atlas stays as it is."""
    first, *middle, last = alignment["standUp"]
    atlas.paste(crouch.crop(cel_box(0, 0)), cel_box(first["frame"], 0)[:2])
    for frame in middle:
        box = cel_box(frame["frame"], 0)
        atlas.paste(rescaled(atlas.crop(box), frame), box[:2])
    atlas.paste(standing.crop(cel_box(0, 0)), cel_box(last["frame"], 0)[:2])
