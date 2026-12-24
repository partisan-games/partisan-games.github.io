"""Patch the materials of a binary FBX, leaving the rest byte for byte.

Usage: python -B scripts/fbx-patch.py <model.fbx> [--drop PROPERTY ...] [--set [MATERIAL:]PROPERTY=VALUE[,VALUE...] ...]
                                    [--merge MATERIAL,MATERIAL[,MATERIAL...] ...] [--atlas PICTURE]

--drop removes the connections that link a texture to a material's PROPERTY. Mixamo links a rigged model's extra
texture, as its ambient occlusion, as `TransparencyFactor`; the FBX loader of three.js then makes the whole material
see-through and the model is drawn invisible.
--set gives every material's PROPERTY these numbers, or only the material named MATERIAL's. Blender's FBX exporter
writes the material's colour as its `SpecularColor` too, which three.js draws as a bright sheen on all of it; the
original's grey and `Shininess` come back so.
--merge gives the polygons of each listed material after the first the first's, so that parts a model draws with the
same picture, such as the pieces of one coat, are drawn as one: Mixamo gives every piece a material of its own. Only
materials that no look, badge or test tells apart may be merged; the others keep their materials, unused.
--atlas packs the WebP pictures of every material a one-part model draws, from its folder, into PICTURE there, moves each
material's UVs into its picture's place and leaves the model the one material that draws it all, so it is one draw. Only
a model whose UVs cover each picture once, from 0 to 1, can be packed; one that repeats a picture cannot.
"""
import os
import struct
import sys
import zlib

import numpy as np
from PIL import Image

# the pixels around each picture in an atlas, its own edge repeated, so a picture drawn small does not take its
# neighbour's colour
GUTTER = 4
FIXED = {b'Y': 2, b'C': 1, b'I': 4, b'F': 4, b'D': 8, b'L': 8}
# a node record's head: its end, property count and property length, 64-bit from FBX 7.5 on, then its name's length
RECORD = struct.Struct('<QQQB')
ARRAY = {b'd': 'd', b'i': 'i', b'f': 'f', b'l': 'q'}


def read_props(data, at, count):
    """The raw bytes of each of `count` properties from `at`."""
    props = []
    for _ in range(count):
        kind = data[at:at + 1]
        start = at
        at += 1
        if kind in FIXED:
            at += FIXED[kind]
        elif kind in b'fdlib':
            _, _, length = struct.unpack_from('<III', data, at)
            at += 12 + length
        elif kind in b'SR':
            (length,) = struct.unpack_from('<I', data, at)
            at += 4 + length
        else:
            raise ValueError(f'unknown property type {kind!r} at {start}')
        props.append(data[start:at])
    return props


def read_node(data, at):
    """
    The node at `at` as (name, raw properties bytes, property count, children, whether a null record closes its
    children, as it does even for an empty node), and where it ends; None at a null record.
    """
    end, count, length, name_length = RECORD.unpack_from(data, at)
    if end == 0:
        return None, at + RECORD.size
    name = data[at + RECORD.size:at + RECORD.size + name_length]
    props_at = at + RECORD.size + name_length
    props = data[props_at:props_at + length]
    children = []
    child_at = props_at + length
    while child_at < end:
        child, child_at = read_node(data, child_at)
        if child is None:
            break
        children.append(child)
    return (name, props, count, children, end > props_at + length), end


def write_node(node, at):
    """The bytes of `node` written at offset `at`."""
    name, props, count, children, closed = node
    body = b''
    child_at = at + RECORD.size + len(name) + len(props)
    for child in children:
        written = write_node(child, child_at)
        body += written
        child_at += len(written)
    if closed:
        body += b'\0' * RECORD.size
    end = at + RECORD.size + len(name) + len(props) + len(body)
    return RECORD.pack(end, count, len(props), len(name)) + name + props + body


def load(path):
    """The top nodes of the binary FBX at `path`, and the footer after them."""
    data = open(path, 'rb').read()
    assert data.startswith(b'Kaydara FBX Binary'), 'binary FBX only'
    global RECORD
    RECORD = struct.Struct('<QQQB' if struct.unpack_from('<I', data, 23)[0] >= 7500 else '<IIIB')
    nodes, at = [], 27
    while True:
        node, at = read_node(data, at)
        if node is None:
            return data[:27], nodes, data[at:]
        nodes.append(node)


def save(path, head, nodes, footer):
    """`nodes` written to `path` between the `head` and `footer` that `load` read."""
    out, at = bytearray(head), len(head)
    for node in nodes:
        written = write_node(node, at)
        out += written
        at += len(written)
    out += b'\0' * RECORD.size + footer
    open(path, 'wb').write(out)


def array(raw):
    """The numbers of an FBX array property."""
    kind = raw[:1]
    length, encoding, _ = struct.unpack_from('<III', raw, 1)
    body = raw[13:]
    return list(struct.unpack(f'<{length}{ARRAY[kind]}', zlib.decompress(body) if encoding else body))


