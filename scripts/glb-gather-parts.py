"""Gather a GLB's parts under one new node NAME, each kept where it stands, as glb-group-nodes.py does for parts of one
parent: these may hang under different ones, as a plane's wheels and legs do under the nodes of its wings and tail.

blender -b --factory-startup -P scripts/glb-gather-parts.py -- model.glb NAME NODE [...]   (rewrites the file in place)
"""
import sys

import bpy

source, name, *names = sys.argv[sys.argv.index('--') + 1:]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=source)
parts = [bpy.data.objects[part] for part in names]
holder = bpy.data.objects.new(name, None)
# under the model's root, which turns and scales it as the import set it
root = parts[0]
while root.parent:
    root = root.parent
bpy.context.scene.collection.objects.link(holder)
holder.parent = root
bpy.context.view_layer.update()
for part in parts:
    placed = part.matrix_world.copy()
    part.parent = holder
    part.matrix_world = placed
print(f'{name}: {len(parts)} parts')
bpy.ops.export_scene.gltf(filepath=source, export_format='GLB', export_image_format='WEBP')
