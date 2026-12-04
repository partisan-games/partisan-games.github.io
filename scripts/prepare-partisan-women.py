"""
The partisan women (core3d/actor/derived/ww2/PartisanWomen.js) after the photograph of the women of the Fourth
Proletarian Brigade, 1942 (docs/references/ww2-yu/partizanke): their modern gear cut off, and their clothes recoloured
on each model's own texture, each garment keeping its folds and seams, the skin, hair and face as they are.

Usage, from the repository root:
  python -B scripts/prepare-partisan-women.py [--trim <folder of the Mixamo downloads>] [--only <model folder>]
--trim first cuts each model's gear off its Mixamo download (`TRIM`, named as the model's folder without `woman-`) into
the model's folder. Blender (BLENDER, or the newest under Program Files) does it, as it reads each model's textures and,
for each face, its UV polygon and the bone that moves it most; a garment is the faces of its part of the body, without
the pixels of skin, or, for one told apart by its colour, the whole pieces of the cut that are mostly of that colour.
"""
import json
import math
import os
import subprocess
import sys
import tempfile

SOLDIERS = 'assets/models/character/soldier'
# Sava, whose army boots the partisan women wear
SAVA = f'{SOLDIERS}/partisan-lowpoly/model.fbx'

# each model's gear, cut off: loose pieces of its mesh by their place among them, largest first (holsters, pouches,
# a watch, a cap, buckles and studs); pieces bound to the bones as the skin under them (`bind`); its legs widened
# from the hips to the ankles by so much more of their thickness (`widen`), or to trousers that end so far down the
# shin (`hem`); its arms so much thicker (`thicken`); its shading smooth (`smooth`, `smooth-normals.py`); and its
# sheen, which Blender's export loses (`fbx-patch.py`): every woman's `DULL`, as her clothes are wool and linen, which
# do not shine as the Mixamo downloads did (owner, 2026-12-02)
DULL = {'specular': .12, 'shininess': 4}
TRIM = {
    # and her trouser legs wide, as wool trousers were, not tight as jeans (owner, 2026-12-02)
    'woman-rebecca': {'pieces': [5, 6, 7, 12, 20, 21, 24, 25, 26, 27, 32, 33, 37], 'widen': (.04, .3), **DULL},
    # and the locks of hair that hung from under her cap over her face (owner, 2026-12-02)
    # and her trouser legs wide (owner, 2026-12-02)
    'woman-jacket': {'pieces': [25, 26, 27, 28, 33, 38, 39, 60, 61, 90, 91, 92, 93, 94, 95, 96], 'widen': (.04, .3),
                     **DULL},
    # her ID card on its clip
    # and her trousers wide breeches gathered below her knees, over white wool stockings thinner down to her ankles, as
    # the partisan woman of docs/references/ww2-yu/partizanske-uniforme/uniforme5.jpg (owner, 2026-12-02)
    # and her shoes Sava's army boots, as hers, reshaped, were unlike them (owner, 2026-12-02): her shoes' material, how
    # high she raises her heels as she stands, and how high the boots stand up her legs (`sava_boots`)
    # her breeches down to a third of her shin, so that her stockings do not reach her knees (owner, 2026-12-02), their
    # hem just above a ring of her shin's points, so that the cloth between it and the ring above is all of her breeches
    # her chest and shoulders a little broader (owner, 2026-12-02)
    'woman-suit': {'pieces': [95], 'widen': (.04, .3), 'hem': .32, 'taper': (.1, .4), 'broaden': .08,
                   'boots': {'material': 2, 'drop': .03, 'top': .145},
                   # her round stockings laid out on this empty part of her suit's texture, left, bottom, right and top
                   'stockings': (.505, .225, .785, .375),
                   **DULL},
    'woman-shirt': {'pieces': [], **DULL},
    # the red band round her forehead, showing her forehead under it; the bands round her wrists, which bridge her
    # forearms and hands, bound as the skin under them, as her left hand parted from its band when it bent and looked
    # cut (owner, 2026-12-02); her arms a little thicker (owner, 2026-12-02)
    'woman-blouse': {'pieces': [19], 'bind': [17, 18], 'thicken': .15, **DULL},
    # the simple German rifleman (GermanLowpoly.js): nothing to cut off, but most of his faces turned inside out, so
    # that his inside showed and his outside did not; each is turned to face out of its own piece; his cloth dull,
    # without the sheen of his download, and shaded smooth but at edges sharper than `smooth` degrees (owner,
    # 2026-12-03)
    'german-lowpoly': {'pieces': [], 'outward': True, 'specular': 0, 'shininess': 9.849, 'smooth': 60},
    # Pop Vlado (PopVlado.js), a hiker in a hoodie and jeans: his tufts of hair, cards drawn on black whose
    # alpha Mixamo lost, which stood up black from under his cap; his jeans wide wool trousers
    'winston': {'pieces': [30, 34, 35, 36, 37, 38, 43, 44, 51, 52, 53], 'widen': (.04, .3), **DULL},
}


def blender_trim(model, out, name):
    """
    Inside Blender: `model` without the gear of `TRIM[name]`, in its rest pose, exported to `out`. `model` is the Mixamo
    download: read as leaf bones, the last bones of Blender's own export (the head, finger tips, toes) would be lost.
    """
    import bpy
    import bmesh
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.fbx(filepath=model, ignore_leaf_bones=True)
    next(o for o in bpy.context.scene.objects if o.type == 'ARMATURE').animation_data_clear()
    mesh = next(o for o in bpy.context.scene.objects if o.type == 'MESH')
    bm = bmesh.new()
    bm.from_mesh(mesh.data)
    bm.faces.ensure_lookup_table()
    seen, pieces = set(), []
    for face in bm.faces:
        if face.index in seen:
            continue
        stack, piece = [face], []
        seen.add(face.index)
        while stack:
            current = stack.pop()
            piece.append(current.index)
            for edge in current.edges:
                for other in edge.link_faces:
                    if other.index not in seen:
                        seen.add(other.index)
                        stack.append(other)
        pieces.append(piece)
    pieces.sort(key=lambda piece: -len(piece))
    spec = TRIM[name]
    if spec.get('bind'):
        bind_to_skin(bm, [pieces[n] for n in spec['bind']])
    if spec.get('widen'):
        widen_legs(bm, mesh, next(o for o in bpy.context.scene.objects if o.type == 'ARMATURE'), *spec['widen'],
                   hem=spec.get('hem'), taper=spec.get('taper', (0, 0)))
    if spec.get('thicken'):
        thicken_arms(bm, mesh, next(o for o in bpy.context.scene.objects if o.type == 'ARMATURE'), spec['thicken'])
    if spec.get('broaden'):
        broaden_chest(bm, mesh, next(o for o in bpy.context.scene.objects if o.type == 'ARMATURE'), spec['broaden'])
    doomed = {i for n in spec['pieces'] for i in pieces[n]}
    bmesh.ops.delete(bm, geom=[bm.faces[i] for i in sorted(doomed)], context='FACES_ONLY')
    # after the pieces, which are found by the order of the faces
    if spec.get('boots'):
        sava_boots(bm, mesh, next(o for o in bpy.context.scene.objects if o.type == 'ARMATURE'), **spec['boots'])
    stockings = []
    if spec.get('hem'):
        stockings = round_stockings(bm, mesh, next(o for o in bpy.context.scene.objects if o.type == 'ARMATURE'),
                                    spec['hem'], spec['boots']['top'], spec['stockings'], spec['boots']['material'])
        line_boots(bm, mesh, spec['boots']['material'])
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
    if spec.get('outward'):
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh.data)
    if stockings:
        shade_smooth(mesh, {face.index for face in stockings})
    if spec.get('outward') and mesh.data.has_custom_normals:
        with bpy.context.temp_override(object=mesh, active_object=mesh):
            bpy.ops.mesh.customdata_custom_splitnormals_clear()
    bpy.ops.export_scene.fbx(filepath=out, path_mode='COPY', embed_textures=True, add_leaf_bones=False,
                             bake_anim=False, object_types={'ARMATURE', 'MESH'})


