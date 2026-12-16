"""Attach generator-painted crops, preserving UVs, geometry and optional source alpha.

input.glb output.glb drawing.png manifest.json prompt.txt
Manifest: [{image, crop:[x0,y0,x1,y1], size:[w,h], preserveAlpha?:true}].
Crop coordinates are in a normalized 0..1 sheet. No alpha is invented.
"""
import importlib.util
import io
import json
import sys
from pathlib import Path

from PIL import Image
import numpy as np

spec = importlib.util.spec_from_file_location('atlas', Path(__file__).with_name('glb-tank-art-atlas.py'))
atlas = importlib.util.module_from_spec(spec)
spec.loader.exec_module(atlas)


def apply(source, target, drawing, manifest, prompt):
    g, binary = atlas.skin.glb.read(source)
    sheet = Image.open(drawing).convert('RGB')
    jobs = json.loads(manifest.read_text(encoding='utf-8'))
    painted_indices = {job['image'] for job in jobs}
    for job in jobs:
        index = job['image']
        old = g['images'][index]
        view = g['bufferViews'][old['bufferView']]
        start = view.get('byteOffset', 0)
        original = Image.open(io.BytesIO(binary[start:start+view['byteLength']])).convert('RGBA')
        rect = [round(v*sheet.size[i % 2]) for i,v in enumerate(job['crop'])]
        painted = sheet.crop(rect).resize(tuple(job['size']), Image.Resampling.NEAREST)
        for fit in job.get('patchFits', []):
            target_box = fit['target']
            fitted = painted.crop(tuple(fit['source'])).resize(
                (target_box[2]-target_box[0],target_box[3]-target_box[1]), Image.Resampling.NEAREST)
            painted.paste(fitted, tuple(target_box[:2]))
        # Technical registration: resize an already drawn marking to compensate
        # for unequal physical U/V scale. Surrounding art stays unchanged.
        for fit in job.get('markingFits', []):
            box = tuple(fit['box'])
            patch = painted.crop(box).convert('RGBA')
            rgb = np.array(patch)[:, :, :3]
            ink = ((rgb.min(2)>130) | ((rgb[:,:,0]>70)&(rgb[:,:,0]>rgb[:,:,1]*1.35)))
            if not ink.any():
                raise ValueError('No marking in registration box')
            yy, xx = np.mgrid[:patch.height,:patch.width]
            mask = ((xx-(patch.width-1)/2)/(patch.width/2))**2 + ((yy-(patch.height-1)/2)/(patch.height/2))**2 <= 1
            colors, counts = np.unique(rgb[~mask], axis=0, return_counts=True)
            clean = np.broadcast_to(colors[counts.argmax()], rgb.shape).copy()
            painted.paste(Image.fromarray(clean), box[:2])
            patch.putalpha(Image.fromarray(mask.astype('uint8')*255))
            width = round(patch.width * fit['scaleX'])
            resized = patch.resize((width, patch.height), Image.Resampling.NEAREST)
            painted.paste(resized, (box[0]+(patch.width-width)//2, box[1]), resized)
        rgb = np.array(painted.convert('RGB')).astype(int)
        blue_mask = (rgb[:,:,2]-rgb[:,:,0]>20)&(rgb[:,:,2]-rgb[:,:,1]>6)
        if job.get('preserveBlue') and blue_mask.any():
            # Reserve glass colours: a small canopy must not disappear into the
            # much larger green/grey areas during median-cut quantization.
            quantized = np.array(painted.quantize(colors=60,dither=Image.Dither.NONE).convert('RGB'))
            blue = Image.fromarray(rgb[blue_mask].astype('uint8')[None,:,:]).quantize(colors=4,dither=Image.Dither.NONE).convert('RGB')
            quantized[blue_mask] = np.array(blue)[0]
            painted = Image.fromarray(quantized).convert('RGBA')
        else:
            painted = painted.quantize(colors=64, dither=Image.Dither.NONE).convert('RGBA')
        if job.get('preserveAlpha'):
            painted.putalpha(original.getchannel('A').resize(painted.size, Image.Resampling.NEAREST))
        buffer = io.BytesIO()
        painted.save(buffer, 'PNG')
        binary, texture = atlas.append_image(g, binary, buffer.getvalue(), 'Painted_'+str(index))
        g['images'][index] = dict(g['images'][g['textures'][texture]['source']])
    nearest = len(g.setdefault('samplers', []))
    g['samplers'].append({'magFilter':9728,'minFilter':9984,'wrapS':10497,'wrapT':10497})
    for texture in g['textures']:
        index = texture.get('source', texture.get('extensions',{}).get('EXT_texture_webp',{}).get('source'))
        if index in painted_indices:
            texture['sampler'] = nearest
    g.setdefault('asset', {}).setdefault('extras', {})['textureArt'] = {
        'generator': 'image_gen', 'prompt': prompt.read_text(encoding='utf-8'),
        'images': jobs, 'palette': '64 colors per map, no dithering',
        'preserved': 'source geometry, UVs, animation hierarchy and specified source alpha'}
    atlas.skin.glb.write(target, g, atlas.weld.compacted(g, binary))


if __name__ == '__main__':
    apply(*map(Path, sys.argv[1:]))
