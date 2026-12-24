"""A model's pixel art, made from its own pictures and put in its model (AR-51): the colour picture of each named
material's original picture, without markings, is redrawn and takes the place of the old one in model.glb, drawn
sharp. Markings are add-ons (core3d/markings.js), not in its pictures, so one pixel art serves every army. The originals
are files in art-source/ beside the model, by material, which data/pixelArt.json names and the catalogue shows as
`Osnovna` on the same geometry; at the first drawing they are the model's own pictures, written there. A picture's transparency, as of leaves, is cut
with it and kept whole or none, so the edge of a leaf stays sharp too.

The picture is cut to half its side, sharpened so its edges stay crisp after the cut, and painted in a few colours of
its own, without dithering. A median cut of the whole picture greys its small warm parts, as a wooden propeller, so WARM
of the colours are cut from the warm pixels alone, and the light grey of its whites is painted WHITE; both only for a plane,
as the light metal of a hangar is no white. A filter that
wipes the photo's grime smears its panels and frames too (owner), so none is.

python -B scripts/pixel-models.py do-17|storch|arched-hangar|...   (then set_bare_colours of paint-vehicles.py, which writes into model.glb)
"""
import io
import importlib.util
import json
import re
import struct
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageEnhance, ImageFilter

ASSETS = Path(__file__).resolve().parents[1] / 'assets'
MODELS = ASSETS / 'models'
PIXEL_ART = ASSETS.parent / 'data/pixelArt.json'
# each model: its folder, per material the name of its picture and how many colours it takes, and whether it is a plane
# models that wear their original by default, the pixel art in pixel-art/ beside it (owner)
WEAR_ORIGINAL = {'proleterka'}
SUBJECTS = {
    # the big pictures of the airframe take more colours than the small parts; a white speck's two pixels stay its own
    'do-17': ('aircraft/dornier-do-17-lowpoly', {
        'fuz-FACES': ('fuselage', 16), 'kr20-FACES': ('wing-left', 16), 'kr21-FACES': ('wing-right', 16),
        'Object16-FACES': ('fin-left', 12), 'Object01-FACES': ('fin-right', 12), 'Cylinder55-FACES': ('engine-left', 12),
        'Cylinder62-FACES': ('engine-right', 12), 'Cylinder02-FACES': ('cowling', 10), 'Cylinder64-FACES': ('nacelle', 10),
        'Torus10-FACES': ('tyre', 6), 'Cylinder37-FACES': ('gear', 8), 'Object09-FACES': ('tailplane', 8),
        'Object10-FACES': ('elevator', 8), 'Object11-FACES': ('rudder', 8), 'Line26-FACES': ('frame', 8),
        'Cylinder51-FACES': ('propeller', 6), 'Cylinder08-FACES': ('spinner', 6), 'Line06-FACES': ('gun', 6),
        'Cylinder56-FACES': ('spinner-tip', 4), 'Sphere02-FACES': ('glazing', 6), 'Box01-FACES_0': ('box', 6),
    }, True),
    'storch': ('aircraft/fieseler-fi-156-storch', {'ger_aricraft_recon_Fi156_M': ('airframe', 16), 'tyre': ('airframe', 16)},
               True),
    'arched-hangar': ('building/airfield/arched-hangar', {'n_metal_0': ('roof', 12), 's_metal_0': ('wall', 12)}, False),
    't2-hangar': ('building/airfield/t2-hangar', {'hangar': ('hangar', 12)}, False),
    'field-shelter': ('building/airfield/field-shelter', {'hangarAlbedo': ('shelter', 10)}, False),
    'jerry-can': ('building/airfield/jerry-can', {'Material.002': ('can', 8)}, False),
    # one atlas for all six of the engine's materials, its name painted on its sides
    'proleterka': ('vehicle/train/proleterka', {m: ('atlas', 16) for m in ('green', 'black', 'smokebox', 'red', 'steel', 'glass')},
                   False),
    'narrow-boxcar': ('vehicle/train/narrow-boxcar', {'Walls': ('walls', 10)}, False),
    'narrow-flatcar': ('vehicle/train/narrow-flatcar', {'veh_vagoni_cpm_diff.tga': ('atlas', 14)}, False),
    # the small wheels and rods of a locomotive smear at half the side (owner), so its picture keeps its whole side
    'br50': ('vehicle/train/br50', {'Texture': ('atlas', 20, 1)}, False),
    'boxcar': ('vehicle/train/boxcar', {'mat_1-train_box.jpg': ('atlas', 12), 'mat_0-train_box.jpg': ('atlas', 12)}, False),
    'old-boxcar': ('vehicle/train/old-boxcar', {'boxcar_lo': ('atlas', 12)}, False),
    'narrow-track': ('railway/narrow-track', {'Wood': ('wood', 8), 'Metal': ('metal', 8)}, False),
    'track-sparse': ('railway/track-sparse', {'Material_1': ('track', 10)}, False),
    'bridge': ('railway/bridge', {'23f3b5db-daa9-40fd-b8d5-4390b2ec83a6': ('bridge', 14)}, False),
    'trestle-bridge': ('building/rural/trestle-bridge', {'path': ('wood', 10)}, False),
    'water-tower': ('building/rural/water-tower', {'RL_Water_Tower': ('tower', 12)}, False),
    'flakvierling-38': ('weapon/cannon/flakvierling-38', {'VT_Flak38_gun': ('gun', 8), 'VT_Flak38_panel': ('panel', 8),
                                                         'VT_Flak38_base': ('base', 8), 'VT_Flak38_seat': ('seat', 6)}, False),
    'tower-lowpoly': ('building/tower/lowpoly', {'guard_tower': ('tower', 20)}, False),
    # sharpening split its plaster into hard patches (owner), so the fragment keeps its own soft shades
    # its door crosses are add-ons (data/markings.json), erased from art-source/
    # no sdkfz-222: its pixel art looked very bad (owner), so it wears its original
    'opel-blitz': ('vehicle/truck/opel-blitz', {'OpelBlitzHull.001': ('hull', 16), 'OpelBlitzSuspension.001': ('suspension', 10)},
                   False),
    'wall-fragment': ('building/ruins/wall-fragment.glb', {'lambert7SG': ('wall', 20, 2, True)}, False),
    'wall-breach': ('building/ruins/wall-breach.glb', {'lambert7SG': ('wall', 12)}, False),
    'drvar-stone-house': ('building/ruins/drvar-stone-house.glb', {
        'Rough limestone': ('stone', 12), 'Smoke stained stone': ('stone', 12), 'Scorched stone': ('stone', 12),
        'Damaged clay tiles': ('tiles', 12)}, False),
    # its pictures under 64 px stay
    'milutin': ('building/monument/milutin.glb', {f'Material_{i}': ('monument', 12) for i in (2, 6, 7, 8, 10, 12)}, False),
    'barricade-sandbags': ('props/barricade-sandbags', {'material_0': ('sandbags', 10)}, False),
    # the log pile's picture is a palette of a few flat colours, nothing to redraw
    'mossy-stump': ('building/rural/mossy-stump', {'Default': ('stump', 10)}, False),
    'fence-corner': ('building/rural/fence-corner', {'WoodLog_Plank': ('wood', 10)}, False),
    'haystack': ('building/rural/haystack', {'haystack': ('hay', 10), 'Support': ('support', 10)}, False),
    'metal-roof-barn': ('building/rural/metal-roof-barn', {'Roof_Material': ('roof', 12), 'Wall_Wood_Materrial': ('wall', 12),
                                                           'Barn_Door_Material': ('door', 10), 'Wooden_Floor': ('floor', 10)}, False),
    'sandbags': ('props/sandbags/sandbags.glb', {'sandbags': ('sandbags', 10)}, False),
    'ammunition-box': ('item/ammunition-box', {'002-latches_removed': ('latches', 8), '001-1': ('box', 8)}, False),
    'linden': ('nature/trees/linden.glb', {'Material': ('tree', 12)}, False),
    'burnt-oak': ('nature/trees/burnt-oak.glb', {'oakstamm2': ('bark', 10)}, False),
    'broadleaf': ('nature/trees/broadleaf', {'tree2': ('tree', 12)}, False),
    'young-broadleaf': ('nature/trees/young-broadleaf', {'tree3': ('tree', 12)}, False),
    'willow-15': ('nature/trees/willow-15', {'Weeping_Willow_Bark_Mat': ('bark', 14), 'Weeping_Willow_Leaf_Fall_Mat': ('leaves', 10),
                                             'Weeping_Willow_Branches_Mat': ('branches', 8)}, False),
}

