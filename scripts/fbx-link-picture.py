"""Links one picture beside a binary FBX as the DiffuseColor of each of its materials, as an untextured model with its own
UVs gets a painted picture; three.js then loads it as sRGB, as any model picture. Set the materials' DiffuseColor to
white afterwards (fbx-patch.py --set DiffuseColor=1,1,1), or their colour tints the picture.

python -B scripts/fbx-link-picture.py model.fbx PICTURE.webp
"""
import importlib.util
import struct
import sys
from pathlib import Path

spec = importlib.util.spec_from_file_location('patch', Path(__file__).with_name('fbx-patch.py'))
p = importlib.util.module_from_spec(spec)
spec.loader.exec_module(p)
path, picture = sys.argv[1], sys.argv[2].encode()
stem = picture.rsplit(b'.', 1)[0]
h, nodes, f = p.load(path)
objs = next(n for n in nodes if n[0] == b'Objects')[3]
con = next(n for n in nodes if n[0] == b'Connections')[3]
S = p.string
L = lambda v: b'L' + struct.pack('<q', v)
I = lambda v: b'I' + struct.pack('<i', v)
leaf = lambda name, *props: (name, b''.join(props), len(props), [], False)
P = lambda *props: leaf(b'P', *props)
used = {p.ids(n)[0] for n in objs}
tex_id, vid_id = max(used) + 1, max(used) + 2
texture = (b'Texture', L(tex_id) + S(stem + b'\x00\x01Texture') + S(b''), 3, [
    leaf(b'Type', S(b'TextureVideoClip')), leaf(b'Version', I(202)), leaf(b'TextureName', S(stem + b'\x00\x01Texture')),
    leaf(b'Media', S(stem + b'\x00\x01Video')), leaf(b'FileName', S(picture)), leaf(b'RelativeFilename', S(picture)),
    (b'Properties70', b'', 0, [P(S(b'UseMaterial'), S(b'bool'), S(b''), S(b''), I(1))], True)], True)
video = (b'Video', L(vid_id) + S(stem + b'\x00\x01Video') + S(b'Clip'), 3, [
    leaf(b'Type', S(b'Clip')), (b'Properties70', b'', 0, [P(S(b'Path'), S(b'KString'), S(b'Url'), S(b''), S(picture))], True),
    leaf(b'UseMipMap', I(0)), leaf(b'Filename', S(picture)), leaf(b'RelativeFilename', S(picture))], True)
objs += [texture, video]
materials = [p.ids(n)[0] for n in objs if n[0] == b'Material']
con.append(leaf(b'C', S(b'OO'), L(vid_id), L(tex_id)))
for m in materials: con.append(leaf(b'C', S(b'OP'), L(tex_id), L(m), S(b'DiffuseColor')))
p.save(path, h, nodes, f)
print('linked', picture, 'to', len(materials), 'materials')
