"""Prepare three generator-painted H35 maps on its existing UV layout, preserving the original look.

python -B scripts/prepare-hotchkiss-detail.py painting.png output-directory
The retained detail-source.webp can be passed again to reproduce the runtime maps.
"""
import hashlib
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image


def prepare(source, directory):
    painting = Image.open(source).convert('RGB')
    guide = Image.open(directory/'uv-guide.png').convert('RGB')
    names = ('body', 'running-gear', 'turret')
    outputs = {}
    for index, name in enumerate(names):
        width, height = painting.size
        painted = painting.crop((round(width*index/3), 0, round(width*(index+1)/3), height))
        painted = painted.resize((512, 512), Image.Resampling.NEAREST)
        uw, uh = guide.size
        template = guide.crop((round(uw*index/3), 0, round(uw*(index+1)/3), uh))
        template = template.resize((512, 512), Image.Resampling.NEAREST)
        used = np.array(template).min(2) < 235
        samples = np.array(painted)[used]
        palette = Image.fromarray(samples[None, :, :]).quantize(colors=64, dither=Image.Dither.NONE)
        painted = painted.quantize(palette=palette, dither=Image.Dither.NONE).convert('RGB')
        path = directory/('detail-'+name+'.webp')
        painted.save(path, 'WEBP', lossless=True, exact=True, method=6)
        outputs[name] = {'file': path.name, 'size': list(painted.size), 'bytes': path.stat().st_size,
                         'sha256': hashlib.sha256(path.read_bytes()).hexdigest()}
    retained = directory/'detail-source.webp'
    if source.resolve() != retained.resolve():
        painting.save(retained, 'WEBP', lossless=True, exact=True, method=6)
    metadata = {
        'generator': 'image_gen.imagegen', 'source': retained.name, 'prompt': 'detail-prompt.txt',
        'uvGuide': 'uv-guide.png', 'panelOrder': list(names), 'palette': '64 colors per map, sampled from used UV islands; no dithering',
        'preserved': 'texture preparation preserves GLB, positions, normals, UVs, node hierarchy, AO, tracks and separate markings',
        'identity': 'existing German-service Dunkelgrau; no new insignia, tactical number or unit attribution',
        'historicalReference': '../../../../docs/references/ww2-yu/oznake-tenkova/README.md',
        'sourceAssembly': 'second generator pass hull panel; first pass running gear and turret panels, same pixel registration',
        'cost': {'triangles': 4912, 'modelDraws': 8, 'textureAddedGeometry': 0, 'textureAddedDraws': 0,
                 'newAlbedoBytes': sum(item['bytes'] for item in outputs.values()),
                 'texturePreparationModifiesGlb': False, 'newMapsSharedByAllCopiesOfThisLook': True},
        'outputs': outputs,
    }
    (directory/'detail-art.json').write_text(json.dumps(metadata, indent=2, ensure_ascii=False)+'\n', encoding='utf-8')
    print(json.dumps({name: data['bytes'] for name, data in outputs.items()}))


if __name__ == '__main__':
    prepare(*map(Path, sys.argv[1:]))
