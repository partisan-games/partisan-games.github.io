"""Pack the painted armor, road wheels and tracks in one 512px atlas."""

import importlib.util
import json
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

import numpy as np
from PIL import Image


HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
MODEL = ROOT / 'assets/models/tank/t-34-lowpoly'


def module(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    result = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(result)
    return result


def main():
    glb = module('glb', ROOT / 'scripts/glb-spec-gloss.py')
    images = module('images', HERE.parent / 'panzer-i-camo/prepare.py')
    source = HERE / 'model-source.glb'
    gltf, binary = glb.read(source)
    original = images.picture(gltf, binary, 0).convert('RGB')
    colors, lookup = np.unique(np.asarray(original).reshape(-1, 3), axis=0, return_inverse=True)
    assert len(colors) <= 16
    art = Image.open(HERE / 'generated.png').convert('RGB').resize((256, 256), Image.Resampling.NEAREST)
    atlas = Image.open(HERE / 'hardware-generated.png').convert('RGB')
    atlas = atlas.resize((512, 512), Image.Resampling.LANCZOS)
    atlas = atlas.quantize(colors=64, dither=Image.Dither.NONE).convert('RGB')
    running_gear = Image.open(HERE / 'running-gear-generated.png').convert('RGB')
    running_gear = running_gear.resize((1024, 512), Image.Resampling.LANCZOS)
    # Use the same bounds as the drawing guide for side profile and tread registration.
    for crop, y, height in [((12, 10, 1012, 194), 448, 44), ((18, 298, 1007, 482), 493, 19)]:
        panel = running_gear.crop(crop).resize((256, height), Image.Resampling.LANCZOS)
        panel = panel.quantize(colors=36, dither=Image.Dither.NONE).convert('RGB')
        atlas.paste(panel, (256, y))
    painted = []
    for index, color in enumerate(colors):
        r, g, b = map(int, color)
        # Shift only the brightness around the original paint color. Preserve the lamp and black fittings.
        if g > r and r > b + 18:
            painted.append(index)
            sample = art.crop((0, 0, 128, 128)) if r > 90 else art.crop((128, 0, 256, 128))
            amount = .8
        elif r > b + 8:
            sample, amount = art.crop((0, 128, 128, 256)), .7
        else:
            sample, amount = art.crop((128, 128, 256, 256)), .33
        brightness = np.asarray(sample.convert('L'), dtype=float)
        shift = (brightness - np.median(brightness)) * amount
        pixels = np.clip(color.astype(float) + shift[:, :, None], 0, 255).astype(np.uint8)
        if r >= 150 or r <= 50:
            pixels[:] = color
        image = Image.fromarray(pixels).resize((32, 32), Image.Resampling.LANCZOS)
        image = image.quantize(colors=16, dither=Image.Dither.NONE).convert('RGB')
        atlas.paste(image, (256 + 32 * (index % 8), 384 + 32 * (index // 8)))
    with TemporaryDirectory() as work:
        work = Path(work)
        (work / 'atlas.webp').write_bytes(images.webp(atlas))
        # The raised engine grilles have their own brown entry in the original hull palette.
        grilles = colors.tolist().index([79, 72, 65])
        palette = {'lookup': lookup.reshape(original.height, original.width).tolist(),
                   'painted': painted, 'grilles': grilles}
        (work / 'palette.json').write_text(json.dumps(palette))
        subprocess.run(['node', str(HERE / 'project.mjs'), str(source), str(work),
                        str(MODEL / 'detail.glb')], cwd=ROOT, check=True)


if __name__ == '__main__':
    main()
