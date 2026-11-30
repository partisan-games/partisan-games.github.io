"""Prepare generated AR-P21 clothing trials without changing meshes or source looks."""
from pathlib import Path
import hashlib
import json
import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SOURCES = ROOT / 'assets/images/sources/nemci'
MODELS = ROOT / 'assets/models/character/soldier/german-soldier'


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def finish(folder, stem, texture, extra):
    output = MODELS / folder / 'uniform.webp'
    texture.save(output, lossless=True, exact=True, method=6)
    manifest = SOURCES / folder / f'{stem}-generation.json'
    data = json.loads(manifest.read_text(encoding='utf-8'))
    data.update(extra)
    data.update(output=output.relative_to(ROOT).as_posix(), outputSha256=digest(output),
                sourceSha256=digest(manifest.parent / data['source']),
                preparation='python -B scripts/prepare-german-field-uniforms.py',
                size=list(texture.size))
    manifest.write_text(json.dumps(data, indent=2) + '\n', encoding='utf-8')


def main():
    folder = 'german-soldier-pixel-art'
    original = Image.open(SOURCES / folder / 'previous-uniform.webp').convert('RGB')
    generated = Image.open(SOURCES / folder / 'field-uniform-generated.png').convert('RGB')
    painted = np.asarray(generated.resize(original.size, Image.Resampling.NEAREST)).copy()
    old = np.asarray(original).astype(np.int16)
    r, g, b = old.transpose(2, 0, 1)
    # Mask is derived from the original wool, not from generated island boundaries.
    # All skin, leather, hardware and gray atlas background remain byte-identical.
    wool = (g >= r + 2) & (g >= b + 3) & (r > 24) & (r < 150)
    wool = np.asarray(Image.fromarray(wool.astype('uint8') * 255).filter(ImageFilter.MinFilter(3))) > 0
    palette = np.array([[43, 52, 44], [54, 63, 53], [65, 74, 63],
                        [76, 85, 73], [88, 96, 83], [101, 108, 94]], dtype=np.int16)
    luminance = painted.mean(axis=2)
    low, high = np.percentile(luminance[wool], [2, 98])
    indices = np.rint(np.clip((luminance - low) / (high - low), 0, 1) * 5).astype(int)
    result = old.astype('uint8').copy()
    result[wool] = palette[indices[wool]]
    assert np.array_equal(result[~wool], old.astype('uint8')[~wool])
    finish(folder, 'field-uniform', Image.fromarray(result), {
        'protectedPixels': int((~wool).sum()), 'woolPixels': int(wool.sum()),
        'referenceTextureSha256': digest(SOURCES / folder / 'previous-uniform.webp'),
        'preparationNotes': 'Six close-value wool colors inside eroded original cloth mask; every other pixel preserved.',
        'modelTriangles': 7436, 'materialSlots': 1, 'geometryChanges': False,
    })
    print('Prepared optional rifleman field-cloth texture; original and model unchanged.')



if __name__ == '__main__':
    main()
