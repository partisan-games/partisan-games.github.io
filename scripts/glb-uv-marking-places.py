"""Recover decal places from source UV badge centres without altering the mesh.

source.glb jobs.json places.json
Jobs: [{center:[pixelX,pixelY],size:[pixelW,pixelH],atlas:[w,h],mark}].
"""
import importlib.util
import json
import sys
from pathlib import Path
import numpy as np

spec=importlib.util.spec_from_file_location('weld',Path(__file__).with_name('glb-weld.py'))
weld=importlib.util.module_from_spec(spec);spec.loader.exec_module(weld)
skin=weld.skin


def prepare(source,jobs_file,target):
    g,b=skin.glb.read(source);world=skin.worlds(g);marks=[]
    jobs=json.loads(jobs_file.read_text(encoding='utf-8'))
    for ni,n in enumerate(g['nodes']):
        if 'mesh'not in n:continue
        for p in g['meshes'][n['mesh']]['primitives']:
            if 'TEXCOORD_0'not in p['attributes']:continue
            uv=skin.accessor(g,b,p['attributes']['TEXCOORD_0'])
            v=skin.accessor(g,b,p['attributes']['POSITION']);v=(np.c_[v,np.ones(len(v))]@world[ni].T)[:,:3]
            faces=skin.accessor(g,b,p['indices']).astype(int).reshape(-1,3)
            for job in jobs:
                for t in faces:
                    u=uv[t];m=(u[1:]-u[0]).T
                    if abs(np.linalg.det(m))<1e-8:continue
                    q=np.linalg.solve(m,np.array(job['center'])/job['atlas']-u[0])
                    if min(q)<-1e-7 or q.sum()>1+1e-7:continue
                    tri=v[t];j=(tri[1:]-tri[0]).T@np.linalg.inv(m)
                    normal=np.cross(tri[1]-tri[0],tri[2]-tri[0]);normal/=np.linalg.norm(normal)
                    pos=tri[0]+(tri[1:]-tri[0]).T@q
                    if any(np.linalg.norm(np.array(old['at'])-pos)<1e-5 and np.dot(old['normal'],normal)>.99 for old in marks):continue
                    marks.append({'mark':job['mark'],'at':np.round(pos,6).tolist(),
                        'normal':np.round(normal,6).tolist(),'up':job.get('up',[0,0,1] if abs(normal[1])>.7 else [0,1,0]),
                        'width':float(np.linalg.norm(j[:,0])*job['size'][0]/job['atlas'][0]),
                        'height':float(np.linalg.norm(j[:,1])*job['size'][1]/job['atlas'][1]),'acrossMaterials':True})
    assert marks
    target.write_text(json.dumps(marks,indent=2),encoding='utf-8');print(len(marks),'UV badge places recovered')


if __name__=='__main__':prepare(*map(Path,sys.argv[1:]))
