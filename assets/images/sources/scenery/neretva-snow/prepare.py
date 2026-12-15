"""Extract generated snow onto the saved backgrounds; never repaint game geometry.

Run from the repository root: python -B assets/images/sources/scenery/neretva-snow/prepare.py
Requires Pillow and numpy. Input generators and exact prompts live beside this file.
"""
from pathlib import Path
import hashlib
import json

import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
BACKGROUND = ROOT / 'assets/images/background'


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def modal_grid(array):
    """Use the modal RGB of every 2x2 cell; ties prefer the first pixel."""
    height, width, _ = array.shape
    cells = array.reshape(height // 2, 2, width // 2, 2, 3).transpose(0, 2, 1, 3, 4)
    cells = cells.reshape(height // 2, width // 2, 4, 3)
    equal = np.all(cells[:, :, :, None, :] == cells[:, :, None, :, :], axis=-1)
    best = equal.sum(axis=-1).argmax(axis=-1)
    result = np.take_along_axis(cells, best[:, :, None, None], axis=2)[:, :, 0]
    return result.repeat(2, axis=0).repeat(2, axis=1)


def allowed_region(stage):
    mask = Image.new('L', (1536, 1024))
    draw = ImageDraw.Draw(mask)
    if stage == 'nemci':
        draw.rectangle((0, 0, 1535, 165), fill=255)
    elif stage == 'cetnici':
        # Protect the entire bridge, its piers, the water and the near playing field.
        draw.polygon([(440, 0), (1535, 0), (1535, 83), (1300, 112),
                      (1000, 157), (800, 168), (600, 146), (440, 153)], fill=255)
    else:
        # Distant mountain saddle only; houses, bridge and near limestone stay original.
        draw.polygon([(465, 295), (540, 266), (640, 267), (720, 281),
                      (875, 282), (1000, 233), (1140, 220), (1170, 255),
                      (1150, 310), (1010, 340), (890, 350), (850, 390),
                      (805, 400), (780, 452), (730, 460), (700, 420),
                      (650, 395), (580, 370), (520, 340)], fill=255)
        # Small generated melting remnants on bare ground, away from the walk path.
        for box in [(638, 540, 680, 565), (745, 547, 790, 565),
                    (1000, 510, 1040, 524), (1270, 510, 1300, 525),
                    (750, 806, 807, 824)]:
            draw.rectangle(box, fill=255)
    return np.asarray(mask) > 0


def main():
    inputs = json.loads((HERE / 'before.json').read_text('utf-8'))
    previous = json.loads((HERE / 'preparation.json').read_text('utf-8')) if (HERE / 'preparation.json').exists() else {}
    report = {}
    for item in json.loads((HERE / 'prompts.json').read_text('utf-8')):
        stage, name = item['id'], item['file']
        baseline = HERE / 'before' / (name + '.png')
        generated = HERE / 'generated' / (stage + '.png')
        assert sha(baseline) == inputs[f'assets/images/background/{name}.png']
        for extension in ('png', 'webp'):
            path = BACKGROUND / (name + '.' + extension)
            accepted = {inputs[f'assets/images/background/{path.name}']}
            if stage in previous:
                accepted.add(previous[stage]['outputs'][extension]['sha256'])
            assert sha(path) in accepted, f'Independent edit detected: {path}'
        original = np.array(Image.open(baseline).convert('RGB'))
        raw = Image.open(generated).convert('RGB')
        assert raw.size == (1536, 1024), f'Unexpected generated size: {raw.size}'
        drawn = modal_grid(np.array(raw))
        # Bright, cool additions to original dark slopes are the generator's snow.
        signed = drawn.astype(np.int16)
        brightening = (signed - original.astype(np.int16)).mean(axis=2)
        snow = ((signed.min(axis=2) >= 110) & (signed.max(axis=2) - signed.min(axis=2) <= 60)
                & (signed[:, :, 2] >= signed[:, :, 0] - 5) & (brightening > 18))
        # An entire snow pixel is a 2x2 cell; preserve all pixels outside selected cells.
        snow = (snow.reshape(512, 2, 768, 2).mean(axis=(1, 3)) >= .75).repeat(2, 0).repeat(2, 1)
        allowed = allowed_region(stage)
        allowed = allowed.reshape(512, 2, 768, 2).all(axis=(1, 3)).repeat(2, 0).repeat(2, 1)
        mask = snow & allowed
        # Limit added snow to sixteen generator-derived shades, with no new painting.
        swatch = Image.fromarray(drawn[mask].reshape(-1, 1, 3))
        swatch = np.array(swatch.quantize(colors=16, dither=Image.Dither.NONE).convert('RGB')).reshape(-1, 3)
        result = original.copy()
        result[mask] = swatch
        assert np.array_equal(result[~mask], original[~mask])
        output = Image.fromarray(result)
        png, webp = (BACKGROUND / (name + '.' + extension) for extension in ('png', 'webp'))
        output.save(png)
        # Same delivery recipe as scripts/webp-backgrounds.py, applied only to these inputs.
        output.save(webp, 'WEBP', quality=90, method=6)
        Image.fromarray((mask * 255).astype('uint8')).save(HERE / (stage + '-mask.png'))
        count = int(mask.sum())
        report[stage] = {
            'baselineSha256': sha(baseline), 'generatedSha256': sha(generated),
            'dimensions': [1536, 1024], 'snowGrid': [2, 2], 'addedSnowPaletteMax': 16,
            'selectedSnowPixels': count, 'selectedPercent': round(count * 100 / mask.size, 4),
            'protectedPixelsIdenticalInPng': True,
            'outputs': {extension: {'path': path.relative_to(ROOT).as_posix(), 'sha256': sha(path),
                                    'bytes': path.stat().st_size}
                        for extension, path in [('png', png), ('webp', webp)]},
        }
        print(stage, count, 'snow pixels;', report[stage]['selectedPercent'], 'percent of canvas')
    (HERE / 'preparation.json').write_text(json.dumps(report, indent=2) + '\n', encoding='utf-8')


if __name__ == '__main__':
    main()
