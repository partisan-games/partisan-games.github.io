"""Paint the Do 17's pictures over in the markings of the air force of the NDH in 1941–1944: the square red and white
chequerboard of 5 by 5, white in its corners, on the wings, the fuselage and the fin, in place of the German crosses and
the swastika on its red band ([AVIONI](../docs/AVIONI.md), [OZNAKE](../docs/OZNAKE.md)). The places and sizes of the
German markings are measured on the model's own pictures, the crosses by their black and white, the band by its red.

python -B scripts/do17-ndh-markings.py   (reads the model, under Draco, through a copy, and writes the
                                          five pictures to assets/models/aircraft/dornier-do-17/ndh/)
"""
import io
import json
import shutil
import struct
import subprocess
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
MODEL = ROOT / 'assets/models/aircraft/dornier-do-17/model.glb'
OUT = MODEL.parent / 'ndh'
RED, WHITE = (221, 0, 0), (240, 240, 236)

# the picture of each material, by the name it gets, and the chequerboards on it: centre and side, in pixels
CROSSES = {
    'kr21-FACES': ('wing-right', [((201.5, 131.5), 50), ((138.5, 383.5), 50)]),
    'kr20-FACES': ('wing-left', [((201, 134), 50), ((137, 381.5), 50)]),
    'fuz-FACES': ('fuselage', [((348, 30), 26), ((347.5, 149.5), 26)]),
}
# the fins: the red band, painted over in the camouflage under it, and the chequerboard where its white disc was
BAND = (116, 32, 251, 85)
FINS = {'Object16-FACES': 'fin-left', 'Object01-FACES': 'fin-right'}
FIN_MARK = ((195, 58.5), 42)


def chequerboard(draw, centre, side):
    x0, y0, cell = centre[0] - side / 2, centre[1] - side / 2, side / 5
    for row in range(5):
        for column in range(5):
            colour = WHITE if (row + column) % 2 == 0 else RED
            draw.rectangle([x0 + column * cell, y0 + row * cell, x0 + (column + 1) * cell - 1, y0 + (row + 1) * cell - 1],
                           fill=colour)


def pictures(glb):
    data = glb.read_bytes()
    length = struct.unpack_from('<I', data, 12)[0]
    gltf = json.loads(data[20:20 + length])
    start = 20 + length + 8
    for material in gltf['materials']:
        texture = material.get('pbrMetallicRoughness', {}).get('baseColorTexture')
        if not texture:
            continue
        texture = gltf['textures'][texture['index']]
        source = texture.get('source', texture.get('extensions', {}).get('EXT_texture_webp', {}).get('source'))
        view = gltf['bufferViews'][gltf['images'][source]['bufferView']]
        offset = start + view.get('byteOffset', 0)
        yield material['name'], Image.open(io.BytesIO(data[offset:offset + view['byteLength']])).convert('RGB')


def main():
    with tempfile.TemporaryDirectory() as folder:
        copy = Path(folder) / 'model.glb'
        shutil.copy(MODEL, copy)
        subprocess.run(['node', str(ROOT / 'scripts/glb-draco.mjs'), str(copy), '--undo'], check=True, shell=False)
        found = dict(pictures(copy))
    OUT.mkdir(exist_ok=True)
    for material, (name, marks) in CROSSES.items():
        picture = found[material].copy()
        draw = ImageDraw.Draw(picture)
        for centre, side in marks:
            chequerboard(draw, centre, side)
        picture.save(OUT / f'{name}.webp', quality=90)
    for material, name in FINS.items():
        picture = found[material].copy()
        pixels = picture.load()
        left, top, right, bottom = BAND
        for x in range(left, right + 1):
            under = pixels[x, bottom + 3]
            for y in range(top, bottom + 1):
                pixels[x, y] = under
        chequerboard(ImageDraw.Draw(picture), *FIN_MARK)
        picture.save(OUT / f'{name}.webp', quality=90)


if __name__ == '__main__':
    main()
