"""Give a tank a pixel-art picture made from its own painted picture (a trial, owner).

Each picture of the model is cut down to a quarter of its side, at most 128 px (a 512 px picture to 128, a 256 px wheel to 64, so the pixels of a small part are not finer than those of the hull), and painted in a few colours: shades of the vehicle's paint, rust,
soot, steel, the red of a star and white. A picture under 64 px (a plain fill) and the picture of a material named for
markings stay as they are, so the markings keep their crisp look; transparency is kept. A texel of the result is the average of what the
source shows where one island of the UV layout covers most of it, so a seam never mixes two plates; texels no triangle
covers take their neighbours' colour, so the nearest-pixel sampler never reads the empty background.

The model keeps its nodes, its extras and its shape; only the pictures and their sampler change: the pictures are PNG
and the sampler takes the nearest pixel, so the pixels stay sharp. Run it on an uncompressed GLB
(`glb-draco.mjs --undo`), then compress again.

python -B scripts/pixel-texture.py PAINT model.glb [...]   (PAINT is a name of paint-vehicles.py, e.g. GREEN_4BO; rewrites the files in place)
"""
import importlib.util
import io
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image

NEAREST, NEAREST_MIPMAP_NEAREST = 9728, 9984
SIZE = 128
# a material of this name is a decal: its picture is kept as it is
MARKINGS = re.compile('marking', re.I)


def load(name):
    spec = importlib.util.spec_from_file_location(name.replace('-', '_'), Path(__file__).with_name(name + '.py'))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


weld = load('glb-weld')
skin = weld.skin
paints = load('paint-vehicles')


def srgb(colour, scale=1.):
    return [int(round(min(1, c * scale) * 255)) for c in colour]


def palette_of(paint):
    """The colours of the picture: the paint in six shades and the rest of a worn tank."""
    base = paints.from_afar(paint)
    shades = [srgb(base, s) for s in (.45, .65, .85, 1, 1.2, 1.45)]
    rust = [srgb([.45, .26, .16], s) for s in (.7, 1.1)]
    soot = [srgb([.1, .1, .1], s) for s in (.5, 1)]
    steel = [srgb(paints.TRACK, s) for s in (.6, 1, 1.5)]
    star = [[178, 38, 32], [236, 232, 220]]
    return np.array(shades + rust + soot + steel + star, np.uint8)


def uv_triangles(gltf, binary, material):
    """The UV triangles of every primitive of a material, shifted into 0..1 where their tile is another, and the
    island of each: triangles that share a UV point are one island."""
    corners = []
    for mesh in gltf['meshes']:
        for primitive in mesh['primitives']:
            if primitive.get('material') != material:
                continue
            uvs = skin.accessor(gltf, binary, primitive['attributes']['TEXCOORD_0']).astype(float)
            triangles = skin.accessor(gltf, binary, primitive['indices']).ravel().astype(int).reshape(-1, 3)
            corners.append(uvs[triangles])
    triangles = np.concatenate(corners)
    triangles -= np.floor(triangles.mean(1, keepdims=True))
    parent = {}

    def root(key):
        parent.setdefault(key, key)
        while parent[key] != key:
            parent[key] = parent[parent[key]]
            key = parent[key]
        return key
    for tri in triangles:
        keys = [tuple(np.round(p, 4)) for p in tri]
        parent[root(keys[1])] = root(keys[0])
        parent[root(keys[2])] = root(keys[0])
    island = {key: i for i, key in enumerate({root(k) for k in list(parent)})}
    return triangles, np.array([island[root(tuple(np.round(t[0], 4)))] for t in triangles])


def covering(triangles, island, size):
    """Per texel of a picture of `size` px the island that covers it, -1 where none does."""
    out = np.full((size, size), -1)
    for q, i in zip(triangles * size, island):
        x0, y0 = np.floor(q.min(0)).astype(int).clip(0, size - 1)
        x1, y1 = np.ceil(q.max(0)).astype(int).clip(0, size)
        xs, ys = np.meshgrid(np.arange(x0, x1) + .5, np.arange(y0, y1) + .5)
        det = (q[1][1] - q[2][1]) * (q[0][0] - q[2][0]) + (q[2][0] - q[1][0]) * (q[0][1] - q[2][1])
        if abs(det) < 1e-9:
            continue
        l0 = ((q[1][1] - q[2][1]) * (xs - q[2][0]) + (q[2][0] - q[1][0]) * (ys - q[2][1])) / det
        l1 = ((q[2][1] - q[0][1]) * (xs - q[2][0]) + (q[0][0] - q[2][0]) * (ys - q[2][1])) / det
        inside = (l0 >= -1e-6) & (l1 >= -1e-6) & (1 - l0 - l1 >= -1e-6)
        iy, ix = np.nonzero(inside)
        out[iy + y0, ix + x0] = i
    return out


def reduced(pixels, owner, size):
    """The picture cut to `size` px, each texel the mean of the source texels (colour and transparency) of the island
    that owns most of its cell, and a mask of the texels some island covers."""
    step = pixels.shape[0] // size
    out = np.zeros((size, size, pixels.shape[2]))
    seen = np.zeros((size, size), bool)
    for y in range(size):
        for x in range(size):
            cell = owner[y * step:(y + 1) * step, x * step:(x + 1) * step].ravel()
            if (cell < 0).all():
                continue
            main = np.bincount(cell[cell >= 0]).argmax()
            colours = pixels[y * step:(y + 1) * step, x * step:(x + 1) * step].reshape(-1, pixels.shape[2])[cell == main]
            out[y, x] = colours.mean(0)
            seen[y, x] = True
    return out, seen


