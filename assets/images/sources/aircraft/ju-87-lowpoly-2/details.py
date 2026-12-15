"""Local colour registration: preserve painted glass and make the existing rear band continuous in model space."""
from pathlib import Path
from PIL import Image
import json
import numpy as np

HERE = Path(__file__).resolve().parent
SURFACES = json.loads((HERE / 'surface-polygons.json').read_text())
MATERIALS = {2: 'VM_Stuka_left', 7: 'VM_Stuka_bottom', 8: 'VM_Stuka_top'}
BAND = (2.2285, 2.6891)
YELLOW = (205, 180, 64)


def band_mask(index, size):
    width, height = size
    result = np.zeros((height, width), dtype=bool)
    for face in SURFACES[MATERIALS[index]]:
        uv = np.array([p['uv'] for p in face])
        xyz = np.array([p['point'] for p in face])
        if xyz[:, 1].max() < BAND[0] or xyz[:, 1].min() > BAND[1]:
            continue
        if np.all(xyz[:, 0] > .35) or np.all(xyz[:, 0] < -.35):
            continue
        try:
            inverse = np.linalg.inv(np.vstack([uv.T, np.ones(3)]))
        except np.linalg.LinAlgError:
            continue
        for du in [-2, -1, 0, 1, 2]:
            for dv in [-2, -1, 0, 1, 2]:
                points = (uv - [du, dv]) * [width, height]
                left, top = np.maximum(0, np.floor(points.min(axis=0)).astype(int))
                right, bottom = np.minimum([width, height], np.ceil(points.max(axis=0)).astype(int))
                if left >= right or top >= bottom:
                    continue
                yy, xx = np.mgrid[top:bottom, left:right]
                samples = np.stack([(xx.ravel() + .5) / width + du,
                                    (yy.ravel() + .5) / height + dv, np.ones(xx.size)])
                weights = inverse @ samples
                world = xyz.T @ weights
                selected = (weights.min(axis=0) >= -1e-6) & (world[1] >= BAND[0]) & (world[1] <= BAND[1]) & (np.abs(world[0]) <= .35)
                result[top:bottom, left:right] |= selected.reshape(xx.shape)
    if index == 2:
        # This repeated side atlas shares texels with other surfaces. Keep the
        # longitudinal band inside its original rear-fuselage UV island.
        rear = np.zeros_like(result)
        rear[height * 25 // 64:height * 55 // 64,
             width * 96 // 128:width * 109 // 128] = True
        result &= rear
    return Image.fromarray((result * 255).astype('uint8'))


def refine(image, index, clean_image, palette):
    if index not in MATERIALS:
        return image
    original = image.copy()
    changed = Image.new('L', image.size)
    if index in [2, 8]:
        # Remove the photographed yellow speckles before applying a continuous band on the same rear station.
        area = np.zeros((64, 128) if index == 2 else (128, 128), dtype='uint8')
        if index == 2:
            area[25:55, 96:109] = 255
        else:
            area[104:128, 34:50] = 255
        clean_mask = Image.fromarray(area).resize(image.size, Image.Resampling.NEAREST)
        clean = clean_image.quantize(palette=palette, dither=Image.Dither.NONE).convert('RGB').resize(image.size, Image.Resampling.NEAREST)
        image.paste(clean, (0, 0), clean_mask)
        changed.paste(255, (0, 0), clean_mask)
    band = band_mask(index, image.size)
    image.paste(YELLOW, (0, 0), band)
    changed.paste(255, (0, 0), band)
    band.save(HERE / f'band-{index}-mask.png')
    if index == 2:
        # Keep the existing identification letter over the restored band.
        ink = Image.open(HERE / 'markings-2-dark.png').resize(image.size, Image.Resampling.NEAREST)
        ink_array = np.array(ink)
        ink_array[:, :image.width * 96 // 128] = 0
        image.paste(original, (0, 0), Image.fromarray(ink_array))

        source = np.array(clean_image).astype(float)
        area = np.zeros(source.shape[:2], dtype=bool)
        area[28:60, 68:140] = True
        blue = area & (source[:, :, 2] > source[:, :, 0] + 5) & (source[:, :, 2] >= source[:, :, 1] - 1)
        assert blue.sum() > 200, 'the glazing mask must include the painted panes'
        cool = np.clip(source * [1.10, 1.25, 1.48], 0, 255).astype('uint8')
        glass_palette = Image.fromarray(cool[blue][None, :, :]).quantize(6, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
        glass = Image.fromarray(cool).quantize(palette=glass_palette, dither=Image.Dither.NONE).convert('RGB').resize(image.size, Image.Resampling.NEAREST)
        glass_mask = Image.fromarray((blue * 255).astype('uint8')).resize(image.size, Image.Resampling.NEAREST)
        image.paste(glass, (0, 0), glass_mask)
        changed.paste(255, (0, 0), glass_mask)
        glass_mask.save(HERE / 'glass-mask.png')
        glass.save(HERE / 'glass-colours.webp', lossless=True, exact=True, method=6)
    changed.save(HERE / f'detail-{index}-region.png')
    return image
