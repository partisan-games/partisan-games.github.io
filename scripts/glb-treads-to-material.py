"""Moves the treads of a GLB's wheels, or with --whole the whole wheels, into a material of their own, a copy of theirs with its picture, so that the
catalog's bare look can give them the colour of rubber (BARE_COLOURS in scripts/paint-vehicles.py) while the body takes
the vehicle's paint. A wheel is a mesh whose name starts with one of PREFIXES; its tread is each face whose normal
lies across its axle, the mesh's thinnest side; --whole is for a wheel whose side is one face, tyre and hub.

blender -b --factory-startup -P scripts/glb-treads-to-material.py -- in.glb out.glb PREFIX[,PREFIX…] [NAME tyre] [--whole]
"""
import bpy, sys
a = sys.argv[sys.argv.index('--')+1:]
WHOLE = '--whole' in a
a = [x for x in a if x != '--whole']
PREFIXES, NAME = tuple(a[2].split(',')), a[3] if len(a) > 3 else 'tyre'
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=a[0])
copies, n = {}, 0
for ob in [o for o in bpy.context.scene.objects if o.type == 'MESH' and o.name.startswith(PREFIXES)]:
    me = ob.data
    sides = [max(v.co[i] for v in me.vertices) - min(v.co[i] for v in me.vertices) for i in range(3)]
    axle = sides.index(min(sides))
    for p in me.polygons:
        if not WHOLE and abs(p.normal[axle]) > .5: continue
        source = me.materials[p.material_index]
        if source not in copies:
            copies[source] = source.copy()
            copies[source].name = NAME
        if copies[source].name not in me.materials:
            me.materials.append(copies[source])
        p.material_index = list(me.materials).index(copies[source])
        n += 1
print('TREADS', n)
bpy.ops.export_scene.gltf(filepath=a[1], export_format='GLB', export_draco_mesh_compression_enable=False)
