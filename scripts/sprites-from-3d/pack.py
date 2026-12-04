"""Pack the rendered frames of each soldier into the catalogue's atlas, and find his muzzle in the attack frames."""
import os, sys
import numpy as np
from PIL import Image

std, out = sys.argv[1], sys.argv[2]
rows = [('idle', 4), ('walk', 8), ('run', 8), ('attack', 4), ('hit', 4), ('dead', 4)]
W, H, G = 288, 224, 4
for name in ('nemac', 'nikoletina', 'cetnik'):
    sheet = Image.new('RGBA', (8 * (W + 2 * G), len(rows) * (H + 2 * G)), (0, 0, 0, 0))
    for r, (clip, count) in enumerate(rows):
        for c in range(count):
            im = Image.open(os.path.join(std, f'{name}_{clip}_{c}.png')).convert('RGBA')
            sheet.paste(im, (c * (W + 2 * G) + G, r * (H + 2 * G) + G))
    folder = os.path.join(out, f'{name}-iz-3d')
    os.makedirs(folder, exist_ok=True)
    sheet.save(os.path.join(folder, 'side.webp'), 'WEBP', lossless=True, exact=True, method=6)
    # the muzzle: the rightmost opaque pixel of the rifle, above the belt, in the first attack frame
    a = np.asarray(Image.open(os.path.join(std, f'{name}_attack_0.png')).convert('RGBA'))[:, :, 3]
    ys, xs = np.nonzero(a[20:130] > 128)
    x = xs.max()
    y = int(np.median(ys[xs >= x - 2])) + 20
    print(name, 'muzzle', x, y, os.path.getsize(os.path.join(folder, 'side.webp')))
