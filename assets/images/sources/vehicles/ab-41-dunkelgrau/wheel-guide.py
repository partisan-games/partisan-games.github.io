"""Blank hardware layout for a fresh wheel drawing, measured against the UV rings."""
from pathlib import Path
from PIL import Image, ImageDraw

folder = Path(__file__).resolve().parent
image = Image.new('RGB', (1024, 512), (61, 64, 66))
draw = ImageDraw.Draw(image)
for x in (256, 768):
    draw.ellipse((x-240, 16, x+240, 496), fill=(30, 30, 28))
    draw.ellipse((x-149, 107, x+149, 405), fill=(61, 64, 66), outline=(85, 88, 90), width=3)
    draw.ellipse((x-27, 229, x+27, 283), fill=(61, 64, 66), outline=(85, 88, 90), width=2)
image.save(folder / 'guide-wheels.png')
