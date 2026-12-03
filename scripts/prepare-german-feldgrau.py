"""
German soldiers in feldgrau (docs/PLAN.md, AR-11), the field grey of the army, the green grey of the M36 tunic, or
soldiers in the project's SMB or in camouflage, on the textures of models whose own uniform is of another colour,
their cloth recoloured and its folds kept, its insignia, leather and skin as they are, and the badges of their unit.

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
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage
from blender_tool import blender
import uniform_colors

FELDGRAU, SMB, SNOW, BROWN = (np.array(colour) / 255 for colour in (
    uniform_colors.FELDGRAU, uniform_colors.SMB, uniform_colors.SNOW, uniform_colors.BROWN))
# its hue and saturation, as a picture recoloured feldgrau keeps them on its cloth
FELDGRAU_HUE, FELDGRAU_SATURATION, _ = (np.array(Image.new('RGB', (1, 1), uniform_colors.FELDGRAU).convert('HSV')
                                                 .getpixel((0, 0))) / 255)



def camouflage(swatch, metres, density, box=None):
    """
    The colours, red, green and blue of 0 to 1, of a picture of cloth printed as the picture `swatch`, or its `box`,
    `metres` wide: a function of the picture's height and width, `density` its pixels a metre on the model. The
    swatch's four colours as flat ones, pixel art, its tiles shifted in each row and turned at random so that they do
    not repeat in a grid.
    """
    rgb = np.asarray(Image.open(swatch).convert('RGB').crop(box), float) / 255
    pixels = rgb.reshape(-1, 3)
    colours = pixels[np.random.default_rng(0).choice(len(pixels), 4, replace=False)]
    for _ in range(30):
        kinds = ((pixels[:, None] - colours) ** 2).sum(axis=2).argmin(axis=1)
        colours = np.array([pixels[kinds == kind].mean(axis=0) for kind in range(4)])
    kinds = ((pixels[:, None] - colours) ** 2).sum(axis=2).argmin(axis=1)
    colours = np.array([np.median(pixels[kinds == kind], axis=0) for kind in range(4)])
    scale = density * metres / rgb.shape[1]
    kinds = Image.fromarray(kinds.reshape(rgb.shape[:2]).astype(np.uint8)).filter(ImageFilter.ModeFilter(9))
    tile = colours[np.asarray(kinds.resize((round(kinds.width * scale), round(kinds.height * scale)), Image.NEAREST))]

    def printed(height, width):
        rows, columns = tile.shape[:2]
        random = np.random.default_rng(1)
        cloth = np.zeros((height + rows, width + 2 * columns, 3))
        for top in range(0, height, rows):
            for left in range(columns - random.integers(columns), width + columns, columns):
                cloth[top:top + rows, left:left + columns] = tile[::random.choice((1, -1)), ::random.choice((1, -1))]
        return cloth[:height, columns:columns + width]
    return printed


# the summer side of the SS plane tree pattern, Platanenmuster, 20 cm of it by its 98 dots an inch
PLATANEN = 'assets/images/sources/nemci/platanen-camouflage/summer.jpg', .2
# the army's splinter pattern, Splittertarn, above the caption of its picture, taken as 44 cm wide, the repeat of the
# rollers that printed the army's patterns
SPLINTER = 'assets/images/sources/nemci/splittertarn-camouflage/splinter.jpg', .44

# each model's recoloured textures, by the file they are written to, from its embedded `texture`, in `colour` or
# feldgrau, or a colour for each pixel, a function of the picture's height and width: which pixels are cloth, by hue,
# saturation and value, each 0 to 1, and place, x and y as shares of the picture; the box of each part kept as it is
# (`keep`), as x, y, x, y shares, and the faces of a material that follow his hands, his gloves (`gloves`); the pixels
# painted over as cloth, each with the light of the cloth a share of the picture's width to its left, or with its
# middle light where the share is None (`cover`, picks and shares); and how much of the cloth's light and shade it
# keeps (`contrast`), its middle tone taken on its islands only, without the flat colour that fills the picture between
# them (`islands`)


def gunner_cloth(h, s, v, x, y):
    """The dark of the SS machine gunner's black cloth, whose hue and saturation are noise."""
    return (v < .4) & ((s < .3) | (v < .15))


def grown(mask, pixels):
    """The pixels of `mask` and those within `pixels` of them."""
    image = Image.fromarray(mask.astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(2 * pixels + 1))
    return np.asarray(image) > 0


