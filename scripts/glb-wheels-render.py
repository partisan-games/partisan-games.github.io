"""Render a vehicle GLB with its wheels rolled and its steered wheels turned, to check `glb-wheels.py`: three views, from
the side, the front quarter and above, as PNG files `<prefix>-side.png`, `-quarter.png` and `-top.png`.

blender -b --factory-startup -P scripts/glb-wheels-render.py -- model.glb prefix [roll degrees] [steer degrees]
"""
import math
import sys

import bpy
from mathutils import Euler, Quaternion, Vector

args = sys.argv[sys.argv.index('--') + 1:]
source, prefix = args[:2]
roll, steer = (float(value) for value in (args[2:] + ['40', '28'])[:2])

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=source)
for obj in bpy.context.scene.objects:
    if obj.name.startswith('steer-'):
        obj.rotation_mode = 'QUATERNION'
        obj.rotation_quaternion = Quaternion((0, 0, 1), math.radians(steer))
    elif obj.name.startswith('wheel-'):
        x, y, z = obj['axle']
        obj.rotation_mode = 'QUATERNION'
        # glTF's (x, y, z) is Blender's (x, -z, y)
        obj.rotation_quaternion = Quaternion(Vector((x, -z, y)), math.radians(roll))
bpy.context.view_layer.update()
points = [obj.matrix_world @ Vector(corner) for obj in bpy.context.scene.objects if obj.type == 'MESH' for corner in obj.bound_box]
low = Vector(min(p[i] for p in points) for i in range(3))
high = Vector(max(p[i] for p in points) for i in range(3))
centre, size = (low + high) / 2, (high - low).length

scene = bpy.context.scene
scene.render.engine = 'BLENDER_WORKBENCH'
scene.display.shading.light = 'STUDIO'
scene.display.shading.color_type = 'MATERIAL'
scene.render.resolution_x, scene.render.resolution_y = 1200, 800
scene.world = bpy.data.worlds.new('w')
scene.world.color = (.8, .85, .9)
camera = bpy.data.objects.new('c', bpy.data.cameras.new('c'))
scene.collection.objects.link(camera)
camera.data.type = 'ORTHO'
camera.data.ortho_scale = size * 1.05
scene.camera = camera
views = {'side': (0, -1, .08), 'quarter': (1, -1, .6), 'below': (0, -.001, -1)}
for name, direction in views.items():
    direction = Vector(direction).normalized()
    camera.location = centre + direction * size * 2
    camera.rotation_euler = (-direction).to_track_quat('-Z', 'Y').to_euler()
    scene.render.filepath = f'{prefix}-{name}.png'
    bpy.ops.render.render(write_still=True)
