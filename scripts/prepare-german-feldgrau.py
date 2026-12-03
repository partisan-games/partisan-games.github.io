"""
German soldiers in feldgrau (docs/PLAN.md, AR-11), the field grey of the army, the green grey of the M36 tunic, or
soldiers in the project's SMB, on the textures of models whose own uniform is of another colour, their cloth recoloured and its
folds kept, its insignia, leather and skin as they are.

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
import uniform_colors

FELDGRAU, SMB, SNOW = (np.array(colour) / 255 for colour in (uniform_colors.FELDGRAU, uniform_colors.SMB, uniform_colors.SNOW))

# each model's recoloured textures, by the file they are written to, from its embedded `texture`, in `colour` or
# feldgrau: which pixels are cloth, by hue, saturation and value, each 0 to 1, and place, x and y as shares of the picture; the box of each part kept as it is (`keep`), as
# x, y, x, y shares, and the faces of a material that follow his hands, his gloves (`gloves`); the pixels painted over
# as cloth, each with the light of the cloth a share of the picture's width to its left (`cover`, picks and shares); and
# how much of the cloth's light and shade it keeps (`contrast`), its middle tone taken on its islands only, without the
# flat colour that fills the picture between them (`islands`)
MODELS = {
    # his black SS uniform, a uniform of the black SS, not of the field; his collar patches and shoulder straps black
    # as they are, and the party's armband and the red stripes of a general's trousers gone from a soldier in the field
    'german-machine-gunner': {
        'feldgrau/tunic.webp': {'texture': '37547580.jpg',
                         # the dark of his cloth, whose hue and saturation are noise
                         'cloth': lambda h, s, v, x, y: (v < .4) & ((s < .3) | (v < .15)),
                         'keep': [(.03, .02, .18, .09), (.12, .01, .18, .09), (0, .24, .05, .37)],
                         'gloves': 'mat_17-37547580.jpg',
                         # the armband on his sleeve, as the sleeve to its left but for the badge beside it
                         'cover': [(lambda h, s, v, x, y: (x >= .87) & (x < .962) & (y < .345), .15)], 'contrast': .55},
        'feldgrau/trousers.webp': {'texture': '3754B440.jpg',
                         # the cloth above his boots, but for the dark of his tunic's tails at its corners
                         'cloth': lambda h, s, v, x, y: (y < .62) & ~((y < .26) & ((x < .1) | (x > .86))),
                         'cover': [(lambda h, s, v, x, y: (y < .62) & (x > .42) & (x < .56) & ((h < .08) | (h > .88))
                                    & (s > .2), 1 / 12)],
                         'contrast': .7},
        # the shell of his steel helmet, painted in the field as his uniform; its liner, eagle and colours, of other
        # faces of the picture, as they are
        'feldgrau/helmet.webp': {'texture': '278A3DA0.jpg',
                         # the grey of its paint, without the black between the parts of the picture
                         'cloth': lambda h, s, v, x, y: (s < .3) & (v > .06) & (v < .45), 'contrast': .55},
    },
    # the SS rifleman's grey greatcoat, in feldgrau and in SMB (owner, 2026-12-03); its armband, collar patches,
    # badges, buckle and his hands as they are
    'nazi': {
        **{f'{look}/coat.webp': {'texture': '3753F2C0.jpg', 'colour': colour,
                                 # its grey, but for the hands and buckle at its corner and the armband above
                                 'cloth': lambda h, s, v, x, y: (s < .15) & (v > .15) & (v < .45)
                                 & ~((x > .71) & (y > .62)) & ~((x < .34) & (y < .09)),
                                 'contrast': 1}
           for look, colour in (('feldgrau', FELDGRAU), ('smb', SMB))},
    },
}

# the project's own textures, by the file under SOLDIERS they are written to, recoloured as MODELS from `source`
FILES = {
    # the simple rifleman's pixel art cloth in feldgrau and in SMB (owner, 2026-12-03); his chevron and oak leaves,
    # helmet, gas-mask can, belt, puttees and rifle as they are
    **{f'german-lowpoly/{look}/uniform.webp': {
        'source': 'german-lowpoly/pixel-art/uniform.webp', 'colour': colour,
        # the olive of his cloth, on the islands of his tunic, sleeves and trousers, below the edge of his helmet
        'cloth': lambda h, s, v, x, y: (h > .11) & (h < .22) & (s > .07) & (s < .4) & (v > .16) & (v < .51)
        & ((x < .73) | ((x < .83) & (y > .251 + (x - .723) * .61) & (y < .49))) & (y < .89)
        & ~((x > .445) & (x < .51) & (y > .49)) & ~((x > .5) & (y > .83)),
        'contrast': 1}
       for look, colour in (('feldgrau', FELDGRAU), ('smb', SMB))},
    # Sava's pixel art blouse, with his cap, all of its picture cloth, in SMB and in snow white, and his trousers in snow
    # white too (owner, 2026-12-03); on the white its folds at half their strength, as at full they look dirty
    **{f'partisan-lowpoly/savo-pixel-art/{name}.webp': {
        'source': f'partisan-lowpoly/savo-pixel-art/{source}.webp', 'colour': colour,
        'cloth': lambda h, s, v, x, y: v >= 0, 'islands': True, 'contrast': contrast}
       for name, source, colour, contrast in (('uniform-smb-back', 'uniform-folds-back', SMB, 1),
                                              ('uniform-snow-back', 'uniform-folds-back', SNOW, .5),
                                              ('trousers-snow', 'trousers-folds', SNOW, .5))},
}


def fill(rgb):
    """The colour most pixels of the picture `rgb` have, the flat one between its islands."""
    colours, counts = np.unique(rgb.reshape(-1, 3), axis=0, return_counts=True)
    return colours[counts.argmax()]


def recolor(picture, spec, hands):
    """`picture`, its cloth in the colour of `spec` as `spec` picks it, but for the gloves of `hands`."""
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
    middle = np.median(light[cloth & ~(rgb == fill(rgb)).all(axis=2)] if spec.get('islands') else light[cloth])
    share = 1 + (light / middle - 1) * spec['contrast']
    out = rgb.copy()
    out[cloth] = np.clip(spec.get('colour', FELDGRAU) * share[cloth, None], 0, 1)
    return Image.fromarray((out * 255).round().astype(np.uint8))


if __name__ == '__main__':
    for name, textures in MODELS.items():
        with tempfile.TemporaryDirectory() as source:
            subprocess.run([blender(), '-b', '--factory-startup', '-P', os.path.abspath(__file__), '--',
                            os.path.abspath(f'{SOLDIERS}/{name}/model.fbx'), source], check=True, capture_output=True)
            with open(os.path.join(source, 'hands.json')) as file:
                hands = json.load(file)
            for file, spec in textures.items():
                out = f'{SOLDIERS}/{name}/{file}'
                os.makedirs(os.path.dirname(out), exist_ok=True)
                recolor(Image.open(os.path.join(source, spec['texture'] + '.png')), spec, hands).save(out, lossless=True)
                print(out)
    for file, spec in FILES.items():
        out = f'{SOLDIERS}/{file}'
        os.makedirs(os.path.dirname(out), exist_ok=True)
        recolor(Image.open(f'{SOLDIERS}/{spec["source"]}'), spec, {}).save(out, lossless=True)
        print(out)
