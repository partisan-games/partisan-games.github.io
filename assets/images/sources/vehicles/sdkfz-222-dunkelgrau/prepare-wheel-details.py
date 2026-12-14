"""Register the drawn wheel details and replace that image in the current GLB.

Run from the project root with python -B followed by this file's path.
The saved baseline protects the tread and the separate hardware islands.
"""

import copy
import io
import runpy
from pathlib import Path

import numpy as np
from PIL import Image


SOURCE = Path(__file__).resolve().parent
ROOT = SOURCE.parents[4]
MODEL = ROOT / 'assets/models/vehicle/armored-car/sdkfz-222/german-dunkelgrau.glb'


def main():
    prepare = runpy.run_path(str(SOURCE / 'prepare.py'))
    tools = prepare['TOOLS']
    baseline = np.array(Image.open(SOURCE / 'wheels-before-details.webp').convert('RGB'))
    registered = prepare['registered']('wheels', prepare['WHEELS'])
    drawn = np.array(Image.open(io.BytesIO(registered)).convert('RGB'))
    y, x = np.indices(baseline.shape[:2])
    centre_x, centre_y = prepare['WHEEL_CENTRE']
    radius = np.hypot(x - centre_x, y - centre_y)
    ring = radius <= 136
    final = baseline.copy()
    final[ring] = drawn[ring]
    stored = io.BytesIO()
    Image.fromarray(final).save(stored, 'WEBP', lossless=True, exact=True, method=6)
    image = stored.getvalue()

    gltf, binary = tools['read_glb'](MODEL.read_bytes())
    before = copy.deepcopy(gltf)
    material = next(m for m in gltf['materials'] if m['name'] == 'Wheels1Mtl')
    source = tools['source'](gltf, material)
    rubber = next(m for m in gltf['materials'] if m['name'] == 'tyre')
    assert tools['source'](gltf, rubber) == source
    view_index = gltf['images'][source]['bufferView']
    rebuilt = tools['with_pictures'](gltf, binary, {view_index: lambda old: image})

    for key in before.keys() - {'buffers', 'bufferViews'}:
        assert before[key] == gltf[key], key
    for index, (old, new) in enumerate(zip(before['bufferViews'], gltf['bufferViews'], strict=True)):
        if index == view_index:
            continue
        old_start, new_start = old.get('byteOffset', 0), new.get('byteOffset', 0)
        assert binary[old_start:old_start + old['byteLength']] == rebuilt[new_start:new_start + new['byteLength']], index

    temporary = MODEL.with_suffix('.wheel-details.glb')
    tools['write_glb'](temporary, gltf, rebuilt)
    temporary.replace(MODEL)
    (SOURCE / 'wheels.webp').write_bytes(image)
    changed = np.any(final != baseline, axis=2)
    assert not changed[~ring].any()
    print('Wheel detail pixels:', int(changed.sum()))
    print('Other atlas regions and all other model buffer views preserved.')


if __name__ == '__main__':
    main()
