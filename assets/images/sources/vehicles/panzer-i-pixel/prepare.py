"""Pack the new painting on the unchanged model. Run from any directory; keeps the original GLB."""
from pathlib import Path
import importlib.util,copy,io,runpy,numpy as np
from PIL import Image,ImageDraw
from scipy.interpolate import LinearNDInterpolator

HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[4]
MODEL=ROOT/'assets/models/tank/panzer-i-lowpoly'
spec=importlib.util.spec_from_file_location('glb',ROOT/'scripts/glb-spec-gloss.py');glb=importlib.util.module_from_spec(spec);spec.loader.exec_module(glb)
g,b=glb.read(HERE/'geometry-source.glb')
image=Image.open(HERE/'generated.png').convert('RGB');w,h=image.size
# Isotropic wheel disks preserve circles; only the running-gear island is registered.
paint=np.array([[80,856,58],[226,901,51],[335,901,51],[444,899,51],[553,901,51],[680,835,57]],float)/1254
target=np.array([[16,172,13],[46,183,11],[68,183,11],[90,183,11],[113,183,11],[138,166,12]],float)/256
src=[];dst=[]
for x,y in [(0,0),(1,0),(0,1),(1,1),(0,.55),(.61,.55),(.61,.84),(0,.84),(.61,1)]:src.append((x*w,y*h));dst.append((x*w,y*h))
for (sx,sy,sr),(tx,ty,tr) in zip(paint,target):
 for dx,dy in [(0,0),(1,0),(-1,0),(0,1),(0,-1)]:src.append(((sx+sr*dx)*w,(sy+sr*dy)*h));dst.append(((tx+tr*dx)*w,(ty+tr*dy)*h))
yy,xx=np.mgrid[:h,:w];mapped=LinearNDInterpolator(np.array(dst),np.array(src))(xx,yy)
for (sx,sy,sr),(tx,ty,tr) in zip(paint,target):
 disk=((xx-tx*w)/(tr*w))**2+((yy-ty*h)/(tr*h))**2<=1
 mapped[disk,0]=sx*w+(xx[disk]-tx*w)*sr/tr;mapped[disk,1]=sy*h+(yy[disk]-ty*h)*sr/tr