def grown(pixels, seen):
    """Texels no island covers take the colour of a covered neighbour, a few steps out."""
    for _ in range(4):
        spread = pixels.copy()
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            shifted = np.roll(np.roll(pixels, dy, 0), dx, 1)
            have = np.roll(np.roll(seen, dy, 0), dx, 1) & ~seen
            spread[have] = shifted[have]
            seen = seen | have
        pixels = spread
    pixels[~seen] = pixels[seen].mean(0)
    return pixels


def painted(pixels, palette):
    """Every texel the palette colour nearest to it, by sight: green weighs most, blue least."""
    weights = np.array([.3, .59, .11])
    distance = (((pixels[:, :, None, :] - palette[None, None]) ** 2) * weights).sum(-1)
    return palette[distance.argmin(-1)]


def uses(gltf, texture):
    """The materials whose colour picture is `texture`."""
    return [i for i, m in enumerate(gltf['materials']) if m['pbrMetallicRoughness'].get('baseColorTexture', {}).get('index') == texture]


def convert(path, paint):
    gltf, binary = weld.skin.glb.read(path)
    palette = palette_of(paint)
    sources = [t.get('extensions', {}).get('EXT_texture_webp', {}).get('source', t.get('source')) for t in gltf['textures']]
    wraps = []
    for texture in gltf['textures']:
        sampler = gltf['samplers'][texture['sampler']] if 'sampler' in texture else {}
        wraps.append((sampler.get('wrapS', 10497), sampler.get('wrapT', 10497)))
    images = []
    for source in dict.fromkeys(sources):
        view = gltf['bufferViews'][gltf['images'][source]['bufferView']]
        start = view.get('byteOffset', 0)
        textures = [t for t, s in enumerate(sources) if s == source]
        materials = [m for t in textures for m in uses(gltf, t)]
        small = Image.open(io.BytesIO(binary[start:start + view['byteLength']])).width < 64
        if not materials or small or any(MARKINGS.search(gltf['materials'][m].get('name', '')) for m in materials):
            images.append(Image.open(io.BytesIO(binary[start:start + view['byteLength']])))
            continue
        picture = np.asarray(Image.open(io.BytesIO(binary[start:start + view['byteLength']])).convert('RGBA'), float)
        solid = picture[:, :, 3].min() == 255
        triangles, island = zip(*[uv_triangles(gltf, binary, m) for m in materials])
        triangles, island = np.concatenate(triangles), np.concatenate([i + 100000 * k for k, i in enumerate(island)])
        owner = covering(triangles, island, picture.shape[0])
        small, seen = reduced(picture if not solid else picture[:, :, :3], owner, min(SIZE, picture.shape[0] // 4))
        small = grown(small, seen)
        pixels = painted(small[:, :, :3], palette).astype(np.uint8)
        if not solid:
            pixels = np.dstack([pixels, np.where(small[:, :, 3] >= 128, 255, 0).astype(np.uint8)])
        images.append(Image.fromarray(pixels))
    gltf['images'] = []
    for image in images:
        out = io.BytesIO()
        if image.format == 'WEBP':
            image.save(out, 'PNG')
        else:
            image.quantize(colors=32, method=Image.Quantize.FASTOCTREE if image.mode == 'RGBA' else Image.Quantize.MEDIANCUT,
                           dither=Image.Dither.NONE).save(out, 'PNG', optimize=True)
        data = out.getvalue()
        binary += b'\0' * (-len(binary) % 4)
        gltf['bufferViews'].append({'buffer': 0, 'byteOffset': len(binary), 'byteLength': len(data)})
        gltf['images'].append({'mimeType': 'image/png', 'bufferView': len(gltf['bufferViews']) - 1})
        binary += data
    gltf['buffers'][0]['byteLength'] = len(binary)
    for key in ('extensionsUsed', 'extensionsRequired'):
        if key in gltf:
            gltf[key] = [e for e in gltf[key] if e != 'EXT_texture_webp']
            if not gltf[key]:
                del gltf[key]
    order = list(dict.fromkeys(sources))
    gltf['samplers'] = []
    for i, texture in enumerate(gltf['textures']):
        texture.pop('extensions', None)
        texture['source'] = order.index(sources[i])
        # the markings keep their own filtering: they are crisp decals, not a painted surface
        keep = gltf['materials'][uses(gltf, i)[0]].get('name', '') if uses(gltf, i) else ''
        w, t = wraps[i]
        gltf['samplers'].append({'wrapS': w, 'wrapT': t} if MARKINGS.search(keep) else
                                {'magFilter': NEAREST, 'minFilter': NEAREST_MIPMAP_NEAREST, 'wrapS': w, 'wrapT': t})
        texture['sampler'] = i
    skin.glb.write(path, gltf, weld.compacted(gltf, binary))


if __name__ == '__main__':
    colour = getattr(paints, sys.argv[1])
    for name in sys.argv[2:]:
        convert(Path(name), colour)
