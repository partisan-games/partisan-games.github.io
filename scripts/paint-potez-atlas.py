"""Paint the Potez 25 on its existing six-view UVs and map its hardware.

Run with an uncompressed copy of the catalogue GLB:
python -B scripts/paint-potez-atlas.py input.glb output.glb texture-directory
Then compress output.glb with glb-draco.mjs.
"""
import importlib.util
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt

spec = importlib.util.spec_from_file_location('skin', Path(__file__).with_name('glb-without-skin.py'))
skin = importlib.util.module_from_spec(spec)
spec.loader.exec_module(skin)

CHARTS = [
    ((0, 0, 256, 182), 1, 1), ((256, 0, 512, 182), 1, -1),
    ((0, 182, 256, 297), 0, -1), ((256, 182, 512, 297), 0, 1),
    ((0, 297, 256, 512), 2, 1), ((256, 297, 512, 512), 2, -1),
]

# Shared grey-olive for Potez 5007 and Breguet 4521 (docs/OBRADA-3D.md).
AIRFRAME_OLIVE = np.array([92., 95., 73.])


def airframe(points, side):
    x, y, z = points.T
    ax = abs(x)
    shade = ((np.floor(z * .30 + x * .13) + np.floor(y * .42)) % 5 - 2) * .65
    cloth = AIRFRAME_OLIVE if side == 1 else AIRFRAME_OLIVE - (2, 2, 1)
    color = np.tile(cloth, (len(points), 1))

    wing = (ax > 32) & (z > 22)
    lower = wing & (side == -1)
    color[lower] = AIRFRAME_OLIVE - (13, 9, 1)
    rib = abs((ax + 3) % 12 - 6)
    shade += np.where(wing & (rib < 1.1), 8, 0)
    shade -= np.where(wing & (rib >= 1.1) & (rib < 2.4), 4, 0)
    trailing = wing & (z < 47) & (ax > 48)
    shade -= np.where(trailing, 7, 0)
    shade -= np.where(wing & (abs(z - 47) < 1.6) & (ax > 75), 13, 0)
    tail = (z < -119) & ((ax > 9) | (y > 95))
    shade += np.where(tail & (abs((y + z * .15) % 10 - 5) < .9), 7, 0)
    shade -= np.where(tail & (abs(z + 146) < 1.25), 9, 0)

    cowling = (z > 83) & (ax < 29) & (y > 54) & (y < 103)
    color[cowling] = AIRFRAME_OLIVE + (-1, 0, 14)
    seams = cowling & ((abs(z - 88) < 1.1) | (abs(z - 141) < .9) | (abs(y - 66) < .7))
    shade[seams] -= 17
    rivets = cowling & (abs(y - 69) < 1) & (abs(z % 7 - 3.5) < 1.2)
    shade[rivets] += 22
    vents = cowling & (z > 118) & (z < 138) & (y > 75) & (y < 83) & (ax > 9)
    shade[vents & (z % 4 < 1.7)] -= 25
    nose = (z > 158) & (ax < 25) & (y > 54) & (y < 101)
    color[nose] = (102, 107, 103)
    shade[nose] += np.where((x[nose] + y[nose] * .24) % 5 < 1.2, 12, 0)

    cockpit = (ax < 21) & (z > 22) & (z < 67) & (y > 97) & (y < 111)
    color[cockpit] = (100, 76, 52)
    windscreen = cockpit & (z > 57) & (y > 103)
    color[windscreen] = (91, 111, 114)
    shade[windscreen & (y > 108)] += 17
    gun_mount = (ax < 16) & (z > -1) & (z < 32) & (y > 98) & (y < 105)
    color[gun_mount] = (81, 84, 80)
    rear_gun = (ax < 14) & (z > -14) & (z < 30) & (y >= 101) & (abs(y - (116 - .43 * z)) < 9)
    color[rear_gun] = (65, 72, 77)
    color[rear_gun & (z > 4) & (z < 15)] = (80, 86, 89)
    shade[rear_gun & (y > 116 - .43 * z)] += 13
    shade[rear_gun & (abs(z - 17) < 2)] -= 10
    hubs = (ax > 27) & (y < 25) & (abs(z - 100) < 11)
    color[hubs] = (121, 122, 104)
    return color + shade[:, None]


def rasterize(atlas, depth, points, pixels, chart, axis, sign):
    low = np.maximum(np.floor(pixels.min(0)).astype(int), chart[:2])
    high = np.minimum(np.ceil(pixels.max(0)).astype(int) + 1, chart[2:])
    u, v = np.meshgrid(np.arange(low[0], high[0]), np.arange(low[1], high[1]))
    edges = (pixels[1:] - pixels[0]).T
    if abs(np.linalg.det(edges)) < 1e-6:
        return
    weight = (np.c_[u.ravel() + .5, v.ravel() + .5] - pixels[0]) @ np.linalg.inv(edges).T
    weights = np.c_[1 - weight.sum(1), weight]
    mask = (weights >= -.035).all(1)
    resolved = weights[mask] @ points
    rows, cols = v.ravel()[mask], u.ravel()[mask]
    front = resolved[:, axis] * sign > depth[rows, cols]
    rows, cols, resolved = rows[front], cols[front], resolved[front]
    depth[rows, cols] = resolved[:, axis] * sign
    atlas[rows, cols] = airframe(resolved, sign if axis == 1 else 0).clip(0, 255)


