"""Rebuild a propeller from one of its blades, set square to its shaft and turned about it for the others, so the
middle of its triangles' corners lies on the shaft. The game turns a propeller about that middle (WarplaneModel), so
a propeller a print set askew, or a simplification left with unequal blades, swings off its shaft (the Hs 123, whose
two blades stood 14° off square and kept 570 and 185 corners).

blender -b --factory-startup -P scripts/glb-propeller-from-blade.py -- model.glb NAME X,Y,Z BLADES ANGLE [out.glb] [--behind Z]

The nodes whose names start with NAME_, as glb-pieces-apart.py leaves them, become one node NAME_1. X,Y,Z is the
middle of the hub in the GLB's own axes (y up); the shaft runs through it along z, the line of flight. The blades,
the corners farther from the hub than half the farthest, are turned about the hub until they stand square to the
shaft. ANGLE is the direction of the blade kept, in degrees from straight up towards +x (180 is the one pointing down):
the sector of the propeller around it, cut clean along the shaft, is turned about the shaft for the other blades.
`--behind Z` leaves out the loose pieces lying wholly behind Z, as the parts of an engine a box took with the blades;
they are lost, so take them only where the hub hides them.
"""
import math
import sys

import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Vector

argv = sys.argv[sys.argv.index('--') + 1:]
behind = float(argv.pop(argv.index('--behind') + 1)) if '--behind' in argv else None
argv = [word for word in argv if word != '--behind']
source, name, hub, blades, angle = argv[0], argv[1], argv[2], int(argv[3]), math.radians(float(argv[4]))
target = argv[5] if len(argv) > 5 else source
x, up, ahead = map(float, hub.split(','))
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=source)
parts = sorted((o for o in bpy.data.objects if o.type == 'MESH' and o.name.startswith(name + '_')), key=lambda o: o.name)
mesh = bmesh.new()
for part in parts:
    piece = part.data.copy()
    piece.transform(part.matrix_world)
    mesh.from_mesh(piece)
propeller = parts[0]
for part in parts[1:]:
    bpy.data.objects.remove(part)
# Blender's axes: the GLB's y is Blender's z, its z Blender's -y, so the shaft runs along Blender's y
if behind is not None:
    seen, loose = set(), []
    for first in mesh.faces:
        if first in seen:
            continue
        piece, stack = [], [first]
        while stack:
            face = stack.pop()
            if face in seen:
                continue
            seen.add(face)
            piece.append(face)
            stack += [other for edge in face.edges for other in edge.link_faces]
        if all(-v.co.y < behind for face in piece for v in face.verts):
            loose += piece
    print(f'{name}: {len(loose)} triangles behind {behind} left out')
    bmesh.ops.delete(mesh, geom=loose, context='FACES')
centre = Vector((x, -ahead, up))
shaft = Vector((0, 1, 0))

corners = np.array([tuple(v.co - centre) for v in mesh.verts])
reach = np.linalg.norm(corners, axis=1)
far = corners[reach > reach.max() / 2]
along = np.linalg.svd(far - far.mean(0))[2][0]
bar = Vector(along).normalized()
square = (bar - bar.dot(shaft) * shaft).normalized()
turn = bar.rotation_difference(square).to_matrix()
bmesh.ops.rotate(mesh, cent=centre, matrix=turn, verts=mesh.verts)
print(f'{name}: blades turned {math.degrees(bar.angle(square)):.1f}° to stand square')


def direction(turn):
    return Vector((math.sin(turn), 0, math.cos(turn)))


half = math.pi / blades
for side in (-1, 1):
    inward = Matrix.Rotation(-side * math.pi / 2, 3, 'Y') @ direction(angle + side * half)
    if inward.dot(direction(angle)) < 0:
        inward = -inward
    bmesh.ops.bisect_plane(mesh, geom=mesh.verts[:] + mesh.edges[:] + mesh.faces[:], plane_co=centre,
                           plane_no=inward, clear_inner=True)
    if blades == 2:
        break
blade = mesh.verts[:] + mesh.edges[:] + mesh.faces[:]
for k in range(1, blades):
    copy = bmesh.ops.duplicate(mesh, geom=blade)['geom']
    bmesh.ops.rotate(mesh, cent=centre, matrix=Matrix.Rotation(2 * math.pi * k / blades, 3, 'Y'),
                     verts=[item for item in copy if isinstance(item, bmesh.types.BMVert)])
bmesh.ops.remove_doubles(mesh, verts=mesh.verts, dist=1e-5)
bmesh.ops.triangulate(mesh, faces=mesh.faces)
mesh.transform(propeller.matrix_world.inverted())
mesh.to_mesh(propeller.data)
propeller.name = name + '_1'
print(f'{propeller.name}: {len(propeller.data.polygons)} triangles from {blades} blades')
bpy.ops.export_scene.gltf(filepath=target, export_format='GLB', export_apply=True)