# his tunic; his collar patches and shoulder straps black as they are
GUNNER_TUNIC = {'texture': '37547580.jpg', 'cloth': gunner_cloth,
                'keep': [(.03, .02, .18, .09), (.12, .01, .18, .09), (0, .24, .05, .37)],
                'gloves': 'mat_17-37547580.jpg',
                # the armband on his sleeve, as the sleeve to its left but for the badge beside it
                'cover': [(lambda h, s, v, x, y: (x >= .87) & (x < .962) & (y < .345), .15)], 'contrast': .55}

# the collar patch on his right on his tunic's picture, in pixels, its rank's pips cleared to its black, as its badge
# is sewn on over it, the standard SS runes or a unit's own (owner, 2026-12-03)
GUNNER_RIGHT_PATCH = (9, 7, 20, 23)

# the shell of his steel helmet, painted in the field as his uniform: the grey of its paint, without the black between
# the parts of the picture; the Wehrmacht's eagle on its front and its colours on its sides, faces of the shell of
# their own, painted over in its middle light, as an SS helmet has neither (owner, 2026-12-03); its liner and the eagles
# of other faces of the picture as they are
HELMET = {'texture': '278A3DA0.jpg', 'cloth': lambda h, s, v, x, y: (s < .3) & (v > .06) & (v < .45),
          'cover': [(lambda h, s, v, x, y: (x < .22) & (y > .8), None),
                    (lambda h, s, v, x, y: (x > .79) & (y < .28), None)],
          'keep': [(0, 0, .22, .34), (.19, 0, .3, .07)], 'contrast': .55}

# the badges of the 7th SS division Prinz Eugen made of photos (owner, 2026-12-03): the eagle on the left sleeve, as on
# the photo's fez, its box in it and its size in pixels; and the runes on the right side of the helmet, as on the
# photo's collar patch, their box in it, silver on the black of the helmet's own shield, its box on the shell's picture
# with the shield's foot to the right, the runes `height` of the shield
SLEEVE_EAGLE = {'photo': 'docs/references/ww2-yu/nemacke-uniforme/images/bandenkampf/oznake/bk0102.jpg',
                'box': (310, 215, 510, 325), 'size': (40, 20)}
HELMET_RUNES = {'photo': 'docs/references/ww2-yu/nemacke-uniforme/images/bandenkampf/oznake/bk0087.jpg',
                'rune': (280, 170, 515, 425), 'shield': (0, 205, 56, 256), 'height': .6}
# the party's shield on the left side of the helmet, worn with the runes (owner, 2026-12-03): the red shield and white
# disc of the shell's picture, its box in it, and the black swastika, standing on a point, of the model's picture of
# decals, `decals`, its box in it, `size` of the disc
PARTY_SHIELD = {'shield': (190, 0, 256, 90), 'decals': '17B14C80.jpg', 'swastika': (45, 60, 120, 145), 'size': .8}

