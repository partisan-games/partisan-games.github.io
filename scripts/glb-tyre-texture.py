"""Draw the tyres of a lowpoly model round without more triangles (owner): its tyre material wears a picture of a
cross-country tyre, its side as circles about the axle and its tread as lugs round the wheel, and the tread is lit as a
round wheel, its normals turned out from the axle instead of standing on each flat face. A tyre is the tyre material of
each wheel that turns (`extras.radius`), and of each spare wheel given as `--spare x,y,z,ax,ay,az`: its centre and
axle where the model has it. The rest of the material, as the mudguards' insides, takes the plain rubber. The tyre's
black stays as the colour seen bare (`extras.bare`). Works on a model without Draco (scripts/glb-draco.mjs --undo), and
run once.

python -B scripts/glb-tyre-texture.py model.glb [out.glb] [--spare x,y,z,ax,ay,az]
"""
import importlib.util
import io
import sys
from pathlib import Path

import numpy as np
from PIL import Image

here = Path(__file__).parent


def module(name, file):
    spec = importlib.util.spec_from_file_location(name, here / file)
    loaded = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(loaded)
    return loaded


pieces = module('without_pieces', 'glb-without-pieces.py')
plate = module('plate_texture', 'glb-plate-texture.py')
skin = pieces.skin
gw = plate.gw

# the picture: the tyre's side in a square on top, the tread under it as a strip round the wheel
SIDE, TREAD = 256, 64
# colours, sRGB: the rubber, worn dark grey as the Sd.Kfz. 231's tyres and not black, a lug's worn face, the groove
# between lugs and the dust settled on them
RUBBER, LUG, GROOVE = (44, 44, 42), (64, 63, 59), (24, 24, 23)
DUST = plate.DUST
# lugs round the wheel on each half of the tread, the halves half a lug apart, so they meet as chevrons, as on the
# Panhard 178's and the Sd.Kfz. 231's tyres; how far a lug reaches from its edge to
# the middle, its share of the pitch and how far it slants back along the wheel on its way in, in pitches
LUGS, ACROSS, FACE, SLANT = 28, .97, .5, .6
# the picture is drawn this many times finer and shrunk, so a lug's edge is soft and does not flicker
FINER = 4
# in the wheel's radius: the rim's edge, where the tread begins on the side, and the corners of a face beyond its
# inscribed circle, drawn dark so that the eye takes the circle as the tyre's edge
BEAD, SHOULDER = .64, .93


def side_picture():
    """The tyre's side, round its centre, in a square of SIDE pixels whose half is the wheel's radius."""
    y, x = (np.mgrid[:SIDE, :SIDE] + .5) / (SIDE / 2) - 1
    r, angle = np.hypot(x, y), np.arctan2(y, x)
    # the bulge of the wall catches light between the bead and the shoulder; the shoulder turns away dark
    wall = np.clip((r - BEAD) / (SHOULDER - BEAD), 0, 1)
    light = 1 + .45 * np.sin(np.pi * wall) ** 2 - .3 * np.clip((r - SHOULDER) / (1 - SHOULDER), 0, 1)
    light = np.where(np.abs(r - BEAD) < .015, .55, light)
    # a worn light line round the shoulder, a circle the eye follows past the corners of the lowpoly side
    light = np.where(np.abs(r - SHOULDER) < .012, 1.55, light)
    # the lugs' ends show at the shoulder
    lug = (np.cos(angle * LUGS) > 0) & (r > SHOULDER) & (r < .985)
    out = np.array(RUBBER, float) * light[..., None]
    out[lug] = LUG
    out = out * (1 - .12 * wall[..., None]) + np.array(DUST, float) * .12 * wall[..., None]
    out[r >= .985] = GROOVE
    out[r < BEAD - .015] = RUBBER
    return out


def tread_picture():
    """The tread round the wheel, SIDE pixels along it and TREAD across: lugs slanting in from each edge to near the
    middle, as a cross-country tyre's, with a lighter worn edge, the grooves between them dark with dust in their
    bottoms."""
    v, u = (np.mgrid[:TREAD * FINER, :SIDE * FINER] + .5) / np.array([TREAD * FINER, SIDE * FINER])[:, None, None]
    out = np.empty(v.shape + (3,))
    out[:] = np.array(GROOVE) * .85 + np.array(DUST) * .15
    reach = np.minimum(v, 1 - v) * 2
    for half, shift in ((v < .5, 0), (v >= .5, .5)):
        phase = (u * LUGS + shift + SLANT * reach) % 1
        on = half & (reach < ACROSS) & (phase < FACE)
        out[on] = LUG
        worn = on & (phase < .08)
        out[worn] = np.array(LUG) * .7 + np.array(DUST) * .3
    return out.reshape(TREAD, FINER, SIDE, FINER, 3).mean((1, 3))