def bind_to_skin(bm, pieces):
    """Inside Blender: each of `pieces` of `bm`, lists of face indices, a band laid over a joint, bound to the bones as
    the skin it lies on, point by point, and evenly between where it bridges a gap in the skin, so that it bends with
    the skin and does not part from it."""
    from mathutils.bvhtree import BVHTree
    from mathutils.interpolate import poly_3d_calc
    weights = bm.verts.layers.deform.active
    banded = {v for piece in pieces for i in piece for v in bm.faces[i].verts}
    rest = [face for face in bm.faces if not set(face.verts) & banded]
    surface = BVHTree.FromPolygons([v.co.copy() for v in bm.verts], [[v.index for v in face.verts] for face in rest])
    bound = {}
    for v in banded:
        point, _, k, distance = surface.find_nearest(v.co)
        if distance < .002:
            corners = rest[k].verts
            share = poly_3d_calc([c.co for c in corners], point)
            total = {}
            for corner, part in zip(corners, share):
                for group, weight in corner[weights].items():
                    total[group] = total.get(group, 0) + weight * part
            bound[v] = total
    free = [v for v in banded if v not in bound]
    found = {v: bound.get(v, {}) for v in banded}
    # where it bridges a gap, each point as the mean of its neighbours, until it settles
    for _ in range(200):
        for v in free:
            near = [e.other_vert(v) for e in v.link_edges]
            total = {}
            for other in near:
                for group, weight in found[other].items():
                    total[group] = total.get(group, 0) + weight / len(near)
            found[v] = total
    for v, total in found.items():
        v[weights].clear()
        for group, weight in total.items():
            if weight > .001:
                v[weights][group] = weight


def leg_spread(share, z, knee, foot, top, bottom, ankle=.12, hem=None, taper=(0, 0)):
    """
    How much farther a point of a leg is drawn from the line of its bones, `share` of the way from the hip to the knee
    and on to the ankle (0 to 2), `z` high, the knee and the ankle bone `knee` and `foot` high: `top` at the hip,
    growing to `bottom` at the ankle and fading to nothing in the last `ankle` metres above it, where the trousers meet
    the boots; or, with `hem`, trousers to below the knee, `hem` of the shin down it: growing to `bottom` at the knee
    and as wide down to their hem, bunched over the stocking below it, not gathered in to it (owner, 2026-12-02), and the
    leg in the stocking thinner than it was by `taper`, at its top, below their hem (owner, 2026-12-02), and at the
    ankle, as a wool stocking hugs the calf down to it.
    """
    if hem is None:
        return (top + (bottom - top) * share / 2) * min(max((z - foot) / ankle, 0), 1)
    edge = knee - hem * (knee - foot)
    if z < edge:
        return -(taper[0] + (taper[1] - taper[0]) * min((edge - z) / (edge - foot), 1))
    return top + (bottom - top) * min(share, 1)


def leg_points(bm, groups, side, hem):
    """
    Inside Blender: the points of `bm` of the leg of `side` that its thigh and shin bones move most, and, for trousers
    with a `hem`, also those of their cloth that its foot moves, which hang over the shoe, but not the shoe itself.
    """
    weights = bm.verts.layers.deform.active
    bones = [groups[next(name for name in groups if name.endswith(f'{side}{part}'))]
             for part in ('UpLeg', 'Leg', 'Foot', 'ToeBase')]
    moved = lambda v, of: sum(v[weights].get(group, 0) for group in of)
    legs = [v for v in bm.verts if moved(v, bones[:2]) >= .5]
    if hem is None:
        return legs
    # the cloth of the trousers: the material most of the leg is drawn with
    counts = {}
    for v in legs:
        for face in v.link_faces:
            counts[face.material_index] = counts.get(face.material_index, 0) + 1
    cloth = max(counts, key=counts.get)
    return [v for v in bm.verts if moved(v, bones) >= .5 and v.link_faces
            and all(face.material_index == cloth for face in v.link_faces)]


def widen_legs(bm, mesh, armature, top, bottom, hem=None, taper=(0, 0)):
    """
    Inside Blender: the legs of `bm`, as `leg_points` finds them, drawn away from the line of their bones as
    `leg_spread` takes them.
    """
    from mathutils.geometry import intersect_point_line
    groups = {g.name.split(':')[-1]: g.index for g in mesh.vertex_groups}
    to_mesh = mesh.matrix_world.inverted() @ armature.matrix_world
    for side in ('Left', 'Right'):
        bones = [armature.data.bones[next(b.name for b in armature.data.bones if b.name.endswith(f'{side}{name}'))]
                 for name in ('UpLeg', 'Leg')]
        hip, knee, foot = (to_mesh @ point for point in (bones[0].head_local, bones[1].head_local, bones[1].tail_local))
        for v in leg_points(bm, groups, side, hem):
            # the nearest point of the line of the leg, thigh or shin
            on, share = intersect_point_line(v.co, hip, knee)
            if share > 1:
                on, share = intersect_point_line(v.co, knee, foot)
                share = 1 + min(share, 1)
            v.co = on + (v.co - on) * (1 + leg_spread(max(share, 0), v.co.z, knee.z, foot.z, top, bottom, hem=hem, taper=taper))


