"""Cut the wheels of a car, truck or armoured car out of its GLB model, so a game rolls them with the vehicle and steers the
front ones. Each wheel becomes a node `wheel-<axle>-<side>`, its origin at the middle of its tyre; the axles are
`front`, `rear` and, for more, `middle-1`, `middle-2`; a pair of tyres on one side of an axle is one wheel. Its extras
carry `moves`, which keeps it out of the merge of still parts, `radius` of the tyre in the model's units and `axle`, the
axis the wheel rolls about, in glTF coordinates and signed so that a positive angle rolls the vehicle forward. A wheel of
a steered axle hangs from a node `steer-<axle>-<side>` at the same place, which a game turns about its own up axis.

The wheels are chosen by `nodes` (each named node is one wheel), by `material` (the large connected pieces of that material
that rest on the ground, grouped by where their middles lie; its small pieces lying within a tyre, as its hub cap, join
it, and so, with `caps`, do those of other materials, or with `nodes` the small pieces of other nodes) or by `at` (a locomotive's, whose wheels touch each other and so are not pieces of their
own: the faces lying wholly in the disc of the `radius` (or of `reach`, taking a face by its middle, with the disc's middle at `centre` over the ground) about each position `at`, along the vehicle's front, with the
tyres standing on the ground, and across it between the two distances of `across` from the middle; the middle of
the wheel is exact then, and its radius is `radius`). A coupling rod, a piece that reaches from one axle to another of
the `rods` pairs of positions, becomes a node `rod-<axle>-<side>`, named for the front axle of its pair and the side,
which a game moves round a circle with that axle's wheel: its extras `crank` is the vector from the axle's middle to
the place its pin stands at, the way the model is drawn, glTF coordinates. `front` is the axis the vehicle's front lies along, in
the coordinates of the imported model (z up), as `+x` or `-y`; `steered` names the axles that steer. Parts that already
move (a turret, from `glb-turret.py`) stay as they are, with their children.

blender -b --factory-startup -P scripts/glb-wheels.py -- model.glb [out.glb]

A model under Draco first goes through `node scripts/glb-draco.mjs --undo`; one with baked shade loses it here and is
baked again with `python -B scripts/glb-bake-occlusion.py --moving=...` (the command is printed); then the pictures go to
WebP (`scripts/glb-textures-webp.py`) and the geometry back under Draco. Check renders with the wheels rolled and steered
(`scripts/glb-wheels-render.py`).
"""
import json
import math
import struct
import sys

import bpy
from mathutils import Matrix, Vector

