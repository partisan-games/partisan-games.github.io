"""Cut a plane's ailerons, elevator and rudder out of its GLB model, so a game deflects them as the plane is steered
A surface is the faces of the airframe behind its hinge, that lie in its boxes; the hinge is the upright plane
through two points of the model's plan (`hinge`), its way from the nose being the side of the faces that stay. Where a
skin is one large triangle across the hinge, the script cuts it there, and across the ends of the surface (`ends`: an
axis and the value it is cut at); where the model already has an edge near the plane (`SNAP`) it uses that. With `LIDS`,
both pieces of a cut get a lid, a flat face over the opening in each plane of the cut, as a deflected surface would show
the inside of a skin that is only a shell; the lids carry the colour of the skin beside them and are hidden at rest.
They are off: they cost half of the triangles the cuts add, for a sight a small deflection barely gives (owner). A box bounds
the Blender coordinates of the imported model (z up, nose along +y, x to the right), each axis given only where it is
bounded; a surface may list several boxes, and `cut` bounds the faces that are cut at all. A surface may take its faces
from several meshes (the model's parts are all searched, those it touches leave their parents and keep their world
places); `forward` names the way the nose points where it is not +y, and `unit` the model's size of a metre, for the
snapping to its edges.

Each surface is a node `aileron-left`, `aileron-right`, `elevator`, `rudder` (a twin tail also `rudder-2`) with its origin on its hinge line and its
x axis along it, so a game deflects it by turning the node about its own x axis (its rest rotation, not `rotation.x`, which turns about the parent's x), from `travel[0]` to `travel[1]` degrees, kept in its
extras with `moves`. Positive turns the trailing edge down, or the rudder to the right; the x axes of both ailerons and
of the elevator point to the plane's right, that of the rudder up, so a model with its nose along -y gives `axis`
(-1, 0, 0) and the rudder's `side` (-1, 0, 0), and its `aileron-right` lies at -x (tests/unit/scenes/ratweek/controlSurfaceModels.test.js). The hinge line is fitted to the corners of the opening
the cut leaves in the hinge plane. A surface that is its own parts in the model would be cut by nodes, as the turret is.

blender -b --factory-startup -P scripts/glb-control-surfaces.py -- model.glb [out.glb]

A model under Draco first goes through `node scripts/glb-draco.mjs --undo`; one with baked shade (no picture)
loses it here and is baked again with `python -B scripts/glb-bake-occlusion.py --moving=aileron-left,...`; then the
pictures go to WebP (`scripts/glb-textures-webp.py`) and the geometry back under Draco. Check renders with every
surface deflected: nothing else may move, and nothing of a surface may stay.
"""
import json
import math
import struct
import sys

import bmesh
import bpy
from mathutils import Matrix, Vector

