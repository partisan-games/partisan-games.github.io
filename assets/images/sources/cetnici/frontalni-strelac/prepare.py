"""Pack the newly drawn front rifleman and his three upper-body cover looks."""
from pathlib import Path
import json
import hashlib
from PIL import Image

SOURCE = Path(__file__).resolve().parent
TARGET = SOURCE.parents[2] / 'game-ready/vojnici'
GUTTER = 4


def sheet(name):
    image = Image.open(SOURCE / name).convert('RGBA')
    image.putalpha(image.getchannel('A').point(lambda a: 255 if a >= 200 else 0))
    return image


def pose(image, column, row, columns, edges):
    cell = image.crop((column * image.width // columns, edges[row],
                       (column + 1) * image.width // columns, edges[row + 1]))
    bounds = cell.getbbox(alpha_only=True)
    assert bounds and bounds[0] > 0 and bounds[2] < cell.width
    assert bounds[1] > 0 and bounds[3] < cell.height
    return cell.crop(bounds)


def pack(image, picture, column, row, cell, scale):
    width, height = cell
    picture = picture.resize((round(picture.width * scale), round(picture.height * scale)), Image.Resampling.NEAREST)
    x, y = (width - picture.width) // 2, height - 2 - picture.height
    assert x >= 2 and y >= 2
    image.paste(picture, (column * (width + 8) + 4 + x, row * (height + 8) + 4 + y))


def main():
    image = sheet('poses.png')
    full = [pose(image, i % 4, i // 4, 4, [0, 443, 887]) for i in range(7)]
    scale = 180 / full[0].height
    atlas = Image.new('RGBA', (7 * 216, 196))
    for i, picture in enumerate(full):
        pack(atlas, picture, i, 0, (208, 188), scale)
    atlas.save(TARGET / 'cetnici-spreda-celo.webp', lossless=True, exact=True, method=6)

    image = sheet('cover-poses.png')
    cover = [[pose(image, col, row, 3, [100, 414, 770, 1130, 1536]) for col in range(3)] for row in range(4)]
    scale = min(68 / max(p.height for row in cover for p in row),
                60 / max(p.width for row in cover for p in row))
    atlas = Image.new('RGBA', (3 * 72, 4 * 80))
    for row in range(4):
        for col in range(3):
            pack(atlas, cover[row][col], col, row, (64, 72), scale)
    atlas.save(TARGET / 'cetnici-spreda.webp', lossless=True, exact=True, method=6)
    manifest = SOURCE / 'generation.json'
    data = json.loads(manifest.read_text(encoding='utf-8'))
    data['sha256'] = {name: hashlib.sha256((SOURCE / name).read_bytes()).hexdigest()
                      for name in ['poses.png', 'cover-poses.png', 'prepare.py']}
    data['outputs'] = {name: {'sha256': hashlib.sha256((TARGET / name).read_bytes()).hexdigest(),
                            'size': list(Image.open(TARGET / name).size)}
                       for name in ['cetnici-spreda-celo.webp', 'cetnici-spreda.webp']}
    manifest.write_text(json.dumps(data, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
    print('Prepared full figure and all three cover variants with 4px transparent gutters.')


if __name__ == '__main__':
    main()