WHEELS = {
    # the wheels are nodes of their own, from `scripts/glb-pieces-apart.py`; the bonnet lies toward -y
    'assets/models/vehicle/truck/opel-blitz/model.glb': {'nodes': ['Wheel_1', 'Wheel_2', 'Wheel_3', 'Wheel_4'], 'front': '-y',
                                                         'steered': ['front']},
    # eight tyres, each with hub caps of the paint's material; the gun points to +y. The two front axles steer, as the
    # 8-Rad's did (Wikipedia, Sd.Kfz. 231 (8-Rad))
    'assets/models/vehicle/armored-car/sdkfz-233/model.glb': {'material': 'tyre', 'caps': True, 'front': '+y',
                                                                      'steered': ['front', 'middle-1']},
    # the grey Sd.Kfz. 231: each wheel is a node of its own, tyre and hub; the turret's gun points to +x. The two front
    # axles steer, as the 233's do
    'assets/models/vehicle/armored-car/sdkfz-231/german-dunkelgrau.glb': {
        'nodes': [f'Object_{i}' for i in range(19, 27)], 'front': '+x', 'steered': ['front', 'middle-1']},
    # the grey Panhard 178: each wheel is a node of its own; the gun points to +x
    'assets/models/vehicle/armored-car/panhard-178/german-dunkelgrau.glb': {
        'nodes': ['Object_17', 'Object_18', 'Object_19', 'Object_20'], 'front': '+x', 'steered': ['front']},
    # eight tyres, each with its hub of the paint's material, two discs of up to 189 faces; the gun points to +y. The real car steered all eight wheels
    # the second 222 (Sketchfab): the four tyres and their hubs are the material `Material.002`; the front is +x
    # the Zündapp KS 750: each wheel a node of its own, the motorcycle's two and the sidecar's; the front one steers
    'assets/models/vehicle/motorcycle/zundapp-ks750/model.glb': {'nodes': ['Object_2', 'Object_3', 'Object_4'], 'front': '-y',
                                                                 'steered': ['front']},
    # the ZIS-5 with an open bed: twin rear tyres a wheel on each side, its spare lying in the bed off the ground
    # the hubs are the ends of the axles, small pieces of the chassis' nodes
    'assets/models/vehicle/truck/einheitsdiesel/model.glb': {'nodes': [f'Cylinder{n}_{m}_0' for n in ('', '.001', '.002', '.010', '.011', '.012') for m in ('ruega_goma', 'rueda_llanta')], 'caps': True, 'cap_faces': 200, 'front': '+y', 'steered': ['front']},
    # its spare wheels, hung free amidships to help it over rough ground, stay on the body
    'assets/models/vehicle/car/horch-901/model.glb': {'nodes': ['wheel_low_wheel_0', 'wheel_low004_wheel_0', 'wheel_low005_wheel_0', 'wheel_low007_wheel_0'], 'front': '+y', 'steered': ['front']},
    # the PSX jeep: each wheel a node of its own, its tyre; the spare on the back stays. The bonnet lies toward +z in glTF
    'assets/models/vehicle/car/willys-mb-lowpoly/model.glb': {
        'nodes': [f'wheel{w}_Accesories_0' for w in ('FL', 'FR', 'BL', 'BR')], 'front': '-y', 'steered': ['front']},
    # each wheel a node of tyre and hub; the spare on the boot stays. The bonnet lies toward +z in glTF
    'assets/models/vehicle/car/ford-model-a-sedan/model.glb': {
        'nodes': [f'{w}_Wheel_Material.{m:03}_0' for w, ms in (('FL', (6, 7)), ('FR', (10, 11)), ('BL', (8, 9)), ('BR', (12, 13)))
                  for m in ms], 'front': '-y', 'steered': ['front']},
    # each wheel a node of its own, the rear ones twin tyres; the bonnet lies toward +x
    'assets/models/vehicle/truck/opel-blitz-ambulance/model.glb': {
        'nodes': ['Object_13', 'Object_15', 'Object_16', 'Object_17'], 'front': '+x', 'steered': ['front']},
    'assets/models/vehicle/truck/zis-5-flatbed/model.glb': {'material': 'tyre', 'caps': True, 'front': '+x', 'steered': ['front']},
    'assets/models/vehicle/armored-car/sdkfz-222-2/model.glb': {'material': 'Material.002', 'caps': True, 'front': '+x', 'steered': ['front']},
    # the BA-20 of Night Sky Miniatures: the BA-64's wheels (`glb-wheel-reuse.mjs`), tyre and hub; the front is +y. Its spare,
    # of tyre too, stands off the ground and stays on the hull
    'assets/models/vehicle/armored-car/ba-20/model.glb': {'material': 'tyre', 'caps': True, 'cap_faces': 400, 'front': '+y', 'steered': ['front']},
    # the M3A1 Scout Car of the print set: the BA-64's wheels too, the front +y; the print's spare stays on the hull
    'assets/models/vehicle/armored-car/m3a1-scout-car/model.glb': {'material': 'tyre', 'caps': True, 'cap_faces': 400, 'front': '+y', 'steered': ['front']},
    # (Wikipedia, Sd.Kfz. 234), but `wheelMotion` steers only the axles ahead of the fixed ones, so the two front axles steer
    'assets/models/vehicle/armored-car/sdkfz-234-3/model.glb': {'material': 'tyre', 'caps': True, 'cap_faces': 200, 'front': '+y',
                                                                'steered': ['front', 'middle-1']},
    # the same wheels as the 234/3's, the front +y; the 234/3's two front axles steer
    'assets/models/vehicle/armored-car/sdkfz-234-4/model.glb': {'material': 'tyre', 'caps': True, 'cap_faces': 200, 'front': '+y',
                                                                'steered': ['front', 'middle-1']},
    # eight tyres, each with the hub of the paint's material; the gun points to -x. The real car steered all eight wheels
    # (Wikipedia, Sd.Kfz. 231 (8-Rad)); the two front axles steer, as the 234's and the 233's do
    'assets/models/vehicle/armored-car/sdkfz-232-8rad/model.glb': {'at': [20.35, 7.35, -7.25, -20.25], 'radius': 4.353,
                                                                   'across': (5.7, 8.5), 'centre': 4.36, 'reach': 4.5, 'front': '-x',
                                                                   'steered': ['front', 'middle-1']},
    # a SketchUp model of one material whose wheels are the 234/4's (`glb-wheel-reuse.mjs`): the tyre its own material, the hub
    # caps of the picture's; the gun points to +y. The real car steered all eight wheels (Wikipedia, Sd.Kfz. 234); the two front axles steer
    'assets/models/vehicle/armored-car/sdkfz-234-puma/model.glb': {'material': 'tyre', 'caps': True, 'cap_faces': 200, 'front': '+y',
                                                                   'steered': ['front', 'middle-1']},
    # a half-track: only the two front tyres rest on the ground; the rubber on the road wheels inside the belts
    # (`glb-belts.py`) is higher and is left. The front is -y, as its nose turns to -z in the game
    'assets/models/vehicle/armored-car/sdkfz-251/model.glb': {'material': 'tyre', 'caps': True, 'front': '-y', 'steered': ['front']},
    'assets/models/vehicle/armored-car/sdkfz-251-lowpoly/model.glb': {'material': 'VT_Sdkfz251_tire', 'front': '-y', 'steered': ['front']},
    # Proleterka (`scripts/build-proleterka.py`): four coupled axles of wheels of .425 m, the front +y; the coupling rods
    # (the two engines' pairs of axles) reach out beyond the wheel rims, the crank pins at their ends sit in the wheels
    # the armoured BR 57 (an STL in millimetres of a print): five axles of wheels of 9.6 units, 20.7 units apart, the chimney toward -y.
    # The side armour hides all but the lowest 7.7 units of the wheels, so only the wheels are cut and turned; the coupling rods
    # and the rest of the gear stay. The axle's end faces on the plane x = 7.5 belong to the chassis and lie outside `across`
    'assets/models/vehicle/train/br57-armored/model.glb': {'at': [44.2, 23.5, 2.5, -18.8, -39.7], 'radius': 9.6, 'across': (7.55, 12.05),
                                                           'front': '-y'},
    'assets/models/vehicle/train/proleterka/model.glb': {'at': [-2.12, -1.27, .04, 1.19], 'radius': .425, 'across': (.36, .61),
                                                         'rods': [(-2.12, -1.27), (.04, 1.19)], 'front': '+y'},
}
# the most faces of a piece that may be a hub cap, unless a model's `cap_faces` says more
CAP_FACES = 60
# the most of a tyre's height that a hub cap may have
HUB_SHARE = .8
# how far apart, in tyre radii, the middles of two pieces of one wheel may lie
SAME_WHEEL = .35
# how far, in the model's units, a coupling rod may lie from the middle of its axles, and exceed their distance, as far as its cranks reach
ROD_REACH = .3
# how far apart, in tyre radii, the middles of the wheels of one axle may lie along the vehicle
SAME_AXLE = .5