MODELS = {
    # his black SS uniform, a uniform of the black SS, not of the field; the party's armband and the red stripes of a
    # general's trousers gone from a soldier in the field
    'german-machine-gunner': {
        'feldgrau/tunic.webp': {**GUNNER_TUNIC, 'plain': GUNNER_RIGHT_PATCH},
        # his smock in the plane tree pattern of the Waffen-SS, as Prinz Eugen wore it in 1942 (owner, 2026-12-03), at
        # the 225 pixels a metre his tunic's picture has on him, as measured in Blender
        'platanen/tunic.webp': {**GUNNER_TUNIC, 'plain': GUNNER_RIGHT_PATCH, 'colour': camouflage(*PLATANEN, 225),
                                # his medals, badges and buttons under the smock, with the pale pixels around them,
                                # in the cloth's middle light
                                'cover': [*GUNNER_TUNIC['cover'],
                                          (lambda *hsvxy: grown(~gunner_cloth(*hsvxy), 2), None)]},
        'feldgrau/trousers.webp': {'texture': '3754B440.jpg',
                         # the cloth above his boots, but for the dark of his tunic's tails at its corners
                         'cloth': lambda h, s, v, x, y: (y < .62) & ~((y < .26) & ((x < .1) | (x > .86))),
                         'cover': [(lambda h, s, v, x, y: (y < .62) & (x > .42) & (x < .56) & ((h < .08) | (h > .88))
                                    & (s > .2), 1 / 12)],
                         'contrast': .7},
        'feldgrau/helmet.webp': HELMET,
        # its cover in the plane tree pattern, worn with the smock, as on Prinz Eugen at Mliništa in 1944 (owner,
        # 2026-12-03), at the 463 pixels a metre its shell's picture has on him, as measured in Blender
        'platanen/helmet.webp': {**HELMET, 'colour': camouflage(*PLATANEN, 463)},
    },
    # the SS rifleman's grey greatcoat, in feldgrau and in the plane tree pattern, as his helmet's cover, at the 160
    # pixels a metre its picture has on him, the gunner's tunic's 225 in the ratio of the two pictures' pixels on their
    # models (owner, 2026-12-03); its armband, collar patches, badges, buckle and his hands as they are
    'nazi': {
        **{f'{look}/coat.webp': {'texture': '3753F2C0.jpg', 'colour': colour,
                                 # its grey, but for the hands and buckle at its corner and the armband above
                                 'cloth': lambda h, s, v, x, y: (s < .15) & (v > .15) & (v < .45)
                                 & ~((x > .71) & (y > .62)) & ~((x < .34) & (y < .09)),
                                 'contrast': 1}
           for look, colour in (('feldgrau', FELDGRAU), ('platanen', camouflage(*PLATANEN, 160)))},
    },
    # the SS officer's black leather coat as the feldgrau wool greatcoat of an officer of the Waffen-SS, of its cut
    # (owner, 2026-12-03), and the tunic under it, its leather's shine kept as folds of half their strength; his gloves,
    # belt and buckle, the cross at his throat and his shoulder boards as they are
    'nazi-officer': {
        'feldgrau/coat.webp': {'texture': '2d1357e0.jpg', 'cloth': lambda h, s, v, x, y: (s < .35) & (v < .55),
                               'gloves': 'mat_1-2d1357e0.jpg',
                               'keep': [(.71, .905, .79, 1)],
                               # the army's gold eagle on his right breast and left sleeve, and the white mark on
                               # both points of his collar, in the cloth's middle light: the badges of the Waffen-SS
                               # are sewn on over them
                               'cover': [(lambda h, s, v, x, y: (x < .075) & (y > .05) & (y < .23), None),
                                         (lambda h, s, v, x, y: grown((x > .44) & (x < .51) & (y < .06) & (v > .3), 1),
                                          None)],
                               'contrast': .5},
    },
}

# each model's badges, by the file they are written to, made of photos and of its embedded textures, given by their name
# the SS soldiers' collar patches on a coat whose picture has none, of the photo of the SS runes' patch, its part above
# the caption turned by `turn` degrees, `size` pixels: the runes on the right, plain black on the left, a private's; the
# runes the standard of the SS, as a unit's badges come with the level that needs them (owner, 2026-12-03)
COLLAR_PATCH = {'photo': 'docs/references/ww2-yu/nemacke-uniforme/images/bandenkampf/oznake/bk0087.jpg', 'above': 560,
                'turn': 9, 'size': (18, 13)}
# the Odal rune of the 7th SS division Prinz Eugen on the right collar patch, a unit's badge, of the photo of its patch
ODAL_PATCH = {**COLLAR_PATCH, 'photo': 'docs/references/ww2-yu/nemacke-uniforme/images/bandenkampf/oznake/bk0088.jpg'}

# the badges the SS soldiers share, by the file under SOLDIERS they are written to, made of photos and of the embedded
# textures of the model they are under in BADGES, given by their name
BADGES = {
    'german-machine-gunner': {
        'insignia/ss-sleeve-eagle.webp': lambda picture: sleeve_eagle(SLEEVE_EAGLE),
        'insignia/ss-helmet-runes.webp': lambda picture: helmet_runes(HELMET_RUNES, picture(HELMET['texture'])),
        'insignia/party-shield.webp': lambda picture: party_shield(PARTY_SHIELD, picture(HELMET['texture']),
                                                                   picture(PARTY_SHIELD['decals'])),
        'insignia/ss-collar-patch.webp': lambda picture: collar_patch(COLLAR_PATCH, True),
        'insignia/plain-collar-patch.webp': lambda picture: collar_patch(COLLAR_PATCH, False),
        'insignia/odal-collar-patch.webp': lambda picture: collar_patch(ODAL_PATCH, True),
        'insignia/officer-collar-patch.webp': lambda picture: officer_patch(COLLAR_PATCH),
    },
}

