"""Build a light copy of the wooden wagon: its plank walls, with the posts, braces and door on them, become six flat
faces, and its ribbed roof a smooth arch, that carry a baked picture of them, colour and relief, as the plates of
Proleterka do; the vents, the gables, the frame and the wheels stay as they are. The shade of the gaps and cracks
between the boards and along the ribs comes from their own geometry, and the relief from that shade, the gaps sunk.

blender --background --factory-startup --python scripts/bake-narrow-boxcar.py   (run from the repository root)

The source wagon left the assets (owner, 2026-12-08): restore assets/models/vehicle/train/narrow-boxcar/model.glb
from commit 9391cc4c as narrow-boxcar-source/model.glb to bake anew; it was painted weathered brown boards, LightWood
[.49, .38, .27] and DarkWood [.36, .27, .19], its irons Grey [.21, .2, .19].
"""
from pathlib import Path

import bpy
import bmesh
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

SOURCE = Path.cwd() / 'assets/models/vehicle/train/narrow-boxcar-source/model.glb'
OUT = Path.cwd() / 'assets/models/vehicle/train/narrow-boxcar/model.glb'
# the walls' outer planes, across (x), along (y) and up (z); the ends reach up behind the grey gables
SIDE, END, BOTTOM, TOP, END_TOP = .986, 3.846, .597, 2.314, 2.37
# above the roof's ridge only the two vents stand; in the source they float 6 cm over it
VENT_ABOVE = 2.85
# the roof's arch in so many flat strips, and how far under it its underside lies, seen under the eaves
ROOF_STRIPS, ROOF_THICKNESS = 10, .03
# about 7 mm a pixel over the walls and the roof, the planks some 20 pixels wide
TEXTURE = 1024
# how steep the relief is for a step from the boards' face to the shade of a gap
RELIEF = 4


def on_wall(centre):
    """Whether a face with this middle lies on the plank walls, a post, brace or door, and is baked into them."""
    if not BOTTOM - .01 < centre.z < TOP + .01:
        return False
    side = .93 < abs(centre.x) < 1.06 and abs(centre.y) < END + .03
    end = END - .07 < abs(centre.y) < END + .12 and abs(centre.x) < SIDE + .02
    return side or end


def on_roof(face):
    """Whether a face is of the roof's arch or its ribs, baked into the smooth arch: not of a vent standing on its top
    nor an upright face of a gable or of the roof's ends."""
    centre = face.calc_center_median()
    upright_end = abs(face.normal.y) > .9 and abs(centre.y) > END + .03
    return TOP + .01 < centre.z < VENT_ABOVE and not upright_end


def seat_vents(kept, outline):
    """Lower the vents onto the roof's ridge, the arch's top under them."""
    vertices = [v for o in kept for v in o.data.vertices if v.co.z > VENT_ABOVE - .01]
    drop = min(v.co.z for v in vertices) - max(z for _, z in outline)
    for vertex in vertices:
        vertex.co.z -= drop


def load():
    bpy.ops.import_scene.gltf(filepath=str(SOURCE))
    meshes = [o for o in bpy.data.objects if o.type == 'MESH']
    for o in meshes:
        o.data = o.data.copy()
        o.data.transform(o.matrix_world)
        o.parent = None
        o.matrix_world.identity()
    for o in [o for o in bpy.data.objects if o.type != 'MESH']:
        bpy.data.objects.remove(o)
    return meshes


def split(meshes):
    """The faces on the walls and the roof joined into one object to bake from, and the rest that stays."""
    pieces = []
    for o in meshes:
        copy = o.copy()
        copy.data = o.data.copy()
        # its own paints, which the bake rewires, that the kept parts export theirs as they were
        copy.data.materials[0] = copy.data.materials[0].copy()
        bpy.context.collection.objects.link(copy)
        for target, keep_wall in ((o, False), (copy, True)):
            edit = bmesh.new()
            edit.from_mesh(target.data)
            baked = [f for f in edit.faces if on_wall(f.calc_center_median()) or on_roof(f)]
            bmesh.ops.delete(edit, geom=list(set(edit.faces) - set(baked)) if keep_wall else baked, context='FACES')
            edit.to_mesh(target.data)
            edit.free()
        pieces.append(copy)
    for o in [o for o in meshes + pieces if not o.data.polygons]:
        (meshes if o in meshes else pieces).remove(o)
        bpy.data.objects.remove(o)
    bpy.ops.object.select_all(action='DESELECT')
    for o in pieces:
        o.select_set(True)
    bpy.context.view_layer.objects.active = pieces[0]
    bpy.ops.object.join()
    return pieces[0], meshes


