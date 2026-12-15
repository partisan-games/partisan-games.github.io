"""Repair confirmed aircraft material errors on the CURRENT geometry; never restore an older mesh.

python -B assets/images/sources/aircraft/material-review/prepare.py
No rendering, decimation, UV editing or new painting. Each model's original is kept beside it as art-source/materials-before.glb until the owner has compared them.
"""
from copy import deepcopy
from pathlib import Path
import hashlib
import importlib.util
import io
import json
import struct
from PIL import Image

ROOT = Path(__file__).resolve().parents[5]
HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('webp', ROOT / 'scripts/glb-textures-webp.py')
webp = importlib.util.module_from_spec(spec)
spec.loader.exec_module(webp)


def sha(data):
    return hashlib.sha256(data).hexdigest()


def read(data):
    assert data[:4] == b'glTF'
    length = struct.unpack_from('<I', data, 12)[0]
    return json.loads(data[20:20 + length]), data[20 + length:]


def packed(document, chunks):
    text = json.dumps(document, separators=(',', ':'), ensure_ascii=True).encode()
    text += b' ' * (-len(text) % 4)
    return struct.pack('<4sII', b'glTF', 2, 20 + len(text) + len(chunks)) + struct.pack('<I4s', len(text), b'JSON') + text + chunks


def payload(document, chunks, index):
    view = document['bufferViews'][index]
    start = 8 + view.get('byteOffset', 0)
    return chunks[start:start + view['byteLength']]


def geometry_payloads(document, chunks):
    image_views = {image.get('bufferView') for image in document.get('images', [])}
    return {i: sha(payload(document, chunks, i)) for i in range(len(document['bufferViews'])) if i not in image_views}