SURFACES = {
    # the Bf 109 K-4 of the pool (the file is the G-6's stand-in); no source in reach gives the travel of its elevator and
    # rudder, so they are estimates (+-25 and 20 degrees, a fighter's), and the ailerons' 22.7 up and 11.3 down come from a
    # forum post on the 109 without a variant named (forum.il2sturmovik.com, topic 31969, 109 elevator effectiveness)
    'assets/models/aircraft/messerschmitt-bf-109/model.glb': [
        # the painted line along the stabiliser, across its whole span but the fin; the root faces beside the fin are
        # 0.07 or more off the middle, the fin's own faces less
        {'name': 'elevator',
         'hinge': ((-1, -3.54), (1, -3.54)),
         'boxes': [{'x': (None, -.07), 'z': (.2, .5), 'y': (-4, None)}, {'x': (.07, None), 'z': (.2, .5), 'y': (-4, None)}],
         'cut': {'z': (.2, .5), 'y': (-4, -3.2)}, 'ends': [],
         'axis': (1, 0, 0), 'side': (0, 0, 1), 'travel': (-25, 20)},
        # the rudder is what lies behind the line down the middle of the fin, where the model's fin has an edge already; its
        # foot is the fin's own row of corners at z .028 (a cut at .05 split the fuselage spine too, 38 more triangles)
        {'name': 'rudder',
         'hinge': ((-1, -3.625), (1, -3.625)),
         'boxes': [{'x': (-.05, .05), 'z': (.01, 1.2)}],
         'cut': {'x': (-.1, .1), 'y': (-4.3, -3.3), 'z': (-.4, 1.2)}, 'ends': [('z', .028)],
         'axis': (0, 0, 1), 'side': (1, 0, 0), 'travel': (-25, 25)},
        # a Frise aileron on the outer wing: the painted line from 2.5 m out to the tip's start, a third of a metre
        # forward of the trailing edge at the inboard end and a fifth at the outboard
        {'name': 'aileron-right',
         'hinge': ((3.915, .99), (2.5, .82)),
         'boxes': [{'x': (2.5, 3.915), 'y': (0, 1.2), 'z': (-1, 0)}],
         'cut': {'x': (2.4, 4), 'y': (0, 1.3), 'z': (-1, 0)}, 'ends': [('x', 2.5), ('x', 3.915)],
         'axis': (1, 0, 0), 'side': (0, 0, 1), 'travel': (-22.7, 11.3)},
        {'name': 'aileron-left',
         'hinge': ((-3.915, .99), (-2.5, .82)),
         'boxes': [{'x': (-3.915, -2.5), 'y': (0, 1.2), 'z': (-1, 0)}],
         'cut': {'x': (-4, -2.4), 'y': (0, 1.3), 'z': (-1, 0)}, 'ends': [('x', -2.5), ('x', -3.915)],
         'axis': (1, 0, 0), 'side': (0, 0, 1), 'travel': (-22.7, 11.3)},
    ],
    # the B-24 Liberator of Ratweek (Sketchfab model, wingspan 10.2 units for 33.5 m); the model already has the rudders as
    # thin plates in the mesh of the fin, so they cost no triangles, as the stabiliser's elevator is a strip with an edge
    # of its own, and each aileron is the outer part of the strip along the trailing edge of the wing (the inner part
    # being the flap), cut at 3.3 from the middle. Travel: estimates, no source found.
    'assets/models/aircraft/consolidated-b-24-liberator/model.glb': [
        {'name': 'elevator',
         'hinge': ((-1, -2.939), (1, -2.939)),
         'boxes': [{'x': (.22, 1.12), 'y': (-3.2, -2.9), 'z': (.15, .35)}, {'x': (-1.22, -.3), 'y': (-3.2, -2.9), 'z': (.15, .35)}],
         'cut': [{'x': (.2, 1.15), 'y': (-3.2, -2.7), 'z': (.15, .35)}, {'x': (-1.25, -.28), 'y': (-3.2, -2.7), 'z': (.15, .35)}],
         'ends': [], 'axis': (1, 0, 0), 'side': (0, 0, 1), 'travel': (-25, 20)},
        {'name': 'rudder',
         'hinge': ((-2, -2.945), (2, -2.945)),
         'boxes': [{'x': (1.1, 1.3), 'y': (-3.3, -2.945), 'z': (-.2, 1)}],
         'cut': {'x': (1.1, 1.3), 'y': (-3.3, -2.9), 'z': (-.2, 1)}, 'ends': [],
         'axis': (0, 0, 1), 'side': (1, 0, 0), 'travel': (-25, 25)},
        {'name': 'rudder-2',
         'hinge': ((-2, -2.945), (2, -2.945)),
         'boxes': [{'x': (-1.3, -1.2), 'y': (-3.3, -2.945), 'z': (-.2, 1)}],
         'cut': {'x': (-1.3, -1.2), 'y': (-3.3, -2.9), 'z': (-.2, 1)}, 'ends': [],
         'axis': (0, 0, 1), 'side': (1, 0, 0), 'travel': (-25, 25)},
        {'name': 'aileron-right',
         'hinge': ((2.838, .225), (4.843, .325)),
         'boxes': [{'x': (3.3, 4.86), 'y': (-.2, .45), 'z': (0, .3)}],
         'cut': {'x': (3.2, 4.95), 'y': (-.2, .45), 'z': (0, .3)}, 'ends': [('x', 3.3)],
         'axis': (1, 0, 0), 'side': (0, 0, 1), 'travel': (-20, 15)},
        {'name': 'aileron-left',
         'hinge': ((-2.863, .246), (-4.886, .339)),
         'boxes': [{'x': (-4.92, -3.33), 'y': (-.2, .45), 'z': (0, .3)}],
         'cut': {'x': (-4.95, -3.2), 'y': (-.2, .45), 'z': (0, .3)}, 'ends': [('x', -3.33)],
         'axis': (1, 0, 0), 'side': (0, 0, 1), 'travel': (-20, 15)},
    ],
    # the B-17 of Ratweek (Sketchfab model, nose along -y, 37.6 units to the metre, so the plane's right is -x and the
    # axes point the other way): its fin has an edge down the front of
    # the rudder, the stabiliser one in front of the elevator, and the wing one along the front of its trailing-edge
    # panels, from which the aileron is cut. Travel: estimates, no source found.
    'assets/models/aircraft/boeing-b-17-flying-fortress/model.glb': [
        {'name': 'elevator', 'forward': (0, -1, 0), 'unit': 37.6,
         'hinge': ((-100, 310.6), (100, 310.6)),
         'boxes': [{'x': (26.2, 258), 'y': (310, 360), 'z': (-80, -45)}, {'x': (-258, -26.2), 'y': (310, 360), 'z': (-80, -45)}],
         'cut': [{'x': (26.2, 262), 'y': (300, 360), 'z': (-80, -45)}, {'x': (-262, -26.2), 'y': (300, 360), 'z': (-80, -45)}],
         'ends': [], 'axis': (-1, 0, 0), 'side': (0, 0, 1), 'travel': (-25, 20)},
        {'name': 'rudder', 'forward': (0, -1, 0), 'unit': 37.6,
         'hinge': ((-50, 357.4), (50, 357.4)),
         'boxes': [{'x': (-14, 14), 'y': (357.4, 440), 'z': (-13.8, 130)}],
         'cut': {'x': (-14, 14), 'y': (350, 440), 'z': (-13.8, 130)}, 'ends': [],
         'axis': (0, 0, 1), 'side': (1, 0, 0), 'travel': (-25, 25)},
        {'name': 'aileron-left', 'forward': (0, -1, 0), 'unit': 37.6,
         'hinge': ((301.1, -105.6), (509.2, -99.8)),
         'boxes': [{'x': (370, 532), 'y': (-112, -60), 'z': (-110, -70)}],
         'cut': {'x': (360, 540), 'y': (-125, -60), 'z': (-110, -70)}, 'ends': [('x', 370)],
         'axis': (-1, 0, 0), 'side': (0, 0, 1), 'travel': (-20, 15)},
        {'name': 'aileron-right', 'forward': (0, -1, 0), 'unit': 37.6,
         'hinge': ((-301.1, -105.6), (-509.2, -99.8)),
         'boxes': [{'x': (-532, -370), 'y': (-112, -60), 'z': (-110, -70)}],
         'cut': {'x': (-540, -360), 'y': (-125, -60), 'z': (-110, -70)}, 'ends': [('x', -370)],
         'axis': (-1, 0, 0), 'side': (0, 0, 1), 'travel': (-20, 15)},
    ],
    # the B-25 Mitchell of Ratweek (Sketchfab model, nose along -x, the plane's right being +y): every part is lofted
    # between stations across the span, so the hinges of the rudders (the line of stations at x 6.8) and of the ailerons
    # (the line through the stations' corners at 34 % of the chord) are edges of the mesh already, the elevator's, a single
    # straight line through the corners of its tip station, cuts only the faces near the root. The travel is an estimate
    # (a scan of a technical order names 25 degrees of rudder each way, 30 up and 20 down of elevator and 32 up and
    # 20 down of aileron without the aircraft being legible).
    'assets/models/aircraft/north-american-b-25-mitchell/light.glb': [
        {'name': 'elevator', 'forward': (-1, 0, 0),
         'hinge': ((6.78, -4), (6.78, 4)),
         'boxes': [{'x': (6.6, 7.7), 'y': (.45, 2.7), 'z': (.1, .4)}, {'x': (6.6, 7.7), 'y': (-2.95, -.65), 'z': (.1, .4)}],
         'cut': [{'x': (6.4, 7.7), 'y': (.45, 2.7), 'z': (.1, .4)}, {'x': (6.4, 7.7), 'y': (-2.95, -.65), 'z': (.1, .4)}],
         'ends': [], 'axis': (0, 1, 0), 'side': (0, 0, 1), 'travel': (-30, 20)},
        {'name': 'rudder', 'forward': (-1, 0, 0),
         'hinge': ((6.8, -4), (6.8, 4)),
         'boxes': [{'x': (6.8, 7.7), 'y': (3.1, 3.5), 'z': (-.5, 2.3)}],
         'cut': {'x': (6.6, 7.7), 'y': (3.1, 3.5), 'z': (-.5, 2.3)}, 'ends': [],
         'axis': (0, 0, 1), 'side': (0, 1, 0), 'travel': (-25, 25)},
        {'name': 'rudder-2', 'forward': (-1, 0, 0),
         'hinge': ((6.8, -4), (6.8, 4)),
         'boxes': [{'x': (6.8, 7.7), 'y': (-3.7, -3.3), 'z': (-.5, 2.3)}],
         'cut': {'x': (6.6, 7.7), 'y': (-3.7, -3.3), 'z': (-.5, 2.3)}, 'ends': [],
         'axis': (0, 0, 1), 'side': (0, 1, 0), 'travel': (-25, 25)},
        {'name': 'aileron-right', 'forward': (-1, 0, 0),
         'hinge': ((-1.01, 3.8), (-1.38, 8.98)),
         'boxes': [{'x': (-1.6, .6), 'y': (5, 9.1), 'z': (-.6, .6)}],
         'cut': {'x': (-1.6, .6), 'y': (4.9, 9.1), 'z': (-.6, .6)}, 'ends': [('y', 5)],
         'axis': (0, 1, 0), 'side': (0, 0, 1), 'travel': (-30, 20)},
        {'name': 'aileron-left', 'forward': (-1, 0, 0),
         'hinge': ((-1.01, -4.05), (-1.38, -9.22)),
         'boxes': [{'x': (-1.6, .6), 'y': (-9.35, -5.2), 'z': (-.6, .6)}],
         'cut': {'x': (-1.6, .6), 'y': (-9.35, -5.1), 'z': (-.6, .6)}, 'ends': [('y', -5.2)],
         'axis': (0, 1, 0), 'side': (0, 0, 1), 'travel': (-30, 20)},
    ],
    # the Beaufighter of Ratweek (Sketchfab model from 3DS, in millimetres, nose along -y, so the plane's right is -x and
    # the axes point the other way): the hinges follow the painted lines, the elevator's at y 4800 across the tailplane
    # (its horn balances at the tips stay), the rudder's the fin's edge at y 5310 (its horn balance at the top stays), the
    # ailerons' the line along the outer wing's trailing edge between its panel lines at 5.74 and 8.116 m out. The wing,
    # tailplane and fin are few large triangles, which the cuts split. Travel: estimates as the B-24's, no source found.
    'assets/models/aircraft/bristol-beaufighter/light.glb': [
        {'name': 'elevator', 'forward': (0, -1, 0), 'unit': 1000,
         'hinge': ((-1, 4800), (1, 4800)),
         'boxes': [{'x': (150, 2830), 'y': (4800, None), 'z': (2850, 3250)}, {'x': (-2830, -150), 'y': (4800, None), 'z': (2850, 3250)}],
         'cut': [{'x': (150, 2830), 'y': (4700, 5700), 'z': (2850, 3250)}, {'x': (-2830, -150), 'y': (4700, 5700), 'z': (2850, 3250)}],
         'ends': [], 'axis': (-1, 0, 0), 'side': (0, 0, 1), 'travel': (-25, 20)},
        {'name': 'rudder', 'forward': (0, -1, 0), 'unit': 1000,
         'hinge': ((-1, 5310), (1, 5310)),
         'boxes': [{'x': (-120, 120), 'y': (5310, None), 'z': (2200, 4800)}],
         'cut': {'x': (-120, 120), 'y': (5295, 6500), 'z': (2200, 4800)}, 'ends': [],
         'axis': (0, 0, 1), 'side': (-1, 0, 0), 'travel': (-25, 25)},
        {'name': 'aileron-right', 'forward': (0, -1, 0), 'unit': 1000,
         'hinge': ((-5720, -2140), (-8100, -2460)),
         'boxes': [{'x': (-8116, -5740), 'y': (-2700, None), 'z': (2600, 3200)}],
         'cut': {'x': (-8200, -5650), 'y': (-2700, None), 'z': (2600, 3200)}, 'ends': [('x', -5740), ('x', -8116)],
         'axis': (-1, 0, 0), 'side': (0, 0, 1), 'travel': (-20, 15)},
        {'name': 'aileron-left', 'forward': (0, -1, 0), 'unit': 1000,
         'hinge': ((5720, -2140), (8100, -2460)),
         'boxes': [{'x': (5740, 8116), 'y': (-2700, None), 'z': (2600, 3200)}],
         'cut': {'x': (5650, 8200), 'y': (-2700, None), 'z': (2600, 3200)}, 'ends': [('x', 5740), ('x', 8116)],
         'axis': (-1, 0, 0), 'side': (0, 0, 1), 'travel': (-20, 15)},
    ],
}
# how near a plane a corner has to be to count as on it, in metres: a cut then keeps the model's own edge
SNAP = .02
# whether a cut gets lids: on the Bf 109 its cuts add a fifth more triangles with them and a tenth without
LIDS = False
# how near a plane a boundary edge has to lie to take a lid with the others of that plane
ON_PLANE = .03