def hardware_sheet():
    yy, xx = np.mgrid[:128, :128]
    sheet = np.zeros((128, 128, 3), dtype=float)
    sheet[:] = (59, 60, 57)
    tyre = xx < 43
    sheet[tyre] = (57, 58, 55)
    tread = tyre & (yy % 9 < 3) & ((xx + (yy // 9) % 2 * 3) % 11 < 6)
    sheet[tread] -= 11
    gun = (xx >= 43) & (xx < 74)
    sheet[gun] = (73, 79, 84)
    sheet[gun & (yy % 21 < 4)] += 13
    sheet[gun & (xx % 8 < 2)] -= 12
    prop = xx >= 74
    sheet[prop] = (104, 74, 46)
    sheet[prop & ((xx + yy // 9) % 6 < 2)] += 11
    sheet[prop & ((yy < 13) | (yy > 114))] = (114, 112, 97)
    sheet[prop & (abs(yy - 64) < 7)] = (107, 113, 113)
    sheet[prop & (abs(yy - 64) < 3)] += 16
    return Image.fromarray(sheet.clip(0, 255).astype('uint8'))


def hardware_uv(name, points):
    x, y, z = points.T
    if name == 'tyre':
        angle = np.arctan2(y - 15, z - 100)
        return np.c_[20 + 16 * np.sin(angle), 64 + 58 * np.cos(angle)] / 128
    if name == 'gun':
        return np.c_[47 + 19 * np.clip((y - 94) / 5, 0, 1), 5 + 118 * np.clip((z - 137) / 16, 0, 1)] / 128
    axis = np.linalg.svd(points[:, :2] - points[:, :2].mean(0), full_matrices=False)[2][0]
    span = points[:, :2] @ axis
    chord = points[:, :2] @ np.array([-axis[1], axis[0]])
    return np.c_[80 + 42 * (chord - chord.min()) / np.ptp(chord),
                 5 + 118 * (span - span.min()) / np.ptp(span)] / 128


def paint(source, target, directory):
    g, binary = skin.glb.read(source)
    atlas = np.zeros((512, 512, 3), dtype='uint8')
    depth = np.full((512, 512), -np.inf)
    for mesh in g['meshes']:
        for primitive in mesh['primitives']:
            attrs = primitive['attributes']
            name = g['materials'][primitive['material']]['name']
            points = skin.accessor(g, binary, attrs['POSITION'])
            if name in ('paint', 'wingtip'):
                uv = skin.accessor(g, binary, attrs['TEXCOORD_0']) * 512
                faces = skin.accessor(g, binary, primitive['indices']).astype(int).reshape(-1, 3)
                for face in faces:
                    pixels = uv[face]
                    u, v = pixels.mean(0)
                    chart = next(rect for rect in CHARTS if rect[0][0] <= u < rect[0][2] and rect[0][1] <= v < rect[0][3])
                    rasterize(atlas, depth, points[face], pixels, *chart)
            elif name in ('tyre', 'gun', 'propeller') and 'TEXCOORD_0' not in attrs:
                uv = hardware_uv(name, points).astype('<f4')
                binary += b'\0' * (-len(binary) % 4)
                view = len(g['bufferViews'])
                g['bufferViews'].append({'buffer': 0, 'byteOffset': len(binary), 'byteLength': uv.nbytes, 'target': 34962})
                binary += uv.tobytes()
                attrs['TEXCOORD_0'] = len(g['accessors'])
                g['accessors'].append({'bufferView': view, 'componentType': 5126, 'count': len(uv), 'type': 'VEC2'})
    for (left, top, right, bottom), _, _ in CHARTS:
        region = atlas[top:bottom, left:right]
        empty = ~np.isfinite(depth[top:bottom, left:right])
        nearest = distance_transform_edt(empty, return_distances=False, return_indices=True)
        region[empty] = region[tuple(nearest[:, empty])]
    g['buffers'][0]['byteLength'] = len(binary)
    skin.glb.write(target, g, binary)
    directory.mkdir(parents=True, exist_ok=True)
    Image.fromarray(atlas).save(directory / 'airframe.webp', lossless=True)
    hardware_sheet().save(directory / 'hardware.webp', lossless=True)


if __name__ == '__main__':
    paint(*map(Path, sys.argv[1:]))
