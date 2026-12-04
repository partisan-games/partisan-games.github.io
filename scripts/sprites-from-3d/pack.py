"""Pack each soldier's pixel art frames into his side atlas, a row a clip, and print his muzzle in the first attack frame.

Args: frames_dir muzzles_dir out_dir name... ; frames are <name>_<clip>_<i>.png, muzzles <name>-muzzles.json of draw.py.
The atlas is out_dir/<name>/side.webp.
"""
import os, sys, json
from PIL import Image

frames, muzzles, out, *names = sys.argv[1:]
rows = [('idle', 4), ('walk', 8), ('run', 8), ('attack', 4), ('hit', 4), ('dead', 4)]
W, H, G = 288, 224, 4
for name in names:
    sheet = Image.new('RGBA', (8 * (W + 2 * G), len(rows) * (H + 2 * G)), (0, 0, 0, 0))
    for r, (clip, count) in enumerate(rows):
        for c in range(count):
            im = Image.open(os.path.join(frames, f'{name}_{clip}_{c}.png')).convert('RGBA')
            sheet.paste(im, (c * (W + 2 * G) + G, r * (H + 2 * G) + G))
    folder = os.path.join(out, name)
    os.makedirs(folder, exist_ok=True)
    sheet.save(os.path.join(folder, 'side.webp'), 'WEBP', lossless=True, exact=True, method=6)
    muzzle = json.load(open(os.path.join(muzzles, f'{name}-muzzles.json')))['attack'][0]
    print(name, 'muzzle', muzzle, os.path.getsize(os.path.join(folder, 'side.webp')))
