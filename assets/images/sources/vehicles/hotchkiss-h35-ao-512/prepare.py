"""Resize only Hotchkiss's three shared external AO maps. No rendering or GLB writes.

python -B assets/images/sources/vehicles/hotchkiss-h35-ao-512/prepare.py
Run after rebuilding/pixel-painting the model, never repaint to perform this optimization.
"""
from pathlib import Path
from PIL import Image
import hashlib
import io
import json
import struct
import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
MODEL = ROOT / 'assets/models/tank/hotchkiss-h35'
AO = ['ao-clean-body.webp', 'ao-clean-running-gear.webp', 'ao-clean-turret.webp']
VARIANTS = [MODEL / 'dunkelgrau.glb', MODEL / 'art-source/dunkelgrau.glb']
BACKUP = MODEL / 'art-source/ao-1024'


def sha(data):
    return hashlib.sha256(data).hexdigest()


def document(path):
    raw = path.read_bytes()
    length = struct.unpack_from('<I', raw, 12)[0]
    return json.loads(raw[20:20 + length])


def references(path):
    doc = document(path)
    images = [(path.parent / im['uri']).resolve() for im in doc['images']]
    ao = set()
    for material in doc['materials']:
        info = material.get('occlusionTexture')
        if info is None:
            continue
        texture = doc['textures'][info['index']]
        index = texture.get('source', texture.get('extensions', {}).get('EXT_texture_webp', {}).get('source'))
        ao.add(images[index])
    assert ao == {(MODEL / name).resolve() for name in AO}, 'Unexpected AO graph; stop rather than resize other images.'
    return images


