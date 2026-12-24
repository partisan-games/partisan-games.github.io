"""Decoded-pixel checks: invisible RGB, masks, embedded roles and budget regressions."""
import importlib.util
import io
import json
import struct
import tempfile
import unittest
from pathlib import Path

from PIL import Image

spec = importlib.util.spec_from_file_location('texture_audit', Path(__file__).resolve().parents[2] / 'scripts/texture-audit.py')
audit = importlib.util.module_from_spec(spec)
spec.loader.exec_module(audit)


class TextureAuditTest(unittest.TestCase):
    def test_packed_atlas_and_comparison_get_complex_palette_after_material_indices_change(self):
        original_root = audit.ROOT
        try:
            with tempfile.TemporaryDirectory() as directory:
                audit.ROOT = Path(directory).resolve()
                folder = audit.ROOT/'assets/models/test'
                folder.mkdir(parents=True)
                for name in ['atlas.webp', 'original.webp', 'neighbour.webp']:
                    Image.new('RGB', (4, 4), 'green').save(folder/name, lossless=True)
                layout = {'images': [{'uri': 'atlas.webp'}], 'textures': [{'source': 0}], 'materials': [
                    {'name': 'Atlas', 'extras': {'atlasSources': {'tiles': [{}, {}]}},
                     'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}}}]}
                text = json.dumps(layout).encode()
                text += b' '*(-len(text) % 4)
                (folder/'model.glb').write_bytes(struct.pack('<4sII', b'glTF', 2, 20+len(text))
                                                + struct.pack('<I4s', len(text), b'JSON')+text)
                (audit.ROOT/'data').mkdir()
                (audit.ROOT/'data/pixelArt.json').write_text(json.dumps({'original': {
                    'models/test/model.glb': {'Atlas': 'models/test/original.webp'}}}))
                baseline = audit.ROOT/'baseline.json'
                baseline.write_text(json.dumps({'images': []}))
                result = audit.audit(baseline, catalogue_consumers={})
                rows = {Path(row['file']).name: row for row in result['images']}
                self.assertEqual(rows['atlas.webp']['maxColors'], 64)
                self.assertEqual(rows['original.webp']['maxColors'], 64)
                self.assertEqual(rows['neighbour.webp']['maxColors'], 32)
        finally:
            audit.ROOT = original_root

    def test_fbx_material_links_keep_shared_normal_data_and_follow_video_relative_path(self):
        def node(name, values, children=()):
            raw = b''.join(b'S' + struct.pack('<I', len(value.encode())) + value.encode() if isinstance(value, str)
                           else b'L' + struct.pack('<q', value) for value in values)
            return name.encode(), raw, len(values), list(children), True

        with tempfile.TemporaryDirectory() as directory:
            folder = Path(directory)
            model = folder / 'nested/model.fbx'
            model.parent.mkdir()
            nodes = [node('Objects', [], [node('Material', [1]), node('Texture', [2]), node('Texture', [4]),
                node('Video', [3], [node('RelativeFilename', ['../shared.png']), node('Filename', ['wrong.png'])]),
                node('Video', [5], [node('RelativeFilename', ['unused.png'])])]),
                node('Connections', [], [node('C', ['OP', 2, 1, 'DiffuseColor']), node('C', ['OP', 4, 1, 'NormalMap']),
                                         node('C', ['OO', 3, 2]), node('C', ['OO', 3, 4])])]
            audit.FBX.RECORD = struct.Struct('<QQQB')
            audit.FBX.save(model, b'Kaydara FBX Binary  \0\x1a\0' + struct.pack('<I', 7500), nodes, b'')
            self.assertEqual(audit.fbx_picture_roles(model), {(folder / 'shared.webp').resolve(): {'map', 'normalMap'}})

    def test_existing_canonical_map_inherits_every_replaced_consumer_and_highest_cap(self):
        original_root = audit.ROOT
        try:
            with tempfile.TemporaryDirectory() as temporary:
                audit.ROOT = Path(temporary).resolve()
                folder = audit.ROOT / 'assets/models/test'
                folder.mkdir(parents=True)
                Image.new('RGB', (4, 4), 'green').save(folder / 'shared.webp', lossless=True)
                canonical, duplicate = '/assets/models/test/shared.webp', '/assets/models/test/duplicate.webp'
                baseline = audit.ROOT / 'baseline.json'
                baseline.write_text(json.dumps({'images': [
                    {'key': canonical, 'file': canonical, 'refs': ['3d/small'], 'cap': 128, 'palette': 32},
                    {'key': duplicate, 'file': duplicate, 'refs': ['3d/large'], 'cap': 512, 'palette': 32}]}))
                result = audit.audit(baseline, replacements={canonical: [duplicate]})
                self.assertEqual(result['images'][0]['refs'], ['3d/large', '3d/small'])
                self.assertEqual(result['images'][0]['maxSide'], 512)
                self.assertEqual(result['faults'], [])
        finally:
            audit.ROOT = original_root

    def test_registered_models_link_shared_maps_without_claiming_neighbours_or_unmeasured_scales(self):
        original_root = audit.ROOT
        try:
            with tempfile.TemporaryDirectory() as directory:
                audit.ROOT = Path(directory).resolve()
                folder = audit.ROOT / 'assets/models/test'
                folder.mkdir(parents=True)
                for file in ['shared.webp', 'neighbour.webp', 'unknown-scale.webp']:
                    Image.new('RGB', (4, 4), 'green').save(folder / file, lossless=True)
                for file in ['a.glb', 'b.glb']:
                    layout = {'images': [{'uri': 'shared.webp'}], 'textures': [{'source': 0}],
                              'materials': [{'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}}}]}
                    text = json.dumps(layout).encode()
                    text += b' ' * (-len(text) % 4)
                    (folder / file).write_bytes(struct.pack('<4sII', b'glTF', 2, 20 + len(text))
                                               + struct.pack('<I4s', len(text), b'JSON') + text)
                baseline = audit.ROOT / 'baseline.json'
                baseline.write_text(json.dumps({'images': []}))
                consumers = {'models': {
                    '/assets/models/test/a.glb': {'refs': ['3d/avioni/a'], 'cap': 128},
                    '/assets/models/test/b.glb': {'refs': ['3d/avioni/b'], 'cap': 512},
                }, 'images': {'/assets/models/test/unknown-scale.webp': {'refs': ['3d/predmet'], 'cap': None}}}
                result = audit.audit(baseline, catalogue_consumers=consumers)
                rows = {Path(row['file']).name: row for row in result['images']}
                self.assertEqual(rows['shared.webp']['refs'], ['3d/avioni/a', '3d/avioni/b'])
                self.assertEqual(rows['shared.webp']['maxSide'], 512)
                self.assertEqual(rows['shared.webp']['limitSource'], 'catalogue-model-registry')
                self.assertEqual(rows['neighbour.webp']['refs'], [])
                self.assertEqual(rows['neighbour.webp']['limitSource'], 'folder-default-needs-consumers')
                self.assertEqual(rows['unknown-scale.webp']['refs'], ['3d/predmet'])
                self.assertEqual(rows['unknown-scale.webp']['limitSource'], 'catalogue-model-needs-scale')
                self.assertEqual(result['faults'], [])
        finally:
            audit.ROOT = original_root

    def test_registered_variant_keeps_original_and_inherits_catalogue_without_capture(self):
        original_root = audit.ROOT
        try:
            with tempfile.TemporaryDirectory() as directory:
                audit.ROOT = Path(directory)
                folder = audit.ROOT / 'assets/images/textures'
                folder.mkdir(parents=True)
                (audit.ROOT / 'assets/models').mkdir()
                (audit.ROOT / 'data').mkdir()
                Image.new('RGB', (4, 4), 'red').save(folder / 'ground.jpg')
                Image.new('RGB', (4, 4), 'red').save(folder / 'ground.webp', lossless=True)
                original = '/assets/images/textures/ground.jpg'
                variant = '/assets/images/textures/ground.webp'
                baseline = audit.ROOT / 'baseline.json'
                baseline.write_text(json.dumps({'images': [{'key': original, 'file': original, 'cap': 4,
                    'palette': 16, 'refs': ['3d/teren'], 'slots': ['map']}]}))
                (audit.ROOT / 'data/pixelArt.json').write_text(json.dumps({'original': {
                    'images/textures/ground.webp': 'images/textures/ground.jpg',
                    'models/test/model.glb': {'material': 'models/test/source.webp'}}}))
                result = audit.audit(baseline)
                rows = {row['key']: row for row in result['images']}
                self.assertEqual(set(rows), {original, variant})
                self.assertEqual(rows[variant]['variantOf'], original)
                self.assertEqual((rows[variant]['maxColors'], rows[variant]['maxSide']), (16, 4))
                self.assertEqual(rows[variant]['refs'], ['3d/teren'])
                self.assertEqual(rows[variant]['issues'], [])
                self.assertEqual(rows[original]['issues'], ['format-review'])
                self.assertEqual(result['confirmedReplacements'], {})
                self.assertEqual(result['retiredBaselineKeys'], [])
                self.assertEqual(result['faults'], [])
                (folder / 'ground.webp').unlink()
                missing = audit.audit(baseline)
                self.assertEqual([row['key'] for row in missing['faults']], [variant])
        finally:
            audit.ROOT = original_root

    def test_live_format_replacement_keeps_catalogue_refs_and_limits_under_images(self):
        original_root = audit.ROOT
        try:
            with tempfile.TemporaryDirectory() as directory:
                audit.ROOT = Path(directory)
                folder = audit.ROOT / 'assets/images/textures'
                folder.mkdir(parents=True)
                (audit.ROOT / 'assets/models').mkdir()
                Image.new('RGBA', (4, 4), (200, 20, 30, 128)).save(folder / 'fire.webp', lossless=True)
                old = '/assets/images/textures/fire.png'
                new = '/assets/images/textures/fire.webp'
                baseline = audit.ROOT / 'baseline.json'
                baseline.write_text(json.dumps({'images': [{'key': old, 'file': old, 'cap': 4, 'palette': 16,
                                                           'refs': ['3d/efekti/vatra'], 'slots': ['map']}]}))
                capture = {'games': [{'id': 'game', 'records': [{'path': new, 'status': 200}]}]}
                result = audit.audit(baseline, capture, {new: [old]})
                self.assertEqual(len(result['images']), 1)
                row = result['images'][0]
                self.assertEqual(row['key'], new)
                self.assertEqual((row['maxColors'], row['maxSide']), (16, 4))
                self.assertEqual(row['refs'], ['3d/efekti/vatra'])
                self.assertEqual(row['issues'], [])
                self.assertEqual(result['confirmedReplacements'], {old: new})
                self.assertIn(old, result['retiredBaselineKeys'])
                self.assertEqual(result['faults'], [])
                (audit.ROOT / 'data').mkdir()
                (audit.ROOT / 'data/textureReplacements.json').write_text(json.dumps({old: new}))
                default = audit.audit(baseline)
                self.assertEqual(default['images'][0]['key'], new, 'default audit must not lose renamed images')
                self.assertEqual(default['images'][0]['maxSide'], 4)
                self.assertEqual(default['images'][0]['refs'], ['3d/efekti/vatra'])
                (folder / 'fire.webp').unlink()
                missing = audit.audit(baseline)
                self.assertEqual(len(missing['faults']), 1, 'a missing registered replacement is a failure')
        finally:
            audit.ROOT = original_root

    def test_observed_games_include_embedded_images_without_claiming_unseen_files_are_unused(self):
        rows = [{'file': '/tank.glb', 'image': 0, 'issues': ['palette']},
                {'file': '/tank.glb', 'image': 1, 'issues': []},
                {'file': '/unseen.webp', 'issues': ['palette']}]
        result = {'images': rows}
        audit.attach_game_usage(result, {'games': [
            {'id': 'a', 'records': [{'path': '/tank.glb', 'status': 200}]},
            {'id': 'b', 'records': [{'path': '/tank.glb', 'status': 200}, {'path': '/unseen.webp', 'status': 404}]}]})
        self.assertEqual(rows[0]['observedGames'], ['a', 'b'])
        self.assertEqual(rows[1]['observedGames'], ['a', 'b'])
        self.assertEqual(rows[2]['observedGames'], [])
        self.assertEqual(result['gameProbe']['observedIssues'], 1)
        self.assertEqual(result['gameProbe']['sessions'], 2)

    def encode(self, image, **options):
        stream = io.BytesIO()
        image.save(stream, 'WEBP', method=6, quality=100, exact=True, **options)
        return stream.getvalue()

    def test_transparent_rgb_does_not_inflate_palette_but_mask_pixels_count(self):
        image = Image.new('RGBA', (4, 1))
        image.putdata([(255, 0, 0, 0), (0, 255, 0, 0), (10, 20, 30, 128), (30, 20, 10, 255)])
        result = audit.inspect_picture(self.encode(image, lossless=True))
        self.assertEqual(result['colors'], 2)
        self.assertEqual(result['alphaLevels'], 3)
        self.assertEqual(result['codec'], 'lossless')

    def test_regression_exceeds_size_and_palette_and_lossy_codec(self):
        image = Image.new('RGB', (513, 2))
        image.putdata([(i % 256, i // 4 % 256, i // 2 % 256) for i in range(1026)])
        info = audit.inspect_picture(self.encode(image, lossless=False))
        issues = audit.violations({**info, 'maxSide': 512, 'maxColors': 16})
        self.assertIn('resolution', issues)
        self.assertIn('palette', issues)
        self.assertIn('lossy-webp', issues)

    def test_technical_maps_have_no_colour_budget_and_cloth_mask_has_known_contract(self):
        self.assertEqual(audit.policy({'file': '/assets/images/heightmaps/relief.png', 'palette': 32})[0], None)
        self.assertEqual(audit.policy({'file': '/assets/images/textures/metal/rust.jpg', 'palette': 32})[0], None)
        self.assertEqual(audit.policy({'file': '/assets/models/custom.webp', 'slots': ['map', 'bumpMap']})[0], None)
        self.assertEqual(audit.policy({'file': '/assets/models/test.glb', 'palette': 32}, {'normal'})[0], None)
        self.assertEqual(audit.policy({'file': '/assets/models/test.glb', 'palette': 32}, {'baseColor', 'normal'})[0], None)
        old_normal = {'file': '/assets/models/reordered.glb', 'kind': 'Tehnička', 'palette': None}
        self.assertEqual(audit.policy(old_normal, {'baseColor'})[0], 32)
        limit, cap, kind = audit.policy({'file': '/assets/models/character/common-clothes/shirt-mask.webp'})
        self.assertEqual((limit, cap, kind), (None, 256, 'cloth-mask'))
        limit, cap, kind = audit.policy({'file': '/assets/models/character/soldier/german-lowpoly/civilian/cloth-mask.webp'})
        self.assertEqual((limit, cap, kind), (None, 512, 'cloth-mask'))

    def test_webp_extension_and_reused_image_keep_every_role(self):
        layout = {'textures': [{'extensions': {'EXT_texture_webp': {'source': 1}}}, {'source': 0}],
                  'materials': [{'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}},
                                 'normalTexture': {'index': 0}, 'occlusionTexture': {'index': 1}}]}
        self.assertEqual(audit.image_roles(layout), {1: {'baseColor', 'normal'}, 0: {'occlusion'}})

    def test_shared_external_map_keeps_technical_use_across_models(self):
        original_root = audit.ROOT
        try:
            with tempfile.TemporaryDirectory() as temporary:
                audit.ROOT = Path(temporary).resolve()
                folder = audit.ROOT / 'assets/models/test'
                folder.mkdir(parents=True)
                (folder / 'shared.webp').write_bytes(self.encode(Image.new('RGB', (2, 2)), lossless=True))
                for name, material in [('a', {'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}}}),
                                       ('b', {'normalTexture': {'index': 0}})]:
                    layout = {'images': [{'uri': 'shared.webp'}], 'textures': [{'source': 0}], 'materials': [material]}
                    text = json.dumps(layout).encode()
                    text += b' ' * (-len(text) % 4)
                    (folder / (name + '.glb')).write_bytes(struct.pack('<4sII', b'glTF', 2, 20 + len(text))
                                                         + struct.pack('<I4s', len(text), b'JSON') + text)
                baseline = audit.ROOT / 'baseline.json'
                baseline.write_text(json.dumps({'images': []}))
                result = audit.audit(baseline)
                self.assertEqual(len(result['images']), 1)
                row = result['images'][0]
                self.assertEqual(row['slots'], ['baseColor', 'normal'], result)
                self.assertIsNone(row['maxColors'])
                self.assertEqual(len(row['models']), 2)
                self.assertEqual(result['faults'], [])
        finally:
            audit.ROOT = original_root


if __name__ == '__main__':
    unittest.main()
