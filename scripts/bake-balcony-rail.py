"""Build a light balcony rail and window grille for the ruins building, as bake-narrow-boxcar.py builds the wooden wagon:
the iron bars of the rail's front and two sides and of the grille, some 5,500 triangles, become a flat card each, two
faces back to back, that carries a picture of them, transparent between the bars (the model is loaded with
`alphaTest`). The rail's own picture is all but black iron, so the parts left as they are, the balcony's floor and the
long top rails, take its mean colour from a patch of the new picture. The picture replaces Balcony_Rail.webp; only the
rail's geometry is written into the FBX, the rest byte for byte.

python -B scripts/bake-balcony-rail.py   (run from the repository root; rewrites the model and the picture)
Blender (BLENDER, or the newest under Program Files) draws the bars. Run on the original model, from Git history.
"""
import json
import os
import subprocess
import sys
import tempfile

FOLDER = 'assets/models/building/town/ruins-building'
RAIL = b'Object_Balcony_Rail.jpg'
# pixels of the picture for a unit of the model: the bars, some 4 thousandths thick, are 3 pixels or more
DENSITY = 800
PICTURE = 512
# each card, by the axis across it and how its faces are told by their middle (in the model's coordinates)
CARDS = {
    'front': (0, lambda x, y, z: x < -.066),
    'near side': (2, lambda x, y, z: z < -.665 and x >= -.066),
    'far side': (2, lambda x, y, z: -.215 < z < -.17 and x >= -.066),
    'grille': (0, lambda x, y, z: x > .13),
}


def card_of(middle):
    """The card a face with this middle is drawn on, or None for a face left as it is."""
    return next((name for name, (_, on) in CARDS.items() if on(*middle)), None)


def blender_draw(out):
    """Inside Blender: each card's bars drawn flat, in their own picture's colours on a clear ground, into `out`."""
    import bmesh
    import bpy
    from mathutils import Matrix, Vector
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.fbx(filepath=os.path.abspath(f'{FOLDER}/ruins-building.fbx'))
    rail = next(o for o in bpy.data.objects if o.name == RAIL.decode())
    for other in [o for o in bpy.data.objects if o.type == 'MESH' and o is not rail]:
        bpy.data.objects.remove(other)
    rail.matrix_world.identity()
    picture = bpy.data.images.load(os.path.abspath(f'{FOLDER}/Balcony_Rail.webp'))
    for node in rail.data.materials[0].node_tree.nodes:
        if node.type == 'TEX_IMAGE':
            node.image = picture
    scene = bpy.context.scene
    scene.render.engine = 'BLENDER_WORKBENCH'
    scene.display.shading.light = 'FLAT'
    scene.display.shading.color_type = 'TEXTURE'
    scene.view_settings.view_transform = 'Standard'
    scene.render.film_transparent = True
    scene.render.image_settings.color_mode = 'RGBA'
    camera = bpy.data.objects.new('camera', bpy.data.cameras.new('camera'))
    scene.collection.objects.link(camera)
    scene.camera = camera
    camera.data.type = 'ORTHO'
    camera.data.clip_start, camera.data.clip_end = 1e-4, 10
    source = rail.data.copy()
    cards = {}
    for name, (across, _) in CARDS.items():
        mesh = bmesh.new()
        mesh.from_mesh(source)
        bmesh.ops.delete(mesh, geom=[f for f in mesh.faces if card_of(f.calc_center_median()) != name], context='FACES')
        mesh.to_mesh(rail.data)
        corners = [v.co for v in mesh.verts]
        low = Vector([min(c[i] for c in corners) for i in range(3)])
        high = Vector([max(c[i] for c in corners) for i in range(3)])
        mesh.free()
        # seen from the low side of the axis across, up the model's y; the picture's right then runs along `right`
        look = Vector([1 if i == across else 0 for i in range(3)])
        up = Vector((0, 1, 0))
        right = look.cross(up)
        width, height = abs(right.dot(high - low)), high.y - low.y
        pixels = [max(1, round(width * DENSITY)), max(1, round(height * DENSITY))]
        scene.render.resolution_x, scene.render.resolution_y = pixels
        camera.data.ortho_scale = max(width, height)
        camera.location = (low + high) / 2 - look
        camera.rotation_euler = Matrix((right, up, -look)).transposed().to_euler()
        scene.render.filepath = os.path.join(out, f'{name}.png')
        bpy.ops.render.render(write_still=True)
        cards[name] = {'low': list(low), 'high': list(high), 'right': list(right), 'pixels': pixels}
    with open(os.path.join(out, 'cards.json'), 'w') as file:
        json.dump(cards, file)


if '--' in sys.argv:
    blender_draw(sys.argv[sys.argv.index('--') + 1])
    sys.exit()

import importlib.util  # noqa: E402
from pathlib import Path  # noqa: E402

import numpy as np  # noqa: E402
from PIL import Image  # noqa: E402
from blender_tool import blender  # noqa: E402

spec = importlib.util.spec_from_file_location('fbx_patch', Path(__file__).with_name('fbx-patch.py'))
fp = importlib.util.module_from_spec(spec)
spec.loader.exec_module(fp)
# the square of the picture that the parts left as they are take their colour from
PATCH = 8
GAP = 2


