"""Build the smaller versions of images explicitly used by games (requires Pillow)."""
import io
import importlib.util
import json
import math
from pathlib import Path

from PIL import Image, ImageChops

ASSETS = Path(__file__).resolve().parents[1] / 'assets'
INPUTS = Path(__file__).with_suffix('.json')
MANIFEST = ASSETS / 'phone.json'
spec = importlib.util.spec_from_file_location('glb', Path(__file__).with_name('glb-spec-gloss.py'))
glb = importlib.util.module_from_spec(spec)
spec.loader.exec_module(glb)


def replace_if_changed(path, contents):
    if path.exists() and path.read_bytes() == contents:
        return
    staged = path.with_name(path.name + '.new')
    staged.write_bytes(contents)
    staged.replace(path)


def sample_groups(image, step):
    width, height = image.size
    columns, rows = math.ceil(width / step), math.ceil(height / step)
    padded = Image.new(image.mode, (columns * step, rows * step))
    padded.paste(image)
    if padded.width > width:
        edge = image.crop((width - 1, 0, width, height))
        padded.paste(edge.resize((padded.width - width, height)), (width, 0))
    if padded.height > height:
        edge = padded.crop((0, height - 1, padded.width, height))
        padded.paste(edge.resize((padded.width, padded.height - height)), (0, height))
    sampled = padded.transform((columns, rows), Image.Transform.AFFINE, (step, 0, 0, 0, step, 0))
    return sampled


