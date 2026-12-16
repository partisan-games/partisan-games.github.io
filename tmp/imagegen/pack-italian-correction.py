"""Register generated replacement poses in the existing atlas; never draw anatomy."""
from pathlib import Path
from collections import Counter
from PIL import Image
import json
import shutil

ROOT = Path(__file__).resolve().parents[2]
ART = ROOT / 'assets/images/game-ready/vojnici'
GEN = Path(r'C:/Users/d_pavlica/.codex/generated_images/01a27bb3-92d6-73b0-bc15-b9808b9ec1f9')
OUT = ROOT / 'test-results/probe/italian-correction'
OUT.mkdir(parents=True, exist_ok=True)
combat = Image.open(ART / 'italijanski-strelac-sprites.webp').convert('RGBA')
movement = Image.open(ART / 'italijanski-strelac-hod.webp').convert('RGBA')
standing = Image.open(ART / 'italijanski-strelac-standing.webp').convert('RGBA')
for name in ['italijanski-strelac-sprites.webp', 'italijanski-strelac-hod.webp']:
    backup = OUT / ('original-' + name)
    if not backup.exists():
        shutil.copy2(ART / name, backup)

def visible(im):
    return im.getchannel('A').point(lambda a: 255 if a >= 128 else 0).getbbox()

# A single reference palette for both replacements, without background samples.
colors = [rgb[:3] for rgb in combat.getdata() if rgb[3] >= 128]
samples = Image.new('RGB', (len(colors), 1))
samples.putdata(colors)
palette = samples.quantize(colors=48, method=Image.Quantize.MEDIANCUT)

def clean(im):
    """Mode of each 2px block, hard alpha, accepted reference palette, no dither."""
    result = Image.new('RGBA', im.size)
    pixels = result.load()
    source = im.load()
    for y in range(0, im.height, 2):
        for x in range(0, im.width, 2):
            block = [source[u, v] for v in range(y, min(y + 2, im.height))
                     for u in range(x, min(x + 2, im.width))]
            opaque = [p for p in block if p[3] >= 128]
            color = Counter(opaque).most_common(1)[0][0][:3] + (255,) if len(opaque) >= 2 else (0, 0, 0, 0)
            for v in range(y, min(y + 2, im.height)):
                for u in range(x, min(x + 2, im.width)):
                    pixels[u, v] = color
    alpha = result.getchannel('A')
    result = result.convert('RGB').quantize(palette=palette, dither=Image.Dither.NONE).convert('RGBA')
    result.putalpha(alpha)
    return result

def cells(path, rows):
    image = Image.open(path).convert('RGBA')
    return [[image.crop((round(c * image.width / 4), round(r * image.height / rows),
                         round((c + 1) * image.width / 4), round((r + 1) * image.height / rows)))
             for c in range(4)] for r in range(rows)]

source = cells(GEN / 'exec-fc497797-4952-4116-bcbb-3b3b5061c727.png', 4)
scale = 210 / (visible(source[0][0])[3] - visible(source[0][0])[1])
replacement = Image.new('RGBA', combat.size)
measurements = []
for r, row in enumerate(source):
    for c, cell in enumerate(row):
        bbox = visible(cell)
        figure = cell.crop(bbox)
        figure = figure.resize((round(figure.width * scale), round(figure.height * scale)), Image.Resampling.NEAREST)
        frame = Image.new('RGBA', (440, 400))
        # The dying silhouette extends forward. Keep it entirely in its cell.
        left = min(74, 428 - figure.width)
        frame.paste(figure, (left, 340 - figure.height))
        frame = clean(frame)
        replacement.paste(frame, (4 + c * 448, 4 + r * 408))
        measurements.append({'clipRow': r, 'frame': c, 'bounds': visible(frame)})

rise = cells(GEN / 'exec-b7341417-59ec-42f6-8f75-78272e7e7b5d.png', 1)[0]
rise_scale = 295 / (visible(rise[3])[3] - visible(rise[3])[1])
for c in range(4):
    if c == 0:
        # Exact pose registration at the combat-to-rise handoff.
        frame = replacement.crop((4, 4, 444, 404))
    elif c == 3:
        # Preserve the accepted upright identity, scale and next walking handoff.
        frame = standing.crop((4, 4, 444, 404))
    else:
        figure = rise[c].crop(visible(rise[c]))
        figure = figure.resize((round(figure.width * rise_scale), round(figure.height * rise_scale)), Image.Resampling.NEAREST)
        frame = Image.new('RGBA', (440, 400))
        frame.paste(figure, (74, 340 - figure.height))
        frame = clean(frame)
    movement.paste(frame, (4 + c * 448, 4))
    measurements.append({'clip': 'standUp', 'frame': c, 'bounds': visible(frame)})

assert movement.crop((0, 408, 3584, 816)).tobytes() == Image.open(OUT / 'original-italijanski-strelac-hod.webp').convert('RGBA').crop((0, 408, 3584, 816)).tobytes()
replacement.save(OUT / 'combat.webp', lossless=True, exact=True)
movement.save(OUT / 'movement.webp', lossless=True, exact=True)
(OUT / 'measurements.json').write_text(json.dumps(measurements, indent=2) + '\n', encoding='utf-8')
contact = Image.new('RGBA', (1760, 800), (130, 130, 130, 255))
for c in range(4):
    contact.alpha_composite(replacement.crop((4 + c * 448, 4, 444 + c * 448, 404)), (c * 440, 0))
    contact.alpha_composite(movement.crop((4 + c * 448, 4, 444 + c * 448, 404)), (c * 440, 400))
contact.convert('RGB').save(OUT / 'contact.png')
print(json.dumps(measurements))
