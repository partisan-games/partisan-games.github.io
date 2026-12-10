"""Build Proleterka, the narrow-gauge Mallet tank engine of the Partisan railway kept at Oštrelj, as a low-poly model.

Its shapes and proportions are measured on its photographs (docs/references/ww2-yu/partizanska-zeljeznica): flat side
tanks and a cab with sharp corners, the boiler between the tanks, two engines of two axles each, the coal bunker behind
the cab. Its size takes the height of 2.75 m and wheels of 0.85 m; it is 7.45 m from buffer to buffer. Its paint is
the museum's (owner): green tanks, cab, roof and bunker, a black boiler and frame, a rusty smokebox and red wheels,
with a red star on each side of the cab. The model is in metres, its wheels on the rails at y 0, leading towards -z.

blender --background --python scripts/build-proleterka.py   (run from the repository root; writes model.glb)
"""
import importlib.util
import shutil
import tempfile
from math import cos, pi, radians, sin
from pathlib import Path

import bpy
import bmesh
from mathutils import Matrix, Vector

OUT = Path.cwd() / 'assets/models/vehicle/train/proleterka/model.glb'


def linear(srgb):
    return tuple(c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in srgb)


def material(name, srgb, roughness=.75, metallic=0.):
    result = bpy.data.materials.new(name)
    result.use_nodes = True
    shader = result.node_tree.nodes['Principled BSDF']
    shader.inputs['Base Color'].default_value = (*linear(srgb), 1)
    shader.inputs['Roughness'].default_value = roughness
    shader.inputs['Metallic'].default_value = metallic
    return result


# the green of the museum's side tanks, measured on its photograph, as in scripts/paint-vehicles.py
GREEN = material('green', (93 / 255, 134 / 255, 75 / 255))
BLACK = material('black', (.07, .07, .07), .6)
RUST = material('smokebox', (.2, .14, .11), .9)
RED = material('red', (.63, .16, .14))
STEEL = material('steel', (.32, .32, .33), .5, .6)
GLASS = material('glass', (.02, .02, .03), .2)

mesh = bmesh.new()
materials = [GREEN, BLACK, RUST, RED, STEEL, GLASS]


def finish(faces, paint):
    for face in faces:
        face.material_index = materials.index(paint)


def box(x, y, z, paint):
    """A box between the pairs of its bounds across (x), along (y, towards the front) and up (z)."""
    made = bmesh.ops.create_cube(mesh, size=1)['verts']
    for vertex in made:
        vertex.co = Vector([(lo + hi) / 2 + (hi - lo) * c for (lo, hi), c in zip((x, y, z), vertex.co)])
    finish({face for vertex in made for face in vertex.link_faces}, paint)


def smoothed(faces, paint, smooth):
    finish(faces, paint)
    for face in faces:
        # the caps stay flat, the round side is shaded round
        face.smooth = smooth and len(face.verts) == 4


def cylinder(radius, length, centre, axis, paint, segments=16, smooth=True, top=None, caps=True):
    """A cylinder of `radius` and `length` about `centre`, along the axis 'x', 'y' or 'z', narrowing or widening to
    `top` at its far end, as a cone; without `caps` its ends are open, where nothing shows them."""
    turn = {'x': Matrix.Rotation(pi / 2, 4, 'Y'), 'y': Matrix.Rotation(-pi / 2, 4, 'X'), 'z': Matrix.Identity(4)}[axis]
    made = bmesh.ops.create_cone(mesh, cap_ends=caps, segments=segments, radius1=radius, radius2=top or radius,
                                 depth=length, matrix=Matrix.Translation(centre) @ turn)['verts']
    smoothed({face for vertex in made for face in vertex.link_faces}, paint, smooth)


def rod(start, end, radius, paint, segments=6):
    """A round rod or pipe of `radius` from `start` to `end`."""
    start, end = Vector(start), Vector(end)
    turn = Vector((0, 0, 1)).rotation_difference(end - start).to_matrix().to_4x4()
    made = bmesh.ops.create_cone(mesh, cap_ends=True, segments=segments, radius1=radius, radius2=radius,
                                 depth=(end - start).length, matrix=Matrix.Translation((start + end) / 2) @ turn)['verts']
    smoothed({face for vertex in made for face in vertex.link_faces}, paint, True)


def beam(start, end, across, width, depth, paint):
    """A square bar from `start` to `end`, `width` wide towards `across` and `depth` thick."""
    start, end = Vector(start), Vector(end)
    along = (end - start).normalized()
    side = (Vector(across) - along * along.dot(Vector(across))).normalized()
    other = along.cross(side)
    frame = Matrix((side * width, other * depth, along * (end - start).length)).transposed().to_4x4()
    frame.translation = (start + end) / 2
    made = bmesh.ops.create_cube(mesh, size=1, matrix=frame)['verts']
    faces = {face for vertex in made for face in vertex.link_faces}
    finish(faces, paint)
    outward(faces, (start + end) / 2)


