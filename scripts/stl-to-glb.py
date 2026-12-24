"""A print STL as a game GLB: welded, standing centred on the ground, simplified to TRIANGLES, smooth up to 30°.

blender -b --factory-startup -P scripts/stl-to-glb.py -- model.stl model.glb TRIANGLES [UP] [ROTATION] [--part ...] [--smooth DEG]

`--smooth` raises the angle up to which the model is shaded smooth, for rounded bumps a simplified print keeps as a
few steep faces, as the cowling of the Hs 123, which 30° shows as pyramids.

A model printed in parts is given as `a.stl;b.stl@0,0,-664.5#steel`, each part moved by its offset in the STL's
units before they are joined into one, and in its own material after `#` (`paint` without one); parts exported from
one assembly need no offset. A part printed in another pose is first turned by degrees about the STL's x, y and z,
given after its offset (`turret.stl@24.62,9,45,0,180,0`). UP is the STL's up axis (Y by
default); ROTATION is degrees about x,y,z applied after import, such as 90,0,0 for an STL that lies on its side.

Every triangle is in the material of its file, but what lies in a `--part` is in that part's, cut out of the simplified
model along its shape so the edge is a clean line (the cut adds about half as many triangles again), given in the GLB's
own axes (y up) and units after centring: `--part track=box:X0,Y0,Z0:X1,Y1,Z1`, or `--part tyre=ring:Z,Y,INNER,OUTER,X`
for a wheel turning about the x axis through Z,Y, between the radii INNER and OUTER, on both sides at least X from
the middle, or `--part tyre=spare:X,Y,INNER,OUTER,Z0,Z1` for a wheel standing across the length, about the z axis
through X,Y between Z0 and Z1, as a spare wheel on the back of a hull. A part the cut would break, such as a thin barrel on an open print, is picked instead of cut with
`--part gun=pick:X0,Y0,Z0:X1,Y1,Z1:THIN`: the triangles whose middle lies in the box and which are narrower than THIN
across y and z take its material, after all cuts. The colours of the materials are set by scripts/paint-vehicles.py (GLB_COLOURS). Compress the result
with `node scripts/glb-draco.mjs`.
"""
import math
import sys

import bmesh
import bpy
from mathutils import Euler, Matrix
from mathutils.bvhtree import BVHTree

argv = sys.argv[sys.argv.index('--') + 1:]
options = [argv[i + 1] for i, word in enumerate(argv) if word == '--part']
smooth = float(argv[argv.index('--smooth') + 1]) if '--smooth' in argv else 30
argv = [word for i, word in enumerate(argv) if word not in ('--part', '--smooth') and (i == 0 or argv[i - 1] not in ('--part', '--smooth'))]
source, target, triangles = argv[0], argv[1], int(argv[2])
up = argv[3] if len(argv) > 3 else 'Y'
bpy.ops.wm.read_factory_settings(use_empty=True)
paints = {}


def paint(name):
    """The material `name`, made once."""
    if name not in paints:
        made = paints[name] = bpy.data.materials.new(name)
        made.use_nodes = True
        surface = made.node_tree.nodes['Principled BSDF']
        surface.inputs['Roughness'].default_value = 0.85
        surface.inputs['Metallic'].default_value = 0
    return paints[name]


parts = []
for part in source.split(';'):
    part, _, name = part.partition('#')
    path, _, offset = part.partition('@')
    bpy.ops.wm.stl_import(filepath=path, up_axis='Z', forward_axis='Y')
    piece = bpy.context.selected_objects[0]
    if offset:
        numbers = [float(number) for number in offset.split(',')]
        turn = Euler([math.radians(angle) for angle in numbers[3:]] or [0, 0, 0]).to_matrix().to_4x4()
        piece.data.transform(Matrix.Translation(numbers[:3]) @ turn)
    piece.data.materials.append(paint(name or 'paint'))
    parts.append(piece)
bpy.ops.object.select_all(action='DESELECT')
for piece in parts:
    piece.select_set(True)
hull = bpy.context.view_layer.objects.active = parts[0]
bpy.ops.object.join()
# the STL's up axis becomes Blender's z, its forward -y, as the STL importer turns them
if up == 'Y':
    hull.data.transform(Matrix.Rotation(math.radians(90), 4, 'X'))
hull.name = hull.data.name = 'hull'
if len(argv) > 4:
    hull.rotation_euler = [math.radians(float(angle)) for angle in argv[4].split(',')]
    bpy.ops.object.transform_apply(rotation=True)
# parts exported from an assembly lie where they were in it: the model stands on the ground, centred on it
corners = [corner.co for corner in hull.data.vertices]
low = [min(corner[axis] for corner in corners) for axis in range(3)]
high = [max(corner[axis] for corner in corners) for axis in range(3)]
hull.data.transform(Matrix.Translation([-(low[0] + high[0]) / 2, -(low[1] + high[1]) / 2, -low[2]]))

# a print STL repeats each corner for every triangle; welded, the collapse keeps the surface closed
mesh = bmesh.new()
mesh.from_mesh(hull.data)
bmesh.ops.remove_doubles(mesh, verts=mesh.verts, dist=1e-4)
mesh.to_mesh(hull.data)
mesh.free()

count = sum(len(face.vertices) - 2 for face in hull.data.polygons)
if triangles < count:
    collapse = hull.modifiers.new('collapse', 'DECIMATE')
    collapse.ratio = triangles / count
    collapse.use_collapse_triangulate = True
    bpy.ops.object.modifier_apply(modifier=collapse.name)