# the badges of the army's mountain troops, by the file under SOLDIERS they are written to, made of photos alone
# (owner, 2026-12-03): the breast eagle on its dark green backing, the double braids of the collar patches of 1940, the
# edelweiss of the right sleeve on its oval and that of the left side of the mountain cap, in metal; each all of its
# photo but its plain `background`, by hue, saturation and value, each 0 to 1, or within its `outline`, as pixel art of
# `size` pixels
HEER = 'assets/images/sources/nemci/heer-insignia'
OZNAKE = 'docs/references/ww2-yu/nemacke-uniforme/images/bandenkampf/oznake'
PHOTO_BADGES = {
    'insignia/heer-breast-eagle.webp': {
        'photo': f'{HEER}/breast-eagle.jpg', 'size': (30, 18),
        # the edge of its backing, traced on the photo, as the eagle's grey is that of the cloth around it
        'outline': [(25, 100), (800, 110), (805, 140), (700, 300), (480, 300), (440, 340), (445, 450), (400, 560),
                    (300, 605), (215, 565), (175, 480), (165, 400), (150, 340), (80, 300), (30, 260)]},
    'insignia/heer-collar-litzen.webp': {
        'photo': f'{HEER}/litzen-1940.png', 'size': (16, 8)},
    'insignia/edelweiss-sleeve.webp': {
        'photo': f'{OZNAKE}/bk0093.jpg', 'box': (0, 0, 800, 560), 'size': (16, 20),
        'background': lambda h, s, v: (s < .12) & (v > .7)},
    'insignia/edelweiss-cap.webp': {
        'photo': f'{OZNAKE}/bk0096.jpg', 'box': (0, 0, 800, 560), 'size': (18, 13),
        'background': lambda h, s, v: (s < .12) & (v > .78)},
}

# the army's badges on its tropical uniform, by the file under SOLDIERS they are written to, of the badge on its field
# uniform and the lightness below which a pixel of it is its backing (owner, 2026-12-03): the eagle and the braids
# woven in light blue grey on a rust brown backing, which shows between the braids too
TROPICAL_BADGES = {'insignia/heer-breast-eagle-tropical.webp': ('insignia/heer-breast-eagle.webp', .35),
                   'insignia/heer-collar-litzen-tropical.webp': ('insignia/heer-collar-litzen.webp', .45)}
TROPICAL_BACKING, TROPICAL_WEAVE = np.array((0x86, 0x5E, 0x3C)) / 255, np.array((0x9C, 0xA8, 0xAC)) / 255


def tropical_badge(file, dark):
    """
    The badge `file` in the colours of the tropical uniform: its backing, darker than `dark`, rust brown, its weave blue
    grey, each pixel as light against the rest of its part as it was.
    """
    rgba = np.asarray(Image.open(f'{SOLDIERS}/{file}').convert('RGBA'), float) / 255
    shown = rgba[..., 3] > .5
    light = rgba[..., :3].mean(axis=2)
    backing = shown & (light < dark)
    for part, colour in ((backing, TROPICAL_BACKING), (shown & ~backing, TROPICAL_WEAVE)):
        rgba[part, :3] = np.clip(colour * (light[part] / np.median(light[part]))[:, None], 0, 1)
    return Image.fromarray((rgba * 255).round().astype(np.uint8))


