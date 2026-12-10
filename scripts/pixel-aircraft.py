"""A pixel-art look of a plane made from its own pictures: the colour picture of each named material of the GLB goes to
the model's pixel-art folder as lossless WebP, under the name its look (core3d/actor/aircraft/bomberLooks.js) loads.
Its markings are add-ons (core3d/markings.js), not in its pictures, so one pixel art serves every army it flies for.

The picture is cut to half its side, sharpened so its edges stay crisp after the cut, and painted in a few colours of
its own, without dithering. A median cut of the whole picture greys its small warm parts, as a wooden propeller, so WARM
of the colours are cut from the warm pixels alone, and the light grey of its whites is painted WHITE. A filter that
wipes the photo's grime smears its panels and frames too (owner), so none is.

python -B scripts/pixel-aircraft.py do-17
"""
import io
import json
import struct
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageEnhance, ImageFilter

AIRCRAFT = Path(__file__).resolve().parents[1] / 'assets/models/aircraft'
# each plane: its folder, and per material the name of its picture and how many colours it takes
SUBJECTS = {
    # the big pictures of the airframe take more colours than the small parts; a white speck's two pixels stay its own
    'do-17': ('dornier-do-17', {
        'fuz-FACES': ('fuselage', 16), 'kr20-FACES': ('wing-left', 16), 'kr21-FACES': ('wing-right', 16),
        'Object16-FACES': ('fin-left', 12), 'Object01-FACES': ('fin-right', 12), 'Cylinder55-FACES': ('engine-left', 12),
        'Cylinder62-FACES': ('engine-right', 12), 'Cylinder02-FACES': ('cowling', 10), 'Cylinder64-FACES': ('nacelle', 10),
        'Torus10-FACES': ('tyre', 6), 'Cylinder37-FACES': ('gear', 8), 'Object09-FACES': ('tailplane', 8),
        'Object10-FACES': ('elevator', 8), 'Object11-FACES': ('rudder', 8), 'Line26-FACES': ('frame', 8),
        'Cylinder51-FACES': ('propeller', 6), 'Cylinder08-FACES': ('spinner', 6), 'Line06-FACES': ('gun', 6),
        'Cylinder56-FACES': ('spinner-tip', 4), 'Sphere02-FACES': ('glazing', 6), 'Box01-FACES_0': ('box', 6),
    }),
}

WARM = 2
# a pixel is warm when its red is this far over its blue, of 255
WARMTH = 25
# a pixel is white when none of its channels is darker than LIGHT
LIGHT, WHITE = 150, (236, 232, 220)


def colour_pictures(path):
    """The colour picture of each material of a GLB, by the material's name, as encoded bytes."""
    data = path.read_bytes()
    length = struct.unpack('<I', data[12:16])[0]
    gltf = json.loads(data[20:20 + length])
    binary = data[28 + length:]
    out = {}
    for material in gltf['materials']:
        texture = material.get('pbrMetallicRoughness', {}).get('baseColorTexture')
        if texture is None:
            continue
        texture = gltf['textures'][texture['index']]
        source = texture.get('extensions', {}).get('EXT_texture_webp', {}).get('source', texture.get('source'))
        view = gltf['bufferViews'][gltf['images'][source]['bufferView']]
        start = view.get('byteOffset', 0)
        out[material['name']] = binary[start:start + view['byteLength']]
    return out


def pixel_art(data, colours):
    """The picture at half its side, sharpened and painted in `colours`, WARM of them its warm parts', and its whites
    WHITE."""
    picture = Image.open(io.BytesIO(data)).convert('RGB')
    cut = picture.resize((picture.width // 2, picture.height // 2), Image.Resampling.BOX)
    small = cut.filter(ImageFilter.UnsharpMask(radius=1.5, percent=120, threshold=2))
    small = ImageEnhance.Color(ImageEnhance.Contrast(small).enhance(1.15)).enhance(1.1)
    pixels = np.asarray(small).reshape(-1, 3).astype(int)
    warm = [tuple(p) for p in pixels[pixels[:, 0] - pixels[:, 2] > WARMTH]]
    palette = small.quantize(colours - WARM, method=Image.Quantize.MEDIANCUT).getpalette()[:3 * (colours - WARM)]
    if warm:
        strip = Image.new('RGB', (len(warm), 1))
        strip.putdata(warm)
        palette += strip.quantize(WARM, method=Image.Quantize.MEDIANCUT).getpalette()[:3 * WARM]
    paints = Image.new('P', (1, 1))
    paints.putpalette(palette + palette[:3] * (256 - len(palette) // 3))
    out = np.asarray(small.quantize(palette=paints, dither=Image.Dither.NONE).convert('RGB')).copy()
    # found before sharpening, which lifts light scratches over LIGHT
    out[np.asarray(cut).min(2) > LIGHT] = WHITE
    return Image.fromarray(out)


def main(name):
    folder, materials = SUBJECTS[name]
    found = colour_pictures(AIRCRAFT / folder / 'model.glb')
    target = AIRCRAFT / folder / 'pixel-art'
    target.mkdir(exist_ok=True)
    for material, (picture, colours) in materials.items():
        pixel_art(found[material], colours).save(target / f'{picture}.webp', lossless=True, method=6)


if __name__ == '__main__':
    main(sys.argv[1])
