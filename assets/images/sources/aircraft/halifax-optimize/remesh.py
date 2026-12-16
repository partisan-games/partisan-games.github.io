"""Try constrained patch retriangulation on the Halifax, preserving original corners and attribute seams."""
import collections
import copy
import json
import runpy
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[5]
TOOLS = runpy.run_path(str(ROOT / 'scripts/remesh-ab41-lamps.py'))
SKIN, PIECES = TOOLS['SKIN'], TOOLS['PIECES']


def main():
    source, output, report_path = map(Path, sys.argv[sys.argv.index('--') + 1:])
    data, binary = SKIN.glb.read(source)
    original = copy.deepcopy(data)
    reports = []
    for node in data['nodes']:
        if node.get('name') not in ('Body', 'Merged'):
            continue
        for primitive in data['meshes'][node['mesh']]['primitives']:
            material = data['materials'][primitive['material']]
            if material.get('alphaMode') == 'BLEND':
                continue
            attributes = primitive['attributes']
            positions = SKIN.accessor(data, binary, attributes['POSITION'])
            normals = SKIN.accessor(data, binary, attributes['NORMAL'])
            extra = []
            scales = []
            for name, accessor in attributes.items():
                if name.startswith('TEXCOORD_') or name.startswith('COLOR_'):
                    values = SKIN.accessor(data, binary, accessor)
                    extra.append(values)
                    scales.extend([512 if name.startswith('TEXCOORD_') else 255] * values.shape[1])
            values = np.hstack(extra) if extra else np.zeros((len(positions), 1))
            size = np.asarray(scales) if scales else np.ones(1)
            faces = SKIN.accessor(data, binary, primitive['indices']).astype(int).reshape(-1, 3)
            triangles = positions[faces]
            cross = np.cross(triangles[:, 1] - triangles[:, 0], triangles[:, 2] - triangles[:, 0])
            lengths = np.linalg.norm(cross, axis=1)
            directions = cross / np.maximum(lengths[:, None], 1e-20)
            depths = np.einsum('ij,ij->i', directions, triangles.mean(axis=1))
            buckets = collections.defaultdict(list)
            for index, (normal, depth) in enumerate(zip(directions, depths)):
                key = (*np.round(normal * 100).astype(int), round(float(depth) * 500))
                buckets[key].append(index)
            result = []
            for indices in buckets.values():
                patch_faces = faces[indices]
                labels = PIECES.pieces(positions, patch_faces)
                for label in np.unique(labels):
                    patch = patch_faces[labels == label]
                    used, local = np.unique(patch, return_inverse=True)
                    if len(patch) < 6 or len(used) > 1500:
                        result.extend(patch.tolist())
                        continue
                    axis = int(np.argmax(np.abs(directions[indices].mean(axis=0))))
                    projection = [axis, *[i for i in range(3) if i != axis]]
                    projected = positions[used][:, projection]
                    made, report = TOOLS['remesh'](projected, local.reshape(-1, 3),
                        normals[used], values[used], size, 1e-5)
                    result.extend(used[made].tolist())
                    report.update(node=node['name'], material=material['name'],
                                  before=len(patch), after=len(made))
                    reports.append(report)
            made = np.asarray(result, dtype=int)
            if len(made) < len(faces):
                binary = PIECES.with_indices(data, binary, primitive, made)
                print(material['name'], len(faces), '->', len(made), flush=True)
    assert data['nodes'] == original['nodes'] and data['materials'] == original['materials']
    before = sum(original['accessors'][p['indices']]['count'] // 3 for m in original['meshes'] for p in m['primitives'])
    after = sum(data['accessors'][p['indices']]['count'] // 3 for m in data['meshes'] for p in m['primitives'])
    SKIN.glb.write(output, data, binary)
    report = {'method': 'Constrained retriangulation of connected planar patches',
              'before': before, 'after': after, 'saved': before - after, 'patches': reports}
    report_path.write_text(json.dumps(report, indent=2) + '\n', encoding='utf8')
    print(before, '->', after, collections.Counter(p.get('kept', 'retriangulated') for p in reports))


if __name__ == '__main__':
    main()