# the project's own textures, by the file under SOLDIERS they are written to, recoloured as MODELS from `source`
FILES = {
    # the simple rifleman's pixel art cloth in feldgrau (owner, 2026-12-03); his chevron, helmet, gas-mask can, belt,
    # puttees and rifle as they are, the oak leaves on his right sleeve covered, as a unit's badge his dress sews on
    'german-lowpoly/feldgrau/uniform.webp': {
        'source': 'german-lowpoly/pixel-art/uniform.webp',
        # the olive of his cloth, on the islands of his tunic, sleeves and trousers, below the edge of his helmet
        'cloth': lambda h, s, v, x, y: (h > .11) & (h < .22) & (s > .07) & (s < .4) & (v > .16) & (v < .51)
        & ((x < .73) | ((x < .83) & (y > .251 + (x - .723) * .61) & (y < .49))) & (y < .89)
        & ~((x > .445) & (x < .51) & (y > .49)) & ~((x > .5) & (y > .83)),
        'cover': [(lambda h, s, v, x, y: (x > .585) & (x < .622) & (y > .295) & (y < .345), None)],
        'contrast': 1},
    # his tunic as a smock in the army's splinter pattern over his feldgrau trousers (owner, 2026-12-03), at the some
    # 270 pixels a metre his tunic's picture has on him: of his feldgrau picture, its cloth there, his tunic, sleeves,
    # collar and skirt, the chevron on his sleeve under the smock
    'german-lowpoly/splittertarn/uniform.webp': {
        'source': 'german-lowpoly/feldgrau/uniform.webp', 'colour': camouflage(*SPLINTER, 270, (0, 0, 787, 1060)),
        'cloth': lambda h, s, v, x, y: (abs(h - FELDGRAU_HUE) < .03) & (abs(s - FELDGRAU_SATURATION) < .06) & (
            ((x < .488) & (y > .23) & (y < .474)) | ((x > .508) & (x < .815) & (y > .244) & (y < .488))
            | ((x < .516) & (y > .156) & (y < .203)) | ((x < .45) & (y > .522) & (y < .621))),
        'cover': [(lambda h, s, v, x, y: (x > .7) & (x < .725) & (y > .308) & (y < .335), None)],
        'contrast': 1},
    # the German rifleman's tunic as a smock in the army's splinter pattern over his feldgrau trousers (owner,
    # 2026-12-03), with each of his faces, at the some 420 pixels a metre his tunic's picture has on him: of his feldgrau
    # picture, its cloth on his tunic's front, back, sides, sleeves and collar
    **{f'german-soldier/german-soldier-pixel-art/uniform-splittertarn{face}.webp': {
        'source': f'german-soldier/german-soldier-pixel-art/uniform-feldgrau{face}.webp',
        'colour': camouflage(*SPLINTER, 420, (0, 0, 787, 1060)),
        'cloth': lambda h, s, v, x, y: (abs(h - FELDGRAU_HUE) < .03) & (abs(s - FELDGRAU_SATURATION) < .06) & (
            ((x < .196) & (y > .307) & (y < .567)) | ((x > .19) & (x < .333) & (y > .278) & (y < .562))
            | ((x > .662) & (x < .904) & (y > .405) & (y < .66)) | ((x > .659) & (x < .85) & (y > .747))
            | ((x > .664) & (x < .748) & (y > .044) & (y < .235)) | ((x > .845) & (x < .933) & (y > .044) & (y < .415))
            | ((x > .84) & (x < .938) & (y > .82)) | ((x > .146) & (x < .337) & (y > .18) & (y < .278))),
        'contrast': 1}
       for face in ('', '-hair')},
    # the white winter cover over the whole uniform, for levels with snow (owner, 2026-12-03): the feldgrau cloth of the
    # SS gunner's tunic, trousers and helmet, of the SS rifleman's greatcoat and of the simple rifleman's tunic and
    # trousers snow white, its folds at half their strength, as Sava's; their belts and boots as they are, the medals on
    # the gunner's tunic and the chevron on the rifleman's sleeve under the cover, each with the light of the cloth a
    # share of the picture's width beside it
    **{f'{model}/snow/{part}.webp': {
        'source': f'{model}/feldgrau/{part}.webp', 'colour': SNOW, 'contrast': .5,
        'cloth': lambda h, s, v, x, y: (abs(h - FELDGRAU_HUE) < .03) & (abs(s - FELDGRAU_SATURATION) < .06),
        'cover': [(lambda h, s, v, x, y, box=box: (x > box[0]) & (y > box[1]) & (x < box[2]) & (y < box[3]), share)
                  for box, share in under]}
       for model, part, under in (
           ('german-machine-gunner', 'tunic', [((.22, .365, .305, .555), .1), ((.69, .44, .8, .555), .12),
                                                ((.8, .26, .88, .335), -.1)]),
           ('german-machine-gunner', 'trousers', []), ('german-machine-gunner', 'helmet', []), ('nazi', 'coat', []),
           ('german-lowpoly', 'uniform', [((.7, .308, .725, .335), None)]))},
    # Sava's pixel art blouse, with his cap, all of its picture cloth, in SMB, in brown and in snow white, and his
    # trousers in snow white too (owner, 2026-12-03); on the white its folds at half their strength, as at full they
    # look dirty
    **{f'partisan-lowpoly/savo-pixel-art/{name}.webp': {
        'source': f'partisan-lowpoly/savo-pixel-art/{source}.webp', 'colour': colour,
        'cloth': lambda h, s, v, x, y: v >= 0, 'islands': True, 'contrast': contrast}
       for name, source, colour, contrast in (('uniform-smb-back', 'uniform-folds-back', SMB, 1),
                                              ('uniform-brown-folds-back', 'uniform-folds-back', BROWN, 1),
                                              ('uniform-snow-back', 'uniform-folds-back', SNOW, .5),
                                              ('trousers-snow', 'trousers-folds', SNOW, .5))},
}


