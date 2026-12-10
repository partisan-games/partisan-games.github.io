"""Cut a tank's turret and gun out of its GLB model, so a game turns the turret and raises the gun (AR-45). The turret is
the faces of every part whose centres lie in any of its boxes, and every face of the parts named in `turret nodes`; the
gun is those of them in any of the gun's boxes or parts named in `gun nodes`. A turret of its own pieces that
stands on hull parts of about its height (the T-28's) is taken by `turret pieces`: every piece whose faces all lie in
the boxes. A box bounds the Blender coordinates of
the imported model (z up, x to the side), each axis given only where it is bounded; tracks and tyres never go, and a
piece mostly inside goes whole, as a barrel whose underside dips below the box. The turret turns about the upright axis
through the middle of its faces below `ring` plus a margin, or through `axis` (x, y) where that middle is not the axis of the hull's ring, at `ring` height, and its node faces the gun's way, so a
game turns it with `rotateY`; the gun is the turret's child and turns about the line across it through `trunnion` with
`rotation.x`, from `elevation[0]` to `elevation[1]` degrees, as the real gun, kept in its extras. A part `muzzle` sits
at the tip of the barrel, for the flash. Both carry `moves` in their extras, which keeps them out of the merge of still
parts; the markings on the turret go with it. Where the turret is parts of its own, `turret nodes` cut it: a box low
enough for the turret's bottom also takes the hull roof round it, which then turns with the turret.

blender -b --factory-startup -P scripts/glb-turret.py -- model.glb [out.glb]

A model under Draco first goes through `node scripts/glb-draco.mjs --undo`; markings are put on before
(`scripts/glb-decals.py`), as a second run would not find those on the turret. A model with baked shade loses it here
and is baked again with `python -B scripts/glb-bake-occlusion.py --moving=turret,gun`; then the pictures go to WebP
(`scripts/glb-textures-webp.py`) and the geometry back under Draco. Check renders with the turret turned.
"""
import json
import math
import struct
import sys

import bpy
from mathutils import Matrix, Vector

