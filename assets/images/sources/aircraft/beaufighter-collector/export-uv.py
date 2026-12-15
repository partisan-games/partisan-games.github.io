"""Inspect actual front cowl UVs numerically, without rendering the model."""
from pathlib import Path
import json
import bpy

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(ROOT / 'assets/models/aircraft/bristol-beaufighter/model.glb'))
bpy.context.view_layer.update()
result = {}
for obj in bpy.context.scene.objects:
    if obj.type != 'MESH':
        continue
    for face in obj.data.polygons:
        name = obj.data.materials[face.material_index].name
        if name not in ['Material_1', 'Material_96']:
            continue
        result.setdefault(name, []).append([{
            'uv': [float(obj.data.uv_layers.active.data[i].uv.x), float(1 - obj.data.uv_layers.active.data[i].uv.y)],
            'point': list(obj.matrix_world @ obj.data.vertices[obj.data.loops[i].vertex_index].co)
        } for i in face.loop_indices])
(HERE / 'surface-polygons.json').write_text(json.dumps(result), encoding='utf-8')