SOURCE_COLOURS = {
    # Documented SketchUp exports, with authored sRGB factors left in linear fields.
    'boeing-b-17-flying-fortress': {
        'material': (127, 127, 199), 'Cristal_blanco_translcido': (244, 244, 255),
        'material_0': (224, 224, 199), 'Green_ZincChromate': (88, 115, 52),
    },
    'lavochkin-la-5fn': {'material_2': (123, 128, 80)},
    'republic-p-47-thunderbolt': {'Translucent_Glass_Gray': (128, 128, 128)},
    'messerschmitt-me-262': {
        'Burnt_Umber_1': (7, 3, 2), 'Color_007': (58, 58, 58),
        'Color_003': (170, 170, 170), 'Color_002': (198, 198, 198), 'LightGray': (169, 169, 169),
    },
}
reports = []
for folder in ['junkers-ju-87-b-2', 'junkers-ju-88', *SOURCE_COLOURS, 'junkers-ju-87-lowpoly']:
    path = ROOT / 'assets/models/aircraft' / folder / 'model.glb'
    original = path.read_bytes()
    document, chunks = read(original)
    before = deepcopy(document)
    before_chunks = chunks
    backup = path.parent / 'art-source/materials-before.glb'
    if not backup.exists():
        backup.parent.mkdir(parents=True, exist_ok=True)
        with backup.open('xb') as stream:
            stream.write(original)
    conversions = []
    if folder == 'junkers-ju-87-b-2':
        assert len(document['materials']) == 1
        material = document['materials'][0]
        pbr = material['pbrMetallicRoughness']
        if 'emissiveTexture' in material:
            assert 'baseColorTexture' not in pbr
            pbr['baseColorTexture'] = material.pop('emissiveTexture')
            pbr['baseColorFactor'] = [1, 1, 1, 1]
            material.pop('emissiveFactor', None)
        assert pbr['metallicFactor'] == 0
        assert len(document['images']) == 1
        image = document['images'][0]
        if image.get('mimeType') != 'image/webp':
            index = image['bufferView']
            raw = payload(document, chunks, index)
            converted = webp.webp(raw)
            # The source is a tiny palette map: require exact decoded colours, including alpha.
            assert Image.open(io.BytesIO(raw)).convert('RGBA').tobytes() == Image.open(io.BytesIO(converted)).convert('RGBA').tobytes()
            if len(converted) < len(raw):
                start = 8 + document['bufferViews'][index].get('byteOffset', 0)
                # Reuse this image's allocation: no geometry offset or compressed byte changes.
                chunks = chunks[:start] + converted + b'\0' * (len(raw) - len(converted)) + chunks[start + len(raw):]
                document['bufferViews'][index]['byteLength'] = len(converted)
                image['mimeType'] = 'image/webp'
                for texture in document['textures']:
                    if texture.get('source') == 0:
                        texture.setdefault('extensions', {})['EXT_texture_webp'] = {'source': texture.pop('source')}
                for key in ['extensionsUsed', 'extensionsRequired']:
                    document[key] = sorted(set(document.get(key, [])) | {'EXT_texture_webp'})
                conversions.append({'image': 0, 'beforeBytes': len(raw), 'afterBytes': len(converted), 'decodedPixelsEqual': True})
    elif folder == 'junkers-ju-88':
        glazing = {'Front_Glass_Frame', 'Cockpit_frame_glass'}
        paint = {'Main_Wings', 'Secondary_Wing', 'Main_Plane_Body', 'Engine'}
        assert {m['name'] for m in document['materials']} == glazing | paint
        for material in document['materials']:
            pbr = material['pbrMetallicRoughness']
            pbr['metallicFactor'] = 0
            if material['name'] in paint:
                pbr.pop('metallicRoughnessTexture', None)
                pbr['roughnessFactor'] = .9
            else:
                # These two maps contain the glazing. Keep its authored gloss, blue and opacity.
                pbr['roughnessFactor'] = 1
    elif folder in SOURCE_COLOURS:
        colours = SOURCE_COLOURS[folder]
        found = set()
        for material in document['materials']:
            if material['name'] not in colours:
                continue
            found.add(material['name'])
            pbr = material['pbrMetallicRoughness']
            assert 'baseColorTexture' not in pbr
            rgb = [value / 255 for value in colours[material['name']]]
            linear = [v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in rgb]
            old = pbr['baseColorFactor']
            assert any(max(abs(a - b) for a, b in zip(old[:3], candidate)) < 2e-6 for candidate in [rgb, linear]), material['name']
            pbr['baseColorFactor'] = linear + [old[3]]
        assert found == set(colours)
    else:
        # A nearly opaque white canopy, distinct from the approved Ju 87 lowpoly 2.
        # Use the project's existing steel-blue glazing palette (Me 262), preserving alpha.
        material = next(m for m in document['materials'] if m['name'] == 'Windows')
        pbr = material['pbrMetallicRoughness']
        assert 'baseColorTexture' not in pbr and material['alphaMode'] == 'BLEND'
        old = pbr['baseColorFactor']
        rgb = [81 / 255, 117 / 255, 137 / 255]
        pbr['baseColorFactor'] = [(v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4) for v in rgb] + [old[3]]
        pbr['roughnessFactor'] = .28
        assert pbr['metallicFactor'] == 0

    # Geometry, UVs, node transforms, animations, image placement and every non-image payload stay exact.
    unchanged = ['meshes', 'accessors', 'nodes', 'scenes', 'scene', 'animations', 'skins', 'buffers']
    for key in unchanged:
        assert document.get(key) == before.get(key), (folder, key)
    assert geometry_payloads(document, chunks) == geometry_payloads(before, before_chunks)
    if folder != 'junkers-ju-87-b-2':
        assert chunks == before_chunks
        assert document.get('images') == before.get('images') and document.get('textures') == before.get('textures')
        for old, new in zip(before['materials'], document['materials']):
            assert old['pbrMetallicRoughness'].get('baseColorTexture') == new['pbrMetallicRoughness'].get('baseColorTexture')
            assert old.get('normalTexture') == new.get('normalTexture')
    output = packed(document, chunks)
    assert read(output) == (document, chunks)
    if document != before or chunks != before_chunks:
        assert path.read_bytes() == original, 'Model changed during preparation; stop rather than overwrite it.'
        temporary = path.with_suffix('.materials.new')
        temporary.write_bytes(output)
        assert read(temporary.read_bytes()) == (document, chunks)
        temporary.replace(path)
    if folder == 'junkers-ju-87-b-2' and not conversions:
        source, source_chunks = read(backup.read_bytes())
        conversions.append({
            'image': 0,
            'beforeBytes': len(payload(source, source_chunks, source['images'][0]['bufferView'])),
            'afterBytes': len(payload(document, chunks, document['images'][0]['bufferView'])),
            'decodedPixelsEqual': True,
        })
    report = {
        'model': path.relative_to(ROOT).as_posix(), 'sourceSnapshot': backup.relative_to(ROOT).as_posix(),
        'sourceSnapshotSHA256': sha(backup.read_bytes()), 'outputSHA256': sha(path.read_bytes()),
        'geometryUVNodesAnimationsUnchanged': True, 'nonImagePayloadsUnchanged': True,
        'encodedImagePayloadsUnchanged': folder != 'junkers-ju-87-b-2',
        'decodedImagePixelsUnchanged': True, 'conversions': conversions,
        'materials': document['materials'],
    }
    reports.append(report)
    print(folder, 'updated' if document != before or chunks != before_chunks else 'already prepared', sha(path.read_bytes()))
(HERE / 'preparation.json').write_text(json.dumps(reports, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

# Keep the existing painting's final-output metadata current without repainting its images.
paint_metadata = HERE.parent / 'me-262-pixel-art/preparation.json'
metadata = json.loads(paint_metadata.read_text(encoding='utf-8'))
revision = next(row for row in reports if '/messerschmitt-me-262/' in row['model'])
metadata.setdefault('beforeMaterialRevisionSha256', metadata['modelSha256'])
metadata['modelSha256'] = revision['outputSHA256']
metadata['modelBytes'] = (ROOT / revision['model']).stat().st_size
metadata['flatMaterialSRGB'].update(SOURCE_COLOURS['messerschmitt-me-262'])
metadata['subsequentMaterialPreparation'] = {
    'procedure': '../material-review/prepare.py',
    'report': '../material-review/preparation.json',
    'scope': 'five flat factors only; original painting pixels, alpha and roughness preserved',
}
temporary = paint_metadata.with_suffix('.json.new')
temporary.write_text(json.dumps(metadata, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
assert json.loads(temporary.read_text(encoding='utf-8')) == json.loads(json.dumps(metadata))
temporary.replace(paint_metadata)