def axis(text):
    return Vector({'x': (1, 0, 0), 'y': (0, 1, 0)}[text[1]]) * (1 if text[0] == '+' else -1)


def pieces(obj):
    """The faces of `obj` in pieces that touch each other, by the places of their corners, as an imported mesh is cut
    apart at every sharp edge."""
    mesh = obj.data
    owner = list(range(len(mesh.polygons)))

    def root(index):
        while owner[index] != index:
            owner[index] = owner[owner[index]]
            index = owner[index]
        return index

    first = {}
    for face in mesh.polygons:
        for index in face.vertices:
            key = tuple(round(value, 4) for value in mesh.vertices[index].co)
            other = first.setdefault(key, face.index)
            owner[root(face.index)] = root(other)
    groups = {}
    for face in mesh.polygons:
        groups.setdefault(root(face.index), set()).add(face.index)
    return list(groups.values())


def split(obj, faces, name):
    """Move the `faces` of `obj` into a new object `name`, keeping their world places."""
    mesh = obj.data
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


def unused_materials_off(obj):
    used = {face.material_index for face in obj.data.polygons}
    for index in reversed(range(len(obj.data.materials))):
        if index not in used:
            obj.data.materials.pop(index=index)


def bounds(obj, faces):
    points = [obj.matrix_world @ obj.data.vertices[index].co for face in faces for index in obj.data.polygons[face].vertices]
    return (Vector(min(p[i] for p in points) for i in range(3)), Vector(max(p[i] for p in points) for i in range(3)))


def span(low, high, direction):
    """The least and the greatest distance along `direction`, an axis, that a box between `low` and `high` reaches."""
    return tuple(sorted((low.dot(direction), high.dot(direction))))


