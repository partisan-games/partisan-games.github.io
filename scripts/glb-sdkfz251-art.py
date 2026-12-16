"""Attach the generator's 3x3 sheet to existing Sd.Kfz.251 UVs.

input.glb output.glb sheet.png prompt.txt; no mesh changes.
"""
import importlib.util
import io
import sys
from pathlib import Path

from PIL import Image

spec = importlib.util.spec_from_file_location('atlas', Path(__file__).with_name('glb-tank-art-atlas.py'))
atlas = importlib.util.module_from_spec(spec)
spec.loader.exec_module(atlas)


def apply(source, target, drawing, prompt):
    g, binary = atlas.skin.glb.read(source)
    sheet = Image.open(drawing).convert('RGB').resize((1024,1024), Image.Resampling.NEAREST)
    for tile, image_index in enumerate([1,2,3,4,5,6,7,8,10]):
        x, y = tile % 3 * 341, tile // 3 * 341
        image = sheet.crop((x,y,x+340,y+340)).resize((256,256), Image.Resampling.NEAREST)
        image = image.quantize(colors=64, dither=Image.Dither.NONE).convert('RGB')
        buffer = io.BytesIO()
        image.save(buffer, 'PNG')
        binary, texture = atlas.append_image(g, binary, buffer.getvalue(), 'DrawnSdkfz251_'+str(tile))
        g['images'][image_index] = dict(g['images'][g['textures'][texture]['source']])
    for material in g['materials']:
        material.pop('extensions', None)
        material['pbrMetallicRoughness'].update(roughnessFactor=.9, metallicFactor=0)
        if material['name'] != 'belt':
            material['pbrMetallicRoughness']['baseColorFactor'] = [1,1,1,1]
    g.setdefault('asset', {}).setdefault('extras', {})['textureArt'] = {
        'generator': 'image_gen', 'prompt': prompt.read_text(encoding='utf-8'),
        'layout': 'nine 256px/64-colour maps cropped from a labelled sheet; original UVs preserved'}
    atlas.skin.glb.write(target, g, atlas.weld.compacted(g, binary))


if __name__ == '__main__':
    apply(*map(Path, sys.argv[1:]))
