"""Pack the approved partisan drawings without shrinking the walking poses."""
from pathlib import Path
from runpy import run_path
from PIL import Image

SOURCE = Path(__file__).resolve().parent
OUTPUT = SOURCE.parents[2] / 'game-ready/vojnici/partisan-bearer.webp'


def main():
    images = []
    for name in ('poses.png', 'wounded.png'):
        with Image.open(SOURCE / name) as image:
            sheet = image.convert('RGBA')
        sheet.putalpha(sheet.getchannel('A').point(lambda a: 255 if a >= 160 else 0))
        images.append(sheet)
    atlas = Image.new('RGBA', (1440, 1056))
    for row in range(4):
        sheet = images[row >= 2]
        for column in range(4):
            pose = sheet.crop((column * sheet.width // 4, row * sheet.height // 4,
                               (column + 1) * sheet.width // 4, (row + 1) * sheet.height // 4))
            left, top, right, bottom = pose.getbbox(alpha_only=True)
            pivot = (left + right) // 2 if row == 3 else 154
            x, y = 144 + left - pivot, 244 - (bottom - top)
            pose = pose.crop((left, top, right, bottom))
            assert 0 < x < x + pose.width < 352 and 0 < y < y + pose.height < 256
            atlas.paste(pose, (column * 360 + 4 + x, row * 264 + 4 + y))
    atlas.save(OUTPUT, lossless=True, exact=True, method=6)
    with Image.open(OUTPUT) as saved:
        assert atlas.tobytes() == saved.tobytes()


if __name__ == '__main__':
    main()
    run_path(str(SOURCE.parent / 'bearer-cap-cleanup' / 'prepare.py'), run_name='__main__')
