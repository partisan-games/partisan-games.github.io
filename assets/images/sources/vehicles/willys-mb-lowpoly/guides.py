"""Clean UV guides for the owner's redrawn lowpoly Willys, without old colour pixels."""
import io
import json
import runpy
import sys
from collections import Counter
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

FOLDER = Path(__file__).resolve().parent
ROOT = FOLDER.parents[4]


def main():
    skin = runpy.run_path(str(ROOT / 'scripts/glb-without-skin.py'))
    gltf, binary = skin['glb'].read(Path(sys.argv[1]))
    edges = [Counter(), Counter()]
    for mesh in gltf['meshes']:
        for p in mesh['primitives']:
            texture = gltf['textures'][gltf['materials'][p['material']]['pbrMetallicRoughness']['baseColorTexture']['index']]
            index = texture.get('source', texture.get('extensions', {}).get('EXT_texture_webp', {}).get('source'))
            uv = skin['accessor'](gltf, binary, p['attributes']['TEXCOORD_0'])
            faces = skin['accessor'](gltf, binary, p['indices']).astype(int).reshape(-1, 3)
            for face in faces:
                points = [tuple(np.round(uv[i], 5)) for i in face]
                for a, b in zip(points, points[1:] + points[:1]):
                    edges[index][tuple(sorted((a, b)))] += 1
    # Eight equally spaced side vertices define the true axle in UV space.
    wheel = gltf['meshes'][gltf['nodes'][17]['mesh']]['primitives'][0]
    uv = skin['accessor'](gltf, binary, wheel['attributes']['TEXCOORD_0'])
    world = skin['worlds'](gltf)
    points = skin['accessor'](gltf, binary, wheel['attributes']['POSITION'])
    points = (np.c_[points, np.ones(len(points))] @ world[17].T)[:, :3]
    faces = skin['accessor'](gltf, binary, wheel['indices']).astype(int).reshape(-1, 3)
    triangles = points[faces]
    normals = np.cross(triangles[:, 1] - triangles[:, 0], triangles[:, 2] - triangles[:, 0])
    disc = np.abs(normals[:, 0]) > np.linalg.norm(normals, axis=1) * .98
    side = np.unique(uv[np.unique(faces[disc])], axis=0)
    coefficients = np.linalg.lstsq(np.c_[2 * side, np.ones(len(side))], np.sum(side ** 2, axis=1), rcond=None)[0]
    center = coefficients[:2]
    radius = float(np.mean(np.linalg.norm(side - center, axis=1)))
    (FOLDER / 'wheel-uv.json').write_text(json.dumps({'center': center.tolist(), 'radius': radius}, indent=2) + '\n', encoding='utf-8')
    for index in range(2):
        image = Image.new('RGB', (1024, 1024), (88, 92, 61))
        draw = ImageDraw.Draw(image)
        if index == 0:
            draw.rectangle((28*8, 1*8, 61*8, 31*8), fill=(65, 78, 78))
            for box in ((64, 1, 94, 26), (64, 37, 94, 60), (108, 14, 127, 52)):
                draw.rectangle(tuple(v * 8 for v in box), fill=(110, 96, 72))
            cx, cy = center * 1024
            r = radius * 1024
            draw.ellipse((cx-r, cy-r, cx+r, cy+r), fill=(29, 30, 27))
            draw.ellipse((cx-r*.61, cy-r*.61, cx+r*.61, cy+r*.61), fill=(88, 92, 61), outline=(128, 131, 92), width=2)
            draw.ellipse((cx-r*.18, cy-r*.18, cx+r*.18, cy+r*.18), fill=(88, 92, 61), outline=(128, 131, 92), width=2)
            draw.rectangle((119*8, 68*8, 126*8, 121*8), fill=(29, 30, 27))
        for (a, b), count in edges[index].items():
            if count == 1:
                draw.line((a[0]*1024, a[1]*1024, b[0]*1024, b[1]*1024), fill=(140, 143, 112), width=1)
        image.save(FOLDER / f'guide-{index}.png')
        entry = gltf['images'][index]
        view = gltf['bufferViews'][entry['bufferView']]
        start = view.get('byteOffset', 0)
        data = binary[start:start + view['byteLength']]
        (FOLDER / f'original-{index}.webp').write_bytes(data)


if __name__ == '__main__':
    main()