def inside(point, boxes):
    boxes = boxes if isinstance(boxes, list) else [boxes]
    return any(all((low is None or point[axis] >= low) and (high is None or point[axis] <= high)
                   for axis, (low, high) in ((ord(name) - ord('x'), bounds) for name, bounds in box.items()))
               for box in boxes)


def hinge_plane(spec):
    """The hinge as a point and a normal, the normal looking toward the nose, away from what moves."""
    (ax, ay), (bx, by) = spec['hinge']
    normal = Vector((-(by - ay), bx - ax, 0)).normalized()
    if normal.dot(Vector(spec.get('forward', (0, 1, 0)))) < 0:
        normal = -normal
    return Vector((ax, ay, 0)), normal


def cut_planes(spec):
    point, normal = hinge_plane(spec)
    planes = [(point, normal)]
    for axis, value in spec['ends']:
        planes.append((Vector((value if axis == 'x' else 0, value if axis == 'y' else 0, value if axis == 'z' else 0)),
                       Vector((axis == 'x', axis == 'y', axis == 'z'))))
    return planes


def cut(obj, spec):
    """Cut the faces of `obj` that lie across the planes of `spec`, so a surface's edges are edges of the mesh."""
    mesh = obj.data
    bm = bmesh.new()
    bm.from_mesh(mesh)
    for point, normal in cut_planes(spec):
        faces = [face for face in bm.faces if any(inside(obj.matrix_world @ vert.co, spec['cut']) for vert in face.verts)]
        geometry = set(faces)
        for face in faces:
            geometry.update(face.verts)
            geometry.update(face.edges)
        bmesh.ops.bisect_plane(bm, geom=list(geometry), dist=SNAP * spec.get('unit', 1), plane_co=point, plane_no=normal)
    bm.to_mesh(mesh)
    bm.free()