def facing(face, direction):
    face.normal_update()
    if face.normal.dot(direction) < 0:
        face.normal_flip()


# the faces of each wheel, which a game rolls, so that every part of it must show once it has turned
WHEEL_FACES = []


def wheel(x, y, side, spokes=6, segments=14):
    """A spoked wheel on the rail at `y`, its tyre and rim a ring, its hub and spokes inside, on the `side` -1 or 1;
    the face of its rim towards the engine's middle, which the frame hides, is left out. Its axle end and the crank pin
    that carries the coupling rod turn with it."""
    before = set(mesh.faces)
    inner, width = WHEEL_R - .07, .1
    ring = [[mesh.verts.new((x + dx, y + r * cos(2 * pi * k / segments), WHEEL_R + r * sin(2 * pi * k / segments)))
             for k in range(segments)] for r in (WHEEL_R, inner) for dx in (-width / 2, width / 2)]
    outer_in, outer_out, inner_in, inner_out = ring
    for k in range(segments):
        n = (k + 1) % segments
        radial = Vector((0, cos(2 * pi * (k + .5) / segments), sin(2 * pi * (k + .5) / segments)))
        rim = (outer_out[k], outer_out[n], inner_out[n], inner_out[k]) if side > 0 else             (outer_in[k], inner_in[k], inner_in[n], outer_in[n])
        # the tyre that runs on the rail is bare steel, the rest of the wheel red
        for quad, direction, paint in (((outer_in[k], outer_in[n], outer_out[n], outer_out[k]), radial, STEEL),
                                       ((inner_in[k], inner_out[k], inner_out[n], inner_in[n]), -radial, RED),
                                       (rim, Vector((side, 0, 0)), RED)):
            face = mesh.faces.new(quad)
            face.smooth = direction.x == 0
            finish([face], paint)
            facing(face, direction)
    centre = Vector((x, y, WHEEL_R))
    cylinder(.09, width + .04, centre + Vector((side * .02, 0, 0)), 'x', RED, 5)
    for k in range(spokes):
        a = 2 * pi * (k + .5) / spokes
        beam(centre, centre + Vector((0, cos(a), sin(a))) * (inner + .01), (0, -sin(a), cos(a)), .045, .04, RED)
    cylinder(.04, .075, (x + side * .11, y, WHEEL_R), 'x', STEEL, 8)
    dy, dz = CRANKS[side]
    cylinder(.028, .13, (side * .535, y + dy, WHEEL_R + dz), 'x', STEEL, 6, caps=False)
    WHEEL_FACES.append(set(mesh.faces) - before)


def outward(faces, centre):
    """`faces` turned to face away from `centre`."""
    for face in faces:
        face.normal_update()
        if face.normal.dot(face.calc_center_median() - Vector(centre)) < 0:
            face.normal_flip()


def star(centre, facing, radius):
    """A five-pointed red star of `radius`, its point up, on a side facing +x (1) or -x (-1)."""
    points = []
    for i in range(10):
        angle, reach = pi / 2 + i * pi / 5, radius * (.38 if i % 2 else 1)
        points.append(mesh.verts.new(Vector(centre) + Vector((0, -facing * cos(angle) * reach, sin(angle) * reach))))
    middle = mesh.verts.new(Vector(centre))
    faces = [mesh.faces.new((middle, points[i], points[(i + 1) % 10])) for i in range(10)]
    finish(faces, RED)
    outward(faces, Vector(centre) - Vector((facing, 0, 0)))


# lengthwise stations, metres from the middle towards the front
BACK, FRONT = -3.725, 3.725
CAB = (-2.85, -1.75)
TANK = (-1.75, 2.85)
SMOKEBOX = (2.85, 3.45)
BOILER_Z, BOILER_R = 1.72, .52
WHEEL_R, GAUGE = .425, .76
AXLES = [-2.12, -1.27, .04, 1.19]

# frame, buffer beams and the central buffers of a narrow-gauge engine
box((-.5, .5), (BACK + .15, FRONT - .15), (.5, .85), BLACK)
for end, way in ((BACK, 1), (FRONT, -1)):
    box((-.95, .95), sorted((end, end + way * .15)), (.45, .85), BLACK)
    box((-.15, .15), sorted((end, end - way * .12)), (.55, .75), STEEL)
