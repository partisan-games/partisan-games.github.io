"""Pack the painted profiles into the shared seven-row tank atlas."""

from collections import Counter
from colorsys import rgb_to_hsv, hsv_to_rgb
import json
from pathlib import Path

from PIL import Image, ImageChops, ImageEnhance, ImageOps


SOURCE = Path(__file__).resolve().parent
OUTPUT = SOURCE.parents[2] / 'game-ready/tenkovi'
GUTTER = 4
PHASES = 4


def pixel_grid(image, box, size, palette):
    """Pick the most frequent palette color in each source cell."""
    image = image.crop(box)
    alpha = image.getchannel('A').point(lambda value: 255 if value >= 128 else 0)
    indexed = image.convert('RGB').quantize(palette=palette, dither=Image.Dither.NONE)
    colors = palette.getpalette()
    result = Image.new('RGBA', size)
    width, height = size
    for row in range(height):
        top = round(row * image.height / height)
        bottom = round((row + 1) * image.height / height)
        for column in range(width):
            left = round(column * image.width / width)
            right = round((column + 1) * image.width / width)
            cell = (left, top, right, bottom)
            counts = Counter(color if opaque else -1 for color, opaque in
                             zip(indexed.crop(cell).getdata(), alpha.crop(cell).getdata()))
            color, _ = counts.most_common(1)[0]
            if color >= 0:
                result.putpixel((column, row), (*colors[color * 3:color * 3 + 3], 255))
    return result


def isolate(image, box):
    result = Image.new('RGBA', image.size)
    result.paste(image.crop(box), box[:2])
    return result


def export(image, name):
    image.save(OUTPUT / name, lossless=True, exact=True, method=6)


def apply_insignia(turret, wreck, spec):
    with Image.open(SOURCE / spec['source']) as source:
        decal = source.convert('RGBA')
    decal.putalpha(decal.getchannel('A').point(lambda value: 255 if value >= 128 else 0))
    decal = decal.crop(decal.getbbox()).resize(spec['size'], Image.Resampling.NEAREST)
    turret.alpha_composite(decal, spec['turret'])
    wreck.alpha_composite(ImageEnhance.Brightness(decal).enhance(0.68), spec['wreck'])


def match_paint(image, spec):
    target_hue, target_saturation, target_value = rgb_to_hsv(*spec['paintColor'])
    value_scale = target_value / max(spec['sourcePaintColor'])
    colors = {}
    for pixel in set(image.getdata()):
        red, green, blue, alpha = pixel
        hue, saturation, value = rgb_to_hsv(red, green, blue)
        colors[pixel] = pixel
        if alpha and 0.07 <= hue <= 0.19 and saturation >= 0.18:
            painted = hsv_to_rgb(target_hue, target_saturation, min(255, value * value_scale))
            colors[pixel] = (*map(round, painted), alpha)
    result = Image.new('RGBA', image.size)
    result.putdata([colors[pixel] for pixel in image.getdata()])
    return result


def prepare(spec):
    with Image.open(SOURCE / spec['source']) as raw:
        raw = raw.convert('RGBA')
        opaque = [pixel[:3] for pixel in raw.getdata() if pixel[3] >= 128]
        sample = Image.new('RGB', (len(opaque), 1))
        sample.putdata(opaque)
        palette = sample.quantize(colors=28, dither=Image.Dither.NONE)
        live = pixel_grid(raw, spec['liveBox'], spec['liveSize'], palette)
        wreck = pixel_grid(raw, spec['wreckBox'], spec['wreckSize'], palette)
    if repair := spec.get('surfaceRepair'):
        with Image.open(SOURCE / repair['source']) as repaired:
            repaired = repaired.convert('RGBA')
            for state, image in (('live', live), ('wreck', wreck)):
                replacement = pixel_grid(repaired, spec[state + 'Box'], spec[state + 'Size'], palette)
                box = repair[state]
                image.paste(replacement.crop(box), box[:2])
    if 'paintColor' in spec:
        live = match_paint(live, spec)
        wreck = match_paint(wreck, spec)
    barrel = live.crop(spec['barrelBox'])
    # The root overlaps the mantlet so the two silhouettes stay joined when the barrel tilts.
    left, top, right, bottom = spec['barrelBox']
    live.paste((0, 0, 0, 0), (left, top, right - spec.get('barrelOverlap', 0), bottom))
    live = live.crop(spec['bodyBox'])
    width, height = live.size
    turret_box = spec['turretBox']
    turret = isolate(live, turret_box)
    hull = live.copy()
    hull.paste((0, 0, 0, 0), turret_box)
    wreck_frame = Image.new('RGBA', live.size)
    wreck_frame.paste(wreck, spec['wreckOffset'])
    if insignia := spec.get('insignia'):
        apply_insignia(turret, wreck_frame, insignia)

    mirrored = Image.new('RGBA', live.size)
    mirrored.paste(ImageOps.mirror(turret), (2 * spec['pivotX'] - width, 0))
    if mark := spec.get('markBox'):
        stamp = turret.crop(mark)
        mirrored.paste(stamp, (2 * spec['pivotX'] - mark[2], mark[1]), stamp)

    with Image.open(SOURCE.parent / 'standard-tank-condition/damage-decals.png') as source:
        decal = source.convert('RGBA').crop((65, 155, 460, 416))
    damage = Image.new('RGBA', live.size)
    for x, y, w, h in spec['hits']:
        patch = decal.resize((w, h), Image.Resampling.NEAREST)
        patch.putalpha(patch.getchannel('A').point(lambda value: 255 if value >= 135 else 0))
        damage.alpha_composite(patch, (x, y))
    damage.putalpha(ImageChops.multiply(damage.getchannel('A'), hull.getchannel('A')))
    wreck_damage = ImageEnhance.Brightness(damage).enhance(0.6)
    wreck_damage.putalpha(ImageChops.multiply(damage.getchannel('A'), wreck_frame.getchannel('A')))
    wreck_frame.alpha_composite(wreck_damage)

    atlas = Image.new('RGBA', (PHASES * (width + 2 * GUTTER), 7 * (height + 2 * GUTTER)))
    track_box = spec['trackBox']
    track = hull.crop(track_box)
    for phase in range(PHASES):
        drive = hull.copy()
        tread = ImageChops.offset(track, phase * spec['trackStep'], 0)
        tread = Image.composite(tread, track, tread.getchannel('A'))
        tread.putalpha(track.getchannel('A'))
        drive.paste(tread, track_box[:2])
        frames = (hull, drive, turret, turret, mirrored, mirrored, wreck_frame)
        for row, frame in enumerate(frames):
            atlas.paste(frame, (GUTTER + phase * (width + 2 * GUTTER), GUTTER + row * (height + 2 * GUTTER)))

    name = spec['id']
    export(atlas, f'{name}-layers.webp')
    export(barrel, f'{name}-barrel.webp')
    export(damage, f'{name}-armor-hits.webp')
    if selection := spec.get('selectionOutput'):
        preview = Image.new('RGBA', spec['liveSize'])
        body_x = spec['bodyBox'][0]
        preview.alpha_composite(turret, (body_x, 0))
        preview.alpha_composite(hull, (body_x, 0))
        preview.alpha_composite(barrel, spec['barrelBox'][:2])
        preview = ImageOps.mirror(preview.crop(preview.getbbox()))
        preview.save(SOURCE / selection, lossless=True, exact=True, method=6)


if __name__ == '__main__':
    for profile in json.loads((SOURCE / 'generation.json').read_text(encoding='utf-8'))['profiles']:
        prepare(profile)
