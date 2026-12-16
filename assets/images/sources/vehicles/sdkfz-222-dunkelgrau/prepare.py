"""Register the drawn atlases and build a texture-only GLB variant."""

import io
import runpy
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates
from scipy.interpolate import RBFInterpolator


SOURCE = Path(__file__).resolve().parent
ROOT = SOURCE.parents[4]
MODEL = ROOT / 'assets/models/vehicle/armored-car/sdkfz-222'
TOOLS = runpy.run_path(str(ROOT / 'scripts/paint-vehicles.py'))
SIZE = 512
# The axle's projection into the circular UV island, measured on the wheel side faces.
WHEEL_CENTRE = (383.65, 369.27)

# Matching landmarks in the original 512px atlas and in the resized drawing.
# These keep the details on the intended panels when sampled by the old UVs.
BODY = [
    ((2, 34), (3, 35)), ((79, 91), (80, 92)), ((155, 28), (160, 22)),
    ((196, 13), (193, 11)), ((347, 13), (315, 7)), ((451, 66), (451, 61)),
    ((221, 59), (214, 63)), ((103, 112), (104, 108)), ((214, 112), (210, 108)),
    ((337, 143), (334, 142)), ((419, 140), (417, 145)),
    ((101, 159), (102, 159)), ((262, 185), (263, 181)), ((291, 158), (289, 158)),
    ((154, 217), (152, 212)), ((239, 268), (237, 254)), ((333, 236), (343, 234)),
    ((384, 244), (380, 242)), ((468, 230), (475, 228)), ((495, 347), (502, 349)),
    ((8, 258), (5, 257)), ((67, 260), (65, 259)), ((41, 350), (43, 350)),
    ((75, 362), (70, 359)), ((111, 373), (115, 361)), ((334, 358), (326, 359)),
    ((411, 363), (417, 364)), ((491, 412), (488, 411)),
    ((202, 402), (202, 404)), ((298, 457), (298, 458)), ((334, 429), (328, 423)),
    ((86, 454), (83, 459)), ((153, 490), (151, 489)), ((285, 509), (285, 510)),
]
WHEELS = [
    ((6, 6), (6, 6)), ((190, 6), (193, 6)), ((6, 506), (6, 506)),
    ((192, 506), (193, 502)), ((385, 387), (380, 370)),
    ((387, 256), (382, 241)), ((257, 389), (256, 371)),
    ((505, 387), (505, 371)), ((391, 506), (386, 497)),
    ((231, 31), (231, 36)), ((326, 31), (326, 36)), ((280, 121), (281, 121)),
    ((373, 69), (363, 68)), ((496, 101), (498, 101)),
    ((285, 165), (284, 172)), ((450, 225), (455, 225)),
]


def registered(name, landmarks):
    with Image.open(SOURCE / f'{name}-generated.png') as picture:
        image = np.asarray(picture.convert('RGB').resize((SIZE, SIZE), Image.Resampling.LANCZOS), dtype=float)
    anchors = landmarks + [((x, y), (x, y)) for x in (0, 511) for y in (0, 511)]
    target, drawn = np.moveaxis(np.asarray(anchors, dtype=float), 1, 0)
    y, x = np.indices((SIZE, SIZE))
    pixels = np.column_stack((x.ravel(), y.ravel()))
    delta = RBFInterpolator(target, drawn - target, smoothing=22)(pixels)
    uv = (pixels + delta).T[::-1].reshape(2, SIZE, SIZE)
    wheel_radius = np.hypot(x - WHEEL_CENTRE[0], y - WHEEL_CENTRE[1])
    if name == 'wheels':
        # A wheel needs concentric circles about its axle. The general landmark warp
        # bends the rim and sidewall and makes them orbit while the mesh rotates.
        circular = wheel_radius <= 136
        blend = np.clip((wheel_radius - 88) / 15, 0, 1)
        source_x = 380.71 * (1 - blend) + 379.50 * blend
        source_y = 367.47 * (1 - blend) + 369.71 * blend
        uv[0, circular] = (source_y + (y - WHEEL_CENTRE[1]) * 1.0065)[circular]
        uv[1, circular] = (source_x + (x - WHEEL_CENTRE[0]) * 1.0065)[circular]
    rgb = np.stack([map_coordinates(channel, uv, order=1, mode='nearest') for channel in image.transpose(2, 0, 1)], axis=-1)
    if name == 'wheels':
        rubber = (x < 207) | ((wheel_radius > 88) & (wheel_radius <= 136))
        gray = rgb[rubber].mean(axis=1)
        rubber_color = gray * .74 + 9
        rgb[rubber] = np.column_stack((rubber_color, rubber_color, rubber_color - 1))
    else:
        rgb += np.array([1, 2, 2])
    output = Image.fromarray(rgb.round().clip(0, 255).astype(np.uint8))
    output = output.quantize(64, dither=Image.Dither.NONE).convert('RGB')
    stored = io.BytesIO()
    output.save(stored, 'WEBP', lossless=True, exact=True, method=6)
    data = stored.getvalue()
    (SOURCE / f'{name}.webp').write_bytes(data)
    return data


def main():
    gltf, binary = TOOLS['read_glb']((SOURCE / 'model-source.glb').read_bytes())
    images = {'Body1Mtl': registered('body', BODY), 'Wheels1Mtl': registered('wheels', WHEELS)}
    replacements = {}
    for material in gltf['materials']:
        name = material['name']
        if name in images:
            source = TOOLS['source'](gltf, material)
            view = gltf['images'][source]['bufferView']
            replacements[view] = lambda old, image=images[name]: image
    output = TOOLS['with_pictures'](gltf, binary, replacements)
    TOOLS['write_glb'](MODEL / 'german-dunkelgrau.glb', gltf, output)


if __name__ == '__main__':
    main()
