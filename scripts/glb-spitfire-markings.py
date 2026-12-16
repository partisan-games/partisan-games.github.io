"""Recover Spitfire's original roundel positions and draw their 32px add-ons.

source.glb marks.json; original body/wing roundel proportions, no new positions.
"""
import importlib.util
import json
import sys
from pathlib import Path
import numpy as np
from PIL import Image

spec=importlib.util.spec_from_file_location('weld',Path(__file__).with_name('glb-weld.py'))
weld=importlib.util.module_from_spec(spec);spec.loader.exec_module(weld)
skin=weld.skin


def prepare(source,target):
    g,b=skin.glb.read(source);world=skin.worlds(g);marks=[]
    for ni,n in enumerate(g['nodes']):
        if 'mesh' not in n:continue
        for p in g['meshes'][n['mesh']]['primitives']:
            uv=skin.accessor(g,b,p['attributes']['TEXCOORD_0'])
            v=skin.accessor(g,b,p['attributes']['POSITION']);v=(np.c_[v,np.ones(len(v))]@world[ni].T)[:,:3]
            faces=skin.accessor(g,b,p['indices']).astype(int).reshape(-1,3)
            for cx,cy,diameter,name in [(145,249,96,'raf-roundel-a'),(276,249,96,'raf-roundel-a'),(284,443,52,'raf-roundel-c1')]:
                for t in faces:
                    u=uv[t];m=(u[1:]-u[0]).T
                    if abs(np.linalg.det(m))<1e-8:continue
                    q=np.linalg.solve(m,np.array([cx/512,cy/512])-u[0])
                    if min(q)<0 or q.sum()>1:continue
                    tri=v[t];j=(tri[1:]-tri[0]).T@np.linalg.inv(m)
                    normal=np.cross(tri[1]-tri[0],tri[2]-tri[0]);normal/=np.linalg.norm(normal)
                    pos=tri[0]+(tri[1:]-tri[0]).T@q
                    width=float(np.linalg.norm(j[:,0])*diameter/512)
                    height=float(np.linalg.norm(j[:,1])*diameter/512)
                    marks.append({'mark':name,'at':np.round(pos,5).tolist(),
                        'normal':np.round(normal,5).tolist(),'up':[0,1,0] if abs(normal[1])<.9 else [0,0,-1],
                        'width':width,'height':height,'acrossMaterials':True})
    assert marks
    target.write_text(json.dumps(marks,indent=2),encoding='utf-8')
    y,x=np.mgrid[:32,:32]+.5;distance=np.hypot(x-16,y-16)
    colors={'blue':(24,42,95,255),'white':(240,237,226,255),'red':(183,23,36,255),'yellow':(208,159,65,255)}
    for name,rings in [('raf-roundel-a',[(16,'blue'),(10.5,'white'),(5.3,'red')]),
                       ('raf-roundel-c1',[(16,'yellow'),(14.8,'blue'),(7.4,'white'),(5.5,'red')])]:
        pixels=np.zeros((32,32,4),np.uint8)
        for radius,color in rings:pixels[distance<=radius]=colors[color]
        out=Path('assets/images/markings')/(name+'.webp')
        if out.exists():Image.open(out).load()
        Image.fromarray(pixels).save(out,lossless=True)
    print(len(marks),'original roundels recovered')


if __name__=='__main__':prepare(*map(Path,sys.argv[1:]))
