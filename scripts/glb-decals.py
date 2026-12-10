"""Put the markings of its army on a vehicle's GLB model, each a small picture lying on its armour: the German cross
and a turret number, the red star, the white star of the western Allies, or the star and bars of American aircraft
from 1943. The pictures share one image in the model,
drawn here to their standard shapes, and one material, so all of a vehicle's markings are one draw. A marking lies
where a ray from its `start` along its `towards` first meets the model, facing out of the armour under it and upright,
`width` wide in the model's own units, cut into squares laid onto the armour, so it follows a bent plate, or one square on
a flat one. Its top points up or, given, along `up`, as a star on a wing points to the nose. Run again, it puts them anew.

python -B scripts/glb-decals.py [model.glb ...]   (rewrites the models in MARKINGS, or those named of them, in place;
                                                  a model under Draco first goes through scripts/glb-draco.mjs --undo)
"""
import importlib.util
import io
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

spec = importlib.util.spec_from_file_location('without_pieces', Path(__file__).with_name('glb-without-pieces.py'))
pieces = importlib.util.module_from_spec(spec)
spec.loader.exec_module(pieces)
skin = pieces.skin
parts = skin.parts

NAME = 'Markings'
# where each picture lies in the image, as left, top, right, bottom in pixels of the 512 by 256 image
REGIONS = {'cross': (0, 0, 128, 128), 'red star': (128, 0, 256, 128), 'white star': (256, 0, 384, 128),
           'number': (0, 128, 256, 256), 'star and bars': (256, 128, 512, 256)}
# Insignia Blue (ANA 605) of American aircraft markings, an approximation
INSIGNIA_BLUE = (35, 48, 85, 255)
WIDE, HIGH = 512, 256
# how far above the armour a marking lies, of the model's largest size, so the plate does not show through it
LIFT = .002
# how many squares a marking may be cut into, across and down, to follow a bent plate: the fewest that do
GRIDS = (1, 2, 3, 6)
# how far a coarser grid may stand off the finest, of the lift, so it never sinks into the armour
FLAT = .75

