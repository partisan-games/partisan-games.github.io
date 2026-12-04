"""Paints the top views cut by prep.py like scale models. python planes.py <name> <out.png>"""
import sys
import numpy as np
from scipy import ndimage
from model import Model

# RAF temperate day fighter scheme and No. 351 (Yugoslav) Squadron markings
OCEAN_GREY, DARK_GREEN, SKY = (106, 112, 115), (60, 72, 42), (190, 197, 166)
BLUE, WHITE, RED = (36, 50, 104), (236, 231, 214), (180, 30, 40)
# Luftwaffe: RLM 74/75 greys for fighters, RLM 70/71 greens for bombers
RLM74, RLM75, RLM70, RLM71 = (72, 77, 80), (104, 105, 114), (44, 54, 42), (72, 84, 58)
BLACK, YELLOW = (22, 22, 22), (214, 172, 40)
GLASS, METAL = (120, 150, 166), (46, 47, 44)


class Plane(Model):
    def __init__(self, name):
        super().__init__(np.load(f'ref/{name}-ink.npy'), np.load(f'ref/{name}-sil.npy'))
        self.yy, self.xx = np.mgrid[0:self.h, 0:self.w]
        self.ys, self.xs = self.yy / self.h, self.xx / self.w

    def box(self, x0, x1, y0, y1):
        """The skin inside a box of shares."""
        return self.sil & (self.xs >= x0) & (self.xs <= x1) & (self.ys >= y0) & (self.ys <= y1)

    def ellipse(self, cx, cy, rx, ry):
        return self.sil & (((self.xs - cx) / rx) ** 2 + ((self.ys - cy) / ry) ** 2 <= 1)

    def panels(self, x0, x1, y0, y1, max_size):
        """Small panels of the drawing whose centre is in the box: canopy panes."""
        return self.regions_where(lambda x, y, s: x0 < x < x1 and y0 < y < y1 and s < max_size)

    def soft_patches(self, scale, seed, cover=.5):
        """Large wavy patches, like camouflage sprayed free hand."""
        n = ndimage.gaussian_filter(np.random.default_rng(seed).normal(0, 1, (self.h, self.w)), scale * self.w)
        level = np.quantile(n[self.sil], 1 - cover)
        return np.clip((n - level) / n[self.sil].std() * 8 + .5, 0, 1) * self.sil

    def splinter(self, seed, cells=24):
        """Hard edged angular patches, like the Luftwaffe splinter scheme: every other cell of a Voronoi split."""
        rng = np.random.default_rng(seed)
        pts = rng.uniform(0, 1, (cells, 2)) * (self.w, self.h)
        step = 4
        gy, gx = np.mgrid[0:self.h:step, 0:self.w:step]
        nearest = np.argmin((gx[..., None] - pts[:, 0]) ** 2 + (gy[..., None] - pts[:, 1]) ** 2, axis=-1)
        dark = rng.permutation(cells) < cells // 2
        side = np.repeat(np.repeat(dark[nearest], step, 0), step, 1)[:self.h, :self.w]
        return side & self.sil

    def mottle(self, where, seed, grain=.006, cover=.35):
        n = ndimage.gaussian_filter(np.random.default_rng(seed).normal(0, 1, (self.h, self.w)), grain * self.w)
        return where & (n > np.quantile(n[where], 1 - cover))

    def roundel(self, x, y, r):
        """The RAF roundel with a red star in place of its red centre."""
        self.disc(x, y, r, BLUE)
        self.disc(x, y, r * .64, WHITE)
        self.star(x, y, r * .6, RED)

    def balkenkreuz(self, x, y, size):
        """The top wing cross: black with white edges; size is half its span in px."""
        dx, dy = np.abs(self.xx - x * self.w), np.abs(self.yy - y * self.h)
        for half, arm, color in ((size, size * .36, WHITE), (size * .82, size * .2, BLACK)):
            cross = ((dx <= half) & (dy <= arm)) | ((dx <= arm) & (dy <= half))
            self.paint(color, ndimage.gaussian_filter(cross.astype(float), 1))

    def finish(self, fuselage_rows, glass, cylinder=.5):
        self.noise(.035, grain=4)
        self.cylinder(self.center_profile(fuselage_rows), strength=cylinder, highlight=.16)
        self.bevel(28, strength=.3)
        self.shade(np.where(glass, 1 + .5 * np.exp(-((self.xs - .49) / .008) ** 2), 1))
        self.lines(panel=.62)

    def center_profile(self, rows):
        """Half width of the fuselage along its length, measured on the run through the middle of rows where it stands alone."""
        ys, hws = [], []
        for y in rows:
            row = self.sil[int(y * self.h)]
            labels, _ = ndimage.label(row)
            mid = labels[self.w // 2]
            xs = np.nonzero(labels == mid)[0] if mid else []
            ys.append(y)
            hws.append((xs.max() - xs.min()) / 2 / self.w if len(xs) else 0)
        return lambda y: float(np.interp(y, ys, hws))


def hurricane(m):
    m.paint(OCEAN_GREY, m.sil)
    m.paint(DARK_GREEN, m.soft_patches(.035, seed=11, cover=.5))
    for x in (.2, .8):
        m.roundel(x, .31, m.h * .068)
    m.paint(SKY, m.box(.4, .6, 0, .055))
    glass = m.panels(.45, .55, .29, .45, .004)
    m.paint(GLASS, glass)
    m.finish([.02, .05, .1, .15, .53, .6, .7, .8, .995], glass)


def luftwaffe_fighter(m, seed, crosses, band, canopy, rows):
    m.paint(RLM75, m.sil)
    m.paint(RLM74, m.splinter(seed))
    fuselage = m.box(.43, .57, 0, 1) & ~m.box(0, 1, .2, .45)
    m.paint(RLM74, m.mottle(fuselage, seed + 1, cover=.2))
    m.paint(WHITE, m.box(.4, .6, *band))
    for x, y, s in crosses:
        m.balkenkreuz(x, y, s * m.h)
    m.paint(RLM70, m.box(.4, .6, 0, .045))
    m.paint(YELLOW, m.box(.43, .57, .045, .1))
    glass = m.ellipse(*canopy)
    m.paint(GLASS, glass * .85)
    m.finish(rows, glass)


def fw190(m):
    luftwaffe_fighter(m, 23, [(.2, .3, .055), (.8, .3, .055)], (.72, .75), (.5, .27, .026, .05),
                      [.02, .05, .1, .15, .5, .6, .7, .8, .995])


def bf109(m):
    luftwaffe_fighter(m, 31, [(.2, .315, .06), (.8, .315, .06)], (.74, .77), (.5, .385, .03, .06),
                      [.02, .05, .1, .15, .5, .6, .7, .8, .995])


def bf110(m):
    m.paint(RLM75, m.sil)
    m.paint(RLM74, m.splinter(41, cells=30))
    for x, y, s in [(.17, .335, .045), (.83, .335, .045)]:
        m.balkenkreuz(x, y, s * m.h)
    for cx in (.355, .645):
        m.paint(RLM70, m.box(cx - .02, cx + .02, 0, .115))
    glass = m.panels(.465, .535, .16, .43, .003)
    m.paint(GLASS, glass)
    m.finish([.02, .05, .1, .15, .2, .52, .6, .7, .8, .995], glass)


def he111(m):
    m.paint(RLM71, m.sil)
    m.paint(RLM70, m.splinter(53, cells=30))
    for x, y, s in [(.17, .3, .05), (.83, .3, .05)]:
        m.balkenkreuz(x, y, s * m.h)
    for cx in (.38, .605):
        m.paint(RLM70, m.box(cx - .03, cx + .03, 0, .07))
    glass = m.panels(.43, .57, 0, .14, .004) | m.panels(.46, .54, .29, .39, .004)
    m.paint(GLASS, glass)
    m.finish([.02, .05, .1, .14, .48, .55, .65, .75, .8, .995], glass, cylinder=.4)


WIDTHS = {'hurricane': 300, 'fw190': 230, 'bf109': 230, 'bf110': 354, 'he111': 820}

if __name__ == '__main__':
    name, out = sys.argv[1], sys.argv[2]
    m = Plane(name)
    globals()[name](m)
    print(name, m.save(out, WIDTHS[name]))
