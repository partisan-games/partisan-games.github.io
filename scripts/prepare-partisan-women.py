"""
The partisan women (core3d/actor/derived/ww2/PartisanWomen.js) after the photograph of the women of the Fourth
Proletarian Brigade, 1942 (docs/references/ww2-yu/partizanke): their modern gear cut off, and their clothes recoloured
on each model's own texture, each garment keeping its folds and seams, the skin, hair and face as they are.

Usage, from the repository root:
  python -B scripts/prepare-partisan-women.py [--trim <folder of the Mixamo downloads>]
--trim first cuts each model's gear off its Mixamo download (`TRIM`, named as the model's folder without `woman-`) into
the model's folder. Blender (BLENDER, or the newest under Program Files) does it, as it reads each model's textures and,
for each face, its UV polygon and the bone that moves it most; a garment is the faces of its part of the body, without
the pixels of skin, or, for one told apart by its colour, the whole pieces of the cut that are mostly of that colour.
"""
import glob
import json
import math
import os
import subprocess
import sys
import tempfile

SOLDIERS = 'assets/models/character/soldier'

# each model's gear, cut off: loose pieces of its mesh by their place among them, largest first (holsters, pouches,
# a watch, a cap, buckles and studs); pieces bound to the bones as the skin under them (`bind`); its legs widened
# from the hips to the ankles by so much more of their thickness (`widen`); and its sheen, which
# Blender's export loses (`fbx-patch.py`): every woman's `DULL`, as her clothes are wool and linen, which do not shine
# as the Mixamo downloads did (owner, 2026-12-02)
DULL = {'specular': .12, 'shininess': 4}
TRIM = {
    # and the locks of hair that hung from under her cap over her face
    'woman-militia': {'pieces': [9, 10, 13, 14, 15, 16, 19, 22, 23, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38,
                                 39, 40, 41, 42, 43, 44],
                      # and her trouser legs wide (owner, 2026-12-02)
                      'widen': (.04, .3), **DULL},
    # and her trouser legs wide, as wool trousers were, not tight as jeans (owner, 2026-12-02)
    'woman-rebecca': {'pieces': [5, 6, 7, 12, 20, 21, 24, 25, 26, 27, 32, 33, 37], 'widen': (.04, .3), **DULL},
    # and the locks of hair that hung from under her cap over her face (owner, 2026-12-02)
    # and her trouser legs wide (owner, 2026-12-02)
    'woman-jacket': {'pieces': [25, 26, 27, 28, 33, 38, 39, 60, 61, 90, 91, 92, 93, 94, 95, 96], 'widen': (.04, .3),
                     **DULL},
    # her ID card on its clip
    # and her trouser legs wide (owner, 2026-12-02)
    'woman-suit': {'pieces': [95], 'widen': (.04, .3), **DULL},
    'woman-shirt': {'pieces': [], **DULL},
    # the red band round her forehead, showing her forehead under it; the bands round her wrists, which bridge her
    # forearms and hands, bound as the skin under them, as her left hand parted from its band when it bent and looked
    # cut (owner, 2026-12-02)
    'woman-blouse': {'pieces': [19], 'bind': [17, 18], **DULL},
    # the simple German rifleman (GermanLowpoly.js): nothing to cut off, but most of his faces turned inside out, so
    # that his inside showed and his outside did not; each is turned to face out of its own piece
    'german-lowpoly': {'pieces': [], 'outward': True, 'specular': .349, 'shininess': 9.849},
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
        widen_legs(bm, mesh, next(o for o in bpy.context.scene.objects if o.type == 'ARMATURE'), *spec['widen'])
    doomed = {i for n in spec['pieces'] for i in pieces[n]}
    bmesh.ops.delete(bm, geom=[bm.faces[i] for i in sorted(doomed)], context='FACES_ONLY')
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
    if spec.get('outward'):
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh.data)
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