TURRETS = {
    # the print STL: the turret is everything painted above the hull roof, the gun what stands ahead of its front plate;
    # it lays its gun from -8 to +20 degrees, the 7.5 cm KwK 37 and 40 alike (Jentz, Panzer Tracts 4)
    'assets/models/tank/panzer-iv/model.glb': {
        'turret': [{'z': (17.1, None), 'y': (None, 7)}, {'z': (18.5, None)}],
        'gun': [{'y': (6, None)}],
        'ring': 17, 'trunnion': (0, 5.5, 20.2), 'elevation': (-8, 20),
    },
    # the 5 cm KwK 39 lays from -10 to +20 degrees (Jentz, Panzer Tracts 3-3)
    'assets/models/tank/panzer-iii-l/model.glb': {
        'turret': [{'z': (16.6, None), 'y': (None, 18.5), 'x': (-9.5, 9.5)}],
        'gun': [{'y': (None, -10.5), 'z': (17.5, None)}],
        'ring': 16.5, 'trunnion': (.6, -9.5, 19.4), 'elevation': (-10, 20),
    },
    # the same print with the short 7.5 cm KwK 37, laid in the same mount (Jentz, Panzer Tracts 3-3)
    'assets/models/tank/panzer-iii-n/model.glb': {
        'turret': [{'z': (16.6, None), 'y': (None, 13), 'x': (-9.5, 9.5)}],
        'gun': [{'y': (None, -11.5), 'z': (17.5, None)}],
        'ring': 16.5, 'trunnion': (.55, -11, 19.4), 'elevation': (-10, 20),
    },
    # the APX 1 CE turret of the Somua S35, the Germans' and the Partisans' alike; its 47 mm SA 35 lays from -18 to +18
    # degrees (littlewars.se/french1940/s35.html, quartermastersection.com)
    **{f'assets/models/tank/{name}/model.glb': {
        'turret': [{'z': (17.15, None), 'y': (-25, 2), 'x': (-7.5, 7.5)}],
        'gun': [{'y': (None, -14.5), 'z': (18, None), 'x': (-3.5, .5)}],
        'ring': 17, 'trunnion': (-1.5, -13, 19.4), 'elevation': (-18, 18),
    } for name in ('somua-s35', 'somua-s35-partisan')},
    # the APX-R turret of the Renault R35; its 37 mm SA 18 lays from -16 to +20 degrees (littlewars.se/french1940/r35.html)
    'assets/models/tank/renault-r35/model.glb': {
        'turret': [{'z': (14.25, None), 'x': (-9, 8), 'y': (-7.5, 7.5)}],
        'gun': [{'x': (None, -5.8), 'z': (13.5, None)}],
        'ring': 14.2, 'trunnion': (-4.5, -.6, 16), 'elevation': (-16, 20),
    },
    # the T-28 of the print kit, its front along -x: the main turret is every piece wholly above the hull's ring, its 76.2 mm
    # KT-28 lays from -5 to +25 degrees (War Thunder wiki, T-28 1938; tank-afv.com); the turret turns about the axis of the
    # hull's ring, which is not the middle of its skirt
    'assets/models/tank/t-28/model.glb': {
        'turret': [], 'turret pieces': [{'z': (32.5, None), 'x': (-46, 20), 'y': (-18, 18)}],
        'gun': [{'x': (None, -28.4), 'y': (-4.5, 4.5), 'z': (35, None)}],
        'ring': 33, 'axis': (-11.9, 0), 'trunnion': (-28.4, 0, 41.5), 'elevation': (-5, 25),
    },
    # the Panther A; its 7.5 cm KwK 42 lays from -8 to +18 degrees (Jentz, Germany's Panther Tank)
    'assets/models/tank/panther-a-2/model.glb': {
        'turret': [{'z': (21.6, None), 'y': (None, 25), 'x': (-11, 11)}],
        'gun': [{'y': (None, -1.3)}],
        'ring': 21.3, 'trunnion': (.1, -1, 23), 'elevation': (-8, 18),
    },
    # the Tiger E; its 8.8 cm KwK 36 lays from -8 to +15 degrees (Tiger I workshop manual of the Tank Museum, Bovington)
    'assets/models/tank/tiger-i-e/model.glb': {
        'turret': [{'z': (21.6, None), 'y': (None, 28), 'x': (-13.5, 14)}],
        'gun': [{'y': (None, -5)}],
        'ring': 21.3, 'trunnion': (0, -4, 22.7), 'elevation': (-8, 15),
    },
    # the Panzer I; its twin MG 13 lay from -12 to +18 degrees (landmarkscout.com, Panzerkampfwagen I Ausf. A)
    'assets/models/tank/panzer-i/model.glb': {
        'turret': [{'z': (13.6, None)}],
        'gun': [{'x': (None, -5.5)}],
        'ring': 13.4, 'trunnion': (-5, 2.5, 16), 'elevation': (-12, 18),
    },
    # the L6/40, its front along +x; its 20 mm Breda 35 lays from -12 to +20 degrees (tanks-encyclopedia.com, L6/40)
    'assets/models/tank/l6-40/model.glb': {
        'turret': [{'z': (76.5, None)}],
        'gun': [{'x': (44, None), 'z': (78, None)}],
        'ring': 76, 'trunnion': (44, 9.4, 88.7), 'elevation': (-12, 20),
    },
    # the Nimród's open turret; its 40 mm Bofors 36.M lays from -4 to +85 degrees (en.avtotachki.com, 40M Nimród)
    'assets/models/tank/nimrod/model.glb': {
        'turret': [{'z': (16.6, None), 'y': (None, 15)}],
        'gun': [{'y': (None, -11), 'z': (16, None), 'x': (-1.2, 1.2)}],
        'ring': 16.5, 'trunnion': (0, -9, 18.9), 'elevation': (-4, 85),
    },
    # Shermans with their front along -x; the 75 mm M3 in the M34 mount and the 76 mm M1 in the M62 alike lay from -10 to
    # +25 degrees (Hunnicutt, Sherman; tankarchives.com, The Longest Millimeter)
    'assets/models/tank/m4a1-sherman/model.glb': {
        'turret': [{'z': (77, None), 'x': (-50, 52), 'y': (-42, 42)}, {'x': (None, -40), 'z': (80, None), 'y': (-10, 10)}],
        'gun': [{'x': (None, -40), 'z': (80, None), 'y': (-10, 10)}],
        'ring': 77, 'trunnion': (-38, 0, 85.7), 'elevation': (-10, 25),
    },
    'assets/models/tank/m4a3-sherman/model.glb': {
        'turret': [{'z': (77, None), 'x': (-48, 45), 'y': (-42, 42)}, {'x': (None, -40), 'z': (80, None), 'y': (-8, 8)}],
        'gun': [{'x': (None, -40), 'z': (80, None), 'y': (-8, 8)}],
        'ring': 77, 'trunnion': (-38, 0, 85.5), 'elevation': (-10, 25),
    },
    'assets/models/tank/sherman-76-lowpoly/model.glb': {
        'turret': [{'z': (74, None), 'x': (-45, 95), 'y': (-42, 42)}, {'x': (None, -45), 'z': (80, None), 'y': (-8, 8)}],
        'gun': [{'x': (None, -45), 'z': (80, None), 'y': (-8, 8)}],
        'ring': 73.5, 'trunnion': (-42, 0, 87.2), 'elevation': (-10, 25),
    },
    # the Toldi I; no source gives its 20 mm 36.M's laying, so it rises about as the L-60 it was built from and the Csaba
    # with the same gun, to +25 degrees, and dips less than their -10, as an unsure dip is kept small (owner)
    'assets/models/tank/toldi/model.glb': {
        'turret': [{'z': (14.6, None), 'y': (None, 9.5)}],
        'gun': [{'y': (None, -12), 'z': (15, None), 'x': (-2, 4)}],
        'ring': 14.5, 'trunnion': (1, -11, 17.55), 'elevation': (-5, 25),
    },
    # the downloaded lowpoly Panzer III, its turret and gun parts of their own; the gun lays as the others of the Panzer III
    'assets/models/tank/panzer-III-lowpoly/model.glb': {
        'turret': [{'z': (.42, None)}], 'gun nodes': ['Gun_Material.001_0'],
        'ring': .4, 'trunnion': (0, -.8, .6), 'elevation': (-10, 20),
    },
    # the downloaded lowpoly T-34, its gun a part of its own; the 76 mm F-34 lays from -5 to +25 degrees (Zaloga, T-34/76
    # Medium Tank 1941-45)
    'assets/models/tank/t-34-lowpoly/model.glb': {
        'turret': [{'z': (.42, None)}], 'gun nodes': ['Gun_Material_0'],
        'ring': .4, 'trunnion': (0, -.9, .55), 'elevation': (-5, 25),
    },
    # two downloaded lowpoly Panzer II; the 2 cm KwK 30 lays from -9.5 to +20 degrees (Wikipedia, 2 cm KwK 30)
    'assets/models/tank/panzer-ii-lowpoly-2/model.glb': {
        'turret': [{'z': (1.45, None)}], 'gun nodes': ['Cylinder.002_Gun_0'],
        'ring': 1.45, 'trunnion': (-1, .05, 1.7), 'elevation': (-9.5, 20),
    },
    'assets/models/tank/panzer-ii-lowpoly/model.glb': {
        'turret': [{'z': (399, None)}],
        'gun': [{'y': (330, None), 'z': (400, None)}],
        'ring': 397, 'trunnion': (-71, 310, 457), 'elevation': (-9.5, 20),
    },
    # the downloaded Panzer III E of many parts; its 3.7 cm KwK 36 lays as the later guns of the Panzer III
    'assets/models/tank/panzer-iii-ausf-e/model.glb': {
        'turret': [{'z': (.79, None), 'y': (-1.1, .45)}],
        'gun': [{'y': (None, -.5), 'z': (.85, None)}],
        'ring': .78, 'trunnion': (.05, -.45, .95), 'elevation': (-10, 20),
    },
    'assets/models/tank/panzer-ii/model.glb': {
        'turret nodes': ['Object_10', 'Object_12'], 'gun nodes': ['Object_6', 'Object_8'],
        'ring': 2.4, 'trunnion': (1.6, .35, 2.75), 'elevation': (-9.5, 20),
    },
    # the IS-2; its 122 mm D-25T lays from -3 to +20 degrees (Zaloga, IS-2 Heavy Tank 1944-73)
    'assets/models/tank/is-2-lowpoly/model.glb': {
        'turret': [{'z': (361, None)}],
        'gun': [{'y': (100, None), 'z': (360, None)}],
        'ring': 355, 'trunnion': (3, 95, 400), 'elevation': (-3, 20),
    },
    # the Panzer 38(t); its 3.7 cm KwK 38(t) lays from -10 to +25 degrees (tanks-encyclopedia.com, Panzer 38(t))
    'assets/models/tank/panzer-38t/model.glb': {
        'turret': [{'z': (1.45, None), 'y': (-1.15, .9)}, {'y': (None, -.8), 'z': (1.5, None), 'x': (-.45, .45)}],
        'gun': [{'y': (None, -.8), 'z': (1.5, None), 'x': (-.45, .45)}],
        'ring': 1.42, 'trunnion': (0, -.85, 1.62), 'elevation': (-10, 25),
    },
    # the textured Panzer I A, its front along -x
    'assets/models/tank/panzer-i-ausf-a/model.glb': {
        'turret': [{'z': (47.2, None), 'x': (None, 655)}],
        'gun': [{'x': (None, 575), 'z': (57, None), 'y': (37, 67)}],
        'ring': 47, 'trunnion': (580, 46.5, 60), 'elevation': (-12, 18),
    },
    'assets/models/tank/panzer-iii-heavy/model.glb': {
        'turret': [], 'turret nodes': ['PZ3_Torre', 'PZ3_Escotilha_1', 'PZ3_Escotilha_2', 'PZ3_Mantelete', 'PZ3_Arma'],
        'gun': [{'y': (None, -1.45), 'z': (1.7, None), 'x': (-.35, .45)}],
        'ring': 1.55, 'trunnion': (.07, -1.3, 1.93), 'elevation': (-10, 20),
    },
    'assets/models/tank/m4-sherman-lowpoly/model.glb': {
        'turret': [], 'turret nodes': ['Object_55', 'Object_56', 'Object_58', 'Object_59'], 'gun nodes': ['Object_57'],
        'ring': 2.05, 'trunnion': (0, -.85, 2.4), 'elevation': (-10, 25),
    },
    # the T-34-85; its 85 mm ZiS-S-53 lays from -5 to +20 degrees (Zaloga, T-34-85 Medium Tank 1944-94)
    'assets/models/tank/t-34-85/model.glb': {
        'turret': [{'z': (42, None), 'x': (30, 255), 'y': (-130, None)}],
        'gun': [{'y': (175, None), 'z': (55, None)}],
        'ring': 44, 'trunnion': (145, 150, 80), 'elevation': (-5, 20),
    },
    # the Partisans' Stuart with a captured 2 cm Flakvierling 38 in place of its turret; the four guns lay from -10 to
    # +100 degrees (Wikipedia, 2 cm Flak 30/38/Flakvierling)
    'assets/models/tank/m3a3-stuart-flak/model.glb': {
        'turret': [{'z': (30, None), 'x': (-19.5, 19.5), 'y': (-26, 29)}],
        'gun': [{'z': (33, None), 'x': (-12, 12)}],
        'ring': 29.5, 'trunnion': (0, 0, 41), 'elevation': (-10, 100),
    },
    'assets/models/tank/sherman-us/model.glb': {
        'turret': [{'z': (230, None), 'x': (-140, 140)}, {'x': (135, None), 'y': (-15, 15), 'z': (255, None)}],
        'gun': [{'x': (135, None), 'y': (-15, 15), 'z': (255, None)}],
        'ring': 225, 'trunnion': (130, 0, 276), 'elevation': (-10, 25),
    },
    # the Firefly; its 17-pounder dips less than the American gun, -5 to +20 degrees (secretprojects.co.uk)
    'assets/models/tank/sherman-firefly/model.glb': {
        'turret': [{'z': (21, None)}],
        'gun': [{'y': (None, -6), 'z': (21, None)}],
        'ring': 20.5, 'trunnion': (0, -6, 22.8), 'elevation': (-5, 20),
    },
    # the M5A1; its 37 mm M6 in the M44 mount lays from -10 to +20 degrees (afvdatabase.com, Light Tank M5 Stuart)
    'assets/models/tank/m5a1-stuart/model.glb': {
        # the turret and its gun alone, not the hull roof ahead of the turret
        'turret': [{'z': (18.7, None), 'y': (-12, 9)}, {'y': (-15.5, -12), 'z': (17, None), 'x': (-6, 6)},
                   {'y': (None, -15), 'z': (17.5, None), 'x': (-2, 2)}],
        'gun': [{'y': (-15.5, -12), 'z': (17, None), 'x': (-6, 6)}, {'y': (None, -15), 'z': (17.5, None), 'x': (-2, 2)}],
        'ring': 18.5, 'trunnion': (0, -12, 18.9), 'elevation': (-10, 20),
    },
    'assets/models/tank/panzer-iv-ausf-g/model.glb': {
        'turret nodes': ['Object_19', 'Object_25', 'Object_27'], 'gun nodes': ['Object_7', 'Object_39'],
        'ring': .6, 'trunnion': (.25, 0, .7), 'elevation': (-8, 20),
    },
    'assets/models/tank/sherman-v/model.glb': {
        'turret': [{'z': (2, None)}],
        'gun': [{'y': (None, -1.15), 'z': (2, None), 'x': (-.35, .35)}],
        'ring': 1.95, 'trunnion': (.01, -1.1, 2.2), 'elevation': (-10, 25),
    },
    'assets/models/tank/t-34-85-zis-s-53/model.glb': {
        'turret': [{'z': (1.9, None)}], 'turret nodes': ['Object_38'], 'gun nodes': ['Object_40'],
        'ring': 1.85, 'trunnion': (1.8, 0, 2), 'elevation': (-5, 20),
    },
    'assets/models/tank/panzer-III-detailed/model.glb': {
        'turret': [{'z': (.6, None)}],
        'gun': [{'y': (None, -.95), 'z': (.6, None)}],
        'ring': .58, 'trunnion': (.4, -.9, .84), 'elevation': (-10, 20),
    },
    # the Sd.Kfz. 222, its front along +x: an open-topped turret, its sloping skirt and mesh frame in one piece above
    # the hull roof, and the 2 cm KwK 30 with its mount. The laying is an estimate: the KwK 30 dips to -9.5 degrees
    # (Wikipedia, 2 cm KwK 30) and the same open turret of the Sd.Kfz. 234/1 raises its gun to +70 (Wikipedia, Sd.Kfz. 234)
    'assets/models/vehicle/armored-car/sdkfz-222/model.glb': {
        'turret': [{'z': (7.03, None), 'x': (90.8, 101), 'y': (-132.3, -125.3)}],
        'gun': [{'x': (97.9, None), 'y': (-129, -128.5)}, {'x': (95.8, 97.9), 'y': (-129.1, -128.35), 'z': (7.3, 8.3)}],
        'ring': 7, 'trunnion': (96, -128.7, 7.8), 'elevation': (-9.5, 70),
    },
    # the Sd.Kfz. 234/2 Puma, its front along +y: the hexagonal turret above the deck, and the 5 cm KwK 39/1 with its
    # mantlet; the gun lays from -10 to +20 degrees (tanks-encyclopedia.com, Sd.Kfz. 234 Puma)
    'assets/models/vehicle/armored-car/sdkfz-234-puma/model.glb': {
        'turret': [{'z': (9.6, None), 'x': (-84.7, -68.2), 'y': (-2, 16.3)}, {'y': (16.3, None), 'z': (9.3, None), 'x': (-79, -73.8)}],
        'gun': [{'y': (16.3, None), 'z': (9.3, None), 'x': (-79, -73.8)}],
        'ring': 9.4, 'axis': (-76.4, 7), 'trunnion': (-76.4, 16.6, 11.4), 'elevation': (-10, 20),
    },
    # the Lancia 1ZM, its front along +y: a round turret with two machine guns that lie side by side, both in one gun.
    # No source gives their laying, so it is an estimate, as of the machine-gun mounts of the other armoured cars
    'assets/models/vehicle/armored-car/lancia-1ZM/model.glb': {
        'turret': [{'z': (9.6, None), 'y': (-7.4, .8)},
                   {'x': (1.1, 1.8), 'y': (.8, 4), 'z': (9.9, 10.8)}, {'x': (-2.2, -1.6), 'y': (.8, 4), 'z': (9.9, 10.8)}],
        'gun': [{'x': (1.1, 1.8), 'y': (.8, 4), 'z': (9.9, 10.8)}, {'x': (-2.2, -1.6), 'y': (.8, 4), 'z': (9.9, 10.8)}],
        'ring': 9.5, 'trunnion': (-.2, .8, 10.3), 'elevation': (-10, 30),
    },
    # armoured trains, printed at 1:72: a list cuts several turrets, `turret-2` and so on after the first
    # the Panzer IV H turret ahead, its gun laid up 20 degrees in the print, so it lays from -28 to 0 degrees of that,
    # -8 to +20 as on the tank (Jentz, Panzer Tracts 4); the Ostwind turret behind, its 3.7 cm Flak 43 laid level,
    # from -7.5 to +90 degrees (Flak 43 data, Wikipedia)
    'assets/models/vehicle/train/armored-wagon/model.glb': [
        {'turret': [{'z': (39.5, None), 'y': (38, 71), 'x': (-21.5, 21.5)}, {'z': (44, None), 'y': (69, None), 'x': (-6, 7)}],
         'gun': [{'y': (69.5, None)}],
         'ring': 39.5, 'trunnion': (-.22, 66, 44.8), 'elevation': (-28, 0)},
        {'turret': [{'z': (47.5, None), 'y': (-97, -34), 'x': (-17, 17)}],
         'gun': [{'y': (None, -76), 'z': (50, None)}],
         'ring': 47.5, 'trunnion': (0, -76, 54.1), 'elevation': (-7.5, 90)},
    ],

    # a Panzer IV H turret at each end, the second the first turned half round, its gun laid up as in the wagon above
    'assets/models/vehicle/train/panzerjaeger-triebwagen-51/model.glb': [
        {'turret': [{'z': (39.5, None), 'y': (44, 80), 'x': (-21.5, 21.5)}, {'z': (41, None), 'y': (78, None), 'x': (-4, 6.5)}],
         'gun': [{'y': (79, None)}],
         'ring': 39.5, 'trunnion': (.35, 77, 43.6), 'elevation': (-28, 0)},
        {'turret': [{'z': (39.5, None), 'y': (-80, -44), 'x': (-21.5, 21.5)}, {'z': (41, None), 'y': (None, -78), 'x': (-6.5, 4)}],
         'gun': [{'y': (None, -79)}],
         'ring': 39.5, 'trunnion': (-.35, -77, 43.6), 'elevation': (-28, 0)},
    ],
    # two turrets of an unknown type, their guns aslant to one side; laid from -5 to +25 degrees, an estimate, as no
    # source names the guns
    'assets/models/vehicle/train/soviet-gun-wagon/model.glb': [
        {'turret': [{'z': (1.28, None), 'y': (-2.3, -1.05)}],
         'gun pieces': [{'x': (-.5, None), 'y': (-1.95, -1.5), 'z': (1.5, 1.8)}],
         'ring': 1.28, 'trunnion': (.2, -1.79, 1.65), 'elevation': (-5, 25), 'aslant': True},
        {'turret': [{'z': (1.0, None), 'y': (1.05, 2.3)}],
         'gun pieces': [{'x': (-.4, None), 'y': (1.4, 2.25), 'z': (1.1, 1.4)}],
         'ring': 1.0, 'trunnion': (.3, 1.93, 1.25), 'elevation': (-5, 25), 'aslant': True},
    ],
}
# materials that are never part of a turret
RUNNING_GEAR = {'track', 'tyre', 'belt'}
# how far above the ring the faces lie whose middle the turret turns about
RING_MARGIN = 2