# running board under the tanks and the cab
box((-1.02, 1.02), (BACK + .15, SMOKEBOX[0]), (.85, .93), BLACK)

# wheels on their axles, the side rods coupling the two axles of each engine; a game moves each rod round in a circle of
# the crank's radius, as the crank pins of its wheels turn, so it stands where the pins stand before they turn: the
# cranks of one side all alike, those of the left side forward and of the right up, a quarter turn apart
CRANK = .15
CRANKS = {1: (CRANK, 0), -1: (0, CRANK)}
for y in AXLES:
    for side in (-1, 1):
        wheel(side * (GAUGE / 2 + .05), y, side)
for first, second in (AXLES[:2], AXLES[2:]):
    for side in (-1, 1):
        dy, dz = CRANKS[side]
        box(sorted((side * .58, side * .62)), (first + dy - .04, second + dy + .04), (WHEEL_R + dz - .03, WHEEL_R + dz + .03), STEEL)
# the cylinders: the small high-pressure pair before the rear engine, the big low-pressure pair before the front one
for side in (-1, 1):
    cylinder(.17, .55, (side * .7, -.65, .62), 'y', BLACK, 12)
    cylinder(.25, .6, (side * .72, 2.05, .66), 'y', BLACK, 12)

# side tanks with sharp corners, the boiler between them, and the step box at the back of each tank
for side in (-1, 1):
    box(sorted((side * .55, side * 1.0)), TANK, (.93, 2.07), GREEN)
    box(sorted((side * 1.0, side * 1.06)), (TANK[0] + .05, TANK[0] + .7), (.6, .93), GREEN)
cylinder(BOILER_R, TANK[1] - CAB[1], (0, (CAB[1] + TANK[1]) / 2, BOILER_Z), 'y', BLACK, caps=False)
cylinder(.6, SMOKEBOX[1] - SMOKEBOX[0], (0, sum(SMOKEBOX) / 2, BOILER_Z), 'y', RUST)
cylinder(.45, .06, (0, SMOKEBOX[1] + .03, BOILER_Z), 'y', BLACK)
box((-.5, .5), SMOKEBOX, (.85, 1.2), BLACK)
# chimney, steam dome and sand dome on the boiler
cylinder(.14, .5, (0, 3.15, 2.37), 'z', BLACK, 12)
cylinder(.14, .13, (0, 3.15, 2.685), 'z', BLACK, 12, top=.2)
cylinder(.22, .4, (0, .9, 2.3), 'z', BLACK, 12)
cylinder(.22, .08, (0, .9, 2.54), 'z', BLACK, 12, top=.13)
cylinder(.2, .34, (0, -.35, 2.26), 'z', BLACK, 12)
cylinder(.2, .06, (0, -.35, 2.46), 'z', BLACK, 12, top=.12)
for x in (-.06, .06):
    cylinder(.035, .16, (x, .9, 2.66), 'z', STEEL, 6)

# the cab: walls with a door opening each side, a round window each side of the boiler in its front and a square one
# in the back, and an arched roof
WALL = .05
DOOR_SILL = 1.3
box((-1.0, 1.0), (CAB[0], CAB[0] + WALL), (.93, 2.45), GREEN)
box((-1.0, 1.0), (CAB[1] - WALL, CAB[1]), (.93, 2.45), GREEN)
for side in (-1, 1):
    across = sorted((side * 1.0, side * (1.0 - WALL)))
    # the door opening, wide and deep as on the photographs, between the bunker's corner post and the front post
    box(across, CAB, (.93, DOOR_SILL), GREEN)
    box(across, (CAB[0], CAB[0] + .22), (DOOR_SILL, 2.45), GREEN)
    box(across, (CAB[1] - .38, CAB[1]), (DOOR_SILL, 2.45), GREEN)
    cylinder(.13, .02, (side * .72, CAB[1] + .005, 2.1), 'y', GLASS, 10, False)
    box(sorted((side * .3, side * .75)), (CAB[0] - .01, CAB[0]), (1.85, 2.25), GLASS)
    star((side * 1.003, CAB[1] - .17, 2.05), side, .1)
box((-.95, .95), CAB, (.93, .98), BLACK)
ROOF_R, ROOF_SPAN = 1.6, pi / 4
for i in range(6):
    a, b = (ROOF_SPAN * (k / 6 - .5) for k in (i, i + 1))
    corners = [Vector((ROOF_R * sin(t), y, 2.45 - ROOF_R * (1 - cos(t)) + ROOF_R * (1 - cos(ROOF_SPAN / 2)) + dz))
               for t in (a, b) for y in (CAB[0] - .1, CAB[1] + .1) for dz in (0, .04)]
    made = [mesh.verts.new(point) for point in corners]
    # the slab of one strip of the roof: 0 low back bottom, 1 low back top, 2 low front bottom ... 7 high front top
    quads = [(0, 2, 6, 4), (1, 5, 7, 3), (0, 4, 5, 1), (2, 3, 7, 6), (0, 1, 3, 2), (4, 6, 7, 5)]
    faces = [mesh.faces.new([made[k] for k in quad]) for quad in quads]
    finish(faces, GREEN)
    outward(faces, sum(corners, Vector()) / len(corners))