def widen_legs(bm, mesh, armature, top, bottom, ankle=.12):
    """
    Inside Blender: the legs of `bm`, the points its thigh and shin bones move most, drawn away from the line of those
    bones, by `top` more of their distance from it at the hip, growing to `bottom` at the ankle and fading to nothing
    in the last `ankle` metres above it, where the trousers meet the boots.
    """
    from mathutils.geometry import intersect_point_line
    weights = bm.verts.layers.deform.active
    groups = {g.name.split(':')[-1]: g.index for g in mesh.vertex_groups}
    to_mesh = mesh.matrix_world.inverted() @ armature.matrix_world
    for side in ('Left', 'Right'):
        bones = [armature.data.bones[next(b.name for b in armature.data.bones if b.name.endswith(f'{side}{name}'))]
                 for name in ('UpLeg', 'Leg')]
        hip, knee, foot = (to_mesh @ point for point in (bones[0].head_local, bones[1].head_local, bones[1].tail_local))
        leg = [groups[next(name for name in groups if name.endswith(f'{side}{part}'))] for part in ('UpLeg', 'Leg')]
        for v in bm.verts:
            if sum(v[weights].get(group, 0) for group in leg) < .5:
                continue
            # the nearest point of the line of the leg, thigh or shin
            on, share = intersect_point_line(v.co, hip, knee)
            if share > 1:
                on, share = intersect_point_line(v.co, knee, foot)
                share = 1 + min(share, 1)
            t = max(share, 0) / 2
            fade = min(max((v.co.z - foot.z) / ankle, 0), 1)
            v.co = on + (v.co - on) * (1 + (top + (bottom - top) * t) * fade)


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
    json.dump({'faces': faces, 'waist': waist, 'height': max(up) - min(up)}, open(os.path.join(out, 'faces.json'), 'w'))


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
# the colours of the clothes of 1942: linen, khaki, olive and dark wool
# the colours of the clothes of 1942: linen, grey, khaki and dark wool
LINEN, KHAKI, OLIVE = 0xcfc6ae, 0xa39570, 0x66664a
CHARCOAL, BROWN, NAVY, BLACK = 0x2f2f30, 0x3b3029, 0x2b3140, 0x1c1c1d
# the weave of Koča's wool uniform: a piece of its trousers on its texture, and so many pixels of it to the width of a
# figure's texture
WOOL = {'file': f'{SOLDIERS}/partisan/partisan-wool-uniform.webp', 'box': (220, 800, 340, 1040), 'width': 1254}
# the olive green of an army greatcoat, and the brown leather of a belt
GREATCOAT, LEATHER = 0x4f5236, 0x5a3c24
# the dark leather of a shoe, the brass of a cartridge and dried mud
SHOE, MUD = 0x2e231b, 0x5b4a36
# the grey steel of a buckle
STEEL = 0x77797a
# the colour of her own skin where the garment is
SKIN = 'skin'
SHIRT = ('upper', 'arm', 'forearm', 'neck')
TROUSERS = ('leg', 'hips')

