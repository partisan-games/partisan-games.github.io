"""Prepare the existing Sd.Kfz.233 hull for generator paint; retain wheel art.

prepare source.glb prepared.glb directory
attach prepared.glb finished.glb drawing.png prompt.txt
"""
import importlib.util
import sys
import copy
import io
from pathlib import Path
import numpy as np
from PIL import Image

spec = importlib.util.spec_from_file_location('ford', Path(__file__).with_name('glb-ford-minister-atlas.py'))
ford = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ford)
atlas = ford.atlas


if __name__ == '__main__':
    if sys.argv[1] == 'prepare':
        atlas.CHARTS = ford.CHARTS
        atlas.group_of = lambda n,m,k: 'hull' if n.get('name') == 'hull' and m['name'] == 'paint' else None
        atlas.prepare(*map(Path, sys.argv[2:]), 'sdkfz233')
        path = Path(sys.argv[3])
        g,b = atlas.skin.glb.read(path)
        for m in g['materials']:
            if m['name'] == 'tyre':
                m['pbrMetallicRoughness']['baseColorFactor'] = [1,1,1,1]
        atlas.skin.glb.write(path,g,b)
    else:
        atlas.attach(*map(Path, sys.argv[2:6]))
        output, wheel_sheet = Path(sys.argv[3]), Path(sys.argv[6]) if len(sys.argv)>6 else None
        if wheel_sheet:
            g,b = atlas.skin.glb.read(output)
            # Reuse accepted generator-drawn steering-wheel details from 251.
            wheel = Image.open(wheel_sheet).convert('RGB')
            width,height = wheel.size
            wheel = wheel.crop((round(width*2/3),round(height*2/3),width,height)).resize((256,256),Image.Resampling.NEAREST)
            wheel = wheel.quantize(colors=64,dither=Image.Dither.NONE).convert('RGB')
            buf=io.BytesIO();wheel.save(buf,'PNG')
            b,tex=atlas.append_image(g,b,buf.getvalue(),'ReusedEightRadWheelFace')
            mat=len(g['materials']);g['materials'].append({'name':'DetailedWheelFace','doubleSided':True,
                'extras':{'bare':[.12,.13,.14]},'pbrMetallicRoughness':{'baseColorTexture':{'index':tex},'metallicFactor':0,'roughnessFactor':.9}})
            worlds=atlas.skin.worlds(g)
            for ni,n in enumerate(g['nodes']):
                if 'mesh' not in n:continue
                primitives=g['meshes'][n['mesh']]['primitives']
                for p in list(primitives):
                    if not g['materials'][p['material']]['name'].startswith('paint'):continue
                    v=atlas.skin.accessor(g,b,p['attributes']['POSITION'])
                    world=(np.c_[v,np.ones(len(v))]@worlds[ni].T)[:,:3]
                    faces=atlas.skin.accessor(g,b,p['indices']).astype(int).reshape(-1,3)
                    if n['name']=='hull':
                        chosen=np.all((world[faces,2]>114)&(world[faces,1]>32)&(world[faces,1]<55),axis=1)
                        axes=[0,1]
                    elif n['name'].startswith('wheel-'):
                        chosen=np.ones(len(faces),bool);axes=[2,1]
                    else:continue
                    if not chosen.any():continue
                    painted=copy.deepcopy(p);painted['material']=mat
                    points=world[np.unique(faces[chosen])][:,axes]
                    center=(points.min(0)+points.max(0))/2
                    span=np.ptp(points,axis=0).max()
                    uv=(world[:,axes]-center)/span*.94+.5;uv[:,1]=1-uv[:,1]
                    b,index=atlas.pieces.appended(g,b,uv.astype(np.float32).tobytes(),{'componentType':5126,'count':len(uv),'type':'VEC2'},34962)
                    painted['attributes']['TEXCOORD_0']=index
                    b=atlas.pieces.with_indices(g,b,painted,faces[chosen])
                    if chosen.all():primitives[primitives.index(p)]=painted
                    else:
                        b=atlas.pieces.with_indices(g,b,p,faces[~chosen]);primitives.append(painted)
            g['asset']['extras']['textureArt']['wheelReuse']='generator-painted Sd.Kfz.251 front-wheel face, shared by eight rims and spare; original tyres preserved'
            atlas.skin.glb.write(output,g,atlas.weld.compacted(g,b))
