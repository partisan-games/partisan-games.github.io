"""Register the drawn NCO rifle attack poses without changing his existing atlases."""

from hashlib import sha256
import json
from pathlib import Path
from PIL import Image

SOURCE = Path(__file__).resolve().parent
OUTPUT = SOURCE.parents[2] / 'game-ready/vojnici'
GUTTER = 4
VIEWS = (
    ('side', 288, 212, 104, 196, 'advance-officer-attack.webp'),
    ('front', 288, 224, 144, 208, 'advance-officer-attack-spreda.webp'),
)


def main():
    source = Image.open(SOURCE / 'poses.png').convert('RGBA')
    # Match the original NCO's binary-alpha pixel art; keep the generated source intact.
    source.putalpha(source.getchannel('A').point(lambda value: 255 if value >= 128 else 0))
    outputs = {}
    for row, (view, width, height, anchor_x, ground, name) in enumerate(VIEWS):
        cells = [source.crop((c * source.width // 4, row * source.height // 2,
                              (c + 1) * source.width // 4, (row + 1) * source.height // 2)) for c in range(4)]
        first = cells[0].getbbox()
        scale = 179 / (first[3] - first[1])
        atlas = Image.new('RGBA', (4 * (width + 2 * GUTTER), height + 2 * GUTTER))
        frames = []
        for column, cell in enumerate(cells):
            left, top, right, bottom = cell.getbbox()
            feet = cell.crop((0, bottom - 30, cell.width, bottom)).getbbox()
            pivot = (feet[0] + feet[2]) / 2
            pose = cell.crop((left, top, right, bottom))
            pose = pose.resize((round(pose.width * scale), round(pose.height * scale)), Image.Resampling.NEAREST)
            x, y = anchor_x - round((pivot - left) * scale), ground - pose.height
            assert 0 < x < x + pose.width < width and 0 < y < y + pose.height < height
            atlas.paste(pose, (column * (width + 2 * GUTTER) + GUTTER + x, GUTTER + y))
            frames.append({'bounds': [x, y, x + pose.width, y + pose.height], 'feetSource': list(feet)})
        path = OUTPUT / name
        atlas.save(path, lossless=True, exact=True, method=6)
        assert Image.open(path).convert('RGBA').tobytes() == atlas.tobytes()
        outputs[view] = {'path': path.relative_to(SOURCE.parents[4]).as_posix(), 'width': width, 'height': height,
                         'anchor': [anchor_x, ground], 'standingPixels': 179, 'gutter': GUTTER,
                         'frames': frames, 'sha256': sha256(path.read_bytes()).hexdigest()}
    (SOURCE / 'registration.json').write_text(json.dumps({
        'sourceSha256': sha256((SOURCE / 'poses.png').read_bytes()).hexdigest(), 'outputs': outputs,
    }, indent=2) + '\n', encoding='utf-8')


if __name__ == '__main__':
    main()
