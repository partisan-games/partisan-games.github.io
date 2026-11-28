"""Pack the machine gunner's native drawings at one scale for game and catalogue."""
from pathlib import Path
from PIL import Image

SOURCE = Path(__file__).resolve().parent
OUTPUT = SOURCE.parents[2] / 'game-ready/vojnici/partisan-lmg-sprites.webp'
WIDTH, HEIGHT, GUTTER = 288, 256, 4
GROUND, CENTER = 244, 128
# Register the cap, not the top magazine, which sometimes reaches above it.
HEAD_PIVOTS = ((130, 127, 128, 119), (149, 150, 147, 150), (122, 116, 112, 109))


def main():
    with Image.open(SOURCE / 'poses.png') as image:
        sheet = image.convert('RGBA')
    sheet.putalpha(sheet.getchannel('A').point(lambda a: 255 if a >= 160 else 0))
    atlas = Image.new('RGBA', (4 * (WIDTH + 8), 5 * (HEIGHT + 8)))
    rows = (0, 315, 600, 830, 1120, 1402)
    assert sheet.size == (1122, 1402)
    for row in range(5):
        columns = (0, 280, 530, 815, 1122) if row == 4 else tuple(i * sheet.width // 4 for i in range(5))
        for column in range(4):
            pose = sheet.crop((columns[column], rows[row], columns[column + 1], rows[row + 1]))
            left, top, right, bottom = pose.getbbox(alpha_only=True)
            assert 0 < left < right < pose.width and 0 < top < bottom < pose.height
            pivot = HEAD_PIVOTS[row][column] if row < 3 else 130
            if row == 4:
                pivot = min((left + right) // 2, CENTER + left - 8)
            x, y = CENTER + left - pivot, GROUND - (bottom - top)
            pose = pose.crop((left, top, right, bottom))
            assert 0 < x < x + pose.width < WIDTH and 0 < y < y + pose.height < HEIGHT
            atlas.paste(pose, (column * (WIDTH + 8) + GUTTER + x, row * (HEIGHT + 8) + GUTTER + y))
    atlas.save(OUTPUT, lossless=True, exact=True, method=6)
    with Image.open(OUTPUT) as saved:
        assert atlas.tobytes() == saved.tobytes()


if __name__ == '__main__':
    main()
