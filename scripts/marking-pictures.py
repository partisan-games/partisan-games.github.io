"""The pictures of the markings a model wears as add-ons (AR-48), drawn as pixel art in assets/images/markings:

- cross: the Balkenkreuz of 1940 to 1943, black edged in white, its arms reaching their ends black;
- swastika: the Luftwaffe fin band of 1939 to 1941, a black swastika on its corner in a white disc on a red band;
- ndh: the red and white chequerboard of the NDH air force, five by five, white in its corners, as on its Do 17s;
- red-star: the red star of the partisans and the Red Army, without an edge (owner);
- white-star: the white star of the western Allies;
- star-and-bars: the star and bars of American aircraft from 1943, white edged in Insignia Blue;
- serbian-tricolor: the Serbian tricolour of the insurgents of 1941, red, blue and white from the top, without arms;
- number-421: a turret number in red edged in white, as on a Panzer III of 1941;
- number-333: the turret number of the Panzer IV G in the pale yellow of its picture, without the outline that
  parted it from the camouflage, lighter than the grey it now stands on;
- chetnik-flag: the words and the skull and crossbones of the Chetniks' flag as painted on a tank, white, without the
  cloth, in a pixel font of its own.
- unit-sign and wh-plate: the unit sign and the Wehrmacht number plate of the Sd.Kfz. 222, cut from its own picture
  (art-source/marked.glb), the plate turned and unmirrored so that its words read.
- italian-wing-fasces and its mirror, the fuselage fasces, the Savoy cross, and the 383-7 code of the Fiat CR.42.
- Yugoslav roundel and tail flag and the white 8 of the Fiat G.50bis on Vis in 1944.
- the outlined white 1 and bar, muted cross and outlined fin insignia of the Fw 190 A-4 at Kairouan.
- breguet-wing-band: the white band across the Breguet's upper wing with its red star, drawn as many pixels a metre
  as the red star under the wing, so the two look alike (owner).

Each is drawn pixel by pixel, PIXELS high, in its own colours only, every pixel opaque or clear.

python -B scripts/marking-pictures.py
"""
import io
import json
import struct
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parents[1] / 'assets/images/markings'
PIXELS = 32
CLEAR, BLACK, WHITE, RED = (0, 0, 0, 0), (20, 20, 20, 255), (240, 238, 230, 255), (200, 20, 20, 255)
# the turret number's colour, measured in its picture on the Panzer IV G
YELLOW = (212, 194, 129, 255)
# the Breguet's wing band, as its first picture had it
BAND_WHITE = (231, 231, 218, 255)
# Insignia Blue (ANA 605) of American aircraft markings, an approximation
BLUE = (35, 48, 85, 255)
TRICOLOR_BLUE = (20, 60, 150, 255)
# the digits, five pixels wide and seven high
DIGITS = {'1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
          '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
          '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
          '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010']}


def picture(colours, grid):
    return Image.fromarray(np.array(colours, 'uint8')[grid], 'RGBA')


def edged(mask):
    """The pixels next to a mask, sideways or up and down, that are not in it."""
    near = np.zeros_like(mask)
    near[1:] |= mask[:-1]
    near[:-1] |= mask[1:]
    near[:, 1:] |= mask[:, :-1]
    near[:, :-1] |= mask[:, 1:]
    return near & ~mask


