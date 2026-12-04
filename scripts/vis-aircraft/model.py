"""Paints a top view line drawing of an aircraft like a scale model: silhouette and panel lines come from the drawing,
paint, camouflage, shading and markings are added. Coordinates are shares of the image: (x across, y from the nose)."""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage


def load_top_view(png, box, rotate_k=-1, threshold=170):
    """Crops the top view from a rendered drawing (box = top, bottom, left, right) and turns it nose up."""
    a = np.array(Image.open(png).convert('L'))[box[0]:box[1], box[2]:box[3]]
    a = np.rot90(a, k=rotate_k) if rotate_k else a
    ink = a < threshold
    free = ~ndimage.binary_dilation(ink, iterations=2)
    lab, _ = ndimage.label(free)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    exterior = ndimage.binary_dilation(np.isin(lab, list(border)), iterations=2) & ~ink
    return ink, ~exterior


class Model:
    def __init__(self, ink, sil):
        self.ink, self.sil = ink, sil
        self.h, self.w = sil.shape
        self.rgb = np.zeros((self.h, self.w, 3), float)
        self.regions, _ = ndimage.label(sil & ~ink)

    def px(self, x, y):
        return x * self.w, y * self.h

    def mask(self, draw_fn, blur=0):
        m = Image.new('L', (self.w, self.h), 0)
        draw_fn(ImageDraw.Draw(m))
        if blur: m = m.filter(ImageFilter.GaussianBlur(blur))
        return np.array(m, float) / 255

    def polygon(self, pts, blur=0):
        return self.mask(lambda d: d.polygon([self.px(x, y) for x, y in pts], fill=255), blur)

    def blob(self, pts, round_by=40, edge=.12):
        """A polygon with its corners rounded off, the way sprayed camouflage looks: soft only at the very edge."""
        m = self.polygon(pts, blur=round_by)
        return np.clip((m - .5 + edge) / (2 * edge), 0, 1)

    def paint(self, color, where):
        where = np.clip(where, 0, 1)[..., None] if where.dtype != bool else where[..., None].astype(float)
        self.rgb = self.rgb * (1 - where) + np.array(color, float) * where

    def region(self, x, y):
        """The panel of the drawing at a point."""
        label = self.regions[int(y * self.h), int(x * self.w)]
        assert label, f'no panel at {x}, {y}'
        return self.regions == label

    def regions_where(self, test):
        """Every panel whose centre passes test(x, y, size)."""
        n = self.regions.max()
        ones = np.ones_like(self.regions)
        sizes = ndimage.sum(ones, self.regions, range(1, n + 1))
        coms = ndimage.center_of_mass(ones, self.regions, range(1, n + 1))
        keep = [i + 1 for i, (s, (cy, cx)) in enumerate(zip(sizes, coms)) if test(cx / self.w, cy / self.h, s / (self.w * self.h))]
        return np.isin(self.regions, keep)

    def shade(self, factor):
        self.rgb *= np.clip(factor, 0, 2)[..., None]

    def bevel(self, depth, strength=.35, light=(-.6, -.8)):
        """Rounds the edges: light from the upper left, shadow on the far side."""
        d = ndimage.distance_transform_edt(self.sil)
        hmap = ndimage.gaussian_filter(np.sqrt(np.clip(d / depth, 0, 1)), depth / 6)
        gy, gx = np.gradient(hmap)
        lit = -(gx * light[0] + gy * light[1]) * depth
        self.shade(1 + strength * np.clip(lit, -1, 1))

    def cylinder(self, half_width, strength=.5, highlight=.14):
        """Shades a round fuselage: half_width(y share) gives its half width as a share of the image width."""
        ys = np.arange(self.h) / self.h
        hw = np.array([half_width(y) for y in ys])[:, None] * self.w
        dx = (np.arange(self.w)[None, :] - self.w / 2) / np.maximum(hw, 1)
        inside = np.abs(dx) <= 1
        f = 1 - strength * np.abs(dx) ** 2.5 + highlight * np.exp(-((dx + .3) / .22) ** 2)
        self.shade(np.where(inside, f, 1))

    def noise(self, amount=.05, grain=3, seed=7):
        n = ndimage.gaussian_filter(np.random.default_rng(seed).normal(0, 1, (self.h, self.w)), grain)
        self.shade(1 + amount * n / n.std())

    def lines(self, panel=.55, outline=(20, 22, 18), thicken=1):
        ink = ndimage.binary_dilation(self.ink, iterations=thicken) & self.sil
        edge = ink & ndimage.binary_dilation(~self.sil, iterations=6)
        self.shade(np.where(ink & ~edge, panel, 1))
        self.paint(outline, edge)

    def star(self, cx, cy, r, color):
        pts = []
        for i in range(10):
            a = -np.pi / 2 + i * np.pi / 5
            rr = r if i % 2 == 0 else r * .382
            pts.append((cx * self.w + rr * np.cos(a), cy * self.h + rr * np.sin(a)))
        self.paint(color, self.mask(lambda d: d.polygon(pts, fill=255), 1))

    def disc(self, cx, cy, r, color, blur=1):
        x, y = self.px(cx, cy)
        self.paint(color, self.mask(lambda d: d.ellipse([x - r, y - r, x + r, y + r], fill=255), blur))

    def save(self, path, width, extra_alpha=None):
        rgb = np.clip(self.rgb, 0, 255).astype(np.uint8)
        alpha = self.sil.astype(float)
        if extra_alpha is not None: alpha = np.maximum(alpha, extra_alpha)
        im = Image.fromarray(np.dstack([rgb, (alpha * 255).astype(np.uint8)]), 'RGBA')
        # premultiply so the edges do not pick up the black outside
        pre = np.array(im, float)
        pre[..., :3] *= pre[..., 3:] / 255
        height = round(self.h * width / self.w)
        small = np.array(Image.fromarray(pre.astype(np.uint8), 'RGBA').resize((width, height), Image.LANCZOS), float)
        a = small[..., 3:]
        small[..., :3] = np.where(a > 0, small[..., :3] * 255 / np.maximum(a, 1), 0)
        Image.fromarray(np.clip(small, 0, 255).astype(np.uint8), 'RGBA').save(path, optimize=True)
        return width, height


def half_width_profile(sil, rows_without_wings):
    """Half width of the fuselage along its length, measured on rows where only the fuselage is, and joined across the rest."""
    h, w = sil.shape
    ys, hws = [], []
    for y in rows_without_wings:
        row = sil[int(y * h)]
        xs = np.nonzero(row)[0]
        ys.append(y)
        hws.append((xs.max() - xs.min()) / 2 / w if len(xs) else 0)
    return lambda y: float(np.interp(y, ys, hws))
