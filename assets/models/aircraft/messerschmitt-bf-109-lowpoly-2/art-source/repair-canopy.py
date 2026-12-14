from pathlib import Path
import importlib.util,numpy as np
spec=importlib.util.spec_from_file_location('bfskin',Path(__file__).resolve().parents[5]/'scripts/glb-without-skin.py');skin=importlib.util.module_from_spec(spec);spec.loader.exec_module(skin)
ROOT=Path(__file__).resolve().parents[5]
source=Path(__file__).with_name('canopy-source.glb');g,b=skin.glb.read(source)
world=skin.worlds(g);node_id=next(i for i,n in enumerate(g['nodes'])if n.get('name')=='Object_5');node=g['nodes'][node_id];inverse=np.linalg.inv(world[node_id]);center=np.array([0,.22,-.32]);binary=bytearray(b)

def point(x,y,z):return np.array([x,y,z],float)
rl=point(-.1054,.1743,-.4466);rr=point(.1054,.1743,-.4466);fl=point(-.1054,.1743,-.1898);fr=point(.1054,.1743,-.1898)
trl=point(-.075,.345,-.45);trr=point(.075,.345,-.45);tfl=point(-.075,.345,-.20);tfr=point(.075,.345,-.20)
rear=point(0,.2811,-.6041);front=point(0,.2194,-.0804)
faces=[[rl,fl,tfl,trl],[rr,trr,tfr,fr],[trl,tfl,tfr,trr]]
glass=[];frames=[]

def triangle(out,a,b,c):
 normal=np.cross(b-a,c-a);normal/=np.linalg.norm(normal)
 if np.dot(normal,(a+b+c)/3-center)<0:b,c=c,b;normal=-normal
 for p in (a,b,c):out.append((p,normal))

for face in faces:
 for i in range(1,len(face)-1):triangle(glass,face[0],face[i],face[i+1])
for a,tip,upper,mid in [(fl,front,tfl,(tfl+tfr)/2),(fr,front,tfr,(tfl+tfr)/2),
                        (rl,rear,trl,(trl+trr)/2),(rr,rear,trr,(trl+trr)/2)]:
 triangle(glass,a,tip,upper);triangle(glass,tip,mid,upper)

# Eight narrow frame strips on the existing canopy's roof perimeter and side posts.
for a,z,normal in [(trl,tfl,[-1,.25,0]),(trr,tfr,[1,.25,0]),(trl,trr,[0,1,0]),(tfl,tfr,[0,1,0]),(rl,trl,[-1,0,0]),(rr,trr,[1,0,0]),(fl,tfl,[-1,0,0]),(fr,tfr,[1,0,0])]:
 normal=np.array(normal,float);normal/=np.linalg.norm(normal);along=z-a;along/=np.linalg.norm(along);across=np.cross(along,normal);across/=np.linalg.norm(across);across*=.006
 a=a+normal*.0005;z=z+normal*.0005
 triangle(frames,a-across,z-across,z+across);triangle(frames,a-across,z+across,a+across)

def add_array(values,kind,component,target):
 arr=np.asarray(values,dtype='<f4' if component==5126 else '<u2');data=arr.tobytes();binary.extend(b'\0'*(-len(binary)%4));view=len(g['bufferViews']);g['bufferViews'].append({'buffer':0,'byteOffset':len(binary),'byteLength':len(data),'target':target});binary.extend(data)
 accessor={'bufferView':view,'componentType':component,'count':len(arr),'type':kind}
 if kind=='VEC3':accessor.update(min=arr.min(0).tolist(),max=arr.max(0).tolist())
 index=len(g['accessors']);g['accessors'].append(accessor);return index

def primitive(rows,material):
 pos=np.array([p for p,n in rows]);pos=(np.c_[pos,np.ones(len(pos))]@inverse.T)[:,:3]
 normals=np.array([n for p,n in rows])@world[node_id][:3,:3];normals/=np.linalg.norm(normals,axis=1)[:,None]
 return {'attributes':{'POSITION':add_array(pos,'VEC3',5126,34962),'NORMAL':add_array(normals,'VEC3',5126,34962)},'indices':add_array(np.arange(len(rows)),'SCALAR',5123,34963),'material':material}

rgb=np.array([65,84,92])/255;linear=np.where(rgb<=.04045,rgb/12.92,((rgb+.055)/1.055)**2.4)
material=len(g['materials']);g['materials'].append({'name':'Canopy glazing','pbrMetallicRoughness':{'baseColorFactor':[*linear.tolist(),1],'metallicFactor':0,'roughnessFactor':.35}})
g['meshes'][node['mesh']]['primitives']=[primitive(glass,material),primitive(frames,0)]
g['buffers'][0]['byteLength']=len(binary)
out=source.parent.parent/'model.glb';skin.glb.write(out,g,bytes(binary))
print('canopy triangles',len(glass)//3,'glass',len(frames)//3,'frame')
print('total',sum(g['accessors'][p['indices']]['count']//3 for m in g['meshes']for p in m['primitives']))
