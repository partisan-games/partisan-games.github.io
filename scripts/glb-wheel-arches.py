"""Square off the wheel arches of a model whose arches follow the wheel round, as the 8-rad armoured cars' mudguards
are cut: straight sides slanting up from the arch's lower corners to a flat top over the wheel (owner, after the
tanks-encyclopedia profile and photographs of the Sd.Kfz. 233). Each wheel that turns (`extras.radius`) finds the
corners of other parts lying round its upper half, near its radius, and each is moved out from the wheel's centre onto
that outline; the arch's two lowest corners stay, so the mudguard between the wheels keeps its shape. Works on a model
without Draco (scripts/glb-draco.mjs --undo), and run once, before the picture is baked from the shape.

python -B scripts/glb-wheel-arches.py model.glb [out.glb]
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


skin = module('without_skin', 'glb-without-skin.py')
pv = module('paint_vehicles', 'paint-vehicles.py')

# in the wheel's radius: the arch's flat top over the wheel's centre and the half width of that top
TOP, SHOULDER = 1.08, .5
# a corner belongs to the arch round a wheel within this band of its distance from the centre, above this height, and
# no farther from the wheel's middle plane, sideways, than this
BAND, ABOVE, BESIDE = (.85, 1.15), .3, .75


def hit(ray, start, end):
    """Where the ray from the wheel's centre crosses the segment, as the distance along the ray, or None."""
    edge = end - start
    across = ray[0] * edge[1] - ray[1] * edge[0]
    if abs(across) < 1e-12:
        return None
    t = (start[0] * edge[1] - start[1] * edge[0]) / across
    s = (start[0] * ray[1] - start[1] * ray[0]) / across
    return t if t > 0 and -1e-9 <= s <= 1 + 1e-9 else None


def squared(points, centre, axle, radius):
    """The points, with those on the arch over the wheel moved onto its straight outline."""
    up = np.array([0., 1, 0]) - axle[1] * axle
    up /= np.linalg.norm(up)
    ahead = np.cross(up, axle)
    offset = points - centre
    side, along, height = offset @ axle, offset @ ahead, offset @ up
    reach = np.hypot(along, height)
    arch = ((reach > BAND[0] * radius) & (reach < BAND[1] * radius) & (height > ABOVE * radius)
            & (np.abs(side) < BESIDE * radius))
    if not arch.any():
        return points
    outline = []
    for sign in (-1, 1):
        half = arch & (np.sign(along) == sign)
        low = np.flatnonzero(half)[np.argmin(height[half])]
        outline.append((np.array([along[low], height[low]]), np.array([sign * SHOULDER * radius, TOP * radius])))
    path = [outline[0][0], outline[0][1], outline[1][1], outline[1][0]]
    out = points.copy()
    for i in np.flatnonzero(arch):
        ray = np.array([along[i], height[i]])
        ray /= np.linalg.norm(ray)
        t = min(d for d in (hit(ray, a, b) for a, b in zip(path, path[1:])) if d is not None)
        out[i] = centre + side[i] * axle + t * ray[0] * ahead + t * ray[1] * up
    return out


def arched(gltf, binary):
    world = skin.worlds(gltf)
    wheels = []
    for i, node in enumerate(gltf['nodes']):
        if 'radius' in node.get('extras', {}) and i in world:
            axle = world[i][:3, :3] @ np.array(node['extras']['axle'], float)
            wheels.append((world[i][:3, 3], axle / np.linalg.norm(axle), node['extras']['radius']))
    binary = bytearray(binary)
    for i, node in enumerate(gltf['nodes']):
        if 'mesh' not in node or 'radius' in node.get('extras', {}) or i not in world:
            continue
        inverse = np.linalg.inv(world[i])
        for primitive in gltf['meshes'][node['mesh']]['primitives']:
            index = primitive['attributes']['POSITION']
            points = skin.accessor(gltf, binary, index)
            placed = points @ world[i][:3, :3].T + world[i][:3, 3]
            for centre, axle, radius in wheels:
                placed = squared(placed, centre, axle, radius)
            local = (placed @ inverse[:3, :3].T + inverse[:3, 3]).astype(np.float32)
            a = gltf['accessors'][index]
            view = gltf['bufferViews'][a['bufferView']]
            start = view.get('byteOffset', 0) + a.get('byteOffset', 0)
            np.ndarray(local.shape, np.float32, binary, start, (view.get('byteStride', 12), 4))[:] = local
            a['min'], a['max'] = local.min(0).tolist(), local.max(0).tolist()
    return bytes(binary)


if __name__ == '__main__':
    path = Path(sys.argv[1])
    gltf, binary = pv.read_glb(path.read_bytes())
    binary = arched(gltf, binary)
    pv.write_glb(Path(sys.argv[2] if len(sys.argv) > 2 else path), gltf, binary)