def aft_faces(obj, spec):
    point, normal = hinge_plane(spec)
    return {face.index for face in obj.data.polygons
            if inside(obj.matrix_world @ face.center, spec['boxes']) and (obj.matrix_world @ face.center - point).dot(normal) < 0}


def split(obj, faces, name):
    """Move the `faces` of `obj` into a new object `name`, keeping their world places."""
    mesh = obj.data
    if len(faces) == len(mesh.polygons):
        obj.name = obj.data.name = name
        return obj
    for vertex in mesh.vertices:
        vertex.select = False
    for edge in mesh.edges:
        edge.select = False
    for face in mesh.polygons:
        face.select = face.index in faces
        if face.select:
            for index in face.vertices:
                mesh.vertices[index].select = True
    for edge in mesh.edges:
        edge.select = all(mesh.vertices[index].select for index in edge.vertices)
    for other in bpy.context.scene.objects:
        other.select_set(other == obj)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_mode(type='FACE')
    bpy.ops.mesh.separate(type='SELECTED')
    bpy.ops.object.mode_set(mode='OBJECT')
    part = next(other for other in bpy.context.selected_objects if other != obj)
    part.name = part.data.name = name
    part.select_set(False)
    return part


def lids(obj, spec, toward):
    """Close the openings a cut left in `obj`: for each plane of the cut, one face over the corners of its boundary
    edges that lie in the plane (within the cut's box), looking toward the world point `toward`, which lies on the other
    side of the cut. Returns the corners of the hinge plane's lid, in the world."""
    mesh = obj.data
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bm.verts.ensure_lookup_table()
    uv = bm.loops.layers.uv.active
    first = len(bm.faces)
    hinge_corners = []
    for index, (point, normal) in enumerate(cut_planes(spec)):
        edges = [edge for edge in bm.edges if len(edge.link_faces) == 1 and all(
            abs((obj.matrix_world @ vert.co - point).dot(normal)) < ON_PLANE * spec.get('unit', 1) and inside(obj.matrix_world @ vert.co, spec['cut'])
            for vert in edge.verts)]
        corners = sorted({vert for edge in edges for vert in edge.verts}, key=lambda vert: vert.index)
        if len(corners) < 2:
            continue
        world = [obj.matrix_world @ vert.co for vert in corners]
        if index == 0:
            hinge_corners = world
        if not LIDS or len(corners) < 3:
            continue
        middle = sum(world, Vector()) / len(world)
        # the corners in order round their middle, in the plane's own axes, which the lid's face then follows
        across = (world[0] - middle).normalized() if (world[0] - middle).length > 1e-6 else Vector((1, 0, 0))
        up = normal.cross(across).normalized()
        order = sorted(range(len(corners)), key=lambda i: math.atan2((world[i] - middle).dot(up), (world[i] - middle).dot(across)))
        face = bm.faces.new([corners[i] for i in order])
        if face.normal.dot(toward - middle) < 0:
            face.normal_flip()
        # one colour from the skin beside it: the face next to the first edge
        owner = edges[0].link_faces[0]
        colour = next(loop[uv].uv.copy() for loop in owner.loops if loop.vert in edges[0].verts)
        for loop in face.loops:
            loop[uv].uv = colour
    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()
    # a lid is flat: the corner normals of the faces added are their own, whatever the others carry
    if mesh.has_custom_normals:
        normals = [normal.vector.copy() for normal in mesh.corner_normals]
        for polygon in mesh.polygons[first:]:
            for loop in polygon.loop_indices:
                normals[loop] = polygon.normal
        mesh.normals_split_custom_set(normals)
    return hinge_corners


