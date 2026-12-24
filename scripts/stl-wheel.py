"""Cut one wheel out of a print STL at its full detail and simplify only that wheel, so a wheel the whole model's
simplification left a polygon can be rebuilt round (`glb-wheel-from-stl.mjs` puts it into the model).

The wheel turns about the x axis through `Y,Z`; its faces are those between `X0` and `X1` along that axis and inside the
`RADIUS` about it. The print fuses the wheel to the hull, so a face belongs to the tyre only if the print repeats its
profile round the wheel (one of at least eight alike, which a hull plate or a stray triangle is not); every face inside
`HUB` is the hub, simplified to `HUB_FACES` triangles with its border kept, so it joins the tyre.

python -B scripts/stl-wheel.py model.stl prefix Y,Z X0,X1 RADIUS HUB HUB_FACES   (writes prefix-tyre.stl and prefix-hub.stl)
"""
import collections
import struct
import sys

import numpy as np
import pymeshlab


def read(path):
    data = open(path, 'rb').read()
    count = struct.unpack('<I', data[80:84])[0]
    records = np.frombuffer(data[84:84 + count * 50], dtype=np.dtype([('n', '<3f4'), ('v', '<9f4'), ('a', '<u2')]))
    return records['v'].reshape(-1, 3, 3).astype(float)


def write(path, triangles):
    data = bytearray(80) + struct.pack('<I', len(triangles))
    for triangle in triangles:
        data += struct.pack('<12fH', 0, 0, 0, *triangle.flatten(), 0)
    open(path, 'wb').write(data)


source, prefix, centre, span, radius, hub, hub_faces = sys.argv[1:8]
y, z = (float(value) for value in centre.split(','))
low, high = (float(value) for value in span.split(','))
radius, hub, hub_faces = float(radius), float(hub), int(hub_faces)
triangles = read(source)
reach = np.hypot(triangles[:, :, 1] - y, triangles[:, :, 2] - z)
inside = np.where((triangles[:, :, 0].min(1) >= low) & (triangles[:, :, 0].max(1) <= high) & (reach.max(1) <= radius))[0]
wheel, reach = triangles[inside], reach[inside]
signature = [(tuple(np.round(np.sort(wheel[i, :, 0]), 2)), tuple(np.round(np.sort(reach[i]), 2))) for i in range(len(wheel))]
repeats = collections.Counter(signature)
tyre = [i for i in range(len(wheel)) if reach[i].max() > hub and repeats[signature[i]] >= 8]
hub_part = [i for i in range(len(wheel)) if reach[i].max() <= hub]
write(f'{prefix}-tyre.stl', wheel[tyre])
write(f'{prefix}-hub-full.stl', wheel[hub_part])
meshes = pymeshlab.MeshSet()
meshes.load_new_mesh(f'{prefix}-hub-full.stl')
meshes.apply_filter('meshing_merge_close_vertices', threshold=pymeshlab.PureValue(1e-4))
meshes.apply_filter('meshing_decimation_quadric_edge_collapse', targetfacenum=hub_faces, preserveboundary=True, preservenormal=True,
                    preservetopology=True, planarquadric=True, qualitythr=.5)
meshes.save_current_mesh(f'{prefix}-hub.stl')
print(f'tyre {len(tyre)} faces, hub {len(hub_part)} faces simplified to {meshes.current_mesh().face_number()}')
