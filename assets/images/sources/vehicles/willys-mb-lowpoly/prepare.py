"""Register freshly drawn atlases to the unchanged lowpoly Willys UVs and pack WebP."""
import copy
import hashlib
import io
import json
import runpy
import subprocess
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image

FOLDER = Path(__file__).resolve().parent
ROOT = FOLDER.parents[4]
MODEL = ROOT / 'assets/models/vehicle/car/willys-mb-lowpoly/model.glb'
SIZE = 256


def sha(data):
    return hashlib.sha256(data).hexdigest()


def registered_accessories(image):
    """Concentric UV circles must share their true axle, including the hub and rim."""
    source = np.asarray(image.convert('RGB'))
    output = np.array(image.resize((SIZE, SIZE), Image.Resampling.NEAREST))[:, :, :3]
    y, x = (np.mgrid[:SIZE, :SIZE] + .5) / SIZE
    wheel = json.loads((FOLDER / 'wheel-uv.json').read_text(encoding='utf-8'))
    cx, cy = wheel['center']
    radius = wheel['radius']
    distance = np.hypot(x - cx, y - cy)
    angle = np.arctan2(y - cy, x - cx)
    controls = np.array([0, .18, .61, 1.035]) * radius
    # Ellipses measured on generated-0.png: centre, hub edge, pressed rim, tyre edge.
    centers_x = [879.3175, 879.3175, 878.5135, 877.6385]
    centers_y = [934.9030, 934.9030, 929.2580, 933.8030]
    radii_x = [0, 31.9160, 142.6712, 244.6928]
    radii_y = [0, 25.9965, 142.3581, 249.4452]
    sx = np.interp(distance, controls, centers_x) + np.cos(angle) * np.interp(distance, controls, radii_x)
    sy = np.interp(distance, controls, centers_y) + np.sin(angle) * np.interp(distance, controls, radii_y)
    mask = distance <= radius * 1.035
    output[mask] = source[np.clip(sy[mask].astype(int), 0, image.height-1),
                          np.clip(sx[mask].astype(int), 0, image.width-1)]
    # The drawing's steering wheel was too small for its UV island; register it separately.
    cx, cy, radius = .377, .3827, .1043
    sx = 468.722 + (x-cx) / radius * 53.2251
    sy = 486.6882 + (y-cy) / radius * 52.3356
    mask = np.hypot(x-cx, y-cy) <= radius * 1.035
    output[mask] = source[np.clip(sy[mask].astype(int), 0, image.height-1),
                          np.clip(sx[mask].astype(int), 0, image.width-1)]
    # The original shadow mesh uses a translucent strip, not this atlas's lower sill.
    output[(x >= .518) & (x <= .995) & (y >= .9561)] = 0
    return Image.fromarray(output)


def uv_mark(gltf, raw, skin, bounds, mark):
    node_index = 1
    primitive = gltf['meshes'][gltf['nodes'][node_index]['mesh']]['primitives'][0]
    uv = skin['accessor'](gltf, raw, primitive['attributes']['TEXCOORD_0'])
    points = skin['accessor'](gltf, raw, primitive['attributes']['POSITION'])
    points = (np.c_[points, np.ones(len(points))] @ skin['worlds'](gltf)[node_index].T)[:, :3]
    faces = skin['accessor'](gltf, raw, primitive['indices']).astype(int).reshape(-1, 3)
    low, high = np.array(bounds[:2]) / 128, np.array(bounds[2:]) / 128
    middle = (low + high) / 2
    candidates = []
    for face in faces:
        triangle = uv[face]
        matrix = np.c_[triangle, np.ones(3)]
        if abs(np.linalg.det(matrix)) < 1e-10:
            continue
        barycentric = np.linalg.solve(matrix.T, np.r_[middle, 1])
        if barycentric.min() < -1e-4:
            continue
        transform = np.linalg.solve(matrix, points[face])
        du, dv = transform[:2]
        normal = np.cross(points[face[1]]-points[face[0]], points[face[2]]-points[face[0]])
        normal /= np.linalg.norm(normal)
        up = -dv / np.linalg.norm(dv)
        value = {'mark': mark, 'at': (np.r_[middle, 1] @ transform).tolist(),
                 'normal': normal.tolist(), 'up': up.tolist(),
                 'width': float((high[0]-low[0])*np.linalg.norm(du)),
                 'height': float((high[1]-low[1])*np.linalg.norm(dv))}
        candidates.append(value)
    assert len(candidates), (bounds, middle)
    if mark == 'white-star-ring':
        value = max(candidates, key=lambda value: value['at'][1])
        value['up'] = [0, 0, 1]
        return [value]
    # This UV island is mirrored onto both rear side panels, including their inside faces.
    outside = [value for value in candidates if value['normal'][0] * value['at'][0] > 0]
    for value in outside:
        value['up'] = [0, 1, 0]
    return outside