WARM = 2
# a pixel is warm when its red is this far over its blue, of 255
WARMTH = 25
# a pixel is white when none of its channels is darker than LIGHT
LIGHT, WHITE = 150, (236, 232, 220)


def read(path):
    data = path.read_bytes()
    length = struct.unpack('<I', data[12:16])[0]
    return json.loads(data[20:20 + length]), data[28 + length:]


def write(path, gltf, binary):
    text = json.dumps(gltf, separators=(',', ':')).encode()
    text += b' ' * (-len(text) % 4)
    binary += b'\0' * (-len(binary) % 4)
    output = (struct.pack('<III', 0x46546C67, 2, 28 + len(text) + len(binary))
              + struct.pack('<I', len(text)) + b'JSON' + text + struct.pack('<I', len(binary)) + b'BIN\0' + binary)
    previous = path.read_bytes() if path.exists() else None
    if previous is not None and len(output) >= len(previous):
        return False
    temporary = path.with_name(path.name + '.new')
    with temporary.open('xb') as handle:
        handle.write(output)
    assert previous is None or path.read_bytes() == previous, 'model changed during preparation'
    temporary.replace(path)
    return True


def source_of(gltf, texture):
    texture = gltf['textures'][texture]
    return texture.get('extensions', {}).get('EXT_texture_webp', {}).get('source', texture.get('source'))


