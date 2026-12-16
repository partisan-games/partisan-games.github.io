"""Add low-cost rolling wheel faces over Panzer I's painted running gear.

source.glb output.glb; original atlas, variants, body and suspension stay.
Discs reuse the existing wheel drawing; a stationary bar stays in front.
"""
import copy
import importlib.util
import math
import sys
from pathlib import Path
import numpy as np

spec=importlib.util.spec_from_file_location('weld',Path(__file__).with_name('glb-weld.py'))
weld=importlib.util.module_from_spec(spec);spec.loader.exec_module(weld)
skin,pieces=weld.skin,weld.pieces


def prepare(source,target):
    g,b=skin.glb.read(source);worlds=skin.worlds(g);surfaces=[]
    material=next(i for i,m in enumerate(g['materials'])if m['name']=='Pz.Kpfw.I_Ausf.A__LIMITED_to_500px')
    for ni,n in enumerate(g['nodes']):
        if n.get('name')!='Material2':continue
        for p in g['meshes'][n['mesh']]['primitives']:
            if p['material']!=material:continue
            v=skin.accessor(g,b,p['attributes']['POSITION']);v=(np.c_[v,np.ones(len(v))]@worlds[ni].T)[:,:3]
            uv=skin.accessor(g,b,p['attributes']['TEXCOORD_0']);faces=skin.accessor(g,b,p['indices']).astype(int).reshape(-1,3)
            for tri in faces:
                t=v[tri];normal=np.cross(t[1]-t[0],t[2]-t[0]);normal/=max(np.linalg.norm(normal),1e-12)
                if abs(normal[2])<.98:continue
                u=uv[tri];matrix=(u[1:]-u[0]).T
                if abs(np.linalg.det(matrix))<1e-9:continue
                surfaces.append((p,tri,t,u,matrix,normal))

    def at(pixel):
        result=[]
        for p,tri,t,u,matrix,normal in surfaces:
            target_uv=np.array(pixel)/256+np.floor(u.mean(0));q=np.linalg.solve(matrix,target_uv-u[0])
            if min(q)<-1e-6 or q.sum()>1+1e-6:continue
            point=t[0]+(t[1:]-t[0]).T@q
            if point[1]>32:continue
            if any(np.linalg.norm(point-item[0])<.01 for item in result):continue
            result.append((point,(t[1:]-t[0]).T@np.linalg.inv(matrix),normal,p,tri,q))
        return result

    def primitive(positions,uv,normal,p,tri,q):
        nonlocal b
        attrs={}
        for name,index in p['attributes'].items():
            if name=='TANGENT':continue
            old=g['accessors'][index];meta={k:v for k,v in old.items()if k not in ('bufferView','byteOffset','min','max')};meta['count']=len(positions)
            if name=='POSITION':
                data=np.array(positions,np.float32);meta.update(componentType=5126,min=data.min(0).tolist(),max=data.max(0).tolist())
            elif name=='NORMAL':data=np.tile(normal,(len(positions),1)).astype(np.float32);meta.update(componentType=5126);meta.pop('normalized',None)
            elif name=='TEXCOORD_0':data=np.array(uv,np.float32);meta.update(componentType=5126);meta.pop('normalized',None)
            else:
                # Preserve the local source AO rather than borrowing the donor's.
                raw=weld.raw(g,b,index);data=np.repeat(raw[tri[np.argmax([1-q.sum(),*q])]][None,:],len(positions),axis=0)
            b,attrs[name]=pieces.appended(g,b,data.tobytes(),meta,34962)
        b,indices=pieces.appended(g,b,np.arange(len(positions),dtype=np.uint16).tobytes(),{'componentType':5123,'count':len(positions),'type':'SCALAR'},34963)
        return {'attributes':attrs,'indices':indices,'material':material}

    count=0
    for wi,(pixel,donor,radii)in enumerate([
        ((18,176),(18,176),(12.5,17)),((40,162),(40,162),(8,13)),
        ((62,162),(40,162),(8,13)),((86,162),(40,162),(8,13)),
        ((108,162),(40,162),(8,13)),((134,165),(134,165),(12.5,17))]):
        hits=at(pixel);assert len(hits)==2,(pixel,len(hits))
        for center,jacobian,normal,p,tri,q in hits:
            radius=np.linalg.norm(jacobian[:,1])*radii[1]/256
            positions=[];uv=[]
            for segment in range(12):
                corners=[None,segment,segment+1]
                if normal[2]<0:corners=corners[::-1]
                for corner in corners:
                    c,s=(0,0)if corner is None else(math.cos(corner*math.tau/12),math.sin(corner*math.tau/12))
                    positions.append([radius*c,radius*s,0])
                    uv.append((np.array(donor)+np.array(radii)*[c,s])/256+np.floor(skin.accessor(g,b,p['attributes']['TEXCOORD_0'])[tri].mean(0)))
            part=primitive(positions,uv,normal,p,tri,q)
            mi=len(g['meshes']);g['meshes'].append({'name':'RollingPaintedWheel','primitives':[part]})
            side='left'if center[2]>-40 else'right'
            center=center+normal*.035
            g['nodes'].append({'name':f'wheel-road-{wi+1}-{side}','mesh':mi,'translation':center.tolist(),
                'extras':{'moves':1,'radius':float(radius),'axle':[0,0,1],'trackSide':side}})
            g['scenes'][g.get('scene',0)]['nodes'].append(len(g['nodes'])-1);count+=1
    # The drawn suspension bar must stay in front of the third/fourth road wheels.
    for center,jacobian,normal,p,tri,q in at((95,168)):
        corners=np.array([[73,165],[119,165],[119,171],[73,171]],float)
        points=(corners-[95,168])@jacobian.T/256+center+normal*.07
        faces=[[0,1,2],[0,2,3]]if normal[2]>0 else[[2,1,0],[3,2,0]]
        idx=np.array(faces).ravel();part=primitive(points[idx],corners[idx]/256,normal,p,tri,q)
        mi=len(g['meshes']);g['meshes'].append({'name':'FixedSuspensionBar','primitives':[part]});g['nodes'].append({'name':'fixed-suspension-bar','mesh':mi});g['scenes'][g.get('scene',0)]['nodes'].append(len(g['nodes'])-1)
    g.setdefault('asset',{}).setdefault('extras',{})['rollingWheels']={'count':count,'method':'12-sided discs reuse existing wheel UVs; body and suspension stay; no new images'}
    skin.glb.write(target,g,weld.compacted(g,b));print(count,'painted wheel faces separated as light discs')


if __name__=='__main__':prepare(*map(Path,sys.argv[1:]))
