"""Raster export of the existing Trieste cloud polygons; no new drawing or recolour."""
import ast
import hashlib
import json
from pathlib import Path

from PIL import Image, ImageDraw

FOLDER = Path(__file__).resolve().parent
ROOT = FOLDER.parents[4]
SOURCE = ROOT / 'scenes/trieste/Route.js'
OUT = ROOT / 'assets/images/game-ready/scenery'


def main():
    text = SOURCE.read_text(encoding='utf-8')
    colours = ast.literal_eval(text.split('const CLOUD_COLORS = ', 1)[1].split('\n', 1)[0])
    shapes = ast.literal_eval(text.split('const CLOUD_SHAPES = ', 1)[1].split('\nconst VILLAGE_DEPTHS', 1)[0])
    report = {'source': SOURCE.relative_to(ROOT).as_posix(),
              'sourceSha256': hashlib.sha256(SOURCE.read_bytes()).hexdigest(),
              'method': 'Direct 260x44 raster export of existing CLOUD_SHAPES and CLOUD_COLORS; hard pixels, no dithering.',
              'files': []}
    for index, shape in enumerate(shapes):
        image = Image.new('RGBA', (260, 44))
        draw = ImageDraw.Draw(image)
        for colour, points in zip(colours, shape):
            draw.polygon([tuple(point) for point in points], fill=colour)
        path = OUT / f'cloud-trieste-{index}.webp'
        image.save(path, lossless=True, method=6)
        report['files'].append({'path': path.relative_to(ROOT).as_posix(), 'bytes': path.stat().st_size,
                                'sha256': hashlib.sha256(path.read_bytes()).hexdigest()})
    (FOLDER / 'source.json').write_text(json.dumps(report, indent=2) + '\n', encoding='utf-8')
    print(json.dumps(report))


if __name__ == '__main__':
    main()