def pixel_art(data, colours, cut_by=2, gentle=False, plane=False):
    """The picture at 1/`cut_by` of its side, sharpened (unless `gentle`) and painted in `colours`; a plane's WARM of them its warm parts', and its
    whites WHITE."""
    picture = Image.open(io.BytesIO(data))
    alpha = picture.getchannel('A') if 'A' in picture.getbands() else None
    picture = picture.convert('RGB')
    cut = picture.resize((picture.width // cut_by, picture.height // cut_by), Image.Resampling.BOX)
    small = cut
    if not gentle:
        small = cut.filter(ImageFilter.UnsharpMask(radius=1.5, percent=120, threshold=2))
        small = ImageEnhance.Color(ImageEnhance.Contrast(small).enhance(1.15)).enhance(1.1)
    pixels = np.asarray(small).reshape(-1, 3).astype(int)
    warm = [tuple(p) for p in pixels[pixels[:, 0] - pixels[:, 2] > WARMTH]] if plane else []
    own = colours - WARM if plane else colours
    palette = small.quantize(own, method=Image.Quantize.MEDIANCUT).getpalette()[:3 * own]
    if warm:
        strip = Image.new('RGB', (len(warm), 1))
        strip.putdata(warm)
        palette += strip.quantize(WARM, method=Image.Quantize.MEDIANCUT).getpalette()[:3 * WARM]
    paints = Image.new('P', (1, 1))
    paints.putpalette(palette + palette[:3] * (256 - len(palette) // 3))
    out = np.asarray(small.quantize(palette=paints, dither=Image.Dither.NONE).convert('RGB')).copy()
    # found before sharpening, which lifts light scratches over LIGHT
    if plane:
        out[np.asarray(cut).min(2) > LIGHT] = WHITE
    if alpha is None:
        return Image.fromarray(out)
    # a pixel a quarter covered is kept, or the thin twigs and leaves of a tree thin out
    whole = np.asarray(alpha.resize(cut.size, Image.Resampling.BOX)) >= 64
    return Image.fromarray(np.dstack([out, np.where(whole, 255, 0).astype(np.uint8)]))


def record(pairs, worn='original'):
    """Writes into PIXEL_ART each file a model wears, by its path under assets/, with the file of its other look: under
    `original` a pixel art worn with its original, under `pixelArt` an original worn with its pixel art. The catalogue
    reads it to offer both looks, `Pixel art` and `Osnovna`."""
    previous = PIXEL_ART.read_text(encoding='utf-8') if PIXEL_ART.exists() else None
    known = json.loads(previous) if previous else {}
    for side in ('original', 'pixelArt'):
        known.setdefault(side, {})
        for path in pairs:
            known[side].pop(path, None)
    known[worn].update(pairs)
    known = {side: dict(sorted(known[side].items())) for side in ('original', 'pixelArt')}
    temporary = PIXEL_ART.with_name(PIXEL_ART.name + '.new')
    with temporary.open('x', encoding='utf-8', newline='\n') as handle:
        handle.write(json.dumps(known, indent=1) + '\n')
    json.loads(temporary.read_text(encoding='utf-8'))
    assert (PIXEL_ART.read_text(encoding='utf-8') if PIXEL_ART.exists() else None) == previous, 'registry changed during preparation'
    temporary.replace(PIXEL_ART)


EXTENSIONS = {'image/webp': 'webp', 'image/png': 'png', 'image/jpeg': 'jpg'}


def picture_name(model, material):
    """The file a picture of `material` keeps beside `model`'s folder, named by the material (and the model, if the
    folder holds others)."""
    name = re.sub(r'[^a-z0-9]+', '-', material.lower()).strip('-') or 'material'
    return name if model.stem == 'model' else f'{model.stem}-{name}'


def main(name):
    folder, materials, plane = SUBJECTS[name]
    model = MODELS / folder if folder.endswith('.glb') else MODELS / folder / 'model.glb'
    key = model.relative_to(ASSETS).as_posix()
    known = json.loads(PIXEL_ART.read_text(encoding='utf-8')) if PIXEL_ART.exists() else {}
    originals = known.get('original', {}).get(key, {})
    gltf, binary = read(model)
    views = gltf['bufferViews']
    # pixels drawn sharp, as they are; mipmaps only far away
    gltf.setdefault('samplers', []).append({'magFilter': 9728, 'minFilter': 9986})
    sharp = len(gltf['samplers']) - 1
    redrawn, other = {}, {}
    for material in gltf['materials']:
        packed = material.get('extras', {}).get('atlasSources')
        if packed:
            # The atlas keeps the old source files and their normalized UV domains, so the same subject can be redrawn.
            size, gutter = packed['size'], packed.get('gutter', 2)
            canvas = Image.new('RGBA', (size, size), (70, 75, 68, 255))
            fallback = Image.open(ASSETS / originals[material['name']]).convert('RGBA')
            for tile in packed['tiles']:
                x, y, width, height = tile['rect']
                if tile.get('source') and tile['material'] in materials:
                    picture = pixel_art((ASSETS / tile['source']).read_bytes(), *materials[tile['material']][1:], plane=plane)
                    u, v, du, dv = tile['domain']
                    array = np.asarray(picture.convert('RGBA'))
                    xs = np.floor((u+(np.arange(width)+.5)/width*du)*picture.width).astype(int) % picture.width
                    ys = np.floor((v+(np.arange(height)+.5)/height*dv)*picture.height).astype(int) % picture.height
                    picture = Image.fromarray(array[ys][:, xs])
                else:
                    picture = fallback.crop((x, y, x+width, y+height))
                padded = np.pad(np.asarray(picture), ((gutter, gutter), (gutter, gutter), (0, 0)), mode='edge')
                canvas.paste(Image.fromarray(padded), (x-gutter, y-gutter))
            atlas_spec = importlib.util.spec_from_file_location('texture_atlas', Path(__file__).with_name('texture-atlas.py'))
            atlas = importlib.util.module_from_spec(atlas_spec)
            atlas_spec.loader.exec_module(atlas)
            picture = io.BytesIO()
            atlas.palette(canvas, 64).save(picture, 'WEBP', lossless=True, method=6, quality=100, exact=True)
            texture = material['pbrMetallicRoughness']['baseColorTexture']['index']
            image = gltf['images'][source_of(gltf, texture)]
            if len(picture.getvalue()) < views[image['bufferView']]['byteLength']:
                redrawn[image['bufferView']] = picture.getvalue()
            other[material['name']] = originals[material['name']]
            continue
        if material['name'] not in materials:
            continue
        texture = material['pbrMetallicRoughness']['baseColorTexture']['index']
        image = gltf['images'][source_of(gltf, texture)]
        view = image['bufferView']
        start = views[view].get('byteOffset', 0)
        worn = binary[start:start + views[view]['byteLength']]
        # the original, without markings: kept beside the model at the first drawing, read from there after
        source = (ASSETS / originals[material['name']]).read_bytes() if material['name'] in originals else worn
        picture = io.BytesIO()
        pixel_art(source, *materials[material['name']][1:], plane=plane).save(picture, 'WEBP', lossless=True, method=6)
        if name in WEAR_ORIGINAL:
            path = model.parent / 'pixel-art' / f'{picture_name(model, material["name"])}.webp'
            path.parent.mkdir(exist_ok=True)
            path.write_bytes(picture.getvalue())
        else:
            redrawn[view] = picture.getvalue()
            gltf['textures'][texture]['sampler'] = sharp
            path = ASSETS / originals[material['name']] if material['name'] in originals else (
                model.parent / 'art-source' / f'{picture_name(model, material["name"])}.{EXTENSIONS[image["mimeType"]]}')
            if not path.exists():
                path.parent.mkdir(exist_ok=True)
                path.write_bytes(source)
        other[material['name']] = path.relative_to(ASSETS).as_posix()
    if name in WEAR_ORIGINAL:
        record({key: other}, 'pixelArt')
        return
    # every view in its order, the redrawn pictures in place of the old
    out = b''
    for i, view in enumerate(views):
        start = view.get('byteOffset', 0)
        data = redrawn.get(i, binary[start:start + view['byteLength']])
        out += b'\0' * (-len(out) % 4)
        view.update(byteOffset=len(out), byteLength=len(data))
        out += data
    gltf['buffers'][0]['byteLength'] = len(out)
    write(model, gltf, out)
    record({key: {**originals, **other}})


if __name__ == '__main__':
    main(sys.argv[1])