def sava_boots(bm, mesh, armature, material, drop, top, sole=.03, room=1.1, tuck=.85):
    """
    Inside Blender, where she faces -y: the shoes of `bm`, its faces of `material`, Sava's army boots instead
    (`SAVA`, PartisanLowpoly.js): his black leather and the soles under it, within `sole` of his units of the ground,
    turned along her feet, as long as her shoes and standing where they stood, their shafts drawn up to `top` metres
    round her legs (`fit_shaft`), `room` times as wide as her leg there, so that her stockings come out of them, and
    what of her stockings is in them `tuck` as far from the middle of her leg; moved by her bones as his by his, the
    shaft by her shin the higher it is, and painted as her shoes were where each corner is nearest them; what was of
    her below `top` gone. What her feet move of them lower towards the heel, `drop` metres at the back of the boot and
    nothing at the ball, as she stands with her heels raised so much.
    """
    import bpy
    import bmesh
    from mathutils import Matrix, Vector
    from mathutils.bvhtree import BVHTree
    from mathutils.geometry import barycentric_transform, closest_point_on_tri
    before = set(bpy.data.objects)
    bpy.ops.import_scene.fbx(filepath=os.path.abspath(SAVA))
    his_objects = [o for o in bpy.data.objects if o not in before]
    his = max((o for o in his_objects if o.type == 'MESH'), key=lambda o: len(o.data.vertices))
    his_armature = next(o for o in his_objects if o.type == 'ARMATURE')
    source = bmesh.new()
    source.from_mesh(his.data)
    source.transform(his.matrix_world)
    names = {g.index: g.name.split(':')[-1] for g in his.vertex_groups}
    leather = lambda face: his.data.materials[face.material_index].name
    boot = [face for face in source.faces if leather(face) == 'black'
            or leather(face) == 'army.green' and max(v.co.z for v in face.verts) < sole]
    # the corners of the boots' openings, whose tops are uneven on his low figure
    in_boot = set(boot)
    opening = {v for face in boot for edge in face.edges if sum(other in in_boot for other in edge.link_faces) == 1
               for v in edge.verts}
    groups = {g.name.split(':')[-1]: g.index for g in mesh.vertex_groups}
    weights, his_weights = bm.verts.layers.deform.active, source.verts.layers.deform.active
    uv = bm.loops.layers.uv.active
    to_world, to_mesh = mesh.matrix_world, mesh.matrix_world.inverted()
    joint = lambda figure, name: figure.matrix_world @ next(b for b in figure.data.bones if b.name.endswith(name)).head_local
    shoes = [face for face in bm.faces if face.material_index == material]
    for side, name in ((1, 'Left'), (-1, 'Right')):
        on_side = lambda face, to=Matrix(): (to @ face.calc_center_median()).x * side > 0
        hers = [face for face in shoes if on_side(face, to_world)]
        his_ankle, his_ball = joint(his_armature, f'{name}Foot'), joint(his_armature, f'{name}ToeBase')
        her_ankle, her_ball = joint(armature, f'{name}Foot'), joint(armature, f'{name}ToeBase')
        # his foot turned as hers, about his ankle
        turn = (his_ball - his_ankle).to_2d().angle_signed((her_ball - her_ankle).to_2d())
        turned = {v: Matrix.Rotation(-turn, 3, 'Z') @ (v.co - his_ankle) + his_ankle
                  for face in boot if on_side(face) for v in face.verts}
        points = [to_world @ v.co for face in hers for v in face.verts]
        her_heel, her_toe = max(p.y for p in points), min(p.y for p in points)
        her_middle = (max(p.x for p in points) + min(p.x for p in points)) / 2
        his_heel, his_toe = max(p.y for p in turned.values()), min(p.y for p in turned.values())
        his_middle = (max(p.x for p in turned.values()) + min(p.x for p in turned.values())) / 2
        scale = (her_heel - her_toe) / (his_heel - his_toe)
        placed = {v: Vector((her_middle + (at.x - his_middle) * scale, her_heel + (at.y - his_heel) * scale, at.z * scale))
                  for v, at in turned.items()}
        legs = [face for face in bm.faces if face.material_index != material and on_side(face, to_world)]
        section = leg_section(legs, to_world, top)
        shares = fit_shaft(placed, opening, section, her_ankle.z, top, room)
        # the hems of her stockings, in the boots, drawn in towards the middle of her leg, so that they stay in them
        leg = sum((p.to_2d() for p in section), Vector((0, 0))) / len(section)
        for v in {v for face in legs for v in face.verts if (to_world @ v.co).z < top}:
            at = to_world @ v.co
            at.xy = leg + (at.to_2d() - leg) * tuck
            v.co = to_mesh @ at
        # her old shoes, which the boot's corners are painted as
        bm.verts.index_update()
        triangles = [loops for loops in bm.calc_loop_triangles() if loops[0].face in hers]
        nearest = BVHTree.FromPolygons([v.co.copy() for v in bm.verts],
                                       [[loop.vert.index for loop in loops] for loops in triangles])
        made = {}
        for v, at in placed.items():
            # the shaft moved by her shin, the more the higher it is, as the leg in it is
            moved = {names[group]: weight * (1 - shares[v]) for group, weight in v[his_weights].items()}
            moved[f'{name}Leg'] = moved.get(f'{name}Leg', 0) + shares[v]
            heel = min(max((at.y - her_ball.y) / (her_heel - her_ball.y), 0), 1)
            feet = sum(weight for bone, weight in moved.items() if 'Foot' in bone or 'Toe' in bone)
            made[v] = bm.verts.new(to_mesh @ (at - Vector((0, 0, drop * heel * feet))))
            for bone, weight in moved.items():
                if bone in groups and weight:
                    made[v][weights][groups[bone]] = weight
        for face in boot:
            if not on_side(face):
                continue
            new = bm.faces.new([made[v] for v in face.verts])
            new.material_index, new.smooth = material, face.smooth
            *_, k, _ = nearest.find_nearest(new.calc_center_median())
            corners = [loop.vert.co for loop in triangles[k]]
            painted = [loop[uv].uv.to_3d() for loop in triangles[k]]
            for loop in new.loops:
                at = closest_point_on_tri(loop.vert.co, *corners)
                loop[uv].uv = barycentric_transform(at, *corners, *painted).to_2d()
    # her shoes, and her feet, which the boots hide, and which bent out of them
    hidden = [face for face in bm.faces
              if face.material_index != material and all((to_world @ v.co).z < top for v in face.verts)]
    bmesh.ops.delete(bm, geom=shoes + hidden, context='FACES_ONLY')
    source.free()
    for o in his_objects:
        bpy.data.objects.remove(o)


def round_stockings(bm, mesh, armature, hem, low, box, boots, around=12, rings=7, gather=1.08, cuff=1.15, fold=.03,
                    fill=.85, narrow=.9, tuck=.7, depth=.02):
    """
    Inside Blender: the legs of `bm` below their last ring above the hem of her trousers, `hem` of the shin down it,
    round, as their few long faces showed corners (owner, 2026-12-02): a smooth tube of `around` sides instead, from
    within the trousers, as wide as they are, gathered in to their hem, `gather` as wide as the stocking there, and
    tucked into it, as in the picture of her (owner, 2026-12-02): the stocking's top turned down over them, `fold`
    metres deep and `cuff` as wide; and on in `rings` rings as the stocking, straight down from `narrow` as wide as the
    leg was at its top to `fill` as wide as the tops of the boots, the faces of `boots`, `low` metres high, so that
    it does not narrow much into them (owner, 2026-12-02), and `depth` metres into them, `tuck` as wide, moved there by
    the shin alone, as the tops of the boots are.
    Each corner moved by the bones as the leg nearest it; the tube laid out round and down on `box` of the texture,
    left, bottom, right and top, where nothing else is, so that the cloth painted on it runs on unbroken. Its faces,
    which `shade_smooth` shades.
    """
    import bmesh
    import math
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree
    from mathutils.geometry import closest_point_on_tri
    from mathutils.interpolate import poly_3d_calc
    shin = next(b for b in armature.data.bones if b.name.endswith('LeftLeg'))
    knee, foot = ((armature.matrix_world @ point).z for point in (shin.head_local, shin.tail_local))
    edge = knee - hem * (knee - foot)
    to_world, to_mesh = mesh.matrix_world, mesh.matrix_world.inverted()
    height = lambda v: (to_world @ v.co).z
    # the cloth of the trousers, whose faces cross their hem, and its faces that reach below it
    cloth = {face.material_index for face in bm.faces
             if min(map(height, face.verts)) < edge <= max(map(height, face.verts))}
    old = [face for face in bm.faces if face.material_index in cloth and min(map(height, face.verts)) < edge]
    weights, uv = bm.verts.layers.deform.active, bm.loops.layers.uv.active
    groups = {g.name.split(':')[-1]: g.index for g in mesh.vertex_groups}
    shins = {1: groups['LeftLeg'], -1: groups['RightLeg']}
    made = []
    for side in (1, -1):
        faces = [face for face in old if (to_world @ face.calc_center_median()).x * side > 0]
        ring = min(height(v) for face in faces for v in face.verts if height(v) >= edge)

        def across(z):
            section = leg_section(faces, to_world, z)
            least, most = (Vector([f(p[k] for p in section) for k in range(2)]) for f in (min, max))
            return (least + most) / 2, (most - least) / 2

        trousers = across(ring - .003)
        # the leg at the tops of the boots and halfway up, which give the stocking's top, as wide as the leg was
        (c0, r0), (c1, r1) = across(low + .005), across((low + edge) / 2)
        top = c0 + (c1 - c0) * 2, (r0 + (r1 - r0) * 2) * narrow
        rim = [to_world @ v.co for face in bm.faces if face.material_index == boots
               and (to_world @ face.calc_center_median()).x * side > 0 for v in face.verts]
        rim = [p.to_2d() for p in rim if p.z > max(p.z for p in rim) - .005]
        least, most = (Vector([f(p[k] for p in rim) for k in range(2)]) for f in (min, max))
        bottom = (least + most) / 2, (most - least) / 2 * fill
        stocking = lambda z: (bottom[0] + (top[0] - bottom[0]) * (z - low) / (edge - low),
                              (bottom[1] + (top[1] - bottom[1]) * max(z - low, 0) / (edge - low)) * (tuck if z < low else 1))
        middle, reach = stocking(edge)
        under = edge - fold - .006
        heights = [(ring + .01, trousers[0], trousers[1] * .97), (ring - .002, *trousers),
                   ((ring + edge) / 2, trousers[0], trousers[1] * .97), (edge + .003, middle, reach * gather),
                   (edge - .002, middle, reach * cuff), (edge - fold, stocking(edge - fold)[0], reach * cuff)]
        heights += [(z, *stocking(max(z, low))) for z in
                    (under - (under - (low - depth)) * i / rings for i in range(rings + 1))]
        triangles = [loops for loops in bm.calc_loop_triangles() if loops[0].face in faces]
        corners = [[to_world @ loop.vert.co for loop in loops] for loops in triangles]
        nearest = BVHTree.FromPolygons([p for points in corners for p in points],
                                       [[3 * k, 3 * k + 1, 3 * k + 2] for k in range(len(triangles))])
        tube = []
        for z, middle, reach in heights:
            circle = []
            for j in range(around):
                angle = 2 * math.pi * j / around
                at = Vector((middle.x + reach.x * math.cos(angle), middle.y + reach.y * math.sin(angle), z))
                v = bm.verts.new(to_mesh @ at)
                *_, k, _ = nearest.find_nearest(at)
                share = poly_3d_calc(corners[k], closest_point_on_tri(at, *corners[k]))
                for loop, part in zip(triangles[k], share):
                    for group, weight in loop.vert[weights].items():
                        v[weights][group] = v[weights].get(group, 0) + weight * part
                if z <= low:
                    # in the boot, moved as its top, by the shin alone, so that it stays within it
                    v[weights].clear()
                    v[weights][shins[side]] = 1
                circle.append(v)
            tube.append(circle)
        left, bottom, right, top = box
        laid = lambda round_, down: Vector((left + (right - left) * round_, top - (top - bottom) * down))
        down = [(heights[0][0] - z) / (heights[0][0] - heights[-1][0]) for z, *_ in heights]
        for i, (upper, lower) in enumerate(zip(tube, tube[1:])):
            for j in range(around):
                face = bm.faces.new([upper[j], upper[(j + 1) % around], lower[(j + 1) % around], lower[j]][::side])
                face.material_index, face.smooth = faces[0].material_index, True
                spots = [laid(j / around, down[i]), laid((j + 1) / around, down[i]),
                         laid((j + 1) / around, down[i + 1]), laid(j / around, down[i + 1])][::side]
                for loop, spot in zip(face.loops, spots):
                    loop[uv].uv = spot
                made.append(face)
    bmesh.ops.delete(bm, geom=old, context='FACES_ONLY')
    return made