def main():
    paint = runpy.run_path(str(ROOT / 'scripts/paint-vehicles.py'))
    skin = runpy.run_path(str(ROOT / 'scripts/glb-without-skin.py'))
    baseline = FOLDER / 'original.glb'
    if not baseline.exists():
        baseline.write_bytes(MODEL.read_bytes())
    original = baseline.read_bytes()
    gltf, binary = paint['read_glb'](original)
    # The source shared BLEND between a soft shadow and solid upholstery/metal/tyres.
    # GLTFLoader disables depth writes for BLEND, even where every sampled alpha is 255.
    # Keep the soft shadow alone in the transparent pass; preserve all mesh buffers.
    shadow = copy.deepcopy(gltf['materials'][0])
    shadow.update(name='shadow', extras={'bare': [0, 0, 0]})
    shadow_index = len(gltf['materials'])
    gltf['materials'].append(shadow)
    for index in (0, 2):
        gltf['materials'][index]['alphaMode'] = 'OPAQUE'
    shadow_parts = [node for node in gltf['nodes'] if node.get('name') == 'Shadows_Accesories_0']
    assert len(shadow_parts) == 1
    for primitive in gltf['meshes'][shadow_parts[0]['mesh']]['primitives']:
        assert primitive['material'] == 0
        primitive['material'] = shadow_index
    changes = {}
    pictures = []
    for index in range(2):
        generated = Image.open(FOLDER / f'generated-{index}.png').convert('RGB')
        image = registered_accessories(generated) if index == 0 else generated.resize((SIZE, SIZE), Image.Resampling.NEAREST)
        image = image.quantize(colors=48, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
        if index == 0:
            alpha = Image.open(FOLDER / 'original-0.webp').convert('RGBA').getchannel('A')
            image.putalpha(alpha.resize((SIZE, SIZE), Image.Resampling.NEAREST))
        path = FOLDER / f'atlas-{index}.webp'
        image.save(path, lossless=True, method=6)
        stored = path.read_bytes()
        view = gltf['images'][index]['bufferView']
        changes[view] = lambda old, payload=stored: payload
        gltf['images'][index]['mimeType'] = 'image/webp'
        pictures.append({'file': path.name, 'size': list(image.size), 'colors': 48,
                         'sha256': sha(stored), 'generatedSha256': sha((FOLDER / f'generated-{index}.png').read_bytes())})
    for sampler in gltf.get('samplers', []):
        sampler.update(magFilter=9728, minFilter=9728)
    rebuilt = paint['with_pictures'](gltf, binary, changes)
    paint['write_glb'](MODEL, gltf, rebuilt)
    # Move the two original painted signs to add-ons at their original UV-derived places.
    with tempfile.TemporaryDirectory(prefix='paper-willys-marks-') as temporary:
        decoded = Path(temporary) / 'model.glb'
        decoded.write_bytes(original)
        subprocess.run(['node', str(ROOT / 'scripts/glb-draco.mjs'), '--undo', str(decoded)], cwd=ROOT, check=True)
        g, raw = skin['glb'].read(decoded)
        marks = (uv_mark(g, raw, skin, [8, 51, 37, 80], 'white-star-ring') +
                 uv_mark(g, raw, skin, [118, 117, 124, 123], 'white-star'))
    path = ROOT / 'data/markings.json'
    markings = json.loads(path.read_text(encoding='utf-8'))
    markings['vehicle/car/willys-mb-lowpoly/model.glb'] = {'allies': marks}
    path.write_text(json.dumps(markings, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')
    drawing = runpy.run_path(str(ROOT / 'scripts/marking-pictures.py'))
    y, x = np.mgrid[:32, :32] + .5
    distance = np.hypot(x-16, y-16)
    mask = ((distance >= 13.5) & (distance <= 15.5)) | drawing['star_mask'](32, 11.5)
    drawing['picture']([drawing['CLEAR'], drawing['WHITE']], mask.astype(int)).save(
        ROOT / 'assets/images/markings/white-star-ring.webp', lossless=True)
    report = {'sourceSha256': sha(original), 'outputSha256': sha(MODEL.read_bytes()), 'pictures': pictures,
              'method': 'New image-generator drawings on clean UV guides, registered to existing UV islands, 256px / 48 colours without dithering.',
              'geometry': 'No changes to compressed geometry, UVs, node hierarchy, wheel metadata or unlit shading.',
              'alpha': 'Original atlas alpha preserved; only shadow mesh uses BLEND. Solid accessories and tyres use OPAQUE with depth writes.',
              'markings': marks, 'optimization': '1036 triangles and 4 materials including the separate soft shadow; no mesh simplification needed.'}
    (FOLDER / 'preparation.json').write_text(json.dumps(report, indent=2) + '\n', encoding='utf-8')
    print(json.dumps(report))


if __name__ == '__main__':
    main()