def pixel_group(image, width):
    # A resize to rounded dimensions shifts the grid, so compare in exact groups first.
    opaque = image.convert('RGB')
    for step in range(min(8, image.width // width), 1, -1):
        sampled = sample_groups(opaque, step)
        reconstructed = sampled.resize((sampled.width * step, sampled.height * step), Image.Resampling.NEAREST)
        difference = ImageChops.difference(opaque, reconstructed.crop((0, 0, *opaque.size)))
        red, green, blue = difference.split()
        unchanged = ImageChops.lighter(ImageChops.lighter(red, green), blue).histogram()[0]
        if unchanged >= opaque.width * opaque.height * .9:
            sampled = sample_groups(image, step)
            return sampled.crop((0, 0, sampled.width, max(1, round(image.height / step))))
    return None


def worth_keeping(contents, smaller, original_size, image):
    """A picture earns its place by a lighter download, or by at least 1 MB less of a phone's memory once unpacked."""
    saved_memory = (image.width * image.height - smaller.width * smaller.height) * 4
    return len(contents) * 10 <= original_size * 7 or (len(contents) <= original_size and saved_memory >= 1_000_000)


def generate_image(group, path):
    with Image.open(path) as original:
        image = original.convert('RGBA' if 'A' in original.getbands() or 'transparency' in original.info else 'RGB')
    entry = {'width': image.width, 'height': image.height, 'variants': []}
    outputs = {}
    original_size = path.stat().st_size
    widths = group.get('widths') or [round(image.width * scale) for scale in group['scales']]
    for width in sorted(set(widths)):
        if width >= image.width:
            continue
        smaller = pixel_group(image, width) if group.get('pixel') else None
        if smaller is None or smaller.width > width:
            method = Image.Resampling.NEAREST if group.get('nearest') else Image.Resampling.LANCZOS
            smaller = image.resize((width, max(1, round(image.height * width / image.width))), method)
        with io.BytesIO() as buffer:
            smaller.save(buffer, 'WEBP', quality=90, method=6, exact=True, lossless=group.get('lossless', False))
            contents = buffer.getvalue()
        if not worth_keeping(contents, smaller, original_size, image):
            continue
        variant = path.with_name(f'{path.stem}-{smaller.width}-phone.webp')
        outputs[variant] = contents
        entry['variants'].append({'path': url(variant), 'width': smaller.width, 'height': smaller.height})
    return entry, outputs


def resized_glb(path, limit):
    """Change color images in place in the view table; keep Draco, accessors and other views byte for byte."""
    document, binary = glb.read(path)
    if len(document['buffers']) != 1 or document['buffers'][0].get('uri'):
        raise ValueError(f'Expected a self-contained GLB buffer: {path}')
    views = document['bufferViews']
    materials = document.get('materials', [])
    colors = {item['pbrMetallicRoughness']['baseColorTexture']['index'] for item in materials
              if 'baseColorTexture' in item.get('pbrMetallicRoughness', {})}
    other = {slot['index'] for slot in glb.texture_slots(document)
             if not any(slot is material.get('pbrMetallicRoughness', {}).get('baseColorTexture') for material in materials)}

    def sources(indices):
        textures = (document['textures'][index] for index in indices)
        return {source for texture in textures for source in
                [texture.get('source'), texture.get('extensions', {}).get('EXT_texture_webp', {}).get('source')]
                if source is not None}

    images = document.get('images', [])
    replacements = {}
    for index in sources(colors) - sources(other):
        image = images[index]
        if image.get('mimeType') not in ('image/webp', 'image/png', 'image/jpeg') or 'bufferView' not in image:
            continue
        view_index = image['bufferView']
        if sum(item.get('bufferView') == view_index for item in images) != 1:
            continue
        view = views[view_index]
        start = view.get('byteOffset', 0)
        with Image.open(io.BytesIO(binary[start:start + view['byteLength']])) as art, io.BytesIO() as output:
            if max(art.size) <= limit:
                continue
            # Keep its encoding and MIME type so texture extensions and material references need no edits.
            art.thumbnail((limit, limit), Image.Resampling.LANCZOS)
            art.save(output, art.format, quality=90)
            if output.tell() < view['byteLength']:
                replacements[view_index] = output.getvalue()
    if not replacements:
        return None
    new_data = bytearray()
    for index, view in enumerate(views):
        start = view.get('byteOffset', 0)
        chunk = replacements.get(index, binary[start:start + view['byteLength']])
        new_data.extend(b'\0' * (-len(new_data) % 4))
        view.update(byteOffset=len(new_data), byteLength=len(chunk))
        new_data.extend(chunk)
    document['buffers'][0]['byteLength'] = len(new_data)
    return glb.pack(document, bytes(new_data))


def generate_model(group, path):
    entry = {'variants': []}
    outputs = {}
    for limit in group['widths']:
        contents = resized_glb(path, limit)
        if contents is None or len(contents) * 10 > path.stat().st_size * 7:
            continue
        variant = path.with_name(f'{path.stem}-{limit}-phone.glb')
        outputs[variant] = contents
        entry['variants'].append({'path': url(variant), 'width': limit, 'height': limit})
    return entry, outputs


def url(path):
    return '/assets/' + path.relative_to(ASSETS).as_posix()


def previous_outputs():
    if not MANIFEST.exists():
        return set()
    return {item['path'] for entry in json.loads(MANIFEST.read_text(encoding='utf-8')).values()
            for item in entry['variants']}


def main():
    previous = previous_outputs()
    manifest = {}
    outputs = {}
    groups = json.loads(INPUTS.read_text(encoding='utf-8'))
    for group in groups:
        for file in group['files']:
            path = (ASSETS / file).resolve()
            if not path.is_relative_to(ASSETS) or '-phone.' in path.name:
                raise ValueError(f'Expected an original asset under assets/: {file}')
            entry, variants = (generate_model if path.suffix == '.glb' else generate_image)(group, path)
            if variants:
                manifest[url(path)] = entry
                outputs.update(variants)
    for path, contents in outputs.items():
        replace_if_changed(path, contents)
    replace_if_changed(MANIFEST, (json.dumps(manifest, indent=2, sort_keys=True) + '\n').encode())
    for old in previous - {url(path) for path in outputs}:
        stale = (ASSETS / old.removeprefix('/assets/')).resolve()
        if stale.is_relative_to(ASSETS) and stale.name.endswith(('-phone.webp', '-phone.glb')):
            stale.unlink(missing_ok=True)
    print(f'{len(outputs)} phone assets for {len(manifest)} originals')


if __name__ == '__main__':
    main()