def inside(point, boxes):
    return any(all((low is None or point[axis] >= low) and (high is None or point[axis] <= high)
                   for axis, (low, high) in ((ord(name) - ord('x'), bounds) for name, bounds in box.items()))
               for box in boxes)


def world_centres(obj):
    return {face.index: obj.matrix_world @ face.center for face in obj.data.polygons}


def pieces(obj):
    """The faces of `obj` in pieces that touch each other, by the places of their corners, as an imported mesh is cut
    apart at every sharp edge."""
    mesh = obj.data
    owner = list(range(len(mesh.polygons)))

    def root(index):
        while owner[index] != index:
            owner[index] = owner[owner[index]]
            index = owner[index]
        return index

    first = {}
    for face in mesh.polygons:
        for index in face.vertices:
            key = tuple(round(value, 4) for value in mesh.vertices[index].co)
            other = first.setdefault(key, face.index)
            owner[root(face.index)] = root(other)
    groups = {}
    for face in mesh.polygons:
        groups.setdefault(root(face.index), set()).add(face.index)
    return list(groups.values())


def split(obj, faces, name):
    """Move the `faces` of `obj` into a new object `name`, keeping their world places."""
    mesh = obj.data
    for vertex in mesh.vertices:
        vertex.select = False
    for edge in mesh.edges:
        edge.select = False
    for face in mesh.polygons:
        face.select = face.index in faces
        if face.select:
            for index in face.vertices:
                mesh.vertices[index].select = True
    for edge in mesh.edges:
        edge.select = all(mesh.vertices[index].select for index in edge.vertices)
    for other in bpy.context.scene.objects:
        other.select_set(other == obj)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_mode(type='FACE')
    bpy.ops.mesh.separate(type='SELECTED')
    bpy.ops.object.mode_set(mode='OBJECT')
    part = next(other for other in bpy.context.selected_objects if other != obj)
    part.name = part.data.name = name
    part.select_set(False)
    return part


