"""Spitfire Mk V of No. 352 (Yugoslav) Squadron RAF, traced from 'Supermarine Spitfire Mk Vb 3-view.svg' by Marek Cel (Wikimedia Commons, CC0)."""
import sys
import numpy as np
from model import load_top_view, Model, half_width_profile

OCEAN_GREY, DARK_GREEN, SKY = (106, 112, 115), (60, 72, 42), (190, 197, 166)
BLUE, WHITE, RED = (36, 50, 104), (236, 231, 214), (180, 30, 40)
GLASS, METAL, BURNT = (120, 150, 166), (46, 47, 44), (70, 50, 38)

ink, sil = load_top_view('ref/spit-big.png', (1240, 4375, 170, 2830))
m = Model(ink, sil)
m.paint(OCEAN_GREY, sil)

camo = [
    [(0, .27), (.08, .22), (.2, .21), (.3, .26), (.38, .3), (.43, .26), (.46, .35), (.38, .41), (.28, .37), (.18, .42), (.08, .41), (0, .37)],
    [(1, .33), (.9, .37), (.8, .34), (.7, .41), (.6, .43), (.555, .47), (.57, .36), (.63, .31), (.72, .27), (.82, .3), (.9, .26), (1, .27)],
    [(.455, .04), (.53, .07), (.56, .15), (.52, .23), (.455, .2)],
    [(.44, .52), (.53, .55), (.56, .64), (.49, .7), (.44, .63)],
    [(.44, .76), (.53, .79), (.56, .86), (.5, .9), (.44, .87)],
    [(.34, .86), (.44, .84), (.47, .93), (.128, .96)],
    [(.56, .89), (.66, .86), (.64, .96), (.54, .96)],
]
for pts in camo:
    m.paint(DARK_GREEN, m.blob(pts) * sil)

m.noise(.035, grain=4)

# markings: a red star in place of the red centre of the roundel
for x in (.255, .745):
    m.disc(x, .335, 175, BLUE)
    m.disc(x, .335, 112, WHITE)
    m.star(x, .335, 104, RED)

spinner = m.region(.5, .05)
m.paint(SKY, spinner)
glass = m.region(.5, .442) | m.region(.5, .375)
m.paint(GLASS, glass)
m.paint(METAL, m.regions_where(lambda x, y, s: .09 < y < .25 and (x < .35 or x > .65) and s < .002))
m.paint(BURNT, m.regions_where(lambda x, y, s: .09 < y < .2 and (.42 < x < .47 or .53 < x < .58) and s < .002))

# exhaust soot along the cowling
for x in (.445, .555):
    soot = m.polygon([(x - .004, .1), (x + .004, .1), (x + .012 * np.sign(x - .5), .3), (x + .004 * np.sign(x - .5), .3)], blur=10)
    m.shade(1 - .45 * soot * sil)

fuselage = half_width_profile(sil, [.03, .06, .09, .55, .6, .65, .7, .75, .8, .995])
m.cylinder(fuselage, strength=.5, highlight=.16)
m.bevel(28, strength=.3)
m.shade(np.where(glass, 1 + .5 * np.exp(-((np.arange(m.w)[None, :] / m.w - .49) / .008) ** 2), 1))
m.lines(panel=.62)

print(m.save(sys.argv[1], 300))
