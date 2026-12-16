"""Attach Fw190 art and keep actual canopy distinct from rectangular engine vents.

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
    g,b=atlas.skin.glb.read(target)
    glass=len(g['materials']);g['materials'].append({'name':'CanopyBlue','doubleSided':True,
        'pbrMetallicRoughness':{'baseColorFactor':[.07,.14,.21,1],'roughnessFactor':.3,'metallicFactor':0}})
    vents=len(g['materials']);g['materials'].append({'name':'EngineVents','doubleSided':True,
        'pbrMetallicRoughness':{'baseColorFactor':[.02,.025,.025,1],'roughnessFactor':.85,'metallicFactor':0}})
    for n in g['nodes']:
        if 'mesh'not in n:continue
        primitives=g['meshes'][n['mesh']]['primitives']
        for p in list(primitives):
            if n['name']=='Circle.001_0':p['material']=glass;continue
            if n['name']!='Plane.002_0':continue
            uv=atlas.skin.accessor(g,b,p['attributes']['TEXCOORD_0'])*512
            faces=atlas.skin.accessor(g,b,p['indices']).astype(int).reshape(-1,3)
            center=uv[faces].mean(1)
            chosen=(center[:,0]>=133)&(center[:,0]<=164)&(((center[:,1]>=325)&(center[:,1]<=349))|((center[:,1]>=419)&(center[:,1]<=445)))
            if not chosen.any():continue
            part=copy.deepcopy(p);part['material']=vents
            b=atlas.pieces.with_indices(g,b,part,faces[chosen]);primitives.append(part)
            b=atlas.pieces.with_indices(g,b,p,faces[~chosen])
    g['asset']['extras']['textureArt']['materialFit']='actual canopy Circle.001_0 is cool blue; side rectangles are engine vents, not windows'
    atlas.skin.glb.write(target,g,atlas.weld.compacted(g,b))


if __name__=='__main__':apply(*map(Path,sys.argv[1:]))
