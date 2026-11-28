"""Register the 36 redrawn German rifleman poses in the shared atlas."""

from pathlib import Path

from PIL import Image


SOURCE = Path(__file__).resolve().parent
OUTPUT = SOURCE.parents[2] / 'game-ready/vojnici/nemacki-strelac-sprites.webp'
WIDTH, HEIGHT, GUTTER = 240, 228, 4
CENTER, GROUND = 124, 211
# Start frame in the drawing, number of frames, destination row and column.
CLIPS = ((0, 4, 0, 0), (4, 4, 0, 4), (8, 4, 1, 0), (12, 4, 1, 4),
         (16, 4, 2, 0), (20, 4, 2, 4), (24, 8, 3, 0), (32, 4, 4, 0))


def main():
    with Image.open(SOURCE / 'redraw.png') as generated:
        sheet = generated.convert('RGBA')
    assert sheet.size == (1254, 1254)
    sheet.putalpha(sheet.getchannel('A').point(lambda value: 255 if value >= 128 else 0))
    cell = sheet.width // 6
    atlas = Image.new('RGBA', (8 * (WIDTH + 2 * GUTTER), 5 * (HEIGHT + 2 * GUTTER)))
    scale = 180 / 166

    for first, count, row, column in CLIPS:
        for offset in range(count):
            index = first + offset
            x, y = index % 6 * cell, index // 6 * cell
            pose = sheet.crop((x, y, x + cell, y + cell))
            left, top, right, bottom = pose.getbbox(alpha_only=True)
            assert 0 < left < right < cell and 0 < top < bottom < cell
            pose = pose.crop((left, top, right, bottom)).resize(
                (round((right - left) * scale), round((bottom - top) * scale)), Image.Resampling.NEAREST)
            # The raised barrel meets the existing upward projectile origin.
            origin = 123 if first == 20 else 112
            dx = CENTER + round((left - origin) * scale)
            dy = GROUND - pose.height
            assert 0 < dx < dx + pose.width < WIDTH and 0 < dy < dy + pose.height < HEIGHT
            atlas.paste(pose, ((column + offset) * (WIDTH + 2 * GUTTER) + GUTTER + dx,
                               row * (HEIGHT + 2 * GUTTER) + GUTTER + dy))

    atlas.save(OUTPUT, lossless=True, exact=True, method=6)
    with Image.open(OUTPUT) as saved:
        assert saved.tobytes() == atlas.tobytes()


if __name__ == '__main__':
    main()