def frame_of(corners, spec):
    """A frame with its origin in the middle of the hinge line fitted to `corners`, its x along the line, the way
    `spec['axis']` points, and its z toward `spec['side']`."""
    middle = sum(corners, Vector()) / len(corners)
    direction = Vector(spec['axis'])
    for _ in range(20):
        push = sum(((corner - middle).dot(direction) * (corner - middle) for corner in corners), Vector())
        direction = push.normalized() if push.length > 1e-9 else direction
    if direction.dot(Vector(spec['axis'])) < 0:
        direction = -direction
    side = Vector(spec['side'])
    z = (side - direction * side.dot(direction)).normalized()
    y = z.cross(direction)
    frame = Matrix(((direction.x, y.x, z.x, middle.x), (direction.y, y.y, z.y, middle.y),
                    (direction.z, y.z, z.z, middle.z), (0, 0, 0, 1)))
    return frame


def bake_transform(obj):
    """Take the node out of its parents and put its transform into the mesh, so its coordinates are the world's and a cut
    plane needs no conversion; the nodes that are not cut keep their parents, as a propeller keeps its blades."""
    world = obj.matrix_world.copy()
    obj.parent = None
    obj.matrix_world = world
    if world == Matrix():
        return
    flipped = obj.matrix_world.determinant() < 0
    obj.data.transform(obj.matrix_world)
    obj.matrix_world = Matrix()
    if flipped:
        obj.data.flip_normals()