MARKINGS = {
    # AR-40 imports, each mark checked in renders of both sides by its importer
    'assets/models/tank/panzer-iii-l/model.glb': {'marks': [
        ('cross', (30, 19.5, 2), (-1, 0, 0), 3), ('cross', (-30, 19.5, 2), (1, 0, 0), 3),
    ]},
    'assets/models/tank/panzer-iii-n/model.glb': {'marks': [
        ('cross', (30, 19.8, 5.4), (-1, 0, 0), 2.6), ('cross', (-30, 19.8, 5.4), (1, 0, 0), 2.6),
    ]},
    'assets/models/vehicle/armored-car/sdkfz-250-9/model.glb': {'marks': [
        ('cross', (30, 14.9, -3.5), (-1, 0, 0), 2.4), ('cross', (-30, 14.9, -3.5), (1, 0, 0), 2.4),
    ]},
    'assets/models/tank/jagdpanzer-iv/model.glb': {'marks': [
        ('cross', (30, 14.5, -3), (-1, 0, 0), 3), ('cross', (-30, 14.5, -3), (1, 0, 0), 3),
    ]},
    'assets/models/tank/jagdpanzer-iv-l70/model.glb': {'marks': [
        ('cross', (30, 14.5, -9.6), (-1, 0, 0), 3), ('cross', (-30, 14.5, -9.6), (1, 0, 0), 3),
    ]},
    'assets/models/tank/su-100/model.glb': {'marks': [
        ('red star', (30, 16, -10), (-1, 0, 0), 5), ('red star', (-30, 16, -10), (1, 0, 0), 5),
    ]},
    # Panzer III, 1941: the cross on each side of the hull and the turret number on each side of the turret
    'assets/models/tank/panzer-III-detailed/model.glb': {'number': '421', 'marks': [
        ('cross', (3, .45, -.35), (-1, 0, 0), .2), ('cross', (-3, .45, -.35), (1, 0, 0), .2),
        ('number', (3, .72, .35), (-1, 0, 0), .32), ('number', (-3, .72, .35), (1, 0, 0), .32),
    ]},
    # the heavier low-poly Panzer III, in metres with its gun along +z (scripts/fbx-to-glb.py): the cross on each side of
    # its turret, on the front plate ahead of the side hatch (owner)
    'assets/models/tank/panzer-III-heavy/model.glb': {'marks': [
        ('cross', (3, 1.9, .6), (-1, 0, 0), .22), ('cross', (-3, 1.9, .6), (1, 0, 0), .22),
    ]},
    # the Panhard 178 the Germans took from the French: a cross where each French roundel was, on the hull's sides and
    # the back of the turret (scripts/paint-vehicles.py paints the roundels over)
    'assets/models/vehicle/armored-car/panhard-178/model.glb': {'marks': [
        ('cross', (6.1, 22.6, -60), (0, 0, 1), 10), ('cross', (3.2, 24.8, 60), (0, 0, -1), 10),
        ('cross', (-40, 42.5, .24), (1, 0, 0), 5),
    ]},
    # the armoured BR 57 from print STLs, in millimetres with its chimney along +z: the cross on each side of its cab,
    # as on the tank-afv.com drawing (docs/references/ww2-yu/oklopni-voz-br57, owner)
    'assets/models/vehicle/train/br57-armored/model.glb': {'marks': [
        ('cross', (60, 26, -69), (-1, 0, 0), 8.5), ('cross', (-60, 26, -69), (1, 0, 0), 8.5),
    ]},
    # the half-tracks made from print STLs, in millimetres: the cross on each side of the troop compartment, in its middle
    'assets/models/vehicle/armored-car/sdkfz-250/model.glb': {'marks': [
        ('cross', (30, 11, -4), (-1, 0, 0), 3), ('cross', (-30, 11, -4), (1, 0, 0), 3),
    ]},
    'assets/models/vehicle/armored-car/sdkfz-251/model.glb': {'marks': [
        ('cross', (30, 11, -9), (-1, 0, 0), 3), ('cross', (-30, 11, -9), (1, 0, 0), 3),
    ]},
    # the Panzer IV G from print STLs, in millimetres: the cross on each side of its turret, ahead of the side hatch,
    # its largest flat plate (owner)
    # the Tiger I E (mid production) from a print STL, in millimetres: the cross on the flat front of each turret side, ahead of the spare
    # links; the hull side is only 1.7 high between fender and tow cable
    'assets/models/tank/tiger-i-e/model.glb': {'marks': [
        ('cross', (30, 23.2, -3), (-1, 0, 0), 3.4), ('cross', (-30, 23.2, -3), (1, 0, 0), 3.4),
    ]},
    # the Panther A from a print STL, in millimetres: the cross in the middle of each sloped turret side
    'assets/models/tank/panther-a-2/model.glb': {'marks': [
        ('cross', (30, 23, -8.5), (-1, 0, 0), 4), ('cross', (-30, 23, -8.5), (1, 0, 0), 4),
    ]},
    # the Panzerjäger-Triebwagen 51 from a 1:72 print STL, in millimetres: the cross on each sloped side, between the doors
    'assets/models/vehicle/train/panzerjaeger-triebwagen-51/model.glb': {'marks': [
        ('cross', (40, 30, 10), (-1, 0, 0), 9), ('cross', (-40, 30, 10), (1, 0, 0), 9),
    ]},
    # the Soviet armoured wagon with guns, in its STL's units: the star on each side, ahead of the doors
    'assets/models/vehicle/train/soviet-gun-wagon/model.glb': {'marks': [
        ('red star', (3, .85, -.7), (-1, 0, 0), .35), ('red star', (-3, .85, -.7), (1, 0, 0), .35),
    ]},
    # the armoured wagon and the command car of the 1:72 BP 45 print, in millimetres: the cross on each sloped side
    **{f'assets/models/vehicle/train/{car}/model.glb': {'marks': [
        ('cross', (40, 29, -20), (-1, 0, 0), 9), ('cross', (-40, 29, -20), (1, 0, 0), 9),
    ]} for car in ('armored-wagon', 'bp-command-car')},
    'assets/models/tank/panzer-iv/model.glb': {'marks': [
        ('cross', (30, 20, -1), (-1, 0, 0), 3), ('cross', (-30, 20, -1), (1, 0, 0), 3),
    ]},
    # the Jagdpanzer 38(t) from a print STL, in millimetres: the cross on each sloped side, behind the middle
    'assets/models/tank/jagdpanzer-38t/model.glb': {'marks': [
        ('cross', (30, 14, 6), (-1, 0, 0), 2.6), ('cross', (-30, 14, 6), (1, 0, 0), 2.6),
    ]},
    # the Somua S35 the Germans took over, from print STLs in millimetres with its front along +z: the cross on its left
    # side above the track skirts, which are too low for it, none on its right (owner)
    'assets/models/tank/somua-s35/model.glb': {'marks': [
        ('cross', (30, 12.5, -4), (-1, 0, 0), 2.2),
    ]},
    # and one the Partisans took from them in western Serbia in 1941: the red star where the cross is (owner)
    'assets/models/tank/somua-s35-partisan/model.glb': {'marks': [
        ('red star', (30, 12.5, -4), (-1, 0, 0), 3.2),
    ]},
    # the Renault R35, as the Somua, with its length along x: the cross on each side of its turret, as its hull sides
    # above the tracks are too low for one
    'assets/models/tank/renault-r35/model.glb': {'marks': [
        ('cross', (2, 17, 30), (0, 0, -1), 2.4), ('cross', (2, 17, -30), (0, 0, 1), 2.4),
    ]},
    # the Partisan Stuart with the Pak 40, from print STLs with its length along x: the red star on each side of its hull,
    # behind the gun shield
    'assets/models/tank/m3a3-stuart-pak40/model.glb': {'marks': [
        ('red star', (8, 14, 30), (0, 0, -1), 3.5), ('red star', (8, 14, -30), (0, 0, 1), 3.5),
    ]},
    # and the one with the Flakvierling, in millimetres along z: the red star on each side of its sponsons
    'assets/models/tank/m3a3-stuart-flak/model.glb': {'marks': [
        ('red star', (30, 23, 12), (-1, 0, 0), 4.5), ('red star', (-30, 23, 12), (1, 0, 0), 4.5),
    ]},
    # the radio cars from print STLs, with their length along x: the cross on each side of the upper hull
    # plate, behind the middle, above the mudguards, which a ray lower down meets first
    'assets/models/vehicle/armored-car/sdkfz-232-8rad/model.glb': {'marks': [
        ('cross', (4, 15, 30), (0, 0, -1), 2.4), ('cross', (4, 15, -30), (0, 0, 1), 2.4),
    ]},
    # the Marhayta print STLs (Telegram), length along z: the cross on each side of the hull, at its middle
    'assets/models/vehicle/armored-car/sdkfz-263-8rad/model.glb': {'marks': [
        ('cross', (36.0, 21.3, 0), (-1, 0, 0), 5.5), ('cross', (-36.0, 21.3, 0), (1, 0, 0), 5.5),
    ]},
    'assets/models/vehicle/armored-car/sdkfz-234-3/model.glb': {'marks': [
        ('cross', (36.9, 17.3, 0), (-1, 0, 0), 5.7), ('cross', (-36.9, 17.3, 0), (1, 0, 0), 5.7),
    ]},
    'assets/models/vehicle/armored-car/sdkfz-234-4/model.glb': {'marks': [
        ('cross', (36.9, 19.2, 0), (-1, 0, 0), 5.7), ('cross', (-36.9, 19.2, 0), (1, 0, 0), 5.7),
    ]},
    'assets/models/vehicle/armored-car/sdkfz-247/model.glb': {'marks': [
        ('cross', (33.8, 14.8, 0), (-1, 0, 0), 5.1), ('cross', (-33.8, 14.8, 0), (1, 0, 0), 5.1),
    ]},
    'assets/models/vehicle/armored-car/steyr-adgz/model.glb': {'marks': [
        ('cross', (35.5, 26, 8), (-1, 0, 0), 5.2), ('cross', (-35.5, 26, 8), (1, 0, 0), 5.2),
    ]},
    'assets/models/vehicle/armored-car/sdkfz-250-7/model.glb': {'marks': [
        ('cross', (35.6, 14.9, 0), (-1, 0, 0), 6.0), ('cross', (-35.6, 14.9, 0), (1, 0, 0), 6.0),
    ]},
    'assets/models/vehicle/armored-car/sdkfz-251-1-a/model.glb': {'marks': [
        ('cross', (34.3, 15.6, 0), (-1, 0, 0), 5.8), ('cross', (-34.3, 15.6, 0), (1, 0, 0), 5.8),
    ]},
    'assets/models/vehicle/armored-car/sdkfz-251-1-stuka/model.glb': {'marks': [
        ('cross', (42.8, 15.6, 0), (-1, 0, 0), 5.7), ('cross', (-42.8, 15.6, 0), (1, 0, 0), 5.7),
    ]},
    'assets/models/vehicle/armored-car/sdkfz-251-8/model.glb': {'marks': [
        ('cross', (36.6, 14.9, 0), (-1, 0, 0), 5.3), ('cross', (-36.6, 14.9, 0), (1, 0, 0), 5.3),
    ]},
    'assets/models/vehicle/armored-car/sdkfz-251-17/model.glb': {'marks': [
        ('cross', (34.9, 18.4, 0), (-1, 0, 0), 5.7), ('cross', (-34.9, 18.4, 0), (1, 0, 0), 5.7),
    ]},
    'assets/models/vehicle/armored-car/sdkfz-252/model.glb': {'marks': [
        ('cross', (32.7, 12.2, 0), (-1, 0, 0), 5.2), ('cross', (-32.7, 12.2, 0), (1, 0, 0), 5.2),
    ]},
    'assets/models/vehicle/armored-car/sdkfz-253/model.glb': {'marks': [
        ('cross', (35.6, 12.2, 0), (-1, 0, 0), 5.2), ('cross', (-35.6, 12.2, 0), (1, 0, 0), 5.2),
    ]},
    # the Sd.Kfz. 233 from SketchUp, with its nose along −z: the cross on each sloped upper side plate, behind the middle
    'assets/models/vehicle/armored-car/sdkfz-233-lowpoly/model.glb': {'marks': [
        ('cross', (100, 67.5, -15), (-1, 0, 0), 9), ('cross', (-100, 67.5, -15), (1, 0, 0), 9),
    ]},
    # the Hs 123 from a print STL, in metres with its nose along +z: the cross on each side of its fuselage, behind the
    # cockpit
    'assets/models/aircraft/henschel-hs-123/model.glb': {'marks': [
        ('cross', (10, 1, -.9), (-1, 0, 0), .35), ('cross', (-10, 1, -.9), (1, 0, 0), .35),
    ]},
    # the Red Army's: the red star on each side of the turret, or of the casemate, or of the hull
    'assets/models/tank/su-85/model.glb': {'marks': [
        ('red star', (8, 2.92, -3.2), (-1, 0, 0), .75), ('red star', (-8, 2.92, -3.2), (1, 0, 0), .75),
    ]},
    'assets/models/tank/t-34-lowpoly/model.glb': {'marks': [
        ('red star', (5, .6, 0), (-1, 0, 0), .28), ('red star', (-5, .6, 0), (1, 0, 0), .28),
    ]},
    'assets/models/tank/t-34-85/model.glb': {'marks': [
        ('red star', (800, 72, -20), (-1, 0, 0), 40), ('red star', (-800, 72, -20), (1, 0, 0), 40),
    ]},
    'assets/models/tank/t-34-85-zis-s-53/model.glb': {'marks': [
        ('red star', (.5, 2, 8), (0, 0, -1), .4), ('red star', (.5, 2, -8), (0, 0, 1), .4),
    ]},
    # the T-28 of the print kit, in tenths of a metre with its front along -x: the red star on each side of the turret, on the
    # long rear facet of its side (an estimate: no source settles the markings of 1941); the turret is already a node of its
    # own (scripts/glb-turret.py), so the stars go under it
    'assets/models/tank/t-28/model.glb': {'under': 'turret', 'marks': [
        ('red star', (-1.5, 41.5, 30), (0, 0, -1), 7), ('red star', (-1.5, 41.5, -30), (0, 0, 1), 7),
    ]},
    'assets/models/vehicle/armored-car/ba-64/model.glb': {'marks': [
        ('red star', (100, -18, -4), (-1, 0, 0), 8), ('red star', (-100, -18, -4), (1, 0, 0), 8),
    ]},
    # the western Allies': the white star on each side of the hull
    'assets/models/tank/sherman-v/model.glb': {'marks': [
        ('white star', (5, 1.5, -.4), (-1, 0, 0), .38), ('white star', (-5, 1.5, -.4), (1, 0, 0), .38),
    ]},
    'assets/models/tank/m4-sherman-lowpoly/model.glb': {'marks': [
        ('white star', (5, 1.75, .3), (-1, 0, 0), .5), ('white star', (-5, 1.75, .3), (1, 0, 0), .5),
    ]},
    # AR-42 lowpoly models: the cross on each side of the hull, the German aircraft's also under and over each wing
    'assets/models/tank/panzer-III-lowpoly/model.glb': {'marks': [
        ('cross', (5, .62, 0), (-1, 0, 0), .26), ('cross', (-5, .62, 0), (1, 0, 0), .26),
    ]},
    'assets/models/tank/panzer-III-ausf-e/model.glb': {'marks': [
        ('cross', (5, .69, .2), (-1, 0, 0), .16), ('cross', (-5, .69, .2), (1, 0, 0), .16),
    ]},
    'assets/models/tank/panzer-ii-lowpoly-2/model.glb': {'marks': [
        ('cross', (-.3, 1.33, 5), (0, 0, -1), .18), ('cross', (-.3, 1.33, -5), (0, 0, 1), .18),
    ]},
    'assets/models/aircraft/messerschmitt-bf-109-lowpoly-2/model.glb': {'marks': [
        ('cross', (5, .02, -.95), (-1, 0, 0), .14), ('cross', (-5, .02, -.95), (1, 0, 0), .14),
        ('cross', (1, 5, -.07), (0, -1, 0), .22, (0, 0, 1)), ('cross', (-1, 5, -.07), (0, -1, 0), .22, (0, 0, 1)),
    ]},
    'assets/models/aircraft/junkers-ju-87-lowpoly/model.glb': {'marks': [
        ('cross', (10, 0, -.5), (-1, 0, 0), .36), ('cross', (-10, 0, -.5), (1, 0, 0), .36),
        ('cross', (3.3, 10, 1.5), (0, -1, 0), .55, (0, 0, 1)), ('cross', (-3.3, 10, 1.5), (0, -1, 0), .55, (0, 0, 1)),
    ]},
    # the Corsair, its nose along +x: the star and bars on each side of the fuselage and on the upper left wing
    'assets/models/aircraft/vought-f4u-corsair-lowpoly/model.glb': {'marks': [
        ('star and bars', (-4, .5, 20), (0, 0, -1), 2.4), ('star and bars', (-4, .5, -20), (0, 0, 1), 2.4),
        ('star and bars', (1, 20, 6), (0, -1, 0), 2.6, (1, 0, 0)),
    ]},
    # AR-40 print STLs, in millimetres with the nose along +z: the mark on the flat plate of each side, measured by rays
    'assets/models/tank/sherman-firefly/model.glb': {'marks': [
        ('white star', (30, 15, -12), (-1, 0, 0), 4), ('white star', (-30, 15, -12), (1, 0, 0), 4),
    ]},
    'assets/models/tank/m5a1-stuart/model.glb': {'marks': [
        ('white star', (30, 14.8, -5), (-1, 0, 0), 2.6), ('white star', (-30, 14.8, -5), (1, 0, 0), 2.6),
    ]},
    'assets/models/vehicle/truck/opel-maultier/model.glb': {'marks': [
        ('cross', (30, 15.25, -12), (-1, 0, 0), 2.4), ('cross', (-30, 15.25, -12), (1, 0, 0), 2.4),
    ]},
    # the B-17, its nose along +z and its left wing along +x: the star and bars on the upper left wing, the lower right
    # one, pointing to the nose, and on each side of the fuselage, ahead of the tail
    'assets/models/aircraft/boeing-b-17-flying-fortress/model.glb': {'marks': [
        ('star and bars', (430, 500, 137), (0, -1, 0), 140, (0, 0, 1)),
        ('star and bars', (-430, -500, 137), (0, 1, 0), 140, (0, 0, 1)),
        ('star and bars', (600, -48, -150), (-1, 0, 0), 110), ('star and bars', (-600, -48, -150), (1, 0, 0), 110),
    ]},
}


