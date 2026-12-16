"""Paint untextured vehicle models in their historical colours, with their parts in materials of their own.

The Kubelwagen gets a Dunkelgrau (RAL 7021) body, rubber tyres on its five wheels, and a black MG 34, steering wheel,
seats and folded top; the Panzer III Dunkelgrau, with steel tracks and rubber tyres. They start from the exports as
they came, kept in git at ORIGINAL, once: run again, the script changes nothing already done. The other vehicles only get their colours set: the
GAZ-AAA 4BO, and the Lancia 1ZM its author's colours as sRGB, since Blender wrote it linear; the glTF SU-85 its hull
and tool box 4BO, its tracks steel, its tyres rubber and its log wood, and the Ford Model A black, but for its hubcaps
and chrome, its tyres reaching in to its hubcaps. The historical paints are a little lighter, as seen from afar
(`from_afar`). Models with pictures lose the white sheen that made their pictures look like bare metal, and the Panzer
38(t) and Fw 190 have their pictures as their paint, not as a glow over black; the T-34-85 shows its wheels, pictures
on squares, without the corners that stuck out of its tracks, the T-26 its red streaks in 4BO, all but its star, the
narrow-gauge locomotive its turquoise cab in the green of the museum's Proleterka, the
BA-64 its snow, the wooden wagon weathered brown boards, and the detailed Panzer III a Dunkelgrau picture. The Kubelwagen and the Panzer III, painted anew from the exports, get the
shade of their corners baked anew (scripts/fbx-bake-occlusion.py); the Panzer III then goes into a GLB
(scripts/fbx-to-glb.py). The Panhard 178 loses its French roundels, its German crosses being add-ons (data/markings.json).

python -B scripts/paint-vehicles.py   (rewrites the vehicle models in place)
"""
import copy
import importlib.util
import io
import json
import struct
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

ORIGINAL = '5c85b7d4'
KUBELWAGEN = 'assets/models/vehicle/kubelwagen.fbx'
GLOWING = ['assets/models/tank/panzer-38t/model.glb', 'assets/models/aircraft/focke-wulf-fw-190/model.glb']
PANZER_III = 'assets/models/tank/panzer-III.fbx'
PANZER_III_GLB = 'assets/models/tank/panzer-III-heavy/model.glb'

spec = importlib.util.spec_from_file_location('fbx_patch', 'scripts/fbx-patch.py')
fp = importlib.util.module_from_spec(spec)
spec.loader.exec_module(fp)
spec = importlib.util.spec_from_file_location('glb_textures_webp', 'scripts/glb-textures-webp.py')
gw = importlib.util.module_from_spec(spec)
spec.loader.exec_module(gw)

# Dunkelgrau (RAL 7021), German until February 1943, and the Soviet protective green 4BO, which has no official value
GREY, GREEN_4BO = [.180, .196, .204], [.33, .36, .22]
# Dunkelgelb (RAL 7028), German from February 1943: no original sample survives (panzerbaer.de), so this is the
# sand yellow model makers paint it, an approximation
DUNKELGELB = [.71, .62, .43]
# US Olive Drab, in which the Stuarts of the Partisan 1st Tank Brigade came from the British in 1944 (tanks-encyclopedia.com)
# and the upper surfaces of American bombers until 1944; the shade model makers paint it, an approximation
OLIVE_DRAB = [.30, .31, .20]
# Neutral Gray 43, the lower surfaces of American bombers under Olive Drab (airandspace.si.edu, military aircraft
# camouflage); the shade model makers paint it, an approximation
NEUTRAL_GRAY = [.39, .40, .41]
# the black of steam locomotives, of the German and the Yugoslav railways alike
LOCOMOTIVE_BLACK = [.12, .12, .12]
# the red of German locomotive frames and wheels until 1950, RAL 3000 Feuerrot (finescale.com, rmweb.co.uk)
LOCOMOTIVE_RED = [.655, .161, .125]
# RLM 71 Dunkelgrün, the upper green of German aircraft in April 1941, the shade model makers paint it, an approximation
RLM_71 = [.28, .31, .22]
# RLM 65 Hellblau, the lower surfaces of German aircraft, and RLM 70 Schwarzgrün, their propellers; the shades model
# makers paint them, an approximation
RLM_65, RLM_70 = [.56, .66, .75], [.16, .19, .15]
# the light blue-grey under French aircraft of the late 1930s, as the Potez 630 came to Yugoslavia, an approximation
FRENCH_UNDER = [.62, .66, .68]
# the glazing of a canopy, dark with what lies behind it
GLASS = [.22, .27, .31]
# the olive green sampled from the owner's Potez 25A2 model photo; a visual reference, not a historical paint source
POTEZ_25_GREEN = [.405, .384, .224]
# the dark green base of the Hungarian three-tone camouflage of 1941, the shade model makers paint it, an approximation
HUNGARIAN_GREEN = [.27, .30, .20]
# the grey-green of Italian armour in the Balkans in 1941, the shade model makers paint it, an approximation
ITALIAN_GREY_GREEN = [.38, .40, .33]
# the sand yellow base of the Semovente M42 in German hands, over which its camouflage came (Tamiya's painting guide,
# tamiya.com/products/37029_painting), the shade model makers paint it, an approximation
ITALIAN_SAND = [.70, .60, .42]
# the yellow wing tips of the owner's Potez 25A2 model photo, a visual reference rather than a historical paint source
POTEZ_25_YELLOW = [.9, .74, .2]
# the black of weapons and small fittings
BLACK = [.06, .06, .06]
# Owner's upholstery reference: the detailed Willys MB palette, sRGB #6e6048.
SCOUT_SEAT_LEATHER = [110 / 255, 96 / 255, 72 / 255]


def from_afar(srgb):
    """
    A paint as a vehicle looks from afar, lighter in haze and the light the ground throws back, which the scene
    lacks, so its shape shows instead of a dark blot: the scale effect of model makers (owner, 2026-12-03).
    """
    return [c + .07 * (1 - c) for c in srgb]
RUBBER, SHEEN = [.12, .12, .11], [.1] * 3
# bare steel of tracks, dark with oil and dirt, the standard of every tank (owner: the Panzer I's and the Firefly's)
TRACK = [.23, .21, .19]
# road wheels without a tyre of their own, where they lie on the tracks: a shade lighter, so they show (owner)
ROAD_WHEEL = [1.35 * c for c in TRACK]
WOOD = [.45, .33, .19]
# the pale grey limestone of the dry stone walls of the Dinaric karst, an approximation
STONE = [.62, .60, .55]


def original(path, commit=ORIGINAL):
    return subprocess.run(['git', 'show', f'{commit}:{path}'], capture_output=True, check=True).stdout


def linear(srgb):
    """A glTF colour factor, which is linear, from an sRGB colour."""
    return [round(c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4, 4) for c in srgb]


def tyre(radii, rim, tread):
    """A face of a tyre: tread, sidewalls and the ring in to the rim, not the rim and hub."""
    return min(radii) > rim and max(radii) > tread


def axis_distance(points):
    """How far each point of a wheel is from its axis, the direction it is thinnest in."""
    centre = (points.min(0) + points.max(0)) / 2
    axis = np.linalg.eigh(np.cov((points - centre).T))[1][:, 0]
    d = points - centre
    return np.linalg.norm(d - np.outer(d @ axis, axis), axis=1)


# FBX models: three.js reads their colours as sRGB

def S(text):
    return b'S' + struct.pack('<I', len(text)) + text


def L(number):
    return b'L' + struct.pack('<q', number)


def name(node):
    return fp.read_props(node[1], 0, node[2])[1][5:].split(b'\x00')[0]


def colour(material, diffuse):
    for group in material[3]:
        if group[0] != b'Properties70':
            continue
        for i, p in enumerate(group[3]):
            raw = fp.read_props(p[1], 0, p[2])
            new = {b'DiffuseColor': diffuse, b'Diffuse': diffuse, b'SpecularColor': SHEEN, b'Specular': SHEEN}.get(raw[0][5:])
            if new is not None:
                group[3][i] = (p[0], b''.join(raw[:4]) + b''.join(b'D' + struct.pack('<d', v) for v in new), p[2], p[3],
                               p[4])