def place(part, parent, origin, yaw):
    """Make `part` a child of `parent` (or of none) whose origin is at world `origin` and that turns `yaw` about z, its
    mesh staying where it is."""
    world = part.matrix_world.copy()
    frame = Matrix.Translation(origin) @ Matrix.Rotation(yaw, 4, 'Z')
    part.data.transform(frame.inverted() @ world)
    part.parent = parent
    part.matrix_parent_inverse = Matrix.Identity(4)
    part.matrix_world = frame


def unused_materials_off(obj):
    used = {face.material_index for face in obj.data.polygons}
    for index in reversed(range(len(obj.data.materials))):
        if index not in used:
            obj.data.materials.pop(index=index)


def gather(objects, faces_of, name):
    """Join the faces `faces_of(obj)` gives of each of `objects` into one new object `name`."""
    parts = []
    for obj in objects:
        faces = faces_of(obj)
        if faces:
            parts.append(obj if len(faces) == len(obj.data.polygons) else split(obj, faces, name))
    if not parts:
        sys.exit(f'no faces for the {name}')
    for obj in bpy.context.scene.objects:
        obj.select_set(obj in parts)
    bpy.context.view_layer.objects.active = parts[0]
    if len(parts) > 1:
        bpy.ops.object.join()
    part = parts[0]
    part.name = part.data.name = name
    part.select_set(False)
    return part


