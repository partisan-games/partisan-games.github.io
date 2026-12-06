"""
The simple Chetnik rifleman (docs/PLAN.md, AR-39), made from the simple German one: his helmet replaced by a šajkača of
the same cloth as his uniform, bound to his head, and his pixel art picture without the German badges, with a beard, the
cap's cloth and the royal cockade on its front. Bones, clips and the rest of the mesh stay byte for byte.

python -B scripts/build-chetnik-lowpoly.py
"""
import importlib.util
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SOLDIERS = ROOT / 'assets/models/character/soldier'
SOURCE, OUT = SOLDIERS / 'german-lowpoly', SOLDIERS / 'chetnik-lowpoly'
# the picture the model names, which three.js loads beside it
PICTURE = '1507eda0.webp'
COCKADE = SOLDIERS / 'soviet-partisan/chetnik-cockade-m72.webp'


def module(name, file):
    spec = importlib.util.spec_from_file_location(name, Path(__file__).with_name(file))
    loaded = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(loaded)
    return loaded


fp = module('fbx_patch', 'fbx-patch.py')
fd = module('fbx_decimate', 'fbx-decimate.py')

SIZE = 2048
# where the tin of his gas mask was drawn, its side and its ends
BAG = (1496, 1004, 2044, 1284)
# one pixel of the pixel art, in pixels of the picture
PIXEL = 4

# the head's axis and the cap on it, in the model's metres: x across, y backwards, z up
AXIS = (.016, -.003)
ACROSS, ALONG = .086, .112
SEGMENTS = 16


def sajkaca(front, side, row):
    """
    A point of the šajkača, in rows from the band on the brow to the fold along its top: its sides stand straight, its
    front rises to a point, and its top is folded down between front and back, as the cap was worn.
    """
    # tilted forward, below the edge of the head, which the helmet covered, from the brow to the nape
    brow = 1.575 + .025 * front
    ridge = 1.645 + .01 * front + .03 * max(front, 0) ** 4
    fold = ridge - .016 * side ** 2
    across = [1, 1, .96, .45, 0][row]
    return across, [brow, (brow + ridge) / 2, ridge, (ridge + fold) / 2 + .004, fold][row]


def subara(front, side, row):
    """A point of the šubara, the tall fur cap of the machine gunner, a little wider at its flat top than on his brow."""
    brow = 1.575 + .025 * front
    across = [1.02, 1.07, 1.09, .95, 0][row]
    return across, brow + [0, .045, .1, .112, .118][row]


# each cap, its shape and where its picture is: its rows across, its way round down
CAPS = {'model': (sajkaca, (1840, 20, 2030, 990)), 'subara': (subara, (1520, 12, 1720, 340))}


def cap_shape(shape):
    """The cap of `shape` as rows of points round the head, from the back, round by the right, to the back again."""
    rows = []
    for row in range(5):
        points = []
        for column in range(SEGMENTS + 1):
            angle = np.pi - 2 * np.pi * column / SEGMENTS
            front, side = np.cos(angle), np.sin(angle)
            across, height = shape(front, side, row)
            points.append((AXIS[0] + ACROSS * across * side, AXIS[1] - ALONG * front, height))
        rows.append(points)
    return np.array(rows)


