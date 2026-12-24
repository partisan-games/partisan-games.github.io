"""A quick look at a GLB without a browser: the model drawn from one side, its pictures, colours and baked corner
shade on it, lit by one light through its normals, to judge a picture or paint before it goes into the model. It is
no proof of how the catalog shows it: the catalog's light, shadows and filtering differ. Reads a model without Draco
(scripts/glb-draco.mjs --undo).

python -B scripts/glb-preview.py model.glb out.png [YAW PITCH WIDTH]   (degrees about up and down onto it; 35 25 1400)
"""
import importlib.util
import io
import sys
from pathlib import Path

import numpy as np
from PIL import Image

spec = importlib.util.spec_from_file_location('without_skin', Path(__file__).with_name('glb-without-skin.py'))
skin = importlib.util.module_from_spec(spec)
spec.loader.exec_module(skin)

LIGHT = np.array([-.4, .8, .45]) / np.linalg.norm([-.4, .8, .45])
BACKGROUND = .75


def picture(gltf, binary, texture):
    """A texture's image, as floats of 0 to 1, RGB."""
    entry = gltf['textures'][texture]
    source = entry.get('source', entry.get('extensions', {}).get('EXT_texture_webp', {}).get('source'))
    view = gltf['bufferViews'][gltf['images'][source]['bufferView']]
    start = view.get('byteOffset', 0)
    data = binary[start:start + view['byteLength']]
    return np.asarray(Image.open(io.BytesIO(data)).convert('RGB')).astype(float) / 255


def parts(gltf, binary):
    """Each primitive drawn: its corners where its node puts them, their normals, triangles, corner shade, UV,
    picture and colour."""
    world = skin.worlds(gltf)
    for i, node in enumerate(gltf['nodes']):
        if 'mesh' not in node or i not in world:
            continue
        for primitive in gltf['meshes'][node['mesh']]['primitives']:
            attributes = primitive['attributes']
            pbr = gltf['materials'][primitive.get('material', 0)]['pbrMetallicRoughness'] if 'material' in primitive \
                else {}
            local = skin.accessor(gltf, binary, attributes['POSITION'])
            points = (np.c_[local, np.ones(len(local))] @ world[i].T)[:, :3]
            normals = skin.accessor(gltf, binary, attributes['NORMAL']) @ np.linalg.inv(world[i][:3, :3])
            triangles = skin.accessor(gltf, binary, primitive['indices']).astype(int).reshape(-1, 3)
            shade = skin.accessor(gltf, binary, attributes['COLOR_0'])[:, :3] if 'COLOR_0' in attributes \
                else np.ones((len(points), 3))
            uv = skin.accessor(gltf, binary, attributes['TEXCOORD_0']) if 'TEXCOORD_0' in attributes \
                else np.zeros((len(points), 2))
            texture = pbr.get('baseColorTexture')
            image = picture(gltf, binary, texture['index']) if texture else None
            colour = np.array(pbr.get('baseColorFactor', [1, 1, 1, 1])[:3]) ** (1 / 2.2)
            yield points, normals, triangles, shade, uv, image, colour


def drawn(path, yaw, pitch, width):
    gltf, binary = skin.glb.read(Path(path))
    yaw, pitch = np.radians(yaw), np.radians(pitch)
    turn = np.array([[np.cos(yaw), 0, np.sin(yaw)], [0, 1, 0], [-np.sin(yaw), 0, np.cos(yaw)]])
    tilt = np.array([[1, 0, 0], [0, np.cos(pitch), -np.sin(pitch)], [0, np.sin(pitch), np.cos(pitch)]])
    view = tilt @ turn
    every = list(parts(gltf, binary))
    seen = np.concatenate([points for points, *_ in every]) @ view.T
    low, high = seen.min(0), seen.max(0)
    scale = (width - 40) / (high[0] - low[0])
    height = int((high[1] - low[1]) * scale) + 40
    depth = np.full((height, width), -np.inf)
    out = np.full((height, width, 3), BACKGROUND)
    for points, normals, triangles, shade, uv, image, colour in every:
        placed = points @ view.T
        sx, sy, z = (placed[:, 0] - low[0]) * scale + 20, (high[1] - placed[:, 1]) * scale + 20, placed[:, 2]
        for a, b, c in triangles:
            normal = np.cross(points[b] - points[a], points[c] - points[a])
            if np.linalg.norm(normal) < 1e-12:
                continue
            x0, x1 = int(max(0, min(sx[[a, b, c]]))), int(min(width - 1, max(sx[[a, b, c]]) + 1))
            y0, y1 = int(max(0, min(sy[[a, b, c]]))), int(min(height - 1, max(sy[[a, b, c]]) + 1))
            area = (sy[b] - sy[c]) * (sx[a] - sx[c]) + (sx[c] - sx[b]) * (sy[a] - sy[c])
            if x1 < x0 or y1 < y0 or abs(area) < 1e-9:
                continue
            x, y = np.meshgrid(np.arange(x0, x1 + 1) + .5, np.arange(y0, y1 + 1) + .5)
            w0 = ((sy[b] - sy[c]) * (x - sx[c]) + (sx[c] - sx[b]) * (y - sy[c])) / area
            w1 = ((sy[c] - sy[a]) * (x - sx[c]) + (sx[a] - sx[c]) * (y - sy[c])) / area
            w2 = 1 - w0 - w1
            inside = (w0 >= -1e-4) & (w1 >= -1e-4) & (w2 >= -1e-4)
            weights = np.stack([w0[inside], w1[inside], w2[inside]], 1)
            near = weights @ z[[a, b, c]]
            ys, xs = np.nonzero(inside)
            ys, xs = ys + y0, xs + x0
            front = near > depth[ys, xs]
            ys, xs, weights = ys[front], xs[front], weights[front]
            if image is not None:
                u = weights @ uv[[a, b, c]]
                rows, columns = image.shape[:2]
                # glTF repeats a picture by default, so a UV of -0.3 reads it at 0.7 (AEC Mk II: v from -1 to 0)
                base = image[np.clip((u[:, 1] % 1 * rows).astype(int), 0, rows - 1),
                             np.clip((u[:, 0] % 1 * columns).astype(int), 0, columns - 1)] * colour
            else:
                base = np.broadcast_to(colour, (len(ys), 3))
            depth[ys, xs] = near[front]
            # lit by the normals of its corners, as the game lights it, turned to face the triangle's side
            lit = weights @ normals[[a, b, c]]
            lit *= np.sign((lit @ normal))[:, None]
            light = .45 + .65 * np.abs(lit @ LIGHT) / np.maximum(np.linalg.norm(lit, axis=1), 1e-9)
            out[ys, xs] = base * (weights @ shade[[a, b, c]]) * light[:, None]
    return Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8))


if __name__ == '__main__':
    yaw, pitch, width = (float(v) for v in (sys.argv[3:6] + ['35', '25', '1400'][len(sys.argv[3:6]):]))
    drawn(sys.argv[1], yaw, pitch, int(width)).save(sys.argv[2])
