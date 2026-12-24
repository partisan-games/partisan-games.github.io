"""Make a lowpoly model's wheels round without more triangles (owner): a decimated wheel spends its triangles evenly,
also on the tyre's inside and the hub that no one sees edge on, and keeps a tyre of few sides. Each wheel is drawn
again from four rings about its axle, measured on the old wheel: the hub's edge and the tread's two edges and the
tyre's inner edge. The tread, which makes the wheel's outline, takes TREAD sides; the hub and the inner side, which a
picture draws round, take fewer. The hub is a flat disc of the hub's material, the rest of the tyre's.

A wheel is each node that turns (`extras.radius`), drawn about its own centre; a spare wheel kept in the hull, as
`--spare x,y,z,ox,oy,oz`, its centre and the way its outer face looks, takes the place of the hull's triangles round
it. Corners keep the baked shade of the old corner nearest them. Works on a model without Draco
(scripts/glb-draco.mjs --undo), before the pictures are made (glb-plate-texture.py, glb-tyre-texture.py).

`--wider F` makes the tyres F times as wide, outward, their inner side staying where it is, by the hull (the Sd.Kfz. 233's
as wide for their size as the Sd.Kfz. 231's; owner).

python -B scripts/glb-round-tyres.py model.glb [out.glb] [--spare x,y,z,ox,oy,oz] [--wider F]
"""
import importlib.util
import sys
from pathlib import Path

import numpy as np

here = Path(__file__).parent


def module(name, file):
    spec = importlib.util.spec_from_file_location(name, here / file)
    loaded = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(loaded)
    return loaded


pieces = module('without_pieces', 'glb-without-pieces.py')
pv = module('paint_vehicles', 'paint-vehicles.py')
skin = pieces.skin

# sides: of the tread, which makes the outline, and of the hub and the tyre's inner edge, which pictures draw round;
# a spare's hub, which no picture draws, takes the tread's
TREAD, HUB, INSIDE = 24, 12, 8


def zipped(first, count, second, other):
    """Triangles joining a ring of `count` corners from index `first` to one of `other` from `second`, both starting at
    angle 0 and going the same way round."""
    out, i, j = [], 0, 0
    while i < count or j < other:
        a, b = first + i % count, second + j % other
        if j >= other or (i < count and (i + 1) / count <= (j + 1) / other):
            out.append((a, first + (i + 1) % count, b))
            i += 1
        else:
            out.append((a, second + (j + 1) % other, b))
            j += 1
    return out


def wheel(centre, outward, rings, hub=HUB):
    """The hub's and the tyre's corners and triangles, about `centre`, the outer face looking along `outward`. `rings`
    are (radius, distance outward) of the hub's edge, the tread's outer and inner edges and the tyre's inner edge."""
    across = np.cross(outward, [1., 0, 0] if abs(outward[0]) < .9 else [0., 1, 0])
    across /= np.linalg.norm(across)
    up = np.cross(outward, across)
    corners, starts = [], []
    for (radius, out), count in zip(rings, (hub, TREAD, TREAD, INSIDE)):
        starts.append(len(corners))
        for k in range(count):
            angle = 2 * np.pi * k / count
            corners.append(centre + out * outward + radius * (np.cos(angle) * across + np.sin(angle) * up))
    disc = [(starts[0], starts[0] + k + 2, starts[0] + k + 1) for k in range(hub - 2)]
    tyre = (zipped(starts[0], hub, starts[1], TREAD) + zipped(starts[1], TREAD, starts[2], TREAD)
            + zipped(starts[2], TREAD, starts[3], INSIDE))
    return np.array(corners), np.array(disc), np.array(tyre)


def measured(points, hub, centre, outward):
    """The four rings of the old wheel, from its hub's corners and its tyre's."""
    def place(p):
        offset = p - centre
        along = offset @ outward
        return np.linalg.norm(offset - along[:, None] * outward, axis=1), along
    hub_radius, hub_out = place(hub)
    radius, along = place(points)
    edge = radius > .97 * radius.max()
    inner = (radius < .7 * radius.max()) & (along < 0)
    return [(hub_radius.max(), hub_out.max()), (radius.max(), along[edge].max()), (radius.max(), along[edge].min()),
            (radius[inner].min(), along[inner].min())]


def facing_out(corners, triangles, centre, outward):
    """The triangles turned so that each faces away from the wheel's middle."""
    out = []
    for t in triangles:
        p = corners[t]
        normal = np.cross(p[1] - p[0], p[2] - p[0])
        middle = p.mean(0) - centre
        side = middle - (middle @ outward) * outward
        flat = abs(normal @ outward) > .7 * np.linalg.norm(normal)
        look = (outward * np.sign(middle @ outward)) if flat else side
        out.append(t if normal @ look >= 0 else t[[0, 2, 1]])
    return np.array(out)