def cap_mesh(cap, first_point):
    """The `cap`'s points, triangles (by index from `first_point`), each corner's UV and each point's normal."""
    shape, (left, top, right, bottom) = cap
    rows = cap_shape(shape)
    count, columns = len(rows), SEGMENTS + 1
    points = rows.reshape(-1, 3)
    index = lambda row, column: row * columns + column
    triangles = []
    for row in range(count - 1):
        for column in range(SEGMENTS):
            a, b = index(row, column), index(row, column + 1)
            c, d = index(row + 1, column), index(row + 1, column + 1)
            triangles += [(a, b, d), (a, d, c)]
    triangles = np.array(triangles)
    # each triangle facing out, away from the head's axis
    centre = np.array([AXIS[0], AXIS[1], 1.6])
    corners = points[triangles]
    facing = np.cross(corners[:, 1] - corners[:, 0], corners[:, 2] - corners[:, 0])
    outward = np.einsum('ij,ij->i', facing, corners.mean(axis=1) - centre) < 0
    triangles[outward] = triangles[outward][:, ::-1]
    normals = np.zeros_like(points)
    corners = points[triangles]
    facing = np.cross(corners[:, 1] - corners[:, 0], corners[:, 2] - corners[:, 0])
    for corner in range(3):
        np.add.at(normals, triangles[:, corner], facing)
    length = np.linalg.norm(normals, axis=1, keepdims=True)
    normals = np.where(length > 0, normals / np.where(length > 0, length, 1), (0, 0, 1))
    u = left + (right - left) * np.array([0, .3, .55, .8, 1])
    v = top + (bottom - top) * np.arange(columns) / SEGMENTS
    uv = np.array([(u[i // columns], v[i % columns]) for i in range(len(points))])
    uv = np.column_stack([uv[:, 0] / SIZE, 1 - uv[:, 1] / SIZE])
    return points, triangles + first_point, uv[triangles.ravel()], normals


def helmet(points, triangles, pixels):
    """The helmet's triangles: those drawn from its band and crown, on the head."""
    return (pixels[:, :, 0].min(axis=1) > 1500) & (pixels[:, :, 1].max(axis=1) < 1000) & (
        points[triangles][:, :, 2].min(axis=1) > 1.4)


def build_model(name):
    head, nodes, footer = fp.load(SOURCE / 'model.fbx')
    geometry = fd.objects_of(nodes, b'Geometry', b'Mesh')[0]
    clusters = fd.objects_of(nodes, b'Deformer', b'Cluster')
    vertices = fp.child(geometry, b'Vertices')
    points = np.array(fp.array(vertices[1])).reshape(-1, 3)
    polygons = np.array(fp.array(fp.child(geometry, b'PolygonVertexIndex')[1]))
    assert (polygons[2::3] < 0).all(), 'triangles only'
    triangles = np.where(polygons < 0, ~polygons, polygons).reshape(-1, 3)
    layer = fp.child(geometry, b'LayerElementUV')
    uv = np.array(fp.array(fp.child(layer, b'UV')[1])).reshape(-1, 2)[fp.array(fp.child(layer, b'UVIndex')[1])]
    pixels = np.column_stack([uv[:, 0], 1 - (uv[:, 1] - np.floor(uv[:, 1]))]).reshape(-1, 3, 2) * SIZE
    normals_layer = fp.child(geometry, b'LayerElementNormal')
    normals = np.array(fp.array(fp.child(normals_layer, b'Normals')[1])).reshape(-1, 3)[
        fp.array(fp.child(normals_layer, b'NormalsIndex')[1])]

    gone = helmet(points, triangles, pixels)
    kept_triangles, kept_uv = triangles[~gone], uv.reshape(-1, 3, 2)[~gone].reshape(-1, 2)
    used = np.unique(kept_triangles)
    renumbered = np.full(len(points), -1)
    renumbered[used] = np.arange(len(used))
    cap_points, cap_triangles, cap_uv, cap_normals = cap_mesh(CAPS[name], len(used))

    under = points[used]
    inside = ((under[:, 0] - AXIS[0]) / ACROSS) ** 2 + ((under[:, 1] - AXIS[1]) / ALONG) ** 2 < 1
    under[:, 2] = np.where(inside & (under[:, 2] > 1.6), np.minimum(under[:, 2], 1.625), under[:, 2])
    all_points = np.vstack([under, cap_points])
    all_triangles = np.vstack([renumbered[kept_triangles], cap_triangles])
    all_uv = np.vstack([kept_uv, cap_uv])
    all_normals = np.vstack([normals[used], cap_normals])
    polygons = all_triangles.copy()
    polygons[:, 2] = ~polygons[:, 2]
    fp.set_array(geometry, b'Vertices', vertices[1][:1], all_points.ravel().tolist())
    fp.set_array(geometry, b'PolygonVertexIndex', b'i', polygons.ravel().tolist())
    unique_uv, uv_index = np.unique(all_uv.round(fd.UV_DIGITS), axis=0, return_inverse=True)
    fp.set_array(layer, b'UV', b'd', unique_uv.ravel().tolist())
    fp.set_array(layer, b'UVIndex', b'i', uv_index.ravel().tolist())
    unique_normals, normal_index = np.unique(all_normals.round(fd.NORMAL_DIGITS), axis=0, return_inverse=True)
    fp.set_array(normals_layer, b'Normals', b'd', unique_normals.ravel().tolist())
    fp.set_array(normals_layer, b'NormalsIndex', b'i', normal_index.ravel().tolist())
    geometry[3][:] = [child for child in geometry[3] if child[0] != b'Edges']

    head_bone = next(i for i, cluster in enumerate(clusters) if b'mixamorig:Head\x00' in cluster[1])
    cap = np.arange(len(used), len(all_points))
    for bone, cluster in enumerate(clusters):
        if not any(c[0] == b'Indexes' for c in cluster[3]):
            continue
        indexes = np.array(fp.array(fp.child(cluster, b'Indexes')[1]), int)
        weights = np.array(fp.array(fp.child(cluster, b'Weights')[1]))
        keep = renumbered[indexes] >= 0
        indexes, weights = renumbered[indexes][keep], weights[keep]
        if bone == head_bone:
            indexes, weights = np.concatenate([indexes, cap]), np.concatenate([weights, np.ones(len(cap))])
        fp.set_array(cluster, b'Indexes', b'i', indexes.tolist())
        fp.set_array(cluster, b'Weights', b'd', weights.tolist())
    OUT.mkdir(exist_ok=True)
    fp.save(OUT / f'{name}.fbx', head, nodes, footer)
    print(f'{name}.fbx: {len(all_triangles)} triangles')


def build_picture():
    picture = np.array(Image.open(SOURCE / 'pixel-art/uniform.webp').convert('RGB')).astype(int)
    rng = np.random.default_rng(1941)
    # the tones of the cloth of his tunic's back, darkest to lightest
    tones = np.array(sorted({tuple(c) for c in picture[600:880, 620:920].reshape(-1, 3)[::7]}, key=sum))
    tones = tones[len(tones) // 10: -len(tones) // 10]

    # the German badges off: the hunters' oak leaves on his right sleeve, the lance corporal's chevron on his left
    for x, y, width, height in ((1200, 600, 72, 92), (1440, 630, 52, 56)):
        picture[y:y + height, x:x + width] = picture[y + 140:y + 140 + height, x:x + width]

    # the cap: its cloth in the tunic's tones, darker on the band and along the fold, in pixels of the pixel art
    left, top, right, bottom = CAPS['model'][1]
    blocks = rng.normal(0, .8, ((bottom - top) // PIXEL + 1, (right - left) // PIXEL + 1))
    for y in range(top, bottom):
        for x in range(left, right):
            share = (x - left) / (right - left)
            shade = .5 * blocks[(y - top) // PIXEL, (x - left) // PIXEL] - 1.5 * (share < .1) - (share > .92)
            picture[y, x] = tones[int(np.clip(len(tones) / 2 + shade * len(tones) / 6, 0, len(tones) - 1))]

    # the šubara's black sheepskin, its curls a little lighter
    left, top, right, bottom = CAPS['subara'][1]
    curls = rng.normal(0, 1, ((bottom - top) // PIXEL + 1, (right - left) // PIXEL + 1))
    for y in range(top, bottom):
        for x in range(left, right):
            picture[y, x] = np.array((22, 20, 19)) + max(0, curls[(y - top) // PIXEL, (x - left) // PIXEL]) * 9

    # the royal cockade on the front of each cap, halfway round, of some three centimetres
    for (_, (left, top, right, bottom)), size, row in ((CAPS['model'], 40, .3), (CAPS['subara'], 20, .4)):
        badge = np.array(Image.open(COCKADE).convert('RGBA').resize((size, size), Image.NEAREST)).astype(int)
        x, y = left + int((right - left) * row) - size // 2, (top + bottom - size) // 2
        area, alpha = picture[y:y + size, x:x + size], badge[:, :, 3:] / 255
        area[:] = (badge[:, :, :3] * alpha + area * (1 - alpha)).round()

    # the German gas mask's tin a canvas bag, in a brown khaki of the cloth's tones, strapped twice round
    left, top, right, bottom = BAG
    canvas = tones * (1.08, .98, .78)
    blocks = rng.normal(0, .5, ((bottom - top) // PIXEL + 1, (right - left) // PIXEL + 1))
    for y in range(top, bottom):
        for x in range(left, right):
            share = (x - left) / (right - left)
            strap = abs(share - .25) < .03 or abs(share - .6) < .03
            shade = blocks[(y - top) // PIXEL, (x - left) // PIXEL] - 2 * strap
            picture[y, x] = canvas[int(np.clip(len(tones) / 2 + shade * len(tones) / 6, 0, len(tones) - 1))]

    # his beard and moustache over his cheeks and chin, in the tones of his hair; his lips a dark line in it
    hair = picture[30:110, 280:780].reshape(-1, 3)
    hair = np.array(sorted({tuple(c) for c in hair if sum(c) < 260}, key=sum))
    hair = hair[len(hair) // 4: max(4, len(hair) * 3 // 4)]
    ys, xs = np.mgrid[0:SIZE, 0:SIZE]
    skin = (picture[:, :, 0] > picture[:, :, 2] + 40) & (picture[:, :, 0] > 120)
    edge = rng.normal(0, .04, (SIZE // PIXEL, SIZE // PIXEL)).repeat(PIXEL, 0).repeat(PIXEL, 1)
    jaw = ((xs - 535) / 160) ** 2 + ((ys - 245) / 150) ** 2 + edge < 1
    beard = skin & jaw & (ys + 200 * edge > 270)
    moustache = skin & (((xs - 535) / 62) ** 2 + ((ys - 290) / 12) ** 2 < 1)
    lips = ((xs - 535) / 34) ** 2 + ((ys - 304) / 4) ** 2 < 1
    grain = rng.integers(0, len(hair), (SIZE // PIXEL // 2, SIZE // PIXEL)).repeat(2 * PIXEL, 0).repeat(PIXEL, 1)
    shaven = (beard | moustache) & ~lips
    picture[shaven] = hair[grain[shaven]]
    picture[lips & skin] = hair[0]

    Image.fromarray(picture.astype(np.uint8)).save(OUT / PICTURE, lossless=True)


if __name__ == '__main__':
    for name in CAPS:
        build_model(name)
    build_picture()
