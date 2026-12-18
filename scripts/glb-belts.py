"""Replace the sculpted tracks of a tank's GLB model with smooth belts whose picture of links scrolls as the tank drives
as on the Panzer IV. Each side's belt runs along the outline of its track seen from the side (`traced`),
corners sharper than a track bends rounded off. The faces of the material `track` near the outline go; the wheels
inside it and a fender or old top run above it stay. The belts are the parts `track-left` and `track-right`, as a
game finds them, each with as many links round it as the real track has (`LINKS`), the length of one in `linkPitch`,
and `moves` in their extras, which keeps them out of the merge of still parts. A belt's own x runs across the tank, so
the middle of its bounds gives a game the gauge.

blender -b --factory-startup -P scripts/glb-belts.py -- model.glb [out.glb]

The pipeline is that of `scripts/glb-turret.py`: Draco off before, then the shade baked anew with
`python -B scripts/glb-bake-occlusion.py --moving=turret,gun,track-left,track-right`, pictures to WebP and Draco back.
"""
import json
import math
import re
import struct
import sys
from pathlib import Path

import bpy
import bmesh
from mathutils import Matrix, Vector

# links round one side of the real track; an estimate where no source gives the count says so
LINKS = {
    'panzer-iii-l': 93, 'panzer-iii-n': 93,  # Kgs 61/400/120 (Jentz, Panzer Tracts 3-3)
    'jagdpanzer-iv': 99, 'jagdpanzer-iv-l70': 99,  # the Panzer IV's track
    'panzer-i': 99,  # lonesentry.com
    'jagdpanzer-38t': 96,  # Hetzer, armorama.com forum after a published source
    **dict.fromkeys(('m4a1-sherman', 'm4a3-sherman', 'sherman-76-lowpoly', 'sherman-firefly'), 79),  # VVSS
    **dict.fromkeys(('m3a3-stuart-flak', 'm3a3-stuart-pak40'), 66),  # T36E6 (onthewaymodels.com)
    'su-100': 72,
    'renault-r35': 125,  # 70 mm links (worldwarphotos.info, Renault R40 article)
    'somua-s35': 103,  # 105 mm links of the later vehicles (tanks-encyclopedia.com)
    't-34-85': 72, 't-34-85-zis-s-53': 72,  # the T-34 manual, after an armorama.com review
    'sherman-us': 79, 'm4-sherman-lowpoly': 79,
    't-34-lowpoly': 72,
    'panzer-38t': 93,  # tanks-encyclopedia.com
    'panzer-35t': 107,  # historyofwar.org
    'steyr-rso': 116,  # counted on the model, no source found
    'stug-iv': 99,  # the Panzer IV's track, on whose hull it is built
    'panzer-III-lowpoly': 93, 'panzer-III-heavy': 93, 'panzer-III-detailed': 93,
    'stug-iii': 93, 'stug-iii-g': 93,  # the Panzer III's track
    'su-85': 72,  # the T-34's track
    'isu-122': 86,
    'panzer-i-lowpoly': 99, 'panzer-iv-ausf-g': 99, 'panzer-iv-h': 99,
    'sherman-v': 83,  # the M4A4's longer hull (VVSS)
    'su-76': 72,  # Osprey, Machine of the month: SU-76M
    'isu-152': 86,  # the IS-2's track
    'sdkfz-251': 56, 'sdkfz-251-lowpoly': 56, 'sdkfz-251-applepie': 56,  # 55 or 56 by side; the longer (panzernet.net, Sd.Kfz. 251)
    # estimates, as no count was found: the length round the track over a link the size of its kind's
    'semovente-m42': 110, 'm13-40': 110,  # half of a kit's 220 links for the M13/40 family
    'panzer-ii-lowpoly': 108,
    'l3': 80, 'tk3': 80, 'l6-40': 84, 'semovente-l40': 84, 'toldi': 94, 'nimrod': 104, 'zrinyi-ii': 100,
    'sdkfz-7-2': 53,  # an estimate: 9.6 m round the belt over the 180 mm link of Zgw 50/360/180 (a kit maker's name)
}
# materials of the tracks where they are not `track`: pictures of tracks in models made elsewhere; or, where the tracks
# are part of the hull's picture, the box they fill in the tank's frame and the model's units: how far to either side
# (`across`), how high (`up`) and, where plates at the ends would widen the outline, how far along (`along`); `level`
# makes the top run straight; `convex` takes the whole band, outlined round its outside, for tracks that are only a band
# `objects` names the parts that hold the tracks, where they share their material with the hull; `rim` is a solid block
# with the track painted on its side: the belt runs round the painted track, as a side view of it shows (`painted`), and
# the block's faces turned to the side stay
TRACKS = {
    'panzer-III-lowpoly': {'across': (.7, 2), 'up': (-2, -.3)},
    't-34-lowpoly': {'objects': {'Tracks_Material_0'}},
    'panzer-i-lowpoly': {'across': (24, 45), 'up': (-1, 33), 'rim': True},
    'panzer-ii-lowpoly': {'across': (1.45, 9), 'up': (-1, 1.5)},
    'panzer-iv-ausf-g': {'across': (.31, 9), 'up': (-1, .4), 'along': (-1.17, .93), 'level': True},
    'sherman-v': {'across': (.79, 9), 'up': (-1, .75)},
    'panzer-III-detailed': {'across': (1, 9), 'up': (-2, -.15)},
    'isu-122': {'across': (1.15, 9), 'up': (-2, .2)},
    'panzer-iv-h': {'materials': {'Treads1Mtl'}, 'convex': True},
    'm13-40': {'materials': {'Material__805'}, 'convex': True},
    'panzer-35t': {'materials': {'Color_M08'}, 'convex': True, 'up': (-1, 30)},
    'steyr-rso': {'materials': {'Track_blinn'}, 'convex': True},
    'stug-iv': {'materials': {'rubber'}, 'convex': True},
    't-34-85': {'tread_metal_t34tread'}, 't-34-85-zis-s-53': {'T-34-85_track_mtr-material'},
    'sherman-us': {'US_Sherman_treads_mat_1'}, 'm4-sherman-lowpoly': {'VTrackL_Sherman', 'VTrackR_Sherman'},
    'sdkfz-251-lowpoly': {'VTrackL_Sdkfz251', 'VTrackR_Sdkfz251'},
    'sdkfz-251-applepie': {'materials': {'Treads1Mtl'}, 'convex': True},
    'su-76': {'MI_R24_SU-76_track'}, 'isu-152': {'trackrtrack.mtl'},
    # the outer and inner bands of its track made the traced outline run twice along the top
    'sdkfz-7-2': {'materials': {'track'}, 'convex': True},
}
# TRACK of scripts/paint-vehicles.py, made linear as glTF's colour factor is
STEEL = [c ** 2.2 for c in (.23, .21, .19)] + [1]
# of the vehicle's height: how thick a belt is, how near the outline a face of the track goes with it, the smallest
# radius a belt bends round, and how near two corners of the outline may lie
THICK, NEAR, RADIUS, CLOSE = .022, .05, .095, .03
# a corner of the outline that turns more than this, in degrees, is rounded
SHARPEST = 80
# a face of a `rim` track turned more than this to the side, as cos of its angle with the side, is the painted side
SIDEWAYS = .7
# a pixel of a painted track is less blue than the hull's grey by this much of blue over red, of 1
HULL_BLUE = 12 / 255
# and between the black and the white of the plates over it, of 1
PLATE_BLACK, PLATE_WHITE = 20 / 255, 100 / 255
# how many pixels of the side view a line must be thick to be track
THIN = 3
POOL = Path(__file__).resolve().parent.parent / 'data' / 'ww2Vehicles.json'


