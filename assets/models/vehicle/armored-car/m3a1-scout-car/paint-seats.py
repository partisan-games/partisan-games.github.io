"""Colour only the existing Scout Car upholstery, preserving every triangle.

python -B assets/models/vehicle/armored-car/m3a1-scout-car/paint-seats.py [input.glb] [output.glb]
The boxes follow the original print's cushion and backrest boundaries.
Metal pedestals, floor, frames and moving wheels retain their materials.
"""
import copy
import hashlib
import json
import runpy
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np

FOLDER = Path(__file__).resolve().parent
ROOT = FOLDER.parents[4]
BOXES = [
    ('front-left-cushion', [-6.35, 8.68, -2.3], [-.55, 9.25, 2.3]),
    ('front-right-cushion', [.4, 8.68, -2.3], [6.5, 9.25, 2.3]),
    ('front-left-back', [-6.35, 9., 2.15], [-.55, 13.94, 3.2]),
    ('front-right-back', [.4, 9., 2.15], [6.5, 13.94, 3.2]),
    ('rear-first-cushion', [-3.75, 9.63, 3.9], [3.75, 10.86, 8.9]),
    ('rear-first-back', [-.6, 9.63, 4.2], [.6, 15.52, 8.95]),
    ('rear-middle-cushion', [-4.5, 9.63, 11.86], [4.38, 10.55, 15.9]),
    ('rear-middle-back', [-4.5, 9.63, 10.08], [4.38, 13.94, 11.95]),
    ('rear-last-cushion', [-3.75, 9.63, 19.54], [3.75, 10.86, 23.85]),
    ('rear-last-back', [-.6, 9.63, 19.1], [.6, 15.52, 23.9]),
]


def main():
    source = Path(sys.argv[1]) if len(sys.argv) > 1 else FOLDER / 'model.glb'
    target = Path(sys.argv[2]) if len(sys.argv) > 2 else source
    source_hash = hashlib.sha256(source.read_bytes()).hexdigest()
    weld = runpy.run_path(str(ROOT / 'scripts/glb-weld.py'))
    skin, pieces = weld['skin'], weld['pieces']
    paint = runpy.run_path(str(ROOT / 'scripts/paint-vehicles.py'))
    rgb = [round(v * 255) for v in paint['SCOUT_SEAT_LEATHER']]
    with tempfile.TemporaryDirectory(prefix='scout-upholstery-') as temporary:
        work = Path(temporary) / 'model.glb'
        work.write_bytes(source.read_bytes())
        subprocess.run(['node', str(ROOT / 'scripts/glb-draco.mjs'), '--undo', str(work)], cwd=ROOT, check=True)
        gltf, binary = skin.glb.read(work)
        nodes = copy.deepcopy(gltf['nodes'])
        before = sum(gltf['accessors'][p['indices']]['count'] // 3 for m in gltf['meshes'] for p in m['primitives'])
        existing = next((i for i, m in enumerate(gltf['materials']) if m.get('name') == 'seat-leather'), None)
        material = {'name': 'seat-leather', 'doubleSided': True,
                    'pbrMetallicRoughness': {'baseColorFactor': paint['linear'](paint['SCOUT_SEAT_LEATHER']) + [1],
                                           'roughnessFactor': .85, 'metallicFactor': 0}}
        if existing is None:
            existing = len(gltf['materials'])
            gltf['materials'].append(material)
        else:
            gltf['materials'][existing] = material
        selected = {name: 0 for name, _, _ in BOXES}
        for node in gltf['nodes']:
            if node.get('name') != 'hull' or 'mesh' not in node:
                continue
            mesh = gltf['meshes'][node['mesh']]
            added = []
            for primitive in mesh['primitives']:
                if gltf['materials'][primitive['material']]['name'] != 'paint':
                    continue
                positions = skin.accessor(gltf, binary, primitive['attributes']['POSITION'])
                faces = skin.accessor(gltf, binary, primitive['indices']).astype(int).reshape(-1, 3)
                triangle = positions[faces]
                leather = np.zeros(len(faces), dtype=bool)
                for name, low, high in BOXES:
                    inside = np.all((triangle >= np.array(low) - .003) & (triangle <= np.array(high) + .003), axis=(1, 2))
                    # The slender divider between paired rear seats stays metal.
                    if name.startswith('rear-') and name.endswith('cushion'):
                        centre_x = triangle[:, :, 0].mean(axis=1)
                        inside &= (centre_x < -.15) | (centre_x > .3)
                    selected[name] += int(inside.sum())
                    leather |= inside
                if not leather.any():
                    continue
                made = copy.deepcopy(primitive)
                made['material'] = existing
                for part, triangles in ((primitive, faces[~leather]), (made, faces[leather])):
                    binary, part['indices'] = pieces.appended(gltf, binary, triangles.astype(np.uint32).tobytes(),
                        {'componentType': 5125, 'count': triangles.size, 'type': 'SCALAR'}, 34963)
                added.append(made)
            mesh['primitives'].extend(added)
        after = sum(gltf['accessors'][p['indices']]['count'] // 3 for m in gltf['meshes'] for p in m['primitives'])
        assert before == after and gltf['nodes'] == nodes
        binary = weld['compacted'](gltf, binary)
        skin.glb.write(work, gltf, binary)
        subprocess.run(['node', str(ROOT / 'scripts/glb-draco.mjs'), str(work)], cwd=ROOT, check=True)
        if target.resolve() == source.resolve():
            assert hashlib.sha256(source.read_bytes()).hexdigest() == source_hash, 'model changed during preparation'
        target.write_bytes(work.read_bytes())
        print(json.dumps({'sourceSha256': source_hash, 'outputSha256': hashlib.sha256(target.read_bytes()).hexdigest(),
                          'triangles': after, 'leatherSrgb': rgb, 'selectedByBox': selected}))


if __name__ == '__main__':
    main()