def cutters(shape):
    """The solids of a part, in Blender's axes, whose x, y, z are the GLB's x, -z, y."""
    kind, _, numbers = shape.partition(':')
    if kind == 'box':
        (x0, y0, z0), (x1, y1, z1) = ([float(n) for n in corner.split(',')] for corner in numbers.split(':'))
        bpy.ops.mesh.primitive_cube_add(location=((x0 + x1) / 2, -(z0 + z1) / 2, (y0 + y1) / 2))
        solid = bpy.context.active_object
        solid.scale = ((x1 - x0) / 2, (z1 - z0) / 2, (y1 - y0) / 2)
        bpy.ops.object.transform_apply(scale=True)
        return [solid]
    if kind == 'spare':
        x, y, inner, outer, z0, z1 = (float(n) for n in numbers.split(','))
        place = dict(location=(x, -(z0 + z1) / 2, y), rotation=(math.pi / 2, 0, 0))
        bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=outer, depth=z1 - z0, **place)
        tube = bpy.context.active_object
        if inner > 0:
            bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=inner, depth=z1 - z0 + 1, **place)
            hole = bpy.context.active_object
            cut(tube, hole, 'DIFFERENCE')
            bpy.data.objects.remove(hole)
        return [tube]
    axle_z, axle_y, inner, outer, side = (float(n) for n in numbers.split(','))
    solids = []
    for sign in (1, -1):
        middle = (side + 99) / 2 * sign
        bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=outer, depth=99 - side,
                                            location=(middle, -axle_z, axle_y), rotation=(0, math.pi / 2, 0))
        tube = bpy.context.active_object
        if inner > 0:
            bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=inner, depth=99 - side + 1,
                                                location=(middle, -axle_z, axle_y), rotation=(0, math.pi / 2, 0))
            hole = bpy.context.active_object
            cut(tube, hole, 'DIFFERENCE')
            bpy.data.objects.remove(hole)
        solids.append(tube)
    return solids


def cut(target, solid, operation):
    change = target.modifiers.new('cut', 'BOOLEAN')
    change.object, change.operation, change.solver = solid, operation, 'EXACT'
    bpy.context.view_layer.objects.active = target
    bpy.ops.object.modifier_apply(modifier=change.name)


def uncapped(target, solid):
    """Without the faces the cut laid on the solid's surface, inside the model, so only its skin is left."""
    surface = BVHTree.FromObject(solid, bpy.context.evaluated_depsgraph_get())
    mesh = bmesh.new()
    mesh.from_mesh(target.data)
    caps = [face for face in mesh.faces
            if all(surface.find_nearest(corner.co)[3] < 1e-4 for corner in face.verts)]
    bmesh.ops.delete(mesh, geom=caps, context='FACES')
    mesh.to_mesh(target.data)
    mesh.free()


# a part is cut out of the simplified model along its box or ring, so its edge is a clean line, not the triangles
# that reach across it; a later part takes its place from an earlier one
pieces = []
picks = [option for option in options if option.partition('=')[2].startswith('pick:')]
for option in reversed([option for option in options if option not in picks]):
    name, _, shape = option.partition('=')
    for solid in cutters(shape):
        piece = hull.copy()
        piece.data = hull.data.copy()
        bpy.context.scene.collection.objects.link(piece)
        cut(piece, solid, 'INTERSECT')
        cut(hull, solid, 'DIFFERENCE')
        uncapped(piece, solid)
        uncapped(hull, solid)
        bpy.data.objects.remove(solid)
        piece.data.materials.clear()
        piece.data.materials.append(paint(name))
        for face in piece.data.polygons:
            face.material_index = 0
        pieces.append(piece)
bpy.ops.object.select_all(action='DESELECT')
for piece in pieces:
    piece.select_set(True)
hull.select_set(True)
bpy.context.view_layer.objects.active = hull
if pieces:
    bpy.ops.object.join()
    # the cut splits the triangles it crosses into slivers in their own plane: merged back, only its line stays
    mesh = bmesh.new()
    mesh.from_mesh(hull.data)
    bmesh.ops.remove_doubles(mesh, verts=mesh.verts, dist=1e-4)
    bmesh.ops.dissolve_limit(mesh, angle_limit=math.radians(1), verts=mesh.verts, edges=mesh.edges,
                             delimit={'MATERIAL'})
    bmesh.ops.triangulate(mesh, faces=mesh.faces)
    mesh.to_mesh(hull.data)
    mesh.free()
for option in picks:
    name, _, shape = option.partition('=')
    *corners, thin = shape.split(':')[1:]
    low, high = ([float(n) for n in corner.split(',')] for corner in corners)
    if paint(name).name not in hull.data.materials:
        hull.data.materials.append(paint(name))
    index = list(hull.data.materials).index(paint(name))
    for face in hull.data.polygons:
        # the GLB's x, y, z are Blender's x, z, -y
        points = [(corner.x, corner.z, -corner.y) for corner in (hull.data.vertices[i].co for i in face.vertices)]
        middle = [sum(point[axis] for point in points) / len(points) for axis in range(3)]
        narrow = all(max(p[axis] for p in points) - min(p[axis] for p in points) < float(thin) for axis in (1, 2))
        if narrow and all(low[axis] <= middle[axis] <= high[axis] for axis in range(3)):
            face.material_index = index
# shade_auto_smooth needs the Smooth by Angle asset, which a factory-startup Blender lacks, and then does nothing
bpy.ops.object.shade_smooth_by_angle(angle=math.radians(smooth))
assert all(face.use_smooth for face in hull.data.polygons), 'the model was left flat'
for modifier in list(hull.modifiers):
    bpy.ops.object.modifier_apply(modifier=modifier.name)
print('triangles', sum(len(face.vertices) - 2 for face in hull.data.polygons))
bpy.ops.export_scene.gltf(filepath=target, export_format='GLB', export_apply=True)