def packed(kind, numbers):
    """An FBX array property of `numbers`, compressed, as exporters write them."""
    body = zlib.compress(struct.pack(f'<{len(numbers)}{ARRAY[kind]}', *numbers), 9)
    return kind + struct.pack('<III', len(numbers), 1, len(body)) + body


def child(node, name):
    return next(c for c in node[3] if c[0] == name)


def set_array(node, name, kind, numbers):
    """`node` with its child `name` holding `numbers`."""
    i = next(i for i, c in enumerate(node[3]) if c[0] == name)
    c = node[3][i]
    node[3][i] = (c[0], packed(kind, numbers), 1, c[3], c[4])


def ids(node):
    """The numbers of the `L` properties of `node`, as a connection's child and parent."""
    return [struct.unpack('<q', p[1:])[0] for p in read_props(node[1], 0, node[2]) if p[:1] == b'L']


def merge_materials(nodes, merges):
    """The polygons of the materials named in each of `merges` after its first, given the first's; how many moved."""
    objects = next(node for node in nodes if node[0] == b'Objects')[3]
    materials = {ids(node)[0]: read_props(node[1], 0, node[2])[1][5:].split(b'\x00')[0]
                 for node in objects if node[0] == b'Material'}
    geometries = {ids(node)[0]: node for node in objects if node[0] == b'Geometry'}
    owned, model_of = {}, {}
    for connection in next(node for node in nodes if node[0] == b'Connections')[3]:
        kind = read_props(connection[1], 0, connection[2])[0][5:]
        if kind != b'OO':
            continue
        child_id, parent = ids(connection)
        if child_id in materials:
            owned.setdefault(parent, []).append(materials[child_id])
        if child_id in geometries:
            model_of[child_id] = parent
    moved = 0
    for geometry_id, geometry in geometries.items():
        slots = {name: i for i, name in enumerate(owned.get(model_of.get(geometry_id), []))}
        into = {slots[name]: slots[names[0]] for names in merges for name in names[1:] if name in slots}
        if not into:
            continue
        layer = child(geometry, b'LayerElementMaterial')
        numbers = array(child(layer, b'Materials')[1])
        moved += sum(n in into for n in numbers)
        set_array(layer, b'Materials', b'i', [into.get(n, n) for n in numbers])
    return moved


def string(text):
    """An FBX string property of `text`."""
    return b'S' + struct.pack('<I', len(text)) + text


def renamed(node, old, new):
    """`node` and its children with `old` written as `new` in each of their string properties."""
    props = b''.join(string(p[5:].replace(old, new)) if p[:1] == b'S' else p for p in read_props(node[1], 0, node[2]))
    return node[0], props, node[2], [renamed(c, old, new) for c in node[3]], node[4]


def places_of(sizes):
    """Where the top left of each picture of `sizes` goes in an atlas, tallest first, in rows as wide as the widest
    with its gutter; and the atlas's size."""
    width = max(w for w, _ in sizes) + 2 * GUTTER
    places, x, y, row = [None] * len(sizes), 0, 0, 0
    for i in sorted(range(len(sizes)), key=lambda i: -sizes[i][1]):
        w, h = sizes[i][0] + 2 * GUTTER, sizes[i][1] + 2 * GUTTER
        if x + w > width:
            x, y, row = 0, y + row, 0
        places[i] = (x + GUTTER, y + GUTTER)
        x, row = x + w, max(row, h)
    return places, (width, y + row)


