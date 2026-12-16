"""Move inherited tread UVs on Panzer I fenders onto its painted armour island.

python -B scripts/glb-panzer-i-fender-uv.py uncompressed.glb output.glb
The original atlas and camouflage keep their pixels; wheel-side UVs stay intact.
"""
import importlib.util
import sys
from pathlib import Path

import numpy as np

spec = importlib.util.spec_from_file_location('weld', Path(__file__).with_name('glb-weld.py'))
weld = importlib.util.module_from_spec(spec)
spec.loader.exec_module(weld)
skin, pieces = weld.skin, weld.pieces
source, output = map(Path, sys.argv[1:])
g, binary = skin.glb.read(source)
changed = 0
for node in g['nodes']:
    if node.get('name') != 'Material2':
        continue
    for p in g['meshes'][node['mesh']]['primitives']:
        if g['materials'][p['material']]['name'] != 'Pz.Kpfw.I_Ausf.A__LIMITED_to_500px':
            continue
        uv = skin.accessor(g, binary, p['attributes']['TEXCOORD_0'])
        faces = skin.accessor(g, binary, p['indices']).astype(int).reshape(-1, 3)
        center = uv[faces].mean(1)
        pixel = (center % 1) * 256
        positions = skin.accessor(g, binary, p['attributes']['POSITION'])
        centers = positions[faces].mean(1)
        normal = np.cross(positions[faces[:, 1]] - positions[faces[:, 0]],
                          positions[faces[:, 2]] - positions[faces[:, 0]])
        normal /= np.maximum(np.linalg.norm(normal, axis=1, keepdims=True), 1e-12)
        front = (centers[:, 0] < 537) & (np.abs(centers[:, 1] - 40.78) > 23) & \
                (np.abs(normal[:, 1]) < .7) & (pixel[:, 0] > 55) & (pixel[:, 0] < 85) & \
                (pixel[:, 1] > 165) & (pixel[:, 1] < 198)
        selected = (((pixel[:, 0] > 175) & (pixel[:, 0] < 192)) |
                    ((pixel[:, 0] > 240) & (pixel[:, 0] < 256))) & \
                   (((pixel[:, 1] > 0) & (pixel[:, 1] < 114)) |
                    ((pixel[:, 1] > 136) & (pixel[:, 1] < 215)))
        selected |= front
        if not selected.any():
            continue
        expanded_uv = uv[faces].copy()
        for fi in np.flatnonzero(selected):
            local = uv[faces[fi]] - np.floor(center[fi])
            if front[fi]:
                x0, x1, y0, y1 = 55, 85, 165, 198
            else:
                x0, x1 = (175, 192) if pixel[fi, 0] < 192 else (240, 256)
                y0, y1 = (0, 114) if pixel[fi, 1] < 114 else (136, 215)
            # A painted armour island common to both existing catalogue looks.
            # No wheel or tread pixels are repainted or shared by this new UV.
            expanded_uv[fi, :, 0] = (15 + (local[:, 0] * 256 - x0) / (x1 - x0) * 110) / 256
            expanded_uv[fi, :, 1] = (12 + (local[:, 1] * 256 - y0) / (y1 - y0) * 23) / 256
        made = {}
        for name, index in p['attributes'].items():
            old = g['accessors'][index]
            if name == 'TEXCOORD_0':
                data = expanded_uv.reshape(-1, 2).astype(np.float32)
                metadata = {'componentType': 5126, 'type': 'VEC2', 'count': len(data)}
            else:
                values = weld.raw(g, binary, index)
                data = values[faces.ravel()]
                metadata = {k: v for k, v in old.items() if k not in ('bufferView', 'byteOffset')}
                metadata['count'] = len(data)
            binary, made[name] = pieces.appended(g, binary, data.tobytes(), metadata, 34962)
        count = faces.size
        binary, indices = pieces.appended(g, binary, np.arange(count, dtype=np.uint16).tobytes(),
                                          {'componentType': 5123, 'type': 'SCALAR', 'count': count}, 34963)
        p['attributes'], p['indices'] = made, indices
        changed += int(selected.sum())
assert changed, 'no fender UVs selected'
skin.glb.write(output, g, weld.compacted(g, binary))
print('Corrected UVs on', changed, 'fender triangles; textures and geometry retained')