def star(draw, box, fill, edge):
    """A five-pointed star upright in `box`, filled with `fill` and edged with `edge`, if any."""
    left, top, right, bottom = box
    x, y, reach = (left + right) / 2, (top + bottom) / 2 + (bottom - top) * .03, (right - left) * .47
    points = [(x + reach * (1 if k % 2 == 0 else .382) * np.sin(k * np.pi / 5),
               y - reach * (1 if k % 2 == 0 else .382) * np.cos(k * np.pi / 5)) for k in range(10)]
    draw.polygon(points, fill=fill, outline=edge, width=5 if edge else 0)


def star_and_bars(draw, box):
    """
    The American aircraft marking from September 1943: a white star in a blue disc, a white bar on each side, a disc's
    radius long and half of it high, all edged in blue.
    """
    left, top, right, bottom = box
    x, y = (left + right) / 2, (top + bottom) / 2
    edge = (bottom - top) / 32
    radius = (bottom - top) / 2 - edge
    for grow, colour in ((edge, INSIGNIA_BLUE), (0, (235, 235, 230, 255))):
        draw.rectangle((x - 2 * radius - grow, y - radius / 4 - grow, x + 2 * radius + grow, y + radius / 4 + grow), colour)
    draw.ellipse((x - radius - edge, y - radius - edge, x + radius + edge, y + radius + edge), INSIGNIA_BLUE)
    star(draw, (x - radius, y - radius, x + radius, y + radius), (235, 235, 230, 255), None)


