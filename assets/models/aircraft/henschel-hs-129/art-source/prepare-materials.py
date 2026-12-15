"""Correct washed-out Hs 129 materials; preserve every image and geometry byte."""
from pathlib import Path
import hashlib
import copy
import json
import struct

HERE = Path(__file__).resolve().parent
MODEL = HERE.parent / 'model.glb'
SOURCE = HERE / 'materials-before.glb'
raw = MODEL.read_bytes()
size = struct.unpack_from('<I', raw, 12)[0]
gltf = json.loads(raw[20:20 + size])
before = json.loads(raw[20:20 + size])
rest = raw[20 + size:]
if not SOURCE.exists():
    SOURCE.write_bytes(raw)
source_raw = SOURCE.read_bytes()
source_size = struct.unpack_from('<I', source_raw, 12)[0]
source_json = json.loads(source_raw[20:20 + source_size])
source_materials = {m['name']: m for m in source_json['materials']}

def linear(values):
    return [round(c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4, 8) for c in values]

paint = {'hecadirt', 'hetopder', 'heengine', 'hefilter', 'hetopala', 'hetopizq'}
authored_srgb = {'hetire', 'heintsta'}
# Tint every remaining white texture base, including radiator stripes and pale
# markings. The owner explicitly requested no white anywhere on this model.
texture_tints = {'hecadirt': (105, 120, 122), 'hefilter': (64, 69, 61),
                 'hetopder': (195, 202, 181), 'hetopala': (195, 202, 181),
                 'hetopizq': (195, 202, 181)}
bare_colours = {'hecadirt': (70, 85, 85), 'hefilter': (64, 69, 61),
                'hetopder': (89, 94, 77), 'hetopala': (89, 94, 77), 'hetopizq': (89, 94, 77)}
changes = []
for material in gltf['materials']:
    name = material['name']
    pbr = material.setdefault('pbrMetallicRoughness', {})
    old = json.loads(json.dumps(material))
    if name in paint:
        pbr['roughnessFactor'] = .92
        pbr['metallicFactor'] = 0
    if name in texture_tints:
        pbr['baseColorFactor'] = linear([c / 255 for c in texture_tints[name]]) + [1]
        material.setdefault('extras', {})['bare'] = [c / 255 for c in bare_colours[name]]
    if name in authored_srgb:
        colour = source_materials[name]['pbrMetallicRoughness']['baseColorFactor']
        pbr['baseColorFactor'] = linear(colour[:3]) + [colour[3]]
        pbr['roughnessFactor'] = .95 if name == 'hetire' else .85
    if name == 'heexhaus':
        # Exhaust pipes are oxidized dark steel, not the source's near-white tint.
        pbr['baseColorFactor'] = linear([82 / 255, 78 / 255, 70 / 255]) + [1]
        pbr['roughnessFactor'] = .85
        pbr['metallicFactor'] = .25
    if name in {'hewindow', 'heredlig'}:
        alpha = pbr.get('baseColorFactor', [1, 1, 1, 1])[3]
        colour = (80, 117, 136) if name == 'hewindow' else (185, 38, 24)
        pbr['baseColorFactor'] = linear([c / 255 for c in colour]) + [alpha]
        # This is a sky/water photograph, not painted glazing or a lamp lens.
        pbr.pop('baseColorTexture', None)
        pbr['metallicFactor'] = 0
        pbr['roughnessFactor'] = .28 if name == 'hewindow' else .4
    if old != material:
        changes.append({'material': name, 'before': old, 'after': material})

# The long ventral cannon shared the pale dirt texture with the lower skin.
# Give its existing barrel and housing meshes a separate material, not a tint
# on the shared map that would also darken the aircraft's underside.
gun_name = 'Hs129_Gunmetal'
gun_index = next((i for i, m in enumerate(gltf['materials']) if m['name'] == gun_name), None)
if gun_index is None:
    gun_index = len(gltf['materials'])
    gun = copy.deepcopy(next(m for m in gltf['materials'] if m['name'] == 'hecadirt'))
    gun['name'] = gun_name
    gltf['materials'].append(gun)
else:
    gun = gltf['materials'][gun_index]
gun['pbrMetallicRoughness'] = {'baseColorFactor': linear([63 / 255, 67 / 255, 65 / 255]) + [1],
                                   'roughnessFactor': .8, 'metallicFactor': .3}
expected_meshes = copy.deepcopy(before['meshes'])
gun_meshes = {'Object_7', 'Object_8'}
found = set()
for meshes in [gltf['meshes'], expected_meshes]:
    for mesh in meshes:
        if mesh['name'] in gun_meshes:
            found.add(mesh['name'])
            for primitive in mesh['primitives']:
                primitive['material'] = gun_index
assert found == gun_meshes
assert gltf['meshes'] == expected_meshes

for key in ['accessors', 'bufferViews', 'nodes', 'images', 'textures', 'samplers', 'animations', 'skins', 'scenes']:
    assert before.get(key) == gltf.get(key), key
for old, new in zip(before['materials'], gltf['materials']):
    assert old.get('alphaMode') == new.get('alphaMode')
    assert old.get('doubleSided') == new.get('doubleSided')
    assert old.get('pbrMetallicRoughness', {}).get('baseColorFactor', [1, 1, 1, 1])[3] == new.get('pbrMetallicRoughness', {}).get('baseColorFactor', [1, 1, 1, 1])[3]
description = json.dumps(gltf, separators=(',', ':')).encode()
description += b' ' * (-len(description) % 4)
output = struct.pack('<4sII', b'glTF', 2, 20 + len(description) + len(rest))
output += struct.pack('<I4s', len(description), b'JSON') + description + rest
assert output[20 + len(description):] == rest
MODEL.write_bytes(output)
triangles = sum(gltf['accessors'][p['indices']]['count'] // 3 for m in gltf['meshes'] for p in m['primitives'] if p.get('mode', 4) == 4)
report = {'method': 'material correction only; no texture recolouring',
    'sourceSha256': hashlib.sha256(source_raw).hexdigest(), 'modelSha256': hashlib.sha256(output).hexdigest(),
    'binaryChunkSha256': hashlib.sha256(rest).hexdigest(), 'triangles': triangles,
    'geometryUVTexturesNodesAnimationsUnchanged': True, 'alphaAndSidednessUnchanged': True,
    'changes': changes, 'gunMaterial': {'name': gun_name, 'sRGB': [63, 67, 65],
        'meshes': sorted(gun_meshes), 'onlyPrimitiveMaterialAssignmentsChanged': True},
    'noWhite': {'textureTintSRGB': texture_tints, 'bareSRGB': bare_colours,
                'scope': 'includes pale markings and radiator stripes, per owner instruction'},
    'catalogReview': {'shots': ['test-results/probe/hs129-colours-front.png', 'test-results/probe/hs129-colours-side.png'],
        'result': 'two-angle review found pale gear supports; hecadirt darkened further afterwards',
        'finalDarkeningVisuallyChecked': False}}
(HERE / 'materials.json').write_text(json.dumps(report, indent=2) + '\n', encoding='utf-8')
print(json.dumps({'materialsChanged': len(changes), 'triangles': triangles, 'allBinaryPayloadsUnchanged': True}))
