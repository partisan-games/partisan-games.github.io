"""Render a model as the picture of a start-screen choice, as the bombers of Ratweek have: seen from the front quarter
and a little above, on a sky-blue ground, 300 × 256 PNG.

blender -b --factory-startup -P scripts/choice-picture.py -- model.(glb|fbx) out.png [turn degrees] [distance]

The camera stands `distance` times the model's diagonal away, 1.9 by default; Vožnja za Split's cars stand closer, 1.45,
so they show big (owner).
"""
import math
import sys

import bpy
from mathutils import Vector

args = sys.argv[sys.argv.index('--') + 1:]
source, out = args[:2]
turn = float(args[2]) if len(args) > 2 else 0
distance = float(args[3]) if len(args) > 3 else 1.9

bpy.ops.wm.read_factory_settings(use_empty=True)
if source.lower().endswith('.fbx'):
    bpy.ops.import_scene.fbx(filepath=source)
else:
    bpy.ops.import_scene.gltf(filepath=source)
bpy.context.view_layer.update()
points = [obj.matrix_world @ Vector(corner) for obj in bpy.context.scene.objects if obj.type == 'MESH' for corner in obj.bound_box]
low = Vector(min(p[i] for p in points) for i in range(3))
high = Vector(max(p[i] for p in points) for i in range(3))
middle, size = (low + high) / 2, (high - low).length

scene = bpy.context.scene
scene.render.engine = 'BLENDER_EEVEE_NEXT'
scene.render.resolution_x, scene.render.resolution_y = 300, 256
scene.render.film_transparent = False
world = bpy.data.worlds.new('sky')
world.use_nodes = True
world.node_tree.nodes['Background'].inputs[0].default_value = (0.45, 0.65, 0.9, 1)
scene.world = world
scene.view_settings.view_transform = 'Standard'

angle = math.radians(35 + turn)
camera = bpy.data.objects.new('camera', bpy.data.cameras.new('camera'))
camera.data.lens = 50
camera.location = middle + Vector((math.cos(angle), math.sin(angle), .45)).normalized() * size * distance
camera.rotation_euler = (middle - camera.location).to_track_quat('-Z', 'Y').to_euler()
scene.collection.objects.link(camera)
scene.camera = camera
sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN'))
sun.data.energy = 4
sun.rotation_euler = (math.radians(40), 0, math.radians(30))
scene.collection.objects.link(sun)

scene.render.filepath = out
bpy.ops.render.render(write_still=True)