def mip_bytes(size):
    width, height = size
    total = 0
    while True:
        total += width * height * 4
        if width == height == 1:
            return total
        width, height = max(1, width // 2), max(1, height // 2)


def footprint(path, original_ao=False):
    maps = []
    for image in references(path):
        source = BACKUP / image.name if original_ao and image.name in AO else image
        with Image.open(source) as im:
            maps.append({'file': image.relative_to(ROOT).as_posix(), 'size': list(im.size), 'rgbaWithMipsBytes': mip_bytes(im.size)})
    return {'maps': maps, 'rgbaWithMipsBytes': sum(row['rgbaWithMipsBytes'] for row in maps)}


all_images = set(image for variant in VARIANTS for image in references(variant))
protected = set(VARIANTS) | {MODEL.parent / 'hotchkiss-h35.glb'}
protected |= {p for p in all_images if p.name not in AO}
protected |= set(MODEL.glob('ao-clean-*.png'))
protected_before = {str(path): sha(path.read_bytes()) for path in protected}
BACKUP.mkdir(exist_ok=True, parents=True)
outputs = []
previous_report = HERE / 'preparation.json'
known_outputs = {Path(row['file']).name: row['outputSha256'] for row in json.loads(previous_report.read_text(encoding='utf-8'))['outputs']} if previous_report.exists() else {}
for name in AO:
    path, source = MODEL / name, BACKUP / name
    current = path.read_bytes()
    with Image.open(io.BytesIO(current)) as image:
        assert image.size in [(1024, 1024), (512, 512)], (name, image.size)
        if image.size == (1024, 1024):
            if not source.exists():
                with source.open('xb') as stream:
                    stream.write(current)
            assert source.read_bytes() == current, 'New AO source differs from snapshot; preserve it separately before processing.'
        else:
            assert source.exists(), 'Expected original AO snapshot is missing.'
    with Image.open(source) as original:
        resized = original.resize((512, 512), Image.Resampling.LANCZOS).convert('RGBA')
        assert resized.getchannel('A').getextrema() == (255, 255)
        expected_pixels = np.array(resized.convert('RGB'), dtype=int)
        choices = []
        for quality in [None, 90, 95, 98, 100]:
            encoded = io.BytesIO()
            options = {'lossless': True, 'exact': True} if quality is None else {'quality': quality}
            resized.convert('RGB').save(encoded, format='WEBP', method=6, **options)
            candidate = encoded.getvalue()
            with Image.open(io.BytesIO(candidate)) as decoded:
                delta = np.abs(expected_pixels - np.array(decoded.convert('RGB'), dtype=int))
            if int(delta.max()) <= 12:
                choices.append((len(candidate), candidate, quality, int(delta.max()), float(delta.mean())))
        _, output, quality, max_error, mean_error = min(choices, key=lambda value: value[0])
    if len(current) != len(source.read_bytes()) or sha(current) != sha(source.read_bytes()):
        assert sha(current) in [known_outputs.get(name), sha(output)], 'The live 512px AO was edited outside this preparation.'
    assert path.read_bytes() == current, 'AO changed during preparation.'
    if output != current:
        temporary = path.with_suffix('.ao-512.new')
        temporary.write_bytes(output)
        temporary.replace(path)
    with Image.open(source) as original, Image.open(path) as final:
        assert original.size == (1024, 1024) and final.size == (512, 512)
        expected = original.resize((512, 512), Image.Resampling.LANCZOS).convert('RGBA')
        error = np.abs(np.array(final.convert('RGB'), dtype=int) - np.array(expected.convert('RGB'), dtype=int))
        assert int(error.max()) <= 12 and final.convert('RGBA').getchannel('A').getextrema() == (255, 255)
        enlarged = final.convert('RGB').resize(original.size, Image.Resampling.BILINEAR)
        difference = np.abs(np.array(original.convert('RGB'), dtype=float) - np.array(enlarged, dtype=float))
        outputs.append({
            'file': path.relative_to(ROOT).as_posix(), 'source': source.relative_to(ROOT).as_posix(),
            'sourceSha256': sha(source.read_bytes()), 'outputSha256': sha(path.read_bytes()),
            'sourceBytes': source.stat().st_size, 'outputBytes': path.stat().st_size,
            'sourceSize': [1024, 1024], 'outputSize': [512, 512],
            'meanAbsoluteRoundTripByteError': round(float(difference.mean()), 4),
            'p95AbsoluteRoundTripByteError': float(np.percentile(difference, 95)),
            'losslessEncodingOfResizedPixels': quality is None,
            'webpQuality': quality, 'maximumEncodingByteError': max_error,
            'meanEncodingByteError': round(mean_error, 4), 'encodingByteErrorLimit': 12,
        })

assert all(sha(Path(path).read_bytes()) == value for path, value in protected_before.items()), 'A protected input changed.'
looks = {path.relative_to(ROOT).as_posix(): {
    'before': footprint(path, original_ao=True), 'after': footprint(path),
} for path in VARIANTS}
report = {
    'method': 'Three shared external AO maps: Lanczos 1024 to 512, smallest WebP with channel error <= 12/255. No painting or GLB writes.',
    'outputs': outputs, 'protectedFilesSha256': protected_before,
    'glbFilesByteIdentical': True, 'colouredTexturesByteIdentical': True, 'originalAOPngMastersUnchanged': True,
    'looks': looks, 'browserOrRenderChecked': False,
    'reviewLimit': 'Owner explicitly requested preparation without browser. Numeric preservation and resampling checked only.',
}
# Keep paths portable in provenance.
report['protectedFilesSha256'] = {Path(path).relative_to(ROOT).as_posix(): value for path, value in protected_before.items()}
(HERE / 'preparation.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

# Update only metadata for affected resources, preserving other current art metadata.
metadata = MODEL / 'art.json'
raw_metadata = metadata.read_bytes()
data = json.loads(raw_metadata)
backup_metadata = BACKUP / 'art-before-ao-512.json'
if not backup_metadata.exists():
    with backup_metadata.open('xb') as stream:
        stream.write(raw_metadata)
for output in outputs:
    data['sha256'][Path(output['file']).name] = output['outputSha256']
optimization = data['optimization']
optimization.pop('fullMapSize', None)
optimization['albedoMapSize'] = [256, 256]
optimization['occlusionMapSize'] = [512, 512]
optimization['originalLookAlbedoMapSize'] = [1024, 1024]
optimization['rgbaWithMipsMiB'] = round(looks[VARIANTS[0].relative_to(ROOT).as_posix()]['after']['rgbaWithMipsBytes'] / 1048576, 4)
optimization['originalLookRgbaWithMipsMiB'] = round(looks[VARIANTS[1].relative_to(ROOT).as_posix()]['after']['rgbaWithMipsBytes'] / 1048576, 4)
data['aoRuntimePreparation'] = {
    'procedure': '../../../images/sources/vehicles/hotchkiss-h35-ao-512/prepare.py',
    'report': '../../../images/sources/vehicles/hotchkiss-h35-ao-512/preparation.json',
    'size': [512, 512], 'filter': 'Lanczos', 'encoding': 'smallest WebP with channel error <= 12/255 from resized source',
    'sharedByBothRegisteredLooks': True, 'colouredTexturesUnchanged': True,
    'originalPngMastersRetainedAt1024': True, 'browserOrRenderChecked': False,
}
assert metadata.read_bytes() == raw_metadata, 'Art metadata changed during preparation.'
temporary = metadata.with_suffix('.json.new')
temporary.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
assert json.loads(temporary.read_text(encoding='utf-8')) == data
temporary.replace(metadata)
print(json.dumps({
    'aoBeforeBytes': sum(row['sourceBytes'] for row in outputs), 'aoAfterBytes': sum(row['outputBytes'] for row in outputs),
    'rgbaWithMipsBytesSavedPerLook': [look['before']['rgbaWithMipsBytes'] - look['after']['rgbaWithMipsBytes'] for look in looks.values()],
    'glbAndColouredTexturesByteIdentical': True, 'browserOrRenderChecked': False,
}))
