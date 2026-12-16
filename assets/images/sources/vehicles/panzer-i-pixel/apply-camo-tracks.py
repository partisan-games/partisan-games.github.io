"""Copy the approved camouflage tracks onto the Pixel art model through their shared UV mask."""
import importlib.util
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]


def module(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    result = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(result)
    return result


def main():
    images = module('camo', HERE.parent / 'panzer-i-camo/prepare.py')
    glb = module('glb', ROOT / 'scripts/glb-spec-gloss.py')
    path = ROOT / 'assets/models/tank/panzer-i-lowpoly/model.glb'
    model, binary = glb.read(path)
    atlas = images.picture(model, binary, 2).convert('RGB')
    before = np.array(atlas)
    tracks = Image.open(HERE.parent / 'panzer-i-camo/tracks-generated.png').convert('RGB')
    tracks = tracks.resize(atlas.size, Image.Resampling.NEAREST)
    tracks = tracks.quantize(colors=40, dither=Image.Dither.NONE).convert('RGB')
    mask = images.track_mask()
    # Clear the old oversized track mask from the hull before applying the precise outline.
    legacy = Image.open(HERE / 'track-uv-mask.png').convert('L')
    hull = (np.asarray(legacy) > 0) & (np.asarray(mask) == 0)
    base = Image.open(HERE / 'armor-base.webp').convert('RGB')
    atlas.paste(base, mask=Image.fromarray(hull.astype(np.uint8) * 255))
    atlas.paste(tracks, mask=mask)
    outside = (np.asarray(mask) == 0) & ~hull
    assert np.array_equal(before[outside], np.asarray(atlas)[outside])
    binary = images.replace_images(model, binary, {2: atlas})
    glb.write(path, model, binary)
    atlas.save(HERE / 'armor.webp', 'WEBP', lossless=True, exact=True, method=6)


if __name__ == '__main__':
    main()