def record(source):
    """
    The name of the model's folder and the pool's record of it, a look of a vehicle taking the vehicle's front. The
    record is found by the folder, as the pool may show a variation made from the model beside it.
    """
    pool = json.loads(POOL.read_text(encoding='utf-8'))
    folder = source.replace('\\', '/').lower().rsplit('/', 1)[0]
    for entry in pool.values():
        for look in [entry, *({**entry, **look} for look in entry.get('looks', []) if 'file' in look)]:
            if folder.endswith(look['file'].lower().rsplit('/', 1)[0]):
                return look['file'].split('/')[-2], look
    return None, None


def convex(points):
    """The convex hull of 2D points, counter-clockwise."""
    points = sorted(set(points))

    def cross(o, a, b):
        return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    lower, upper = [], []
    for p in points:
        while len(lower) > 1 and cross(lower[-2], lower[-1], p) <= 0:
            lower.pop()
        lower.append(p)
    for p in reversed(points):
        while len(upper) > 1 and cross(upper[-2], upper[-1], p) <= 0:
            upper.pop()
        upper.append(p)
    return [Vector(p) for p in lower[:-1] + upper[:-1]]


def thinned(ring, close):
    kept = [ring[0]]
    for p in ring[1:]:
        if (p - kept[-1]).length > close:
            kept.append(p)
    if (kept[0] - kept[-1]).length < close:
        kept.pop()
    return kept