def cross():
    grid = np.zeros((PIXELS, PIXELS), int)
    for thickness, colour in ((PIXELS * 5 // 16, 2), (PIXELS * 3 // 16, 1)):
        start = (PIXELS - thickness) // 2
        grid[start:start + thickness, 1:-1] = colour
        grid[1:-1, start:start + thickness] = colour
    return picture([CLEAR, BLACK, WHITE], grid)


def swastika():
    grid = np.full((PIXELS, round(PIXELS * 2.5)), 3)
    cx, cy = round(grid.shape[1] * .6), PIXELS // 2
    y, x = np.mgrid[:PIXELS, :grid.shape[1]]
    grid[(x - cx + .5) ** 2 + (y - cy + .5) ** 2 <= (PIXELS * .4) ** 2] = 2
    # an upright swastika, its arms turned clockwise, set on its corner: a step along its arms is a diagonal step, its line as high as a tenth of the band so it holds together
    arm = PIXELS // 8
    for (u0, v0), (u1, v1) in (((-arm, 0), (arm, 0)), ((0, -arm), (0, arm)), ((arm, 0), (arm, arm)),
                               ((0, arm), (-arm, arm)), ((-arm, 0), (-arm, -arm)), ((0, -arm), (arm, -arm))):
        steps = max(abs(u1 - u0), abs(v1 - v0))
        for k in range(steps + 1):
            u, v = u0 + (u1 - u0) * k // steps, v0 + (v1 - v0) * k // steps
            grid[cy + u + v - PIXELS // 32:cy + u + v + PIXELS // 10 + 1, cx + u - v] = 1
    return picture([CLEAR, BLACK, WHITE, RED], grid)


def ndh():
    side = PIXELS - PIXELS % 5
    cells = np.add.outer(np.arange(side) * 5 // side, np.arange(side) * 5 // side) % 2
    return picture([WHITE, RED], cells)


def star_mask(size, reach):
    """A five-pointed star `size` pixels square, its tip straight up, `reach` from its middle to a tip."""
    y, x = np.mgrid[:size, :size] + .5
    middle = size / 2
    # each point folded into the tenth of the star around its nearest tip, the tip straight up
    distance = np.hypot(x - middle, y - middle - .5)
    turn = np.abs((np.arctan2(x - middle, middle + .5 - y) + np.pi / 5) % (2 * np.pi / 5) - np.pi / 5)
    point = np.stack([distance * np.sin(turn), distance * np.cos(turn)], -1)
    tip, notch = np.array([0, reach]), reach * .382 * np.array([np.sin(np.pi / 5), np.cos(np.pi / 5)])
    side = notch - tip
    return (point - tip) @ np.array([side[1], -side[0]]) >= 0


def red_star():
    return picture([CLEAR, RED], star_mask(PIXELS, PIXELS / 2).astype(int))


def breguet_wing_band():
    # the band's 36 by 53 units at the 32 pixels the red star spans its 12 units under the wing; its star, 17 units
    # across, in the middle as on the colour profile
    width, height, reach = 96, 141, 26
    grid = np.ones((height, width), int)
    star = star_mask(2 * reach, reach)
    top, left = (height - 2 * reach) // 2, (width - 2 * reach) // 2
    grid[top:top + 2 * reach, left:left + 2 * reach][star] = 2
    return picture([CLEAR, BAND_WHITE, RED], grid)


def white_star():
    return picture([CLEAR, WHITE], star_mask(PIXELS, PIXELS / 2).astype(int))


def star_and_bars():
    grid = np.zeros((PIXELS, PIXELS * 2), int)
    y, x = np.mgrid[:PIXELS, :PIXELS * 2] + .5
    disc = np.hypot(x - PIXELS, y - PIXELS / 2) <= PIXELS / 2 - 1
    bars = (np.abs(y - PIXELS / 2) <= PIXELS / 8) & (np.abs(x - PIXELS) <= PIXELS - 2)
    grid[bars | disc] = 2
    grid[edged(bars | disc)] = 1
    grid[bars & ~disc] = 2
    grid[1:-1][edged(bars[1:-1] & ~disc[1:-1]) & ~disc[1:-1]] = 1
    grid[disc] = 1
    star = np.zeros_like(disc)
    star[:, PIXELS // 2:PIXELS // 2 + PIXELS] = star_mask(PIXELS, PIXELS / 2 - 2)
    grid[star] = 2
    return picture([CLEAR, BLUE, WHITE], grid)


def serbian_tricolor():
    grid = np.repeat(np.arange(3), PIXELS // 3 + 1)[:PIXELS][:, None].repeat(PIXELS * 3 // 2, 1)
    return picture([RED, TRICOLOR_BLUE, WHITE], grid)


# the flag of data/theatre/insignia.json, drawn from its picture by Chromium, as Python reads no SVG
# the Chetniks' skull and crossbones, drawn by hand: its eyes and nose are holes
SKULL = """
.....#######.....
...###########...
..#############..
..#############..
..###...#...###..
..##....#....##..
..###...#...###..
...#####.#####...
....###...###....
.....#######.....
.....#.#.#.#.....
.....#######.....
"""
# a pixel font for the flag's words, three or more wide and five high, a sixth row for a letter's foot
LETTERS = {
    'А': '.#.|#.#|###|#.#|#.#', 'Б': '###|#..|##.|#.#|##.', 'Д': '.#.|#.#|#.#|#.#|###|#.#',
    'З': '##.|..#|.#.|..#|##.', 'И': '#..#|#..#|#.##|##.#|#..#', 'К': '#.#|#.#|##.|#.#|#.#',
    'Л': '.##|#.#|#.#|#.#|#.#', 'Љ': '.##..|#.#..|#.###|#.#.#|#.###', 'М': '#...#|##.##|#.#.#|#...#|#...#',
    'Н': '#.#|#.#|###|#.#|#.#', 'О': '.#.|#.#|#.#|#.#|.#.', 'Р': '##.|#.#|##.|#..|#..',
    'С': '.##|#..|#..|#..|.##', 'Т': '###|.#.|.#.|.#.|.#.', 'У': '#.#|#.#|.##|..#|##.',
    'Џ': '#.#|#.#|#.#|#.#|###|.#.', ' ': '..'}


def words(text):
    """`text` in the pixel font, a clear column between letters."""
    glyphs = [np.array([[c == '#' for c in row] for row in LETTERS[letter].split('|')]) for letter in text]
    line = np.zeros((6, sum(g.shape[1] + 1 for g in glyphs) - 1), bool)
    x = 0
    for glyph in glyphs:
        line[:glyph.shape[0], x:x + glyph.shape[1]] = glyph
        x += glyph.shape[1] + 1
    return line


def chetnik_flag():
    """The words and the skull and crossbones of the Chetniks' flag (data/theatre/insignia.json) as painted on a tank, in white,
    without the black cloth, drawn by hand (owner)."""
    skull = np.array([[c == '#' for c in row] for row in SKULL.strip().split('\n')])
    emblem = np.zeros((21, 27), bool)
    emblem[:12, 5:22] = skull
    # the bones cross under the jaw, a knob of two at each end
    for step in range(21):
        for x in (3 + step, 23 - step):
            emblem[13 + step * 6 // 20, x] = True
    for x, y in ((1, 12), (1, 19), (24, 12), (24, 19)):
        emblem[y:y + 2, x:x + 2] = True
    top, bottom = words('ЗА КРАЉА И ОТАЏБИНУ'), words('СЛОБОДА ИЛИ СМРТ')
    width = max(top.shape[1], bottom.shape[1]) + 2
    white = np.zeros((6 + 2 + 21 + 2 + 6 + 1, width), bool)
    for line, y in ((top, 0), (emblem, 8), (bottom, 31)):
        x = (width - line.shape[1]) // 2
        white[y:y + line.shape[0], x:x + line.shape[1]] |= line
    return picture([CLEAR, WHITE], np.pad(white, 1).astype(int))


# the Sd.Kfz. 222 as it came, its markings still in its body's picture
SDKFZ_222 = Path(__file__).resolve().parents[1] / 'assets/models/vehicle/armored-car/sdkfz-222/art-source/marked.glb'


def body_222():
    """The 222's body picture, the first of its file, as rows of RGB."""
    data = SDKFZ_222.read_bytes()
    length = struct.unpack('<I', data[12:16])[0]
    gltf, binary = json.loads(data[20:20 + length]), data[28 + length:]
    view = gltf['bufferViews'][gltf['images'][0]['bufferView']]
    start = view.get('byteOffset', 0)
    return Image.open(io.BytesIO(binary[start:start + view['byteLength']])).convert('RGB')


def unit_sign():
    """The 222's unit sign, its light lines clear of the grey round them."""
    sign = np.asarray(body_222().crop((211, 481, 223, 497))).astype(int)
    light = sign.mean(2) > 95
    return Image.fromarray(np.dstack([np.full(light.shape + (3,), 200), light * 255]).astype('uint8'), 'RGBA')


def wh_plate():
    """The 222's number plate, WH and its number, as painted on it."""
    # the picture holds it mirrored, as it lies on the body
    plate = body_222().crop((80, 262, 114, 322)).rotate(90, expand=True).transpose(Image.FLIP_LEFT_RIGHT)
    return plate.convert('RGBA')


def number(text):
    """`text` in DIGITS, centred in a picture twice as wide as high."""
    grid = np.zeros((PIXELS, PIXELS * 2), int)
    scale = PIXELS // 10
    digits = [np.kron(np.array([[int(c) for c in row] for row in DIGITS[d]]), np.ones((scale, scale), int)) for d in text]
    width = sum(d.shape[1] for d in digits) + scale * 2
    x, top = (grid.shape[1] - width) // 2, (PIXELS - digits[0].shape[0]) // 2
    for digit in digits:
        grid[top:top + digit.shape[0], x:x + digit.shape[1]] |= digit
        x += digit.shape[1] + scale
    return grid == 1


def number_421():
    red = number('421')
    return picture([CLEAR, WHITE, RED], np.where(red, 2, np.where(edged(red), 1, 0)))


def number_333():
    return picture([CLEAR, YELLOW], number('333').astype(int))


def italian_wing_fasces():
    grid = np.zeros((PIXELS, PIXELS), int)
    y, x = np.mgrid[:PIXELS, :PIXELS] - (PIXELS - 1) / 2
    radius_squared = x ** 2 + y ** 2
    grid[radius_squared <= 15 ** 2] = 1
    grid[radius_squared <= 13.5 ** 2] = 2
    for column, top, bottom in ((7, 11, 23), (13, 6, 26), (19, 9, 23)):
        grid[top:bottom, column:column + 3] = 1
        grid[top + 1:top + 5, column + 3:column + 6] = 1
        grid[top:top + 6, column + 5] = 1
    return picture([CLEAR, BLACK, WHITE], grid)


def italian_wing_fasces_mirror():
    return italian_wing_fasces().transpose(Image.Transpose.FLIP_LEFT_RIGHT)


def italian_fuselage_fasces():
    grid = np.zeros((PIXELS, PIXELS), int)
    y, x = np.mgrid[:PIXELS, :PIXELS] - (PIXELS - 1) / 2
    radius_squared = x ** 2 + y ** 2
    grid[radius_squared <= 15 ** 2] = 1
    grid[radius_squared <= 13.5 ** 2] = 2
    grid[6:26, 12:17] = 3
    grid[7:14, 17:23] = 3
    grid[6:15, 22] = 3
    grid[15:17, 12:17] = 4
    grid[21:23, 12:17] = 4
    return picture([CLEAR, BLACK, (89, 124, 148, 255), YELLOW, (90, 61, 39, 255)], grid)


def savoy_tail_cross():
    grid = np.zeros((PIXELS, PIXELS), int)
    grid[1:31, 13:19] = 1
    grid[12:18, 0:32] = 1
    grid[11:19, 12:20] = 2
    grid[19, 14:18] = 2
    grid[12:19, 15:17] = 1
    grid[14:16, 13:19] = 1
    return picture([CLEAR, WHITE, RED], grid)


def fiat_383_7():
    digits = {**DIGITS, '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
              '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
              '-': ['000', '000', '000', '111', '000', '000', '000']}
    grid = np.zeros((PIXELS, PIXELS * 4), int)
    x = 11
    for char in '383-7':
        glyph = np.array([[int(pixel) for pixel in row] for row in digits[char]])
        glyph = glyph.repeat(4, axis=0).repeat(4, axis=1)
        grid[2:30, x:x + glyph.shape[1]] = glyph * (2 if char == '7' else 1)
        x += glyph.shape[1] + 3
    return picture([CLEAR, BLACK, RED], grid)


def yugoslav_roundel():
    grid = np.zeros((PIXELS, PIXELS), int)
    y, x = np.mgrid[:PIXELS, :PIXELS] + .5 - PIXELS / 2
    radius = x ** 2 + y ** 2
    grid[radius <= 15 ** 2] = 1
    grid[radius <= 10 ** 2] = 2
    grid[star_mask(PIXELS, 12)] = 3
    return picture([CLEAR, BLUE, WHITE, RED], grid)


def yugoslav_tail_flag():
    grid = np.repeat(np.arange(3), (11, 10, 11))[:, None].repeat(PIXELS * 3 // 2, 1)
    middle = PIXELS // 4
    grid[:, middle:middle + PIXELS][star_mask(PIXELS, 11)] = 2
    return picture([BLUE, WHITE, RED], grid)


def white_8():
    glyph = ['01110', '10001', '10001', '01110', '10001', '10001', '01110']
    grid = np.zeros((PIXELS, 24), int)
    grid[2:30, 2:22] = np.array([[int(pixel) for pixel in row] for row in glyph]).repeat(4, axis=0).repeat(4, axis=1)
    return picture([CLEAR, WHITE], grid)


def white_1():
    canvas = Image.new('L', (20, PIXELS))
    ImageDraw.Draw(canvas).polygon([(12, 4), (16, 4), (16, 28), (11, 28), (11, 11), (4, 15), (4, 10)], fill=1)
    filled = np.asarray(canvas) != 0
    return picture([CLEAR, BLACK, WHITE], np.where(filled, 2, np.where(edged(filled), 1, 0)))


def white_gruppe_bar():
    grid = np.zeros((PIXELS, PIXELS * 3), int)
    grid[8:24, 3:-3] = 1
    grid[11:21, 6:-6] = 2
    return picture([CLEAR, BLACK, WHITE], grid)


def muted_cross():
    image = np.array(cross())
    for before, after in ((BLACK, (38, 41, 43, 255)), (WHITE, (145, 148, 147, 255))):
        image[(image == before).all(axis=-1)] = after
    return Image.fromarray(image)


def luftwaffe_fin_insignia():
    canvas = Image.new('L', (PIXELS, PIXELS))
    draw = ImageDraw.Draw(canvas)

    def diagonal(u, v):
        return 16 + u + v, 16 + u - v

    for start, end in (((-5, 0), (5, 0)), ((0, -5), (0, 5)), ((5, 0), (5, 5)), ((0, 5), (-5, 5)),
                       ((-5, 0), (-5, -5)), ((0, -5), (5, -5))):
        draw.line([diagonal(*start), diagonal(*end)], fill=1, width=4)
    filled = np.asarray(canvas) != 0
    white = edged(filled)
    black = edged(filled | white)
    return picture([CLEAR, BLACK, WHITE], np.where(filled | black, 1, np.where(white, 2, 0)))


if __name__ == '__main__':
    OUT.mkdir(exist_ok=True)
    for draw in (cross, swastika, ndh, red_star, white_star, star_and_bars, number_421, number_333, serbian_tricolor,
                 chetnik_flag, unit_sign, wh_plate, italian_wing_fasces, italian_wing_fasces_mirror, italian_fuselage_fasces,
                 savoy_tail_cross, fiat_383_7, breguet_wing_band, yugoslav_roundel, yugoslav_tail_flag, white_8,
                 white_1, white_gruppe_bar, muted_cross, luftwaffe_fin_insignia):
        draw().save(OUT / f"{draw.__name__.replace('_', '-')}.webp", lossless=True)
