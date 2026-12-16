"""Attach E3 art and separate glazing from shared black hardware UV pixels.

source.glb target.glb drawing.png manifest.json prompt.txt
"""
import importlib.util
import copy
import sys
from pathlib import Path
import numpy as np

spec=importlib.util.spec_from_file_location('paint',Path(__file__).with_name('glb-attach-painted-images.py'))
paint=importlib.util.module_from_spec(spec);spec.loader.exec_module(paint)
atlas=paint.atlas


def apply(source,target,drawing,manifest,prompt):
    paint.apply(source,target,drawing,manifest,prompt)
    g,b=atlas.skin.glb.read(target);worlds=atlas.skin.worlds(g)
    glass=len(g['materials']);g['materials'].append({'name':'CanopyBlue','doubleSided':True,
        'pbrMetallicRoughness':{'baseColorFactor':[.07,.14,.21,1],'roughnessFactor':.3,'metallicFactor':0}})
    selected=0
    for ni,n in enumerate(g['nodes']):
        if 'mesh'not in n:continue
        primitives=g['meshes'][n['mesh']]['primitives']
        for p in list(primitives):
            uv=atlas.skin.accessor(g,b,p['attributes']['TEXCOORD_0'])*512
            v=atlas.skin.accessor(g,b,p['attributes']['POSITION']);v=(np.c_[v,np.ones(len(v))]@worlds[ni].T)[:,:3]
            faces=atlas.skin.accessor(g,b,p['indices']).astype(int).reshape(-1,3)
            center=uv[faces].mean(1);pos=v[faces].mean(1)
            chosen=(center[:,0]>=403)&(center[:,0]<=475)&(center[:,1]>=266)&(center[:,1]<=303)&(pos[:,1]>.30)&(np.abs(pos[:,2])<.5)
            if not chosen.any():continue
            selected+=int(chosen.sum());part=copy.deepcopy(p);part['material']=glass
            b=atlas.pieces.with_indices(g,b,part,faces[chosen]);primitives.append(part)
            b=atlas.pieces.with_indices(g,b,p,faces[~chosen])
    assert selected>0
    g['asset']['extras']['textureArt']['materialFit']='canopy faces selected in shared black UV field by physical position, preserving dark wheels and propeller'
    atlas.skin.glb.write(target,g,atlas.weld.compacted(g,b));print(selected,'glazing triangles retained with blue material')


if __name__=='__main__':apply(*map(Path,sys.argv[1:]))
