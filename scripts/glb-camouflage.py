"""Paint the three-tone camouflage of German armoured trains on GLB models without pictures: wavy bands of Olivgrün,
each with a band of Rotbraun beside it, over Dunkelgelb, sprayed down from the roof as on the tank-afv.com drawing of
the BR 57 (docs/references/ww2-yu/oklopni-voz-br57). The bands are drawn here, one picture repeating along the train,
and laid on the material `paint` from where each triangle faces: its sides and ends from the side, its roof from above,
so a band runs on over the roof. A corner its triangles share across a turn of the face is split, so each keeps its own
place in the picture. The paint's colour turns white, as the picture carries it, and the shade baked into the corners
stays. Works on a model without Draco (scripts/glb-draco.mjs --undo), and run once.

python -B scripts/glb-camouflage.py   (rewrites the models in CARS in place)
"""
import importlib.util
import io
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

here = Path(__file__).parent
spec = importlib.util.spec_from_file_location('without_pieces', here / 'glb-without-pieces.py')
pieces = importlib.util.module_from_spec(spec)
spec.loader.exec_module(pieces)
skin = pieces.skin
spec = importlib.util.spec_from_file_location('paint_vehicles', here / 'paint-vehicles.py')
paint = importlib.util.module_from_spec(spec)
spec.loader.exec_module(paint)

# the picture repeats every TILE along the train and is HIGH high, in the models' millimetres of their 1:72 print
TILE, HIGH, PIXELS = 120, 75, 512
# the green bands in a TILE, as on the drawing, about 2.9 m apart on the real train
BANDS = 3
# Olivgrün (RAL 6003) and Rotbraun (RAL 8017) of the German three-tone scheme from 1943, the shades model makers paint
# them, approximations as Dunkelgelb is
OLIVGRUEN, ROTBRAUN = [.36, .40, .25], [.42, .26, .18]
CARS = {
    'assets/models/vehicle/train/br57-armored/model.glb': 0,
    # the tender's bands start elsewhere in the picture than the engine's, so the two do not repeat each other
    'assets/models/vehicle/train/br57-armored-tender/model.glb': .37,
}


def band(rng, x, width):
    """The outline of a band down from above the roof to below the skirt, wavering about `x`, `width` wide on average."""
    t = np.linspace(-.05, 1.05, 60)
    sway = rng.uniform(.05, .09) * TILE * np.sin(2 * np.pi * (t * rng.uniform(.4, .9) + rng.uniform(0, 1)))
    middle = x + rng.uniform(-.12, .12) * TILE * t + sway
    half = width / 2 * (1 + .3 * np.sin(2 * np.pi * (t * rng.uniform(1, 2) + rng.uniform(0, 1))))
    y = t * HIGH
    return np.r_[np.c_[middle - half, y], np.c_[middle + half, y][::-1]]


def picture():
    """The camouflage as a PNG, repeating across: a Rotbraun band beside each Olivgrün one, both edged softly."""
    rng = np.random.default_rng(1943)
    size = PIXELS, round(PIXELS * HIGH / TILE)
    # drawn four times as big and made smaller, so the edges of the bands are soft
    scale = 4 * PIXELS / TILE
    image = Image.new('RGB', (size[0] * 4, size[1] * 4), tuple(round(255 * c) for c in paint.from_afar(paint.DUNKELGELB)))
    draw = ImageDraw.Draw(image)
    for k in range(BANDS):
        x = (k + rng.uniform(-.15, .15)) * TILE / BANDS
        for colour, offset, width in ((ROTBRAUN, .065, .065), (OLIVGRUEN, 0, .075)):
            outline = band(rng, x + offset * TILE, width * TILE)
            for shift in (-TILE, 0, TILE):
                draw.polygon([tuple(p) for p in (outline + [shift, 0]) * scale],
                             fill=tuple(round(255 * c) for c in paint.from_afar(colour)))
    out = io.BytesIO()
    # of few colours, which a lossless picture keeps small
    image.resize(size, Image.LANCZOS).quantize(32).save(out, 'PNG', optimize=True)
    return out.getvalue()