def line_boots(bm, mesh, material, deep=.02, snug=.98):
    """
    Inside Blender: the openings of the boots of `bm`, its faces of `material`, which showed through to what was behind
    them in the gap round the stocking (owner, 2026-12-02), closed by a rim of leather in to the stocking, `snug` as
    far out as it is, and lined `deep` metres down inside, so that their tops show a clean edge. Each new corner moved
    by the bones and painted as the corner of the opening it comes from.
    """
    from mathutils import Vector
    to_world, to_mesh = mesh.matrix_world, mesh.matrix_world.inverted()
    uv = bm.loops.layers.uv.active
    boot = {face for face in bm.faces if face.material_index == material}
    for side in (1, -1):
        on_side = lambda face: (to_world @ face.calc_center_median()).x * side > 0
        mine = {face for face in boot if on_side(face)}
        top = max((to_world @ v.co).z for face in mine for v in face.verts)
        opening = [edge for face in mine for edge in face.edges if sum(other in boot for other in edge.link_faces) == 1
                   and all((to_world @ v.co).z > top - .005 for v in edge.verts)]
        section = leg_section([face for face in bm.faces if face not in boot and on_side(face)], to_world, top - .002)
        middle = sum((p.to_2d() for p in section), Vector((0, 0))) / len(section)
        # how far out the stocking is the way of `way`, by the point of its section nearest that way
        reach = lambda way: (max(section, key=lambda p: (p.to_2d() - middle).normalized().dot(way)).to_2d() - middle).length
        lining = {}
        for v in {v for edge in opening for v in edge.verts}:
            at = to_world @ v.co
            out = at.to_2d() - middle
            inner = (middle + out.normalized() * min(reach(out.normalized()) * snug, out.length - .002)).to_3d()
            inner.z = at.z
            lining[v] = [bm.verts.new(to_mesh @ inner, v), bm.verts.new(to_mesh @ (inner - Vector((0, 0, deep))), v)]
        for edge in opening:
            face = next(other for other in edge.link_faces if other in boot)
            loop = next(loop for loop in face.loops if loop.edge == edge)
            a, b = loop.vert, loop.link_loop_next.vert
            painted = {loop.vert: loop[uv].uv.copy() for loop in face.loops}
            inward = (middle - (to_world @ a.co).to_2d()).to_3d()
            # the rim facing up and the lining in, whichever way his faces turn
            for corners, facing in (([b, a, lining[a][0], lining[b][0]], Vector((0, 0, 1))),
                                    ([lining[b][0], lining[a][0], lining[a][1], lining[b][1]], inward)):
                made = bm.faces.new(corners, face)
                made.normal_update()
                if (to_world.to_3x3() @ made.normal).dot(facing) < 0:
                    made.normal_flip()
                for corner in made.loops:
                    corner[uv].uv = painted[next(end for end in (a, b) if corner.vert in (end, *lining[end]))]


def shade_smooth(mesh, faces):
    """Inside Blender: the faces of `mesh` numbered `faces` shaded smooth, whatever normals it was given."""
    data = mesh.data
    normals = [corner.vector.copy() for corner in data.corner_normals]
    for face in faces:
        for loop in data.polygons[face].loop_indices:
            normals[loop] = data.vertices[data.loops[loop].vertex_index].normal.copy()
    data.normals_split_custom_set(normals)


def leg_section(faces, to_world, z):
    """Inside Blender: where the edges of `faces`, a leg, cross the height `z`, as points of the world."""
    edges = {edge for face in faces for edge in face.edges}
    ends = [[to_world @ v.co for v in edge.verts] for edge in edges]
    return [a + (b - a) * (z - a.z) / (b.z - a.z) for a, b in ends if min(a.z, b.z) < z <= max(a.z, b.z)]


def fit_shaft(points, opening, section, ankle, top, room):
    """
    The shaft of a boot of `points`, what of it is above the `ankle`, drawn up to `top` metres and round the leg whose
    `section` is at that height, the more the higher it is: at its top, all round, `room` times as far from the middle
    of the leg as the leg is that way; the corners of its `opening` all at its top, so that its edge is straight
    (owner, 2026-12-02). How far up the shaft each point is, from nothing at the ankle to all at its top.
    """
    from mathutils import Vector
    shaft_top = max(p.z for p in points.values())
    cuff = [p for p in points.values() if p.z > shaft_top - .015]
    middle = sum((p.to_2d() for p in cuff), Vector((0, 0))) / len(cuff)
    leg = sum((p.to_2d() for p in section), Vector((0, 0))) / len(section)
    # how far out the leg is the way of `way`, by the point of its section nearest that way
    reach = lambda way: (max(section, key=lambda p: (p.to_2d() - leg).normalized().dot(way)).to_2d() - leg).length
    shares = {}
    for v, p in points.items():
        up = shares[v] = 1 if v in opening and p.z > ankle else min(max((p.z - ankle) / (shaft_top - ankle), 0), 1)
        if up:
            out = p.to_2d() - middle
            way = out.normalized()
            p.xy = middle + (leg - middle) * up + way * (out.length + (room * reach(way) - out.length) * up)
            p.z = ankle + (top - ankle) * up
    return shares


def thicken_arms(bm, mesh, armature, more, wrist=.25):
    """
    Inside Blender: the arms of `bm` drawn away from the line of their bones by `more` of their distance from it, as
    much as the upper arm and forearm bones move each point, so that the shoulder and armpit join the body without a
    step; fading to nothing over the last `wrist` of the forearm, so that her hands, and the rifle in them, stay as
    they are.
    """
    from mathutils.geometry import intersect_point_line
    weights = bm.verts.layers.deform.active
    groups = {g.name.split(':')[-1]: g.index for g in mesh.vertex_groups}
    to_mesh = mesh.matrix_world.inverted() @ armature.matrix_world
    for side in ('Left', 'Right'):
        upper, fore = [next(b for b in armature.data.bones if b.name.endswith(f'{side}{name}'))
                       for name in ('Arm', 'ForeArm')]
        shoulder, elbow, hand = (to_mesh @ point for point in (upper.head_local, fore.head_local, fore.tail_local))
        arm = [groups[next(name for name in groups if name.endswith(f'{side}{part}'))] for part in ('Arm', 'ForeArm')]
        for v in bm.verts:
            moved = sum(v[weights].get(group, 0) for group in arm)
            if not moved:
                continue
            # the nearest point of the line of the arm, upper arm or forearm
            on, share = intersect_point_line(v.co, shoulder, elbow)
            fade = 1
            if share > 1:
                on, share = intersect_point_line(v.co, elbow, hand)
                fade = min(max((1 - share) / wrist, 0), 1)
            v.co = on + (v.co - on) * (1 + more * min(moved, 1) * fade)


