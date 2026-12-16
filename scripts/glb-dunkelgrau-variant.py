"""A German vehicle's Dunkelgrau variation drawn from its Dunkelgelb pictures, as the Panhard 178's german-dunkelgrau.glb
looks (owner): each picture becomes one clean tone with only the drawing of its plates (rivets, hatches, panel lines),
the fine detail of its lightness, without the grime and shade of the photo, and openings that are black in it stay
darker. The tone is that of the Panhard's, RAL 7021 a little lighter from afar; a region of a picture can take
another, as the tyres in the wheels' picture. A camouflage of patches of a few colours would leave their edges in
the drawing, so its colours are first brought to one lightness. The tone is the material's colour: a dimming the
model had over its picture goes. Each picture gets PALETTE colours without dithering and is stored as
lossless WebP. The GLB is a copy of the model with only its pictures changed; its markings are add-ons.

python -B scripts/glb-dunkelgrau-variant.py sdkfz-231
"""
import importlib.util
import io
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage
from scipy.cluster.vq import kmeans2

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('paint_vehicles', ROOT / 'scripts/paint-vehicles.py')
pv = importlib.util.module_from_spec(spec)
spec.loader.exec_module(pv)

DUNKELGRAU, RUBBER = (61, 64, 66), (34, 34, 32)
PALETTE = 48
# the name of the pictures, as the catalog's button shows it (owner)
LOOK = 'Pixel art'
# how much of the fine detail stays, its reach in pixels, and the lightness under which an opening darkens, to how dark
DETAIL, REACH, DARK, DARKEST = .7, 3, (8, 35), .55
# each model: its folder, and per material its tone, for a part of its picture its place and tone: a box
# (u0, v0, u1, v1), and how many colours its camouflage has, if it has one
SUBJECTS = {'sdkfz-231': ('vehicle/armored-car/sdkfz-231', {
    'bodybase.mtl.001': (DUNKELGRAU, []),
    'detail4all_wheels01.mtl.001': (DUNKELGRAU, []),
    # the treads in the left of the wheels' picture, the hubs in the paint
    'wheell1all_wheels01.mtl.001': (DUNKELGRAU, [((0, 0, .56, 1), RUBBER)]),
}), 'panzer-ii-luchs': ('tank/panzer-ii-luchs', {
    # its tracks keep their steel
    f'panzer-ii-lynx-{part}': (DUNKELGRAU, []) for part in ('hull_0', 'extras_5', 'alpha-grids_6', 'wheels_1', 'turret_4')
}), 'panzer-iv-ausf-g': ('tank/panzer-iv-ausf-g', {
    # the hull, turret and wheels, and the plates of its turret number; its tracks keep their steel
    'mat_0-149666c0.jpg': (DUNKELGRAU, [], 3), 'mat_11-14970aa0.jpg': (DUNKELGRAU, []),
}), 'panzer-iv-h': ('tank/panzer-iv-h', {
    # one picture for hull, turret and wheels under a camouflage of a light ground and dark stripes
    'Wheels1Mtl': (DUNKELGRAU, [], 2),
}), 'steyr-rso': ('vehicle/truck/steyr-rso', {
    # the cab, the sides of the bed and the road wheels under a camouflage of sand and green; the bed's floor keeps its wood
    'Car_Color_A_blinn': (DUNKELGRAU, [], 2), 'Car_Color_B_blinn': (DUNKELGRAU, [], 2),
    'Rims_Color_blinn': (DUNKELGRAU, [], 2),
}), 'krupp-protze': ('vehicle/truck/krupp-protze', {
    # one picture for cab, bed and seats under a camouflage of three colours on a dark ground; the wheels keep their picture
    'Material__30': (DUNKELGRAU, [], 4),
}), 'horch-108': ('vehicle/car/horch-108', {
    # the body, its hood and the rims and frame in Dunkelgelb; the tyres, seats and glass keep theirs
    'body_metal1': (DUNKELGRAU, []), 'metal1': (DUNKELGRAU, []),
}), 'sdkfz-251-applepie': ('vehicle/armored-car/sdkfz-251-applepie', {
    # hull and wheels in one picture under a camouflage of three colours; its machine gun keeps its own
    'Main1Mtl': (DUNKELGRAU, [], 3),
})}


def evened(colours, count):
    """The lightness of `colours`, each of the `count` colours of its camouflage brought to the lightness of all."""
    lightness = colours @ pv.WEIGHTS
    pixels = colours.reshape(-1, 3)
    _, kinds = kmeans2(pixels, count, seed=1943, minit='++')
    flat = lightness.reshape(-1)
    for kind in range(count):
        flat[kinds == kind] += flat.mean() - flat[kinds == kind].mean()
    return flat.reshape(lightness.shape)


def redrawn(data, tone, parts, camouflage=0):
    """The picture in `data` in one tone with only its fine detail, as lossless WebP."""
    picture = Image.open(io.BytesIO(data))
    alpha = picture.getchannel('A') if 'A' in picture.getbands() else None
    colours = np.asarray(picture.convert('RGB')).astype(float)
    lightness = evened(colours, camouflage) if camouflage else colours @ pv.WEIGHTS
    calm = ndimage.median_filter(lightness, 3)
    detail = calm - ndimage.gaussian_filter(calm, REACH)
    shade = np.clip((ndimage.gaussian_filter(lightness, 2) - DARK[0]) / (DARK[1] - DARK[0]), DARKEST, 1)
    tones = np.broadcast_to(np.array(tone, float), lightness.shape + (3,)).copy()
    height, width = lightness.shape
    for (u0, v0, u1, v1), own in parts:
        tones[int(v0 * height):int(v1 * height), int(u0 * width):int(u1 * width)] = own
    out = Image.fromarray(np.clip(tones * shade[..., None] + DETAIL * detail[..., None], 0, 255).round().astype(np.uint8))
    out = out.quantize(PALETTE, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
    if alpha is not None:
        out.putalpha(alpha)
    stored = io.BytesIO()
    out.save(stored, 'WEBP', lossless=True, exact=True, method=6)
    return stored.getvalue()


def main(name):
    folder, materials = SUBJECTS[name]
    gltf, binary = pv.read_glb((ROOT / 'assets/models' / folder / 'model.glb').read_bytes())
    changes = {}
    for material in gltf['materials']:
        if material['name'] in materials:
            view = gltf['images'][pv.source(gltf, material)]['bufferView']
            changes[view] = lambda data, spec=materials[material['name']]: redrawn(data, *spec)
            # the name the catalog's button gives the pictures (owner)
            material.setdefault('extras', {})['look'] = LOOK
            material['pbrMetallicRoughness'].pop('baseColorFactor', None)
    pv.write_glb(ROOT / 'assets/models' / folder / 'german-dunkelgrau.glb', gltf, pv.with_pictures(gltf, binary, changes))


if __name__ == '__main__':
    main(sys.argv[1])