def rounded(ring, radius, steps=6):
    """The ring with each corner sharper than SHARPEST replaced by an arc of `radius`, or less where its sides are short."""
    out, limit = [], math.radians(SHARPEST)
    for i, p in enumerate(ring):
        a, b = ring[i - 1], ring[(i + 1) % len(ring)]
        u, w = (p - a).normalized(), (b - p).normalized()
        turn = math.acos(max(-1, min(1, u.dot(w))))
        if turn < limit:
            out.append(p)
            continue
        d = min(radius * math.tan(turn / 2), .45 * (p - a).length, .45 * (b - p).length)
        r = d / math.tan(turn / 2)
        p0, p1 = p - u * d, p + w * d
        centre = p0 + Vector((-u.y, u.x)) * r
        a0, a1 = math.atan2(*(p0 - centre).yx), math.atan2(*(p1 - centre).yx)
        while a1 < a0:
            a1 += 2 * math.pi
        out += [centre + Vector((math.cos(t), math.sin(t))) * r for t in (a0 + (a1 - a0) * k / steps for k in range(steps + 1))]
    return out


def distance(ring, point):
    best = math.inf
    for i, p in enumerate(ring):
        q = ring[(i + 1) % len(ring)]
        length = (q - p).length_squared
        t = max(0, min(1, (point - p).dot(q - p) / length)) if length else 0
        best = min(best, (p + (q - p) * t - point).length)
    return best


def inside(ring, point):
    within = False
    for i, b in enumerate(ring):
        a = ring[i - 1]
        if (a.y > point.y) != (b.y > point.y) and point.x < a.x + (point.y - a.y) * (b.x - a.x) / (b.y - a.y):
            within = not within
    return within


def link_picture():
    """One link, 32 pixels square, along the belt: the gap to the next link, its plate and the guide horn on it."""
    size = 32
    image = bpy.data.images.new('links', size, size)
    pixels = []
    for row in range(size):
        for column in range(size):
            tone = 70 if column < 4 else 150 if column in (4, 31) or (13 <= row <= 18 and 10 <= column <= 22) else 205
            pixels += [tone / 255] * 3 + [1]
    image.pixels = pixels
    image.pack()
    return image


def belt_material():
    material = bpy.data.materials.new('belt')
    material.use_nodes = True
    nodes = material.node_tree.nodes
    shader = nodes['Principled BSDF']
    shader.inputs['Roughness'].default_value = .85
    shader.inputs['Metallic'].default_value = 0
    texture = nodes.new('ShaderNodeTexImage')
    texture.image = link_picture()
    texture.interpolation = 'Closest'
    material.node_tree.links.new(texture.outputs['Color'], shader.inputs['Base Color'])
    return material


