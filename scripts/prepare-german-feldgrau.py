"""
German soldiers in feldgrau (docs/PLAN.md, AR-11): the field grey of the army, the green grey of the M36 tunic, on
the textures of models whose own uniform is of another colour, their cloth recoloured and its folds kept, its
insignia, leather and skin as they are.

Usage, from the repository root:
  python -B scripts/prepare-german-feldgrau.py
Blender (BLENDER, or the newest under Program Files) reads each model's embedded textures.
"""
import json
import os
import subprocess
import sys
import tempfile

SOLDIERS = 'assets/models/character/soldier'


def blender_textures(model, out):
    """
    Inside Blender: each colour texture of `model` into `out`, as <its name>.png, and in hands.json the texture
    polygons of the faces that follow his hands, by their material, as x, y shares of the picture.
    """
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.fbx(filepath=model)
    for image in bpy.data.images:
        if image.has_data:
            image.filepath_raw = os.path.join(out, image.name + '.png')
            image.file_format = 'PNG'
            image.save()
    hands = {}
    for part in (part for part in bpy.data.objects if part.type == 'MESH'):
        mesh, bones = part.data, {group.index: group.name for group in part.vertex_groups}
        uv = mesh.uv_layers.active.data
        for face in mesh.polygons:
            first = mesh.vertices[face.vertices[0]]
            if not first.groups or 'Hand' not in bones[max(first.groups, key=lambda group: group.weight).group]:
                continue
            points = [uv[loop].uv for loop in face.loop_indices]
            # a face laid over the picture a whole number of times
            over = min(int(v // 1) for _, v in points)
            material = mesh.materials[face.material_index].name
            hands.setdefault(material, []).append([(u, 1 - v + over) for u, v in points])
    with open(os.path.join(out, 'hands.json'), 'w') as file:
        json.dump(hands, file)


if '--' in sys.argv:
    blender_textures(*sys.argv[sys.argv.index('--') + 1:])
    sys.exit()

import numpy as np
from PIL import Image, ImageDraw
from blender_tool import blender

# the Wehrmacht's standard feldgrau from 1935 to the end of the war, RAL 6006 Grauoliv (owner, 2026-12-03), as the
# HEX of docs/references/ww2-yu/nemacke-uniforme/istrazivanje.md: the colour of its paint, as its cloth had none
FELDGRAU = np.array([0x40, 0x43, 0x3B]) / 255

# each model's recoloured textures, by the name of its embedded texture: which pixels are cloth, by hue, saturation
# and value, each 0 to 1, and place, x and y as shares of the picture; the box of each part kept as it is (`keep`), as
# x, y, x, y shares, and the faces of a material that follow his hands, his gloves (`gloves`); the pixels painted over
# as cloth, each with the light of the cloth a share of the picture's width to its left (`cover`, picks and shares); and
# how much of the cloth's light and shade it keeps (`contrast`)
MODELS = {
    # his black SS uniform, a uniform of the black SS, not of the field; his collar patches and shoulder straps black
    # as they are, and the party's armband and the red stripes of a general's trousers gone from a soldier in the field
    'german-machine-gunner': {
        '37547580.jpg': {'out': 'feldgrau/tunic.webp',
                         # the dark of his cloth, whose hue and saturation are noise
                         'cloth': lambda h, s, v, x, y: (v < .4) & ((s < .3) | (v < .15)),
                         'keep': [(.03, .02, .18, .09), (.12, .01, .18, .09), (0, .24, .05, .37)],
                         'gloves': 'mat_17-37547580.jpg',
                         # the armband on his sleeve, as the sleeve to its left but for the badge beside it
                         'cover': [(lambda h, s, v, x, y: (x >= .87) & (x < .962) & (y < .345), .15)], 'contrast': .55},
        '3754B440.jpg': {'out': 'feldgrau/trousers.webp',
                         # the cloth above his boots, but for the dark of his tunic's tails at its corners
                         'cloth': lambda h, s, v, x, y: (y < .62) & ~((y < .26) & ((x < .1) | (x > .86))),
                         'cover': [(lambda h, s, v, x, y: (y < .62) & (x > .42) & (x < .56) & ((h < .08) | (h > .88))
                                    & (s > .2), 1 / 12)],
                         'contrast': .7},
        # the shell of his steel helmet, painted in the field as his uniform; its liner, eagle and colours, of other
        # faces of the picture, as they are
        '278A3DA0.jpg': {'out': 'feldgrau/helmet.webp',
                         # the grey of its paint, without the black between the parts of the picture
                         'cloth': lambda h, s, v, x, y: (s < .3) & (v > .06) & (v < .45), 'contrast': .55},
    },
}

# the project's own textures, by their file under SOLDIERS, recoloured as MODELS
FILES = {
    # the simple rifleman's pixel art cloth (owner, 2026-12-03); his chevron and oak leaves, helmet, gas-mask can,
    # belt, puttees and rifle as they are
    'german-lowpoly/pixel-art/uniform.webp': {
        'out': 'german-lowpoly/feldgrau/uniform.webp',
        # the olive of his cloth, on the islands of his tunic, sleeves and trousers, below the edge of his helmet
        'cloth': lambda h, s, v, x, y: (h > .11) & (h < .22) & (s > .07) & (s < .4) & (v > .16) & (v < .51)
        & ((x < .73) | ((x < .83) & (y > .251 + (x - .723) * .61) & (y < .49))) & (y < .89)
        & ~((x > .445) & (x < .51) & (y > .49)) & ~((x > .5) & (y > .83)),
        'contrast': 1},
}


def recolor(picture, spec, hands):
    """`picture`, its cloth in feldgrau as `spec` picks it, but for the gloves of `hands`."""
    rgb = np.asarray(picture.convert('RGB'), float) / 255
    h, s, v = (channel for channel in np.moveaxis(np.asarray(picture.convert('RGB').convert('HSV'), float) / 255, 2, 0))
    y, x = np.mgrid[0:rgb.shape[0], 0:rgb.shape[1]]
    x, y = x / rgb.shape[1], y / rgb.shape[0]
    cloth = spec['cloth'](h, s, v, x, y)
    for left, top, right, bottom in spec.get('keep', ()):
        cloth &= ~((x >= left) & (x < right) & (y >= top) & (y < bottom))
    if 'gloves' in spec:
        gloves = Image.new('1', picture.size)
        for face in hands[spec['gloves']]:
            ImageDraw.Draw(gloves).polygon([(u * picture.width, v * picture.height) for u, v in face], fill=1)
        cloth &= ~np.asarray(gloves)
    light = v.copy()
    for pick, share in spec.get('cover', ()):
        covered = pick(h, s, v, x, y)
        light[covered] = np.roll(v, round(share * rgb.shape[1]), axis=1)[covered]
        cloth |= covered
    middle = np.median(light[cloth])
    share = 1 + (light / middle - 1) * spec['contrast']
    out = rgb.copy()
    out[cloth] = np.clip(FELDGRAU * share[cloth, None], 0, 1)
    return Image.fromarray((out * 255).round().astype(np.uint8))


if __name__ == '__main__':
    for name, textures in MODELS.items():
        with tempfile.TemporaryDirectory() as source:
            subprocess.run([blender(), '-b', '--factory-startup', '-P', os.path.abspath(__file__), '--',
                            os.path.abspath(f'{SOLDIERS}/{name}/model.fbx'), source], check=True, capture_output=True)
            with open(os.path.join(source, 'hands.json')) as file:
                hands = json.load(file)
            for texture, spec in textures.items():
                out = f'{SOLDIERS}/{name}/{spec["out"]}'
                os.makedirs(os.path.dirname(out), exist_ok=True)
                recolor(Image.open(os.path.join(source, texture + '.png')), spec, hands).save(out, lossless=True)
                print(out)
    for texture, spec in FILES.items():
        out = f'{SOLDIERS}/{spec["out"]}'
        os.makedirs(os.path.dirname(out), exist_ok=True)
        recolor(Image.open(f'{SOLDIERS}/{texture}'), spec, {}).save(out, lossless=True)
        print(out)
