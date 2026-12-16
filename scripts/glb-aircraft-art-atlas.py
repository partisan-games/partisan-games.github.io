"""Six physical projections for generator-painted aircraft without useful UV maps.

prepare source.glb prepared.glb directory bf109lp2
attach prepared.glb finished.glb drawing.png prompt.txt
"""
import importlib.util
import sys
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw

spec=importlib.util.spec_from_file_location('atlas',Path(__file__).with_name('glb-tank-art-atlas.py'))
atlas=importlib.util.module_from_spec(spec);spec.loader.exec_module(atlas)
CHARTS={'hull.top':(0,0,512,512),'hull.bottom':(512,0,1024,512),
        'hull.left':(0,512,512,704),'hull.right':(512,512,1024,704),
        'hull.front':(0,704,256,960),'hull.rear':(256,704,512,960)}


def prepare(source,target,directory,kind):
    assert kind in ('bf109lp2','ju87')
    atlas.CHARTS=CHARTS
    if kind=='bf109lp2':
        atlas.group_of=lambda n,m,k:'hull' if m['name'] in ('Material.001','Material.004') else None
    else:
        atlas.group_of=lambda n,m,k:'hull' if m['name'] in ('MainG','DarkerG','Underside') or (m['name']=='material' and n.get('name')=='Cube_3') else None
    atlas.prepare(source,target,directory,kind)
    g,b=atlas.skin.glb.read(target)
    template=Image.open(directory/'atlas-template.png');draw=ImageDraw.Draw(template)
    for n in g['nodes']:
        if 'mesh'not in n:continue
        for p in g['meshes'][n['mesh']]['primitives']:
            mat=g['materials'][p['material']]
            if not mat['name'].endswith('_DetailedArmor'):continue
            uv=atlas.skin.accessor(g,b,p['attributes']['TEXCOORD_0'])*1024
            faces=atlas.skin.accessor(g,b,p['indices']).astype(int).reshape(-1,3)
            if kind=='bf109lp2':
                color=(202,172,66) if mat['name'].startswith('Material.004') else (81,91,72)
            else:
                color=next(v for k,v in {'MainG':(65,79,65),'DarkerG':(95,97,95),'Underside':(157,174,167),'material':(105,35,35)}.items() if mat['name'].startswith(k))
            for tri in uv[faces]:draw.polygon([tuple(v)for v in tri],fill=color)
    template.save(directory/'atlas-template.png');guide=template.copy();d=ImageDraw.Draw(guide)
    for label,rect in CHARTS.items():
        d.rectangle(rect,outline=(210,180,50),width=2);d.text((rect[0]+8,rect[1]+8),label.upper(),fill=(250,210,50),font_size=17)
    guide.save(directory/'atlas-guide.png')


if __name__=='__main__':
    if sys.argv[1]=='prepare':prepare(*map(Path,sys.argv[2:5]),sys.argv[5])
    else:atlas.attach(*map(Path,sys.argv[2:]))
