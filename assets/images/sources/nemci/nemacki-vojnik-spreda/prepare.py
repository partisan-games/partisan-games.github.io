"""Register a distinct frontal rifleman's six clips at the catalogue's 180 px standing scale."""

from pathlib import Path

from PIL import Image


SOURCE = Path(__file__).resolve().parent
OUTPUT = SOURCE.parents[2] / 'game-ready/vojnici/nemacki-vojnik-spreda.webp'
WIDTH, HEIGHT, GUTTER = 224, 212, 4
CENTER_X, GROUND = 112, 197
COLUMNS, ROWS = 4, 6


def main():
    with Image.open(SOURCE / 'poses.png') as generated:
        sheet = generated.convert('RGBA')
    sheet.putalpha(sheet.getchannel('A').point(lambda value: 255 if value >= 128 else 0))
    step_x, step_y = WIDTH + 2 * GUTTER, HEIGHT + 2 * GUTTER
    atlas = Image.new('RGBA', (COLUMNS * step_x, ROWS * step_y))
    assert sheet.size == (1024, 1536)

    for row in range(ROWS):
        # The prone pose starts to the left of its nominal cell; the margin still separates it from the fall.
        edges = (0, 256, 512, 744, 1024) if row == 5 else (0, 256, 512, 768, 1024)
        for column in range(COLUMNS):
            cell = sheet.crop((edges[column], row * sheet.height // ROWS, edges[column + 1], (row + 1) * sheet.height // ROWS))
            left, top, right, bottom = cell.getbbox(alpha_only=True)
            assert 0 < left < right < cell.width and 0 < top < bottom < cell.height
            pose = cell.crop((left, top, right, bottom))
            if row == 0 and column == 0:
                scale = 180 / pose.height
                head_band = round(pose.height * .14)
            if row < 5:
                head_left, _, head_right, _ = pose.crop((0, 0, pose.width, head_band)).getbbox(alpha_only=True)
                pivot = (head_left + head_right) / 2
            else:
                pivot = pose.width / 2
            pose = pose.resize((round(pose.width * scale), round(pose.height * scale)), Image.Resampling.NEAREST)
            x = CENTER_X - round(pivot * scale)
            y = GROUND - pose.height
            assert 0 < x < x + pose.width < WIDTH and 0 < y < y + pose.height < HEIGHT
            atlas.paste(pose, (column * step_x + GUTTER + x, row * step_y + GUTTER + y))

    atlas.save(OUTPUT, lossless=True, exact=True, method=6)
    with Image.open(OUTPUT) as saved:
        assert saved.tobytes() == atlas.tobytes()


if __name__ == '__main__':
    main()