def spots(points, facing, start):
    """Where each corner lies in the picture, as its triangle faces along x, y or z (`facing`, 0, 1 or 2)."""
    x, y, z = points.T
    across = np.select([facing == 0, facing == 2], [z, x], z) / TILE + start
    # the roof takes the picture's rows across it, so a band sprayed down the side runs on over the roof
    down = np.select([facing == 1], [(x - x.min()) * .6], (HIGH - y)) / HIGH
    return np.c_[across, down]


def camouflaged(gltf, binary, start, image):
    """The model's bytes with the material `paint` camouflaged by `image`."""
    material = next(i for i, m in enumerate(gltf['materials']) if m['name'] == 'paint')
    for mesh in gltf['meshes']:
        for primitive in mesh['primitives']:
            if primitive.get('material') != material:
                continue
            triangles = skin.accessor(gltf, binary, primitive['indices']).astype(np.int64).reshape(-1, 3)
            values = {name: skin.accessor(gltf, binary, index) for name, index in primitive['attributes'].items()}
            corners = values['POSITION'][triangles]
            normals = np.cross(corners[:, 1] - corners[:, 0], corners[:, 2] - corners[:, 0])
            # a corner for each way its triangles face, so a turn of the face does not smear the picture over it
            facing = np.abs(normals).argmax(1)
            keys = triangles * 3 + facing[:, None]
            unique, indices = np.unique(keys, return_inverse=True)
            source, way = unique // 3, unique % 3
            uv = spots(values['POSITION'][source], way, start)
            for name, rows in [*values.items(), ('TEXCOORD_0', uv)]:
                rows = rows if name == 'TEXCOORD_0' else rows[source]
                data = rows.astype(np.float32)
                accessor = {'componentType': 5126, 'count': len(data), 'type': f'VEC{data.shape[1]}'}
                if name == 'POSITION':
                    accessor.update(min=data.min(0).tolist(), max=data.max(0).tolist())
                # the baked shade keeps its name, by which glb-wheels.py knows it
                if name in primitive['attributes'] and 'name' in gltf['accessors'][primitive['attributes'][name]]:
                    accessor['name'] = gltf['accessors'][primitive['attributes'][name]]['name']
                binary, primitive['attributes'][name] = pieces.appended(gltf, binary, data.tobytes(), accessor, 34962)
            small = len(unique) < 65535
            binary, primitive['indices'] = pieces.appended(
                gltf, binary, indices.astype(np.uint16 if small else np.uint32).tobytes(),
                {'componentType': 5123 if small else 5125, 'count': indices.size, 'type': 'SCALAR'}, 34963)
    binary += b'\0' * (-len(binary) % 4)
    gltf.setdefault('images', []).append({'bufferView': len(gltf['bufferViews']), 'mimeType': 'image/png',
                                          'name': 'camouflage'})
    gltf['bufferViews'].append({'buffer': 0, 'byteOffset': len(binary), 'byteLength': len(image)})
    binary += image
    gltf['buffers'][0]['byteLength'] = len(binary)
    samplers = gltf.setdefault('samplers', [])
    samplers.append({'magFilter': 9729, 'minFilter': 9987, 'wrapS': 10497, 'wrapT': 33071})
    gltf.setdefault('textures', []).append({'source': len(gltf['images']) - 1, 'sampler': len(samplers) - 1})
    pbr = gltf['materials'][material]['pbrMetallicRoughness']
    pbr.update(baseColorFactor=[1, 1, 1, 1], baseColorTexture={'index': len(gltf['textures']) - 1})
    return binary


if __name__ == '__main__':
    image = picture()
    for name, start in CARS.items():
        path = Path(name)
        gltf, binary = skin.glb.read(path)
        binary = camouflaged(gltf, binary, start, image)
        skin.parts.save(path, gltf, binary)
        print(f'{path}: camouflaged')
