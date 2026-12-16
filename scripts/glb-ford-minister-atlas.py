"""Prepare / attach generator art on the existing Ford A sedan, preserving motion.

prepare source.glb prepared.glb directory
attach prepared.glb finished.glb drawing.png prompt.txt
"""
import importlib.util
import io
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

spec = importlib.util.spec_from_file_location('atlas', Path(__file__).with_name('glb-tank-art-atlas.py'))
atlas = importlib.util.module_from_spec(spec)
spec.loader.exec_module(atlas)
skin, weld, pieces = atlas.skin, atlas.weld, atlas.pieces
CHARTS = {'hull.top': (0, 0, 512, 256), 'hull.front': (512, 0, 768, 256),
          'hull.rear': (768, 0, 1024, 256), 'hull.left': (0, 256, 512, 512),
          'hull.right': (512, 256, 1024, 512), 'hull.bottom': (0, 512, 512, 768)}


def prepare(source, output, directory):
    atlas.CHARTS = CHARTS
    atlas.group_of = lambda node, material, kind: 'hull' if material['name'] in (
        'Material', 'Material.004', 'Material.017', 'Material.016',
        'Material.014', 'Material.018', 'Material.019') else None
    atlas.prepare(source, output, directory, 'ford')
    g, binary = skin.glb.read(output)
    worlds = skin.worlds(g)
    template = Image.open(directory / 'atlas-template.png')
    draw = ImageDraw.Draw(template)
    # All painted faces share one physical projection. Windows remain separate.
    colors = {'Material_DetailedArmor': (44, 48, 53),
              'Material.004_DetailedArmor': (37, 41, 45),
              'Material.017_DetailedArmor': (61, 65, 67),
              'Material.016_DetailedArmor': (31, 35, 39),
              'Material.014_DetailedArmor': (43, 47, 51),
              'Material.018_DetailedArmor': (108, 113, 113),
              'Material.019_DetailedArmor': (141, 147, 148)}
    for ni, node in enumerate(g['nodes']):
        if 'mesh' not in node:
            continue
        for p in g['meshes'][node['mesh']]['primitives']:
            material = g['materials'][p['material']]
            if material['name'] in colors:
                uv = skin.accessor(g, binary, p['attributes']['TEXCOORD_0']) * 1024
                faces = skin.accessor(g, binary, p['indices']).astype(int).reshape(-1, 3)
                for tri in uv[faces]:
                    draw.polygon([tuple(x) for x in tri], fill=colors[material['name']])
            if node['name'].startswith(('wheel-', 'Wheel_Back_')):
                positions = skin.accessor(g, binary, p['attributes']['POSITION'])
                world = (np.c_[positions, np.ones(len(positions))] @ worlds[ni].T)[:, :3]
                # Each wheel's tyre supplies the centre for both cap and rubber.
                mesh = g['meshes'][node['mesh']]
                tire = next((q for q in mesh['primitives'] if q['material'] == 0), None)
                if node['name'].startswith('Wheel_Back'):
                    other = next(n for n in g['nodes'] if n.get('name') == 'Wheel_Back_Material.024_0')
                    q = g['meshes'][other['mesh']]['primitives'][0]
                    v = skin.accessor(g, binary, q['attributes']['POSITION'])
                    allworld = (np.c_[v, np.ones(len(v))] @ worlds[g['nodes'].index(other)].T)[:, :3]
                elif tire:
                    v = skin.accessor(g, binary, tire['attributes']['POSITION'])
                    allworld = (np.c_[v, np.ones(len(v))] @ worlds[ni].T)[:, :3]
                else:
                    allworld = world
                axes = [0, 1] if node['name'].startswith('Wheel_Back') else [2, 1]
                center = (allworld[:, axes].min(0)+allworld[:, axes].max(0))/2
                radius = np.ptp(allworld[:, axes], axis=0).max()/2
                uv = (world[:, axes]-center)/radius * .105 + [.75, .875]
                uv[:, 1] = 1.75-uv[:, 1]
                binary, index = pieces.appended(g, binary, uv.astype(np.float32).tobytes(),
                    {'componentType': 5126, 'count': len(uv), 'type': 'VEC2'}, 34962)
                p['attributes']['TEXCOORD_0'] = index
                material['name'] = material['name'].removesuffix('_DetailedArmor') + '_DetailedArmor'
                material['pbrMetallicRoughness'].update(baseColorFactor=[1,1,1,1], roughnessFactor=.85)
    draw.ellipse((660, 788, 876, 1004), fill=(40, 42, 43))
    draw.ellipse((695, 823, 841, 969), fill=(110, 113, 114))
    template.save(directory / 'atlas-template.png')
    guide = template.copy()
    d = ImageDraw.Draw(guide)
    for name, rect in CHARTS.items():
        d.rectangle(rect, outline=(200, 170, 90), width=2)
        d.text((rect[0]+8, rect[1]+8), name.upper(), fill=(250, 210, 90), font_size=17)
    d.text((650, 770), 'ALL FIVE WHEELS', fill=(250, 210, 90), font_size=17)
    guide.save(directory / 'atlas-guide.png')
    # Neutral cool glass, silver fittings and warm ivory light lenses.
    for material in g['materials']:
        if material['name'] == 'Material.005':
            material['pbrMetallicRoughness'].update(baseColorFactor=[.09,.14,.18,1],roughnessFactor=.25)
        if material['name'] == 'Material.015':
            material['pbrMetallicRoughness']['baseColorFactor'] = [.8,.76,.58,1]
            material.pop('extensions', None)
            material['emissiveFactor'] = [.18,.16,.09]
    skin.glb.write(output, g, weld.compacted(g, binary))


def attach(source, output, drawing, prompt):
    atlas.attach(source, output, drawing, prompt)
    g, binary = skin.glb.read(output)
    g['asset']['extras']['textureArt']['layout'] = 'six physical body projections and one reused wheel face; geometry and moving nodes preserved'
    skin.glb.write(output, g, binary)


if __name__ == '__main__':
    if sys.argv[1] == 'prepare':
        prepare(*map(Path, sys.argv[2:]))
    else:
        attach(*map(Path, sys.argv[2:]))
