"""Turn a binary FBX model without pictures into a GLB, so that the GLB scripts, as glb-decals.py, can work on it: its
meshes, their shade of corners and their materials stay. three.js reads an FBX colour as sRGB and a glTF colour factor
as linear, so each material's colour is turned linear; the corners' colours Blender turns itself.

python -B scripts/fbx-to-glb.py model.fbx out.glb
Blender (BLENDER, or the newest under Program Files) reads and writes the models.
"""
import os
import subprocess
import sys


def blender_export(model, out):
    """Inside Blender: `model` read and written as the GLB `out`, its materials' colours linear."""
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.fbx(filepath=model)
    for material in bpy.data.materials:
        surface = material.node_tree.nodes['Principled BSDF']
        base = surface.inputs['Base Color']
        base.default_value = [c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4
                              for c in base.default_value[:3]] + [base.default_value[3]]
        # dull, as the models from print STLs (scripts/stl-to-glb.py), not shining as the FBX's sheen made it
        surface.inputs['Roughness'].default_value = .85
    bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_yup=True, export_apply=True,
                              export_vertex_color='ACTIVE', export_texcoords=False)


if __name__ == '__main__':
    if 'bpy' in sys.modules:
        blender_export(*sys.argv[sys.argv.index('--') + 1:])
    else:
        sys.path.insert(0, os.path.dirname(__file__))
        from blender_tool import blender
        model, out = sys.argv[1:3]
        subprocess.run([blender(), '-b', '--python', __file__, '--', os.path.abspath(model), os.path.abspath(out)],
                       check=True, capture_output=True)
        print(f'{out}: from {model}')
