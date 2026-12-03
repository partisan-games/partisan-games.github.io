"""Prepare generated AR-P21 clothing trials without changing meshes or source looks."""
from pathlib import Path
import hashlib
import json
import sys
import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SOURCES = ROOT / 'assets/images/sources/nemci'
MODELS = ROOT / 'assets/models/character/soldier/german-soldier'
sys.path.insert(0, str(ROOT / 'scripts'))
from uniform_colors import FELDGRAU, TROPICAL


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

    def about(colour):
        """The six shades of the cloth about `colour`: the fourth, which most of the cloth wears, `colour` itself."""
        return np.rint(np.clip(np.array(colour) * (palette.mean(axis=1) / palette[3].mean())[:, None], 0, 255)
                       ).astype(np.int16)
    luminance = painted.mean(axis=2)
    low, high = np.percentile(luminance[wool], [2, 98])
    indices = np.rint(np.clip((luminance - low) / (high - low), 0, 1) * 5).astype(int)

    def dressed(shades):
        result = old.astype('uint8').copy()
        result[wool] = shades[indices[wool]]
        assert np.array_equal(result[~wool], old.astype('uint8')[~wool])
        return Image.fromarray(result)

    def repainted(file, cloth_shades, colour, name):
        """
        The texture `file`, drawn on the same cloth at a larger size, each of its six `cloth_shades` for the one about
        `colour`, saved as `name`.
        """
        picture = np.asarray(Image.open(MODELS / folder / file).convert('RGB')).copy()
        scale = picture.shape[0] // old.shape[0]
        cloth = np.kron(wool, np.ones((scale, scale), bool))
        shades = (picture[..., None, :] == cloth_shades).all(axis=3)
        assert np.array_equal(shades.any(axis=2), cloth)
        picture[cloth] = about(colour)[shades[cloth].argmax(axis=1)]
        output = MODELS / folder / name
        Image.fromarray(picture).save(output, lossless=True, exact=True, method=6)
        return output
    # his canonical feldgrau on the stern face of his default look, and on the same face with the short dark hair of
    # his brown olive look, a face to choose (owner, 2026-12-03)
    feldgrau_output = repainted('uniform-feldgrau-stern.webp', palette, FELDGRAU, 'uniform-feldgrau.webp')
    brown_olive = json.loads((SOURCES / folder / 'brown-olive-local.json').read_text(encoding='utf-8'))['newPalette']
    hair_output = repainted('uniform-brown-olive-stern-fixed.webp', brown_olive, FELDGRAU, 'uniform-feldgrau-hair.webp')
    # the same in the army's tropical drill, with each face (owner, 2026-12-03)
    tropical_outputs = [repainted('uniform-feldgrau-stern.webp', palette, TROPICAL, 'uniform-tropical.webp'),
                        repainted('uniform-brown-olive-stern-fixed.webp', brown_olive, TROPICAL, 'uniform-tropical-hair.webp')]
    result = dressed(palette)
    finish(folder, 'field-uniform', result, {
        'feldgrauOutput': feldgrau_output.relative_to(ROOT).as_posix(), 'feldgrauOutputSha256': digest(feldgrau_output),
        'hairOutput': hair_output.relative_to(ROOT).as_posix(), 'hairOutputSha256': digest(hair_output),
        'tropicalOutputs': [output.relative_to(ROOT).as_posix() for output in tropical_outputs],
        'protectedPixels': int((~wool).sum()), 'woolPixels': int(wool.sum()),
        'referenceTextureSha256': digest(SOURCES / folder / 'previous-uniform.webp'),
        'preparationNotes': 'Six close-value wool colors inside eroded original cloth mask; every other pixel preserved.',
        'modelTriangles': 7436, 'materialSlots': 1, 'geometryChanges': False,
    })
    print('Prepared optional rifleman field-cloth texture; original and model unchanged.')



if __name__ == '__main__':
    main()