class Fbx:
    """A model as it came, its one material repainted, with materials of its own for the parts named."""

    def __init__(self, path, base_colour):
        self.path = path
        open(path, 'wb').write(original(path))
        self.head, self.nodes, self.footer = fp.load(path)
        self.objects = next(n for n in self.nodes if n[0] == b'Objects')[3]
        self.connections = next(n for n in self.nodes if n[0] == b'Connections')[3]
        self.base = next(n for n in self.objects if n[0] == b'Material')
        self.base_id = self.made = fp.ids(self.base)[0]
        colour(self.base, base_colour)
        self.models = {name(n): fp.ids(n)[0] for n in self.objects if n[0] == b'Model'}
        geometries = {fp.ids(n)[0]: n for n in self.objects if n[0] == b'Geometry'}
        self.geometry_of = {}
        for c in self.connections:
            child, parent = fp.ids(c)
            if child in geometries:
                self.geometry_of[parent] = geometries[child]

    def material(self, material_name, diffuse):
        self.made += 1
        props = fp.read_props(self.base[1], 0, self.base[2])
        made = (self.base[0], L(self.made) + S(material_name + b'\x00\x01Material') + b''.join(props[2:]), self.base[2],
                copy.deepcopy(self.base[3]), self.base[4])
        colour(made, diffuse)
        self.objects.insert(self.objects.index(self.base) + 1, made)
        return self.made

    def whole(self, model, material):
        """`model` drawn all in `material` instead of the base one."""
        for i, c in enumerate(self.connections):
            if fp.ids(c) == [self.base_id, self.models[model]]:
                kind = fp.read_props(c[1], 0, c[2])[0]
                self.connections[i] = (c[0], kind + L(material) + L(self.models[model]), c[2], c[3], c[4])

    def parts(self, model, materials, slot_of):
        """`model` drawn with the base material and `materials`, each polygon in the slot `slot_of` gives it."""
        for material in materials:
            self.connections.append((b'C', S(b'OO') + L(material) + L(self.models[model]), 3, [], False))
        geometry = self.geometry_of[self.models[model]]
        points = np.array(fp.array(fp.child(geometry, b'Vertices')[1])).reshape(-1, 3)
        polygons, current = [], []
        for i in fp.array(fp.child(geometry, b'PolygonVertexIndex')[1]):
            current.append(i if i >= 0 else ~i)
            if i < 0:
                polygons.append(current)
                current = []
        layer = fp.child(geometry, b'LayerElementMaterial')
        for j, c in enumerate(layer[3]):
            if c[0] == b'MappingInformationType':
                layer[3][j] = (c[0], S(b'ByPolygon'), 1, c[3], c[4])
        fp.set_array(layer, b'Materials', b'i', slot_of(points, polygons))

    def save(self):
        fp.save(self.path, self.head, self.nodes, self.footer)