def arch(high):
    """The roof's outline across, from eave to eave: (x, z) under its ribs, where a ray down meets its lowest top."""
    edit = bmesh.new()
    edit.from_mesh(high.data)
    bmesh.ops.delete(edit, geom=[f for f in edit.faces if not on_roof(f)], context='FACES')
    eave = max(abs(v.co.x) for v in edit.verts)
    tree = BVHTree.FromBMesh(edit)
    edit.free()
    outline = []
    for i in range(ROOF_STRIPS + 1):
        x = eave * (2 * i / ROOF_STRIPS - 1)
        reach = max(min(x, eave - .005), .005 - eave)
        hits = [tree.ray_cast(Vector((reach, y, 10)), Vector((0, 0, -1)))[0] for y in np.linspace(-3, 3, 13)]
        outline.append((x, min(hit.z for hit in hits if hit)))
    return outline


def shell(outline, length):
    """The baked faces, each its own island of the picture: two on each side, split in the middle that they pack well,
    one on each end, and the roof's arch unrolled."""
    faces = []
    for x in (-SIDE, SIDE):
        for y0, y1 in ((-END, 0), (0, END)):
            corners = [(x, y0, BOTTOM), (x, y1, BOTTOM), (x, y1, TOP), (x, y0, TOP)]
            faces.append([(c, (c[1], c[2])) for c in (corners if x > 0 else corners[::-1])])
    for y in (-END, END):
        corners = [(-SIDE, y, BOTTOM), (SIDE, y, BOTTOM), (SIDE, y, END_TOP), (-SIDE, y, END_TOP)]
        faces.append([(c, (c[0], c[2])) for c in (corners if y < 0 else corners[::-1])])
    unrolled = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(np.array(outline), axis=0).T))])
    roof = len(faces)
    for (x0, z0), (x1, z1), u0, u1 in zip(outline, outline[1:], unrolled, unrolled[1:]):
        faces.append([((x0, -length, z0), (u0, -length)), ((x1, -length, z1), (u1, -length)),
                      ((x1, length, z1), (u1, length)), ((x0, length, z0), (u0, length))])
    edit = bmesh.new()
    uv = edit.loops.layers.uv.new()
    for i, corners in enumerate(faces):
        face = edit.faces.new([edit.verts.new(c) for c, _ in corners])
        for loop, (_, (u, v)) in zip(face.loops, corners):
            loop[uv].uv = (u + min(i, roof) * 10, v)
    bmesh.ops.remove_doubles(edit, verts=edit.verts, dist=1e-5)
    data = bpy.data.meshes.new('shell')
    edit.to_mesh(data)
    edit.free()
    result = bpy.data.objects.new('Shell', data)
    bpy.context.collection.objects.link(result)
    bpy.ops.object.select_all(action='DESELECT')
    result.select_set(True)
    bpy.context.view_layer.objects.active = result
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.pack_islands(rotate=True, rotate_method='ANY', margin=.004)
    bpy.ops.object.mode_set(mode='OBJECT')
    return result


def eaves(outline, length, paint):
    """The roof's underside and its edges along the eaves, in the frame's grey, seen from below under the eaves."""
    edit = bmesh.new()
    top = [(edit.verts.new((x, -length, z)), edit.verts.new((x, length, z))) for x, z in outline]
    under = [(edit.verts.new((x, -length, z - ROOF_THICKNESS)), edit.verts.new((x, length, z - ROOF_THICKNESS)))
             for x, z in outline]
    for (a0, a1), (b0, b1) in zip(under, under[1:]):
        edit.faces.new([a0, a1, b1, b0])
    for i, side in ((0, 1), (-1, -1)):
        quad = [under[i][0], top[i][0], top[i][1], under[i][1]]
        edit.faces.new(quad if side > 0 else quad[::-1])
    data = bpy.data.meshes.new('eaves')
    edit.to_mesh(data)
    edit.free()
    data.materials.append(paint)
    result = bpy.data.objects.new('Eaves', data)
    bpy.context.collection.objects.link(result)
    return result


def baked(name, colour_space='sRGB'):
    image = bpy.data.images.new(name, TEXTURE, TEXTURE, alpha=False)
    image.colorspace_settings.name = colour_space
    return image


def relief_of(height, name):
    """A tangent-space normal map of the walls whose surface sinks where the `height` picture is dark."""
    h = np.array(height.pixels[:]).reshape(TEXTURE, TEXTURE, 4)[..., 0]
    up, across = np.gradient(h)
    normal = np.dstack([-across * RELIEF, -up * RELIEF, np.ones_like(h)])
    normal /= np.linalg.norm(normal, axis=2, keepdims=True)
    image = baked(name, 'Non-Color')
    image.pixels.foreach_set(np.dstack([(normal + 1) / 2, np.ones_like(h)]).astype(np.float32).ravel())
    return image


