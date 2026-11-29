"""Register the newly drawn poses into one padded atlas for the scene and catalogue."""

from pathlib import Path
from PIL import Image
from head_proportions import correct_heads

SOURCE = Path(__file__).resolve().parent
OUTPUT = SOURCE.parents[2] / 'game-ready/vojnici/advance-rifleman.webp'
WIDTH, HEIGHT, GUTTER = 224, 192, 4
ANCHOR = (80, 176)
# source sheet, first pose, count, destination row and first column
CLIPS = ((0, 4, 12, 0, 0), (0, 16, 12, 1, 0), (0, 0, 4, 2, 0),
         (0, 28, 3, 2, 4), (0, 31, 1, 2, 7), (1, 0, 4, 2, 8),
         (1, 4, 6, 3, 0), (1, 10, 4, 3, 6), (1, 18, 2, 3, 10), (1, 14, 4, 4, 0))

def main():
    sources = []
    for name in ('movement.png', 'actions.png'):
        with Image.open(SOURCE / name) as image:
            source = image.convert('RGBA')
        source.putalpha(source.getchannel('A').point(lambda value: 255 if value >= 128 else 0))
        sources.append(source)
    atlas = Image.new('RGBA', (12 * (WIDTH + 2 * GUTTER), 5 * (HEIGHT + 2 * GUTTER)))
    for sheet, first, count, row, column in CLIPS:
        source = sources[sheet]
        rows = 8 if sheet == 0 else 5
        for index in range(count):
            pose_index = first + index
            c, r = pose_index % 4, pose_index // 4
            edges = [i * source.width // 4 for i in range(5)]
            if sheet == 1 and r == 0:
                edges[3] = 800
            if sheet == 1 and r == 4:
                edges[1] = 265
            y_edges = [0] + [i * source.height // rows + (25 if sheet == 0 else 0) for i in range(1, rows)] + [source.height]
            pose = source.crop((edges[c], y_edges[r], edges[c + 1], y_edges[r + 1]))
            left, top, right, bottom = pose.getbbox(alpha_only=True)
            assert 0 < left < right < pose.width and 0 < top < bottom < pose.height, (sheet, pose_index, (left, top, right, bottom), pose.size)
            pose = pose.crop((left, top, right, bottom))
            # One scale per source sheet, registered to the standing pose.
            native_standing = 160 if sheet == 0 else SECOND_STANDING
            scale = 160 / native_standing
            head = pose.crop((0, 0, pose.width, min(24, pose.height))).getbbox(alpha_only=True)
            pivot = (head[0] + head[2]) / 2
            if row == 4:
                pivot = min(pose.width / 2, 80 / scale - 8)
            pose = pose.resize((round(pose.width * scale), round(pose.height * scale)), Image.Resampling.NEAREST)
            x, y = ANCHOR[0] - round(pivot * scale), ANCHOR[1] - pose.height
            assert 0 < x < x + pose.width < WIDTH and 0 < y < y + pose.height < HEIGHT
            atlas.paste(pose, ((column + index) * (WIDTH + 2 * GUTTER) + GUTTER + x,
                               row * (HEIGHT + 2 * GUTTER) + GUTTER + y))
    atlas = correct_heads(atlas)
    atlas.save(OUTPUT, lossless=True, exact=True, method=6)

SECOND_STANDING = 213

if __name__ == '__main__':
    main()
