"""Fit newly drawn atlases to the StuG III G UVs and package the catalog look."""

import importlib.util
import io
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import binary_erosion, distance_transform_edt


SOURCE = Path(__file__).resolve().parent
ROOT = SOURCE.parents[4]
MODEL = ROOT / 'assets/models/tank/stug-iii-g'
OCHRE = (158, 133, 91)
NUMBER_PLATE = 'mat_5-14967860.jpg'


def palette(image, colors):
    return image.quantize(colors=colors, method=Image.Quantize.MEDIANCUT,
                          dither=Image.Dither.NONE).convert('RGB')


def body_texture():
    size = (256, 256)
    image = Image.open(SOURCE / 'body-generated.png').convert('RGB').resize(size, Image.Resampling.NEAREST)
    guide = Image.open(SOURCE / 'body-uv-guide.png').convert('RGB').resize(size, Image.Resampling.NEAREST)
    island = np.all(np.asarray(guide) == (161, 146, 103), axis=2)
    rgb = np.asarray(image)
    # Pull the paint over dark atlas gutters at the UV edges and extend it for mip levels.
    interior = binary_erosion(island, iterations=2, border_value=1)
    dark_gutter = (rgb[:, :, 0] < 75) & (rgb[:, :, 1].astype(np.int16) - rgb[:, :, 2] > 8)
    painted = island & (interior | ~dark_gutter)
    distance, nearest = distance_transform_edt(~painted, return_indices=True)
    bleed = rgb[tuple(nearest)]
    bleed[(distance > 5) & ~island] = OCHRE
    return palette(Image.fromarray(bleed), 64)


def track_texture():
    image = Image.open(SOURCE / 'tracks-generated.png').convert('RGB').resize((256, 256), Image.Resampling.NEAREST)
    # A slight lift keeps the steel readable against the shaded rubber rims.
    image = image.point([min(255, value + 8) for value in range(256)] * 3)
    return palette(image, 24)


def webp(image):
    stream = io.BytesIO()
    image.save(stream, 'WEBP', lossless=True, exact=True, method=6)
    return stream.getvalue()


def main():
    spec = importlib.util.spec_from_file_location('glb_weld', ROOT / 'scripts/glb-weld.py')
    weld = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(weld)
    glb = weld.skin.glb
    gltf, binary = glb.read(SOURCE / 'model-source.glb')
    textures = {'mat_0-118e1e0.jpg': body_texture(), 'mat_4-e89e9e0.jpg': track_texture()}
    assert {material['name'] for material in gltf['materials']} == {*textures, NUMBER_PLATE}
    for material in gltf['materials']:
        pbr = material['pbrMetallicRoughness']
        if material['name'] == NUMBER_PLATE:
            # These two overlays sit entirely on top of textured armor.
            texture_index = pbr.pop('baseColorTexture')['index']
            assert texture_index == len(gltf['textures']) - 1
            texture = gltf['textures'].pop()
            assert texture['extensions']['EXT_texture_webp']['source'] == len(gltf['images']) - 1
            gltf['images'].pop()
            pbr['baseColorFactor'] = [1, 1, 1, 0]
            material['alphaMode'] = 'MASK'
            continue
        pbr['baseColorFactor'] = [1, 1, 1, 1]
        texture = gltf['textures'][pbr['baseColorTexture']['index']]
        image = gltf['images'][texture['extensions']['EXT_texture_webp']['source']]
        data = webp(textures[material['name']])
        binary += b'\0' * (-len(binary) % 4)
        image['bufferView'] = len(gltf['bufferViews'])
        gltf['bufferViews'].append({'buffer': 0, 'byteOffset': len(binary), 'byteLength': len(data)})
        binary += data
    for sampler in gltf['samplers']:
        sampler.update(magFilter=9728, minFilter=9984)
    output = MODEL / 'pixel.glb'
    staging = output.with_suffix('.new')
    glb.write(staging, gltf, weld.compacted(gltf, binary))
    glb.read(staging)
    staging.replace(output)


if __name__ == '__main__':
    main()