original=np.asarray(image);registered=original.copy();region=(xx<w*.61)&(yy>h*.55)&np.isfinite(mapped).all(axis=2);coords=np.nan_to_num(mapped).round().astype(int)
registered[region]=original[np.clip(coords[:,:,1][region],0,h-1),np.clip(coords[:,:,0][region],0,w-1)]
pixels=np.empty((256,256,3),np.uint8)
for y in range(256):
 for x in range(256):
  cells=registered[y*h//256:(y+1)*h//256,x*w//256:(x+1)*w//256].reshape(-1,3);colors,counts=np.unique(cells,axis=0,return_counts=True);pixels[y,x]=colors[counts.argmax()]
# Compress running-gear highlights so painted hubs and steel pads do not read as white.
luma=pixels.mean(axis=2);gear=np.zeros((256,256),bool);gear[145:207,:155]=True
factor=np.ones_like(luma);bright=gear&(luma>48);factor[bright]=(48+(luma[bright]-48)*.45)/luma[bright]
pixels=np.rint(pixels*factor[:,:,None]).astype(np.uint8)
atlas=Image.fromarray(pixels)
# Existing insignia stay at the same UV slots without extra triangles.
cross=Image.open(ROOT/'assets/images/markings/cross.webp').convert('RGBA').resize((12,14),Image.Resampling.NEAREST)
for x,y in [(222,103),(82,220)]:atlas.paste(cross,(x-6,y-7),cross)
atlas=atlas.quantize(colors=32,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE).convert('RGB')
# The owner's original running gear supplies the real track path and link layout.
atlas.save(HERE/'armor-base.webp','WEBP',lossless=True,exact=True,method=6)
# These are the side island and front/rear tread strips in the original 256px atlas.
view=g['bufferViews'][g['images'][2]['bufferView']]
basic=Image.open(io.BytesIO(b[view.get('byteOffset',0):view.get('byteOffset',0)+view['byteLength']])).convert('RGB')
track_mask=Image.new('L',(256,256));draw=ImageDraw.Draw(track_mask)
for box in [(0,132,164,211),(177,0,190,94),(243,0,255,94),(177,133,190,211),(243,133,255,211)]:draw.rectangle(box,fill=255)
# Empty white space between UV islands is not a tread or wheel surface.
mask=np.asarray(track_mask).copy();mask[np.asarray(basic).min(axis=2)>170]=0
track_mask=Image.fromarray(mask);track_mask.save(HERE/'track-uv-mask.png')
before_tracks=np.asarray(atlas).copy();palette=Image.new('P',(1,1))
colors=np.unique(before_tracks.reshape(-1,3),axis=0)
palette.putpalette(np.tile(colors,(int(np.ceil(256/len(colors))),1))[:256].reshape(-1).tolist())
new_tracks=np.asarray(Image.open(HERE/'tracks-generated.png').convert('RGB'));th,tw=new_tracks.shape[:2]
track_pixels=np.empty((256,256,3),np.uint8)
for y in range(256):
 for x in range(256):
  cell=new_tracks[y*th//256:(y+1)*th//256,x*tw//256:(x+1)*tw//256].reshape(-1,3)
  choices,counts=np.unique(cell,axis=0,return_counts=True);track_pixels[y,x]=choices[counts.argmax()]
tracks=Image.fromarray(track_pixels).quantize(palette=palette,dither=Image.Dither.NONE).convert('RGB')
atlas.paste(tracks,mask=track_mask)
assert np.array_equal(np.asarray(atlas)[mask==0],before_tracks[mask==0]),'armor outside track UV slots must not change'
atlas.save(HERE/'armor.webp','WEBP',lossless=True,exact=True,method=6)
replacements={g['images'][2]['bufferView']:(HERE/'armor.webp').read_bytes()}
# Keep the existing 32px hatch patterns, harmonized to the same paint palette.
palette=Image.open(HERE/'tracks-input.webp').quantize(colors=32,dither=Image.Dither.NONE)
for i in [0,1]:
 v=g['bufferViews'][g['images'][i]['bufferView']];hatch=Image.open(io.BytesIO(b[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']])).convert('RGB')
 lum=np.asarray(hatch).mean(axis=2);value=np.clip((lum-30)/100,0,1)
 ramp=np.stack([35+value*39,40+value*41,44+value*41],axis=2).astype(np.uint8)
 result=Image.fromarray(ramp).quantize(palette=palette,dither=Image.Dither.NONE).convert('RGB')
 file=HERE/f'hatch-{i}.webp';result.save(file,'WEBP',lossless=True,exact=True,method=6);replacements[g['images'][i]['bufferView']]=file.read_bytes()
out=bytearray();old=copy.deepcopy(g)
for i,view in enumerate(g['bufferViews']):
 data=replacements.get(i,b[view.get('byteOffset',0):view.get('byteOffset',0)+view['byteLength']])
 out.extend(b'\0'*(-len(out)%4));view['byteOffset']=len(out);view['byteLength']=len(data);out.extend(data)
g['buffers'][0]['byteLength']=len(out)
for sampler in g['samplers']:sampler.update(magFilter=9728,minFilter=9986)
for material in g['materials']:
 if material.get('pbrMetallicRoughness',{}).get('baseColorTexture'):material.setdefault('extras',{})['look']='Pixel art'
assert g['meshes']==old['meshes'] and g['nodes']==old['nodes'] and g['accessors']==old['accessors']
for i,view in enumerate(old['bufferViews']):
 if i in replacements:continue
 nv=g['bufferViews'][i];assert b[view.get('byteOffset',0):view.get('byteOffset',0)+view['byteLength']]==out[nv['byteOffset']:nv['byteOffset']+nv['byteLength']]
glb.write(MODEL/'model.glb',g,bytes(out))
print('256x256; 32 colors; unchanged geometry/UV; bytes', (MODEL/'model.glb').stat().st_size)

# The owner approved the later camouflage drawing for both looks.
runpy.run_path(str(HERE/'apply-camo-tracks.py'), run_name='__main__')