def picture(number):
    """
    The image of the markings: the Balkenkreuz of 1940 to 1943, a black cross edged in white, its arms reaching its
    ends black; the red star of the Red Army and the partisans, edged in white; the white star of the western Allies;
    the star and bars of American aircraft; and the turret number in red edged in white.
    """
    image = Image.new('RGBA', (WIDE, HIGH), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)
    left, top, right, bottom = REGIONS['cross']
    size = right - left
    middle, reach = size / 2, size * .46

    def arms(thickness, colour):
        half = size * thickness / 2
        draw.rectangle((left + middle - reach, top + middle - half, left + middle + reach, top + middle + half), colour)
        draw.rectangle((left + middle - half, top + middle - reach, left + middle + half, top + middle + reach), colour)
    arms(.34, (255, 255, 255, 255))
    # the white edges stop short of the black ends of the arms
    for x0, y0, x1, y1 in ((0, 0, .08, 1), (.92, 0, 1, 1), (0, 0, 1, .08), (0, .92, 1, 1)):
        draw.rectangle((left + x0 * size, top + y0 * size, left + x1 * size, top + y1 * size), (0, 0, 0, 0))
    arms(.2, (20, 20, 20, 255))
    star(draw, REGIONS['red star'], (180, 25, 25, 255), (235, 235, 230, 255))
    star(draw, REGIONS['white star'], (235, 235, 230, 255), None)
    star_and_bars(draw, REGIONS['star and bars'])
    if number:
        left, top, right, bottom = REGIONS['number']
        font = ImageFont.truetype('arialbd.ttf', int((bottom - top) * .86))
        draw.text(((left + right) / 2, (top + bottom) / 2), number, font=font, anchor='mm', fill=(170, 30, 25, 255),
                  stroke_width=6, stroke_fill=(235, 235, 230, 255))
    out = io.BytesIO()
    image.save(out, 'PNG', optimize=True)
    return out.getvalue()


