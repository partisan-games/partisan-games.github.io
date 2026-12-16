from pathlib import Path
from PIL import Image
import hashlib
import json
import shutil

root = Path(__file__).resolve().parents[2]
folder = root / 'assets/images/game-ready/vojnici/italijanski-strelac-proporcije'
preview = root / 'test-results/probe/italian-correction'
generated = Path(r'C:/Users/d_pavlica/.codex/generated_images/01a27bb3-92d6-73b0-bc15-b9808b9ec1f9')
for source, target in [('exec-fc497797-4952-4116-bcbb-3b3b5061c727.png', 'combat-source.png'),
                       ('exec-b7341417-59ec-42f6-8f75-78272e7e7b5d.png', 'rise-source.png')]:
    assert not (folder / target).exists()
    shutil.copy2(generated / source, folder / target)

original = Image.open(preview / 'original-italijanski-strelac-sprites.webp').convert('RGBA')
colors = [p[:3] for p in original.getdata() if p[3] >= 128]
sample = Image.new('RGB', (len(colors), 1))
sample.putdata(colors)
palette = sample.quantize(colors=48, method=Image.Quantize.MEDIANCUT)
with (folder / 'palette.json').open('x', encoding='utf-8') as output:
    json.dump(palette.getpalette(), output)
    output.write('\n')

recipe = (root / 'tmp/imagegen/pack-italian-correction.py').read_text(encoding='utf-8')
replacements = {
    'parents[2]': 'parents[5]',
    "GEN = Path(r'C:/Users/d_pavlica/.codex/generated_images/01a27bb3-92d6-73b0-bc15-b9808b9ec1f9')": 'GEN = Path(__file__).resolve().parent',
    "'exec-fc497797-4952-4116-bcbb-3b3b5061c727.png'": "'combat-source.png'",
    "'exec-b7341417-59ec-42f6-8f75-78272e7e7b5d.png'": "'rise-source.png'",
    "colors = [rgb[:3] for rgb in combat.getdata() if rgb[3] >= 128]\nsamples = Image.new('RGB', (len(colors), 1))\nsamples.putdata(colors)\npalette = samples.quantize(colors=48, method=Image.Quantize.MEDIANCUT)":
    "palette = Image.new('P', (1, 1))\npalette.putpalette(json.loads((GEN / 'palette.json').read_text(encoding='utf-8')))",
}
for before, after in replacements.items():
    assert recipe.count(before) == 1, before
    recipe = recipe.replace(before, after)
with (folder / 'prepare.py').open('x', encoding='utf-8') as output:
    output.write(recipe)

names = ['combat-source.png', 'rise-source.png', '../italijanski-strelac-sprites.webp', '../italijanski-strelac-hod.webp']
record = {'date': '2026-12-16', 'standingPixels': 295, 'kneelingPixels': 210,
          'cell': [440, 400], 'gutter': 4, 'anchor': [220, 340],
          'muzzle': [306, 186], 'pixelGrid': 2, 'paletteColors': 48,
          'walkingRowUnchanged': True,
          'frames': json.loads((preview / 'measurements.json').read_text()),
          'sha256': {name: hashlib.sha256((folder / name).read_bytes()).hexdigest() for name in names}}
with (folder / 'registration.json').open('x', encoding='utf-8') as output:
    json.dump(record, output, indent=2)
    output.write('\n')
print('Saved sources, palette, registration and repeatable preparation.')
