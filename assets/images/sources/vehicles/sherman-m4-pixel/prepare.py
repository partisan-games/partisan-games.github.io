"""Pack the new Sherman texture sheet in the original twelve base-color slots."""

import importlib.util
from pathlib import Path

from PIL import Image


HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
MODEL = ROOT / 'assets/models/tank/m4-sherman-lowpoly'
SLOTS = (1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 13, 14)


def module(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    result = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(result)
    return result


def main():
    glb = module('glb', ROOT / 'scripts/glb-spec-gloss.py')
    images = module('images', HERE.parent / 'panzer-i-camo/prepare.py')
    gltf, binary = glb.read(HERE / 'model-source.glb')
    atlas = Image.open(HERE / 'generated.png').convert('RGB').resize((1024, 1024), Image.Resampling.NEAREST)
    replacements = {}
    for slot, index in enumerate(SLOTS):
        x, y = (slot % 4) * 256, (slot // 4) * 256
        size = images.picture(gltf, binary, index).size
        cell = atlas.crop((x + 5, y + 5, x + 251, y + 251))
        cell = cell.resize(size, Image.Resampling.NEAREST)
        replacements[index] = cell.quantize(colors=48, dither=Image.Dither.NONE).convert('RGB')
    # The old transparent mud overlay supplies the speckling that this painting replaces.
    replacements[9] = Image.new('RGBA', (1, 1))
    binary = images.replace_images(gltf, binary, replacements)
    for sampler in gltf['samplers']:
        sampler.update(magFilter=9728, minFilter=9984)
    glb.write(MODEL / 'pixel.glb', gltf, binary)


if __name__ == '__main__':
    main()