def first_hit(faces, start, towards):
    """Where a ray from `start` along `towards` first meets one of `faces`, and the face's normal against the ray."""
    a, b, c = faces[:, 0], faces[:, 1], faces[:, 2]
    e1, e2 = b - a, c - a
    p = np.cross(towards, e2)
    det = (e1 * p).sum(1)
    ok = np.abs(det) > 1e-12
    det = np.where(ok, det, 1)
    s = start - a
    u = (s * p).sum(1) / det
    q = np.cross(s, e1)
    v = (towards * q).sum(1) / det
    t = (e2 * q).sum(1) / det
    hit = ok & (u >= 0) & (v >= 0) & (u + v <= 1) & (t > 0)
    assert hit.any(), f'no part of the model on the ray from {start}'
    k = np.where(hit, t, np.inf).argmin()
    normal = np.cross(e1[k], e2[k])
    normal /= np.linalg.norm(normal)
    return start + towards * t[k], normal if normal @ towards < 0 else -normal


def frame(point, normal, width, region, up=(0, 1, 0)):
    """
    The corner a marking `width` wide upright on its plate at `point` starts from, its top along `up`, and its steps
    across and down.
    """
    left, top, right, bottom = region
    height = width * (bottom - top) / (right - left)
    up = np.array(up, float)
    up -= normal * (normal @ up)
    up /= np.linalg.norm(up)
    across = np.cross(-normal, up) * width
    return point - across / 2 + up * height / 2, across, -up * height