def broaden_chest(bm, mesh, armature, more):
    """
    Inside Blender: the chest and shoulders of `bm` drawn away from the line of the spine, across and front to back but
    not up, by `more` of their distance from it, as much as the upper spine and shoulder bones move each point; the
    lowest spine bone half as much, so that the waist joins the hips without a step; her neck and head as they are.
    """
    from mathutils.geometry import intersect_point_line
    weights = bm.verts.layers.deform.active
    group = lambda part: next(g.index for g in mesh.vertex_groups if g.name.endswith(part))
    shares = {group(part): share for part, share in (('Spine', .5), ('Spine1', 1), ('Spine2', 1), ('LeftShoulder', 1),
                                                    ('RightShoulder', 1))}
    bone = lambda name: armature.matrix_world @ next(b for b in armature.data.bones if b.name.endswith(name)).head_local
    low, high = bone('Spine'), bone('Neck')
    to_world, to_mesh = mesh.matrix_world, mesh.matrix_world.inverted()
    for v in bm.verts:
        moved = min(sum(v[weights].get(g, 0) * share for g, share in shares.items()), 1)
        if not moved:
            continue
        # across and front to back in the world, where z is up
        at = to_world @ v.co
        on, _ = intersect_point_line(at, low, high)
        at.x, at.y = on.x + (at.x - on.x) * (1 + more * moved), on.y + (at.y - on.y) * (1 + more * moved)
        v.co = to_mesh @ at


def blender_dump(model, out):
    """Inside Blender: the colour textures of `model` and its faces.json into `out`."""
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.fbx(filepath=model)
    mesh = next(o for o in bpy.context.scene.objects if o.type == 'MESH')
    for i, slot in enumerate(mesh.material_slots):
        for node in slot.material.node_tree.nodes:
            if node.type == 'TEX_IMAGE' and node.image and any(l.to_socket.name == 'Base Color' for l in node.outputs[0].links):
                node.image.filepath_raw = os.path.join(out, f'{i}.png')
                node.image.file_format = 'PNG'
                node.image.save()
    groups = {g.index: g.name.split(':')[-1] for g in mesh.vertex_groups}
    uv = mesh.data.uv_layers.active.data
    # how high each corner stands, and her waist: the top of what her hips move most, as PartisanWomen.js finds it
    at = [mesh.matrix_world @ v.co for v in mesh.data.vertices]
    up = [p.z for p in at]
    hips = next(g.index for g in mesh.vertex_groups if g.name.endswith('Hips'))
    waist = max(up[v.index] for v in mesh.data.vertices if any(g.group == hips and g.weight > .5 for g in v.groups))
    faces = []
    for polygon in mesh.data.polygons:
        weights = {}
        for v in polygon.vertices:
            for g in mesh.data.vertices[v].groups:
                weights[g.group] = weights.get(g.group, 0) + g.weight
        bone = groups.get(max(weights, key=weights.get), '') if weights else ''
        faces.append({'m': polygon.material_index, 'r': part_of(bone),
                      'uv': [list(uv[i].uv) for i in polygon.loop_indices],
                      **{axis: [at[mesh.data.loops[i].vertex_index][k] for i in polygon.loop_indices]
                         for k, axis in enumerate('xyz')}})
    # how high her knee and ankle are, where TRIM's `hem` ends her trousers
    armature = next(o for o in bpy.context.scene.objects if o.type == 'ARMATURE')
    shin = next(b for b in armature.data.bones if b.name.endswith('LeftLeg'))
    knee, ankle = ((armature.matrix_world @ point).z for point in (shin.head_local, shin.tail_local))
    json.dump({'faces': faces, 'waist': waist, 'height': max(up) - min(up), 'knee': knee, 'ankle': ankle},
              open(os.path.join(out, 'faces.json'), 'w'))


def part_of(bone):
    """The part of the body a Mixamo bone moves."""
    for key, part in (('Head', 'head'), ('Neck', 'neck'), ('Eye', 'head'), ('Hand', 'hand'), ('Foot', 'foot'),
                      ('Toe', 'foot'), ('UpLeg', 'leg'), ('Leg', 'leg'), ('Hips', 'hips'), ('ForeArm', 'forearm'),
                      ('Arm', 'arm'), ('Shoulder', 'upper'), ('Spine', 'upper')):
        if key in bone:
            return part
    return 'other'


if '--' in sys.argv:
    task, *args = sys.argv[sys.argv.index('--') + 1:]
    (blender_trim if task == 'trim' else blender_dump)(*args)
    sys.exit()

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from blender_tool import blender
# the colours of the clothes of 1942: linen, khaki, olive and dark wool
# the colours of the clothes of 1942: linen, grey, khaki and dark wool
LINEN, OLIVE = 0xcfc6ae, 0x66664a
CHARCOAL, BROWN, NAVY = 0x2f2f30, 0x3b3029, 0x2b3140
# the weave of Koča's wool uniform: a piece of its trousers on its texture, and so many pixels of it to the width of a
# figure's texture
WOOL = {'file': f'{SOLDIERS}/partisan/partisan-wool-uniform.webp', 'box': (220, 800, 340, 1040), 'width': 1254}
# the olive green of an army greatcoat, and the brown leather of a belt
GREATCOAT, LEATHER = 0x4f5236, 0x5a3c24
# the dark leather of a shoe, the brass of a cartridge and dried mud
SHOE, MUD = 0x2e231b, 0x5b4a36
# a grey-brown army wool blanket
BLANKET = 0x5f574a
# the grey steel of a buckle
STEEL = 0x77797a
# a white linen shirt and white wool stockings, as on docs/references/ww2-yu/partizanske-uniforme/uniforme5.jpg
WHITE_LINEN, WHITE_WOOL = 0xe4dccb, 0xe6e0cc
# the black leather of army boots, as on the same picture
BOOT = 0x24211e
# the colour of her own skin where the garment is
SKIN = 'skin'
SHIRT = ('upper', 'arm', 'forearm', 'neck')
TROUSERS = ('leg', 'hips')

