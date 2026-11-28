"""Pack the native Italian bearer's 16 poses with a common baseline and padding."""
from pathlib import Path
from PIL import Image

SOURCE = Path(__file__).resolve().parent
OUTPUT = SOURCE.parents[2] / 'game-ready/vojnici/italian-bearer.webp'


def main():
    with Image.open(SOURCE / 'poses.png') as image:
        sheet = image.convert('RGBA')
    sheet.putalpha(sheet.getchannel('A').point(lambda a: 255 if a >= 160 else 0))
    atlas = Image.new('RGBA', (1440, 1312))
    for row in range(4):
        for column in range(4):
            pose = sheet.crop((column * sheet.width // 4, row * sheet.height // 4,
                               (column + 1) * sheet.width // 4, (row + 1) * sheet.height // 4))
            left, top, right, bottom = pose.getbbox(alpha_only=True)
            pivot = (left + right) // 2 if row == 3 else 148
            x, y = 144 + left - pivot, 304 - (bottom - top)
            pose = pose.crop((left, top, right, bottom))
            assert 0 < x < x + pose.width < 352 and 0 < y < y + pose.height < 320
            atlas.paste(pose, (column * 360 + 4 + x, row * 328 + 4 + y))
    atlas.save(OUTPUT, lossless=True, exact=True, method=6)
    with Image.open(OUTPUT) as saved:
        assert atlas.tobytes() == saved.tobytes()


if __name__ == '__main__':
    main()