def touched(obj, spec):
    return obj.type == 'MESH' and not obj.get('moves') and any(inside(obj.matrix_world @ polygon.center, spec['cut']) for polygon in obj.data.polygons)


def join(parts, name):
    if len(parts) > 1:
        for other in bpy.context.scene.objects:
            other.select_set(other in parts)
        bpy.context.view_layer.objects.active = parts[0]
        bpy.ops.object.join()
    part = parts[0]
    part.name = part.data.name = name
    return part


def build(spec):
    """Cut the surface out of every mesh of the model that has faces in its box, and gather the pieces under one node."""
    parts, others = [], []
    for obj in list(bpy.context.scene.objects):
        if not touched(obj, spec):
            continue
        bake_transform(obj)
        cut(obj, spec)
        faces = aft_faces(obj, spec)
        if faces:
            parts.append(split(obj, faces, f'{spec["name"]}-part'))
        if len(faces) < len(obj.data.polygons):
            others.append(obj)
    if not parts:
        sys.exit(f'no faces for the {spec["name"]}')
    part = join(parts, spec['name'])
    # each lid looks at the piece that lies on the other side of its cut
    centres = [obj.matrix_world @ polygon.center for obj in others for polygon in obj.data.polygons
               if inside(obj.matrix_world @ polygon.center, spec['cut'])]
    toward_airframe = sum(centres, Vector()) / max(1, len(centres))
    toward_part = sum((part.matrix_world @ polygon.center for polygon in part.data.polygons), Vector()) / len(part.data.polygons)
    corners = lids(part, spec, toward_airframe)
    for obj in others:
        lids(obj, spec, toward_part)
    frame = frame_of(corners, spec)
    part.data.transform(frame.inverted() @ part.matrix_world)
    part.matrix_world = frame
    part['moves'] = 1
    part['travel'] = list(spec['travel'])
    print(f'{spec["name"]}: {len(part.data.polygons)} faces, origin {tuple(round(v, 3) for v in frame.translation)},'
          f' x {tuple(round(v, 3) for v in frame.col[0][:3])}')


