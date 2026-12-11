"""Bake a worn Dunkelgrau picture from its shape into a model without pictures, for a pixel art look as real as the
Panhard 178's and the Sd.Kfz. 231's (owner). Each flat plate of the material `paint` gets its own place in one picture,
laid flat as it faces, and is painted by what its shape says of it:
- dirt gathers in the inner corners where plates meet, and a weld seam runs along them (the German armoured cars of the
  8-rad family were welded);
- an outer edge is worn light, with chips of paint off it;
- dust lies on what faces up, mud splashes up the lower hull, and rain leaves streaks down the sides;
- a middle-sized plate, as a hatch or an access cover, is held by bolts along its outer edges;
- the paint is mottled over the whole vehicle, as one coat sprayed and weathered.
A plate is the triangles that touch at a corner and lie in one plane (SketchUp leaves corners in the middle of its
neighbours' edges); a rounded part breaks into narrow plates, whose turns under SMOOTH are no edge. The picture takes
PALETTE colours without dithering, lossless WebP. The paint's colour turns white, as the picture carries it, and the
shade baked into the corners stays. Works on a model without Draco (scripts/glb-draco.mjs --undo), and run once.

python -B scripts/glb-plate-texture.py model.glb [out.glb]
"""
import importlib.util
import io
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

here = Path(__file__).parent


def module(name, file):
    spec = importlib.util.spec_from_file_location(name, here / file)
    loaded = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(loaded)
    return loaded


pieces = module('without_pieces', 'glb-without-pieces.py')
variant = module('dunkelgrau_variant', 'glb-dunkelgrau-variant.py')
skin = pieces.skin
gw = variant.pv.gw

# the picture's side and the room each plate keeps around it, in pixels
PIXELS, MARGIN = 1024, 3
# triangles are one plate while their faces turn less than this (cosine); a turn below SMOOTH is no edge
FLAT, SMOOTH = .985, .94
# how far from a plate's plane, in the model's units, a triangle still lies in it
PLANE = .05
PALETTE = variant.PALETTE
# the model's unit, in metres (the Sd.Kfz. 233 is 230 units for its 5.85 m)
UNIT = .025
# colours, sRGB: the dust and dried mud of Balkan roads, the steel under chipped paint and the weld's dark bead
DUST, MUD, STEEL, WELD = (118, 108, 92), (78, 66, 52), (44, 42, 40), (40, 42, 43)
# in metres: how far dirt reaches out of an inner corner, how wide wear runs along an outer edge, the height mud
# reaches up the hull, the bolts' spacing and their inset from the edge
GRIME, WEAR, SPLASH, BOLTS, INSET = .1, .015, .5, .15, .03
# the plates that take bolts, by their area in square metres: covers and hatches, not the hull's great plates
COVERS = (.03, .4)
SEED = 233
# an outer edge's rounding: its width in metres and how much lighter it is at the edge
BEVEL = (.04, .12)
# the tyre's black, sRGB
RUBBER = (34, 34, 32)
# the name of the picture, as the catalog's button shows it: its paint, as it is drawn smooth, not as pixel art (owner)
LOOK = 'Dunkelgrau'