def fill(rgb):
    """The colour most pixels of the picture `rgb` have, the flat one between its islands."""
    colours, counts = np.unique(rgb.reshape(-1, 3), axis=0, return_counts=True)
    return colours[counts.argmax()]


def collar_patch(insignia, rune):
    """The collar patch of the photo of `insignia` as pixel art, black, with its white rune where `rune`."""
    photo = Image.open(insignia['photo']).convert('L')
    photo = photo.crop((0, 0, photo.width, insignia['above'])).rotate(insignia['turn'], Image.BICUBIC, fillcolor=255)
    value = np.asarray(photo, float) / 255
    shape = ndimage.binary_fill_holes(largest(value < .35))
    rows, columns = np.where(shape.any(axis=1))[0], np.where(shape.any(axis=0))[0]
    box = (columns.min(), rows.min(), columns.max() + 1, rows.max() + 1)
    small = lambda mask: np.asarray(Image.fromarray(mask.astype(np.uint8) * 255).crop(box).resize(
        insignia['size'], Image.BOX), float) / 255
    out = np.zeros((*insignia['size'][::-1], 4))
    out[small(shape) > .5] = [.08, .08, .08, 1]
    if rune:
        out[(small(shape) > .5) & (small(shape & (value > .6)) > .35)] = [.85, .85, .82, 1]
    return with_border(Image.fromarray((out * 255).round().astype(np.uint8)))


def officer_patch(insignia):
    """
    The left collar patch of an SS-Untersturmführer, as the officer of Prinz Eugen in docs/UNIFORME.md: the black patch
    of the photo of `insignia` as pixel art, edged with an officer's silver cord, three silver pips across it.
    """
    out = np.asarray(collar_patch(insignia, False), float) / 255
    shape = out[..., 3] > .5
    silver = [.85, .85, .82, 1]
    out[shape & ~ndimage.binary_erosion(shape)] = silver
    # rising from its lower left to its upper right, within the cord
    inside = ndimage.binary_erosion(shape, iterations=2)
    rows = np.where(inside.any(axis=1))[0]
    for share in (.15, .5, .85):
        y = rows.min() + round((1 - share) * (len(rows) - 2))
        columns = np.where(inside[y] & inside[y + 1])[0]
        x = columns.min() + round(share * (len(columns) - 2))
        out[y:y + 2, x:x + 2] = silver
    return Image.fromarray((out * 255).round().astype(np.uint8))


def photo_badge(badge):
    """
    The badge of the photo of `badge`, or its `box`, as pixel art of its `size`: the largest part of the photo that is
    not its background, with the holes in it, or within its `outline`, or else the photo's own opaque pixels; each
    pixel the mean colour of the badge under it, clear where the badge covers less than half of it.
    """
    photo = Image.open(badge['photo']).convert('RGBA')
    if 'box' in badge:
        photo = photo.crop(badge['box'])
    rgba = np.asarray(photo, float) / 255
    h, s, v = np.moveaxis(np.asarray(photo.convert('RGB').convert('HSV'), float) / 255, 2, 0)
    if 'background' in badge:
        shape = ndimage.binary_fill_holes(largest(~largest(badge['background'](h, s, v))))
    elif 'outline' in badge:
        traced = Image.new('1', photo.size)
        ImageDraw.Draw(traced).polygon(badge['outline'], fill=1)
        shape = np.asarray(traced)
    else:
        shape = rgba[..., 3] > .5
    rows, columns = np.where(shape.any(axis=1))[0], np.where(shape.any(axis=0))[0]
    box = slice(rows.min(), rows.max() + 1), slice(columns.min(), columns.max() + 1)
    shape, rgb = shape[box], rgba[box][..., :3]
    small = lambda channel: np.asarray(Image.fromarray(channel.astype(np.float32), 'F').resize(badge['size'], Image.BOX))
    cover = small(shape.astype(float))
    out = np.zeros((*badge['size'][::-1], 4))
    for channel in range(3):
        out[..., channel] = small(rgb[..., channel] * shape) / np.maximum(cover, 1e-6)
    out[..., 3] = cover > .5
    return with_border(Image.fromarray((np.clip(out, 0, 1) * 255).round().astype(np.uint8)))