def picture():
    whole = np.concatenate([side_picture(), tread_picture()])
    out = io.BytesIO()
    Image.fromarray(whole.round().clip(0, 255).astype(np.uint8)).save(out, 'WEBP', lossless=True)
    return out.getvalue()


def mapped(points, triangles, centre, axle, radius):
    """Each corner's place in the picture and its normal, for the triangles of one tyre."""
    across = np.cross(axle, [1., 0, 0] if abs(axle[0]) < .9 else [0., 1, 0])
    across /= np.linalg.norm(across)
    other = np.cross(axle, across)
    corners = points[triangles]
    facing = np.cross(corners[:, 1] - corners[:, 0], corners[:, 2] - corners[:, 0])
    facing /= np.maximum(np.linalg.norm(facing, axis=1), 1e-12)[:, None]
    offset = corners - centre
    along = offset @ axle
    a, b = offset @ across, offset @ other
    tilt = facing @ axle
    wall = np.abs(tilt) > .7
    height = SIDE + TREAD
    uv = np.empty(corners.shape[:2] + (2,))
    uv[..., 0] = .5 + a / (2 * radius)
    uv[..., 1] = (.5 + b / (2 * radius)) * SIDE / height
    # round the tread: the angle about the axle, kept on one side of the seam within a triangle
    turn = np.arctan2(b, a) / (2 * np.pi) % 1
    turn = np.where(turn - turn[:, :1] > .5, turn - 1, np.where(turn - turn[:, :1] < -.5, turn + 1, turn))
    turn += (turn.mean(1, keepdims=True) < 0)
    width = np.abs(along[~wall]).max() if (~wall).any() else 1
    tread = np.stack([turn, (SIDE + TREAD * (.5 + .5 * along / width)) / height], -1)
    uv[~wall] = tread[~wall]
    radial = offset - along[..., None] * axle
    # the step round the rim is no tread: plain rubber, from the middle of the side
    inner = ~wall & (np.linalg.norm(radial, axis=-1).mean(1) < .8 * radius)
    uv[inner] = [.5, .5 * SIDE / height]
    radial /= np.maximum(np.linalg.norm(radial, axis=-1), 1e-12)[..., None]
    lean = tilt[:, None, None]
    normal = radial * np.sqrt(1 - lean ** 2) + axle * lean
    # the side lies flat across the axle, without the facets of its fan
    normal[wall] = (np.sign(tilt[wall])[:, None] * axle)[:, None]
    return uv, normal


