"""Turn a GLB's specular-glossiness materials, which three.js no longer reads, into metallic-roughness ones: the diffuse
picture and colour become the base colour, the metalness 0 and the roughness the opposite of the glossiness. The
pictures of specular and glossiness no material uses any more are dropped, with their bytes.

python -B scripts/glb-spec-gloss.py model.glb [...]   (rewrites each file in place)
"""
import json
import struct
import sys
from pathlib import Path

EXTENSION = 'KHR_materials_pbrSpecularGlossiness'


def read(path):
    data = path.read_bytes()
    magic, version, _ = struct.unpack_from('<4sII', data)
    assert magic == b'glTF' and version == 2, path
    json_length, = struct.unpack_from('<I', data, 12)
    gltf = json.loads(data[20:20 + json_length])
    return gltf, data[28 + json_length:28 + json_length + struct.unpack_from('<I', data, 20 + json_length)[0]]


def pack(gltf, binary):
    text = json.dumps(gltf, separators=(',', ':')).encode()
    text += b' ' * (-len(text) % 4)
    binary += b'\0' * (-len(binary) % 4)
    return (struct.pack('<4sII', b'glTF', 2, 28 + len(text) + len(binary)) + struct.pack('<I4s', len(text), b'JSON')
            + text + struct.pack('<I4s', len(binary), b'BIN\0') + binary)


def write(path, gltf, binary):
    path.write_bytes(pack(gltf, binary))


def metallic_roughness(material):
    old = material.get('extensions', {}).pop(EXTENSION, None)
    if old is None:
        return
    pbr = {'baseColorFactor': old.get('diffuseFactor', [1, 1, 1, 1]), 'metallicFactor': 0,
           'roughnessFactor': 1 - old.get('glossinessFactor', 1)}
    if 'diffuseTexture' in old:
        pbr['baseColorTexture'] = old['diffuseTexture']
    material['pbrMetallicRoughness'] = pbr
    if not material['extensions']:
        del material['extensions']


def texture_slots(gltf):
    """Every place a material names a texture, its extensions too, as the dictionaries that hold its index."""
    def within(holder):
        for key, value in holder.items():
            if isinstance(value, dict):
                if key.endswith('Texture'):
                    yield value
                else:
                    yield from within(value)
    for material in gltf.get('materials', []):
        yield from within(material)


def pruned(gltf, binary):
    """Without the textures, pictures and buffer views nothing uses any more."""
    slots = list(texture_slots(gltf))
    textures = sorted({slot['index'] for slot in slots})
    for slot in slots:
        slot['index'] = textures.index(slot['index'])
    gltf['textures'] = [gltf['textures'][i] for i in textures]
    # a WebP picture is named in the texture's EXT_texture_webp
    sources = [texture.get('extensions', {}).get('EXT_texture_webp', texture) for texture in gltf['textures']]
    images = sorted({source['source'] for source in sources})
    for source in sources:
        source['source'] = images.index(source['source'])
    gltf['images'] = [gltf['images'][i] for i in images]
    holders = gltf['images'] + gltf.get('accessors', [])
    views = sorted({holder['bufferView'] for holder in holders if 'bufferView' in holder})
    rebuilt = b''
    for view in (gltf['bufferViews'][i] for i in views):
        start = view.get('byteOffset', 0)
        chunk = binary[start:start + view['byteLength']]
        rebuilt += b'\0' * (-len(rebuilt) % 4)
        view['byteOffset'] = len(rebuilt)
        rebuilt += chunk
    for holder in holders:
        if 'bufferView' in holder:
            holder['bufferView'] = views.index(holder['bufferView'])
    gltf['bufferViews'] = [gltf['bufferViews'][i] for i in views]
    gltf['buffers'][0]['byteLength'] = len(rebuilt)
    return rebuilt


def convert(path):
    gltf, binary = read(path)
    for material in gltf.get('materials', []):
        metallic_roughness(material)
    for key in ('extensionsUsed', 'extensionsRequired'):
        if EXTENSION in gltf.get(key, []):
            gltf[key].remove(EXTENSION)
            if not gltf[key]:
                del gltf[key]
    before = len(gltf.get('images', []))
    binary = pruned(gltf, binary)
    write(path, gltf, binary)
    print(f'{path}: {before} pictures -> {len(gltf["images"])}')


if __name__ == '__main__':
    for name in sys.argv[1:]:
        convert(Path(name))