def plates(points, triangles, facing):
    """Each triangle's plate, and the kind of each of its edges: 0 none, 1 outer, 2 inner (where plates meet)."""
    _, place = np.unique(points.round(3), axis=0, return_inverse=True)
    corners = place.reshape(-1)[triangles]
    parent = np.arange(len(triangles))

    def root(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    sharing = {}
    for t, row in enumerate(corners):
        for c in row:
            sharing.setdefault(c, []).append(t)
    for both in sharing.values():
        for i, a in enumerate(both):
            for b in both[i + 1:]:
                off = facing[a] @ (points[triangles[b]] - points[triangles[a, 0]]).T
                if facing[a] @ facing[b] > FLAT and np.abs(off).max() < PLANE:
                    ra, rb = root(a), root(b)
                    if ra != rb:
                        parent[rb] = ra
    plate = np.array([root(t) for t in range(len(triangles))])
    middles = points[triangles].mean(1)
    edges = np.sort(np.stack([corners[:, [0, 1]], corners[:, [1, 2]], corners[:, [2, 0]]], 1), 2)
    owners = {}
    for t, pair in enumerate(map(tuple, edges.reshape(-1, 2))):
        owners.setdefault(pair, []).append(t // 3)
    # an edge no other triangle shares may lie along a longer edge of its neighbour, as SketchUp leaves them
    ends = points[triangles][:, [[0, 1], [1, 2], [2, 0]]].reshape(-1, 2, 3)
    along = ends[:, 1] - ends[:, 0]
    lengths = np.linalg.norm(along, axis=1)

    def beside(t, e):
        a, b = points[triangles[t, e]], points[triangles[t, (e + 1) % 3]]
        middle = (a + b) / 2
        share = np.clip(((middle - ends[:, 0]) * along).sum(1) / np.maximum(lengths, 1e-9) ** 2, 0, 1)
        gap = np.linalg.norm(ends[:, 0] + along * share[:, None] - middle, axis=1)
        return sorted({i // 3 for i in np.nonzero(gap < PLANE)[0] if i // 3 != t})

    kind = np.ones(edges.shape[:2], int)
    for t in range(len(triangles)):
        for e in range(3):
            others = [o for o in owners[tuple(edges[t, e])] if o != t] or beside(t, e)
            if any(plate[o] == plate[t] for o in others):
                kind[t, e] = 0
            elif others:
                o = max(others, key=lambda o: facing[t] @ (middles[o] - middles[t]))
                if facing[t] @ facing[o] > SMOOTH:
                    kind[t, e] = 0
                elif facing[t] @ (middles[o] - middles[t]) > 0:
                    kind[t, e] = 2
    return plate, kind


def flat(points, normal):
    """The points laid flat on their plane: across its width and down it, with world's up at the top."""
    up = np.array([0., 1., 0.]) if abs(normal[1]) < .9 else np.array([0., 0., -1.])
    across = np.cross(up, normal)
    across /= np.linalg.norm(across)
    down = np.cross(normal, across)
    return np.c_[points @ across, -(points @ down)]


def packed(sizes, scale):
    """Where each box of `sizes` (at `scale` pixels a unit) starts in the picture, each laid, tallest first, where it
    rests lowest on those before it; None if they do not fit."""
    spots, ground = np.zeros((len(sizes), 2)), np.zeros(PIXELS, int)
    for i in np.argsort(-sizes[:, 1]):
        width, height = (np.ceil(sizes[i] * scale) + 2 * MARGIN).astype(int)
        if width > PIXELS:
            return None
        rests = np.lib.stride_tricks.sliding_window_view(ground, width).max(1)
        x = int(rests.argmin())
        y = rests[x]
        if y + height > PIXELS:
            return None
        spots[i] = x + MARGIN, y + MARGIN
        ground[x:x + width] = y + height
    return spots


def noise(points, size, stretch=(1, 1, 1), seed=0):
    """Smooth noise about 0, of spread 1, at world `points`, in blobs about `size` metres, `stretch`ed by axis."""
    lattice = np.random.default_rng(SEED + seed).normal(0, 1, (48, 48, 48))
    at = points * UNIT / size / np.array(stretch, float)
    values = ndimage.map_coordinates(lattice, at.T % 48, order=3, mode='grid-wrap')
    return values / values.std()


def laid_out(primitives):
    """Each primitive's plates laid in the picture: their UV per triangle corner, and per pixel its triangle (-1 for
    none) with the table of all triangles' world corners, plates, normals and edge kinds, and the scale in pixels a
    unit."""
    laid, sizes = [], []
    for part, (points, world, triangles) in enumerate(primitives):
        corners = points[triangles]
        facing = np.cross(corners[:, 1] - corners[:, 0], corners[:, 2] - corners[:, 0])
        area = np.linalg.norm(facing, axis=1)
        facing /= np.maximum(area, 1e-12)[:, None]
        plate, kind = plates(points, triangles, facing)
        flats = np.zeros(corners.shape[:2] + (2,))
        groups = np.unique(plate)
        for group in groups:
            mine = plate == group
            normal = (facing[mine] * area[mine, None]).sum(0)
            normal /= np.linalg.norm(normal)
            flats[mine] = flat(corners[mine].reshape(-1, 3), normal).reshape(-1, 3, 2)
            flats[mine] -= flats[mine].reshape(-1, 2).min(0)
            # a plate lies along the picture's width, so the plates waste less of it
            if np.ptp(flats[mine][..., 1]) > np.ptp(flats[mine][..., 0]):
                flats[mine] = flats[mine][..., ::-1]
            sizes.append(flats[mine].reshape(-1, 2).max(0))
        laid.append((plate, kind, flats, groups, area, world[triangles], facing, np.full(len(plate), part)))
    sizes = np.array(sizes)
    # from the scale at which the plates would cover the picture, down until they fit in it
    scale = PIXELS / np.sqrt(np.prod(sizes, 1).sum())
    while (spots := packed(sizes, scale)) is None:
        scale *= .97

    ids = Image.new('I', (PIXELS, PIXELS), -1)
    draw = ImageDraw.Draw(ids)
    table = {'corners': [], 'world': [], 'plate': [], 'area': [], 'normal': [], 'kind': [], 'part': []}
    uvs, box, first, plate_base = [], 0, 0, 0
    for plate, kind, flats, groups, area, world, facing, part in laid:
        pixels = np.zeros_like(flats)
        plate_area = np.zeros(len(plate))
        for group in groups:
            mine = plate == group
            pixels[mine] = flats[mine] * scale + spots[box]
            plate_area[mine] = area[mine].sum() / 2
            box += 1
        for t, corners in enumerate(pixels):
            draw.polygon([tuple(c) for c in corners], fill=first + t)
        uvs.append(pixels / PIXELS)
        _, plate_index = np.unique(plate, return_inverse=True)
        table['corners'].append(pixels)
        table['world'].append(world)
        table['plate'].append(plate_index + plate_base)
        table['area'].append(plate_area)
        table['normal'].append(facing)
        table['kind'].append(kind)
        table['part'].append(part)
        first += len(plate)
        plate_base += len(groups)
    table = {name: np.concatenate(rows) for name, rows in table.items() if rows}
    return uvs, np.asarray(ids), table, scale


def painted(ids, table, scale, wheels):
    """The picture, as lossless WebP, of the triangles each pixel of `ids` shows, with the `wheels`' hubs drawn round."""
    # pixels a metre
    metres = scale / UNIT
    inside = ids >= 0
    ys, xs = np.nonzero(inside)
    t = ids[inside]
    # each pixel's place on its triangle, and so in the world
    a, b, c = (table['corners'][t, i] for i in range(3))
    p = np.c_[xs + .5, ys + .5]
    v0, v1, v2 = b - a, c - a, p - a
    d00, d01, d11 = (v0 * v0).sum(1), (v0 * v1).sum(1), (v1 * v1).sum(1)
    d20, d21 = (v2 * v0).sum(1), (v2 * v1).sum(1)
    det = np.where(np.abs(d00 * d11 - d01 ** 2) < 1e-9, 1e-9, d00 * d11 - d01 ** 2)
    v, w = np.clip((d11 * d20 - d01 * d21) / det, 0, 1), np.clip((d00 * d21 - d01 * d20) / det, 0, 1)
    u = np.clip(1 - v - w, 0, 1)
    corners = table['world'][t]
    world = corners[:, 0] * u[:, None] + corners[:, 1] * v[:, None] + corners[:, 2] * w[:, None]
    normal = table['normal'][t]
    plate = np.full(ids.shape, -1)
    plate[inside] = table['plate'][t]

    # the plates' outer and inner edges, each only on its own plate and only where the plate ends in the picture
    lines = Image.new('L', ids.shape[::-1])
    draw = ImageDraw.Draw(lines)
    for corners_uv, kinds in zip(table['corners'], table['kind']):
        for e in range(3):
            if kinds[e]:
                draw.line([tuple(corners_uv[e]), tuple(corners_uv[(e + 1) % 3])], fill=int(kinds[e]), width=3)
    lines = np.asarray(lines)
    marked = np.where(inside, plate, -2)
    border = inside & ((ndimage.grey_erosion(marked, size=3) != plate)
                       | (ndimage.grey_dilation(marked, size=3) != plate))
    # where a plate turns smoothly into the next, its border is no edge
    outer, inner = border & (lines == 1), border & (lines == 2)

    def reach(edge):
        """Each pixel's distance, in metres, to the nearest pixel of `edge` on its own plate."""
        distance, (ry, rx) = ndimage.distance_transform_edt(~edge, return_indices=True)
        distance = distance / metres
        distance[plate[ry, rx] != plate] = np.inf
        return distance[inside]
    to_outer, to_inner = reach(outer), reach(inner)

    tone = np.array(variant.DUNKELGRAU, float)
    out = np.broadcast_to(tone, (len(t), 3)).copy()
    # one coat sprayed and weathered: broad mottling, finer blotches and the grain of the steel
    out *= (1 + .035 * noise(world, .8) + .025 * noise(world, .15, seed=1))[:, None]
    out += 2.5 * np.random.default_rng(SEED).normal(0, 1, len(t))[:, None]
    # rain runs down the sides in streaks, lighter where it washed and darker where it dried
    upright = 1 - np.abs(normal[:, 1])
    streaks = noise(world, .05, (1, 12, 1), seed=2)
    out *= (1 + .045 * upright * streaks)[:, None]
    # dust settles on what faces up, mud splashes up the lower hull, both in blotches
    up = np.clip(normal[:, 1], 0, 1)
    dust = np.clip(up * (.18 + .15 * noise(world, .3, seed=3)), 0, .35)
    out += (np.array(DUST) - out) * dust[:, None]
    height = (world[:, 1] - world[:, 1].min()) * UNIT
    mud = np.clip((1 - height / SPLASH) * (.35 + .3 * noise(world, .08, (1, .5, 1), seed=4)), 0, .55)
    out += (np.array(MUD) - out) * mud[:, None]
    # dirt in the inner corners, deepest at the corner
    grime = np.clip(1 - to_inner / GRIME, 0, 1) ** 1.6 * (.75 + .25 * noise(world, .05, seed=5))
    out += (np.array(MUD) * .7 - out) * np.clip(grime, 0, 1)[:, None] * .7
    # the weld's bead along the inner corner: a dark, beaded line
    bead = (to_inner < 1.6 / metres) & (noise(world, .012, seed=6) > -.3)
    out[bead] = out[bead] * .55 + np.array(WELD) * .45
    # worn outer edges: lighter paint, and chips down to the steel where the edge takes knocks
    worn = np.clip(1 - to_outer / WEAR, 0, 1)
    out += (out * 1.35 - out) * worn[:, None]
    chips = (to_outer < WEAR * 2.5) & (noise(world, .02, seed=7) > 2.1 - .6 * worn)
    chips |= noise(world, .01, seed=8) > 3.1
    out[chips] = out[chips] * .3 + np.array(STEEL) * .7
    # an outer edge is rounded a little, as rolled plate is: it catches the light over a band wider than the wear
    out *= (1 + BEVEL[1] * np.clip(1 - to_outer / BEVEL[0], 0, 1) ** 2)[:, None]
    rounds(out, world, table['part'][t], wheels)

    picture = np.zeros(ids.shape + (3,))
    picture[inside] = out
    bolts(picture, plate, table, metres)
    # the plates' colours run out over their margins, so the picture's smoothing does not pull in another colour
    ry, rx = ndimage.distance_transform_edt(~inside, return_distances=False, return_indices=True)
    picture = picture[ry, rx]
    image = Image.fromarray(np.clip(picture, 0, 255).round().astype(np.uint8))
    image = image.quantize(PALETTE, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
    stored = io.BytesIO()
    image.save(stored, 'WEBP', lossless=True, exact=True, method=6)
    return stored.getvalue()


def rounds(out, world, part, wheels):
    """The hubs drawn as true circles, so that their polygons read round: a hub's corners outside its inscribed circle in
    the tyre's black, with a rim, a ring of nuts and a cap. The arches over the wheels stay as the model cuts them: the
    8-rad's mudguards are angular (owner's photo)."""
    for centre, axle, hub, inscribed in wheels:
        offset = world - centre
        along = offset @ axle
        radial = offset - along[:, None] * axle
        reach = np.linalg.norm(radial, axis=1) * UNIT
        mine = part == hub
        if mine.any():
            r = reach[mine] / inscribed
            angle = np.arctan2(radial[mine] @ np.cross(axle, [0, 1, 0]), radial[mine] @ [0, 1, 0])
            colour = out[mine]
            colour[(r > .8) & (r < .86)] *= 1.3
            colour[(r > .86) & (r < .9)] *= .6
            nut = np.hypot(r * np.cos(angle * 1) - .45 * np.cos(np.round(angle / (np.pi / 3)) * np.pi / 3),
                           r * np.sin(angle) - .45 * np.sin(np.round(angle / (np.pi / 3)) * np.pi / 3)) < .06
            colour[nut] *= 1.4
            colour[r < .2] *= .7
            colour[r > .97] = RUBBER
            out[mine] = colour


def bolts(picture, plate, table, metres):
    """Bolt heads along the outer edges of covers, each lit from above and shaded below."""
    spacing, inset = BOLTS * metres, INSET * metres
    if inset < 1.5:
        return
    area = table['area'] * UNIT ** 2
    for t, (corners, kinds) in enumerate(zip(table['corners'], table['kind'])):
        if not COVERS[0] < area[t] < COVERS[1]:
            continue
        for e in range(3):
            if kinds[e] != 1:
                continue
            start, end, third = corners[e], corners[(e + 1) % 3], corners[(e + 2) % 3]
            length = np.linalg.norm(end - start)
            count = int(length // spacing)
            if count < 2:
                continue
            along = (end - start) / length
            inward = np.array([-along[1], along[0]])
            if inward @ (third - start) < 0:
                inward = -inward
            for k in range(count):
                first = start + along * (length - (count - 1) * spacing) / 2 + inward * inset
                x, y = (first + along * k * spacing).astype(int)
                if not (1 <= x < PIXELS - 1 and 1 <= y < PIXELS - 1) or plate[y, x] != table['plate'][t]:
                    continue
                head = picture[y, x].copy()
                picture[y, x] = head * 1.25
                picture[y - 1, x], picture[y, x - 1] = head * 1.45, head * 1.3
                picture[y + 1, x], picture[y, x + 1] = head * .55, head * .65


def wheels_of(gltf, binary, targets, found):
    """Each wheel that turns (`extras.radius`): its centre and axle in the model, the target part that is its hub and the
    hub's inscribed radius, in metres."""
    world = skin.worlds(gltf)
    out = []
    for i, node in enumerate(gltf['nodes']):
        if 'radius' not in node.get('extras', {}) or i not in world:
            continue
        centre = world[i][:3, 3]
        axle = world[i][:3, :3] @ np.array(node['extras']['axle'], float)
        axle /= np.linalg.norm(axle)
        hub = next(k for k, p in enumerate(targets) if p in gltf['meshes'][node['mesh']]['primitives'])
        offset = found[hub][1] - centre
        spread = np.linalg.norm(offset - (offset @ axle)[:, None] * axle, axis=1)
        rim = spread > spread.max() * .9
        inscribed = spread.max() * np.cos(np.pi / max(rim.sum(), 3)) * UNIT
        out.append((centre, axle, hub, inscribed))
    return out


def rounded(points, triangles):
    """A normal for each triangle's corners, shared with the triangles round the corner that turn less than SMOOTH from
    it, so that a rounded part made of narrow plates is lit as round; a sharp edge stays sharp."""
    corners = points[triangles]
    facing = np.cross(corners[:, 1] - corners[:, 0], corners[:, 2] - corners[:, 0])
    _, place = np.unique(points.round(3), axis=0, return_inverse=True)
    place = place.reshape(-1)[triangles]
    unit = facing / np.maximum(np.linalg.norm(facing, axis=1), 1e-12)[:, None]
    sharing = {}
    for t, row in enumerate(place):
        for c in row:
            sharing.setdefault(c, []).append(t)
    out = np.repeat(unit[:, None], 3, 1)
    for t, row in enumerate(place):
        for i, c in enumerate(row):
            near = [o for o in sharing[c] if unit[t] @ unit[o] > SMOOTH]
            summed = facing[near].sum(0)
            out[t, i] = summed / np.linalg.norm(summed)
    return out


def worlds_of(gltf, binary, targets):
    """Each target primitive's corners where its node puts them in the model."""
    world = skin.worlds(gltf)
    placed = {}
    for i, node in enumerate(gltf['nodes']):
        if 'mesh' in node and i in world and node['mesh'] not in placed:
            placed[node['mesh']] = world[i]
    out = []
    for primitive in targets:
        mesh = next(m for m, entry in enumerate(gltf['meshes']) if primitive in entry['primitives'])
        local = skin.accessor(gltf, binary, primitive['attributes']['POSITION'])
        out.append((np.c_[local, np.ones(len(local))] @ placed[mesh].T)[:, :3])
    return out


def textured(gltf, binary):
    """The model's bytes with the material `paint` wearing the picture baked from its shape."""
    material = next(i for i, m in enumerate(gltf['materials']) if m['name'] == 'paint')
    targets = [p for mesh in gltf['meshes'] for p in mesh['primitives'] if p.get('material') == material]
    found = []
    for primitive, world in zip(targets, worlds_of(gltf, binary, targets)):
        triangles = skin.accessor(gltf, binary, primitive['indices']).astype(np.int64).reshape(-1, 3)
        found.append((skin.accessor(gltf, binary, primitive['attributes']['POSITION']), world, triangles))
    uvs, ids, table, scale = laid_out(found)
    image = painted(ids, table, scale, wheels_of(gltf, binary, targets, found))
    for primitive, (points, _, triangles), uv in zip(targets, found, uvs):
        # a corner for each triangle that has it, so each plate keeps its own place in the picture
        source = triangles.reshape(-1)
        old = {name: (gltf['accessors'][index], skin.accessor(gltf, binary, index))
               for name, index in primitive['attributes'].items()}
        new = {'TEXCOORD_0': uv.reshape(-1, 2), 'NORMAL': rounded(points, triangles).reshape(-1, 3)}
        for name, rows in [*((n, v[source]) for n, (_, v) in old.items() if n not in new), *new.items()]:
            before = old.get(name, ({},))[0]
            colour = name == 'COLOR_0' and before.get('componentType') == 5121
            data = (rows * 255).round().astype(np.uint8) if colour else rows.astype(np.float32)
            accessor = {'componentType': 5121 if colour else 5126, 'count': len(data), 'type': f'VEC{data.shape[1]}'}
            if colour:
                accessor['normalized'] = True
            if name == 'POSITION':
                accessor.update(min=data.min(0).tolist(), max=data.max(0).tolist())
            # the baked shade keeps its name, by which glb-wheels.py knows it
            if 'name' in before:
                accessor['name'] = before['name']
            binary, primitive['attributes'][name] = pieces.appended(gltf, binary, data.tobytes(), accessor, 34962)
        indices = np.arange(source.size)
        small = source.size < 65535
        binary, primitive['indices'] = pieces.appended(
            gltf, binary, indices.astype(np.uint16 if small else np.uint32).tobytes(),
            {'componentType': 5123 if small else 5125, 'count': indices.size, 'type': 'SCALAR'}, 34963)
    binary += b'\0' * (-len(binary) % 4)
    gltf.setdefault('images', []).append({'bufferView': len(gltf['bufferViews']), 'mimeType': 'image/webp',
                                          'name': 'plates'})
    gltf['bufferViews'].append({'buffer': 0, 'byteOffset': len(binary), 'byteLength': len(image)})
    binary += image
    gltf['buffers'][0]['byteLength'] = len(binary)
    samplers = gltf.setdefault('samplers', [])
    samplers.append({'magFilter': 9729, 'minFilter': 9987, 'wrapS': 33071, 'wrapT': 33071})
    gltf.setdefault('textures', []).append({'sampler': len(samplers) - 1,
                                            'extensions': {gw.EXTENSION: {'source': len(gltf['images']) - 1}}})
    used = gltf.setdefault('extensionsUsed', [])
    if gw.EXTENSION not in used:
        used.append(gw.EXTENSION)
    pbr = gltf['materials'][material]['pbrMetallicRoughness']
    pbr.update(baseColorFactor=[1, 1, 1, 1], baseColorTexture={'index': len(gltf['textures']) - 1})
    gltf['materials'][material].setdefault('extras', {})['look'] = LOOK
    return binary


if __name__ == '__main__':
    path = Path(sys.argv[1])
    gltf, binary = variant.pv.read_glb(path.read_bytes())
    binary = textured(gltf, binary)
    variant.pv.write_glb(Path(sys.argv[2] if len(sys.argv) > 2 else path), gltf, binary)
