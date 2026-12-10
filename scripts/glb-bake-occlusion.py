"""Bake the shade of corners into a GLB model without pictures: each corner of its triangles gets a colour (COLOR_0) as
dark as the model hides the sky from it, so gaps, the space round wheels and under overhangs read as shadow on a model
painted only in the colours of its materials. Rays go out from each corner over its side of the surface, as far as
REACH of the model's size; the corners keep their places, and the triangles stay as they are. Run again, it bakes
anew; a model whose corners have colours of their own is left as it is.

python -B scripts/glb-bake-occlusion.py [--moving=NODE,...] model.glb [...]   (rewrites the files in place)

The nodes named in --moving turn in a game, as propellers, and are shaded by themselves alone.
"""
import importlib.util
import sys
from pathlib import Path

import numpy as np
from numba import njit, prange

spec = importlib.util.spec_from_file_location('without_pieces', Path(__file__).with_name('glb-without-pieces.py'))
pieces = importlib.util.module_from_spec(spec)
spec.loader.exec_module(pieces)
skin = pieces.skin

# how far a corner looks for what hides the sky, of the model's largest size, and how many rays it sends
REACH, RAYS = .08, 64
# how dark a corner that sees no sky is, of its paint: a corner never goes black, as light comes back from the ground
DEEPEST = .35
# how many tones of shade a corner can take: Draco packs few tones far tighter (a 96 KB car grew to 167 KB with every
# tone, to 116 KB with eight), and eight still read as soft shadow
TONES = 8
# the name the baked colours carry, to tell them from colours a model came with
NAME = 'occlusion'


def hemisphere(count):
    """Directions over a surface whose normal is +z, spread evenly and as many near the normal as light comes from."""
    i = np.arange(count) + .5
    radius = np.sqrt(i / count)
    angle = i * np.pi * (3 - np.sqrt(5))
    return np.c_[radius * np.cos(angle), radius * np.sin(angle), np.sqrt(1 - radius ** 2)]


@njit(parallel=True)
def open_sky(points, normals, corners, edges1, edges2, rays, reach):
    """The share of the rays from each point over its normal that leave the model before `reach`."""
    out = np.empty(len(points))
    for v in prange(len(points)):
        nx, ny, nz = normals[v, 0], normals[v, 1], normals[v, 2]
        # a tangent across the normal, from the axis it leans on least
        if abs(nx) < .9:
            tx, ty, tz = 0.0, -nz, ny
        else:
            tx, ty, tz = nz, 0.0, -nx
        length = np.sqrt(tx * tx + ty * ty + tz * tz)
        tx, ty, tz = tx / length, ty / length, tz / length
        bx, by, bz = ny * tz - nz * ty, nz * tx - nx * tz, nx * ty - ny * tx
        ox, oy, oz = points[v, 0], points[v, 1], points[v, 2]
        free = 0
        for k in range(len(rays)):
            a, c, e = rays[k, 0], rays[k, 1], rays[k, 2]
            dx, dy, dz = tx * a + bx * c + nx * e, ty * a + by * c + ny * e, tz * a + bz * c + nz * e
            hit = False
            for f in range(len(corners)):
                e1x, e1y, e1z = edges1[f, 0], edges1[f, 1], edges1[f, 2]
                e2x, e2y, e2z = edges2[f, 0], edges2[f, 1], edges2[f, 2]
                px, py, pz = dy * e2z - dz * e2y, dz * e2x - dx * e2z, dx * e2y - dy * e2x
                det = e1x * px + e1y * py + e1z * pz
                if abs(det) < 1e-12:
                    continue
                sx, sy, sz = ox - corners[f, 0], oy - corners[f, 1], oz - corners[f, 2]
                u = (sx * px + sy * py + sz * pz) / det
                if u < 0 or u > 1:
                    continue
                qx, qy, qz = sy * e1z - sz * e1y, sz * e1x - sx * e1z, sx * e1y - sy * e1x
                w = (dx * qx + dy * qy + dz * qz) / det
                if w < 0 or u + w > 1:
                    continue
                distance = (e2x * qx + e2y * qy + e2z * qz) / det
                # a layer lying on the surface, as planks drawn over a wall, does not hide its sky
                if reach * .05 < distance < reach:
                    hit = True
                    break
            if not hit:
                free += 1
        out[v] = free / len(rays)
    return out


