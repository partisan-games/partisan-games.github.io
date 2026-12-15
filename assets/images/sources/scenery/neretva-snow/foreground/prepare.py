"""Add generator-drawn foreground snow while preserving the existing mountain pass.

Run after the mountain preparation: python -B assets/images/sources/scenery/neretva-snow/foreground/prepare.py
The original mountain recipe intentionally refuses to overwrite these newer outputs.
"""
from pathlib import Path
import importlib.util

import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('mountain_snow_preparation', HERE.parent / 'prepare.py')
review = importlib.util.module_from_spec(spec)
spec.loader.exec_module(review)


def foreground_region(stage):
    if stage == 'most':
        # Follow the near shoreline so generated bank snow is retained, water and bridge protected.
        im = Image.new('L', (1536, 1024))
        ImageDraw.Draw(im).polygon([(0, 746), (160, 760), (330, 775), (500, 797),
                                   (750, 808), (1000, 810), (1260, 805), (1535, 794),
                                   (1535, 1023), (0, 1023)], fill=255)
        return np.asarray(im) > 0
    im = Image.new('L', (1536, 1024))
    boundary = ([(0, 103), (220, 132), (450, 146), (850, 148), (1190, 148), (1535, 154)]
                if stage == 'nemci' else
                [(0, 202), (300, 184), (600, 173), (900, 155), (1200, 122), (1535, 91)])
    ImageDraw.Draw(im).polygon(boundary + [(1535, 1023), (0, 1023)], fill=255)
    return np.asarray(im) > 0


if __name__ == '__main__':
    # Reuse modal-grid extraction, hash guards and the existing WebP delivery recipe.
    review.HERE = HERE
    review.allowed_region = foreground_region
    review.main()