def cut(spec, suffix=''):
    """Cut one turret and its gun, named `turret`, `gun` and `muzzle` with `suffix`."""
    turret_nodes, gun_nodes = set(spec.get('turret nodes', ())), set(spec.get('gun nodes', ()))

    def faces(obj, boxes, nodes):
        if obj.name in nodes:
            return set(range(len(obj.data.polygons)))
        materials = [material.name if material else '' for material in obj.data.materials]
        chosen = {index for index, centre in world_centres(obj).items() if inside(centre, boxes)
                  and materials[obj.data.polygons[index].material_index] not in RUNNING_GEAR}
        # a piece mostly inside goes whole, as a barrel whose underside dips below the box
        for piece in pieces(obj):
            if len(piece & chosen) * 2 > len(piece):
                chosen |= piece
        return chosen

    def meshes():
        return [obj for obj in bpy.context.scene.objects if obj.type == 'MESH' and obj.name not in ('Markings', 'gun' + suffix)
                and not obj.get('moves') and not (obj.parent and obj.parent.get('moves'))]

    def on_turret(obj):
        chosen = faces(obj, spec.get('turret', []), turret_nodes | gun_nodes)
        # `turret pieces`: a piece goes whole when all of it lies in the boxes, so the hull parts beside it stay
        if spec.get('turret pieces'):
            centres = world_centres(obj)
            for piece in pieces(obj):
                if all(inside(centres[index], spec['turret pieces']) for index in piece):
                    chosen |= piece
        return chosen

    def gun_faces(obj):
        chosen = faces(obj, spec.get('gun', []), gun_nodes)
        # `gun pieces`: a barrel that runs back into the turret goes whole, to its inner end, so no stub is left behind
        if spec.get('gun pieces'):
            centres = world_centres(obj)
            for piece in pieces(obj):
                if all(inside(centres[index], spec['gun pieces']) for index in piece):
                    chosen |= piece
        return chosen & on_turret(obj)

    gun = gather(meshes(), gun_faces, 'gun' + suffix)
    turret = gather(meshes(), on_turret, 'turret' + suffix)
    hull = [obj for obj in meshes() if obj not in (turret, gun)]

    low = [centre for centre in world_centres(turret).values() if centre.z < spec['ring'] + RING_MARGIN]
    pivot = Vector((*spec['axis'], spec['ring'])) if 'axis' in spec else Vector(
        ((min(c.x for c in low) + max(c.x for c in low)) / 2, (min(c.y for c in low) + max(c.y for c in low)) / 2, spec['ring']))
    trunnion = Vector(spec['trunnion'])
    # the barrel's end is the gun's face farthest from the turret's axis: farthest from the trunnion, a breech that runs
    # back across the turret (the Soviet wagon) would win, and the gun would face back, its muzzle inside the turret
    barrel = max(world_centres(gun).values(), key=lambda c: (c - pivot).xy.length)
    way = (barrel - trunnion).xy.normalized()
    # the gun's way, to the nearest quarter turn, as the models stand square, unless it stands `aslant`
    yaw = math.atan2(-way.x, way.y)
    if not spec.get('aslant'):
        yaw = round(yaw / (math.pi / 2)) * (math.pi / 2)

    place(turret, None, pivot, yaw)
    bpy.context.view_layer.update()
    place(gun, turret, trunnion, yaw)
    turret['moves'] = gun['moves'] = 1
    gun['elevation'] = list(spec['elevation'])
    # the middle of the barrel's end, which a gun laid up in the model lifts above the trunnion
    tip = max(vertex.co.y for vertex in gun.data.vertices)
    end = [vertex.co for vertex in gun.data.vertices if vertex.co.y > tip - .01 * gun.dimensions.length]
    muzzle = bpy.data.objects.new('muzzle' + suffix, None)
    bpy.context.scene.collection.objects.link(muzzle)
    muzzle.parent = gun
    muzzle.location = (0, tip, sum(c.z for c in end) / len(end))
    for obj in hull + [turret, gun]:
        unused_materials_off(obj)

    markings = bpy.data.objects.get('Markings')
    if markings:
        on_turret = {index for index, centre in world_centres(markings).items() if inside(centre, spec['turret'])}
        # a marking with any of its faces on the turret is the turret's, whole, as the T-34-85's stars that the box cut
        for piece in pieces(markings):
            if piece & on_turret:
                on_turret |= piece
        if len(on_turret) == len(markings.data.polygons):
            world = markings.matrix_world.copy()
            markings.parent = turret
            markings.matrix_world = world
        elif on_turret:
            part = split(markings, on_turret, 'turret-markings' + suffix)
            world = part.matrix_world.copy()
            part.parent = turret
            part.matrix_world = world
    print(f'turret {len(turret.data.polygons)} faces, gun {len(gun.data.polygons)}, pivot {tuple(round(v, 2) for v in pivot)},'
          f' yaw {round(math.degrees(yaw))}, barrel tip {round(tip, 2)} from the trunnion')