# the coal bunker behind the cab
box((-.95, .95), (BACK + .15, CAB[0]), (.93, 1.72), GREEN)

# the bands round the boiler, a handrail along each side of it and across the smokebox, the whistle before the cab
for y in (-.9, .3, 1.5, 2.6):
    cylinder(BOILER_R + .012, .05, (0, y, BOILER_Z), 'y', STEEL, 12)
for side in (-1, 1):
    rod((side * .6, CAB[1] + .05, 2.12), (side * .6, SMOKEBOX[0] + .05, 2.12), .016, STEEL)
rod((-.35, SMOKEBOX[1] + .05, 2.12), (.35, SMOKEBOX[1] + .05, 2.12), .016, STEEL)
cylinder(.03, .22, (.3, CAB[1] + .1, 2.66), 'z', STEEL, 6, top=.05)

# the smokebox door's hinge straps, the lamps and steps at the front and back
for z in (BOILER_Z - .26, BOILER_Z + .26):
    box((-.42, .15), (SMOKEBOX[1] + .06, SMOKEBOX[1] + .08), (z - .025, z + .025), BLACK)
for end, way in ((BACK, -1), (FRONT, 1)):
    for side in (-1, 1):
        box(sorted((side * .5, side * .7)), sorted((end - way * .3, end - way * .14)), (.85, 1.05), BLACK)
        cylinder(.06, .02, (side * .6, end - way * .14 + way * .01, .95), 'y', GLASS, 8, False)
        box(sorted((side * .7, side * .95)), sorted((end - way * .2, end + way * .02)), (.3, .33), BLACK)
        box(sorted((side * .78, side * .81)), sorted((end - way * .17, end - way * .03)), (.33, .45), BLACK)

# the tanks' top edges, their filler lids, and the water pipe under each
for side in (-1, 1):
    box(sorted((side * .98, side * 1.03)), TANK, (2.03, 2.09), GREEN)
    box(sorted((side * .55, side * 1.03)), (TANK[1] - .05, TANK[1]), (2.03, 2.09), GREEN)
    cylinder(.12, .06, (side * .78, 2.45, 2.1), 'z', BLACK, 8)
    rod((side * 1.0, TANK[0] + .8, .8), (side * 1.0, 2.4, .8), .03, STEEL)

# the steam chests on the cylinders, the piston rods, crossheads and connecting rods from each pair to the axle behind
# it, and the steam pipe from the smokebox down to the front cylinders
for side in (-1, 1):
    for (middle, length, radius, z), axle in (((-.65, .55, .17, .62), AXLES[1]), ((2.05, .6, .25, .66), AXLES[3])):
        box(sorted((side * (.7 - radius * .6), side * (.7 + radius * .6))),
            (middle - length / 2 + .05, middle + length / 2 - .05), (z + radius - .02, z + radius + .1), BLACK)
        cross = middle - length / 2 - .3
        rod((side * .7, middle - length / 2, z), (side * .7, cross, z), .025, STEEL)
        box(sorted((side * .66, side * .74)), (cross - .12, cross + .02), (z - .06, z + .06), STEEL)
        beam((side * .66, cross - .05, z), (side * .66, axle + .12, WHEEL_R + .1), (0, 0, 1), .07, .03, STEEL)
    rod((side * .45, SMOKEBOX[0] + .15, 1.35), (side * .66, 2.15, .9), .06, BLACK)

# under the cab, the firebox's ash pan between the frames; at its doors, steps and grab rails
box((-.4, .4), (CAB[0] + .2, CAB[1] + .3), (.25, .5), BLACK)
for side in (-1, 1):
    for z in (.3, .62):
        box(sorted((side * 1.0, side * 1.18)), (CAB[0] + .3, CAB[0] + .62), (z, z + .03), BLACK)
    for y in (CAB[0] + .3, CAB[0] + .62):
        box(sorted((side * 1.15, side * 1.18)), (y - .015, y + .015), (.3, .93), BLACK)
    for y in (CAB[0] + .25, CAB[1] - .42):
        rod((side * 1.04, y, 1.05), (side * 1.04, y, 2.3), .016, STEEL)
    # a frame round each round front window, a rain strip along the roof
    cylinder(.16, .015, (side * .72, CAB[1] + .002, 2.1), 'y', BLACK, 10, False)
    box(sorted((side * .55, side * .58)), (CAB[0] - .08, CAB[1] + .08), (2.6, 2.63), BLACK)
