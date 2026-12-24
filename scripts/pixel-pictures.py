"""A trial pixel art of a character, made from its own pictures (AR-51, owner).

Claude Code has no image generator, so this is no new drawing: each picture is cut to half its side with a box filter,
so a pixel is the average of the four it covers, and painted in a few colours of its own, without dithering, the way
pixel-texture.py gives a tank its trial. The pictures are lossless WebP, sampled by the nearest pixel.

python -B scripts/pixel-pictures.py nazi-officer|nazi
"""
import sys
from pathlib import Path

from PIL import Image, ImageEnhance

ASSETS = Path(__file__).resolve().parents[1] / 'assets'
SOLDIERS = ASSETS / 'models/character/soldier'
# each subject: the folder of its pictures, where its pixel art goes, and each picture by its colours: a face, a coat with its badges and a helmet's eagle need more than a plain piece of leather
SUBJECTS = {
    # his first face, the grey-haired one, and the feldgrau greatcoat of the games
    'nazi-officer': (SOLDIERS / 'nazi-officer', SOLDIERS / 'nazi-officer/pixel-art', {
        'feldgrau/coat': 20, '2d1357e0': 14, '2d135560': 16, '2cefef40': 10, '27d6dde0': 8, '2899ca00': 10,
        '2cf00a20': 6, '33911f20': 8, '2535cd60': 8, '27d6d780': 12,
    }),
    # the feldgrau greatcoat and the gunner's helmet of the games, and every face the games give him in turn
    'nazi': (SOLDIERS / 'nazi', SOLDIERS / 'nazi/pixel-art', {
        'feldgrau/coat': 20, '../german-machine-gunner/feldgrau/helmet': 14, '322DF360': 16, 'faces/clean-shaven': 16,
        'faces/face-mature': 16, 'faces/face-young': 16, '278A3DA0': 14, '278A10C0': 8, '278A34A0': 12, '278A3B20': 8,
        '28FF79E0': 10, '2FE07B80': 8, '3359AD00': 8, '3753F2C0': 16, '3753F6A0': 8, '3753F920': 8, 'D3E7CE0': 10,
    }),
}


def pixel_art(source, colours):
    with Image.open(source) as image:
        picture = image.convert('RGB')
    small = picture.resize((picture.width // 2, picture.height // 2), Image.Resampling.BOX)
    # a little more contrast and colour, so the few colours read as drawn clusters, not a blurred photo
    small = ImageEnhance.Color(ImageEnhance.Contrast(small).enhance(1.15)).enhance(1.1)
    return small.quantize(colours, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')


def main(name):
    source, target, pictures = SUBJECTS[name]
    target.mkdir(exist_ok=True)
    for picture, colours in pictures.items():
        pixel_art(source / f'{picture}.webp', colours).save(target / f'{Path(picture).name}.webp', lossless=True, method=6)


if __name__ == '__main__':
    main(sys.argv[1])
