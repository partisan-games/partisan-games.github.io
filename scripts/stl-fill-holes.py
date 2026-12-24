"""Close the holes of a print STL whose open edges lie wholly inside the boxes given, as side windows a print leaves
open and a game, which draws one side of each face, shows as holes through the body (the Breguet 14). Other open
edges, as a cockpit's, stay open. The new faces turn as their neighbours do.

blender -b --factory-startup -P scripts/stl-fill-holes.py -- in.stl out.stl X0,Y0,Z0:X1,Y1,Z1 [...]
"""
import sys

import bmesh
import bpy
from mathutils import Vector

source, target, *rest = sys.argv[sys.argv.index('--') + 1:]
boxes = [[Vector(map(float, corner.split(','))) for corner in box.split(':')] for box in rest]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.wm.stl_import(filepath=source)
body = next(o for o in bpy.data.objects if o.type == 'MESH')
mesh = bmesh.new()
mesh.from_mesh(body.data)


def inside(vertex):
    return any(all(low[i] <= vertex.co[i] <= high[i] for i in range(3)) for low, high in boxes)


edges = [edge for edge in mesh.edges if edge.is_boundary and all(inside(v) for v in edge.verts)]
before = len(mesh.faces)
bmesh.ops.holes_fill(mesh, edges=edges, sides=0)
bmesh.ops.triangulate(mesh, faces=mesh.faces)
print(f'{len(edges)} open edges closed with {len(mesh.faces) - before} triangles')
mesh.to_mesh(body.data)
bpy.ops.wm.stl_export(filepath=target, ascii_format=False)
