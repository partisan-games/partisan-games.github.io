"""Pixel art painted from a model's own shape, for a GLB of one plain paint whose pictures hold nothing to draw from
(the Hotchkiss H35, owner).

Each triangle is painted in the picture where its UV lies: lit from above and ahead by how it faces, darkened by the
model's occlusion picture, in a ramp of a few tones of its paint. Each UV island's border is a pixel darker, as a panel
line, and lit edges a pixel lighter, as worn paint; mud lies low on it and a few light pixels are chipped paint. The
pictures go beside the GLB, the originals into art-source/ with a copy of the GLB that wears them and reaches its other
pictures in the folder above, which the catalogue offers as `Osnovna`. The model takes them with `pixelated`.

python -B scripts/pixel-paint-glb.py
"""
import importlib.util
import json
import shutil
import struct
import subprocess
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parents[1]
MODELS = ROOT / 'assets/models'
spec = importlib.util.spec_from_file_location('pixel_textures', ROOT / 'scripts/pixel-textures.py')
pixel_textures = importlib.util.module_from_spec(spec)
spec.loader.exec_module(pixel_textures)

SIZE = 256
LIGHT = np.array([-.45, .8, .4]) / np.linalg.norm([-.45, .8, .4])
MUD = np.array([62, 56, 46], float)
# Dunkelgrau, dark to light; the third is the paint itself
DUNKELGRAU = np.array([[24, 27, 30], [33, 37, 40], [44, 49, 52], [53, 58, 60], [66, 70, 71]], float)
# each GLB, its ramp, and by material the picture it wears and its occlusion picture
SUBJECTS = {'tank/hotchkiss-h35/dunkelgrau.glb': (DUNKELGRAU, {
    'body': ('dunkelgrau-body.webp', 'ao-clean-body.webp'),
    'running_g': ('dunkelgrau-running-gear.webp', 'ao-clean-running-gear.webp'),
    'tower': ('dunkelgrau-turret.webp', 'ao-clean-turret.webp')})}


def read_glb(path):
    data = path.read_bytes()
    size = struct.unpack('<I', data[12:16])[0]
    return data, size, json.loads(data[20:20 + size])


def triangles(path):
    """By material name, each triangle's corners and UV, from an uncompressed copy of the GLB."""
    # beside the GLB, as reading it reads the pictures it names
    plain = path.with_name(f'.{path.stem}-plain.glb')
    shutil.copy(path, plain)
    try:
        subprocess.run(['node', str(ROOT / 'scripts/glb-draco.mjs'), '--undo', str(plain)], check=True,
                       capture_output=True)
        data, size, gltf = read_glb(plain)
    finally:
        plain.unlink()
    binary = data[20 + size + 8:]

    def accessor(index):
        a = gltf['accessors'][index]
        view = gltf['bufferViews'][a['bufferView']]
        kind = {5126: np.float32, 5125: np.uint32, 5123: np.uint16}[a['componentType']]
        width = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]
        stride = view.get('byteStride', 0) // np.dtype(kind).itemsize or width
        flat = np.frombuffer(binary, kind, (a['count'] - 1) * stride + width,
                             view.get('byteOffset', 0) + a.get('byteOffset', 0))
        return np.lib.stride_tricks.as_strided(flat, (a['count'], width), (stride * flat.itemsize, flat.itemsize))

    found = {}
    for mesh in gltf['meshes']:
        for primitive in mesh['primitives']:
            name = gltf['materials'][primitive['material']]['name']
            corners = accessor(primitive['indices'])[:, 0].reshape(-1, 3)
            found.setdefault(name, []).append((accessor(primitive['attributes']['POSITION'])[corners],
                                               accessor(primitive['attributes']['TEXCOORD_0'])[corners] * SIZE))
    return found


def paint(parts, ramp, occlusion, seed):
    lit = np.full((SIZE, SIZE), np.nan)
    height = np.full((SIZE, SIZE), np.inf)
    for corners, uvs in parts:
        for (a, b, c), uv in zip(corners, uvs):
            normal = np.cross(b - a, c - a)
            if not normal.any():
                continue
            normal /= np.linalg.norm(normal)
            T = np.array([uv[1] - uv[0], uv[2] - uv[0]]).T
            if abs(np.linalg.det(T)) < 1e-9:
                continue
            x0, y0 = np.maximum(np.floor(uv.min(0)).astype(int), 0)
            x1, y1 = np.minimum(np.ceil(uv.max(0)).astype(int), SIZE - 1)
            xs, ys = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1))
            centres = np.stack([xs.ravel() + .5, ys.ravel() + .5], -1)
            w = np.linalg.solve(T, (centres - uv[0]).T).T
            inside = centres[(w >= -.02).all(1) & (w.sum(1) <= 1.02)].astype(int)
            lit[inside[:, 1], inside[:, 0]] = .85 + .15 * normal @ LIGHT + .08 * max(normal[1], 0)
            height[inside[:, 1], inside[:, 0]] = (a[1] + b[1] + c[1]) / 3
    painted = ~np.isnan(lit)
    shade = ndimage.median_filter(np.asarray(occlusion.convert('L').resize((SIZE, SIZE), Image.Resampling.BOX)), 5)
    rng = np.random.default_rng(seed)
    value = np.where(painted, lit, 0) * (.6 + .4 * shade / 255) + rng.normal(0, .012, lit.shape)
    border = painted & ~ndimage.binary_erosion(painted)
    value[border] *= .72
    level = np.clip((2 + (value - .85) / .09).round(), 0, len(ramp) - 1).astype(int)
    level[border & (lit > .95)] = len(ramp) - 1
    out = ramp[level]
    muddy = painted & (rng.random(lit.shape) < np.clip((.55 - height) * .8, 0, .3))
    out[muddy] = (out[muddy] + MUD) / 2
    out[painted & (rng.random(lit.shape) < .003)] = ramp[-1]
    nearest = ndimage.distance_transform_edt(~painted, return_distances=False, return_indices=True)
    return Image.fromarray(out[nearest[0], nearest[1]].astype(np.uint8))


def paint_glb(model, ramp, materials):
    target = MODELS / model
    sources = target.parent / 'art-source'
    sources.mkdir(exist_ok=True)
    found = triangles(target)
    for seed, (material, (picture, occlusion)) in enumerate(materials.items()):
        if not (sources / picture).exists():
            shutil.copy(target.parent / picture, sources / picture)
        with Image.open(target.parent / occlusion) as shade:
            paint(found[material], ramp, shade, seed).save(target.parent / picture, lossless=True, method=6)
    data, size, gltf = read_glb(target)
    worn = {picture for picture, _ in materials.values()}
    for image in gltf['images']:
        if image['uri'] not in worn:
            image['uri'] = '../' + image['uri']
    text = json.dumps(gltf, separators=(',', ':')).encode()
    text += b' ' * (-len(text) % 4)
    rest = data[20 + size:]
    (sources / target.name).write_bytes(data[:8] + struct.pack('<II', 20 + len(text) + len(rest), len(text)) + b'JSON'
                                        + text + rest)
    pixel_textures.record({target.relative_to(MODELS.parent).as_posix():
                           (sources / target.name).relative_to(MODELS.parent).as_posix()})


if __name__ == '__main__':
    for model, (ramp, materials) in SUBJECTS.items():
        paint_glb(model, ramp, materials)