def band(name, frame, ring, across, links, material, height):
    """
    A belt `name` round `ring`, points (along, up) in the tank's frame, from `across[0]` to `across[1]` to the tank's
    left, its node turned to that frame so its own x runs across.
    """
    n = len(ring)
    run = [0.0]
    for i in range(1, n + 1):
        run.append(run[-1] + (ring[i % n] - ring[i - 1]).length)
    pitch = run[-1] / links

    def outward(i):
        t = (ring[(i + 1) % n] - ring[i - 1]).normalized()
        return Vector((t.y, -t.x))
    inner = [ring[i] - outward(i) * THICK * height for i in range(n)]
    mesh = bmesh.new()
    uv = mesh.loops.layers.uv.new('UVMap')

    def strip(a, b, ua, ub, facing):
        """Quads round the belt between rings `a` and `b` of local points, each turned to `facing(i)`."""
        va, vb = [mesh.verts.new(p) for p in a], [mesh.verts.new(p) for p in b]
        for i in range(n):
            j = (i + 1) % n
            face = mesh.faces.new([va[i], va[j], vb[j], vb[i]])
            face.smooth = True
            face.normal_update()
            if face.normal.dot(facing(i)) < 0:
                face.normal_flip()
            u = {va[i]: (run[i] / pitch, ua), va[j]: (run[i + 1] / pitch, ua),
                 vb[j]: (run[i + 1] / pitch, ub), vb[i]: (run[i] / pitch, ub)}
            for loop in face.loops:
                loop[uv].uv = u[loop.vert]

    # local x to the tank's right, y ahead, z up
    near, far = sorted(across, key=abs)
    sign = 1 if far > 0 else -1

    def at(points, left):
        return [Vector((-left, p.x, p.y)) for p in points]

    def out_of(i):
        o = outward(i)
        return Vector((0, o.x, o.y))
    side = Vector((-sign, 0, 0))
    strip(at(ring, near), at(ring, far), 0, 1, out_of)
    strip(at(inner, near), at(inner, far), 0, 1, lambda i: -out_of(i))
    strip(at(ring, far), at(inner, far), 1, .85, lambda i: side)
    strip(at(ring, near), at(inner, near), 0, .15, lambda i: -side)
    data = bpy.data.meshes.new(name)
    mesh.to_mesh(data)
    mesh.free()
    data.materials.append(material)
    part = bpy.data.objects.new(name, data)
    bpy.context.scene.collection.objects.link(part)
    part.matrix_world = frame
    part['moves'] = 1
    part['linkPitch'] = pitch
    return part


