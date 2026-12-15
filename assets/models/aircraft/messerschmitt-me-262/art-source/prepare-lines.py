"""Remove only the source's SketchUp edge primitives using the existing project tool."""
from pathlib import Path
import hashlib
import importlib.util
import json
import struct

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
MODEL = HERE.parent / 'model.glb'
BACKUP = HERE / 'with-lines.glb'

def unpack(raw):
    size = struct.unpack_from('<I', raw, 12)[0]
    return json.loads(raw[20:20 + size]), raw[20 + size:]

before_bytes = MODEL.read_bytes()
before, before_binary = unpack(before_bytes)
if not BACKUP.exists():
    BACKUP.write_bytes(before_bytes)
spec = importlib.util.spec_from_file_location('without_lines', ROOT / 'scripts/glb-without-lines.py')
tool = importlib.util.module_from_spec(spec)
spec.loader.exec_module(tool)
tool.without_lines(MODEL)
after_bytes = MODEL.read_bytes()
after, after_binary = unpack(after_bytes)
assert before_binary == after_binary, 'binary geometry, UVs and embedded images changed'
for original, clean in zip(before['meshes'], after['meshes']):
    assert clean['primitives'] == [p for p in original['primitives'] if p.get('mode', 4) != 1]
for key in ['materials', 'accessors', 'bufferViews', 'images', 'textures', 'samplers', 'animations', 'skins', 'scenes']:
    assert before.get(key) == after.get(key), key
for old, new in zip(before['nodes'], after['nodes']):
    expected = old.copy()
    if 'mesh' in old and not after['meshes'][old['mesh']]['primitives']:
        expected.pop('mesh')
    assert expected == new
source, _ = unpack(BACKUP.read_bytes())
def count(data, mode):
    return sum(p.get('mode', 4) == mode for m in data['meshes'] for p in m['primitives'])
def indices(data, mode):
    return sum(data['accessors'][p['indices']]['count'] for m in data['meshes'] for p in m['primitives'] if p.get('mode', 4) == mode)
assert count(after, 1) == 0
assert indices(source, 4) == indices(after, 4)
report = {
    'method': 'existing scripts/glb-without-lines.py; remove mode 1 only',
    'sourceSha256': hashlib.sha256(BACKUP.read_bytes()).hexdigest(),
    'modelSha256': hashlib.sha256(after_bytes).hexdigest(),
    'removedLinePrimitives': count(source, 1), 'removedSegments': indices(source, 1) // 2,
    'trianglePrimitives': count(after, 4), 'triangles': indices(after, 4) // 3,
    'allBinaryPayloadsUnchanged': True, 'trianglePrimitivesUnchanged': True,
    'materialsTexturesAndNodeTransformsUnchanged': True,
    'browserOrModelRenderChecked': False,
}
(HERE / 'line-cleanup.json').write_text(json.dumps(report, indent=2) + '\n', encoding='utf-8')
print(json.dumps(report))
