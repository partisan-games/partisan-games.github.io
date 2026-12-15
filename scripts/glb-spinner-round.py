"""Make a propeller's spinner round again: a spinner a simplification left lumpy, or a little off the shaft, wobbles as
the propeller turns (the Hs 129). Its mesh becomes a surface turned about its own axis through its tip, keeping its
profile, the widest reach at each station along the axis; and its propeller's node is placed on that axis, so the game
turns the propeller about it (WarplaneModel takes a node whose origin lies on the shaft as it is).

blender -b --factory-startup -P scripts/glb-spinner-round.py -- model.glb AXIS SPINNER [SPINNER...] [--segments 16]

AXIS is the GLB's axis the shafts run along (x, y or z); each SPINNER is a node whose parent is its propeller.
"""
import math
import sys

import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Vector

argv = sys.argv[sys.argv.index('--') + 1:]
segments = int(argv.pop(argv.index('--segments') + 1)) if '--segments' in argv else 16
argv = [word for word in argv if word != '--segments']
source, axis_name, names = argv[0], argv[1], argv[2:]
# Blender's axes: the GLB's x, y and z are Blender's x, z and -y
along = {'x': 0, 'y': 2, 'z': 1}[axis_name]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=source)
for name in names:
    spinner = bpy.data.objects[name]
    world = spinner.matrix_world.copy()
    points = np.array([tuple(world @ v.co) for v in spinner.data.vertices])
    across = [i for i in range(3) if i != along]
    low, high = points[:, along].min(), points[:, along].max()
    # the tip is the end where the spinner narrows to a point; the axis runs through it
    ends = [points[np.abs(points[:, along] - end) < (high - low) * .02] for end in (low, high)]
    tip = min(ends, key=lambda end: np.ptp(end[:, across], axis=0).max())
    centre = tip[:, across].mean(axis=0)
    offset = points[:, across] - centre
    reach = np.hypot(offset[:, 0], offset[:, 1])
    stations = np.unique(np.round(points[:, along], 6))
    stations = np.linspace(low, high, min(len(stations), 9))
    gap = (high - low) / (len(stations) - 1)
    profile = [reach[np.abs(points[:, along] - s) <= gap / 2].max(initial=0) for s in stations]
    mesh = bmesh.new()
    rings = []
    for station, radius in zip(stations, profile):
        ring = []
        for k in range(segments if radius > 1e-9 else 1):
            turn = 2 * math.pi * k / segments
            point = [0.0, 0.0, 0.0]
            point[along] = station
            point[across[0]] = centre[0] + radius * math.cos(turn)
            point[across[1]] = centre[1] + radius * math.sin(turn)
            ring.append(mesh.verts.new(point))
        rings.append(ring)
    for first, second in zip(rings, rings[1:]):
        for k in range(segments):
            corners = [first[k % len(first)], first[(k + 1) % len(first)], second[(k + 1) % len(second)],
                       second[k % len(second)]]
            unique = list(dict.fromkeys(corners))
            if len(unique) >= 3:
                mesh.faces.new(unique)
    bmesh.ops.recalc_face_normals(mesh, faces=mesh.faces)
    bmesh.ops.triangulate(mesh, faces=mesh.faces)
    mesh.transform(world.inverted())
    mesh.to_mesh(spinner.data)
    for polygon in spinner.data.polygons:
        polygon.use_smooth = True
    # the propeller's node on the axis, its parts kept where they stand
    propeller = spinner.parent
    point = [0.0, 0.0, 0.0]
    point[along] = high
    point[across[0]], point[across[1]] = centre
    shift = Matrix.Translation(Vector(point) - propeller.matrix_world.translation)
    kept = {child: child.matrix_world.copy() for child in propeller.children}
    propeller.matrix_world = shift @ propeller.matrix_world
    bpy.context.view_layer.update()
    for child, placed in kept.items():
        child.matrix_world = placed
    print(f'{name}: {len(spinner.data.polygons)} triangles about {[round(c, 3) for c in centre]}, '
          f'{propeller.name} placed on it')
bpy.ops.export_scene.gltf(filepath=source, export_format='GLB', export_image_format='WEBP')