def discs(spec):
    """The wheels of a model whose tyres touch, as `(object, faces, low, high)` for each position `at` and side: the faces
    with every corner in the disc of the wheel and between the two distances of `across` from the middle."""
    front = axis(spec['front'])
    roll = Vector((0, 0, 1)).cross(front)
    radius = spec['radius']
    near, far = spec['across']
    found = []
    for obj in bpy.context.scene.objects:
        if obj.type != 'MESH' or obj.get('moves') or (obj.parent and obj.parent.get('moves')):
            continue
        corners = [[obj.matrix_world @ obj.data.vertices[index].co for index in face.vertices] for face in obj.data.polygons]
        if 'reach' in spec:
            # a face belongs by its middle, as `glb-wheel-reuse.mjs` took the wheel's faces
            corners = [[sum(points, Vector()) / len(points)] for points in corners]
        for at in spec['at']:
            for side in (-1, 1):
                faces = {number for number, points in enumerate(corners) if all(
                    near <= side * point.dot(roll) <= far and (point.dot(front) - at) ** 2 + (point.z - spec.get('centre', radius)) ** 2
                    <= (spec.get('reach', radius * 1.01)) ** 2 for point in points)}
                if faces:
                    found.append((obj, faces, *bounds(obj, faces)))
    return found


def candidates(spec):
    """The tyre pieces as `(object, faces, low, high)`, in world coordinates, and the small pieces that may be hub caps:
    those of the tyre material and, if the model says so with `caps`, those of other materials."""
    if 'at' in spec:
        return discs(spec), []
    found, caps = [], []
    for obj in bpy.context.scene.objects:
        if obj.type != 'MESH' or obj.get('moves') or (obj.parent and obj.parent.get('moves')):
            continue
        if obj.name in spec.get('nodes', ()):
            found.append((obj, set(range(len(obj.data.polygons))), *bounds(obj, range(len(obj.data.polygons)))))
        elif 'material' in spec:
            slots = [i for i, material in enumerate(obj.data.materials) if material and material.name == spec['material']]
            for piece in pieces(obj):
                if {obj.data.polygons[face].material_index for face in piece} <= set(slots):
                    found.append((obj, piece, *bounds(obj, piece)))
                elif len(piece) <= spec.get('cap_faces', CAP_FACES):
                    caps.append((obj, piece, *bounds(obj, piece)))
        elif spec.get('caps'):
            caps += [(obj, piece, *bounds(obj, piece)) for piece in pieces(obj) if len(piece) <= spec.get('cap_faces', CAP_FACES)]
    if 'material' in spec and found:
        # a tyre material also covers small pieces and a spare tyre: the wheels are the large pieces that rest on the ground
        tall = max(piece[3].z - piece[2].z for piece in found)
        ground = min(piece[2].z for piece in found if piece[3].z - piece[2].z > tall / 2)
        wheels = [piece for piece in found if piece[3].z - piece[2].z > tall / 2 and piece[2].z < ground + tall / 8]
        # the small pieces of the tyre material are hub caps where they lie within a tyre
        own_caps = [piece for piece in found if piece not in wheels and len(piece[1]) <= spec.get('cap_faces', CAP_FACES)]
        found = wheels
    else:
        own_caps = []
    if not found:
        sys.exit('no wheel pieces found')
    return found, own_caps + (caps if spec.get('caps') else [])


def group(found, caps, front, up, middle):
    """The pieces grouped into wheels: those on one side of the vehicle whose middles lie within `SAME_WHEEL` radii of
    each other in the plane of the wheel, the tyres, the largest pieces, first."""
    roll = up.cross(front)
    wheels = []
    for piece in sorted(found, key=lambda p: -(p[3] - p[2]).z):
        centre = (piece[2] + piece[3]) / 2
        side = 1 if (centre - middle).dot(roll) > 0 else -1
        for wheel in wheels:
            gap = centre - wheel['middle']
            if wheel['side'] == side and (gap.dot(front) ** 2 + gap.dot(up) ** 2) ** .5 < SAME_WHEEL * wheel['radius']:
                wheel['pieces'].append(piece)
                break
        else:
            wheels.append({'pieces': [piece], 'middle': centre, 'radius': (piece[3] - piece[2]).z / 2, 'side': side})
    for piece in caps:
        centre = (piece[2] + piece[3]) / 2
        side = 1 if (centre - middle).dot(roll) > 0 else -1
        for wheel in wheels:
            gap = centre - wheel['middle']
            # a hub is narrower than its tyre
            near = (gap.dot(front) ** 2 + gap.dot(up) ** 2) ** .5 < SAME_WHEEL * wheel['radius']
            if wheel['side'] == side and near and (piece[3] - piece[2]).z < HUB_SHARE * 2 * wheel['radius']:
                wheel['pieces'].append(piece)
                break
    return wheels