def written(gltf, binary, primitive, kept, corners, triangles, centre, outward):
    """The primitive drawing its `kept` triangles and the new ones over `corners`, every attribute carried: the new
    corners' normals stand on their faces, their shade is the nearest old corner's."""
    old = {name: (gltf['accessors'][index], skin.accessor(gltf, binary, index))
           for name, index in primitive['attributes'].items()}
    points = old['POSITION'][1]
    # only the corners its triangles draw: a loader and the hub's painter measure a part by all its corners
    drawn, triangles = np.unique(triangles, return_inverse=True)
    corners, triangles = corners[drawn], triangles.reshape(-1, 3)
    used, kept = np.unique(kept, return_inverse=True)
    nearest = np.argmin(((corners[:, None] - points[None]) ** 2).sum(-1), axis=1)
    normals = np.zeros_like(corners)
    for t in triangles:
        p = corners[t]
        normals[t] += np.cross(p[1] - p[0], p[2] - p[0])
    flat = np.abs(normals @ outward) > .7 * np.linalg.norm(normals, axis=1)
    radial = corners - centre - ((corners - centre) @ outward)[:, None] * outward
    normals = np.where(flat[:, None], outward * np.sign(normals @ outward)[:, None], radial)
    normals /= np.linalg.norm(normals, axis=1)[:, None]
    for name, (before, rows) in old.items():
        added = {'POSITION': corners, 'NORMAL': normals}.get(name, rows[nearest])
        data = np.vstack([rows[used], added])
        colour = before['componentType'] == 5121
        data = (data * 255).round().astype(np.uint8) if colour else data.astype(np.float32)
        accessor = {k: v for k, v in before.items() if k in ('componentType', 'type', 'normalized', 'name')}
        accessor['count'] = len(data)
        if name == 'POSITION':
            accessor.update(min=data.min(0).tolist(), max=data.max(0).tolist())
        binary, primitive['attributes'][name] = pieces.appended(gltf, binary, data.tobytes(), accessor, 34962)
    indices = np.concatenate([kept.reshape(-1), (triangles + len(used)).reshape(-1)])
    small = indices.max() < 65535
    binary, primitive['indices'] = pieces.appended(
        gltf, binary, indices.astype(np.uint16 if small else np.uint32).tobytes(),
        {'componentType': 5123 if small else 5125, 'count': indices.size, 'type': 'SCALAR'}, 34963)
    return binary


def widened(rings, wider):
    """The rings moved outward from the tyre's inner edge, `wider` times as far."""
    inner = rings[3][1]
    return [(radius, inner + (out - inner) * wider) for radius, out in rings]


def rounded(gltf, binary, spares, wider=1):
    tyre = next(i for i, m in enumerate(gltf['materials']) if m['name'] == 'tyre')
    read = lambda p: (skin.accessor(gltf, binary, p['attributes']['POSITION']),
                      skin.accessor(gltf, binary, p['indices']).astype(np.int64).reshape(-1, 3))
    for node in gltf['nodes']:
        if 'radius' not in node.get('extras', {}) or 'mesh' not in node:
            continue
        primitives = gltf['meshes'][node['mesh']]['primitives']
        hub = next(p for p in primitives if p.get('material') != tyre)
        rubber = next(p for p in primitives if p.get('material') == tyre)
        hub_points, rubber_points = read(hub)[0], read(rubber)[0]
        axle = np.array(node['extras']['axle'], float)
        outward = axle * np.sign((hub_points.mean(0) @ axle) or 1)
        centre = np.zeros(3)
        rings = widened(measured(rubber_points, hub_points, centre, outward), wider)
        corners, discs, rings = wheel(centre, outward, rings)
        binary = written(gltf, binary, hub, np.zeros((0, 3), int), corners,
                         facing_out(corners, discs, centre, outward), centre, outward)
        binary = written(gltf, binary, rubber, np.zeros((0, 3), int), corners,
                         facing_out(corners, rings, centre, outward), centre, outward)
    for x, y, z, ox, oy, oz in spares:
        centre, outward = np.array([x, y, z]), np.array([ox, oy, oz]) / np.linalg.norm([ox, oy, oz])
        found = []
        for mesh in gltf['meshes']:
            for p in mesh['primitives']:
                points, triangles = read(p)
                offset = points - centre
                along = offset @ outward
                near = (np.linalg.norm(offset - along[:, None] * outward, axis=1) < 18.6) & (np.abs(along) < 6)
                inside = near[triangles].all(1)
                if inside.any():
                    found.append((p, points, triangles, inside))
        hub = next(f for f in found if f[0].get('material') != tyre)
        rubber = next(f for f in found if f[0].get('material') == tyre)
        rings = measured(rubber[1][np.unique(rubber[2][rubber[3]])], hub[1][np.unique(hub[2][hub[3]])], centre,
                         outward)
        corners, discs, tyres = wheel(centre, outward, widened(rings, wider), TREAD)
        for (p, _, triangles, inside), new in ((hub, discs), (rubber, tyres)):
            binary = written(gltf, binary, p, triangles[~inside], corners, facing_out(corners, new, centre, outward),
                             centre, outward)
    return binary


if __name__ == '__main__':
    args = sys.argv[1:]
    spares = []
    while '--spare' in args:
        at = args.index('--spare')
        spares.append([float(v) for v in args[at + 1].split(',')])
        del args[at:at + 2]
    wider = 1
    if '--wider' in args:
        at = args.index('--wider')
        wider = float(args[at + 1])
        del args[at:at + 2]
    path = Path(args[0])
    gltf, binary = pv.read_glb(path.read_bytes())
    binary = rounded(gltf, binary, spares, wider)
    pv.write_glb(Path(args[1] if len(args) > 1 else path), gltf, binary)