def fitted(faces, point, normal, width, region, up):
    """
    The plane a marking faces out of, on a plate not quite flat, as a turret's side bent over facets or a cast turret:
    the one that fits the armour under its whole face.
    """
    for _ in range(2):
        corner, across, down = frame(point, normal, width, region, up)
        spots = [corner + across * a + down * b for a in np.linspace(0, 1, 5) for b in np.linspace(0, 1, 5)]
        under = np.array([first_hit(faces, spot + normal * width, -normal)[0] for spot in spots])
        point = under.mean(0)
        plane = np.linalg.svd(under - point)[2][2]
        normal = plane if plane @ normal > 0 else -plane
    return point, normal


def laid(faces, point, normal, width, region, lift, up):
    """
    A marking as a grid of squares, each corner laid onto the armour under it and `lift` above it, so it follows a bent
    plate, its picture coordinates, and its triangles: the coarsest grid of GRIDS whose squares stay within FLAT of the lift
    from the finest, so a flat plate takes one square, two triangles. A corner over a gap, as past the edge of a plate, stays in
    the plane of the marking.
    """
    corner, across, down = frame(point, normal, width, region, up)
    left, top, right, bottom = region
    finest = GRIDS[-1]

    def grid(steps):
        positions, normals, uvs = [], [], []
        for b in np.linspace(0, 1, steps + 1):
            for a in np.linspace(0, 1, steps + 1):
                spot = corner + across * a + down * b
                under, facing = first_hit(faces, spot + normal * width, -normal)
                if abs((under - spot) @ normal) > width / 4:
                    under, facing = spot, normal
                positions.append(under + facing * lift)
                normals.append(facing)
                uvs.append(((left + (right - left) * a) / WIDE, (top + (bottom - top) * b) / HIGH))
        return np.array(positions), np.array(normals), np.array(uvs)

    fine = grid(finest)[0].reshape(finest + 1, finest + 1, 3)
    for steps in GRIDS:
        positions, normals, uvs = grid(steps)
        if steps == finest or off(positions.reshape(steps + 1, steps + 1, 3), fine) < FLAT * lift:
            break
    row = steps + 1
    triangles = [[k, k + row, k + 1, k + 1, k + row, k + row + 1]
                 for k in (b * row + a for b in range(steps) for a in range(steps))]
    return positions, normals, uvs, np.array(triangles).reshape(-1)


