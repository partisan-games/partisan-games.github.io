"""Pixel art from rendered frames: hard edges, few colours shared by all frames of a soldier, and a dark outline."""
import sys, glob, os
import numpy as np
from PIL import Image

INK = (24, 20, 16)
src, out, colours = sys.argv[1], sys.argv[2], int(sys.argv[3])
os.makedirs(out, exist_ok=True)
for soldier in sorted({os.path.basename(p).split('_')[0] for p in glob.glob(os.path.join(src, '*_*.png'))}):
    paths = sorted(glob.glob(os.path.join(src, f'{soldier}_*.png')))
    frames = [np.asarray(Image.open(p).convert('RGBA')).copy() for p in paths]
    # one palette from every opaque pixel of the soldier, so his colours stay the same from frame to frame
    pixels = np.concatenate([f[f[:, :, 3] > 128][:, :3] for f in frames])
    sample = Image.fromarray(pixels[None, ::7])
    palette = sample.quantize(colours, method=Image.Quantize.MEDIANCUT)
    for path, f in zip(paths, frames):
        solid = f[:, :, 3] > 128
        rgb = Image.fromarray(f[:, :, :3]).quantize(palette=palette, dither=Image.Dither.NONE).convert('RGB')
        a = np.zeros_like(f)
        a[:, :, :3] = np.asarray(rgb); a[:, :, 3] = np.where(solid, 255, 0)
        near = np.zeros_like(solid)
        near[1:] |= solid[:-1]; near[:-1] |= solid[1:]; near[:, 1:] |= solid[:, :-1]; near[:, :-1] |= solid[:, 1:]
        edge = near & ~solid
        a[edge] = (*INK, 255)
        Image.fromarray(a).save(os.path.join(out, os.path.basename(path)))
