"""Fit the existing repeating UV coordinates onto one clean painting sheet."""
from pathlib import Path
from PIL import Image, ImageDraw
import json
import numpy as np

HERE = Path(__file__).resolve().parent
faces = json.loads((HERE / 'surface-polygons.json').read_text())['cammo']
uv = np.array([p['uv'] for f in faces for p in f])
low, high = uv.min(0), uv.max(0)
scale = .875 / max(high - low)
offset = (1 - (high - low) * scale) / 2 - low * scale
guide = Image.new('RGB', (1024, 1024), (92, 95, 86))
draw = ImageDraw.Draw(guide)
for face in faces:
    points = [tuple((np.array(v['uv']) * scale + offset) * 1024) for v in face]
    draw.polygon(points, fill=(183, 185, 171), outline=(113, 117, 104), width=1)
guide.save(HERE / 'uv-guide.png')
(HERE / 'layout.json').write_text(json.dumps({'scale': [float(scale)] * 2, 'offset': offset.tolist(),
    'oldUVMin': low.tolist(), 'oldUVMax': high.tolist(), 'image': 0, 'canvas': [1024, 1024]}, indent=2) + '\n', encoding='utf-8')