# the roof vent, and the coal heaped in the bunker
box((-.2, .2), (CAB[0] + .35, CAB[0] + .75), (2.6, 2.7), GREEN)
box((-.85, .85), (BACK + .25, CAB[0] - .05), (1.72, 1.8), BLACK)



def without_hidden_faces():
    """Without the faces no camera sees, inside another box or pressed on one (scripts/glb-without-hidden.py)."""
    from mathutils.bvhtree import BVHTree
    spec = importlib.util.spec_from_file_location('hidden', Path(__file__).with_name('glb-without-hidden.py'))
    hidden = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(hidden)
    tree, directions = BVHTree.FromBMesh(mesh), hidden.hemisphere()
    # a wheel turns, so it is judged by itself: the frame that hides its top now would hide it no longer
    rolling = {face for faces in WHEEL_FACES for face in faces}
    points, polygons = [], []
    for face in rolling:
        polygons.append(tuple(range(len(points), len(points) + len(face.verts))))
        points += [v.co.copy() for v in face.verts]
    wheels = BVHTree.FromPolygons(points, polygons)
    for face in mesh.faces:
        face.normal_update()
    gone = [face for face in mesh.faces
            if not hidden.sees_out([v.co.copy() for v in face.verts], face.normal.copy(), wheels if face in rolling else tree, directions)]
    bmesh.ops.delete(mesh, geom=gone, context='FACES')


without_hidden_faces()
data = bpy.data.meshes.new('Proleterka')
mesh.to_mesh(data)
for paint in materials:
    data.materials.append(paint)
model = bpy.data.objects.new('Proleterka', data)
bpy.context.collection.objects.link(model)
for other in [o for o in bpy.context.scene.objects if o is not model]:
    bpy.data.objects.remove(other)
print('triangles', sum(len(face.vertices) - 2 for face in data.polygons))

# The painted look is baked into one picture: shade in the corners, worn edges, the rivets along the edges of the
# plates and the lettering, as on the museum's engine (docs/references/ww2-yu/partizanska-zeljeznica).
# the colour picture is fine enough for sharp rows of rivets; the relief, broad waves and dents, needs half of it
TEXTURE, RELIEF = 2048, 1024
# how much of the picture a square metre of each paint gets, against the outer green plates with rivets and lettering
DETAIL = {GREEN: .45, RUST: .4, RED: .25, STEEL: .25, BLACK: .25, GLASS: .15}
# a little bigger than the engine's rivets, that a few pixels of the picture show each round; as far apart as on it
RIVET_PITCH, RIVET_R = .055, .009
# how dark a rivet's head is, as clear as on the photographs
RIVET_DARK = .15
LETTERS = Path(tempfile.mkdtemp())


def unwrap():
    bpy.context.view_layer.objects.active = model
    model.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    green = materials.index(GREEN)

    def outer(face):
        # the green sides and ends of the tanks, the cab and the bunker, which carry the rows of rivets
        return face.material_index == green and (abs(face.normal.x) > .7 and abs(face.calc_center_median().x) > .9
                                                 or abs(face.normal.y) > .7)

    groups = [(outer, 1)] + [(lambda face, i=index: face.material_index == i and not outer(face), DETAIL[paint])
                             for index, paint in enumerate(materials)]
    for member, detail in groups:
        edit = bmesh.from_edit_mesh(data)
        for face in edit.faces:
            face.select_set(member(face))
        bmesh.update_edit_mesh(data)
        bpy.ops.uv.smart_project(angle_limit=radians(66), island_margin=.002)
        edit = bmesh.from_edit_mesh(data)
        uv = edit.loops.layers.uv.active
        for face in edit.faces:
            if member(face):
                for loop in face.loops:
                    loop[uv].uv *= detail
        bmesh.update_edit_mesh(data)
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.pack_islands(rotate=True, rotate_method='ANY', shape_method='CONCAVE', margin=.003)
    bpy.ops.object.mode_set(mode='OBJECT')


