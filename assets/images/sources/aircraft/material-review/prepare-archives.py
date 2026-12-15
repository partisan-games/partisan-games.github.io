"""Prepare the archived He 111 texture links and Do 217 maps without activating their models."""
from copy import deepcopy
from hashlib import sha256
import importlib.util
import json
from pathlib import Path
import struct

from PIL import Image


ROOT = Path(__file__).resolve().parents[5]
RECORD = Path(__file__).with_name('archives-preparation.json')
prior = json.loads(RECORD.read_text(encoding='utf-8')) if RECORD.exists() else {}
prior_outputs = {entry['file']: entry['outputSha256'] for entry in prior.get('dornierDo217', [])}
if 'heinkelHe111' in prior:
    prior_outputs[prior['heinkelHe111']['file']] = prior['heinkelHe111']['outputSha256']


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def keep(path, backup):
    backup.parent.mkdir(parents=True, exist_ok=True)
    if not backup.exists():
        with backup.open('xb') as target:
            target.write(path.read_bytes())
    else:
        assert digest(path) in (digest(backup), prior_outputs.get(str(path.relative_to(ROOT)))), path
    return backup


def heinkel():
    path = ROOT / 'assets/models/aircraft/heinkel-he-111/model.fbx'
    backup = keep(path, path.parent / 'art-source/texture-links-before.fbx')
    spec = importlib.util.spec_from_file_location('fbx', ROOT / 'scripts/fbx-patch.py')
    fbx = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(fbx)
    head, nodes, footer = fbx.load(backup)
    untouched = deepcopy(nodes)
    objects = next(node for node in nodes if node[0] == b'Objects')[3]
    gone = set()
    for node in objects:
        if node[0] in (b'Texture', b'Video') and any(
            child[0] == b'RelativeFilename' and b'default-grey.jpg' in child[1] for child in node[3]
        ):
            raw_id = fbx.read_props(node[1], 0, node[2])[0]
            gone.add(struct.unpack('<q', raw_id[1:])[0])
    assert len(gone) == 3
    objects[:] = [node for node in objects
                  if struct.unpack('<q', fbx.read_props(node[1], 0, node[2])[0][1:])[0] not in gone]
    connections = next(node for node in nodes if node[0] == b'Connections')[3]
    kept = []
    for node in connections:
        values = fbx.read_props(node[1], 0, node[2])
        ids = {struct.unpack('<q', value[1:])[0] for value in values if value[:1] == b'L'}
        if not ids.intersection(gone):
            kept.append(node)
    assert len(connections) - len(kept) == 4
    connections[:] = kept
    for kind in (b'Material', b'Geometry', b'Model'):
        original_objects = next(node for node in untouched if node[0] == b'Objects')[3]
        assert [node for node in objects if node[0] == kind] == [
            node for node in original_objects if node[0] == kind]
    temporary = path.with_suffix('.fbx.new')
    fbx.save(temporary, head, nodes, footer)
    _, checked, _ = fbx.load(temporary)
    assert checked == nodes
    temporary.replace(path)
    return {'file': str(path.relative_to(ROOT)), 'inputSha256': digest(backup),
            'outputSha256': digest(path), 'removedTextureObjects': 2, 'removedVideos': 1,
            'removedConnections': 4, 'geometryAndMaterials': 'identical'}


def dornier():
    folder = ROOT / 'assets/models/aircraft/dornier-do-217'
    records = []
    for name in ('DORNFU3D.webp', 'DORNFU5D.webp', 'DORNFU6D.webp'):
        path = folder / name
        backup = keep(path, folder / 'art-source/before-512' / name)
        with Image.open(backup) as source:
            original = source.size
            image = source.convert('RGB')
            image.thumbnail((512, 512), Image.Resampling.LANCZOS)
        temporary = path.with_suffix('.webp.new')
        image.save(temporary, format='WEBP', lossless=True, exact=True, method=6)
        with Image.open(temporary) as checked:
            assert checked.convert('RGB').tobytes() == image.tobytes()
        temporary.replace(path)
        records.append({'file': str(path.relative_to(ROOT)), 'before': original, 'after': image.size,
                        'inputSha256': digest(backup), 'outputSha256': digest(path),
                        'bytesBefore': backup.stat().st_size, 'bytesAfter': path.stat().st_size})
    return records


if __name__ == '__main__':
    record = {'heinkelHe111': heinkel(), 'dornierDo217': dornier()}
    RECORD.write_text(json.dumps(record, indent=2) + '\n', encoding='utf-8')
