"""Blender -b --factory-startup -P this-file: export numeric UV/world correspondence, no render."""
from pathlib import Path
import json
import bpy

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(ROOT / 'assets/models/aircraft/junkers-ju-87-lowpoly-2/art-source/model.glb'))
bpy.context.view_layer.update()
result = {}
for obj in bpy.context.scene.objects:
    if obj.type != 'MESH' or not obj.data.uv_layers.active:
        continue
    for face in obj.data.polygons:
        points = []
        for index in face.loop_indices:
            uv = obj.data.uv_layers.active.data[index].uv
            point = obj.matrix_world @ obj.data.vertices[obj.data.loops[index].vertex_index].co
            points.append({'uv': [float(uv.x), float(1 - uv.y)], 'point': list(point)})
        result.setdefault(obj.data.materials[face.material_index].name, []).append(points)
(HERE / 'surface-polygons.json').write_text(json.dumps(result), encoding='utf-8')