def textured(gltf, binary, spares):
    material = next(i for i, m in enumerate(gltf['materials']) if m['name'] == 'tyre')
    world = skin.worlds(gltf)
    tyres = {}
    for i, node in enumerate(gltf['nodes']):
        if 'radius' in node.get('extras', {}) and 'mesh' in node:
            axle = np.array(node['extras']['axle'], float)
            for p in gltf['meshes'][node['mesh']]['primitives']:
                if p.get('material') == material:
                    tyres.setdefault(id(p), (p, []))[1].append((np.zeros(3), axle, node['extras']['radius']))
    radius = max(t[0][2] for _, t in tyres.values())
    placed = {node['mesh']: world[i] for i, node in enumerate(gltf['nodes']) if 'mesh' in node and i in world}
    for m, mesh in enumerate(gltf['meshes']):
        inverse = np.linalg.inv(placed[m])
        for p in mesh['primitives']:
            if p.get('material') != material or id(p) in tyres:
                continue
            for x, y, z, ax, ay, az in spares:
                centre = inverse[:3, :3] @ [x, y, z] + inverse[:3, 3]
                axle = inverse[:3, :3] @ [ax, ay, az]
                tyres.setdefault(id(p), (p, []))[1].append((centre, axle / np.linalg.norm(axle), radius))
    for p, wheels in tyres.values():
        points = skin.accessor(gltf, binary, p['attributes']['POSITION'])
        triangles = skin.accessor(gltf, binary, p['indices']).astype(np.int64).reshape(-1, 3)
        old = {n: (gltf['accessors'][k], skin.accessor(gltf, binary, k)) for n, k in p['attributes'].items()}
        uv = np.full((len(triangles), 3, 2), [.5, .5 * SIDE / (SIDE + TREAD)])
        normal = old['NORMAL'][1][triangles] if 'NORMAL' in old else np.zeros((len(triangles), 3, 3))
        for centre, axle, size in wheels:
            middle = points[triangles].mean(1) - centre
            along = middle @ axle
            near = (np.linalg.norm(middle - along[:, None] * axle, axis=1) < 1.1 * size) & (np.abs(along) < .5 * size)
            if near.any():
                uv[near], normal[near] = mapped(points, triangles[near], centre, axle, size)
        source = triangles.reshape(-1)
        new = {'TEXCOORD_0': uv.reshape(-1, 2), 'NORMAL': normal.reshape(-1, 3)}
        rows = [*((n, v[source]) for n, (_, v) in old.items() if n not in new), *new.items()]
        # the corners the triangles share again, where they agree in all, so the file grows little
        _, first, corner = np.unique(np.hstack([r.round(5) for _, r in rows]), axis=0, return_index=True,
                                     return_inverse=True)
        for name, rows in ((n, r[first]) for n, r in rows):
            before = old.get(name, ({},))[0]
            colour = name == 'COLOR_0' and before.get('componentType') == 5121
            data = (rows * 255).round().astype(np.uint8) if colour else rows.astype(np.float32)
            accessor = {'componentType': 5121 if colour else 5126, 'count': len(data), 'type': f'VEC{data.shape[1]}'}
            if colour:
                accessor['normalized'] = True
            if name == 'POSITION':
                accessor.update(min=data.min(0).tolist(), max=data.max(0).tolist())
            if 'name' in before:
                accessor['name'] = before['name']
            binary, p['attributes'][name] = pieces.appended(gltf, binary, data.tobytes(), accessor, 34962)
        corner = corner.reshape(-1)
        small = len(first) < 65535
        binary, p['indices'] = pieces.appended(
            gltf, binary, corner.astype(np.uint16 if small else np.uint32).tobytes(),
            {'componentType': 5123 if small else 5125, 'count': corner.size, 'type': 'SCALAR'}, 34963)
    image = picture()
    binary += b'\0' * (-len(binary) % 4)
    gltf.setdefault('images', []).append({'bufferView': len(gltf['bufferViews']), 'mimeType': 'image/webp',
                                          'name': 'tyres'})
    gltf['bufferViews'].append({'buffer': 0, 'byteOffset': len(binary), 'byteLength': len(image)})
    binary += image
    gltf['buffers'][0]['byteLength'] = len(binary)
    samplers = gltf.setdefault('samplers', [])
    samplers.append({'magFilter': 9729, 'minFilter': 9987, 'wrapS': 10497, 'wrapT': 33071})
    gltf.setdefault('textures', []).append({'sampler': len(samplers) - 1,
                                            'extensions': {gw.EXTENSION: {'source': len(gltf['images']) - 1}}})
    used = gltf.setdefault('extensionsUsed', [])
    if gw.EXTENSION not in used:
        used.append(gw.EXTENSION)
    pbr = gltf['materials'][material]['pbrMetallicRoughness']
    linear = np.array(pbr.get('baseColorFactor', [1, 1, 1, 1])[:3])
    bare = np.where(linear <= .0031308, linear * 12.92, 1.055 * linear ** (1 / 2.4) - .055)
    gltf['materials'][material].setdefault('extras', {})['bare'] = bare.round(5).tolist()
    pbr.update(baseColorFactor=[1, 1, 1, 1], baseColorTexture={'index': len(gltf['textures']) - 1})
    return binary


if __name__ == '__main__':
    args = sys.argv[1:]
    spares = []
    while '--spare' in args:
        at = args.index('--spare')
        spares.append([float(v) for v in args[at + 1].split(',')])
        del args[at:at + 2]
    path = Path(args[0])
    gltf, binary = plate.variant.pv.read_glb(path.read_bytes())
    binary = textured(gltf, binary, spares)
    plate.variant.pv.write_glb(Path(args[1] if len(args) > 1 else path), gltf, binary)
