"""Restore unchanged external image references after a geometry tool embeds them in a GLB.

python -B scripts/glb-restore-image-uris.py original.glb candidate.glb output.glb
Image bytes must match exactly. Draco data and accessor IDs are preserved.
"""
import hashlib
import runpy
import sys
from pathlib import Path

weld = runpy.run_path(str(Path(__file__).with_name('glb-weld.py')))
glb = weld['skin'].glb


def restore(reference, candidate, target):
    old, _ = glb.read(reference)
    gltf, binary = glb.read(candidate)
    images = {image['name']: image for image in old['images'] if 'uri' in image}
    for image in gltf['images']:
        original = images[image['name']]
        view = gltf['bufferViews'][image['bufferView']]
        start = view.get('byteOffset', 0)
        expected = (reference.parent/original['uri']).read_bytes()
        actual = binary[start:start+view['byteLength']]
        assert hashlib.sha256(expected).digest() == hashlib.sha256(actual).digest(), image['name']
        image.clear()
        image.update(original)
    users = list(weld['holders'](gltf, 'bufferView'))
    keep = sorted({holder['bufferView'] for holder in users})
    packed = b''
    for view in [gltf['bufferViews'][index] for index in keep]:
        start = view.get('byteOffset', 0)
        chunk = binary[start:start+view['byteLength']]
        packed += b'\0'*(-len(packed)%4)
        view['byteOffset'] = len(packed)
        packed += chunk
    for holder in users:
        holder['bufferView'] = keep.index(holder['bufferView'])
    gltf['bufferViews'] = [gltf['bufferViews'][index] for index in keep]
    gltf['buffers'][0]['byteLength'] = len(packed)
    glb.write(target, gltf, packed)
    print('Restored', len(images), 'unchanged external image references;', target.stat().st_size, 'bytes')


if __name__ == '__main__':
    restore(*map(Path, sys.argv[1:]))
