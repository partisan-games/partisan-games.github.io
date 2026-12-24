"""Blender: the poses of poses.js drawn from his right side as he faces right, each frame 288x224 with his feet at column 80 and
the ground at row 208 and 100 px a metre, so a 1.8 m soldier is 180 px; black lines along his outline and the borders of his parts.

Args after --: poses.json out_prefix. Writes out_prefix_<clip>_<frame>.png and out_prefix-muzzles.json, the muzzle of
each frame in pixels.
"""
import bpy, sys, json, math, os
from mathutils import Vector

source, out = sys.argv[sys.argv.index('--') + 1:]
# he stands at column 80: forward of him is room for his gun and for falling on his face, which reaches 2 m
W, H, GROUND, PPM, FEET = 288, 224, 208, 100, 80
# an even light of 1.2 and a sun from three.js (20, 50, 20), the 3D catalogue's: at its .6 the pictures, darker than
# the project's 2D art, come out darker still
AMBIENT = 1.2
data = json.load(open(source))
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
root = os.getcwd()


def blender(x, y, z):
    """A point of three.js, y up, in Blender, z up."""
    return x, -z, y


images = {}


def material(spec):
    """His part in its picture, or colour, times the even light, AMBIENT, and the sun's light on it, from 0 away from the
    sun to 1 facing it, with no shading of Blender's own."""
    m = bpy.data.materials.new(spec['name'] or 'part')
    m.use_nodes = True
    nodes, links = m.node_tree.nodes, m.node_tree.links
    nodes.remove(nodes['Principled BSDF'])
    light = nodes.new('ShaderNodeBsdfDiffuse')
    lit = nodes.new('ShaderNodeShaderToRGB')
    links.new(light.outputs['BSDF'], lit.inputs['Shader'])
    shade = nodes.new('ShaderNodeMath')
    shade.inputs[1].default_value = AMBIENT
    links.new(lit.outputs['Color'], shade.inputs[0])
    paint = nodes.new('ShaderNodeMix')
    paint.data_type = 'RGBA'
    paint.blend_type = 'MULTIPLY'
    paint.inputs['Factor'].default_value = 1
    links.new(shade.outputs['Value'], paint.inputs['B'])
    glow = nodes.new('ShaderNodeEmission')
    links.new(paint.outputs['Result'], glow.inputs['Color'])
    surface = glow.outputs['Emission']
    if spec['map']:
        path = os.path.join(root, spec['map'])
        if path not in images:
            images[path] = bpy.data.images.load(path)
        tex = nodes.new('ShaderNodeTexImage')
        tex.image = images[path]
        tex.interpolation = 'Closest'
        # the picture's own colours: a model's grey material colour only darkens it
        links.new(tex.outputs['Color'], paint.inputs['A'])
        if spec['alphaTest'] or spec['transparent']:
            # what the picture leaves out is not drawn
            clear = nodes.new('ShaderNodeBsdfTransparent')
            mix = nodes.new('ShaderNodeMixShader')
            links.new(tex.outputs['Alpha'], mix.inputs['Fac'])
            links.new(clear.outputs['BSDF'], mix.inputs[1])
            links.new(surface, mix.inputs[2])
            surface = mix.outputs['Shader']
            m.surface_render_method = 'DITHERED'
    else:
        paint.inputs['A'].default_value = (*spec['color'], 1)
    links.new(surface, nodes['Material Output'].inputs['Surface'])
    m.use_backface_culling = not spec['bothSides']
    return m