def clear_patch(rgb, box):
    """The picture `rgb` with the collar patch in `box` all its black, without the pips of rank on it."""
    left, top, right, bottom = box
    patch = rgb[top:bottom, left:right]
    value = patch.max(axis=2)
    patch[value > .22] = np.median(patch[value < .2], axis=0)


def with_border(rgba):
    """`rgba` with a clear pixel on each side, so that a picture stretched past its edge shows nothing."""
    out = Image.new('RGBA', (rgba.width + 2, rgba.height + 2))
    out.paste(rgba, (1, 1))
    return out


def sleeve_eagle(badge):
    """The eagle of `badge` as pixel art, its black backing and silver embroidery without the cloth around them."""
    photo = Image.open(badge['photo']).convert('RGB').crop(badge['box'])
    _, saturation, value = np.moveaxis(np.asarray(photo.convert('HSV'), float) / 255, 2, 0)
    # the embroidery's silver and the backing's black, the cloth around them olive
    parts, count = ndimage.label(ndimage.binary_closing((value < .2) | ((value > .45) & (saturation < .3)), iterations=2))
    shape = ndimage.binary_fill_holes(parts == np.bincount(parts.ravel())[1:].argmax() + 1)
    shape = np.asarray(Image.fromarray(shape.astype(np.uint8) * 255).resize(badge['size'], Image.BOX)) > 127
    light = np.asarray(Image.fromarray((value > .45).astype(np.uint8) * 255).resize(badge['size'], Image.BOX)) > 100
    rgb = np.asarray(photo, float) / 255
    silver, black = np.median(rgb[value > .6], axis=0), np.median(rgb[value < .2], axis=0)
    out = np.zeros((*badge['size'][::-1], 4))
    out[shape] = [*black, 1]
    out[shape & light] = [*silver, 1]
    return with_border(Image.fromarray((out * 255).round().astype(np.uint8)))