# each model: the materials with clothes; its garments by the parts of the body; a garment told apart by its colour
# (`pick`); prints smoothed away (`smooth`, a median of that size) and the shade kept within `flat`; garments whose
# holes show skin (`mended`); a garment let down so many metres below the waist (`longer`); a belt round the waist, so
# many metres wide (`belt`); a garment only above the top of another, what is lower of it a third (`above`); a
# garment muddy, the more the lower (`mud`); garments on another material than the first (`on`), which also paints
# the faces of other materials that show the same picture (`with`); what is lower of a garment than where TRIM's `hem`
# ends it another (`below`); braces so many metres apart and wide, in a look with `straps` (`straps`); garments woven as Koča's wool, each as strongly (`grain`), on a texture made `grow` pixels
# wide for it; a garment picked by its colour on her hands only so many metres beyond her forearms (`cuff`); and its
# looks
MODELS = {
    'woman-rebecca': {
        'materials': [0],
        'garments': {'armour': ('upper', 'hips'), 'shirt': SHIRT, 'trousers': TROUSERS, 'gloves': ('hand',),
                     'shoes': ('foot',)},
        # the model's body armour is her torso itself, with nothing under it: it is her shirt, its plates, straps and
        # letters smoothed away into the cloth, as is the badge on her sleeve; her gloves, only painted on her hands,
        # become her skin
        'pick': {'armour': lambda h, s, v: (s < .2) & (v > .45), 'gloves': lambda h, s, v: v < .3},
        # her jeans plain navy wool, mended, their fades and seams softened, their folds kept; her sneakers dark leather
        # army boots (owner, 2026-12-02)
        'mended': ('trousers',),
        'smooth': {'armour': 15, 'shirt': 11, 'gloves': 5, 'trousers': 5, 'shoes': 5},
        'flat': {'armour': (.82, 1.1), 'shirt': (.8, 1.15), 'gloves': (.85, 1.1), 'trousers': (.65, 1.3), 'shoes': (.5, 1.2)},
        'grain': {'trousers': 2},
        'looks': {
            # with brown leather braces (owner, 2026-12-02)
            'braon-pantalone': {'shirt': OLIVE, 'armour': OLIVE, 'trousers': BROWN, 'gloves': SKIN, 'shoes': SHOE,
                                'straps': LEATHER},
        },
        'straps': (.18, .035),
        # a leather belt, for her grenades (owner, 2026-12-02)
        'belt': .04,
    },
    'woman-jacket': {
        'materials': [2], 'size': 1024,
        'garments': {'jacket': SHIRT, 'trousers': ('leg',), 'buckle': ('hips',), 'belt': ('hips',), 'waist': ('hips',),
                     'shoes': ('foot',)},
        # her studded belt, by its place on the texture, a plain army leather one, its buckle steel (owner, 2026-12-02)
        'pick': {'buckle': lambda h, s, v: placed(v, (.46, 0, .55, .075)),
                 'belt': lambda h, s, v: placed(v, (0, .915, .45, 1))},
        # her torn jeans plain dark wool trousers, mended, their fades, seams and tears softened, their folds kept; an
        # olive jacket, and her waist above her belt, the hem of her jacket and her shirt under it, of its cloth, as no
        # jacket was worn so short then; her sneakers muddy dark leather army boots (owner, 2026-12-02)
        'mended': ('trousers', 'waist'), 'above': {'waist': ('belt', 'trousers')}, 'mud': {'shoes': .8},
        'smooth': {'jacket': 9, 'trousers': 5, 'shoes': 5, 'belt': 9},
        'flat': {'jacket': (.7, 1.2), 'trousers': (.65, 1.3), 'waist': (.6, 1.05), 'shoes': (.5, 1.2), 'belt': (.8, 1.15)},
        'grain': {'trousers': 2},
        'looks': {
            'maslinasti-sako': {'jacket': GREATCOAT, 'trousers': CHARCOAL, 'waist': GREATCOAT, 'shoes': SHOE, 'belt': LEATHER,
                                'buckle': STEEL},
            'braon-pantalone': {'jacket': GREATCOAT, 'trousers': BROWN, 'waist': GREATCOAT, 'shoes': SHOE, 'belt': LEATHER,
                                'buckle': STEEL},
        },
    },
    # rigged as she was downloaded: a man's white shirt, her jeans dark wool; each told apart by its colour, as her
    # shirt hangs over her hips and its cuffs over her hands, and her jeans over her shoes
    'woman-shirt': {
        'materials': [0],
        'garments': {'shirt': SHIRT + ('hips', 'hand'), 'trousers': TROUSERS + ('foot',)},
        'pick': {'shirt': lambda h, s, v: (s < .2) & (v > .55),
                 'trousers': lambda h, s, v: (h > .45) & (h < .75) & (s > .1)},
        # her cuffs, not her fingers, whose pale skin passed for white cloth (owner, 2026-12-02)
        'cuff': .044,
        # her army shirt of rough wool cloth (owner, 2026-12-02)
        'grain': {'shirt': 1.5},
        'looks': {
            'vojnicka': {'shirt': OLIVE, 'trousers': BROWN},
        },
    },
    # rigged as she was downloaded but for her ID card: her suit, jacket and trousers of one cloth, in the olive of an
    # army greatcoat (owner, 2026-12-02)
    'woman-suit': {
        # her shoes are a material of their own; her chest, under her jacket, on the material of her face, but painted
        # on the texture of her shoes, which is the same picture; and the black top between her lapels on a material of
        # its own, painted on her suit's texture, which it shows
        'materials': [4, 2], 'on': {'shoes': 2, 'shirt': 2}, 'with': {2: (5,), 4: (11,)},
        # her brown suit is as warm as skin, and her skin is on other materials: all of it is cloth
        # her trousers apart from her jacket, to be of another colour (owner, 2026-12-02)
        # the sides of her jacket, by their place on its part of the texture, whichever bones move them, as her hands
        # hang by them in her rest pose
        # her shoes dark army leather (owner, 2026-12-02), Sava's boots, their tops moved by her shins
        # a white linen shirt under her jacket and white wool stockings under her breeches, as the partisan woman of
        # docs/references/ww2-yu/partizanske-uniforme/uniforme5.jpg (owner, 2026-12-02)
        # her cuffs, which her hands move, of her jacket too, not her skin's colour (owner, 2026-12-02)
        'garments': {'trousers': ('leg', 'hips', 'foot'), 'suit': SHIRT + TROUSERS + ('hand',),
                     'sides': SHIRT + TROUSERS + ('hand',), 'shoes': ('foot', 'leg'), 'shirt': ('upper',),
                     'top': ('upper',)},
        'below': {'stockings': 'trousers'},
        'mended': ('suit', 'shoes', 'shirt'), 'smooth': {'shoes': 5, 'shirt': 9, 'top': 9},
        # her stockings plain wool, laid out on a part of the texture that shows nothing of hers
        'flat': {'shoes': (.5, 1.2), 'shirt': (.85, 1.1), 'stockings': (.95, 1.05)},
        # her trousers by their place on the texture, as the skirt of her jacket hangs on her legs too, and where her
        # round stockings are laid out, which are of her trousers below their hem
        'pick': {'trousers': lambda h, s, v: placed(v, (.5, .76, .92, 1))
                 | placed(v, laid_out(TRIM['woman-suit']['stockings'])),
                 'sides': lambda h, s, v: placed(v, (0, 0, 1, .615)),
                 'top': lambda h, s, v: placed(v, (.77, .65, .85, .73))},
        # rough wool, not smooth cloth (owner, 2026-12-02)
        'grain': {'suit': .9, 'trousers': .9, 'stockings': 1.5, 'shirt': .6}, 'grow': 1024,
        'looks': {
            'braon-pantalone': {'suit': GREATCOAT, 'trousers': BROWN, 'sides': GREATCOAT, 'shoes': BOOT, 'shirt': WHITE_LINEN,
                                'top': WHITE_LINEN, 'stockings': WHITE_WOOL},
            'teget-pantalone': {'suit': GREATCOAT, 'trousers': NAVY, 'sides': GREATCOAT, 'shoes': BOOT, 'shirt': WHITE_LINEN,
                                'top': WHITE_LINEN, 'stockings': WHITE_WOOL},
        },
    },
    # rigged as she was downloaded: her pink checked blouse, and the purple top under it, and her jeans plain cloth; the
    # blouse told apart from her skin by its hue, pinker than hers, and the top by its own, bluer; an army blouse over a
    # linen top (owner, 2026-12-02)
    'woman-blouse': {
        'materials': [0],
        'garments': {'top': SHIRT + ('hips',), 'shirt': SHIRT + ('hips',), 'trousers': TROUSERS, 'hem': ('foot',),
                     'shoes': ('foot',), 'bands': ('forearm',)},
        'pick': {'top': lambda h, s, v: (h > .82) & (h < .9) & (s > .3),
                 'shirt': lambda h, s, v: ((h > .9) | (h < .025)) & (s > .2),
                 # the hems of her jeans over her shoes, by their blue
                 'hem': lambda h, s, v: (h > .5) & (h < .72) & (s > .12),
                 # the striped bands round her wrists, purple, yellow and white
                 'bands': lambda h, s, v: ((h > .65) & (h < .85) & (s > .25)) | ((h > .12) & (h < .2) & (s > .4))
                 | ((s < .12) & (v > .8))},
        # her blouse let down over the waistband of her jeans, no further, its edge level (owner, 2026-12-02)
        'longer': ('shirt', .045),
        # her jeans plain wool: their fades, seams and tears softened, their folds kept, and woven as wool; her sneakers
        # dark leather shoes, as there were none in 1942 (owner, 2026-12-02)
        'smooth': {'shirt': 7, 'top': 7, 'trousers': 5, 'hem': 5, 'shoes': 5, 'tail': 25},
        # the bands round her wrists her skin, as they are modern (owner, 2026-12-02)
        'flat': {'trousers': (.65, 1.3), 'hem': (.65, 1.3), 'shoes': (.5, 1.2), 'bands': (.95, 1.05), 'tail': (.92, 1.06)},
        'mended': ('trousers',),
        'grain': {'trousers': 2, 'hem': 2},
        'looks': {
            'vojnicka': {'top': LINEN, 'shirt': OLIVE, 'trousers': BROWN, 'hem': BROWN, 'shoes': SHOE, 'bands': SKIN},
        },
    },
    # his hoodie an olive army blouse: its body painted over the pale drawstrings, which pass for skin, and let down to
    # a level hem; its sleeves rolled up, his forearms bare; his jeans brown wool, his shoes dark leather; the blue mat
    # rolled on his pack a grey-brown army blanket, told apart by its blue
    'winston': {
        'materials': [3, 0], 'on': {'roll': 0},
        'garments': {'blouse': ('upper',), 'sleeves': ('arm', 'forearm', 'neck'), 'trousers': TROUSERS,
                     'shoes': ('foot',), 'roll': ('upper', 'hips', 'arm')},
        'pick': {'roll': lambda h, s, v: (h > .5) & (h < .7) & (s > .15)},
        'mended': ('blouse', 'trousers'), 'longer': ('blouse', .06),
        'smooth': {'blouse': 11, 'sleeves': 11, 'trousers': 5, 'shoes': 5, 'roll': 7, 'tail': 25},
        'flat': {'blouse': (.75, 1.2), 'sleeves': (.75, 1.2), 'trousers': (.65, 1.3), 'shoes': (.5, 1.2),
                 'roll': (.75, 1.2), 'tail': (.85, 1.1)},
        'grain': {'blouse': 1.5, 'sleeves': 1.5, 'tail': 1.5, 'trousers': 2, 'roll': 2},
        'looks': {
            'maslinasta-bluza': {'blouse': GREATCOAT, 'sleeves': GREATCOAT, 'trousers': BROWN, 'shoes': SHOE,
                                 'roll': BLANKET},
        },
    },
}


