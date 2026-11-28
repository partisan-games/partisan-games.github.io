"""Register the gunner's drawn kneel, crouched steps, frontal burst, hit and fall."""

from pathlib import Path
from PIL import Image

SOURCE = Path(__file__).resolve().parent
OUTPUT = SOURCE.parents[2] / 'game-ready/vojnici/otpisani-machine-gunner-pixel-sprites.webp'
WIDTH, HEIGHT, GUTTER = 288, 256, 4
ANCHOR_X, GROUND = 144, 244


def main():
    images = []
    for name in ('actions.png', 'slim-barrel.png'):
        with Image.open(SOURCE / name) as image:
            source = image.convert('RGBA')
        source.putalpha(source.getchannel('A').point(lambda value: 255 if value >= 128 else 0))
        assert source.size == (1024, 1536)
        images.append(source)
    atlas = Image.new('RGBA', (4 * (WIDTH + 2 * GUTTER), 6 * (HEIGHT + 2 * GUTTER)))
    for row in range(6):
        source = images[row >= 3]
        # Fallen poses cross the nominal source grid, but have clear gaps here.
        edges = (0, 230, 480, 739, 1024) if row == 5 else (0, 256, 512, 768, 1024)
        for column in range(4):
            source_row = 1 if row == 2 else row
            pose = source.crop((edges[column], source_row * 256, edges[column + 1], (source_row + 1) * 256))
            if row == 2:
                # A mirrored full pose keeps his gloves and long gun in both directions.
                pose = pose.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
            left, top, right, bottom = pose.getbbox(alpha_only=True)
            assert 0 < left < right < pose.width and 0 < top < bottom < pose.height
            pivot = (left + right) // 2 if row == 5 else 128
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