def centre_of(found):
    low = Vector(min(p[2][i] for p in found) for i in range(3))
    high = Vector(max(p[3][i] for p in found) for i in range(3))
    return (low + high) / 2


def axle_names(count):
    return ['front', 'rear'] if count == 2 else ['front', *(f'middle-{i}' for i in range(1, count - 1)), 'rear'] if count > 2 else ['front']


def rod_between(spec, near, far, middle):
    """A thin piece of a mesh outside the wheels that is as long as the distance between the axles at `near` and at `far`
    along the vehicle and lies about between them, as `(object, faces, low, high)`, or None."""
    front = axis(spec['front'])
    roll = Vector((0, 0, 1)).cross(front)
    for obj in bpy.context.scene.objects:
        if obj.type != 'MESH' or obj.get('moves'):
            continue
        for piece in pieces(obj):
            low, high = bounds(obj, piece)
            along, across = span(low, high, front), span(low, high, roll)
            if (abs(sum(along) / 2 - (near + far) / 2) < ROD_REACH and far - near - .01 < along[1] - along[0] < far - near + ROD_REACH
                    and high.z - low.z < .1 and across[1] - across[0] < .1 and min(abs(c) for c in across) > spec['across'][0]):
                return obj, piece, low, high
    return None


def cut_rods(spec, axles, names, middle):
    """The coupling rods of `spec['rods']` as nodes `rod-<axle>-<side>`, each with its origin at the middle of its box and
    in `crank` the vector from the middle of its axle to where the rod's end stands, which a game turns about the wheel's
    axle. Gives the names."""
    front = axis(spec['front'])
    up = Vector((0, 0, 1))
    roll = up.cross(front)
    made = []
    for ends in spec['rods']:
        near, far = sorted(ends)
        # the pair's front axle gives the rod its name
        name = names[min(range(len(axles)), key=lambda i: abs(axles[i][0]['middle'].dot(front) - far))]
        while found := rod_between(spec, near, far, middle):
            obj, piece, low, high = found
            centre = (low + high) / 2
            side = 1 if (centre - middle).dot(roll) > 0 else -1
            label = f'rod-{name}-{"left" if side > 0 else "right"}'
            part = obj if len(piece) == len(obj.data.polygons) else split(obj, piece, label)
            part.name = part.data.name = label
            frame = Matrix.Translation(centre)
            part.data.transform(frame.inverted() @ part.matrix_world)
            part.parent = None
            part.matrix_world = frame
            crank = front * (centre.dot(front) - (near + far) / 2) + up * (centre.z - spec['radius'])
            part['moves'] = 1
            part['crank'] = [crank.x, crank.z, -crank.y]
            unused_materials_off(part)
            made.append(part.name)
            print(f'{label}: {len(part.data.polygons)} faces, crank {tuple(round(v, 3) for v in crank)}')
    if len(made) != 2 * len(spec['rods']):
        sys.exit(f'rods found: {made}')
    return made