objects = []
for spec in data['meshes']:
    index = spec['index']
    shape = next(iter(spec['shapes'].values()))[0]
    # three.js gives each triangle its own corners: corners at one place become one point again, or every edge of every
    # triangle would be a border, and Freestyle would draw a black line along each
    point_of, kept = {}, []
    for i in range(len(shape) // 3):
        kept.append(point_of.setdefault(tuple(round(c, 4) for c in shape[i * 3:i * 3 + 3]), len(point_of)))
    first = [0] * len(point_of)
    for i, p in reversed(list(enumerate(kept))):
        first[p] = i
    triangles = [t for t in range(len(index) // 3) if len({kept[v] for v in index[t * 3:t * 3 + 3]}) == 3]
    mesh = bpy.data.meshes.new(spec['name'][:60])
    mesh.from_pydata([blender(*shape[i * 3:i * 3 + 3]) for i in first], [],
        [[kept[v] for v in index[t * 3:t * 3 + 3]] for t in triangles])
    for m in spec['materials']:
        mesh.materials.append(material(m))
    material_of = [0] * (len(index) // 3)
    for group in spec['groups']:
        for t in range(group['start'] // 3, min((group['start'] + group['count']) // 3, len(material_of))):
            material_of[t] = group['material']
    mesh.polygons.foreach_set('material_index', [material_of[t] for t in triangles])
    if spec['uv']:
        uv = spec['uv']
        layer = mesh.uv_layers.new()
        layer.data.foreach_set('uv', [c for t in triangles for v in index[t * 3:t * 3 + 3] for c in uv[v * 2:v * 2 + 2]])
    mesh.update()
    o = bpy.data.objects.new(mesh.name, mesh)
    scene.collection.objects.link(o)
    objects.append((o, spec, first))

# light and look
scene.render.engine = 'BLENDER_EEVEE_NEXT'
scene.render.film_transparent = True
world = bpy.data.worlds.new('w'); scene.world = world; world.use_nodes = True
sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); scene.collection.objects.link(sun)
# only the sun, whose light the materials add to the even light; a sun of pi lights a white surface facing it white
world.node_tree.nodes['Background'].inputs[1].default_value = 0
sun.data.energy = math.pi
# as on the catalogue's figure, he casts no shadow on himself, which would darken half of him
sun.data.use_shadow = False
sun.rotation_euler = Vector(blender(20, 50, 20)).to_track_quat('Z', 'Y').to_euler()
scene.view_settings.view_transform = 'Standard'
scene.render.resolution_x, scene.render.resolution_y = W, H
# the black lines of the project's pixel art
scene.render.use_freestyle = True
scene.render.filter_size = .5
scene.render.line_thickness_mode = 'ABSOLUTE'
scene.render.line_thickness = 1
fs = scene.view_layers[0].freestyle_settings
lineset = fs.linesets[0] if len(fs.linesets) else fs.linesets.new('lines')
if lineset.linestyle is None:
    lineset.linestyle = bpy.data.linestyles.new('ink')
# his outline, where a part of him passes before another, and where one material meets another; lines along every
# border of his parts made a fifth of him black and darkened him
lineset.select_silhouette = lineset.select_border = lineset.select_crease = False
lineset.select_external_contour = lineset.select_contour = lineset.select_material_boundary = True
lineset.linestyle.color = (0, 0, 0)
lineset.linestyle.thickness = 1

cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); scene.collection.objects.link(cam); scene.camera = cam
cam.data.type = 'ORTHO'
cam.data.ortho_scale = W / PPM
ox, _, oz = data['origin']
# from his right side, three.js +z, looking back across him; screen right is +x, where he faces
cam.location = (ox + (W / 2 - FEET) / PPM, -oz - 10, (H / 2 - GROUND) / -PPM)
cam.rotation_euler = (math.pi / 2, 0, 0)
muzzles = {}
for clip, shapes in data['meshes'][0]['shapes'].items():
    for i in range(len(shapes)):
        for o, spec, first in objects:
            shape = spec['shapes'][clip][i]
            o.data.vertices.foreach_set('co', [c for k in first for c in blender(*shape[k * 3:k * 3 + 3])])
            o.data.update()
        scene.render.filepath = f'{out}_{clip}_{i}.png'
        bpy.ops.render.render(write_still=True)
        m = data['muzzles'].get(clip, [None] * (i + 1))[i]
        muzzles.setdefault(clip, []).append(m and [round(FEET + (m[0] - ox) * PPM), round(GROUND - m[1] * PPM)])
json.dump(muzzles, open(f'{out}-muzzles.json', 'w'))
