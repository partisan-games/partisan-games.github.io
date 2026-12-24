import copy
import importlib.util
import io
import json
from pathlib import Path
import struct
import unittest

import numpy as np
from PIL import Image

SPEC = importlib.util.spec_from_file_location('candidates', Path(__file__).resolve().parents[2] / 'scripts/texture-candidates.py')
C = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(C)


class TextureCandidatesTest(unittest.TestCase):
    def test_smaller_candidate_preserves_alpha_and_uses_bounded_palette(self):
        image = Image.new('RGBA', (32, 32))
        image.putdata([(i % 64, i % 64 + 80, 110, i % 256) for i in range(1024)])
        source = io.BytesIO()
        image.save(source, 'PNG', compress_level=0)
        row = {'file': '/assets/models/character/test.webp', 'kind': 'color', 'maxSide': 512, 'maxColors': 16}
        candidate, details = C.candidates(source.getvalue(), row)
        self.assertIsNotNone(candidate)
        self.assertLess(len(candidate), len(source.getvalue()))
        actual = Image.open(io.BytesIO(candidate)).convert('RGBA')
        np.testing.assert_array_equal(np.asarray(actual)[..., 3], np.asarray(image)[..., 3])
        self.assertLessEqual(C.AUDIT.inspect_picture(candidate)['colors'], 16)
        self.assertLessEqual(details['meanRGBError'], 10)

    def test_technical_channels_are_never_quantized_or_filtered(self):
        image = Image.new('RGBA', (16, 16))
        image.putdata([(i, 255-i, i//2, 255) for i in range(256)])
        source = io.BytesIO()
        image.save(source, 'PNG', compress_level=0)
        row = {'file': '/assets/models/test/normal.webp', 'kind': 'technical', 'maxSide': 256, 'maxColors': None}
        candidate, details = C.candidates(source.getvalue(), row)
        self.assertIsNotNone(candidate)
        np.testing.assert_array_equal(np.asarray(Image.open(io.BytesIO(candidate)).convert('RGBA')), np.asarray(image))
        self.assertEqual(details['method'], 'exact')

    def test_first_smaller_keeps_guards_and_starts_with_smaller_permitted_resolution(self):
        image = Image.new('RGBA', (256, 256))
        image.putdata([(50 + i % 32, 110, 80, i % 256) for i in range(256 * 256)])
        source = io.BytesIO()
        image.save(source, 'PNG', compress_level=0)
        row = {'file': '/assets/models/props/item/test.png', 'kind': 'color', 'maxSide': 256, 'maxColors': 16}
        candidate, details = C.candidates(source.getvalue(), row, first_smaller=True)
        self.assertIsNotNone(candidate)
        self.assertLess(len(candidate), len(source.getvalue()))
        actual = Image.open(io.BytesIO(candidate)).convert('RGBA')
        self.assertEqual(actual.size, (128, 128))
        np.testing.assert_array_equal(np.asarray(actual)[..., 3],
                                      np.asarray(image.resize((128, 128), Image.Resampling.NEAREST))[..., 3])
        self.assertLessEqual(C.AUDIT.inspect_picture(candidate)['colors'], 16)
        self.assertLessEqual(details['meanRGBError'], 10)
        self.assertLessEqual(details['p95RGBError'], 32)

    def test_tiny_existing_webp_is_not_replaced_with_a_larger_one(self):
        data = C.encoded(Image.new('RGBA', (1, 1), (20, 30, 40, 255)))
        candidate, _ = C.candidates(data, {'file': '/assets/models/a.webp', 'kind': 'color', 'maxSide': 512, 'maxColors': 32})
        self.assertIsNone(candidate)

    def test_heightmap_is_protected_even_when_old_survey_calls_it_colour(self):
        image = Image.new('RGB', (16, 16))
        image.putdata([(i, i, i) for i in range(256)])
        source = io.BytesIO()
        image.save(source, 'PNG', compress_level=0)
        row = {'file': '/assets/images/heightmaps/land.png', 'kind': 'color', 'maxSide': None, 'maxColors': 32}
        candidate, details = C.candidates(source.getvalue(), row)
        np.testing.assert_array_equal(np.asarray(Image.open(io.BytesIO(candidate)).convert('RGB')), np.asarray(image))
        self.assertEqual(details['method'], 'exact')

    def test_glb_keeps_geometry_animation_and_image_indices_and_shares_duplicate_images(self):
        image = b'original-image-payload' * 5
        binary = b'GEOMETRY' + image + image
        layout = {'buffers': [{'byteLength': len(binary)}],
                  'bufferViews': [{'buffer': 0, 'byteOffset': 0, 'byteLength': 8},
                                  {'buffer': 0, 'byteOffset': 8, 'byteLength': len(image)},
                                  {'buffer': 0, 'byteOffset': 8 + len(image), 'byteLength': len(image)}],
                  'accessors': [{'bufferView': 0, 'componentType': 5126, 'count': 2, 'type': 'SCALAR'}],
                  'images': [{'bufferView': 1, 'mimeType': 'image/png'}, {'bufferView': 2, 'mimeType': 'image/png'}],
                  'textures': [{'source': 0, 'sampler': 0}, {'source': 1, 'sampler': 1}],
                  'samplers': [{'wrapS': 33071}, {'wrapS': 10497}],
                  'nodes': [{'name': 'wheel', 'translation': [1, 2, 3]}],
                  'animations': [{'name': 'move', 'samplers': [{'input': 0, 'output': 0}]}]}
        before = copy.deepcopy(layout)
        result = C.rewrite_glb(layout, binary, {0: b'WEBP', 1: b'WEBP'})
        length, = struct.unpack_from('<I', result, 12)
        actual = json.loads(result[20:20 + length])
        packed = result[28 + length:]
        self.assertEqual(layout, before, 'input must not be mutated')
        for field in ['accessors', 'nodes', 'animations', 'samplers']:
            self.assertEqual(actual[field], layout[field])
        self.assertEqual(packed[:8], b'GEOMETRY')
        self.assertEqual(actual['bufferViews'][1]['byteOffset'], actual['bufferViews'][2]['byteOffset'])
        for index in range(2):
            self.assertEqual(actual['images'][index]['mimeType'], 'image/webp')
            self.assertEqual(actual['textures'][index]['extensions']['EXT_texture_webp']['source'], index)
            self.assertEqual(actual['textures'][index]['sampler'], index)

    def test_image_sharing_a_geometry_view_is_rejected(self):
        layout = {'buffers': [{'byteLength': 10}], 'bufferViews': [{'buffer': 0, 'byteLength': 10}],
                  'accessors': [{'bufferView': 0}], 'images': [{'bufferView': 0}]}
        with self.assertRaisesRegex(ValueError, 'geometry'):
            C.rewrite_glb(layout, b'0123456789', {0: b'small'})


if __name__ == '__main__':
    unittest.main()