def laid_out(box):
    """A `box` of UV coordinates, left, bottom, right and top, as `placed` takes it: left, top, right and bottom."""
    left, bottom, right, top = box
    return left, 1 - top, right, 1 - bottom


def placed(a, box):
    """Where on a texture, as `a` of its pixels, the `box` of it is: left, top, right and bottom, as shares of it."""
    rows, columns = a.shape
    y, x = np.mgrid[:rows, :columns]
    left, top, right, bottom = box
    return (x >= left * columns) & (x < right * columns) & (y >= top * rows) & (y < bottom * rows)


def polygons(face, size):
    """
    The face on its texture of `size`, moved whole from another tile of the repeating texture, and again a tile over
    where it runs off its edge, as a face across the seam of a texture shows both its sides.
    """
    w, h = size
    du, dv = (math.floor(min(point[i] for point in face['uv'])) for i in (0, 1))
    points = [((u - du) * w, (1 - (v - dv)) * h) for u, v in face['uv']]
    right, top = max(x for x, _ in points) > w, min(y for _, y in points) < 0
    for sx in (0, -w) if right else (0,):
        for sy in (0, h) if top else (0,):
            yield [(x + sx, y + sy) for x, y in points]


def part_masks(faces, material, size):
    """Each part of the body on the texture of `material`, as a boolean array, a little grown over the seams."""
    out = {}
    for face in faces:
        if face['m'] == material:
            for points in polygons(face, size):
                ImageDraw.Draw(out.setdefault(face['r'], Image.new('L', size, 0))).polygon(points, fill=255)
    return {part: np.asarray(mask.filter(ImageFilter.MaxFilter(5))) > 127 for part, mask in out.items()}


def picked_faces(faces, material, size, parts, chosen, share=.35, keep=lambda face: True):
    """
    The faces of `material` on `parts` that it `keep`s whose pixels are more than `share` `chosen`, as a boolean
    array.
    """
    out = Image.new('L', size, 0)
    draw = ImageDraw.Draw(out)
    for face in faces:
        if face['m'] != material or face['r'] not in parts or not keep(face):
            continue
        copies, hits, count = list(polygons(face, size)), 0, 0
        for points in copies:
            x0, y0 = max(0, int(min(x for x, _ in points))), max(0, int(min(y for _, y in points)))
            x1, y1 = min(size[0], int(max(x for x, _ in points)) + 1), min(size[1], int(max(y for _, y in points)) + 1)
            if x1 <= x0 or y1 <= y0:
                continue
            piece = Image.new('L', (x1 - x0, y1 - y0), 0)
            ImageDraw.Draw(piece).polygon([(x - x0, y - y0) for x, y in points], fill=255)
            inside = np.asarray(piece) > 127
            hits += chosen[y0:y1, x0:x1][inside].sum()
            count += inside.sum()
        if count and hits / count > share:
            for points in copies:
                draw.polygon(points, fill=255)
    return np.asarray(out.filter(ImageFilter.MaxFilter(5))) > 127


def heights(faces, material, size, parts, axis='z'):
    """
    How high on the figure each pixel of `material` on `parts` stands, from its face's corners, or how far along
    another `axis`, x to her left, y to her back; NaN elsewhere.
    """
    out = np.full((size[1], size[0]), np.nan)
    for face in faces:
        if face['m'] != material or face['r'] not in parts:
            continue
        for points in polygons(face, size):
            corners(out, face, points, axis, size)
    return out


def corners(out, face, points, axis, size):
    """Sets the pixels of `out` that the face at `points` covers to its `axis` there, from its corners'."""
    for k in range(1, len(points) - 1):
        (ax, ay), (bx, by), (cx, cy) = points[0], points[k], points[k + 1]
        za, zb, zc = face[axis][0], face[axis][k], face[axis][k + 1]
        x0, y0 = max(0, int(min(ax, bx, cx))), max(0, int(min(ay, by, cy)))
        x1, y1 = min(size[0], int(max(ax, bx, cx)) + 2), min(size[1], int(max(ay, by, cy)) + 2)
        area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay)
        if x1 <= x0 or y1 <= y0 or abs(area) < 1e-9:
            continue
        x, y = np.meshgrid(np.arange(x0, x1) + .5, np.arange(y0, y1) + .5)
        wb = ((x - ax) * (cy - ay) - (cx - ax) * (y - ay)) / area
        wc = ((bx - ax) * (y - ay) - (x - ax) * (by - ay)) / area
        wa = 1 - wb - wc
        # a pixel on the seam counts too, so the belt has no gaps
        inside = (wa > -.02) & (wb > -.02) & (wc > -.02)
        out[y0:y1, x0:x1][inside] = (wa * za + wb * zb + wc * zc)[inside]