def traced(points, height, bins=48, level=False):
    """
    The outline of a track seen from the side, from the corners of its faces (along, up), and the height above which
    its faces stay, as a function of along. Where the bottom run lies on the ground and a thin layer is the highest, a
    fender or the old top run, the belt runs under that layer; the old one stays above it and hides it. Past that the
    belt wraps the wheels at the ends: the convex hull of the corners under that top run carried on straight.
    """
    lo, hi = min(p[0] for p in points), max(p[0] for p in points)
    step = (hi - lo) / bins
    gap, thin = .03 * height, .1 * height
    xs = [lo + step * (k + .5) for k in range(bins)]
    bottom, top, under = [], [], []
    for k in range(bins):
        zs = sorted(z for x, z in points if lo + step * k <= x <= lo + step * (k + 1))
        if not zs:
            bottom.append(None)
            top.append(None)
            under.append(False)
            continue
        layers = []
        for z in zs:
            if layers and z - layers[-1][1] < gap:
                layers[-1][1] = z
            else:
                layers.append([z, z])
        flat = len(layers) > 1 and layers[-1][1] - layers[-1][0] < thin
        bottom.append(zs[0])
        top.append(layers[-1][0] if flat else layers[-1][1])
        under.append(flat)

    def smooth(values):
        """Bins without corners filled from the nearest, then the median of five."""
        known = [i for i, v in enumerate(values) if v is not None]
        values = [values[min(known, key=lambda j: abs(j - i))] if v is None else v for i, v in enumerate(values)]
        return [sorted(values[max(0, i - 2):i + 3])[len(values[max(0, i - 2):i + 3]) // 2] for i in range(bins)]
    bottom, top = smooth(bottom), smooth(top)
    ground = min(bottom)
    runs = [k for k in range(bins) if under[k] and bottom[k] < ground + gap]
    if level and runs:
        # a top run that sags in the model (the T-28's, behind its fender plate) is a straight line for the belt
        top[runs[0]:runs[-1] + 1] = [max(top[runs[0]:runs[-1] + 1])] * (runs[-1] - runs[0] + 1)

    def line(x):
        if not runs:
            return math.inf
        if xs[runs[0]] <= x <= xs[runs[-1]]:
            return top[min(bins - 1, int((x - lo) / step))]
        ends = runs[:4] if x < xs[runs[0]] else runs[-4:]
        slope = (top[ends[-1]] - top[ends[0]]) / (xs[ends[-1]] - xs[ends[0]]) if len(ends) > 1 else 0
        edge = ends[0] if x < xs[runs[0]] else ends[-1]
        return top[edge] + slope * (x - xs[edge])
    hull = convex([(round(x, 4), round(z, 4)) for x, z in points if z <= line(x) + gap])
    right = max(range(len(hull)), key=lambda i: (hull[i].x, -hull[i].y))
    first, last = (xs[runs[0]], xs[runs[-1]]) if runs else (hi, lo)
    ring = hull[:right + 1] + [p for p in hull[right + 1:] if p.x > last]
    ring += [Vector((x, z)) for x, z in reversed(list(zip(xs, top))) if first <= x <= last]
    ring += [p for p in hull[right + 1:] if p.x < first]

    def stays(x):
        k = int((x - lo) / step)
        return top[k] - gap if 0 < k < bins - 1 and under[k] else math.inf
    return thinned(ring, CLOSE * height), stays


def within(box, across, up, along):
    """Whether a face this far to the side, this high and this far along is in a `box` of the tracks."""
    return all(lo <= value <= hi for value, (lo, hi) in ((across, box.get('across', (0, math.inf))),
                                                         (up, box.get('up', (-math.inf, math.inf))),
                                                         (along, box.get('along', (-math.inf, math.inf)))))


def painted(sign, left, ahead, top):
    """
    The corners (along, up) of the track painted on the tank's side `sign` (1 its left), as a flat side view shows it:
    the largest patch of opaque pixels below `top` that are neither the hull's bluish grey nor the black or white of its plates.
    """
    scene = bpy.context.scene
    corners = [o.matrix_world @ v.co for o in scene.objects if o.type == 'MESH' for v in o.data.vertices]
    middle = sum(corners, Vector()) / len(corners)
    reach = max(c.dot(ahead) for c in corners) - min(c.dot(ahead) for c in corners)
    width, height = 1600, 800
    scale = reach * 1.1 / width
    scene.render.engine = 'BLENDER_WORKBENCH'
    scene.display.shading.light = 'FLAT'
    scene.display.shading.color_type = 'TEXTURE'
    scene.render.film_transparent = True
    scene.render.resolution_x, scene.render.resolution_y = width, height
    camera = bpy.data.cameras.new('side')
    camera.type, camera.ortho_scale, camera.clip_end = 'ORTHO', reach * 1.1, reach * 100
    view = bpy.data.objects.new('side', camera)
    scene.collection.objects.link(view)
    view.location = middle + left * sign * reach * 10
    view.rotation_euler = (-left * sign).to_track_quat('-Z', 'Z').to_euler()
    scene.camera = view
    picture = Path(bpy.app.tempdir) / f'side-{sign}.png'
    scene.render.filepath = str(picture)
    bpy.ops.render.render(write_still=True)
    turn, eye = view.rotation_euler.to_matrix(), view.location.copy()
    bpy.data.objects.remove(view)
    image = bpy.data.images.load(str(picture))
    pixels = list(image.pixels)
    across, up = turn @ Vector((1, 0, 0)), turn @ Vector((0, 1, 0))
    track = set()
    for row in range(height):
        for column in range(width):
            r, _, b, a = pixels[4 * (row * width + column):4 * (row * width + column) + 4]
            point = eye + across * (column + .5 - width / 2) * scale + up * (row + .5 - height / 2) * scale
            if a > .5 and b - r < HULL_BLUE and PLATE_BLACK < r < PLATE_WHITE and point.z <= top:
                track.add((column, row))
    # thin lines, as the dark edges of plates, are not track: a pixel stays only with track all round it
    reach = [(dx, dy) for dx in (-THIN, 0, THIN) for dy in (-THIN, 0, THIN)]
    track = {(column, row) for column, row in track if all((column + dx, row + dy) in track for dx, dy in reach)}
    patches, seen = [], set()
    for start in track:
        if start in seen:
            continue
        patch, todo = [], [start]
        seen.add(start)
        while todo:
            column, row = todo.pop()
            patch.append((column, row))
            for step in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                near = (column + step[0], row + step[1])
                if near in track and near not in seen:
                    seen.add(near)
                    todo.append(near)
        patches.append(patch)
    points = []
    for column, row in max(patches, key=len):
        point = eye + across * (column + .5 - width / 2) * scale + up * (row + .5 - height / 2) * scale
        points.append((round(point.dot(ahead), 4), round(point.z, 4)))
    return points


def belts(entry, links, names):
    """
    Each side's sculpted track, but for the wheels inside it, replaced by a belt; `entry` gives the tank's front, `names`
    the tracks' materials or a box of them (`TRACKS`).
    """
    box = names if isinstance(names, dict) else {}
    materials = set(box.get('materials', ())) if box else names
    angle = math.radians(entry.get('noseDeg', 0))
    ahead = Vector((math.sin(angle), math.cos(angle), 0))
    left = Vector((-ahead.y, ahead.x, 0))
    up = Vector((0, 0, 1))
    right = -left
    frame = Matrix((right, ahead, up)).transposed().to_4x4()
    def still(o):
        return not o or (not o.get('moves') and o.name not in ('turret', 'gun') and still(o.parent))
    meshes = [o for o in bpy.context.scene.objects if o.type == 'MESH' and still(o)]
    corners = [o.matrix_world @ v.co for o in meshes for v in o.data.vertices]
    height = max(c.z for c in corners) - min(c.z for c in corners)
    # the middle across, as not every model stands on its own middle
    middle = (max(c.dot(left) for c in corners) + min(c.dot(left) for c in corners)) / 2
    frame = Matrix.Translation(left * middle) @ frame
    faces = []  # (object, polygon index, along, up, across to the left)
    for o in meshes:
        if 'objects' in box:
            tracks = set(range(max(1, len(o.data.materials)))) if o.name in box['objects'] else set()
        else:
            tracks = ({i for i, m in enumerate(o.data.materials) if m and re.sub(r'\.\d{3}$', '', m.name) in materials}
                      if materials else set(range(max(1, len(o.data.materials)))))
        world = o.matrix_world
        for p in o.data.polygons:
            c = world @ p.center
            if p.material_index in tracks and within(box, abs(c.dot(left) - middle), c.z, c.dot(ahead)):
                faces.append((o, p, c.dot(ahead), c.z, c.dot(left) - middle))
    if not faces:
        sys.exit(f'no faces in the materials {names}')
    material = belt_material()
    gone = {}
    for name, sign in (('track-left', 1), ('track-right', -1)):
        mine = [f for f in faces if f[4] * sign > 0]
        points = [((o.matrix_world @ o.data.vertices[i].co).dot(ahead), (o.matrix_world @ o.data.vertices[i].co).z)
                  for o, p, *_ in mine for i in p.vertices]
        if box.get('rim'):
            sharp = convex(painted(sign, left, ahead, box.get('up', (0, math.inf))[1]))
        elif box.get('convex'):
            # a track that is only a band round the wheels: its outline is the whole of it, and all of it goes
            sharp = convex([(round(x, 4), round(z, 4)) for x, z in points])
        else:
            sharp, stays = traced(points, height, level=box.get('level', False))
        ring = rounded(sharp, RADIUS * height)
        if box.get('rim'):
            # of the block, the faces round the painted track go; its sides and its ends past the track stay
            belt = [f for f in mine if abs((f[0].matrix_world.to_3x3() @ f[1].normal).normalized().dot(left)) < SIDEWAYS
                    and (inside(ring, Vector(f[2:4])) or distance(ring, Vector(f[2:4])) < NEAR * height)]
        else:
            belt = mine if box.get('convex') else [
                f for f in mine if f[3] < stays(f[2]) and (not inside(ring, Vector(f[2:4]))
                or distance(ring, Vector(f[2:4])) < NEAR * height or distance(sharp, Vector(f[2:4])) < NEAR * height)]
        spans = [abs((o.matrix_world @ o.data.vertices[i].co).dot(left) - middle) for o, p, *_ in belt for i in p.vertices]
        band(name, frame, ring, (sign * min(spans), sign * max(spans)), links, material, height)
        for o, p, *_ in belt:
            gone.setdefault(o, set()).add(p.index)
        print(name, 'outline', len(ring), 'faces', len(belt), 'of', len(mine))
    for o, indices in gone.items():
        mesh = bmesh.new()
        mesh.from_mesh(o.data)
        mesh.faces.ensure_lookup_table()
        bmesh.ops.delete(mesh, geom=[mesh.faces[i] for i in indices], context='FACES')
        bmesh.ops.delete(mesh, geom=[v for v in mesh.verts if not v.link_faces], context='VERTS')
        mesh.to_mesh(o.data)
        mesh.free()


def glb(path):
    with open(path, 'rb') as file:
        data = file.read()
    length = struct.unpack_from('<I', data, 12)[0]
    return json.loads(data[20:20 + length]), data[20 + length:]


def tinted(path, names):
    """
    The belt's picture tinted with the colour of the tracks it replaces, read from the file: Blender exports the picture
    alone, and its import of a model with corner colours hides the colour of the material. Tracks that are a picture
    take the steel of the others.
    """
    gltf, rest = glb(path)
    colour = next((m['pbrMetallicRoughness']['baseColorFactor'] for m in gltf['materials'] if not isinstance(names, dict)
                   and m.get('name') in names and 'baseColorTexture' not in m.get('pbrMetallicRoughness', {})
                   and 'baseColorFactor' in m.get('pbrMetallicRoughness', {})), STEEL)
    for material in gltf['materials']:
        if material.get('name') == 'belt':
            material.setdefault('pbrMetallicRoughness', {})['baseColorFactor'] = colour
    text = json.dumps(gltf, separators=(',', ':')).encode()
    text += b' ' * (-len(text) % 4)
    body = struct.pack('<II', len(text), 0x4E4F534A) + text + rest
    with open(path, 'wb') as file:
        file.write(struct.pack('<III', 0x46546C67, 2, 12 + len(body)) + body)


def shaded(path):
    """Whether the colours of the model's corners are only its baked shade (`scripts/glb-bake-occlusion.py`)."""
    gltf, _ = glb(path)
    colours = {primitive['attributes']['COLOR_0'] for mesh in gltf['meshes'] for primitive in mesh['primitives']
               if 'COLOR_0' in primitive['attributes']}
    return bool(colours) and all(gltf['accessors'][index].get('name') == 'occlusion' for index in colours)


def main():
    args = sys.argv[sys.argv.index('--') + 1:]
    source = args[0]
    out = args[1] if len(args) > 1 else source
    id, entry = record(source)
    if id not in LINKS:
        sys.exit(f'{source}: no links described in LINKS')
    baked = shaded(source)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=source)
    if bpy.data.objects.get('track-left'):
        sys.exit(f'{source}: has belts already')
    names = TRACKS.get(id, {'track'})
    belts(entry, LINKS[id], names)
    bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_yup=True, export_extras=True,
                              export_vertex_color='NONE' if baked else 'ACTIVE')
    tinted(out, names)
    if baked:
        print(f'bake the shade again: python -B scripts/glb-bake-occlusion.py --moving=turret,gun,track-left,track-right {out}')


if __name__ == '__main__':
    main()