def build(spec):
    front = axis(spec['front'])
    up = Vector((0, 0, 1))
    roll = up.cross(front)
    found, caps = candidates(spec)
    middle = centre_of(found)
    wheels = group(found, caps, front, up, middle)
    for wheel in wheels:
        lows = [p[2] for p in wheel['pieces']]
        highs = [p[3] for p in wheel['pieces']]
        low = Vector(min(v[i] for v in lows) for i in range(3))
        high = Vector(max(v[i] for v in highs) for i in range(3))
        # the tyre is the widest piece across the plane of the wheel; a hub cap lies inside it
        wheel['middle'] = (low + high) / 2
        wheel['radius'] = max((p[3] - p[2]).z for p in wheel['pieces']) / 2
        if 'at' in spec:
            # the tyre is a polygon, so its extent is a little under its radius: the middle lies on its axle, at the height
            # of the wheel's radius over the ground
            along = min(spec['at'], key=lambda at: abs(at - wheel['middle'].dot(front)))
            wheel['middle'] += front * (along - wheel['middle'].dot(front)) + up * (spec['radius'] - wheel['middle'].z)
            wheel['radius'] = spec['radius']
        wheel['side'] = 1 if (wheel['middle'] - middle).dot(roll) > 0 else -1
    # the axles, from the front: wheels whose middles lie along the vehicle within `SAME_AXLE` radii
    wheels.sort(key=lambda w: -w['middle'].dot(front))
    axles = []
    for wheel in wheels:
        if axles and abs(axles[-1][0]['middle'].dot(front) - wheel['middle'].dot(front)) < SAME_AXLE * wheel['radius']:
            axles[-1].append(wheel)
        else:
            axles.append([wheel])
    names = axle_names(len(axles))
    for number, wheel in enumerate(w for axle in axles for w in axle):
        wheel['id'] = number + 1
        for obj, faces, *_ in wheel['pieces']:
            marks = obj.data.attributes.get('wheel') or obj.data.attributes.new('wheel', 'INT', 'FACE')
            for face in faces:
                marks.data[face].value = wheel['id']
    moving = []
    for axle, name in zip(axles, names):
        for wheel in axle:
            side = 'left' if wheel['side'] > 0 else 'right'
            label = f'wheel-{name}-{side}'
            parts = []
            for obj in sorted({p[0] for p in wheel['pieces']}, key=lambda o: o.name):
                # separating renumbers what stays, so the faces are found again by their mark
                faces = {face.index for face in obj.data.polygons if obj.data.attributes['wheel'].data[face.index].value == wheel['id']}
                parts.append(obj if len(faces) == len(obj.data.polygons) else split(obj, faces, label))
            for obj in bpy.context.scene.objects:
                obj.select_set(obj in parts)
            bpy.context.view_layer.objects.active = parts[0]
            if len(parts) > 1:
                bpy.ops.object.join()
            part = parts[0]
            part.name = part.data.name = label
            # a wheel's normals come from its shape: a model's own may all lean one way (Sd.Kfz. 222's point down),
            # unseen while it stands but flashing once it rolls
            bpy.ops.mesh.customdata_custom_splitnormals_clear()
            bpy.ops.object.shade_smooth_by_angle(angle=math.radians(35))
            # the pivot at the middle of the tyre, the mesh staying where it is
            frame = Matrix.Translation(wheel['middle'])
            part.data.transform(frame.inverted() @ part.matrix_world)
            part.parent = None
            part.matrix_world = frame
            if name in spec.get('steered', ()):
                steer = bpy.data.objects.new(f'steer-{name}-{side}', None)
                bpy.context.scene.collection.objects.link(steer)
                steer.matrix_world = frame
                part.parent = steer
                part.matrix_parent_inverse = Matrix.Identity(4)
                part.matrix_world = frame
                steer['moves'] = 1
                moving.append(steer.name)
            part['moves'] = 1
            part['radius'] = wheel['radius']
            # Blender's (x, y, z) is glTF's (x, z, -y)
            part['axle'] = [roll.x, roll.z, -roll.y]
            unused_materials_off(part)
            moving.append(part.name)
            print(f'{label}: {len(part.data.polygons)} faces, radius {wheel["radius"]:.3f}, middle '
                  f'{tuple(round(v, 2) for v in wheel["middle"])}')
    moving += cut_rods(spec, axles, names, middle) if 'rods' in spec else []
    for obj in bpy.context.scene.objects:
        if obj.type == 'MESH' and obj.data.polygons:
            unused_materials_off(obj)
    return moving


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
    key = next((path for path in WHEELS if source.replace('\\', '/').lower().endswith(path.lower())), None)
    if not key:
        sys.exit(f'{source}: no wheels described in WHEELS')
    baked = shaded(source)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=source)
    # every part stands on its own, but a part that moves keeps its children
    for obj in bpy.context.scene.objects:
        if obj.get('moves') or (obj.parent and obj.parent.get('moves')):
            continue
        world = obj.matrix_world.copy()
        obj.parent = None
        obj.matrix_world = world
    moving = build(WHEELS[key])
    # every node that already moves is shaded by itself too
    moving += [obj.name for obj in bpy.context.scene.objects if obj.get('moves') and obj.name not in moving]
    bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_yup=True, export_extras=True,
                              export_vertex_color='NONE' if baked else 'ACTIVE')
    if baked:
        print(f'bake the shade again: python -B scripts/glb-bake-occlusion.py --moving={",".join(moving)} {out}')


main()