def label(name, lines, width, height, size):
    """A picture of `lines` of capital letters on a clear ground, each line spread evenly over the width, with strokes
    as bold as a stencilled sign."""
    import blf
    import imbuf
    picture = imbuf.new((width, height))
    with blf.bind_imbuf(0, picture):
        blf.size(0, size)
        blf.color(0, 1, 1, 1, 1)
        for row, line in enumerate(lines):
            cell = width / len(line)
            for k, letter in enumerate(line):
                x = cell * (k + .5) - blf.dimensions(0, letter)[0] / 2
                y = height * (1 - (row + 1) / len(lines)) + height / len(lines) * .12
                for dx in range(-6, 7, 2):
                    for dy in range(-6, 7, 2):
                        blf.position(0, x + dx * size / 90, y + dy * size / 90, 0)
                        blf.draw_buffer(0, letter)
    path = LETTERS / f'{name}.png'
    imbuf.write(picture, filepath=str(path))
    return path.as_posix()


def rivet_rows():
    """One row of rivets along each edge of the green plates, as on the photographs: (axis of the plate's normal, the
    plate's place on it, the row's two ends on the plate, as (along, up) on a side or (across, up) on an end, and the
    distance between its rivets)."""
    rows = []
    inset = .03

    def row(axis, plane, start, end, pitch=RIVET_PITCH):
        rows.append((axis, plane, start, end, pitch))

    def outline(axis, plane, lo, hi, top=RIVET_PITCH, start=True, end=True):
        """Rows along the edges of a plate, the one along its top `top` apart; without its `start` or `end` edge where
        the plate meets another whose row already runs along the seam."""
        (u0, v0), (u1, v1) = (lo[0] + inset, lo[1] + inset), (hi[0] - inset, hi[1] - inset)
        row(axis, plane, (u0, v0), (u1, v0))
        row(axis, plane, (u0, v1), (u1, v1), top)
        if start:
            row(axis, plane, (u0, v0), (u0, v1))
        if end:
            row(axis, plane, (u1, v0), (u1, v1))

    for side in (-1, 1):
        x = side * 1.0
        # side tanks: dense along the bottom and the front, sparser along the top; the cab's row runs along their back
        outline(0, x, (TANK[0], .93), (TANK[1], 2.03), top=.1, start=False)
        outline(1, TANK[1], sorted((side * .55, x)), (.93, 2.03))
        # the step box at the back of each tank
        outline(0, side * 1.06, (TANK[0] + .05, .6), (TANK[0] + .7, .93))
        # the cab's side round its outline and its door opening
        back, front, bottom, top = CAB[0] + inset, CAB[1] - inset, .93 + inset, 2.45 - inset
        door_back, door_front, sill = CAB[0] + .22 - inset, CAB[1] - .38 + inset, DOOR_SILL - inset
        row(0, x, (back, bottom), (front, bottom))
        row(0, x, (back, bottom), (back, top))
        row(0, x, (front, bottom), (front, top))
        row(0, x, (back, top), (door_back, top))
        row(0, x, (door_front, top), (front, top))
        row(0, x, (door_back, sill), (door_front, sill))
        row(0, x, (door_back, sill), (door_back, top))
        row(0, x, (door_front, sill), (door_front, top))
        # the bunker's side, whose front is the cab's back
        outline(0, side * .95, (BACK + .15, .93), (CAB[0], 1.72), end=False)
    outline(1, BACK + .15, (-.95, .93), (.95, 1.72))
    outline(1, CAB[0], (-1.0, 1.72), (1.0, 2.45))
    outline(1, CAB[1], (-1.0, 2.07), (1.0, 2.45))
    return rows


