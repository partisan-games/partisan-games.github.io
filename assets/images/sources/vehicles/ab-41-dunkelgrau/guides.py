"""Build clean numbered UV guides from the existing AB 41 geometry."""

import json
import runpy
import sys
from collections import Counter
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont


SOURCE = Path(__file__).resolve().parent
ROOT = SOURCE.parents[4]
CELL, GRID = 256, 6
LABELS = {0: 'hull hatches', 4: 'hull wheel arches', 5: 'wheel arch armor',
          11: 'vent grille', 12: 'engine deck grilles', 16: 'wheel arch armor',
          17: 'front vision ports', 19: 'turret plate', 21: 'rear armor hatch',
          22: 'side armor', 32: 'hatch details', 35: 'front vision ports',
          45: 'spoked steel wheel', 46: 'steel wheel hubcap', 47: 'rubber tread',
          48: 'steel wheel hubcap', 49: 'armor panel', 51: 'vent grille',
          52: 'rear armor hatch', 56: 'vent grille', 59: 'hull armor',
          60: 'vision slits', 67: 'rear armor plate', 70: 'steel bracket',
          82: 'hatch hinge', 92: 'tools', 96: 'exhaust muffler'}


def main():
    skin = runpy.run_path(str(ROOT / 'scripts/glb-without-skin.py'))
    decoded = Path(sys.argv[1])
    gltf, binary = skin['glb'].read(decoded)
    font = ImageFont.truetype('C:/Windows/Fonts/arial.ttf', 16)
    borders = {i: Counter() for i in range(len(gltf['images']))}
    for mesh in gltf['meshes']:
        for primitive in mesh['primitives']:
            material = gltf['materials'][primitive['material']]
            texture = material['pbrMetallicRoughness'].get('baseColorTexture')
            if texture is None:
                continue
            entry = gltf['textures'][texture['index']]
            index = entry.get('source', entry.get('extensions', {}).get('EXT_texture_webp', {}).get('source'))
            uv = skin['accessor'](gltf, binary, primitive['attributes']['TEXCOORD_0'])
            faces = skin['accessor'](gltf, binary, primitive['indices']).astype(int).reshape(-1, 3)
            for face in faces:
                points = [tuple(np.round(uv[i], 5)) for i in face]
                for a, b in zip(points, points[1:] + points[:1]):
                    borders[index][tuple(sorted((a, b)))] += 1
    from PIL import Image as PILImage
    import io
    layout = []
    sheets = [Image.new('RGB', (CELL * GRID, CELL * GRID), (84, 87, 89)) for _ in range(3)]
    for index, image in enumerate(gltf['images']):
        view = gltf['bufferViews'][image['bufferView']]
        at = view.get('byteOffset', 0)
        size = PILImage.open(io.BytesIO(binary[at:at + view['byteLength']])).size
        width, height = size
        scale = min(232 / width, 208 / height)
        w, h = round(width * scale), round(height * scale)
        sheet, cell = divmod(index, GRID * GRID)
        col, row = cell % GRID, cell // GRID
        left, top = col * CELL + (CELL - w) // 2, row * CELL + 30 + (208 - h) // 2
        draw = ImageDraw.Draw(sheets[sheet])
        draw.rectangle((col * CELL, row * CELL, (col + 1) * CELL - 1, (row + 1) * CELL - 1), outline=(180, 180, 180), width=2)
        draw.text((col * CELL + 8, row * CELL + 6), f'{index:02d} {LABELS.get(index, "armor / fittings")}', font=font, fill=(245, 245, 245))
        tile = Image.new('RGB', (w, h), (61, 64, 66))
        lines = ImageDraw.Draw(tile)
        for (a, b), count in borders[index].items():
            if count == 1:
                lines.line((a[0] * (w - 1), a[1] * (h - 1), b[0] * (w - 1), b[1] * (h - 1)), fill=(110, 114, 117), width=1)
        if index in (45, 46, 48):
            lines.ellipse((0, 0, w - 1, h - 1), fill=(32, 32, 30), outline=(76, 76, 72), width=1)
            lines.ellipse((w * .16, h * .16, w * .84, h * .84), fill=(61, 64, 66), outline=(94, 97, 99), width=1)
        if index == 47:
            tile.paste((32, 32, 30), (0, 0, w, h))
        sheets[sheet].paste(tile, (left, top))
        layout.append({'image': index, 'sheet': sheet, 'rect': [left, top, w, h], 'size': list(size)})
    for index, sheet in enumerate(sheets):
        sheet.save(SOURCE / f'guide-{index}.png')
    (SOURCE / 'layout.json').write_text(json.dumps({'sheetSize': CELL * GRID, 'cells': layout}, indent=2) + '\n', encoding='utf-8')


if __name__ == '__main__':
    main()
