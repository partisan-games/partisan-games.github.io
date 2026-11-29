"""Pack the rifleman's native poses, using the wound edit only for the fall row."""
from pathlib import Path
from runpy import run_path
from PIL import Image

SOURCE = Path(__file__).resolve().parent
OUTPUT = SOURCE.parents[2] / 'game-ready/vojnici/partizanski-kurir-sprites.webp'
WIDTH, HEIGHT, GUTTER, GROUND = 288, 256, 4, 244


def main():
    images = []
    for name in ('poses.png', 'wounded.png'):
        with Image.open(SOURCE / name) as image:
            sheet = image.convert('RGBA')
        assert sheet.size == (948, 1659)
        sheet.putalpha(sheet.getchannel('A').point(lambda a: 255 if a >= 160 else 0))
        images.append(sheet)
    atlas = Image.new('RGBA', (1184, 1848))
    for row in range(7):
        sheet = images[row == 2]
        edges = (0, 237, 465, 680, 948) if row == 2 else (0, 237, 474, 711, 948)
        for column in range(4):
            source_column = (0, 3, 0, 3)[column] if row == 0 else (0, 1, 0, 1)[column] if row == 3 else column
            pose = sheet.crop((edges[source_column], row * 237, edges[source_column + 1], (row + 1) * 237))
            left, top, right, bottom = pose.getbbox(alpha_only=True)
            assert 0 < left < right < pose.width and 0 < top < bottom < pose.height
            if row in (0, 1, 6):
                cap = pose.crop((0, top, pose.width, top + 16)).getbbox(alpha_only=True)
                pivot = (cap[0] + cap[2]) // 2
            elif row in (3, 4):
                pivot = ((122, 117, 111, 105), (122, 118, 112, 107))[row - 3][source_column]
            elif row == 5:
                pivot = (98, 94, 95, 94)[column]
            else:
                pivot = (left + right) // 2
            x, y = 128 + left - pivot, GROUND - (bottom - top)
            pose = pose.crop((left, top, right, bottom))
            assert 0 < x < x + pose.width < WIDTH and 0 < y < y + pose.height < HEIGHT
            atlas.paste(pose, (column * 296 + GUTTER + x, row * 264 + GUTTER + y))
    atlas.save(OUTPUT, lossless=True, exact=True, method=6)
    with Image.open(OUTPUT) as saved:
        assert atlas.tobytes() == saved.tobytes()


if __name__ == '__main__':
    main()
    run_path(str(SOURCE.parent / 'courier-idle' / 'prepare.py'), run_name='__main__')
