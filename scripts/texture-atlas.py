"""Pack a material-image request from stdin; return a bounded lossless atlas and its comparison look as JSON.

Used by glb-pack-textures.mjs. UV domains include repeated copies before packing, with extruded pixel gutters.
"""
import base64
import io
import json
import math
import sys

import numpy as np
from PIL import Image


def encode(image):
    output = io.BytesIO()
    image.save(output, 'WEBP', lossless=True, quality=100, method=6, exact=True)
    data = output.getvalue()
    with Image.open(io.BytesIO(data)) as check:
        if not np.array_equal(np.asarray(check.convert('RGBA')), np.asarray(image.convert('RGBA'))):
            raise ValueError('atlas lossless roundtrip failed')
    return base64.b64encode(data).decode()


def pack(rectangles, size):
    free, positions = [(0, 0, size, size)], {}
    for key, width, height in sorted(rectangles, key=lambda row: (-max(row[1:]), -row[1] * row[2], row[0])):
        choices = [(min(w-width, h-height), max(w-width, h-height), y, x, i)
                   for i, (x, y, w, h) in enumerate(free) if width <= w and height <= h]
        if not choices:
            raise ValueError(f'images do not fit {size}px atlas: {key}')
        _, _, y, x, _ = min(choices)
        positions[key] = (x, y)
        remaining = []
        for fx, fy, fw, fh in free:
            if x >= fx+fw or x+width <= fx or y >= fy+fh or y+height <= fy:
                remaining.append((fx, fy, fw, fh))
                continue
            if x > fx:
                remaining.append((fx, fy, x-fx, fh))
            if x+width < fx+fw:
                remaining.append((x+width, fy, fx+fw-x-width, fh))
            if y > fy:
                remaining.append((fx, fy, fw, y-fy))
            if y+height < fy+fh:
                remaining.append((fx, y+height, fw, fy+fh-y-height))
        free = [rect for i, rect in enumerate(remaining) if not any(i != j and
                other[0] <= rect[0] and other[1] <= rect[1] and other[0]+other[2] >= rect[0]+rect[2] and
                other[1]+other[3] >= rect[1]+rect[3] and (other != rect or j < i)
                for j, other in enumerate(remaining))]
    return positions


def palette(image, maximum):
    rgb = image.convert('RGB')
    converted = rgb.quantize(maximum, method=Image.Quantize.MAXCOVERAGE, dither=Image.Dither.NONE).convert('RGBA')
    converted.putalpha(image.getchannel('A'))
    return converted


def make(request):
    size, gutter = request['size'], request.get('gutter', 2)
    tiles, rectangles = [], []
    for row in request['images']:
        picture = Image.open(io.BytesIO(base64.b64decode(row['image']))).convert('RGBA')
        original = Image.open(io.BytesIO(base64.b64decode(row.get('original') or row['image']))).convert('RGBA')
        limit = row.get('limit', request['tileSize'])
        scale = min(1, limit / max(picture.size))
        width, height = max(1, round(picture.width * scale)), max(1, round(picture.height * scale))
        low, high = row['low'], row['high']
        # Integer pixel domain: repeated UVs sample the same original texels, including across 0 and 1.
        x0, y0 = math.floor(low[0] * width), math.floor(low[1] * height)
        x1, y1 = max(x0+1, math.ceil(high[0]*width)), max(y0+1, math.ceil(high[1]*height))
        domain = [x0/width, y0/height, (x1-x0)/width, (y1-y0)/height]
        def cut(image):
            # Atlas allocation never increases the source's information density.
            array = np.asarray(image.resize((width, height), Image.Resampling.NEAREST))
            return Image.fromarray(array[np.arange(y0, y1) % height][:, np.arange(x0, x1) % width])
        tile, other = cut(picture), cut(original)
        key = row['material']
        tiles.append({'material': key, 'domain': domain, 'picture': tile, 'original': other,
                      'source': row.get('source'), 'size': tile.size})
        rectangles.append((key, tile.width+gutter*2, tile.height+gutter*2))
    positions = pack(rectangles, size)
    atlases = [Image.new('RGBA', (size, size), (70, 75, 68, 255)) for _ in range(2)]
    for tile in tiles:
        x, y = positions[tile['material']]
        width, height = tile['size']
        tile['rect'] = [x+gutter, y+gutter, width, height]
        for canvas, key in zip(atlases, ['picture', 'original']):
            padded = np.pad(np.asarray(tile[key]), ((gutter, gutter), (gutter, gutter), (0, 0)), mode='edge')
            canvas.paste(Image.fromarray(padded), (x, y))
    result, errors = [], []
    for canvas in atlases:
        reduced = palette(canvas, request.get('colors', 64))
        means, p95s = [], []
        for tile in tiles:
            x, y, width, height = tile['rect']
            expected = np.asarray(canvas.crop((x, y, x+width, y+height)))
            actual = np.asarray(reduced.crop((x, y, x+width, y+height)))
            if not np.array_equal(expected[..., 3], actual[..., 3]):
                raise ValueError('atlas changed opacity')
            delta = np.abs(expected[..., :3].astype(int)-actual[..., :3].astype(int))[expected[..., 3] > 0]
            means.append(float(delta.mean()) if delta.size else 0)
            p95s.append(float(np.percentile(delta, 95)) if delta.size else 0)
        if max(means) > 10 or max(p95s) > 32:
            raise ValueError(f'atlas palette error exceeds colour guards: mean={max(means):.2f}, p95={max(p95s):.2f}')
        errors.append({'mean': max(means), 'p95': max(p95s)})
        result.append(encode(reduced))
    return {'image': result[0], 'original': result[1], 'errors': errors,
            'tiles': [{key: value for key, value in tile.items() if key not in {'picture', 'original'}} for tile in tiles]}


if __name__ == '__main__':
    print(json.dumps(make(json.load(sys.stdin))))
