"""Pack the new Panzer III armor painting into the current model's UV atlas, as the picture of its camouflage look."""

import importlib.util
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt


HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
MODEL = ROOT / 'assets/models/tank/panzer-III-detailed'


def module(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    result = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(result)
    return result


def main():
    glb = module('glb', ROOT / 'scripts/glb-spec-gloss.py')
    images = module('images', HERE.parent / 'panzer-i-camo/prepare.py')
    gltf, binary = glb.read(MODEL / 'model.glb')
    original = images.picture(gltf, binary, 1).convert('RGB')
    guide = Image.open(HERE / 'uv-guide.png').convert('RGB').resize(original.size, Image.Resampling.NEAREST)
    mask = np.all(np.asarray(guide) == (156, 135, 91), axis=2)
    art = Image.open(HERE / 'generated.png').convert('RGB').resize(original.size, Image.Resampling.NEAREST)
    rgb = np.asarray(art).astype(np.int16)
    painted = (rgb[:, :, 0] > 73) & (rgb[:, :, 0] - rgb[:, :, 2] > 27)
    nearest = distance_transform_edt(~painted, return_distances=False, return_indices=True)
    armor = Image.fromarray(rgb[tuple(nearest)].astype(np.uint8))
    armor = armor.quantize(colors=64, dither=Image.Dither.NONE).convert('RGB')
    original.paste(armor, mask=Image.fromarray(mask.astype(np.uint8) * 255))
    (MODEL / 'camo.webp').write_bytes(images.webp(original))


if __name__ == '__main__':
    main()
