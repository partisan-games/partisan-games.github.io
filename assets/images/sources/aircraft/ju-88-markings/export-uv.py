"""Export only numerical body UV/world coordinates, without a model render."""
from pathlib import Path
import json
import bpy

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(ROOT / 'assets/models/aircraft/junkers-ju-88/model.glb'))
bpy.context.view_layer.update()
result = []
for obj in bpy.context.scene.objects:
    if obj.type != 'MESH':
        continue
    for face in obj.data.polygons:
        if obj.data.materials[face.material_index].name != 'Main_Plane_Body':
            continue
        result.append([{'uv': list(obj.data.uv_layers.active.data[i].uv),
                        'point': list(obj.matrix_world @ obj.data.vertices[obj.data.loops[i].vertex_index].co)}
                       for i in face.loop_indices])
(HERE / 'surface-polygons.json').write_text(json.dumps(result), encoding='utf-8')