def paint_shader():
    """The OSL program that paints the baked picture."""
    rows = rivet_rows()
    table = ',\n        '.join(f'{a}, {plane:.4f}, {u0:.4f}, {v0:.4f}, {u1:.4f}, {v1:.4f}, {pitch}'
                               for a, plane, (u0, v0), (u1, v1), pitch in rows)
    name = label('name', ['PROLETERKA'], 2048, 256, 200)
    number = label('number', ['ŽNOV', 'Br 12'], 256, 256, 90)
    red = ', '.join(f'{c:.4f}' for c in linear((.72, .16, .12)))
    yellow = ', '.join(f'{c:.4f}' for c in linear((.85, .68, .2)))
    return f"""
float dot_shade(float d) {{
    // a rivet's head reads as a dark dot, its rim softened over the last third
    return mix({RIVET_DARK}, 1, smoothstep({RIVET_R} * .65, {RIVET_R}, d));
}}

float rivets(point p, normal n) {{
    float rows[{len(rows) * 7}] = {{
        {table}
    }};
    for (int i = 0; i < {len(rows)}; i++) {{
        int k = i * 7;
        int axis = (int) rows[k];
        if (abs(n[axis]) < .7 || abs(p[axis] - rows[k + 1]) > .015) continue;
        float u = axis == 0 ? p[1] : p[0];
        float v = p[2];
        float u0 = rows[k + 2], v0 = rows[k + 3];
        float du = rows[k + 4] - u0, dv = rows[k + 5] - v0;
        float span = hypot(du, dv);
        float count = max(round(span / rows[k + 6]), 1);
        float t = span > 0 ? clamp(round(((u - u0) * du + (v - v0) * dv) / span / span * count), 0, count) / count : 0;
        float d = hypot(u - (u0 + du * t), v - (v0 + dv * t));
        if (d < {RIVET_R}) return dot_shade(d);
    }}
    return 1;
}}

float ring(float radius, float along, float across, float pitch) {{
    // a ring of rivets of `radius`: `along` is the distance off its circle, `across` the angle round it
    float count = round(2 * M_PI * radius / pitch);
    float step = 2 * M_PI / count;
    float off = (across - round(across / step) * step) * radius;
    return dot_shade(hypot(off, along));
}}

float letter(string file, float s, float t) {{
    if (s < 0 || s > 1 || t < 0 || t > 1) return 0;
    color c = texture(file, s, t, "wrap", "black");
    return c[0];
}}

shader paint(color Base = .5, float Occlusion = 1, normal Rounded = N, int Kind = 0, output color Paint = 0,
             output float Height = 0) {{
    point p = P;
    normal n = N;
    float edge = clamp((1 - dot(normalize(Rounded), n)) * 12, 0, 1);
    float tone = noise("uperlin", p * 1.7) * .55 + noise("uperlin", p * 6.3) * .3 + noise("uperlin", p * 23) * .15;
    float chips = noise("uperlin", p * 31);
    float low = smoothstep(1.3, .2, p[2]);
    float top = max(n[2], 0);
    // plates are never flat: broad waves, and dents low down where things knock them
    float waves = noise("uperlin", p * .9) * .5 + noise("uperlin", p * 3.7) * .3;
    float dents = smoothstep(.7, .9, noise("uperlin", p * 2.1)) * (.5 + low);
    // corners knocked in here and there, and thin rust where the paint is worn off the edges
    float knocks = edge * smoothstep(.6, .85, noise("uperlin", p * 9));
    color rusty = mix(color(.05, .02, .01), color(.2, .07, .02), noise("uperlin", p * 23));
    float edge_rust = edge * smoothstep(.5, .75, noise("uperlin", p * 14));
    float h = waves - dents - knocks;
    color c = Base;
    if (Kind == 0) {{
        // faded green paint, the plates' rivets, lettering, chipped edges
        c *= .9 + noise("uperlin", p * 2.3) * .2;
        c = mix(c, c * color(1.25, 1.2, 1.05), top * .5 + tone * .15);
        if (abs(n[0]) > .7 && abs(p[0]) > .99) {{
            float side = n[0] > 0 ? 1 : -1;
            float s = side > 0 ? (p[1] + 1.55) / 3.8 : (2.25 - p[1]) / 3.8;
            float a = letter("{name}", s, 1 - (p[2] - 1.19) / .52);
            float cs = side > 0 ? (p[1] + 2.74) / .3 : (-2.44 - p[1]) / .3;
            float b = letter("{number}", cs, 1 - (p[2] - .98) / .3);
            c = mix(c, color({red}) * (.9 + tone * .2), a * (chips < .78));
            c = mix(c, color({yellow}) * (.9 + tone * .2), b * (chips < .8));
        }}
        float rivet = rivets(p, n);
        c *= rivet;
        h += (1 - rivet) * 1.4;
        c = mix(c, color(.06, .05, .045), edge * smoothstep(.55, .75, chips) * .9);
        c = mix(c, rusty, edge_rust * .75);
    }} else if (Kind == 1) {{
        // black boiler, frame and fittings, worn grey where hands and weather rub
        c *= .75 + tone * .55;
        c = mix(c, color(.12, .12, .11), edge * .6);
        c = mix(c, rusty * .8, edge_rust * .5);
    }} else if (Kind == 2) {{
        // the rusty smokebox
        c = mix(color(.06, .025, .015), color(.2, .08, .03), noise("uperlin", p * 7) * .7 + noise("uperlin", p * 29) * .3);
        c = mix(c, color(.015, .013, .012), top * .4);
        // rings of rivets round the smokebox near its ends, and round the edge of its front plate
        float angle = atan2(p[2] - {BOILER_Z}, p[0]);
        if (abs(n[1]) < .5) {{
            c *= ring(.6, p[1] - {SMOKEBOX[0] + .04}, angle, .075) * ring(.6, p[1] - {SMOKEBOX[1] - .04}, angle, .075);
        }} else {{
            c *= ring(.55, hypot(p[0], p[2] - {BOILER_Z}) - .55, angle, .075);
        }}
    }} else if (Kind == 3) {{
        // red wheels, darker on their edges
        c *= .8 + tone * .35;
        c = mix(c, color(.03, .02, .015), edge * .35);
        h *= .3;
    }} else if (Kind == 4) {{
        // bare steel, bright on its edges
        c *= .75 + tone * .5;
        c = mix(c, color(.35, .35, .36), edge * .6);
        h *= .3;
    }}
    Paint = c * mix(.3, 1, Occlusion);
    Height = Kind == 5 ? 0 : h;
}}
"""


