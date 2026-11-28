"""Register 24 drawn poses without resizing; game and catalogue share the result."""

from pathlib import Path
from PIL import Image

SOURCE = Path(__file__).resolve().parent
OUTPUT = SOURCE.parents[2] / 'game-ready/vojnici/otpisani-submachine-gunner-pixel-sprites.webp'
WIDTH, HEIGHT, GUTTER = 256, 256, 4
ANCHOR_X, GROUND = 128, 244


def main():
    with Image.open(SOURCE / 'actions.png') as image:
        source = image.convert('RGBA')
    # The generator supplied a translucent backdrop; retain only the drawn figures.
    source.putalpha(source.getchannel('A').point(lambda value: 255 if value >= 128 else 0))
    assert source.size == (1024, 1536)
    atlas = Image.new('RGBA', (4 * (WIDTH + 2 * GUTTER), 6 * (HEIGHT + 2 * GUTTER)))
    for row in range(6):
        for column in range(4):
            pose = source.crop((column * 256, row * 256, (column + 1) * 256, (row + 1) * 256))
            left, top, right, bottom = pose.getbbox(alpha_only=True)
            assert 0 < left < right < 256 and 0 < top < bottom < 256
            # Register standing poses by the helmet, retaining the sideways hit motion.
            head = pose.crop((0, top, 256, top + 24)).getbbox(alpha_only=True)
            pivot = round((head[0] + head[2]) / 2) if row < 4 else 130
            if row == 5:
                pivot = round((left + right) / 2)
            x, y = ANCHOR_X + left - pivot, GROUND - (bottom - top)
            pose = pose.crop((left, top, right, bottom))
            assert 0 < x < x + pose.width < WIDTH and 0 < y < y + pose.height < HEIGHT
            atlas.paste(pose, (column * (WIDTH + 2 * GUTTER) + GUTTER + x,
                               row * (HEIGHT + 2 * GUTTER) + GUTTER + y))
    atlas.save(OUTPUT, lossless=True, exact=True, method=6)
    with Image.open(OUTPUT) as saved:
        assert saved.tobytes() == atlas.tobytes()


if __name__ == '__main__':
    main()
