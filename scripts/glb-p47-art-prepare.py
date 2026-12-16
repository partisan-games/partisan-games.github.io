"""Remove P-47's static propeller disk and recover the old insignia positions.

source.glb prepared.glb marks.json; uncompressed inputs.
"""
import importlib.util
import json
import sys
from pathlib import Path
import numpy as np

spec=importlib.util.spec_from_file_location('weld',Path(__file__).with_name('glb-weld.py'))
weld=importlib.util.module_from_spec(spec);spec.loader.exec_module(weld)
skin=weld.skin


def prepare(source,target,mark_file):
    g,b=skin.glb.read(source);world=skin.worlds(g);marks=[];removed=0
    for ni,n in enumerate(g['nodes']):
        if 'mesh' not in n:continue
        primitives=g['meshes'][n['mesh']]['primitives']
        for p in list(primitives):
            if g['materials'][p['material']]['name']=='Translucent_Glass_Gray':
                v=skin.accessor(g,b,p['attributes']['POSITION'])
                # The translucent primitive is entirely the planar front disk.
                assert np.ptp(v,axis=0).min()<1e-5
                removed+=g['accessors'][p['indices']]['count']//3
                primitives.remove(p)
        for p in primitives:
            uv=skin.accessor(g,b,p['attributes']['TEXCOORD_0'])
            v=skin.accessor(g,b,p['attributes']['POSITION']);v=(np.c_[v,np.ones(len(v))]@world[ni].T)[:,:3]
            faces=skin.accessor(g,b,p['indices']).astype(int).reshape(-1,3)
            for cx,cy,width in [(31,64,14),(82.5,95.5,24)]:
                for t in faces:
                    u=uv[t];m=(u[1:]-u[0]).T
                    if abs(np.linalg.det(m))<1e-8:continue
                    q=np.linalg.solve(m,np.array([cx/128,cy/128])-u[0])
                    if min(q)<0 or q.sum()>1:continue
                    tri=v[t];j=(tri[1:]-tri[0]).T@np.linalg.inv(m)
                    normal=np.cross(tri[1]-tri[0],tri[2]-tri[0]);normal/=np.linalg.norm(normal)
                    pos=tri[0]+(tri[1:]-tri[0]).T@q
                    size=float(np.linalg.norm(j[:,0])*width/128)
                    marks.append({'mark':'star-and-bars','at':np.round(pos,5).tolist(),
                        'normal':np.round(normal,5).tolist(),'up':[-1,0,0] if abs(normal[1])>.9 else [0,1,0],
                        'width':size,'height':size/2,'acrossMaterials':True})
    assert removed==52 and len(marks)==4
    g.setdefault('asset',{}).setdefault('extras',{})['propellerArt']={'removedStaticDiskTriangles':removed,'preserved':'runtime drawn four-blade propeller'}
    skin.glb.write(target,g,weld.compacted(g,b))
    mark_file.write_text(json.dumps(marks,indent=2),encoding='utf-8')


if __name__=='__main__':prepare(*map(Path,sys.argv[1:]))
