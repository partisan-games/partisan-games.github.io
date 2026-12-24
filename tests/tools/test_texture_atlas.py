import base64
import importlib.util
import io
from pathlib import Path
import unittest

import numpy as np
from PIL import Image

SPEC = importlib.util.spec_from_file_location('atlas', Path(__file__).resolve().parents[2] / 'scripts/texture-atlas.py')
atlas = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(atlas)


class TextureAtlasTest(unittest.TestCase):
    def test_repeated_negative_uvs_and_gutters_sample_original_texels_without_upscaling(self):
        picture = Image.new('RGBA', (4, 4))
        picture.putdata([(255, 0, 0, 255) if x % 2 else (0, 20, 200, 0) for x in range(16)])
        raw = io.BytesIO()
        picture.save(raw, 'PNG')
        data = base64.b64encode(raw.getvalue()).decode()
        result = atlas.make({'size': 32, 'tileSize': 128, 'colors': 16, 'images': [
            {'material': 'repeat', 'image': data, 'low': [-.25, 0], 'high': [1.25, 1.5]},
            {'material': 'other', 'image': data, 'low': [0, 0], 'high': [1, 1]},
        ]})
        output = np.asarray(Image.open(io.BytesIO(base64.b64decode(result['image']))).convert('RGBA'))
        for tile in result['tiles']:
            x, y, width, height = tile['rect']
            u, v, du, dv = tile['domain']
            self.assertEqual(width, round(du*4), 'small source retains its information density')
            self.assertEqual(height, round(dv*4))
            source = np.asarray(picture)
            for row in range(height):
                for col in range(width):
                    expected = source[int(v*4+row) % 4, int(u*4+col) % 4]
                    np.testing.assert_array_equal(output[y+row, x+col], expected)
            np.testing.assert_array_equal(output[y, x-1], output[y, x])
            np.testing.assert_array_equal(output[y-1, x], output[y, x])


if __name__ == '__main__':
    unittest.main()
