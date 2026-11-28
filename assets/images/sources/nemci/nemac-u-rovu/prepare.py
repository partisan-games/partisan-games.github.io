"""Pack the unused frontal soldier drawing into the shared Neretva/Otpisani atlas."""

from pathlib import Path
from PIL import Image

SOURCE = Path(__file__).resolve().parent
OUTPUT = SOURCE.parents[2] / 'game-ready/vojnici/nemac-u-rovu.webp'
WIDTH, HEIGHT, GUTTER = 240, 212, 4
ANCHOR_X, GROUND = 120, 196


def main():
    with Image.open(SOURCE / 'poses.png') as image:
        source = image.convert('RGBA')
    assert source.size == (1024, 1536)
    source.putalpha(source.getchannel('A').point(lambda value: 255 if value >= 128 else 0))
    with Image.open(SOURCE / 'death-blood.png') as image:
        death = image.convert('RGBA')
    assert death.size == source.size
    death.putalpha(death.getchannel('A').point(lambda value: 255 if value >= 128 else 0))
    atlas = Image.new('RGBA', (4 * (WIDTH + 2 * GUTTER), 6 * (HEIGHT + 2 * GUTTER)))
    for row in range(6):
        edges = (0, 256, 512, 744, 1024) if row == 5 else (0, 256, 512, 768, 1024)
        for column in range(4):
            drawing = death if row == 5 else source
            pose = drawing.crop((edges[column], row * 256, edges[column + 1], (row + 1) * 256))
            left, top, right, bottom = pose.getbbox(alpha_only=True)
            assert 0 < left < right < pose.width and 0 < top < bottom < pose.height
            pose = pose.crop((left, top, right, bottom))
            if row == column == 0:
                scale = 180 / pose.height
            head = pose.crop((0, 0, pose.width, min(32, pose.height))).getbbox(alpha_only=True)
            pivot = (head[0] + head[2]) / 2 if row < 5 else pose.width / 2
            pose = pose.resize((round(pose.width * scale), round(pose.height * scale)), Image.Resampling.NEAREST)
            x, y = ANCHOR_X - round(pivot * scale), GROUND - pose.height
            assert 0 < x < x + pose.width < WIDTH and 0 < y < y + pose.height < HEIGHT
            atlas.paste(pose, (column * (WIDTH + 2 * GUTTER) + GUTTER + x,
                               row * (HEIGHT + 2 * GUTTER) + GUTTER + y))
    atlas.save(OUTPUT, lossless=True, exact=True, method=6)
    with Image.open(OUTPUT) as saved:
        assert saved.tobytes() == atlas.tobytes()


if __name__ == '__main__':
    main()
