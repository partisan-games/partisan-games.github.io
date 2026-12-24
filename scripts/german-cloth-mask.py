from pathlib import Path
from PIL import Image, ImageDraw
import numpy as np

root=Path('assets/models/character/soldier/german-lowpoly')
im=Image.open(root/'feldgrau/uniform.webp').convert('RGBA'); a=np.array(im)
zones=Image.new('L',im.size);d=ImageDraw.Draw(zones)
# Existing atlas islands: sleeves and tunic, trousers; boots, hands, leather and head stay unchanged.
for box in [(5,127,257,248),(259,126,419,249)]:d.rectangle(box,fill=85)
d.rectangle((2,272,232,452),fill=170)
z=np.array(zones); rgb=a[:,:,:3].astype(float)
# Cloth is green-grey; preserve dark gaps, leather buttons and collar.
cloth=(z>0)&(rgb[:,:,1]>=rgb[:,:,0]*.94)&(rgb[:,:,1]>=rgb[:,:,2])&(rgb.max(axis=2)>43)
z[~cloth]=0
# The source cap closure samples this hair pixel. Hair on the original scalp shares these grey UV islands.
hair=np.zeros(z.shape,dtype=bool);hair[0:32,45:225]=True
hair &= (rgb.max(axis=2)-rgb.min(axis=2)<24)&(rgb.max(axis=2)<115)&(rgb.max(axis=2)>30)
z[hair]=255
z[5:7,135:137]=255
luma=rgb[:,:,0]*.2126+rgb[:,:,1]*.7152+rgb[:,:,2]*.0722
shade=np.clip(np.round(luma/95*255/17)*17,51,255).astype('uint8')
for c in range(3):a[:,:,c]=np.where(z>0,shade,a[:,:,c])
for c in range(3):a[:,:,c]=np.where(z==255,np.clip(shade.astype('int16')+102,0,255),a[:,:,c])
a[:,:,3]=z
# Remove the original sleeve chevron from the neutral coat map.
a[157:179,356:377,:3]=221;a[157:179,356:377,3]=85
dest=root/'civilian';dest.mkdir(exist_ok=True)
out=dest/'cloth-mask.webp';Image.fromarray(a).save(out,lossless=True,method=6,quality=100,exact=True)
assert out.stat().st_size< (root/'feldgrau/uniform.webp').stat().st_size
print(out.stat().st_size)
