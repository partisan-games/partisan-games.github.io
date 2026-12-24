"""The packed aircraft still supports the existing source-art preparation, without growing its file."""
import importlib.util
import json
from pathlib import Path
import shutil
import tempfile
import unittest

SPEC = importlib.util.spec_from_file_location('pixel_models', Path(__file__).resolve().parents[2] / 'scripts/pixel-models.py')
pixel = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(pixel)


class PixelModelAtlasTest(unittest.TestCase):
    def test_packed_model_keeps_source_files_and_geometry_through_redrawing(self):
        assets, models, registry = pixel.ASSETS, pixel.MODELS, pixel.PIXEL_ART
        key = 'models/aircraft/dornier-do-17-lowpoly/model.glb'
        before, binary = pixel.read(assets / key)
        source_registry = json.loads(registry.read_text(encoding='utf-8'))
        sources = {source_registry['original'][key]['Atlas']}
        sources.update(tile['source'] for tile in before['materials'][0]['extras']['atlasSources']['tiles'] if tile.get('source'))
        try:
            with tempfile.TemporaryDirectory() as temporary:
                root = Path(temporary)
                pixel.ASSETS, pixel.MODELS, pixel.PIXEL_ART = root/'assets', root/'assets/models', root/'pixelArt.json'
                for file in sources | {key}:
                    target = pixel.ASSETS/file
                    target.parent.mkdir(parents=True, exist_ok=True)
                    shutil.copyfile(assets/file, target)
                pixel.PIXEL_ART.write_text(json.dumps({'original': {key: source_registry['original'][key]}, 'pixelArt': {}}))
                size = (pixel.ASSETS/key).stat().st_size
                pixel.main('do-17')
                after, packed = pixel.read(pixel.ASSETS/key)
                self.assertLessEqual((pixel.ASSETS/key).stat().st_size, size)
                for field in ['meshes', 'nodes', 'accessors']:
                    self.assertEqual(after[field], before[field])
                image_views = {image['bufferView'] for image in before['images']}
                for index, view in enumerate(before['bufferViews']):
                    if index in image_views:
                        continue
                    old_start = view.get('byteOffset', 0)
                    current = after['bufferViews'][index]
                    new_start = current.get('byteOffset', 0)
                    self.assertEqual(binary[old_start:old_start+view['byteLength']],
                                     packed[new_start:new_start+current['byteLength']])
                recorded = json.loads(pixel.PIXEL_ART.read_text())
                self.assertEqual(recorded['original'][key], source_registry['original'][key])
        finally:
            pixel.ASSETS, pixel.MODELS, pixel.PIXEL_ART = assets, models, registry


if __name__ == '__main__':
    unittest.main()
