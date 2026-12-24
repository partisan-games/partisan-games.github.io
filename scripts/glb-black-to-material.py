"""Moves the faces of a textured GLB that are black in its picture into a material of their own without it, so that
the catalog's bare look, which paints a white material in the vehicle's paint, leaves them dark: a face is black when the
picture of its material is darker than LIMIT and opaque under its centre, and it moves only in a loose piece where such faces are at least SHARE of
all, so that a big face of the body spanning a black part of the picture stays. The material is then coloured through
GLB_COLOURS in scripts/paint-vehicles.py.

blender -b --factory-startup -P scripts/glb-black-to-material.py -- in.glb out.glb [LIMIT .12] [SHARE .3] [NAME tyre]
"""
import bpy, bmesh, sys, numpy as np
a = sys.argv[sys.argv.index('--')+1:]
LIMIT, SHARE = (float(a[k]) if len(a) > k else d for k, d in ((2, .12), (3, .3)))
NAME = a[4] if len(a) > 4 else 'tyre'
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=a[0])
pictures = {}


def picture(material):
    """The base colour picture of a material as rows of RGBA from the top, or none."""
    if material not in pictures:
        node = next((n for n in material.node_tree.nodes if n.type == 'TEX_IMAGE' and n.image), None) if material and material.use_nodes else None
        w, h = node.image.size if node else (0, 0)
        pictures[material] = np.array(node.image.pixels[:]).reshape(h, w, 4)[::-1] if node else None
    return pictures[material]


tyre = bpy.data.materials.new(NAME)
n = total = 0
for ob in [o for o in bpy.context.scene.objects if o.type == 'MESH']:
    ob.data.materials.append(tyre)
    k = len(ob.data.materials) - 1
    bm = bmesh.new(); bm.from_mesh(ob.data); bm.faces.ensure_lookup_table()
    uvl = bm.loops.layers.uv.active
    def dark(f):
        img = picture(ob.data.materials[f.material_index])
        if img is None: return False
        H, W = img.shape[:2]
        u = sum(l[uvl].uv.x for l in f.loops) / len(f.loops); v = sum(l[uvl].uv.y for l in f.loops) / len(f.loops)
        texel = img[int((1 - v % 1) * H) % H, int((u % 1) * W) % W]
        return texel[:3].mean() < LIMIT and texel[3] > .5
    seen = set()
    for f in bm.faces:
        if f.index in seen: continue
        island, stack = [], [f]; seen.add(f.index)
        while stack:
            g = stack.pop(); island.append(g)
            for e in g.edges:
                for h in e.link_faces:
                    if h.index not in seen: seen.add(h.index); stack.append(h)
        black = [g for g in island if dark(g)]
        total += len(island)
        if len(black) >= SHARE * len(island):
            for g in black: g.material_index = k
            n += len(black)
    bm.to_mesh(ob.data); bm.free()
print('TYRE', n, 'of', total)
bpy.ops.export_scene.gltf(filepath=a[1], export_format='GLB', export_draco_mesh_compression_enable=False)