def placed(gltf, binary, moving):
    """
    Each primitive drawn, its corners and normals where its node puts them, and the part it moves with: the node named
    in `moving` it hangs from, as a propeller, or None for what stands still. A mesh drawn by several nodes is shaded
    where the first puts it.
    """
    world = skin.worlds(gltf)
    parents = {child: i for i, node in enumerate(gltf['nodes']) for child in node.get('children', [])}

    def part(i):
        while i is not None and gltf['nodes'][i].get('name') not in moving:
            i = parents.get(i)
        return i
    out, seen = [], set()
    for i, node in enumerate(gltf['nodes']):
        if 'mesh' not in node or i not in world or node['mesh'] in seen:
            continue
        seen.add(node['mesh'])
        normal_matrix = np.linalg.inv(world[i][:3, :3]).T
        for primitive in gltf['meshes'][node['mesh']]['primitives']:
            local = skin.accessor(gltf, binary, primitive['attributes']['POSITION'])
            points = (np.c_[local, np.ones(len(local))] @ world[i].T)[:, :3]
            normals = skin.accessor(gltf, binary, primitive['attributes']['NORMAL']) @ normal_matrix.T
            normals /= np.linalg.norm(normals, axis=1, keepdims=True) + 1e-12
            triangles = skin.accessor(gltf, binary, primitive['indices']).astype(np.int64).reshape(-1, 3)
            out.append((primitive, points, normals, triangles, part(i)))
    return out


def baked(gltf, binary, moving=()):
    """
    The bytes with each primitive's corners shaded by how much sky they see, or None for a model of its own colours.
    What stands still is shaded by all of the model; a part that turns, by itself alone, as what is beside it now will
    not be once it turns.
    """
    drawn = placed(gltf, binary, set(moving))
    if any('COLOR_0' in primitive['attributes'] and gltf['accessors'][primitive['attributes']['COLOR_0']].get('name') != NAME
           for primitive, *_ in drawn):
        return None
    all_points = np.concatenate([points for _, points, *_ in drawn])
    reach = REACH * (all_points.max(0) - all_points.min(0)).max()
    rays = hemisphere(RAYS)
    for group in {group for *_, group in drawn}:
        faces = np.concatenate([points[triangles] for _, points, _, triangles, other in drawn
                                if group is None or other == group])
        corners, edges1, edges2 = faces[:, 0].copy(), (faces[:, 1] - faces[:, 0]).copy(), (faces[:, 2] - faces[:, 0]).copy()
        for primitive, points, normals, _, other in drawn:
            if other != group:
                continue
            sky = open_sky(points, normals, corners, edges1, edges2, rays, reach)
            shade = DEEPEST + (1 - DEEPEST) * np.round(sky * (TONES - 1)) / (TONES - 1)
            data = np.repeat(np.round(shade * 255).astype(np.uint8)[:, None], 3, 1).tobytes()
            binary, primitive['attributes']['COLOR_0'] = pieces.appended(gltf, binary, data, {
                'name': NAME, 'componentType': 5121, 'normalized': True, 'count': len(points), 'type': 'VEC3'}, 34962)
    return binary


if __name__ == '__main__':
    moving = next((arg.split('=', 1)[1].split(',') for arg in sys.argv[1:] if arg.startswith('--moving=')), [])
    for path in (Path(arg) for arg in sys.argv[1:] if not arg.startswith('--')):
        gltf, binary = skin.glb.read(path)
        result = baked(gltf, binary, moving)
        if result is None:
            print(f'{path}: its corners have colours of their own, left as it is')
            continue
        skin.parts.save(path, gltf, result)
