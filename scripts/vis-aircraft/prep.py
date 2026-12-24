"""Cuts the top view out of each rendered drawing, nose up, keeps only the aircraft and saves ink and silhouette."""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage
from model import load_top_view

Image.MAX_IMAGE_PIXELS = None

# rough box of the top view as shares of the drawing (left, top, right, bottom), and how to turn it nose up
PLANES = {
    'hurricane': ('ref/hur-big.png', (205 / 800, 130 / 608, 798 / 800, 595 / 608), 0),
    'fw190': ('ref/fw-big.png', (0, 5 / 534, 450 / 800, 534 / 534), -1),
    'he111': ('ref/he-big.png', (0, 230 / 1031, 595 / 800, 1029 / 1031), -1),
    'bf110': ('ref/bf110-big.png', (5 / 800, 210 / 979, 585 / 800, 977 / 979), -1),
    'bf109': ('ref/bf109-big.png', (10 / 800, 8 / 576, 485 / 800, 545 / 576), -1),
}

# propeller blades drawn across the nose, measured on the cut view: rows (from, to) and the spinners to keep
PROPS = {
    'bf109': ((.034, .061), [(.452, .516)]),
    'bf110': ((.103, .117), [(.344, .374), (.47, .53), (.627, .658)]),
}
# drawings whose outline is broken on one side: the missing part is taken from the other side
MIRROR = {'bf109'}


def mirror(sil, ink):
    flipped = sil[:, ::-1]
    missing = ndimage.binary_dilation(flipped & ~sil, iterations=3)
    return sil | flipped, ink | (ink[:, ::-1] & missing)


def crop(sil, ink, pad=4):
    """Cuts to the aircraft and pads it so the fuselage axis, the middle of the nose, is the middle of the image."""
    ys, xs = np.nonzero(sil)
    sil, ink = sil[ys.min():ys.max() + 1, xs.min():xs.max() + 1], ink[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    nose = np.nonzero(sil[round(sil.shape[0] * .015)])[0]
    axis = (nose.min() + nose.max()) / 2
    left, right = axis, sil.shape[1] - 1 - axis
    extra = round(abs(left - right))
    widen = ((pad, pad), (pad + extra, pad) if left < right else (pad, pad + extra))
    return np.pad(sil, widen), np.pad(ink, widen)


def prepare(name):
    png, (l, t, r, b), k = PLANES[name]
    w, h = Image.open(png).size
    ink, sil = load_top_view(png, (round(t * h), round(b * h), round(l * w), round(r * w)), rotate_k=k)
    labels, n = ndimage.label(sil)
    sizes = ndimage.sum(np.ones_like(labels), labels, range(1, n + 1))
    sil = labels == 1 + int(np.argmax(sizes))
    ys, xs = np.nonzero(sil)
    cut = np.s_[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    sil, ink = sil[cut], ink[cut] & sil[cut]
    if name in PROPS:
        (y0, y1), spinners = PROPS[name]
        hh, ww = sil.shape
        rows = slice(round(y0 * hh), round(y1 * hh))
        blade = np.ones(ww, bool)
        for x0, x1 in spinners:
            blade[round(x0 * ww):round(x1 * ww)] = False
        sil[rows, blade] = False
        ink &= sil
    sil, ink = crop(sil, ink)
    if name in MIRROR:
        sil, ink = mirror(sil, ink)
    np.save(f'ref/{name}-sil.npy', sil)
    np.save(f'ref/{name}-ink.npy', ink)
    view = np.full(sil.shape + (3,), 255, np.uint8)
    view[sil] = (190, 205, 225)
    view[ink] = 0
    im = Image.fromarray(view)
    im.thumbnail((700, 700))
    im.save(f'ref/{name}-check.png')
    print(name, sil.shape)


for name in sys.argv[1:] or PLANES:
    prepare(name)