def pieces(points, polygons, weld=False):
    """
    The piece of each polygon and the corners of each piece: polygons that share a corner, or with `weld` a corner's
    place, are one piece.
    """
    parent = list(range(len(points)))

    def root(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    for p in polygons:
        for q in p[1:]:
            parent[root(q)] = root(p[0])
    if weld:
        seen = {}
        for i, place in enumerate(map(tuple, points.round(3))):
            parent[root(i)] = root(seen.setdefault(place, i))
    piece = [root(p[0]) for p in polygons]
    corners = {}
    for p, k in zip(polygons, piece):
        corners.setdefault(k, set()).update(p)
    return piece, {k: sorted(c) for k, c in corners.items()}


# the steering wheel with its spokes, the two front seats, the rear bench and the folded top with its straps
BLACK_PARTS = [([2049, 10, -132.5], [2083.5, 44.5, -114.5]), ([1984.5, -29, -186], [2030, 42, -135]),
               ([2045, -29, -186], [2090.5, 42, -135]), ([1978.5, -38.5, -284], [2096.5, 39, -218.5]),
               ([1983, 41, -358], [2091, 61.5, -329]), ([1981.5, 41.5, -344.5], [1988, 57.5, -291.5]),
               ([2086, 41.5, -344.5], [2092, 57.5, -291.5])]


def paint_kubelwagen():
    if b'Guma' in open(KUBELWAGEN, 'rb').read():
        return False
    car = Fbx(KUBELWAGEN, from_afar(GREY))
    rubber = car.material(b'Guma', RUBBER)
    black = car.material(b'Metal', BLACK)
    car.whole(b'MG34:MG34.004', black)
    for wheel in (m for m in car.models if m.startswith(b'Wheel_')):
        car.parts(wheel, [rubber], lambda points, polygons: [int(tyre(axis_distance(points)[p], 22, 31)) for p in polygons])

    def black_parts(points, polygons):
        piece, corners = pieces(points, polygons)
        inside = {k: any(np.all(points[c] >= low) and np.all(points[c] <= high) for low, high in BLACK_PARTS)
                  for k, c in corners.items()}
        return [int(inside[k]) for k in piece]

    car.parts(b'Kubelwagen.001', [black], black_parts)
    car.save()
    return True


def paint_panzer_iii():
    """Its tracks pieces of the hull mesh, each road wheel and return roller a mesh of its own turning about x."""
    if b'Gusenica' in open(PANZER_III, 'rb').read():
        return False
    tank = Fbx(PANZER_III, from_afar(GREY))
    steel = tank.material(b'Gusenica', [.23, .21, .19])
    rubber = tank.material(b'Guma', RUBBER)

    def tracks(points, polygons):
        piece, corners = pieces(points, polygons, weld=True)
        track = {k for k, c in corners.items() if points[c].min(0)[1] < 3 and np.ptp(points[c][:, 2]) > 400}
        return [int(k in track) for k in piece]

    def tyres(rim, tread):
        def slots(points, polygons):
            middle = (points.min(0) + points.max(0)) / 2
            radius = np.hypot(*(points[:, 1:] - middle[1:]).T)
            return [int(tyre(radius[p], rim, tread)) for p in polygons]
        return slots

    tank.parts(b'PZ3_Casco', [steel], tracks)
    for wheel in tank.models:
        if wheel.startswith(b'Wheel'):
            tank.parts(wheel, [rubber], tyres(20, 27.5))
        elif wheel.startswith(b'Return_Roller'):
            tank.parts(wheel, [rubber], tyres(10.5, 17))
    tank.save()
    return True


def read_glb(data):
    length = struct.unpack_from('<I', data, 12)[0]
    gltf = json.loads(data[20:20 + length])
    return gltf, data[28 + length:28 + length + struct.unpack_from('<I', data, 20 + length)[0]]


def accessor(gltf, binary, index):
    a = gltf['accessors'][index]
    view = gltf['bufferViews'][a['bufferView']]
    width = {'SCALAR': 1, 'VEC3': 3}[a['type']]
    kind = {5126: '<f4', 5125: '<u4'}[a['componentType']]
    start = view.get('byteOffset', 0) + a.get('byteOffset', 0)
    return np.frombuffer(binary, kind, a['count'] * width, start).reshape(-1, width) if width > 1 else \
        np.frombuffer(binary, kind, a['count'], start)


def write_glb(path, gltf, binary):
    text = json.dumps(gltf, separators=(',', ':')).encode()
    text += b' ' * (-len(text) % 4)
    binary += b'\0' * (-len(binary) % 4)
    chunk = lambda data, kind: struct.pack('<II', len(data), kind) + data
    body = chunk(text, 0x4E4F534A) + chunk(binary, 0x004E4942)
    open(path, 'wb').write(b'glTF' + struct.pack('<II', 2, 12 + len(body)) + body)


def lit_pictures():
    """Pictures exported as the glow of a black paint, which the scene's light never reaches, as the paint itself."""
    for path in GLOWING:
        gltf, binary = read_glb(open(path, 'rb').read())
        for material in gltf['materials']:
            if 'emissiveTexture' in material and 'baseColorTexture' not in material['pbrMetallicRoughness']:
                material['pbrMetallicRoughness'].update(baseColorTexture=material.pop('emissiveTexture'),
                                                        baseColorFactor=[1, 1, 1, 1])
                del material['emissiveFactor']
        write_glb(path, gltf, binary)


# wheels drawn as pictures on squares: whatever their pictures show outside the wheel stuck out of the tracks
ROUND_WHEELS = {'assets/models/tank/t-34-85/model.glb': ['wheel_metal_masked_T34wheel', 'wheel_metal_masked_T34wheelb']}


def round_picture(data):
    """A square picture of a wheel as a PNG, clear outside the circle it fills."""
    picture = Image.open(io.BytesIO(data)).convert('RGBA')
    width, height = picture.size
    y, x = np.mgrid[:height, :width]
    inside = np.hypot((x + .5) / width - .5, (y + .5) / height - .5) <= .495
    picture.putalpha(Image.fromarray(np.where(inside, 255, 0).astype(np.uint8)))
    out = io.BytesIO()
    picture.save(out, 'PNG', optimize=True)
    return out.getvalue()


def round_wheels():
    """Each wheel's material drawn only where its picture is opaque, once: a masked material is left as it is."""
    for path, names in ROUND_WHEELS.items():
        gltf, binary = read_glb(open(path, 'rb').read())
        wheels = [m for m in gltf['materials'] if m['name'] in names and m.get('alphaMode') != 'MASK']
        if not wheels:
            continue
        pictures = {}
        for material in wheels:
            material.update(alphaMode='MASK', alphaCutoff=.5)
            image = gltf['images'][source(gltf, material)]
            image['mimeType'] = 'image/png'
            pictures[image['bufferView']] = None
        write_glb(path, gltf, with_pictures(gltf, binary, {view: round_picture for view in pictures}))


def with_pictures(gltf, binary, changes):
    """The model's bytes with the buffer views `changes` names redrawn by their functions, the views moved to fit."""
    rebuilt = b''
    for index, view in sorted(enumerate(gltf['bufferViews']), key=lambda item: item[1].get('byteOffset', 0)):
        start = view.get('byteOffset', 0)
        data = binary[start:start + view['byteLength']]
        if index in changes:
            data = changes[index](data)
        rebuilt += b'\0' * (-len(rebuilt) % 4)
        view.update(byteOffset=len(rebuilt), byteLength=len(data))
        rebuilt += data
    gltf['buffers'][0]['byteLength'] = len(rebuilt)
    return rebuilt


WEIGHTS = np.array([.299, .587, .114])


def source(gltf, material):
    """The image of a material's base picture, read directly or through EXT_texture_webp."""
    texture = gltf['textures'][material['pbrMetallicRoughness']['baseColorTexture']['index']]
    return texture['source'] if 'source' in texture else texture['extensions'][gw.EXTENSION]['source']


def encoded(gltf, image, pixels):
    """Pixels in the format of the model's image they replace: WebP where the model has WebP."""
    data = png(pixels)
    return gw.webp(data) if gltf['images'][image].get('mimeType') == 'image/webp' else data


def picture(gltf, binary, image):
    """An image of the model as floats, RGB."""
    view = gltf['bufferViews'][gltf['images'][image]['bufferView']]
    start = view.get('byteOffset', 0)
    return np.asarray(Image.open(io.BytesIO(binary[start:start + view['byteLength']])).convert('RGB')).astype(float)


def png(pixels):
    out = io.BytesIO()
    Image.fromarray(pixels.round().astype(np.uint8)).save(out, 'PNG', optimize=True)
    return out.getvalue()


T_34_LOWPOLY = 'assets/images/sources/vehicles/t-34-lowpoly-detail/model-source.glb'
# its 32 px palette as squares of 4 px in the bottom row, left to right, and their paints (owner): the two greens and
# the dark green road wheels, whose tyres share their square, steel with the tracks, the orange headlight steel grey
# its tracks in TRACK, as the Panzer I's, and its road wheels a shade lighter so they show against them (owner)
T_34_LOWPOLY_SQUARES = {0: from_afar(GREEN_4BO), 1: [.92 * c for c in from_afar(GREEN_4BO)], 2: TRACK, 4: ROAD_WHEEL,
                        5: [.62, .63, .62]}


def t34_lowpoly_palette():
    """The lowpoly T-34's palette squares in the paints of T_34_LOWPOLY_SQUARES."""
    gltf, binary = read_glb(open(T_34_LOWPOLY, 'rb').read())
    pixels = picture(gltf, binary, 0)
    painted = pixels.copy()
    for square, paint in T_34_LOWPOLY_SQUARES.items():
        painted[28:32, 4 * square:4 * square + 4] = np.round(np.array(paint) * 255)
    if (painted != pixels).any():
        redrawn = encoded(gltf, 0, painted)
        write_glb(T_34_LOWPOLY, gltf, with_pictures(gltf, binary, {gltf['images'][0]['bufferView']: lambda _: redrawn}))


BR_50, BR_52 ='assets/models/vehicle/train/br50/model.glb', 'assets/models/vehicle/train/br52/model.glb'


def picture_with_alpha(gltf, binary, image):
    view = gltf['bufferViews'][gltf['images'][image]['bufferView']]
    start = view.get('byteOffset', 0)
    return np.asarray(Image.open(io.BytesIO(binary[start:start + view['byteLength']])).convert('RGBA')).astype(float)


def locomotives_black():
    """BR 50's grey in locomotive black, its red frame and wheels kept, and BR 52's red frame and wheels black too
    (owner), once."""
    for path, chosen, paint in (
            (BR_50, lambda rgb: (np.ptp(rgb, -1) < 25) & (rgb.max(-1) > 80) & (rgb.max(-1) < 215), lambda rgb: rgb * .3),
            (BR_52, lambda rgb: (rgb[..., 0] - rgb[..., 1] > 12) & (rgb[..., 0] > rgb[..., 2] + 8),
             lambda rgb: (rgb @ WEIGHTS * .6)[..., None].repeat(3, -1))):
        gltf, binary = read_glb(open(path, 'rb').read())
        # a lossy WebP brings back a few pixels each time it is written, so the model keeps that it is painted
        if gltf['asset'].get('extras', {}).get('black'):
            continue
        gltf['asset'].setdefault('extras', {})['black'] = True
        pixels = picture_with_alpha(gltf, binary, 0)
        mask = chosen(pixels[..., :3])
        pixels[..., :3] = np.where(mask[..., None], paint(pixels[..., :3]), pixels[..., :3])
        redrawn = encoded(gltf, 0, pixels)
        write_glb(path, gltf, with_pictures(gltf, binary, {gltf['images'][0]['bufferView']: lambda _: redrawn}))


TYPE_159 = 'assets/models/vehicle/train/type-159/model.glb'
# the light green of the side tanks of Proleterka, the partisan locomotive kept at Oštrelj, measured on its photograph
# (docs/references/ww2-yu/partizanska-zeljeznica/proleterka-ostrelj-2022.jpg); its colours in 1942 are not known
PROLETERKA_GREEN = [93 / 255, 134 / 255, 75 / 255]


def type159_museum_green():
    """The narrow-gauge locomotive's turquoise cab in the green of the museum's Proleterka, of the same lightness."""
    gltf, binary = read_glb(open(TYPE_159, 'rb').read())
    pixels = picture(gltf, binary, 0)
    turquoise = (pixels[..., 1:] - pixels[..., :1] > 25).all(-1)
    if not turquoise.any():
        return
    green = np.array(PROLETERKA_GREEN) / (np.array(PROLETERKA_GREEN) @ WEIGHTS) * (pixels @ WEIGHTS)[..., None]
    redrawn = encoded(gltf, 0, np.where(turquoise[..., None], np.clip(green, 0, 255), pixels))
    write_glb(TYPE_159, gltf, with_pictures(gltf, binary, {gltf['images'][0]['bufferView']: lambda _: redrawn}))


PANZER_III_DETAILED = 'assets/models/tank/panzer-III-detailed/model.glb'
# the commit the model came in with its light grey picture
PANZER_III_DETAILED_ORIGINAL = '766e32b7'


def panzer_iii_detailed_dunkelgrau():
    """
    The light grey picture of the detailed Panzer III in Dunkelgrau, its tracks, hatches and gaps steel, each pixel as
    light against its own kind as it was, so the drawing of plates and wheels stays; from the picture as it came.
    """
    gltf, binary = read_glb(open(PANZER_III_DETAILED, 'rb').read())
    # painted, its pixels are mostly the dark paint and steel, around 60; as it came, around 112
    if np.median(picture(gltf, binary, source(gltf, gltf['materials'][0])) @ WEIGHTS) < 90:
        return False
    gltf, binary = read_glb(original(PANZER_III_DETAILED, PANZER_III_DETAILED_ORIGINAL))
    image = source(gltf, gltf['materials'][0])
    pixels = picture(gltf, binary, image)
    lightness = pixels @ WEIGHTS
    # the picture has two kinds of pixels, the paint around 118 and the dark steel around 45, with few between; the
    # steel a little darker than the bare steel of tracks, as it lies in the shadow of the fenders
    paint = np.clip((lightness - 64) / 32, 0, 1)[..., None]
    painted = np.array(from_afar(GREY)) * 255 * (lightness / 118)[..., None]
    steel = np.array(TRACK) * 255 * (lightness / 60)[..., None]
    redrawn = png(np.clip(paint * painted + (1 - paint) * steel, 0, 255))
    write_glb(PANZER_III_DETAILED, gltf,
              with_pictures(gltf, binary, {gltf['images'][image]['bufferView']: lambda _: redrawn}))
    return True


BA_64 = 'assets/models/vehicle/armored-car/ba-64/model.glb'


def snow(pixels):
    """Snow in a picture: lighter and greyer than the green paint and the dark rubber, which stay."""
    value = pixels.max(-1)
    return (value > 72) & ((value - pixels.min(-1)) / np.maximum(value, 1) < .3)


def filled(pixels, holes):
    """The picture with its holes in the colours around them, from near to far."""
    pixels = pixels.copy()
    left, kept = holes.copy(), (~holes).astype(float)
    for sigma in (1.5, 3, 6, 12, 24, 48):
        weight = ndimage.gaussian_filter(kept, sigma)
        mean = np.stack([ndimage.gaussian_filter(pixels[..., c] * kept, sigma) for c in range(3)], -1)
        now = left & (weight > .2)
        pixels[now] = (mean[now] / weight[now][:, None]).round()
        left &= ~now
    return pixels


def without_snow(pixels):
    holes = snow(pixels)
    while holes.any():
        pixels = filled(pixels, holes)
        # a mean of green and black can come out grey enough to be taken for snow again; rounded as the PNG keeps it
        holes = snow(pixels) & holes
    return pixels


def ba64_without_snow():
    """The BA-64's hull and wheels without the snow painted on them."""
    gltf, binary = read_glb(open(BA_64, 'rb').read())
    changes = {}
    for material in gltf['materials']:
        if material['name'] in ('Body', 'Wheels'):
            image = source(gltf, material)
            pixels = picture(gltf, binary, image)
            # the lossy WebP leaves a few greyish pixels at edges that pass for snow; painted snow covers far more
            if snow(pixels).mean() > .01:
                redrawn = encoded(gltf, image, without_snow(pixels))
                changes[gltf['images'][image]['bufferView']] = lambda _, redrawn=redrawn: redrawn
    if changes:
        write_glb(BA_64, gltf, with_pictures(gltf, binary, changes))


PANHARD_178 = 'assets/models/vehicle/armored-car/panhard-178/model.glb'
# the commit the model came in with its French roundels
PANHARD_178_ORIGINAL = '766e32b7'


def roundels(pixels):
    """
    The French roundels painted on a picture, found by their blue middles, each as far round it as its red ring
    reaches: three and a half times the half width of its middle, at its widest.
    """
    red, green, blue = pixels[..., 0], pixels[..., 1], pixels[..., 2]
    middles, _ = ndimage.label((blue > red + 10) & (blue > green + 25))
    rows, columns = np.mgrid[:pixels.shape[0], :pixels.shape[1]]
    out = np.zeros(pixels.shape[:2], bool)
    for k, (down, across) in enumerate(ndimage.find_objects(middles), 1):
        if (middles[down, across] == k).sum() < 10:
            continue
        y, x = ndimage.center_of_mass(middles == k)
        reach = 3.6 * (max(down.stop - down.start, across.stop - across.start) / 2 + .5)
        out |= (rows - y) ** 2 + (columns - x) ** 2 <= reach ** 2
    return out


def panhard_without_roundels():
    """
    The Panhard 178 as the Germans used the ones they took: its French roundels painted over in the colours around
    them, for its German crosses (data/markings.json); from the picture as it came.
    """
    gltf, binary = read_glb(open(PANHARD_178, 'rb').read())
    if not roundels(picture(gltf, binary, source(gltf, gltf['materials'][0]))).any():
        return False
    gltf, binary = read_glb(original(PANHARD_178, PANHARD_178_ORIGINAL))
    image = source(gltf, gltf['materials'][0])
    pixels = picture(gltf, binary, image)
    redrawn = png(filled(pixels, roundels(pixels)))
    write_glb(PANHARD_178, gltf, with_pictures(gltf, binary, {gltf['images'][image]['bufferView']: lambda _: redrawn}))
    return True


COLOURS = {
    'assets/models/vehicle/truck/GAZ-AAA.fbx': {b'green': from_afar(GREEN_4BO), b'black': [.2] * 3,
                                                b'wood': WOOD,
                                                b'white': [.906] * 3},
    'assets/models/vehicle/armored-car/lancia-1ZM/lancia.fbx': {b'green': [.214, .289, .078], b'black': [0] * 3},
    'assets/models/vehicle/car/volkswagen-typ-82e/model.fbx': {b'edge_color000255': [0, 0, 0]},
}
# the textured ones keep the sheen of their glass
SHEEN_ONLY = {'assets/models/vehicle/car/volkswagen-typ-82e/model.fbx': [b'ColormapGloss1', b'edge_color000255']}


# glTF models without pictures: the sRGB colour of each material named, which the file keeps linear
FORD_MODEL_A = 'assets/models/vehicle/car/ford-model-a/model.glb'
# the outer ring of each of its wheel rims, around the disc of its hubcap
FORD_RIM_RINGS = [f'pCylinder{n}_A_Paint_Light_0' for n in (188, 309, 483, 492)]


def ford_wider_tyres():
    """The Ford Model A's tyres reaching in to its hubcaps: the rings of its rims get the material of its tyres."""
    gltf, binary = read_glb(open(FORD_MODEL_A, 'rb').read())
    tyre = next(i for i, material in enumerate(gltf['materials']) if material['name'] == 'Dark_Mat')
    for node in gltf['nodes']:
        if node.get('name') in FORD_RIM_RINGS:
            for primitive in gltf['meshes'][node['mesh']]['primitives']:
                primitive['material'] = tyre
    write_glb(FORD_MODEL_A, gltf, binary)


# the Do 17's materials with pictures
DO17_PICTURED = ('Cylinder51-FACES', 'Object11-FACES', 'Object09-FACES', 'Torus10-FACES', 'Cylinder62-FACES', 'Line12-FACES', 'Cylinder56-FACES', 'Object10-FACES', 'Cylinder37-FACES', 'Cylinder55-FACES', 'Object16-FACES', 'Cylinder64-FACES', 'kr21-FACES', 'Line06-FACES', 'Sphere02-FACES', 'Box01-FACES_0', 'Cylinder08-FACES', 'Line26-FACES', 'Object01-FACES', 'Cylinder02-FACES', 'kr20-FACES', 'fuz-FACES')

GLB_COLOURS = {
    # the old boxcar's frame, wheels and buffers in the steel of tracks
    'assets/models/vehicle/train/old-boxcar/model.glb': {'steel': TRACK},
    # imports from print STLs: the paint of their army, Dunkelgrau for the German ones (owner), guns in the paint of the vehicle (owner), rubber tyres
    'assets/models/tank/jagdpanzer-iv/model.glb': {'paint': from_afar(GREY), 'track': TRACK, 'gun': from_afar(GREY)},
    'assets/models/tank/jagdpanzer-iv-l70/model.glb': {'paint': from_afar(GREY), 'track': TRACK, 'gun': from_afar(GREY)},
    'assets/models/tank/panzer-iii-l/model.glb': {'paint': from_afar(GREY), 'track': TRACK, 'gun': from_afar(GREY)},
    'assets/models/tank/panzer-iii-n/model.glb': {'paint': from_afar(GREY), 'track': TRACK, 'gun': from_afar(GREY)},
    'assets/models/vehicle/armored-car/sdkfz-250-9/model.glb': {'paint': from_afar(GREY), 'gun': from_afar(GREY), 'tyre': RUBBER, 'track': TRACK},
    'assets/models/vehicle/truck/opel-maultier/model.glb': {'paint': from_afar(GREY), 'track': TRACK, 'tyre': RUBBER},
    'assets/models/vehicle/truck/polski-fiat-621/model.glb': {'paint': from_afar(GREY), 'tyre': RUBBER},
    'assets/models/tank/su-100/model.glb': {'paint': from_afar(GREEN_4BO), 'gun': from_afar(GREEN_4BO), 'track': from_afar(GREEN_4BO)},
    'assets/models/tank/l6-40/model.glb': {'paint': from_afar(ITALIAN_GREY_GREEN), 'track': TRACK, 'gun': from_afar(ITALIAN_GREY_GREEN)},
    'assets/models/tank/nimrod/model.glb': {'paint': from_afar(HUNGARIAN_GREEN), 'gun': from_afar(HUNGARIAN_GREEN), 'track': TRACK},
    'assets/models/tank/m7-priest/model.glb': {'paint': from_afar(OLIVE_DRAB), 'gun': from_afar(OLIVE_DRAB), 'track': TRACK},
    'assets/models/tank/m5a1-stuart/model.glb': {'paint': from_afar(OLIVE_DRAB), 'gun': from_afar(OLIVE_DRAB), 'track': TRACK},
    'assets/models/tank/sherman-firefly/model.glb': {'paint': from_afar(OLIVE_DRAB), 'gun': from_afar(OLIVE_DRAB), 'track': TRACK},
    'assets/models/vehicle/armored-car/humber-lrc/model.glb': {'paint': from_afar(OLIVE_DRAB), 'gun': from_afar(OLIVE_DRAB), 'tyre': RUBBER},
    'assets/models/vehicle/armored-car/m3a1-scout-car/model.glb': {
        'paint': from_afar(OLIVE_DRAB), 'tyre': RUBBER, 'seat-leather': SCOUT_SEAT_LEATHER},
    'assets/models/vehicle/armored-car/m5a1-half-track/model.glb': {'paint': from_afar(OLIVE_DRAB), 'gun': from_afar(OLIVE_DRAB), 'tyre': RUBBER, 'track': TRACK},
    'assets/models/vehicle/armored-car/universal-carrier/model.glb': {'paint': from_afar(OLIVE_DRAB), 'track': TRACK},
    'assets/models/weapon/cannon/m1-155mm-howitzer/model.glb': {'paint': from_afar(OLIVE_DRAB), 'tyre': RUBBER},
    'assets/models/weapon/cannon/m5-3-inch/model.glb': {'paint': from_afar(OLIVE_DRAB), 'tyre': RUBBER},
    # the German field gun in Dunkelgrau, the muzzle and the hubs of its wheels bare steel
    'assets/models/weapon/cannon/fk-96/model.glb': {'Metal': from_afar(GREY), 'Metal.001': from_afar(GREY),
                                                    'Material.003': TRACK},
    # its tracks are one material, with its spare links on its front; its tool box 4BO as its hull, its road wheel tyres
    # (sharing their material with its engine grilles) rubber, the straps of the box and the deck slats steel, and its
    # unditching log wood
    'assets/models/tank/su-85/model.glb': {'material': from_afar(GREEN_4BO), 'material_1': RUBBER,
                                           'material_2': TRACK, 'material_3': from_afar(GREEN_4BO),
                                           'material_4': WOOD, 'material_5': TRACK},
    # black all over, as the official cars of ministers and clerks before and during the war (owner, 2026-12-03); its
    # tyres share their material with its chassis
    'assets/models/vehicle/car/ford-model-a/model.glb': {'Dark_Mat': [.2] * 3, 'A_Body_Paint': [.2] * 3,
                                                          'A_Paint_Darker': [.2] * 3},
    # the Lancia 1ZM exported from its FBX, in its green: its tyres rubber, its machine guns green too
    'assets/models/vehicle/armored-car/lancia-1ZM/model.glb': {'green': [.214, .289, .078], 'black': RUBBER,
                                                               'gun': [.214, .289, .078]},
    # the half-tracks made from print STLs (scripts/stl-to-glb.py), the Sd.Kfz. 251 Ausf. D and the 250 neu of 1943
    # in Dunkelgrau (owner): their tracks with sprocket and idler steel, the tyres of their wheels rubber, the guns in Dunkelgrau too
    'assets/models/vehicle/armored-car/sdkfz-250/model.glb': {'paint': from_afar(GREY), 'track': TRACK,
                                                              'tyre': RUBBER, 'gun': from_afar(GREY)},
    'assets/models/vehicle/armored-car/sdkfz-251/model.glb': {'paint': from_afar(GREY), 'track': TRACK,
                                                              'tyre': RUBBER, 'gun': from_afar(GREY)},
    # the armoured wagon of BP 42/44 build in Dunkelgrau, as every German vehicle (owner), its chassis, wheels and bogies
    # steel; the engine and its tender carry their camouflage in a picture (scripts/glb-camouflage.py)
    'assets/models/vehicle/train/armored-wagon/model.glb': {'paint': from_afar(GREY), 'steel': TRACK, 'shade': from_afar([.75 * c for c in GREY])},
    **{f'assets/models/vehicle/train/{car}/model.glb': {'steel': TRACK} for car in ('br57-armored', 'br57-armored-tender')},
    # the command car of the same print in Dunkelgrau (owner), its bogies steel
    'assets/models/vehicle/train/bp-command-car/model.glb': {'paint': from_afar(GREY), 'steel': TRACK, 'shade': from_afar([.75 * c for c in GREY])},
    # the Hungarian Toldi I from print STLs, of the April war of 1941, in the green base of its camouflage without
    # the brown and ochre patches: its tracks steel, the tyres of its road wheels rubber
    'assets/models/tank/toldi/model.glb': {'paint': from_afar(HUNGARIAN_GREEN), 'track': TRACK, 'tyre': RUBBER,
                                           'gun': from_afar(HUNGARIAN_GREEN)},
    # the Marhayta print STLs (Telegram): German ones in Dunkelgrau, Toldi II in the Hungarian green, tracks steel, tyres rubber
    'assets/models/vehicle/armored-car/sdkfz-263-8rad/model.glb': {'paint': from_afar(GREY), 'track': TRACK, 'tyre': RUBBER, 'gun': from_afar(GREY)},
    'assets/models/vehicle/armored-car/sdkfz-234-3/model.glb': {'paint': from_afar(GREY), 'track': TRACK, 'tyre': RUBBER, 'gun': from_afar(GREY)},
    'assets/models/vehicle/armored-car/sdkfz-234-4/model.glb': {'paint': from_afar(GREY), 'track': TRACK, 'tyre': RUBBER, 'gun': from_afar(GREY)},
    # the Puma's wheels are the 234/4's (scripts/glb-wheel-reuse.mjs); its hull and turret keep the picture, bare they take the pool's paint
    'assets/models/vehicle/armored-car/sdkfz-234-puma/model.glb': {'tyre': RUBBER},
    'assets/models/vehicle/armored-car/sdkfz-247/model.glb': {'paint': from_afar(GREY), 'track': TRACK, 'tyre': RUBBER, 'gun': from_afar(GREY)},
    'assets/models/vehicle/armored-car/steyr-adgz/model.glb': {'paint': from_afar(GREY), 'track': TRACK, 'tyre': RUBBER, 'gun': from_afar(GREY)},
    'assets/models/vehicle/armored-car/sdkfz-250-7/model.glb': {'paint': from_afar(GREY), 'track': TRACK, 'tyre': RUBBER, 'gun': from_afar(GREY)},
    'assets/models/vehicle/armored-car/sdkfz-251-1-a/model.glb': {'paint': from_afar(GREY), 'track': TRACK, 'tyre': RUBBER, 'gun': from_afar(GREY)},
    'assets/models/vehicle/armored-car/sdkfz-251-1-stuka/model.glb': {'paint': from_afar(GREY), 'track': TRACK, 'tyre': RUBBER, 'gun': from_afar(GREY)},
    'assets/models/vehicle/armored-car/sdkfz-251-8/model.glb': {'paint': from_afar(GREY), 'track': TRACK, 'tyre': RUBBER, 'gun': from_afar(GREY)},
    'assets/models/vehicle/armored-car/sdkfz-251-17/model.glb': {'paint': from_afar(GREY), 'track': TRACK, 'tyre': RUBBER, 'gun': from_afar(GREY)},
    'assets/models/vehicle/armored-car/sdkfz-252/model.glb': {'paint': from_afar(GREY), 'track': TRACK, 'tyre': RUBBER, 'gun': from_afar(GREY)},
    'assets/models/vehicle/armored-car/sdkfz-253/model.glb': {'paint': from_afar(GREY), 'track': TRACK, 'tyre': RUBBER, 'gun': from_afar(GREY)},
    # the Hungarian Zrínyi II assault gun of 1943–44 from a print STL, in the same green base: its tracks with their
    # wheels steel, its 10.5 cm howitzer painted as the hull, as the part of the STL taken for it also holds pieces of
    # the mantlet (owner)
    'assets/models/tank/zrinyi-ii/model.glb': {'paint': from_afar(HUNGARIAN_GREEN), 'track': TRACK,
                                               'gun': from_afar(HUNGARIAN_GREEN)},
    # the Italian L3 tankette, a Sketchfab model rebuilt as an STL (scripts/stl-to-glb.py), in grey-green: its tracks and
    # running gear steel, its gun in the paint
    'assets/models/tank/l3/model.glb': {'paint': from_afar(ITALIAN_GREY_GREEN), 'track': TRACK, 'gun': from_afar(ITALIAN_GREY_GREEN)},
    # the Italian Semovente L40 da 47/32 from print STLs, in the grey-green of the L3: its tracks and running gear steel
    'assets/models/tank/semovente-l40/model.glb': {'paint': from_afar(ITALIAN_GREY_GREEN), 'track': TRACK},
    # the Semovente M42 da 75/34 from print STLs, in its sand base, without the camouflage over it: its tracks and
    # running gear steel
    'assets/models/tank/semovente-m42/model.glb': {'paint': from_afar(ITALIAN_SAND), 'track': TRACK},
    # the Panzer IV G from print STLs, in Dunkelgrau (owner): its tracks and
    # running gear steel
    'assets/models/tank/panzer-iv/model.glb': {'paint': from_afar(GREY), 'track': TRACK, 'belt': TRACK},
    # the downloaded Luchs, its belts steel as its tracks
    'assets/models/tank/panzer-ii-luchs/model.glb': {'belt': TRACK},
    # the Panzerjäger-Triebwagen 51 from a print STL, in Dunkelgrau with steel bogies
    'assets/models/vehicle/train/panzerjaeger-triebwagen-51/model.glb': {'paint': from_afar(GREY), 'steel': TRACK, 'shade': from_afar([.75 * c for c in GREY])},
    # the Soviet armoured wagon with guns, in 4BO with steel bogies
    # the insides of its firing ports a shade darker, as the hollows they are (owner: subtle)
    'assets/models/vehicle/train/soviet-gun-wagon/model.glb': {'paint': from_afar(GREEN_4BO), 'steel': TRACK,
                                                                'shade': from_afar([.55 * c for c in GREEN_4BO])},
    # the Kübelwagen with its top up from a print STL, another look beside the FBX one (owner)
    'assets/models/vehicle/car/kubelwagen-2/model.glb': {'paint': from_afar(GREY), 'tyre': RUBBER},
    # the Jagdpanzer 38(t) from a print STL, in Dunkelgrau (owner): its tracks and running gear steel
    'assets/models/tank/jagdpanzer-38t/model.glb': {'paint': from_afar(GREY), 'track': TRACK},
    # the Einheitsdiesel without pictures: its body, frame (drawn in red primer) and rims Dunkelgrau, its tyres rubber
    'assets/models/vehicle/truck/einheitsdiesel/model.glb': {'truck': from_afar(GREY), 'chasis': from_afar(GREY),
                                                            'Cube.022__0': from_afar(GREY), 'rueda_llanta': from_afar(GREY),
                                                            'ruega_goma': RUBBER, 'window': GLASS},
    # the Horch 901 keeps its pictures, grey with rust; its folded hood, black in the source, a darker grey canvas
    'assets/models/vehicle/car/horch-901/model.glb': {'roof': [.7 * c for c in from_afar(GREY)]},
    # the StuG IV from a Blender scene: hull, gun, skirts, wheels, rollers and boxes Dunkelgrau, the grilles over its
    # vents darker, its machine gun black
    'assets/models/tank/stug-iv/model.glb': {'dark bule': from_afar(GREY), 'Metal': from_afar(GREY),
                                             'metal 1 road wheel humb': from_afar(GREY), 'Metall_Box': from_afar(GREY),
                                             'Cable': [.6 * c for c in from_afar(GREY)], 'GunMetal': BLACK},
    # the crude LT vz. 35 from SketchUp: hull, turret, barrels, road wheels and an inner face with a camouflage picture
    # Dunkelgrau, its vision blocks glass
    'assets/models/tank/panzer-35t/model.glb': {'Color_F08': from_afar(GREY), 'Color_M07': from_afar(GREY),
                                                'material_2': from_afar(GREY), 'Color_M06': GLASS},
    # the Polish TK3 the Germans handed to the NDH in 1942 kept its Polish paint, whose colour no source gives: olive drab, the
    # nearest here to the Polish protective khaki (estimate); its tracks steel, its machine gun in the paint
    'assets/models/tank/tk3/model.glb': {'paint': from_afar(OLIVE_DRAB), 'track': TRACK, 'gun': from_afar(OLIVE_DRAB)},
    # the Somua S35 with its German cupola and the Renault R35, in Dunkelgrau as the Germans fielded the captured French
    # tanks against the Partisans from 1941: their tracks steel
    'assets/models/tank/somua-s35/model.glb': {'paint': from_afar(GREY), 'track': TRACK},
    'assets/models/tank/renault-r35/model.glb': {'paint': from_afar(GREY), 'track': TRACK},
    # the Panzer I the NDH got from the Germans in 1942, from a print STL, in Dunkelgrau: its tracks and running gear steel
    'assets/models/tank/panzer-i/model.glb': {'paint': from_afar(GREY), 'track': TRACK, 'gun': from_afar(GREY)},
    # the Partisan M3A3 Stuarts with a German 7.5 cm Pak 40 and with a German 2 cm Flakvierling in place of their
    # turrets, in Olive Drab: their tracks steel
    'assets/models/tank/m3a3-stuart-pak40/model.glb': {'paint': from_afar(OLIVE_DRAB), 'track': TRACK},
    'assets/models/tank/m3a3-stuart-flak/model.glb': {'paint': from_afar(OLIVE_DRAB), 'track': TRACK},
    # the two tank engines from print STLs, one material each; the T3 in full black, not lightened from afar (owner)
    'assets/models/vehicle/train/t3/model.glb': {'paint': LOCOMOTIVE_BLACK},
    'assets/models/vehicle/train/tank-locomotive/model.glb': {'paint': from_afar(LOCOMOTIVE_BLACK),
                                                              'wheel': from_afar(LOCOMOTIVE_RED)},
    # the aircraft from print STLs, their parts given by scripts/glb-aircraft-parts.py: German ones in RLM 71 over RLM 65
    # with RLM 70 propellers, the Fw 189 under a glazed nacelle
    'assets/models/aircraft/henschel-hs-123/model.glb': {'paint': from_afar(RLM_71), 'under': from_afar(RLM_65),
                                                         'propeller': RLM_70},
    # the second Hs 123 keeps its painted wings; the parts its source left without a picture's coordinates take paint
    'assets/models/aircraft/henschel-hs-123-2/model.glb': {'paint': from_afar(RLM_71), 'under': from_afar(RLM_65),
                                                           'propeller': RLM_70},
    'assets/models/aircraft/focke-wulf-fw-189/model.glb': {'paint': from_afar(RLM_71), 'under': from_afar(RLM_65),
                                                           'propeller': RLM_70, 'glass': GLASS},
    # the Potez 630 of the Royal Yugoslav air force in the Potez 25's green over French blue-grey, an approximation:
    # its paint is not known
    'assets/models/aircraft/potez-630/model.glb': {'paint': from_afar(POTEZ_25_GREEN), 'under': from_afar(FRENCH_UNDER),
                                                   'propeller': BLACK, 'glass': GLASS},
    # the Fw 190 A-4 from a print STL: RLM 71 over RLM 65, glass apart
    'assets/models/aircraft/focke-wulf-fw-190-a-4/model.glb': {'paint': from_afar(RLM_71),
                                                               'under': from_afar(RLM_65), 'glass': GLASS},
    # the Ju 87 A from a print STL, standing in for the Ju 87 B: RLM 71 over RLM 65, glass apart
    'assets/models/aircraft/junkers-ju-87-a/model.glb': {'paint': from_afar(RLM_71), 'under': from_afar(RLM_65),
                                                         'glass': GLASS},
    # the M.S.406 the NDH got from French stocks in 1943, in the same French green over blue-grey, an approximation: no
    # source gives its paint in NDH service
    'assets/models/aircraft/morane-saulnier-ms-406/model.glb': {'paint': from_afar(POTEZ_25_GREEN),
                                                                'under': from_afar(FRENCH_UNDER), 'propeller': BLACK,
                                                                'glass': GLASS},
    # the Breguet 14 standing in for the Breguet 19 of the Kingdom and the NDH, in the Potez 25's green over French
    # blue-grey, an approximation: no source gives its paint
    'assets/models/aircraft/breguet-14/model.glb': {'paint': from_afar(POTEZ_25_GREEN), 'under': from_afar(FRENCH_UNDER),
                                                    'propeller': BLACK},
    # the Potez 25 from a print STL, olive green with rubber tyres, black guns and propeller, yellow wing tips
    'assets/models/aircraft/potez-25/model.glb': {'paint': from_afar(POTEZ_25_GREEN), 'tyre': RUBBER,
                                                  'gun': BLACK, 'propeller': BLACK,
                                                  'wingtip': from_afar(POTEZ_25_YELLOW)},
    # the Kettenkrad from a print STL, in Dunkelgrau as fielded against the Partisans before 1943, its running gear steel
    # and its front tyre rubber
    'assets/models/vehicle/kettenkrad/model.glb': {'paint': from_afar(GREY), 'track': TRACK, 'tyre': RUBBER},
    # the six-wheeled radio cars Sd.Kfz. 232 and 263 from print STLs, in Dunkelgrau: their tyres rubber, their rims as
    # the hull, their guns in Dunkelgrau
    # the canvas in Italian sand, an estimate: no source gives its colour
    'assets/models/vehicle/truck/fiat-626/model.glb': {'paint': from_afar(ITALIAN_GREY_GREEN), 'tyre': RUBBER},
    'assets/models/vehicle/truck/fiat-626-cerada/model.glb': {'paint': from_afar(ITALIAN_GREY_GREEN), 'tyre': RUBBER,
                                                              'canvas': from_afar(ITALIAN_SAND)},
    'assets/models/vehicle/armored-car/ba-20-2/model.glb': {'paint': from_afar(GREY), 'tyre': RUBBER, 'gun': from_afar(GREY)},
    'assets/models/vehicle/armored-car/ba-20/model.glb': {'paint': from_afar(GREY), 'tyre': RUBBER},
    'assets/models/vehicle/armored-car/sdkfz-232-8rad/model.glb': {'paint': from_afar(GREY), 'tyre': RUBBER,
                                                                   'gun': from_afar(GREY)},
    # the Panzer I from SketchUp, in Dunkelgrau as the NDH had it from 1942: its light grey hull and the white of its
    # middle, and the white low along its sides, its running gear, in steel
    'assets/models/tank/panzer-i-lowpoly/model.glb': {'material': from_afar(GREY), 'material_0': from_afar(GREY),
                                                     'Pz.Kpfw.I_Ausf': TRACK},
    # the Panzer II in its author's near black, its hull, turret and boxes in Dunkelgrau, its tracks in steel; its wheels
    # stay black, and the cross on its turret white; its guns took the hull's material in the model itself
    'assets/models/tank/panzer-ii-lowpoly/model.glb': {'Material.001': from_afar(GREY), 'Material.002': from_afar(GREY),
                                               'Material.004': TRACK},
    # the B-17, its upper surfaces Olive Drab and its lower ones Neutral Gray, where the model has its green and its
    # light grey
    'assets/models/aircraft/boeing-b-17-flying-fortress/model.glb': {'Green_Medium': from_afar(OLIVE_DRAB),
                                                                     'Medium_Gray': from_afar(NEUTRAL_GRAY)},
    # the Italian 65/17 mountain gun from a print STL, one material, in the grey-green of Italian armour
    'assets/models/weapon/cannon/cannone-65-17/model.glb': {'paint': from_afar(ITALIAN_GREY_GREEN)},
    # the German light field howitzer of 1942, in Dunkelgrau as all German vehicles in Yugoslavia (owner), and the
    # Soviet 50 mm company mortar in 4BO; both one material, as their print STLs are not closed for cutting out the tyres
    'assets/models/weapon/cannon/lefh-18-40/model.glb': {'paint': from_afar(GREY)},
    # the two single 2 cm Flak 38 from print STLs, one material each, in Dunkelgrau
    'assets/models/weapon/cannon/flak-38/model.glb': {'paint': from_afar(GREY)},
    'assets/models/weapon/cannon/flak-38-2/model.glb': {'paint': from_afar(GREY)},
    # the Flak 18 from a print kit (3DBreed, 1:56), one material, in Dunkelgrau as all German weapons in Yugoslavia (owner)
    'assets/models/weapon/mortar-rm-38/model.glb': {'paint': from_afar(GREEN_4BO)},
    'assets/models/weapon/cannon/maxim-1910/model.glb': {'paint': from_afar(GREEN_4BO), 'gun': from_afar(GREEN_4BO), 'track': from_afar(GREEN_4BO)},
    'assets/models/vehicle/truck/katyusha/model.glb': {'paint': from_afar(GREEN_4BO), 'tyre': RUBBER},
    # the Zündapp KS 750 with its sidecar, Dunkelgrau, its three wheels, drawn as flat strips, in rubber
    'assets/models/vehicle/motorcycle/zundapp-ks750/model.glb': {'paint': from_afar(GREY), 'tyre': RUBBER},
    # the Zündapp KS 750 from a print: Dunkelgrau, its three tyres, picked out of the print, in rubber
    'assets/models/vehicle/motorcycle/zundapp-ks750-2/model.glb': {'paint': from_afar(GREY), 'tyre': RUBBER},
    # the same print's KS 750 without its sidecar
    'assets/models/vehicle/motorcycle/zundapp-ks750-solo/model.glb': {'paint': from_afar(GREY), 'tyre': RUBBER},
    # the Steyr RSO: its frame, fittings and the inside of its cab, sand and white under the camouflage of its pictures,
    # Dunkelgrau, as the variation its pictures take
    'assets/models/vehicle/truck/steyr-rso/model.glb': {'BR_blinn': from_afar(GREY), 'lambert2': from_afar(GREY),
                                                        'Interior_Color_blinn': from_afar(GREY)},
    # the ZIS-5 with an open bed: body, chassis, rims, fuel tank and bolts one 4BO material, its bed, its load of crates
    # and the back of its cab wood, its tyres split from the chassis, its headlights steel grey as the T-34 lowpoly's
    'assets/models/vehicle/truck/zis-5-flatbed/model.glb': {
        'paint': from_afar(GREEN_4BO), 'tyre': RUBBER, 'wood': WOOD, 'glass': GLASS, 'light': [.62, .63, .62]},
    # the He 111 from SketchUp: its propellers dark green, and its underside, apart from the camouflage above under its
    # pixel art picture, light blue
    'assets/models/aircraft/heinkel-he-111-b/model.glb': {'0059_DarkOliveGreen': [.2471, .2902, .1882],
                                                          'material': [.5373, .6392, .6706]},
    # the Fw 190 from SketchUp in its author's colours, which its export wrote as linear
    'assets/models/aircraft/focke-wulf-fw-190-wurger/model.glb': {
        'Color_007': [.227, .227, .227], 'Color_D25': [.2, .188, .157], 'material': [.671, .69, .8],
        'Color_003': [.667, .667, .667], 'Color_001': [.886, .886, .886], 'Color_008': [.118, .118, .118],
        'Color_C25': [.2, .176, .157], 'Color_C01': [1, .498, 0], 'Color_B25': [.2, .169, .157],
        'Charcoal': [.137, .137, .137], 'Color_C20': [.4, .357, .318]},
    # the La-5FN from SketchUp in its author's colours, written as linear by its export; its glass keeps its own, its
    # pictured parts and its white have none
    'assets/models/aircraft/lavochkin-la-5fn/model.glb': {
        'material': [.671, .69, .8], 'Color_I03': [.459, .596, .918], 'Color_007_1': [.227, .227, .227],
        'Color_I10': [.525, .522, .514], 'Color_F20': [.357, .4, .318], 'Color_007': [.286, .286, .286],
        'Color_002': [.498, .498, .498], 'Color_003': [.667, .667, .667], 'Color_F19': [.369, .424, .255],
        'Color_C18': [.4, .278, .157]},
    # the M4A1 from SketchUp, one grey piece rebuilt with its running gear picked out (scripts/stl-to-glb.py), in Olive
    # Drab with steel tracks and wheels, as the New Zealanders' at Trieste
    'assets/models/tank/m4a1-sherman/model.glb': {'paint': from_afar(OLIVE_DRAB), 'track': TRACK},
    'assets/models/tank/m4a3-sherman/model.glb': {'paint': from_afar(OLIVE_DRAB), 'track': TRACK},
    'assets/models/tank/sherman-76-lowpoly/model.glb': {'paint': from_afar(OLIVE_DRAB), 'track': TRACK},
    # the Sd.Kfz. 233 from SketchUp, one grey piece rebuilt with its tyres cut out (scripts/stl-to-glb.py); its paint
    # carries the Dunkelgrau picture of its plates (scripts/glb-plate-texture.py), its bare colour is in BARE_COLOURS
    'assets/models/vehicle/armored-car/sdkfz-233/model.glb': {'tyre': RUBBER},
    # its picture stays on the body; the tyres, black in it, have their own colour for the catalog's bare look
    'assets/models/vehicle/car/willys-mb/model.glb': {'tyre': RUBBER},
    # the IS-2 from 3ds Max, one grey model rebuilt with its running gear cut out (scripts/stl-to-glb.py), in 4BO with
    # steel tracks and wheels
    'assets/models/tank/is-2-lowpoly/model.glb': {'paint': from_afar(GREEN_4BO), 'track': TRACK},
    # the Do 17's pictures as they are, not under the grey of its export that dulled them
    'assets/models/aircraft/dornier-do-17/model.glb': {name: [1, 1, 1] for name in DO17_PICTURED},
    # the dry stone walls of the JOD print set (scripts/stl-bake-lowpoly.py), in limestone
    **{path.as_posix(): {'stone': STONE} for path in Path('assets/models/props/stone-walls').glob('*.glb')},
}


# the colours of materials that keep their picture, seen in the catalog without it (catalog/untextured.js), in sRGB
BARE_COLOURS = {
    # its wheels, set apart from the airframe's material, black (owner)
    'assets/models/aircraft/fieseler-fi-156-storch/model.glb': {'tyre': BLACK},
    # its whole wheels, their sides one face of tyre and hub (scripts/glb-treads-to-material.py --whole), black (owner)
    'assets/models/vehicle/car/willys-mb-lowpoly/model.glb': {'tyre': BLACK},
    # German vehicles with Dunkelgelb pictures, in Dunkelgrau as all German vehicles in Yugoslavia (owner)
    'assets/images/sources/vehicles/stug-iii-g/model-source.glb': {name: from_afar(GREY) for name in
                                                                  ('mat_0-118e1e0.jpg', 'mat_4-e89e9e0.jpg', 'mat_5-14967860.jpg')},
    'assets/models/tank/panzer-iv-ausf-g/model.glb': {name: from_afar(GREY) for name in
                                                      ('mat_0-149666c0.jpg', 'mat_4-14949ae0.jpg', 'mat_11-14970aa0.jpg')},
    # its tyres, cut from the wheels by radius from the rim's lip out, a copy of the wheels' material with its picture;
    # the hubs in the paint
    'assets/images/sources/vehicles/sdkfz-222-dunkelgrau/model-source.glb': {'tyre': RUBBER},
    # its tyres, the triangles drawn from the treads' half of the wheels' picture (scripts/glb-uv-to-material.mjs)
    'assets/models/vehicle/armored-car/sdkfz-231/model.glb': {'tyre': RUBBER},
    # Dunkelgrau, the colour German vehicles in Yugoslavia are shown in (owner), under its picture of plates
    'assets/models/vehicle/armored-car/sdkfz-233/model.glb': {'paint': from_afar(GREY)},
    # the camouflaged armoured train, in Dunkelgrau without its picture, as a grey look of it (owner)
    **{f'assets/models/vehicle/train/{car}/model.glb': {'paint': from_afar(GREY)} for car in ('br57-armored', 'br57-armored-tender')},
    # the B-25 has only its pixel art (owner): bare, all its pictured parts the olive drab of its pixel-art wings (owner)
    'assets/models/aircraft/north-american-b-25-mitchell/model.glb': {name: [.325, .345, .224] for name in (
        'DVIG_LEV-FACES', 'DVIG_PRAV-FACES', 'KRILO_LEV-FACES', 'Line02-FACES', 'Line03-FACES', 'Line04-FACES',
        'Line13-FACES', 'Line15-FACES', 'NOS-FACES', 'S_22-FACES')},
    # the Do 17 bare (owner): its airframe in the RLM 70/71 green of its own pictures, each other part in the mean colour
    # its picture shows on it, by area: tyres, propellers, spinners, glazing frames and fittings
    'assets/models/aircraft/dornier-do-17/model.glb': {
        **{name: [.337, .38, .337] for name in ('kr20-FACES', 'kr21-FACES', 'fuz-FACES', 'Cylinder55-FACES', 'Cylinder62-FACES',
                                                'Cylinder02-FACES', 'Cylinder64-FACES', 'Object01-FACES', 'Object16-FACES',
                                                'Object09-FACES', 'Object10-FACES', 'Object11-FACES', 'Line26-FACES', 'Cylinder08-FACES')},
        'Line12-FACES': [1, 1, 1], 'Torus10-FACES': [.104, .104, .104], 'Cylinder51-FACES': [.261, .257, .212],
        'Cylinder56-FACES': [.858, .052, .054], 'Sphere02-FACES': [.541, .725, .765], 'Cylinder37-FACES': [.489, .502, .486],
        'Box01-FACES_0': [.4, .4, .4], 'Line06-FACES': [.216, .216, .216]},
}


# GLB pictures whose material is too glossy (roughness .6 from the export) for painted armour: matte as the vehicles' paints are
MATTE_GLB = {'assets/models/vehicle/armored-car/sdkfz-234-puma/model.glb': ['01_-_Default1'],
             'assets/images/sources/vehicles/sdkfz-222-dunkelgrau/model-source.glb': ['Body1Mtl', 'Wheels1Mtl', 'tyre'],
             # the B-25's painted parts, matt as the tanks' paint (owner)
             'assets/models/aircraft/north-american-b-25-mitchell/model.glb': [
                 'DVIG_LEV-FACES', 'DVIG_PRAV-FACES', 'KRILO_LEV-FACES', 'Line02-FACES', 'Line03-FACES', 'Line04-FACES',
                 'Line13-FACES', 'Line15-FACES', 'NOS-FACES', 'S_22-FACES', 'Flat'],
             'assets/models/aircraft/dornier-do-17/model.glb': [*DO17_PICTURED, 'Line01-FACES']}
MATTE_ROUGHNESS = .9


def set_matte():
    for path, names in MATTE_GLB.items():
        gltf, binary = read_glb(open(path, 'rb').read())
        changed = False
        for material in gltf['materials']:
            pbr = material['pbrMetallicRoughness']
            if material['name'] in names and pbr.get('roughnessFactor') != MATTE_ROUGHNESS:
                pbr['roughnessFactor'] = MATTE_ROUGHNESS
                changed = True
        if changed:
            write_glb(path, gltf, binary)


def set_bare_colours():
    for path, colours in BARE_COLOURS.items():
        gltf, binary = read_glb(open(path, 'rb').read())
        changed = False
        for material in gltf['materials']:
            if material['name'] in colours and material.get('extras', {}).get('bare') != colours[material['name']]:
                material.setdefault('extras', {})['bare'] = colours[material['name']]
                changed = True
        if changed:
            write_glb(path, gltf, binary)


def set_glb_colours():
    for path, colours in GLB_COLOURS.items():
        gltf, binary = read_glb(open(path, 'rb').read())
        changed = False
        for material in gltf['materials']:
            if material['name'] in colours:
                old, new = material['pbrMetallicRoughness'].get('baseColorFactor'), linear(colours[material['name']]) + [1]
                # a file holds a factor in full floats, so one already painted differs only past the 4th decimal
                if old is None or any(abs(a - b) > 1e-4 for a, b in zip(old, new)):
                    material['pbrMetallicRoughness']['baseColorFactor'] = new
                    changed = True
        if changed:
            write_glb(path, gltf, binary)


def set_colours():
    for path, colours in COLOURS.items():
        values = {(material, b'DiffuseColor'): colour for material, colour in colours.items()}
        for material in SHEEN_ONLY.get(path, list(colours)):
            values[material, b'SpecularColor'] = SHEEN
        fp.patch(path, values=values)


if __name__ == '__main__':
    # what is painted from the files as they came is painted only once: run again, the script changes nothing more
    fbx = [path for path, paint in ((KUBELWAGEN, paint_kubelwagen), (PANZER_III, paint_panzer_iii)) if paint()]
    lit_pictures()
    round_wheels()
    type159_museum_green()
    t34_lowpoly_palette()
    locomotives_black()
    ba64_without_snow()
    marked = [path for path, paint in ((PANZER_III_DETAILED, panzer_iii_detailed_dunkelgrau),
                                       (PANHARD_178, panhard_without_roundels)) if paint()]
    ford_wider_tyres()
    set_colours()
    set_glb_colours()
    set_matte()
    set_bare_colours()
    # the FBX painted from the files as they came lose the shade of their corners, which is baked anew
    if fbx:
        subprocess.run([sys.executable, '-B', 'scripts/fbx-bake-occlusion.py', *fbx], check=True)
    # the Panzer III as a GLB, which the games load
    if PANZER_III in fbx:
        subprocess.run([sys.executable, '-B', 'scripts/fbx-to-glb.py', PANZER_III, PANZER_III_GLB], check=True)
        marked.append(PANZER_III_GLB)
    # the GLB made anew from the files as they came get WebP pictures and Draco anew; their markings are add-ons
    # (data/markings.json)
    if marked:
        subprocess.run([sys.executable, '-B', 'scripts/glb-textures-webp.py', *marked], check=True)
        subprocess.run(['node', 'scripts/glb-draco.mjs', *marked], check=True)