def packed(cards):
    """Each card's place in the picture, (left, top) in pixels, in rows from the top, and the patch's after them."""
    places, x, y, row = {}, 0, 0, 0
    for name, card in sorted(cards.items(), key=lambda item: -item[1]['pixels'][1]):
        width, height = card['pixels']
        if x + width > PICTURE:
            x, y, row = 0, y + row + GAP, 0
        places[name] = (x, y)
        x, row = x + width + GAP, max(row, height)
    assert y + row + GAP + PATCH <= PICTURE, 'the cards do not fit the picture'
    return places, (0, y + row + GAP)


def picture_of(folder, cards, places, patch):
    """The new picture: each card's drawing in its place, and the mean colour of their bars in the patch."""
    canvas = np.zeros((PICTURE, PICTURE, 4), np.uint8)
    for name, (x, y) in places.items():
        drawn = np.asarray(Image.open(os.path.join(folder, f'{name}.png')).convert('RGBA'))
        canvas[y:y + drawn.shape[0], x:x + drawn.shape[1]] = drawn
    bars = canvas[canvas[..., 3] > 127]
    canvas[patch[1]:patch[1] + PATCH, patch[0]:patch[0] + PATCH] = list(bars[:, :3].mean(axis=0).round()) + [255]
    return Image.fromarray(canvas)


def rail_geometry(nodes):
    objects = next(n for n in nodes if n[0] == b'Objects')[3]
    by_id = {fp.ids(n)[0]: n for n in objects if n[0] in (b'Model', b'Geometry')}
    model = next(i for i, n in by_id.items() if n[0] == b'Model' and fp.read_props(n[1], 0, n[2])[1][5:].startswith(RAIL))
    connections = next(n for n in nodes if n[0] == b'Connections')[3]
    geometry = next(child for child, parent in (fp.ids(c)[:2] for c in connections)
                    if parent == model and by_id.get(child, (None,))[0] == b'Geometry')
    return by_id[geometry]


def rebuilt(geometry, cards, places, patch):
    """The rail's geometry with each card's faces replaced by the card, the rest pointing at the patch."""
    points = np.array(fp.array(fp.child(geometry, b'Vertices')[1])).reshape(-1, 3)
    indices = np.array(fp.array(fp.child(geometry, b'PolygonVertexIndex')[1]))
    ends = np.flatnonzero(indices < 0)
    polygons = np.split(np.where(indices < 0, ~indices, indices), ends[:-1] + 1)
    kept = [polygon for polygon in polygons if card_of(points[polygon].mean(axis=0)) is None]
    middle = [(patch[0] + PATCH / 2) / PICTURE, 1 - (patch[1] + PATCH / 2) / PICTURE]
    new_points = [tuple(p) for p in points]
    new_polygons, uvs = [list(p) for p in kept], [middle] * sum(len(p) for p in kept)
    for name, card in cards.items():
        low, high, right = np.array(card['low']), np.array(card['high']), np.array(card['right'])
        across = CARDS[name][0]
        plane = (low[across] + high[across]) / 2
        along = int(np.flatnonzero(right)[0])
        x, y = places[name]
        width, height = card['pixels']
        corners = []
        for side, up in ((0, 0), (1, 0), (1, 1), (0, 1)):
            point = low.copy()
            point[across] = plane
            point[along] = (low if (side == 0) == (right[along] > 0) else high)[along]
            point[1] = (low if up == 0 else high)[1]
            corners.append((point, ((x + side * width) / PICTURE, 1 - (y + (1 - up) * height) / PICTURE)))
        start = len(new_points)
        new_points += [tuple(point) for point, _ in corners]
        for order in ((0, 1, 2, 3), (3, 2, 1, 0)):
            new_polygons.append([start + i for i in order])
            uvs += [corners[i][1] for i in order]
    used = sorted({i for polygon in new_polygons for i in polygon})
    renumbered = {old: new for new, old in enumerate(used)}
    new_points = [new_points[i] for i in used]
    flat = []
    for polygon in new_polygons:
        polygon = [renumbered[i] for i in polygon]
        flat += polygon[:-1] + [~polygon[-1]]
    uv, uv_index = np.unique(np.array(uvs, np.float64), axis=0, return_inverse=True)
    fp.set_array(geometry, b'Vertices', fp.child(geometry, b'Vertices')[1][:1], np.ravel(new_points).tolist())
    fp.set_array(geometry, b'PolygonVertexIndex', b'i', flat)
    layer = fp.child(geometry, b'LayerElementUV')
    fp.set_array(layer, b'UV', fp.child(layer, b'UV')[1][:1], uv.ravel().tolist())
    fp.set_array(layer, b'UVIndex', b'i', uv_index.ravel().tolist())
    return sum(len(p) - 2 for p in polygons), sum(len(p) - 2 for p in new_polygons)


if __name__ == '__main__':
    model = f'{FOLDER}/ruins-building.fbx'
    with tempfile.TemporaryDirectory() as folder:
        subprocess.run([blender(), '-b', '--factory-startup', '-P', os.path.abspath(__file__), '--', folder],
                       check=True, capture_output=True)
        cards = json.load(open(os.path.join(folder, 'cards.json')))
        places, patch = packed(cards)
        picture = picture_of(folder, cards, places, patch)
    head, nodes, footer = fp.load(model)
    before, after = rebuilt(rail_geometry(nodes), cards, places, patch)
    fp.save(model, head, nodes, footer)
    picture.save(f'{FOLDER}/Balcony_Rail.webp', quality=90)
    print(f'{model}: the rail {before} triangles, now {after}')