def off(coarse, fine):
    """How far the finest grid's corners stand off the squares of a coarser one, bilinear between its corners."""
    steps, finest = len(coarse) - 1, len(fine) - 1
    worst = 0
    for j in range(finest + 1):
        for i in range(finest + 1):
            u, v = i * steps / finest, j * steps / finest
            a, b = min(int(u), steps - 1), min(int(v), steps - 1)
            s, t = u - a, v - b
            p = (coarse[b, a] * (1 - s) * (1 - t) + coarse[b, a + 1] * s * (1 - t) + coarse[b + 1, a] * (1 - s) * t
                 + coarse[b + 1, a + 1] * s * t)
            worst = max(worst, np.linalg.norm(p - fine[j, i]))
    return worst


def marked(gltf, binary, number, marks, under=None):
    """The model's bytes with its `marks` laid on it as one mesh of its own, under a node named NAME: at the top, or, for a
    model whose turret is already a node, under the node named `under`, so the marks turn with it."""
    # markings laid before give way to the new ones, in the same node
    holder = next((i for i, node in enumerate(gltf['nodes']) if node.get('name') == NAME), None)
    if holder is not None:
        gltf['nodes'][holder].pop('mesh', None)
    world = skin.worlds(gltf)
    faces = []
    for i, node in enumerate(gltf['nodes']):
        if 'mesh' in node and i in world:
            for primitive in gltf['meshes'][node['mesh']]['primitives']:
                local = skin.accessor(gltf, binary, primitive['attributes']['POSITION'])
                points = (np.c_[local, np.ones(len(local))] @ world[i].T)[:, :3]
                triangles = skin.accessor(gltf, binary, primitive['indices']).astype(np.int64).reshape(-1, 3)
                faces.append(points[triangles])
    faces = np.concatenate(faces)
    lift = LIFT * (faces.reshape(-1, 3).max(0) - faces.reshape(-1, 3).min(0)).max()
    positions, normals, uvs, indices = [], [], [], []
    for kind, start, towards, width, *up in marks:
        up = up[0] if up else (0, 1, 0)
        point, normal = fitted(faces, *first_hit(faces, np.array(start, float), np.array(towards, float)), width,
                               REGIONS[kind], up)
        *data, triangles = laid(faces, point, normal, width, REGIONS[kind], lift, up)
        indices.append(triangles + sum(len(values) for values in positions))
        for into, values in zip((positions, normals, uvs), data):
            into.append(values)
    positions, normals, uvs = (np.concatenate(values).astype(np.float32) for values in (positions, normals, uvs))
    if under:
        parent = next(i for i, node in enumerate(gltf['nodes']) if node.get('name') == under)
        inverse = np.linalg.inv(world[parent])
        positions = (np.c_[positions, np.ones(len(positions))] @ inverse.T)[:, :3].astype(np.float32)
        normals = (normals @ inverse[:3, :3].T).astype(np.float32)
    indices = np.concatenate(indices).astype(np.uint32)
    image = picture(number)
    binary += b'\0' * (-len(binary) % 4)
    image_view = {'bufferView': len(gltf['bufferViews']), 'mimeType': 'image/png', 'name': NAME}
    gltf.setdefault('images', []).append(image_view)
    gltf['bufferViews'].append({'buffer': 0, 'byteOffset': len(binary), 'byteLength': len(image)})
    binary += image
    gltf['buffers'][0]['byteLength'] = len(binary)
    sampler = {'magFilter': 9729, 'minFilter': 9987, 'wrapS': 33071, 'wrapT': 33071}
    samplers = gltf.setdefault('samplers', [])
    if sampler not in samplers:
        samplers.append(sampler)
    gltf.setdefault('textures', []).append({'source': len(gltf['images']) - 1, 'sampler': samplers.index(sampler)})
    paint = {'baseColorTexture': {'index': len(gltf['textures']) - 1}, 'metallicFactor': 0, 'roughnessFactor': .9}
    gltf.setdefault('materials', []).append({'name': NAME, 'alphaMode': 'MASK', 'alphaCutoff': .5,
                                             'pbrMetallicRoughness': paint})
    attributes = {}
    for name, data, kind in (('POSITION', positions, 'VEC3'), ('NORMAL', normals, 'VEC3'), ('TEXCOORD_0', uvs, 'VEC2')):
        accessor = {'componentType': 5126, 'count': len(data), 'type': kind}
        if name == 'POSITION':
            accessor.update(min=data.min(0).tolist(), max=data.max(0).tolist())
        binary, attributes[name] = pieces.appended(gltf, binary, data.tobytes(), accessor, 34962)
    binary, index = pieces.appended(gltf, binary, indices.tobytes(),
                                    {'componentType': 5125, 'count': len(indices), 'type': 'SCALAR'}, 34963)
    gltf['meshes'].append({'name': NAME, 'primitives': [
        {'attributes': attributes, 'indices': index, 'material': len(gltf['materials']) - 1}]})
    if holder is None:
        gltf['nodes'].append({'name': NAME})
        if under:
            gltf['nodes'][parent].setdefault('children', []).append(len(gltf['nodes']) - 1)
        else:
            gltf['scenes'][gltf.get('scene', 0)]['nodes'].append(len(gltf['nodes']) - 1)
        holder = len(gltf['nodes']) - 1
    gltf['nodes'][holder]['mesh'] = len(gltf['meshes']) - 1
    return binary


if __name__ == '__main__':
    for path in sys.argv[1:] or MARKINGS:
        markings = MARKINGS[Path(path).as_posix()]
        gltf, binary = skin.glb.read(Path(path))
        binary = marked(gltf, binary, markings.get('number'), markings['marks'], markings.get('under'))
        parts.save(Path(path), gltf, binary)