def helmet_runes(badge, shell):
    """The runes of `badge` as pixel art, silver on the shield of the picture `shell`, set upright, black."""
    shield = shell.convert('RGB').crop(badge['shield']).transpose(Image.ROTATE_270)
    rgb = np.asarray(shield, float) / 255
    value = rgb.max(axis=2)
    light = value > .45
    rows = np.where(light.any(axis=1))[0]
    shape = np.zeros_like(light)
    for row in rows:
        columns = np.where(light[row])[0]
        shape[row, columns.min():columns.max() + 1] = True
    top, bottom = rows.min(), rows.max() + 1
    columns = np.where(shape.any(axis=0))[0]
    left, right = columns.min(), columns.max() + 1
    shape, rgb, light = shape[top:bottom, left:right], rgb[top:bottom, left:right], light[top:bottom, left:right]
    # the shield is even, though the eagle on it hides some of its edge
    shape |= shape[:, ::-1]
    silver = np.median(rgb[light], axis=0)
    rune = Image.open(badge['photo']).convert('L').crop(badge['rune'])
    height = round(shape.shape[0] * badge['height'])
    width = round(height * rune.width / rune.height)
    runes = np.zeros_like(shape)
    rune = np.asarray(rune.resize((width, height), Image.BOX)) > 140
    middle_x, middle_y = shape.shape[1] // 2, round(shape.shape[0] * .45)
    runes[middle_y - height // 2:middle_y - height // 2 + height, middle_x - width // 2:middle_x - width // 2 + width] = rune
    edge = shape & ~ndimage.binary_erosion(shape, border_value=0)
    out = np.zeros((*shape.shape, 4))
    out[shape] = [.08, .08, .08, 1]
    out[shape & (runes | edge)] = [*silver, 1]
    return with_border(Image.fromarray((out * 255).round().astype(np.uint8)))


def largest(mask):
    """The largest of the parts of `mask` that touch each other."""
    parts, _ = ndimage.label(mask)
    return parts == np.bincount(parts.ravel())[1:].argmax() + 1


def party_shield(badge, shell, decals):
    """The party's shield of `badge` as pixel art: the shield of the picture `shell`, a swastika of `decals` on it."""
    hsv = np.asarray(shell.convert('RGB').crop(badge['shield']).convert('HSV'), float) / 255
    red, white = (hsv[..., 1] > .4) & (hsv[..., 2] > .3), (hsv[..., 1] < .25) & (hsv[..., 2] > .65)
    shape = ndimage.binary_fill_holes(largest(red | white))
    rows, columns = np.where(shape.any(axis=1))[0], np.where(shape.any(axis=0))[0]
    box = slice(rows.min(), rows.max() + 1), slice(columns.min(), columns.max() + 1)
    rgb = np.asarray(shell.convert('RGB').crop(badge['shield']), float)[box] / 255
    shape, red, white = shape[box], red[box] & shape[box], white[box] & shape[box]
    disc = ndimage.binary_fill_holes(largest(white))
    swastika = largest(np.asarray(decals.convert('L').crop(badge['swastika'])) > 240)
    rows, columns = np.where(swastika.any(axis=1))[0], np.where(swastika.any(axis=0))[0]
    swastika = swastika[rows.min():rows.max() + 1, columns.min():columns.max() + 1]
    rows, columns = np.where(disc.any(axis=1))[0], np.where(disc.any(axis=0))[0]
    side = round(min(np.ptp(rows), np.ptp(columns)) * badge['size'])
    mark = np.zeros_like(shape)
    top, left = round(rows.mean()) - side // 2, round(columns.mean()) - side // 2
    mark[top:top + side, left:left + side] = np.asarray(
        Image.fromarray(swastika.astype(np.uint8) * 255).resize((side, side), Image.BOX)) > 127
    out = np.zeros((*shape.shape, 4))
    out[shape] = [*np.median(rgb[red], axis=0), 1]
    out[disc] = [*np.median(rgb[white], axis=0), 1]
    out[disc & mark] = [.08, .08, .08, 1]
    return with_border(Image.fromarray((out * 255).round().astype(np.uint8)))


def recolor(picture, spec, hands):
    """`picture`, its cloth in the colour of `spec` as `spec` picks it, but for the gloves of `hands`."""
    rgb = np.asarray(picture.convert('RGB'), float) / 255
    h, s, v = (channel for channel in np.moveaxis(np.asarray(picture.convert('RGB').convert('HSV'), float) / 255, 2, 0))
    y, x = np.mgrid[0:rgb.shape[0], 0:rgb.shape[1]]
    x, y = x / rgb.shape[1], y / rgb.shape[0]
    cloth = spec['cloth'](h, s, v, x, y)
    light, flat = v.copy(), np.zeros_like(cloth)
    for pick, share in spec.get('cover', ()):
        covered = pick(h, s, v, x, y)
        if share is None:
            flat |= covered
        else:
            light[covered] = np.roll(v, round(share * rgb.shape[1]), axis=1)[covered]
        cloth |= covered
    for left, top, right, bottom in spec.get('keep', ()):
        cloth &= ~((x >= left) & (x < right) & (y >= top) & (y < bottom))
    if 'gloves' in spec:
        gloves = Image.new('1', picture.size)
        for face in hands[spec['gloves']]:
            ImageDraw.Draw(gloves).polygon([(u * picture.width, v * picture.height) for u, v in face], fill=1)
        cloth &= ~np.asarray(gloves)
    middle = np.median(light[cloth & ~flat & ~(rgb == fill(rgb)).all(axis=2)] if spec.get('islands')
                       else light[cloth & ~flat])
    light[flat] = middle
    share = 1 + (light / middle - 1) * spec['contrast']
    colour = spec.get('colour', FELDGRAU)
    if callable(colour):
        colour = colour(*rgb.shape[:2])[cloth]
    out = rgb.copy()
    out[cloth] = np.clip(colour * share[cloth, None], 0, 1)
    if 'plain' in spec:
        clear_patch(out, spec['plain'])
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
            for file, make in BADGES.get(name, {}).items():
                out = f'{SOLDIERS}/{file}'
                os.makedirs(os.path.dirname(out), exist_ok=True)
                make(lambda texture: Image.open(os.path.join(source, texture + '.png'))).save(out, lossless=True)
                print(out)
    for file, badge in PHOTO_BADGES.items():
        photo_badge(badge).save(f'{SOLDIERS}/{file}', lossless=True)
        print(f'{SOLDIERS}/{file}')
    for file, badge in TROPICAL_BADGES.items():
        tropical_badge(*badge).save(f'{SOLDIERS}/{file}', lossless=True)
        print(f'{SOLDIERS}/{file}')
    for file, spec in FILES.items():
        out = f'{SOLDIERS}/{file}'
        os.makedirs(os.path.dirname(out), exist_ok=True)
        recolor(Image.open(f'{SOLDIERS}/{spec["source"]}'), spec, {}).save(out, lossless=True)
        print(out)
