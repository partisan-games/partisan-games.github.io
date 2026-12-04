"""Pixel art from rendered frames: hard edges, few colours shared by all frames of a soldier, a dark line where his
colours change sharply, as between his blouse and belt, and a dark outline.

Args: frames_dir out_dir colours
"""
import sys, glob, os
import numpy as np
from PIL import Image

INK = (24, 20, 16)
# how much the red, green and blue of two neighbours differ, together, for a line between them; lower draws the folds
# of the cloth too
CHANGE = 60
src, out, colours = sys.argv[1], sys.argv[2], int(sys.argv[3])


def around(mask):
    """How many of each pixel's four neighbours are in `mask`."""
    count = np.zeros(mask.shape, int)
    count[1:] += mask[:-1]; count[:-1] += mask[1:]; count[:, 1:] += mask[:, :-1]; count[:, :-1] += mask[:, 1:]
    return count


def changes(rgb, solid):
    """The darker pixel of each two neighbours of his whose colours differ sharply, without lone dots."""
    lum = rgb @ [.3, .59, .11]
    line = np.zeros(solid.shape, bool)
    h, w = solid.shape
    for dy, dx in ((0, 1), (1, 0)):
        p, q = rgb[:h - dy, :w - dx], rgb[dy:, dx:]
        cut = solid[:h - dy, :w - dx] & solid[dy:, dx:] & (np.abs(p - q).sum(2) > CHANGE)
        lp, lq = lum[:h - dy, :w - dx], lum[dy:, dx:]
        line[:h - dy, :w - dx] |= cut & (lp <= lq)
        line[dy:, dx:] |= cut & (lq < lp)
    return line & (around(line) > 0)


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
        a[changes(a[:, :, :3].astype(int), solid)] = (*INK, 255)
        a[(around(solid) > 0) & ~solid] = (*INK, 255)
        Image.fromarray(a).save(os.path.join(out, os.path.basename(path)))