# each model: the materials with clothes; its garments by the parts of the body; a garment told apart by its colour
# (`pick`); prints smoothed away (`smooth`, a median of that size) and the shade kept within `flat`; garments whose
# holes show skin (`mended`); a garment let down so many metres below the waist (`longer`); a belt round the waist, so
# many metres wide (`belt`); a garment only above the top of another, what is lower of it a third (`above`); a
# garment muddy, the more the lower (`mud`); garments on another material than the first (`on`); braces so many metres apart and wide, in a look with `straps` (`straps`); garments woven as Koča's wool, each as strongly (`grain`), on a texture made `grow` pixels
# wide for it; and its looks
MODELS = {
    'woman-militia': {
        'materials': [0],
        # her shirt down to her belt, where her hips move it, by its place on the texture (owner, 2026-12-02)
        'garments': {'shirt': SHIRT, 'trousers': TROUSERS, 'waist': ('hips',)},
        'pick': {'waist': lambda h, s, v: placed(v, (0, .58, .32, 1))},
        'looks': {
            # an army shirt instead of her linen one (owner, 2026-12-02)
            'vojnicka': {'shirt': OLIVE, 'trousers': BROWN, 'waist': OLIVE},
            'kaki': {'shirt': KHAKI, 'trousers': CHARCOAL, 'waist': KHAKI},
        },
    },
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
            # both with brown leather braces (owner, 2026-12-02)
            'maslinasta': {'shirt': OLIVE, 'armour': OLIVE, 'trousers': NAVY, 'gloves': SKIN, 'shoes': SHOE, 'straps': LEATHER},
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
        # the grenades of BeltGrenade.js hang from it (owner, 2026-12-02)
        'belt': .04,
        # her army shirt of rough wool cloth (owner, 2026-12-02)
        'grain': {'shirt': 1.5},
        'looks': {
            'vojnicka': {'shirt': OLIVE, 'trousers': BROWN},
        },
    },
    # rigged as she was downloaded but for her ID card: her suit, jacket and trousers of one cloth, in the olive of an
    # army greatcoat (owner, 2026-12-02)
    'woman-suit': {
        # her shoes are a material of their own
        'materials': [4, 2], 'on': {'shoes': 2},
        # her brown suit is as warm as skin, and her skin is on other materials: all of it is cloth
        # her trousers apart from her jacket, to be of another colour (owner, 2026-12-02)
        # the sides of her jacket, by their place on its part of the texture, whichever bones move them, as her hands
        # hang by them in her rest pose
        # her shoes dark army leather (owner, 2026-12-02)
        'garments': {'trousers': ('leg', 'hips', 'foot'), 'suit': SHIRT + TROUSERS, 'sides': SHIRT + TROUSERS + ('hand',),
                     'shoes': ('foot',)},
        'mended': ('suit', 'shoes'), 'smooth': {'shoes': 5}, 'flat': {'shoes': (.5, 1.2)},
        # her trousers by their place on the texture, as the skirt of her jacket hangs on her legs too
        'pick': {'trousers': lambda h, s, v: placed(v, (.5, .76, .92, 1)), 'sides': lambda h, s, v: placed(v, (0, 0, 1, .615))},
        # rough wool, not smooth cloth (owner, 2026-12-02)
        'grain': {'suit': .9, 'trousers': .9}, 'grow': 1024,
        'looks': {
            'braon-pantalone': {'suit': GREATCOAT, 'trousers': BROWN, 'sides': GREATCOAT, 'shoes': SHOE},
            # a black jacket over army trousers (owner, 2026-12-02)
            'crni-sako': {'suit': BLACK, 'trousers': GREATCOAT, 'sides': BLACK, 'shoes': SHOE},
            'teget-pantalone': {'suit': GREATCOAT, 'trousers': NAVY, 'sides': GREATCOAT, 'shoes': SHOE},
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
}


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


def picked_faces(faces, material, size, parts, chosen, share=.35):
    """The faces of `material` on `parts` whose pixels are more than `share` `chosen`, as a boolean array."""
    out = Image.new('L', size, 0)
    draw = ImageDraw.Draw(out)
    for face in faces:
        if face['m'] != material or face['r'] not in parts:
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


def recolor(name, spec, source):
    figure = json.load(open(f'{source}/faces.json'))
    faces = figure['faces']
    for material in spec['materials']:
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
                area = picked_faces(faces, material, img.size, on, pick(h, s, v))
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
        if spec.get('longer'):
            # a garment let down over the hips, so many metres below the waist, along the figure as it stands: what
            # was there before is cloth of its own (`tail`), coloured as that garment, whatever it showed
            garment, below = spec['longer']
            up = heights(faces, material, img.size, TROUSERS)
            # all of the hips there, brown patches that pass for skin too, as no skin shows under a garment let down
            down = (up > figure['waist'] - below * figure['height'] / 1.68) & ~garments.get(garment, False)
            for other in garments:
                garments[other] = garments[other] & ~down
            garments['tail'] = down
        for look, colors in spec['looks'].items():
            out = a.copy()
            if spec.get('longer'):
                colors = {**colors, 'tail': colors[spec['longer'][0]]}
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


def blender():
    if os.environ.get('BLENDER'):
        return os.environ['BLENDER']
    return sorted(glob.glob('C:/Program Files/Blender Foundation/Blender */blender.exe'))[-1]


def in_blender(*args):
    subprocess.run([blender(), '-b', '--factory-startup', '-P', os.path.abspath(__file__), '--', *args], check=True,
                   capture_output=True)


if __name__ == '__main__':
    downloads = sys.argv[sys.argv.index('--trim') + 1] if '--trim' in sys.argv else None
    for name, trim in TRIM.items() if downloads else ():
        model = os.path.abspath(f'{SOLDIERS}/{name}/model.fbx')
        in_blender('trim', os.path.abspath(f'{downloads}/{name.removeprefix("woman-")}.fbx'), model, name)
        subprocess.run([sys.executable, '-B', os.path.join(os.path.dirname(__file__), 'fbx-patch.py'), model,
                        '--drop', 'TransparencyFactor', '--drop', 'TransparentColor',
                        '--set', 'SpecularColor=' + ','.join([str(trim['specular'])] * 3),
                        '--set', f'Shininess={trim["shininess"]}', '--set', f'ShininessExponent={trim["shininess"]}'],
                       check=True)
    for name, spec in MODELS.items():
        with tempfile.TemporaryDirectory() as source:
            in_blender('dump', os.path.abspath(f'{SOLDIERS}/{name}/model.fbx'), source)
            recolor(name, spec, source)