def atlas(path, nodes, picture):
    """The model's pictures packed into `picture` beside it, its UVs moved there and its materials left one; how many
    pictures and the atlas's size."""
    objects = next(node for node in nodes if node[0] == b'Objects')[3]
    connections = next(node for node in nodes if node[0] == b'Connections')[3]
    links = [(read_props(c[1], 0, c[2])[0][5:], *ids(c)) for c in connections]
    node_of = {ids(node)[0]: node for node in objects}
    kind = {id_: node[0] for id_, node in node_of.items()}
    geometries = [node for node in objects if node[0] == b'Geometry']
    assert len(geometries) == 1, 'one-part models only'
    geometry = geometries[0]
    owner = next(parent for _, child_id, parent in links if child_id == ids(geometry)[0])
    slots = [child_id for link, child_id, parent in links
             if link == b'OO' and parent == owner and kind.get(child_id) == b'Material']
    texture_of = {parent: child_id for link, child_id, parent in links if link == b'OP' and parent in slots}
    video_of = {parent: child_id for link, child_id, parent in links if link == b'OO' and kind.get(child_id) == b'Video'}

    def file_of(slot):
        name = child(node_of[texture_of[slots[slot]]], b'RelativeFilename')
        return read_props(name[1], 0, name[2])[0][5:]

    layer = child(geometry, b'LayerElementMaterial')
    polygon_material = np.array(array(child(layer, b'Materials')[1]))
    used = sorted(set(polygon_material.tolist()))
    folder = os.path.dirname(path)
    images = [Image.open(os.path.join(folder, os.path.splitext(file_of(slot).decode())[0] + '.webp')) for slot in used]
    mode = 'RGBA' if any(image.convert('RGBA').getextrema()[3][0] < 255 for image in images) else 'RGB'
    images = [np.asarray(image.convert(mode)) for image in images]
    places, (width, height) = places_of([(image.shape[1], image.shape[0]) for image in images])
    sheet = np.zeros((height, width, len(mode)), np.uint8)
    for image, (x, y) in zip(images, places):
        h, w = image.shape[:2]
        sheet[y - GUTTER:y + h + GUTTER, x - GUTTER:x + w + GUTTER] = np.pad(image, ((GUTTER,) * 2,) * 2 + ((0, 0),), 'edge')
    Image.fromarray(sheet, mode).save(os.path.join(folder, picture), 'WEBP', quality=90, alpha_quality=100, exact=True,
                                      method=6)

    uv_layer = child(geometry, b'LayerElementUV')
    uv = np.array(array(child(uv_layer, b'UV')[1])).reshape(-1, 2)
    uv_index = np.array(array(child(uv_layer, b'UVIndex')[1]))
    ends = np.array(array(child(geometry, b'PolygonVertexIndex')[1])) < 0
    material = polygon_material[np.concatenate(([0], np.cumsum(ends)[:-1]))]
    # a UV two materials share gets a place in each one's picture
    pairs, index = np.unique(np.stack([uv_index, material]), axis=1, return_inverse=True)
    moved = uv[pairs[0]]
    assert moved.min() > -.001 and moved.max() < 1.001, 'a picture repeats, so it cannot be packed'
    for slot, image, (x, y) in zip(used, images, places):
        h, w = image.shape[:2]
        mine = pairs[1] == slot
        moved[mine, 0] = (x + moved[mine, 0] * w) / width
        moved[mine, 1] = 1 - (y + (1 - moved[mine, 1]) * h) / height
    set_array(uv_layer, b'UV', b'd', moved.ravel().tolist())
    set_array(uv_layer, b'UVIndex', b'i', index.ravel().tolist())
    set_array(layer, b'Materials', b'i', [0] * len(polygon_material))

    kept = slots[used[0]]
    gone = {texture_of.get(m) for m in slots if m != kept} | {m for m in slots if m != kept}
    gone |= {video_of.get(t) for t in gone}
    connections[:] = [c for c, (_, child_id, parent) in zip(connections, links) if not {child_id, parent} & gone]
    old, new = os.path.splitext(file_of(used[0]))[0], os.path.splitext(picture.encode())[0]
    extension = os.path.splitext(file_of(used[0]))[1]
    named = {kept, texture_of[kept], video_of[texture_of[kept]]}
    objects[:] = [renamed(renamed(node, old + extension, picture.encode()), old, new) if ids(node)[0] in named else node
                  for node in objects if ids(node)[0] not in gone]
    return len(images), (width, height)


def patch(path, drop=(), values=None, merges=(), picture=None):
    values = values or {}
    head, nodes, footer = load(path)
    dropped = changed = 0
    moved = merge_materials(nodes, merges) if merges else 0
    if picture:
        count, (width, height) = atlas(path, nodes, picture)
        print(f'{path}: {count} picture(s) packed into {picture}, {width}x{height}')
    for name, props, count, children, _ in nodes:
        if name == b'Connections':
            kept = []
            for child in children:
                strings = [p[5:] for p in read_props(child[1], 0, child[2]) if p[:1] == b'S']
                if child[0] == b'C' and strings[:1] == [b'OP'] and strings[-1] in drop:
                    dropped += 1
                    continue
                kept.append(child)
            children[:] = kept
        if name == b'Objects':
            for child in children:
                if child[0] != b'Material':
                    continue
                material = read_props(child[1], 0, child[2])[1][5:].split(b'\x00')[0]
                for group in child[3]:
                    if group[0] != b'Properties70':
                        continue
                    for i, p in enumerate(group[3]):
                        raw = read_props(p[1], 0, p[2])
                        key = raw[0][5:]
                        numbers = values.get((material, key), values.get((b'', key)))
                        if numbers is None:
                            continue
                        assert len(raw) == 4 + len(numbers) and all(r[:1] == b'D' for r in raw[4:]), key
                        group[3][i] = (p[0], b''.join(raw[:4]) + b''.join(b'D' + struct.pack('<d', v) for v in numbers),
                                       p[2], p[3], p[4])
                        changed += 1
    save(path, head, nodes, footer)
    print(f'{path}: dropped {dropped} connection(s), set {changed} propert(ies), moved {moved} polygon(s)')


if __name__ == '__main__':
    args, drop, values, merges, picture = sys.argv[2:], [], {}, [], None
    while args:
        flag, value = args[0], args[1]
        args = args[2:]
        if flag == '--drop':
            drop.append(value.encode())
        elif flag == '--set':
            key, numbers = value.split('=')
            material, _, key = key.rpartition(':')
            values[material.encode(), key.encode()] = [float(n) for n in numbers.split(',')]
        elif flag == '--merge':
            merges.append([name.encode() for name in value.split(',')])
        elif flag == '--atlas':
            picture = value
        else:
            raise SystemExit(__doc__)
    patch(sys.argv[1], drop, values, merges, picture)
