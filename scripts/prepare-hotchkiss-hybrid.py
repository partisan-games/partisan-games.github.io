"""Combine H35's accepted pixel paint with its generator-painted hardware, on the same UVs.

python -B scripts/prepare-hotchkiss-hybrid.py assets/models/tank/hotchkiss-h35
"""
import hashlib
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image


def prepare(directory):
    guide = Image.open(directory/'uv-guide.png').convert('RGB')
    outputs = {}
    for index, name in enumerate(('body', 'running-gear', 'turret')):
        detail = Image.open(directory/('detail-'+name+'.webp')).convert('RGB').resize((256, 256), Image.Resampling.NEAREST)
        pixel = Image.open(directory/('dunkelgrau-'+name+'.webp')).convert('RGB').resize((256, 256), Image.Resampling.NEAREST)
        combined = Image.blend(detail, pixel, .3)
        width, height = guide.size
        panel = guide.crop((round(index*width/3), 0, round((index+1)*width/3), height)).resize((256, 256), Image.Resampling.NEAREST)
        mask = np.array(panel).min(2) < 235
        palette = Image.fromarray(np.array(combined)[mask][None, :, :]).quantize(colors=32, dither=Image.Dither.NONE)
        combined = combined.quantize(palette=palette, dither=Image.Dither.NONE).convert('RGB')
        path = directory/('hybrid-'+name+'.webp')
        combined.save(path, 'WEBP', lossless=True, exact=True, method=6)
        outputs[name] = {'file': path.name, 'bytes': path.stat().st_size, 'sha256': hashlib.sha256(path.read_bytes()).hexdigest()}
    metadata = {
        'inputs': ['detail-body.webp', 'detail-running-gear.webp', 'detail-turret.webp',
                   'dunkelgrau-body.webp', 'dunkelgrau-running-gear.webp', 'dunkelgrau-turret.webp'],
        'preparation': '../../../../scripts/prepare-hotchkiss-hybrid.py',
        'style': '70% painted hardware and edges, 30% existing pixel-art paint; nearest resampling; 32 colors from used UVs; no dithering',
        'size': [256, 256], 'outputs': outputs,
        'cost': {'triangles': 4912, 'modelDraws': 8, 'rollingWheels': 4, 'wheelDraws': 2,
                 'newAlbedoBytes': sum(record['bytes'] for record in outputs.values())},
        'registration': 'accepted combination is the default Pixel art; detailed and original looks remain available; prior pixel look is removed',
    }
    (directory/'hybrid-art.json').write_text(json.dumps(metadata, indent=2)+'\n', encoding='utf-8')
    print(json.dumps({name: record['bytes'] for name, record in outputs.items()}))


if __name__ == '__main__':
    prepare(Path(sys.argv[1]))
