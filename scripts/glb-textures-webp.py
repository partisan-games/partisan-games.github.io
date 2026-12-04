"""Turn the pictures inside a GLB into WebP, read through EXT_texture_webp, which three.js loads by itself.

A photo goes lossy at quality 90, its transparency kept whole; a picture of 256 colours or fewer, as pixel art, stays
lossless. A picture WebP would not make smaller stays as it is, and so does a file. Run it last: the scripts that
paint or shrink pictures write PNG again.

python -B scripts/glb-textures-webp.py model.glb [...]   (rewrites the files in place)
"""
import importlib.util
import io
import sys
from pathlib import Path

from PIL import Image

spec = importlib.util.spec_from_file_location('weld', Path(__file__).with_name('glb-weld.py'))
weld = importlib.util.module_from_spec(spec)
spec.loader.exec_module(weld)
glb = weld.skin.glb
EXTENSION = 'EXT_texture_webp'


def webp(data):
    image = Image.open(io.BytesIO(data))
    image.load()
    alpha = image.mode in ('RGBA', 'LA', 'PA') or (image.mode == 'P' and 'transparency' in image.info)
    image = image.convert('RGBA' if alpha else 'RGB')
    if alpha and image.getchannel('A').getextrema()[0] == 255:
        image = image.convert('RGB')
    out = io.BytesIO()
    if image.getcolors(maxcolors=256) is not None:
        image.save(out, 'WEBP', lossless=True, exact=True, method=6)
    else:
        image.save(out, 'WEBP', quality=90, alpha_quality=100, exact=True, method=6)
    return out.getvalue()


def converted(gltf, binary):
    done = set()
    for index, image in enumerate(gltf.get('images', [])):
        if 'bufferView' not in image or image.get('mimeType') == 'image/webp':
            continue
        view = gltf['bufferViews'][image['bufferView']]
        start = view.get('byteOffset', 0)
        data = webp(binary[start:start + view['byteLength']])
        if len(data) >= view['byteLength']:
            continue
        binary += b'\0' * (-len(binary) % 4)
        gltf['bufferViews'].append({'buffer': 0, 'byteOffset': len(binary), 'byteLength': len(data)})
        binary += data
        image.update(bufferView=len(gltf['bufferViews']) - 1, mimeType='image/webp')
        done.add(index)
    for texture in gltf.get('textures', []):
        if texture.get('source') in done:
            texture.setdefault('extensions', {})[EXTENSION] = {'source': texture.pop('source')}
    if done:
        for key in ('extensionsUsed', 'extensionsRequired'):
            gltf[key] = sorted({*gltf.get(key, []), EXTENSION})
    gltf['buffers'][0]['byteLength'] = len(binary)
    return binary, len(done)


if __name__ == '__main__':
    for name in sys.argv[1:]:
        path = Path(name)
        before = path.stat().st_size
        gltf, binary = glb.read(path)
        binary, count = converted(gltf, binary)
        if not count:
            continue
        out = path.with_suffix('.webp.glb')
        glb.write(out, gltf, weld.compacted(gltf, binary))
        if out.stat().st_size < before:
            out.replace(path)
            print(f'{name}: {count} pictures, {before} -> {path.stat().st_size}')
        else:
            out.unlink()
