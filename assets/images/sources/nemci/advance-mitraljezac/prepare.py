"""Pack the redrawn machine gunner with ground registration and transparent gutters."""

from pathlib import Path
from PIL import Image

SOURCE = Path(__file__).resolve().parent
OUTPUT = SOURCE.parents[2] / 'game-ready/vojnici/advance-gunner.webp'
WIDTH, HEIGHT, GUTTER = 256, 212, 4
ANCHOR_X, GROUND, STANDING = 88, 196, 180
# First source pose, count, destination row, first column.
CLIPS = ((4, 12, 0, 0), (0, 4, 1, 0), (16, 4, 1, 4), (20, 4, 1, 8), (24, 4, 2, 0))


def main():
    with Image.open(SOURCE / 'poses.png') as image:
        source = image.convert('RGBA')
    source.putalpha(source.getchannel('A').point(lambda value: 255 if value >= 128 else 0))
    y_edges = [0] + [i * source.height // 7 + 20 for i in range(1, 7)] + [source.height]
    first = source.crop((0, 0, source.width // 4, y_edges[1]))
    _, top, _, bottom = first.getbbox(alpha_only=True)
    scale = min(1, STANDING / (bottom - top))
    standing_pixels = round((bottom - top) * scale)
    atlas = Image.new('RGBA', (12 * (WIDTH + 2 * GUTTER), 3 * (HEIGHT + 2 * GUTTER)))
    for first, count, row, column in CLIPS:
        for index in range(count):
            original = first + index
            c, r = original % 4, original // 4
            edges = (0, 237, 442, 665, source.width) if r == 6 else tuple(i * source.width // 4 for i in range(5))
            pose = source.crop((edges[c], y_edges[r], edges[c + 1], y_edges[r + 1]))
            left, top, right, bottom = pose.getbbox(alpha_only=True)
            assert 0 < left < right < pose.width and 0 < top < bottom < pose.height, (original, (left, top, right, bottom))
            pose = pose.crop((left, top, right, bottom))
            head = pose.crop((0, 0, pose.width, min(28, pose.height))).getbbox(alpha_only=True)
            pivot = (head[0] + head[2]) / 2
            if first == 24:
                pivot = min(pose.width / 2, 80 / scale)
            pose = pose.resize((round(pose.width * scale), round(pose.height * scale)), Image.Resampling.NEAREST)
            x, y = ANCHOR_X - round(pivot * scale), GROUND - pose.height
            assert 0 < x < x + pose.width < WIDTH and 0 < y < y + pose.height < HEIGHT, (original, x, y, pose.size)
            atlas.paste(pose, ((column + index) * (WIDTH + 2 * GUTTER) + GUTTER + x,
                               row * (HEIGHT + 2 * GUTTER) + GUTTER + y))
    atlas.save(OUTPUT, lossless=True, exact=True, method=6)
    with Image.open(OUTPUT) as saved:
        assert saved.tobytes() == atlas.tobytes()
    print('Standing height', standing_pixels)


if __name__ == '__main__':
    main()