def bake():
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    scene.cycles.device = 'CPU'
    scene.cycles.shading_system = True
    scene.cycles.samples = 64
    # the ground under the rails shades the underside, as in the game; it is gone before the export
    bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, 0))
    ground = bpy.context.active_object
    program = bpy.data.texts.new('paint.osl')
    program.write(paint_shader())
    picture = bpy.data.images.new('proleterka', TEXTURE, TEXTURE, alpha=False)
    relief = bpy.data.images.new('proleterka-relief', RELIEF, RELIEF, alpha=False)
    relief.colorspace_settings.name = 'Non-Color'
    for kind, paint in enumerate(materials):
        nodes, links = paint.node_tree.nodes, paint.node_tree.links
        shader = nodes['Principled BSDF']
        script = nodes.new('ShaderNodeScript')
        script.mode = 'INTERNAL'
        script.script = program
        script.inputs['Base'].default_value = shader.inputs['Base Color'].default_value
        script.inputs['Kind'].default_value = kind
        occlusion = nodes.new('ShaderNodeAmbientOcclusion')
        occlusion.samples = 16
        occlusion.inputs['Distance'].default_value = .35
        bevel = nodes.new('ShaderNodeBevel')
        bevel.inputs['Radius'].default_value = .02
        links.new(occlusion.outputs['AO'], script.inputs['Occlusion'])
        links.new(bevel.outputs['Normal'], script.inputs['Rounded'])
        emission = nodes.new('ShaderNodeEmission')
        links.new(script.outputs['Paint'], emission.inputs['Color'])
        links.new(emission.outputs['Emission'], nodes['Material Output'].inputs['Surface'])
        image = nodes.new('ShaderNodeTexImage')
        image.image = picture
        nodes.active = image
    for o in scene.objects:
        o.select_set(o is model)
    bpy.context.view_layer.objects.active = model
    bpy.ops.object.bake(type='EMIT', margin=4, use_clear=True)
    # the relief: edges rounded as by the Bevel normal, the height of the program's waves, dents and rivets
    for paint in materials:
        nodes, links = paint.node_tree.nodes, paint.node_tree.links
        shader = nodes['Principled BSDF']
        bump = nodes.new('ShaderNodeBump')
        bump.inputs['Distance'].default_value = .006
        links.new(nodes['Script'].outputs['Height'], bump.inputs['Height'])
        links.new(nodes['Bevel'].outputs['Normal'], bump.inputs['Normal'])
        links.new(bump.outputs['Normal'], shader.inputs['Normal'])
        links.new(shader.outputs['BSDF'], nodes['Material Output'].inputs['Surface'])
        nodes['Image Texture'].image = relief
    bpy.ops.object.bake(type='NORMAL', normal_space='TANGENT', margin=4, use_clear=True)
    bpy.data.objects.remove(ground)
    picture.pack()
    relief.pack()
    for paint in materials:
        nodes, links = paint.node_tree.nodes, paint.node_tree.links
        shader = nodes['Principled BSDF']
        shader.inputs['Base Color'].default_value = (1, 1, 1, 1)
        colour = nodes['Image Texture']
        colour.image = picture
        links.new(colour.outputs['Color'], shader.inputs['Base Color'])
        surface = nodes.new('ShaderNodeTexImage')
        surface.image = relief
        normal = nodes.new('ShaderNodeNormalMap')
        links.new(surface.outputs['Color'], normal.inputs['Color'])
        links.new(normal.outputs['Normal'], shader.inputs['Normal'])
        for node in [node for node in nodes if node.bl_idname in ('ShaderNodeScript', 'ShaderNodeAmbientOcclusion',
                                                                  'ShaderNodeBevel', 'ShaderNodeEmission', 'ShaderNodeBump')]:
            nodes.remove(node)


unwrap()
bake()
bpy.ops.export_scene.gltf(filepath=str(OUT), export_format='GLB', export_yup=True, export_apply=True,
                          export_image_format='WEBP', export_image_quality=85)
shutil.rmtree(LETTERS)
