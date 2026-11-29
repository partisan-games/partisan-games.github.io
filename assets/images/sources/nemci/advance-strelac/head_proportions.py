"""Technical scaling of existing head pixels, anchored at the neck; no drawing."""
from pathlib import Path
import json
from PIL import Image, ImageDraw, ImageChops

SOURCE = Path(__file__).resolve().parent
SCALE = .86


def correct_heads(atlas):
    measured = json.loads((SOURCE / 'head-proportions.json').read_text(encoding='utf-8'))
    changed = 0
    for frame in measured['frames']:
        row, column = frame['row'], frame['column']
        x, y = column * 232 + 4, row * 200 + 4
        cell = atlas.crop((x, y, x + 224, y + 192))
        fx0, fy0, fx1, fy1 = frame['face']
        left, top, right, bottom = fx0 - 26, fy0 - 25, fx1 + 7, fy1
        neck = ((fx0 + fx1) / 2 - 2, bottom - 1)
        polygon = [(left, top), (right, top), (right, fy0 + 2),
                   (fx1 + 2, fy0 + 2), (fx1 + 2, bottom), (left, bottom)]
        if row == 4 and column == 2:
            polygon = [(69, 73), (111, 73), (111, 114), (82, 118),
                       (74, 112), (72, 101), (67, 89)]
            neck = (75, 104)
        elif row == 4 and column == 3:
            polygon = [(119, 128), (146, 128), (151, 159), (135, 163),
                       (119, 163), (110, 156), (109, 145)]
            neck = (115, 150)
        mask = Image.new('L', cell.size)
        ImageDraw.Draw(mask).polygon(polygon, fill=255)
        head = cell.copy()
        head.putalpha(ImageChops.multiply(cell.getchannel('A'), mask))
        ax, ay = neck
        fitted = head.transform(cell.size, Image.Transform.AFFINE,
                                (1 / SCALE, 0, ax * (1 - 1 / SCALE),
                                 0, 1 / SCALE, ay * (1 - 1 / SCALE)),
                                resample=Image.Resampling.NEAREST)
        edited = cell.copy()
        edited.paste((0, 0, 0, 0), mask=mask)
        edited.alpha_composite(fitted)
        # Protect every pixel outside the measured head, including the weapon.
        edited = Image.composite(edited, cell, mask)
        difference = ImageChops.difference(cell, edited)
        for channel in difference.split():
            assert ImageChops.multiply(channel, ImageChops.invert(mask)).getbbox() is None
        assert edited.getbbox(alpha_only=True)
        atlas.paste(edited, (x, y))
        changed += 1
    assert changed == 52
    return atlas