def weave(size, strength):
    """The light and shade of Koča's wool, about 1, `strength` times as strong, over a texture of `size` at his scale."""
    piece = Image.open(WOOL['file']).convert('L').crop(WOOL['box'])
    piece = piece.resize([round(n * size[0] / WOOL['width']) for n in piece.size], Image.LANCZOS)
    # mirrored, so that the repeats meet without a seam
    tile = Image.new('L', (piece.width * 2, piece.height * 2))
    for flip, at in ((piece, (0, 0)), (piece.transpose(Image.FLIP_LEFT_RIGHT), (piece.width, 0)),
                     (piece.transpose(Image.FLIP_TOP_BOTTOM), (0, piece.height)),
                     (piece.transpose(Image.ROTATE_180), (piece.width, piece.height))):
        tile.paste(flip, at)
    a = np.asarray(tile, float)
    # only its fine grain, not its folds and blotches, which would show where it repeats
    fine = a / np.maximum(np.asarray(tile.filter(ImageFilter.GaussianBlur(2)), float), 1)
    reps = (size[1] // fine.shape[0] + 1, size[0] // fine.shape[1] + 1)
    return 1 + (np.tile(fine, reps)[:size[1], :size[0]] - 1) * strength


def hsv(a):
    top, bottom = a.max(2), a.min(2)
    spread = np.maximum(top - bottom, 1e-6)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    hue = np.where(top == r, ((g - b) / spread) % 6, np.where(top == g, (b - r) / spread + 2, (r - g) / spread + 4)) / 6
    return hue, np.where(top > 0, (top - bottom) / np.maximum(top, 1e-6), 0), top


def rgb(color):
    return np.array([(color >> 16) & 255, (color >> 8) & 255, color & 255], float) / 255


def within_cuff(faces, cuff):
    """
    Whether a face is not on her hands, or on them no more than `cuff` metres farther out than her forearms reach,
    sideways, as her arms are spread in her rest pose: her cuffs, not her fingers.
    """
    reach = max(abs(x) for face in faces if face['r'] == 'forearm' for x in face['x'])
    return lambda face: face['r'] != 'hand' or abs(sum(face['x']) / len(face['x'])) <= reach + cuff


def recolor(name, spec, source):
    figure = json.load(open(f'{source}/faces.json'))
    for material in spec['materials']:
        shared = spec.get('with', {}).get(material, ())
        faces = [{**face, 'm': material} if face['m'] in shared else face for face in figure['faces']]
        img = Image.open(f'{source}/{material}.png').convert('RGB')
        if spec.get('size') and img.width > spec['size']:
            img = img.resize((spec['size'], spec['size']), Image.LANCZOS)
        if spec.get('grow') and img.width < spec['grow']:
            img = img.resize((spec['grow'], spec['grow']), Image.LANCZOS)
        a = np.asarray(img, float) / 255
        h, s, v = hsv(a)
        lum = a @ [.299, .587, .114]
        parts = part_masks(faces, material, img.size)
        skin = (h < .11) & (s > .18) & (s < .75) & (v > .3)
        claimed = skin.copy()
        worn = np.zeros_like(skin)
        garments, skin_of = {}, {}
        for garment, on in spec['garments'].items():
            if spec.get('on', {}).get(garment, spec['materials'][0]) != material:
                continue
            pick = spec.get('pick', {}).get(garment)
            if pick is None:
                area = np.zeros(lum.shape, bool)
                for part in on:
                    area |= parts.get(part, False)
                # a mended garment is painted over the skin in its holes, but not over the garments before it, whatever
                # their colour, as a darker check can pass for skin
                area &= ~worn if garment in spec.get('mended', ()) else ~claimed
            else:
                # a garment of its own colour has no skin on it, so its prints, of any colour, are its own
                area = picked_faces(faces, material, img.size, on, pick(h, s, v),
                                    keep=within_cuff(faces, spec['cuff']) if spec.get('cuff') else lambda face: True)
            claimed |= area
            worn |= area
            if area.any():
                garments[garment] = area
                bare = skin & ~area & np.logical_or.reduce([parts.get(part, np.zeros_like(skin)) for part in on])
                if bare.any():
                    skin_of[garment] = np.median(a[bare], axis=0)
        for garment, (edge, below) in spec.get('above', {}).items():
            # a garment only above the top of another, what is lower of it another garment's
            up = heights(faces, material, img.size, spec['garments'][garment])
            low = garments[garment] & ~(up > np.nanmax(up[garments[edge]]))
            garments[garment] = garments[garment] & ~low
            garments[below] = garments[below] | low
        for garment, over in spec.get('below', {}).items():
            if over not in garments:
                continue
            up = heights(faces, material, img.size, spec['garments'][over])
            edge = figure['knee'] - TRIM[name]['hem'] * (figure['knee'] - figure['ankle'])
            garments[garment] = garments[over] & (up < edge)
            garments[over] = garments[over] & ~garments[garment]
        # on the material that shows the garment let down
        longer = spec.get('longer') if spec.get('longer', ('',))[0] in garments else None
        if longer:
            # a garment let down over the hips, so many metres below the waist, along the figure as it stands: what
            # was there before is cloth of its own (`tail`), coloured as that garment, whatever it showed
            garment, below = longer
            up = heights(faces, material, img.size, TROUSERS)
            # all of the hips there, brown patches that pass for skin too, as no skin shows under a garment let down
            down = (up > figure['waist'] - below * figure['height'] / 1.68) & ~garments.get(garment, False)
            for other in garments:
                garments[other] = garments[other] & ~down
            garments['tail'] = down
        for look, colors in spec['looks'].items():
            out = a.copy()
            if longer:
                colors = {**colors, 'tail': colors[longer[0]]}
            for garment, area in garments.items():
                shade = lum
                if garment in spec.get('smooth', {}):
                    smoothed = Image.fromarray((lum * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(spec['smooth'][garment]))
                    shade = np.asarray(smoothed, float) / 255
                middle = np.median(shade[area])
                low, high = spec.get('flat', {}).get(garment, (0, 2.2))
                tone = np.clip((middle + (shade - middle) * .75) / max(middle, .05), low, high)
                color = skin_of[garment] if colors[garment] == SKIN else rgb(colors[garment])
                if garment in spec.get('grain', {}):
                    tone = tone * weave(img.size, spec['grain'][garment])
                out[area] = np.clip(color * tone[area][:, None], 0, 1)
            for garment, amount in spec.get('mud', {}).items():
                # mud in blotches, thickest at its foot and thinning upwards
                area = garments[garment]
                up = heights(faces, material, img.size, spec['garments'][garment])
                low, high = np.nanmin(up[area]), np.nanmax(up[area])
                rise = np.clip(np.nan_to_num((up - low) / (high - low), nan=1), 0, 1)
                rng = np.random.default_rng(1)
                blotch = Image.fromarray((rng.random(lum.shape) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))
                blotch = np.asarray(blotch, float) / 255
                blotch = np.clip((blotch - blotch.mean()) / max(blotch.std(), 1e-6) * .5 + .5, 0, 1)
                share = np.clip(amount * (1.3 - 1.6 * rise) * (.3 + 1.4 * blotch), 0, 1)[area][:, None]
                out[area] = out[area] * (1 - share) + rgb(MUD) * (.7 + .6 * lum[area, None]) * share
            if spec.get('belt'):
                # from her waist down, in the figure's own units for a woman of 1.68 m as in PartisanWomen.js
                width = spec['belt'] * figure['height'] / 1.68
                # round her trunk only, not her arms, which hang as low in her rest pose
                up = heights(faces, material, img.size, ('upper', 'hips', 'leg'))
                belt = (up <= figure['waist']) & (up > figure['waist'] - width)
                # none on a material with no trunk
                if belt.any():
                    out[belt] = np.clip(rgb(LEATHER) * (.85 + .3 * lum[belt] / max(np.median(lum[belt]), .05))[:, None], 0, 1)
            if 'straps' in colors:
                # braces from her waist over her shoulders, front and back, so many metres apart and wide
                apart, width = (n * figure['height'] / 1.68 for n in spec['straps'])
                up = heights(faces, material, img.size, SHIRT)
                side = heights(faces, material, img.size, SHIRT, 'x')
                middle = np.nanmedian(heights(faces, material, img.size, ('hips',), 'x'))
                off = np.abs(np.abs(side - middle) - apart / 2) / (width / 2)
                strap = (off < 1) & (up > figure['waist'] - width) & parts.get('upper', False)
                # its edges darker, as a strap's are
                tone = (.8 + .3 * lum / max(np.median(lum[strap]), .05)) * (1 - .35 * off ** 4)
                out[strap] = np.clip(rgb(colors['straps']) * tone[strap][:, None], 0, 1)
            Image.fromarray((out * 255).round().astype(np.uint8)).save(f'{SOLDIERS}/{name}/{look}-{material}.jpg', quality=90)
        print(name, material, sorted(garments))


def in_blender(*args):
    subprocess.run([blender(), '-b', '--factory-startup', '-P', os.path.abspath(__file__), '--', *args], check=True,
                   capture_output=True)


if __name__ == '__main__':
    downloads = sys.argv[sys.argv.index('--trim') + 1] if '--trim' in sys.argv else None
    only = sys.argv[sys.argv.index('--only') + 1] if '--only' in sys.argv else None
    for name, trim in TRIM.items() if downloads else ():
        if only and name != only:
            continue
        model = os.path.abspath(f'{SOLDIERS}/{name}/model.fbx')
        in_blender('trim', os.path.abspath(f'{downloads}/{name.removeprefix("woman-")}.fbx'), model, name)
        subprocess.run([sys.executable, '-B', os.path.join(os.path.dirname(__file__), 'fbx-patch.py'), model,
                        '--drop', 'TransparencyFactor', '--drop', 'TransparentColor',
                        '--set', 'SpecularColor=' + ','.join([str(trim['specular'])] * 3),
                        '--set', f'Shininess={trim["shininess"]}', '--set', f'ShininessExponent={trim["shininess"]}'],
                       check=True)
        if trim.get('smooth'):
            subprocess.run([sys.executable, '-B', os.path.join(os.path.dirname(__file__), 'smooth-normals.py'), model,
                            str(trim['smooth'])], check=True)
    for name, spec in MODELS.items():
        if only and name != only:
            continue
        with tempfile.TemporaryDirectory() as source:
            in_blender('dump', os.path.abspath(f'{SOLDIERS}/{name}/model.fbx'), source)
            recolor(name, spec, source)
