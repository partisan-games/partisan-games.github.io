"""Prepare a shared four-view transparent painted aircraft-wreck overlay, without changing model geometry.

python -B scripts/prepare-aircraft-wreck.py drawing.png output-directory
"""
import hashlib
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import binary_fill_holes


def prepare(source, directory):
    directory.mkdir(parents=True, exist_ok=True)
    original = Image.open(source).convert('RGBA')
    original.save(directory/'wreck-source.webp', 'WEBP', lossless=True, exact=True, method=6)
    image = original.resize((512, 512), Image.Resampling.NEAREST)
    pixels = np.array(image)
    solid = pixels[:, :, 3] > 48
    # These are painted dark rents, not cutouts through the intact mesh: closed holes in the overlay stay dark.
    holes = binary_fill_holes(solid) & ~solid
    pixels[holes] = (21, 20, 19, 255)
    samples = pixels[pixels[:, :, 3] > 48, :3]
    palette = Image.fromarray(samples[None, :, :]).quantize(colors=64, dither=Image.Dither.NONE)
    colors = Image.fromarray(pixels[:, :, :3]).quantize(palette=palette, dither=Image.Dither.NONE).convert('RGBA')
    colors.putalpha(Image.fromarray(pixels[:, :, 3]))
    path = directory/'wreck-overlay.webp'
    colors.save(path, 'WEBP', lossless=True, exact=True, method=6)
    metadata = {
        'generator': 'image_gen.imagegen', 'source': 'wreck-source.webp', 'prompt': 'wreck-prompt.txt',
        'preparation': '../../../../scripts/prepare-aircraft-wreck.py',
        'size': [512, 512], 'palette': '64 RGB colors from painted pixels; alpha retained; nearest resampling; no dithering',
        'tiles': {'top': [0, 0, .5, .5], 'bottom': [.5, 0, 1, .5],
                  'left': [0, .5, .5, 1], 'right': [.5, .5, 1, 1]},
        'orientation': {'topAndBottom': 'nose up, tail down, span horizontal',
                        'sides': 'nose left, tail right; top of aircraft at top of tile', 'vOrigin': 'top'},
        'application': 'Composite RGB over existing camouflage using overlay alpha; preserve original mesh alpha and insignia. Projection is in aircraft coordinates; no additional mesh or draw required.',
        'coldWreck': 'Painted soot, torn aluminum edges, rents and scrapes; no fire, smoke, glow or detached debris.',
        'additionalGeometry': 0, 'runtimeBytes': path.stat().st_size,
        'sha256': hashlib.sha256(path.read_bytes()).hexdigest(),
    }
    (directory/'wreck-art.json').write_text(json.dumps(metadata, indent=2)+'\n', encoding='utf-8')
    print(path.name, path.stat().st_size, 'bytes; nontransparent pixels', int((pixels[:, :, 3]>0).sum()))


if __name__ == '__main__':
    prepare(*map(Path, sys.argv[1:]))
