"""Pack the redrawn 180 px poses into the shared game and catalogue atlas."""

from pathlib import Path

from PIL import Image


SOURCE = Path(__file__).resolve().parent
IMAGES = SOURCE.parents[2]
REFERENCE = SOURCE / 'compact-reference.webp'
OUTPUT = IMAGES / 'game-ready/vojnici/partisan-runner-sprites.webp'
WIDTH, HEIGHT, GUTTER = 300, 222, 4
CENTER, GROUND, STANDING_HEIGHT = 150, 200, 180
ROWS = ((0,), (1, 2), (3,), (4,), (5,))
# Share the spare columns beside idle and hit with attack and death.
PACKED = ((0, 0), (1, 0), (0, 4), (2, 0), (2, 4))


def cell_origin(column, row, width, height):
    return (column * (width + 2 * GUTTER) + GUTTER,
            row * (height + 2 * GUTTER) + GUTTER)


def main():
    with Image.open(SOURCE / 'catalog-restyle.png') as generated:
        source = generated.convert('RGBA')
    assert source.size == (1024, 1536)
    source.putalpha(source.getchannel('A').point(lambda value: 255 if value >= 128 else 0))
    with Image.open(REFERENCE) as game:
        reference = game.getchannel('A')

    head_to_sole = source.crop((0, 0, 256, 256)).getbbox(alpha_only=True)
    scale = STANDING_HEIGHT / (head_to_sole[3] - head_to_sole[1])
    reference_scale = STANDING_HEIGHT / 81
    atlas = Image.new('RGBA', (8 * (WIDTH + 2 * GUTTER), 3 * (HEIGHT + 2 * GUTTER)))

    for row, source_rows in enumerate(ROWS):
        for column in range(4 * len(source_rows)):
            source_row, source_column = source_rows[column // 4], column % 4
            # In the fall row the last pose begins 4 px before its nominal cell.
            edges = (0, 256, 512, 750, 1024) if source_row == 5 else (0, 256, 512, 768, 1024)
            pose = source.crop((edges[source_column], source_row * 256,
                                edges[source_column + 1], (source_row + 1) * 256))
            pose = pose.crop(pose.getbbox(alpha_only=True))
            pose = pose.resize((round(pose.width * scale), round(pose.height * scale)), Image.Resampling.NEAREST)

            old_x, old_y = cell_origin(column, row, 160, 144)
            _, _, right, sole = reference.crop((old_x, old_y, old_x + 160, old_y + 144)).getbbox()
            # Register the new silhouette on the old right edge and sole height, including airborne frames.
            x = CENTER + round((right - 82.5) * reference_scale) - pose.width
            y = GROUND + round((sole - 140) * reference_scale) - pose.height
            assert 0 < x < x + pose.width < WIDTH and 0 < y < y + pose.height < HEIGHT
            packed_row, first_column = PACKED[row]
            cell_x, cell_y = cell_origin(column + first_column, packed_row, WIDTH, HEIGHT)
            atlas.paste(pose, (cell_x + x, cell_y + y))

    atlas.save(OUTPUT, lossless=True, exact=True, method=6)
    with Image.open(OUTPUT) as saved:
        assert saved.tobytes() == atlas.tobytes()


if __name__ == '__main__':
    main()
