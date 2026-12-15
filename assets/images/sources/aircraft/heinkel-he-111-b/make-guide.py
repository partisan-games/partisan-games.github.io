"""Make a clean numeric UV guide, without copying the old painted photograph."""
from pathlib import Path
from PIL import Image, ImageDraw
import json
import numpy as np

HERE = Path(__file__).resolve().parent
faces = json.loads((HERE / 'surface-polygons.json').read_text())['He111H-3_eng_03']
guide = Image.new('RGB', (1024, 1024), (94, 94, 88))
draw = ImageDraw.Draw(guide)
for face in faces:
    uv = np.array([v['uv'] for v in face])
    points = [tuple(p * 1024) for p in uv]
    if abs(np.linalg.det(np.column_stack([uv, np.ones(3)]))) < 1e-10:
        continue
    draw.polygon(points, fill=(178, 178, 162), outline=(112, 112, 102), width=1)
guide.save(HERE / 'uv-guide.png')
