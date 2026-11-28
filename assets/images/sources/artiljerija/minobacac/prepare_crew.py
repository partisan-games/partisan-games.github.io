"""Pack both redrawn mortar crews, with their own fall poses and a common ground line."""

from pathlib import Path

from PIL import Image


SOURCE = Path(__file__).resolve().parent
OUTPUT = SOURCE.parents[2] / 'game-ready/artiljerija/minobacac/posada-sprites.webp'
WIDTH, HEIGHT, GUTTER = 240, 212, 4
ANCHOR_X, GROUND = 110, 196
EDGES_X = (0, 295, 590, 885, 1160, 1470, 1774)
EDGES_Y = (0, 375, 635, 887)
FEET_ACROSS = (.5, .34, .41)


def main():
    with Image.open(SOURCE / 'crew-redraw.png') as source:
        sheet = source.convert('RGBA')
    assert sheet.size == (EDGES_X[-1], EDGES_Y[-1])
    sheet.putalpha(sheet.getchannel('A').point(lambda value: 255 if value >= 128 else 0))
    step_x, step_y = WIDTH + 2 * GUTTER, HEIGHT + 2 * GUTTER
    atlas = Image.new('RGBA', (step_x * 6, step_y * 3))

    scales, kneeling_left = [], []
    for row in range(3):
        for column in range(6):
            pose = sheet.crop((EDGES_X[column], EDGES_Y[row], EDGES_X[column + 1], EDGES_Y[row + 1]))
            left, top, right, bottom = pose.getbbox(alpha_only=True)
            assert 0 < left < right < pose.width and 0 < top < bottom < pose.height
            pose = pose.crop((left, top, right, bottom))
            army = column // 3 if row == 0 else row - 1
            if row == 0 and column % 3 == 0:
                scales.append(180 / pose.height)
            scale = scales[army]
            pose = pose.resize((round(pose.width * scale), round(pose.height * scale)), Image.Resampling.NEAREST)
            if row == 0:
                x = ANCHOR_X - round(pose.width * FEET_ACROSS[column % 3])
                if column % 3 == 2:
                    kneeling_left.append(x)
            else:
                x = kneeling_left[army]
            y = GROUND - pose.height
            assert 0 < x < x + pose.width < WIDTH and 0 < y < y + pose.height < HEIGHT
            atlas.paste(pose, (column * step_x + GUTTER + x, row * step_y + GUTTER + y))

    atlas.save(OUTPUT, lossless=True, exact=True, method=6)
    with Image.open(OUTPUT) as saved:
        assert saved.tobytes() == atlas.tobytes()


if __name__ == '__main__':
    main()