def bake(high, low):
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    scene.cycles.device = 'CPU'
    scene.cycles.samples = 64
    paint = bpy.data.materials.new('Walls')
    paint.use_nodes = True
    low.data.materials.append(paint)
    target = paint.node_tree.nodes.new('ShaderNodeTexImage')
    paint.node_tree.nodes.active = target
    # the boards: their own colour, faintly grained along them and shaded in their gaps and cracks
    for material in high.data.materials:
        nodes, links = material.node_tree.nodes, material.node_tree.links
        place = nodes.new('ShaderNodeTexCoord')
        stretch = nodes.new('ShaderNodeMapping')
        stretch.inputs['Scale'].default_value = (2, 2, 30)
        grain = nodes.new('ShaderNodeTexNoise')
        grain.inputs['Scale'].default_value = 3
        grain.inputs['Detail'].default_value = 4
        links.new(place.outputs['Object'], stretch.inputs['Vector'])
        links.new(stretch.outputs['Vector'], grain.inputs['Vector'])
        tone = nodes.new('ShaderNodeMapRange')
        tone.inputs['To Min'].default_value = .82
        tone.inputs['To Max'].default_value = 1.12
        links.new(grain.outputs['Fac'], tone.inputs['Value'])
        occlusion = nodes.new('ShaderNodeAmbientOcclusion')
        occlusion.only_local = True
        occlusion.samples = 16
        occlusion.inputs['Distance'].default_value = .2
        shade = nodes.new('ShaderNodeMapRange')
        shade.inputs['To Min'].default_value = .3
        links.new(occlusion.outputs['AO'], shade.inputs['Value'])
        both = nodes.new('ShaderNodeMath')
        both.operation = 'MULTIPLY'
        links.new(tone.outputs['Result'], both.inputs[0])
        links.new(shade.outputs['Result'], both.inputs[1])
        emission = nodes.new('ShaderNodeEmission')
        # the paint as drawn in the game, its colour times the colour of its corners
        links.new(nodes['Principled BSDF'].inputs['Base Color'].links[0].from_socket, emission.inputs['Color'])
        links.new(both.outputs['Value'], emission.inputs['Strength'])
        links.new(emission.outputs['Emission'], nodes['Material Output'].inputs['Surface'])
    bpy.ops.object.select_all(action='DESELECT')
    high.select_set(True)
    low.select_set(True)
    bpy.context.view_layer.objects.active = low
    settings = scene.render.bake
    settings.use_selected_to_active = True
    settings.cage_extrusion = .08
    settings.max_ray_distance = .2
    picture = target.image = baked('narrow-boxcar')
    bpy.ops.object.bake(type='EMIT', margin=4, use_clear=True)
    # the shade alone, white boards darkened in their gaps, for the relief
    for material in high.data.materials:
        nodes = material.node_tree.nodes
        material.node_tree.links.remove(nodes['Emission'].inputs['Color'].links[0])
        nodes['Emission'].inputs['Color'].default_value = (1, 1, 1, 1)
        material.node_tree.links.new(nodes['Map Range.001'].outputs['Result'], nodes['Emission'].inputs['Strength'])
    height = target.image = baked('height', 'Non-Color')
    bpy.ops.object.bake(type='EMIT', margin=4, use_clear=True)
    relief = relief_of(height, 'narrow-boxcar-relief')
    picture.pack()
    relief.pack()
    nodes, links = paint.node_tree.nodes, paint.node_tree.links
    shader = nodes['Principled BSDF']
    shader.inputs['Roughness'].default_value = .85
    shader.inputs['Metallic'].default_value = 0
    target.image = picture
    links.new(target.outputs['Color'], shader.inputs['Base Color'])
    surface = nodes.new('ShaderNodeTexImage')
    surface.image = relief
    normal = nodes.new('ShaderNodeNormalMap')
    links.new(surface.outputs['Color'], normal.inputs['Color'])
    links.new(normal.outputs['Normal'], shader.inputs['Normal'])


bpy.ops.wm.read_factory_settings(use_empty=True)
high, kept = split(load())
outline = arch(high)
seat_vents(kept, outline)
length = max(abs(v.co.y) for v in high.data.vertices if v.co.z > TOP + .01)
low = shell(outline, length)
grey = next(m for o in kept for m in o.data.materials if m.name == 'Grey')
eaves(outline, length, grey)
bake(high, low)
bpy.data.objects.remove(high)
OUT.parent.mkdir(exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(OUT), export_format='GLB', export_yup=True, export_apply=True,
                          export_image_format='WEBP', export_image_quality=85)
