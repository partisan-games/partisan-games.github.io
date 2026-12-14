"""Recolour only Willys MB upholstery pixels; preserve mesh and every other pixel."""
import hashlib
import io
import json
import runpy
import subprocess
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

FOLDER = Path(__file__).resolve().parent
ROOT = FOLDER.parents[4]
MODEL = ROOT / 'assets/models/vehicle/car/willys-mb/model.glb'
BOXES = [
    ([-.55, .63, -.58], [-.075, 1.11, .065]),
    ([.075, .63, -.58], [.55, 1.11, .065]),
    ([-.395, .75, -1.425], [.395, 1.235, -.71]),
]


def main():
    paint = runpy.run_path(str(ROOT / 'scripts/paint-vehicles.py'))
    skin = runpy.run_path(str(ROOT / 'scripts/glb-without-skin.py'))
    pieces = runpy.run_path(str(ROOT / 'scripts/glb-without-pieces.py'))
    source_bytes = MODEL.read_bytes()
    gltf, binary = paint['read_glb'](source_bytes)
    image = gltf['images'][0]
    view = gltf['bufferViews'][image['bufferView']]
    start = view.get('byteOffset', 0)
    baseline = FOLDER / 'original.webp'
    if not baseline.exists():
        baseline.write_bytes(binary[start:start + view['byteLength']])
    original = Image.open(baseline).convert('RGB')
    selected = Image.new('1', original.size)
    other = Image.new('1', original.size)
    draws = [ImageDraw.Draw(other), ImageDraw.Draw(selected)]
    part_count = triangle_count = 0
    with tempfile.TemporaryDirectory(prefix='willys-seat-uv-') as temporary:
        decoded = Path(temporary) / 'model.glb'
        decoded.write_bytes(source_bytes)
        subprocess.run(['node', str(ROOT / 'scripts/glb-draco.mjs'), '--undo', str(decoded)], cwd=ROOT, check=True)
        g, raw = skin['glb'].read(decoded)
        world = skin['worlds'](g)
        for i, node in enumerate(g['nodes']):
            if 'mesh' not in node:
                continue
            for primitive in g['meshes'][node['mesh']]['primitives']:
                if primitive['material'] != 0:
                    continue
                positions = skin['accessor'](g, raw, primitive['attributes']['POSITION'])
                positions = (np.c_[positions, np.ones(len(positions))] @ world[i].T)[:, :3]
                uv = skin['accessor'](g, raw, primitive['attributes']['TEXCOORD_0'])
                faces = skin['accessor'](g, raw, primitive['indices']).astype(int).reshape(-1, 3)
                labels = pieces['pieces'](positions, faces)
                chosen = np.zeros(len(faces), dtype=bool)
                for label in np.unique(labels):
                    belongs = labels == label
                    points = positions[faces[belongs].ravel()]
                    if any(np.all(points >= low) and np.all(points <= high) for low, high in BOXES):
                        chosen |= belongs
                        part_count += 1
                triangle_count += int(chosen.sum())
                for face, yes in zip(faces, chosen):
                    draws[int(yes)].polygon([tuple(p * original.size) for p in uv[face]], fill=1)
    assert part_count == 6, part_count
    mask = np.array(selected, dtype=bool) & ~np.array(other, dtype=bool)
    assert mask.sum() > 1000
    selected.save(FOLDER / 'seat-uv-mask.png')
    pixels = np.array(original)
    luminance = pixels.astype(float) @ np.array([.2126, .7152, .0722])
    relative = np.clip(luminance / np.median(luminance[mask]), .45, 1.5)
    leather = np.array(paint['SCOUT_SEAT_LEATHER']) * 255
    pixels[mask] = np.clip(np.rint(relative[mask, None] * leather), 0, 255).astype(np.uint8)
    assert np.array_equal(pixels[~mask], np.asarray(original)[~mask])
    output = Image.fromarray(pixels)
    output.save(FOLDER / 'seats.webp', lossless=True, method=6)
    stored = (FOLDER / 'seats.webp').read_bytes()
    rebuilt = paint['with_pictures'](gltf, binary, {image['bufferView']: lambda old: stored})
    image['mimeType'] = 'image/webp'
    paint['write_glb'](MODEL, gltf, rebuilt)
    report = {'method': 'UV-local colour change on six upholstery components, preserving original shading and all pixels outside their masks.',
              'reference': '../willys-seat-leather/palette.png', 'leatherSrgb': leather.astype(int).tolist(),
              'selectedComponents': part_count, 'selectedTriangles': triangle_count, 'changedPixels': int(mask.sum()),
              'geometry': 'Original compressed geometry payloads, UV coordinates, nodes, materials and indices are retained.',
              'sourceSha256': hashlib.sha256(source_bytes).hexdigest(),
              'outputSha256': hashlib.sha256(MODEL.read_bytes()).hexdigest()}
    (FOLDER / 'preparation.json').write_text(json.dumps(report, indent=2) + '\n', encoding='utf-8')
    print(json.dumps(report))


if __name__ == '__main__':
    main()
