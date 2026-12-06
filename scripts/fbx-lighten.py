"""Make a binary FBX lighter, its look kept: its embedded pictures out, as WebP files beside it, and its arrays smaller.

Usage: python -B scripts/fbx-lighten.py <model.fbx> [...]   (rewrites the files in place)

Each picture embedded in the model becomes <its file name>.webp in the model's folder, at most MAX px on a side: a photo
lossy at quality 90, a picture of 256 colours or fewer, as pixel art, lossless. Its texture then names only that file
name, which the FBX loader of three.js finds in the model's folder and core3d/loaders.js asks for as WebP; embedded, the
loader would decode it from the model instead. Its points, normals, UVs, colours and skin weights become 32-bit floats,
the precision the graphics card draws them in; its list of edges, which three.js does not read, goes; and every array is
compressed with zlib, as exporters write them. A take that only holds the bind pose goes too. A script that reads a model's embedded pictures takes the model as it
was before, from Git history.
"""
import importlib.util
import io
import os
import struct
import sys
import zlib
from pathlib import Path

from PIL import Image

spec = importlib.util.spec_from_file_location('patch', Path(__file__).with_name('fbx-patch.py'))
patch = importlib.util.module_from_spec(spec)
spec.loader.exec_module(patch)

MAX = 1024
FLOATS = {b'Vertices', b'Normals', b'Binormals', b'Tangents', b'UV', b'Colors', b'Weights'}
NAMES = {b'Video': (b'Filename', b'RelativeFilename'), b'Texture': (b'FileName', b'RelativeFilename')}


def props(node):
    """The raw bytes of each property of `node`."""
    return patch.read_props(node[1], 0, node[2])


def text(raw):
    return raw[5:].decode('utf-8', 'replace')


def base(name):
    return name.replace('\\', '/').split('/')[-1]


def webp(data):
    """The embedded picture `data` as WebP bytes, at most MAX px on a side."""
    image = Image.open(io.BytesIO(data))
    image.load()
    alpha = image.mode in ('RGBA', 'LA', 'PA') or (image.mode == 'P' and 'transparency' in image.info)
    image = image.convert('RGBA' if alpha else 'RGB')
    if alpha and image.getchannel('A').getextrema()[0] == 255:
        image = image.convert('RGB')
    if max(image.size) > MAX:
        scale = MAX / max(image.size)
        image = image.resize((round(image.width * scale), round(image.height * scale)), Image.LANCZOS)
    out = io.BytesIO()
    if image.getcolors(maxcolors=256) is not None:
        image.save(out, 'WEBP', lossless=True, exact=True, method=6)
    else:
        image.save(out, 'WEBP', quality=90, alpha_quality=100, exact=True, method=6)
    return out.getvalue()


def compressed(node):
    """
    `node` with its arrays of points, normals, UVs, colours and weights in 32-bit floats, as the graphics card takes them,
    its list of edges, which the loader does not read, left out, and every array compressed.
    """
    name, raw, count, children, closed = node
    out = b''
    for prop in patch.read_props(raw, 0, count):
        kind = prop[:1]
        if kind in b'fdlib':
            length, encoding, _ = struct.unpack_from('<III', prop, 1)
            body = zlib.decompress(prop[13:]) if encoding else prop[13:]
            if kind == b'd' and name in FLOATS:
                kind, body = b'f', struct.pack(f'<{length}f', *struct.unpack(f'<{length}d', body))
            packed = zlib.compress(body, 9)
            prop = kind + struct.pack('<III', length, 1, len(packed)) + packed if len(packed) < len(body) else                 kind + struct.pack('<III', length, 0, len(body)) + body
        out += prop
    return name, out, count, [compressed(c) for c in children if c[0] != b'Edges'], closed


def unembedded(node, folder, written):
    """A Video of Objects without its embedded picture, which it writes to `folder`, named by its file name alone."""
    name, raw, count, children, closed = node
    content = next((props(c)[0] for c in children if c[0] == b'Content'), b'')
    if name != b'Video' or content[:1] != b'R' or len(content) <= 5:
        return node
    file = base(next(text(props(c)[0]) for c in children if c[0] in NAMES[name]))
    picture = Path(file).stem + '.webp'
    if picture not in written:
        (folder / picture).write_bytes(webp(content[5:]))
        written.add(picture)
    return name, raw, count, [renamed(c, NAMES[name]) for c in children if c[0] != b'Content'], closed


def renamed(node, names):
    """`node`, if it is one of `names`, naming its file by its file name alone."""
    if node[0] not in names:
        return node
    plain = base(text(props(node)[0])).encode()
    return node[0], b'S' + struct.pack('<I', len(plain)) + plain, 1, node[3], node[4]


def named(node, written):
    """A Texture of Objects whose picture is now one of `written`, naming it by its file name alone."""
    if node[0] != b'Texture':
        return node
    file = next((text(props(c)[0]) for c in node[3] if c[0] in NAMES[b'Texture']), '')
    if Path(base(file)).stem + '.webp' not in written:
        return node
    return node[0], node[1], node[2], [renamed(c, NAMES[b'Texture']) for c in node[3]], node[4]


ANIMATION = {b'AnimationStack', b'AnimationLayer', b'AnimationCurveNode', b'AnimationCurve'}


def without_still_take(nodes):
    """`nodes` without their take if it only holds a pose, two keys a curve at most, as Mixamo exports a model in its bind
    pose: the model loads its motions from their own files, and the pose is the one it has without the take."""
    objects = next(n for n in nodes if n[0] == b'Objects')
    curves = [c for c in objects[3] if c[0] == b'AnimationCurve']
    if not curves or any(len(patch.array(patch.child(c, b'KeyTime')[1])) > 2 for c in curves):
        return nodes
    gone = {patch.ids(c)[0] for c in objects[3] if c[0] in ANIMATION}
    kept = [c for c in objects[3] if c[0] not in ANIMATION]
    links = next(n for n in nodes if n[0] == b'Connections')
    linked = [c for c in links[3] if not gone.intersection(patch.ids(c)[:2])]
    return [(*n[:3], kept, n[4]) if n is objects else (*n[:3], linked, n[4]) if n is links
            else (*n[:3], [], n[4]) if n[0] == b'Takes' else n for n in nodes]


def lighten(path):
    head, nodes, footer = patch.load(path)
    folder, written = Path(path).parent, set()
    objects = next(n for n in nodes if n[0] == b'Objects')
    children = [unembedded(c, folder, written) for c in objects[3]]
    children = [named(c, written) for c in children]
    nodes = [(*n[:3], children, n[4]) if n is objects else n for n in nodes]
    nodes = without_still_take(nodes)
    before = os.path.getsize(path)
    patch.save(path, head, [compressed(n) for n in nodes], footer)
    print(f'{path}: {before} -> {os.path.getsize(path)} bytes, pictures {sorted(written)}')


if __name__ == '__main__':
    for model in sys.argv[1:]:
        lighten(model)