def shaded(path):
    """Whether the colours of the model's corners are only its baked shade (`scripts/glb-bake-occlusion.py`)."""
    with open(path, 'rb') as file:
        file.seek(12)
        length = struct.unpack('<I', file.read(4))[0]
        file.read(4)
        gltf = json.loads(file.read(length))
    colours = {primitive['attributes']['COLOR_0'] for mesh in gltf['meshes'] for primitive in mesh['primitives']
               if 'COLOR_0' in primitive['attributes']}
    return bool(colours) and all(gltf['accessors'][index].get('name') == 'occlusion' for index in colours)


def main():
    args = sys.argv[sys.argv.index('--') + 1:]
    source = args[0]
    out = args[1] if len(args) > 1 else source
    key = next((path for path in TURRETS if source.replace('\\', '/').lower().endswith(path.lower())), None)
    if not key:
        sys.exit(f'{source}: no turret described in TURRETS')
    baked = shaded(source)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=source)
    # every part stands on its own, so moving a turret moves nothing else; parts that already move (wheels under
    # their steering) keep their parent
    for obj in bpy.context.scene.objects:
        if obj.get('moves') or (obj.parent and obj.parent.get('moves')):
            continue
        world = obj.matrix_world.copy()
        obj.parent = None
        obj.matrix_world = world
    specs = TURRETS[key] if isinstance(TURRETS[key], list) else [TURRETS[key]]
    for index, spec in enumerate(specs):
        cut(spec, f'-{index + 1}' if index else '')
    moving = ','.join(f'{part}-{index + 1}' if index else part for index in range(len(specs)) for part in ('turret', 'gun'))
    # Blender writes colours as floats, unnamed: the shade of corners is baked anew instead, each turning part by itself
    bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_yup=True, export_extras=True,
                              export_vertex_color='NONE' if baked else 'ACTIVE')
    if baked:
        print(f'bake the shade again: python -B scripts/glb-bake-occlusion.py --moving={moving} {out}')


main()