def shaded(path):
    """Whether the colours of the model's corners are only its baked shade (`scripts/glb-bake-occlusion.py`)."""
    with open(path, 'rb') as file:
        file.seek(12)
        length = struct.unpack('<I', file.read(4))[0]
        file.read(4)
        gltf = json.loads(file.read(length))
    colours = {primitive['attributes']['COLOR_0'] for mesh in gltf['meshes'] for primitive in mesh['primitives']
               if 'COLOR_0' in primitive['attributes']}
    return bool(colours) and all(gltf['accessors'][index].get('name') == 'occlusion' for index in colours)


def main():
    args = sys.argv[sys.argv.index('--') + 1:]
    source = args[0]
    out = args[1] if len(args) > 1 else source
    key = next((path for path in SURFACES if source.replace('\\', '/').lower().endswith(path.lower())), None)
    if not key:
        sys.exit(f'{source}: no control surfaces described in SURFACES')
    baked = shaded(source)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=source)
    for spec in SURFACES[key]:
        build(spec)
    bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_yup=True, export_extras=True,
                              export_vertex_color='NONE' if baked else 'ACTIVE')
    if baked:
        names = ','.join(spec['name'] for spec in SURFACES[key])
        print(f'bake the shade again: python -B scripts/glb-bake-occlusion.py --moving={names} {out}')


main()
