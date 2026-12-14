"""A light model of a print with the look of the full one: the full print's relief and the shade of its gaps baked onto
a shrunk copy (scripts/stl-decimate.py) as two pictures, a normal map and a grey shade the material's colour
multiplies, so stones and boards keep their crevices and grain at a tenth of the triangles.

blender -b --factory-startup -P scripts/stl-bake-lowpoly.py -- full.stl light.stl out.glb MATERIAL [SIZE]

Both STLs are in metres with z up, the light one shrunk from the full one; the model stands on the ground at its
middle, in the material MATERIAL (its colour set by scripts/paint-vehicles.py, GLB_COLOURS), its pictures SIZE pixels
(512). Then scripts/glb-textures-webp.py, paint-vehicles and Draco; it needs no glb-bake-occlusion.py, as its shade is
in the picture, finer than corners could carry it.
"""
import math
import sys

import bmesh
import bpy
import numpy as np
from mathutils import Matrix

argv = sys.argv[sys.argv.index('--') + 1:]
full_path, light_path, target, material_name = argv[:4]
size = int(argv[4]) if len(argv) > 4 else 512
# how dark a crevice that sees no sky is, of the paint, as in scripts/glb-bake-occlusion.py
DEEPEST = .35
# how far the shade looks for what hides the sky, and how far the bake searches for the full surface, in metres
SHADE_REACH, CAGE = .15, .04

bpy.ops.wm.read_factory_settings(use_empty=True)


def imported(path):
    bpy.ops.wm.stl_import(filepath=path, up_axis='Z', forward_axis='Y')
    piece = bpy.context.selected_objects[0]
    mesh = bmesh.new()
    mesh.from_mesh(piece.data)
    bmesh.ops.remove_doubles(mesh, verts=mesh.verts, dist=1e-5)
    mesh.to_mesh(piece.data)
    mesh.free()
    return piece


full, light = imported(full_path), imported(light_path)
corners = [corner.co for corner in light.data.vertices]
low = [min(corner[axis] for corner in corners) for axis in range(3)]
high = [max(corner[axis] for corner in corners) for axis in range(3)]
middle = Matrix.Translation([-(low[0] + high[0]) / 2, -(low[1] + high[1]) / 2, -low[2]])
for piece in (full, light):
    piece.data.transform(middle)
full.data.shade_smooth()

bpy.ops.object.select_all(action='DESELECT')
light.select_set(True)
bpy.context.view_layer.objects.active = light
# edges sharper than this stay sharp, as a crate's, and the relief need not bend a rounded corner back into one
bpy.ops.object.shade_smooth_by_angle(angle=math.radians(60))

bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=.004)
bpy.ops.object.mode_set(mode='OBJECT')


def picture(name, colour_space):
    # set now: a generated picture changed to another colour space later is drawn anew, blank
    image = bpy.data.images.new(name, size, size, alpha=False)
    image.colorspace_settings.name = colour_space
    return image


material = bpy.data.materials.new(material_name)
material.use_nodes = True
nodes, links = material.node_tree.nodes, material.node_tree.links
surface = nodes['Principled BSDF']
surface.inputs['Roughness'].default_value = .9
shade_node, relief_node = nodes.new('ShaderNodeTexImage'), nodes.new('ShaderNodeTexImage')
shade_node.image, relief_node.image = picture('shade', 'sRGB'), picture('relief', 'Non-Color')
light.data.materials.append(material)

scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.device = 'CPU'
scene.cycles.samples = 64
scene.world = bpy.data.worlds.new('sky')
scene.world.light_settings.distance = SHADE_REACH
settings = scene.render.bake
settings.use_selected_to_active, settings.cage_extrusion, settings.max_ray_distance = True, CAGE, 2 * CAGE
settings.margin = 4
bpy.ops.object.select_all(action='DESELECT')
full.select_set(True)
light.select_set(True)
bpy.context.view_layer.objects.active = light

# the light copy lies over the full one in places: unseen by the rays, it does not shade the surface it is baked from
light.visible_diffuse = light.visible_glossy = light.visible_shadow = light.visible_transmission = False
for node, kind in ((shade_node, 'AO'), (relief_node, 'NORMAL')):
    nodes.active = node
    bpy.ops.object.bake(type=kind, use_clear=True)

# the shade lightened as the corner shade of the other models is: light comes back from the ground
pixels = np.array(shade_node.image.pixels[:]).reshape(-1, 4)
pixels[:, :3] = DEEPEST + (1 - DEEPEST) * pixels[:, :3]
shade_node.image.pixels[:] = pixels.ravel()
for node in (shade_node, relief_node):
    node.image.pack()
links.new(shade_node.outputs['Color'], surface.inputs['Base Color'])
normal_map = nodes.new('ShaderNodeNormalMap')
links.new(relief_node.outputs['Color'], normal_map.inputs['Color'])
links.new(normal_map.outputs['Normal'], surface.inputs['Normal'])

bpy.data.objects.remove(full)
light.visible_diffuse = light.visible_glossy = light.visible_shadow = light.visible_transmission = True
print('triangles', sum(len(face.vertices) - 2 for face in light.data.polygons))
bpy.ops.export_scene.gltf(filepath=target, export_format='GLB', export_apply=True, use_selection=False)
