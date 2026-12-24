"""Audit decoded catalogue textures, including GLB images, without changing art.

python scripts/texture-audit.py [--baseline tmp/analiza-tekstura.html] [--check]
The catalogue survey supplies consumers and per-picture limits. Current model folders
also supply new images and actual glTF texture roles. Reports go to tmp/.
"""
import argparse
import base64
import csv
import io
import importlib.util
import json
import os
import re
import struct
import subprocess
from pathlib import Path
from urllib.parse import unquote

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
IMAGE_SUFFIXES = {'.webp', '.png', '.jpg', '.jpeg', '.gif'}
TECHNICAL = {'normal', 'normalMap', 'occlusion', 'aoMap', 'metallicRoughness', 'bump', 'bumpMap', 'roughness', 'metalness', 'alpha', 'mask'}
COLOR_ROLES = {'baseColor', 'map', 'sprite', 'emissive', 'emissiveMap', 'diffuse', 'diffuseMap', 'sheenColor', 'specularColor', 'specularMap', 'envMap'}
# createRustyBarrel/createMetalBarrel in core3d/geometry/index.js sample these as both colour and bump data.
DATA_IMAGE_ROLES = {f'/assets/images/textures/{name}': {'map', 'bumpMap'} for name in
                    ['metal/rust.jpg', 'barrel/rust-top.jpg', 'barrel/metal-barrel-side.jpg', 'metal/metal01.jpg']}
FBX_SPEC = importlib.util.spec_from_file_location('fbx_patch', Path(__file__).with_name('fbx-patch.py'))
FBX = importlib.util.module_from_spec(FBX_SPEC)
FBX_SPEC.loader.exec_module(FBX)


def fbx_picture_roles(path):
    """Follow direct material/texture/video connections and the project's FBX URL routing."""
    _, nodes, _ = FBX.load(path)
    properties = lambda node: FBX.read_props(node[1], 0, node[2])
    text = lambda raw: raw[5:].decode('utf-8')
    identity = lambda raw: struct.unpack('<q' if raw[:1] == b'L' else '<i', raw[1:])[0]
    objects = next((node[3] for node in nodes if node[0] == b'Objects'), [])
    objects = {identity(properties(node)[0]): node for node in objects if node[2]}
    connections = [properties(node) for group in nodes if group[0] == b'Connections' for node in group[3] if node[0] == b'C']
    slots = {'DiffuseColor': 'map', 'Maya|TEX_color_map': 'map', 'Bump': 'bumpMap', 'Maya|TEX_ao_map': 'aoMap',
             'DisplacementColor': 'displacementMap', 'EmissiveColor': 'emissiveMap', 'NormalMap': 'normalMap',
             'Maya|TEX_normal_map': 'normalMap', 'ReflectionColor': 'envMap', 'SpecularColor': 'specularMap',
             'TransparentColor': 'alphaMap', 'TransparencyFactor': 'alphaMap'}
    result = {}
    for connection in connections:
        if len(connection) < 4 or text(connection[0]) != 'OP':
            continue
        texture, material = (objects.get(identity(raw)) for raw in connection[1:3])
        role = slots.get(text(connection[3]))
        if not role or not texture or texture[0] != b'Texture' or not material or material[0] != b'Material':
            continue
        videos = [objects.get(identity(link[1])) for link in connections
                  if len(link) >= 3 and identity(link[2]) == identity(connection[1])]
        video = next((node for node in videos if node and node[0] == b'Video'), None)
        children = (video or texture)[3]
        if any(node[0] == b'Content' and len(properties(node)[0]) > 5 for node in children):
            continue
        filenames = {node[0]: text(properties(node)[0]) for node in children
                     if node[0] in {b'RelativeFilename', b'Filename', b'FileName'}}
        filename = filenames.get(b'RelativeFilename') or filenames.get(b'Filename') or filenames.get(b'FileName')
        if not filename:
            continue
        filename = filename.split('\\')[-1]
        if re.match(r'^[a-z]:|https?://', filename, re.I):
            filename = filename.rsplit('/', 1)[-1]
        filename = re.sub(r'\.(?:jpe?g|png|tga)$', '.webp', filename, flags=re.I)
        result.setdefault((path.parent / filename).resolve(), set()).add(role)
    return result


def webp_codec(data):
    if data[:4] != b'RIFF' or data[8:12] != b'WEBP':
        return None
    chunks = []
    offset = 12
    while offset + 8 <= len(data):
        kind = data[offset:offset + 4]
        size, = struct.unpack_from('<I', data, offset + 4)
        chunks.append(kind)
        offset += 8 + size + size % 2
    return 'lossless' if b'VP8L' in chunks else 'lossy' if b'VP8 ' in chunks else 'animated' if b'ANIM' in chunks else 'unknown'


def inspect_picture(data):
    with Image.open(io.BytesIO(data)) as image:
        rgba = np.asarray(image.convert('RGBA'))
        visible = rgba[..., 3] > 0
        rgb = rgba[..., :3].astype(np.uint32)
        packed = (rgb[..., 0] << 16) | (rgb[..., 1] << 8) | rgb[..., 2]
        colors = len(np.unique(packed[visible])) if visible.any() else 0
        return {'bytes': len(data), 'width': image.width, 'height': image.height,
                'colors': colors, 'alphaLevels': len(np.unique(rgba[..., 3])),
                'decodedRGBABytes': image.width * image.height * 4,
                'format': image.format, 'codec': webp_codec(data),
                'animated': bool(getattr(image, 'is_animated', False))}


def read_glb(path):
    data = path.read_bytes()
    if len(data) < 20 or data[:4] != b'glTF':
        raise ValueError('invalid GLB header')
    offset = 12
    layout = binary = None
    while offset + 8 <= len(data):
        size, kind = struct.unpack_from('<I4s', data, offset)
        chunk = data[offset + 8:offset + 8 + size]
        if len(chunk) != size:
            raise ValueError('truncated GLB chunk')
        if kind == b'JSON':
            layout = json.loads(chunk)
        elif kind == b'BIN\0':
            binary = chunk
        offset += 8 + size
    if layout is None:
        raise ValueError('missing JSON chunk')
    return layout, binary


def image_roles(layout):
    roles = {}
    textures = layout.get('textures', [])
    def add(info, role):
        if not info or 'index' not in info:
            return
        texture = textures[info['index']]
        source = texture.get('extensions', {}).get('EXT_texture_webp', {}).get('source', texture.get('source'))
        if source is not None:
            roles.setdefault(source, set()).add(role)
    for material in layout.get('materials', []):
        pbr = material.get('pbrMetallicRoughness', {})
        add(pbr.get('baseColorTexture'), 'baseColor')
        add(pbr.get('metallicRoughnessTexture'), 'metallicRoughness')
        for slot in ['normal', 'occlusion', 'emissive']:
            add(material.get(slot + 'Texture'), slot)
        for extension in material.get('extensions', {}).values():
            if isinstance(extension, dict):
                for key, value in extension.items():
                    if key.endswith('Texture'):
                        add(value, key.removesuffix('Texture'))
    return roles


def policy(row, roles=None):
    slots = set(roles if roles is not None else row.get('slots', []))
    slots.update(DATA_IMAGE_ROLES.get(row['file'], set()))
    # GLB rewrites can reorder images. Live material slots outrank the historical image index.
    technical = bool(slots - COLOR_ROLES) if roles is not None else row.get('kind') == 'Tehnička' or bool(slots & TECHNICAL)
    technical = technical or '/heightmaps/' in row['file']
    # These explicitly encode data in alpha. They are neither opacity nor ordinary colour maps.
    if '/common-clothes/' in row['file'] and row['file'].endswith('-mask.webp'):
        return None, 256, 'cloth-mask'
    if row['file'].endswith('/german-lowpoly/civilian/cloth-mask.webp'):
        return None, 512, 'cloth-mask'
    return (None if technical else row.get('palette') or 32), row.get('cap'), 'technical' if technical else 'color'


def violations(row):
    issues = []
    if row.get('maxSide') and max(row['width'], row['height']) > row['maxSide']:
        issues.append('resolution')
    if row.get('maxColors') and row['colors'] > row['maxColors']:
        issues.append('palette')
    if row['codec'] == 'lossy':
        issues.append('lossy-webp')
    if row['format'] != 'WEBP':
        issues.append('format-review')
    return issues


def registered_consumers():
    if not (ROOT / 'catalog/storyIndex.json').is_file() or not (ROOT / 'data/modelReadiness.json').is_file():
        return {'models': {}, 'images': {}}
    command = ['node', '--import', './tests/unit/setup/register.js', 'scripts/catalog-model-consumers.mjs']
    result = subprocess.run(command, cwd=ROOT, capture_output=True, text=True, encoding='utf-8', check=True)
    return json.loads(result.stdout)


def audit(baseline, game_capture=None, replacements=None, catalogue_consumers=None):
    raw = baseline.read_text(encoding='utf-8')
    source = json.JSONDecoder().raw_decode(raw.split('const data = ', 1)[1])[0] if baseline.suffix == '.html' else json.loads(raw)
    old = {row['key']: row for row in source['images']}
    replacements = {file: list(names) for file, names in (replacements or {}).items()}
    manifest = ROOT / 'data/textureReplacements.json'
    if manifest.exists():
        for previous, file in json.loads(manifest.read_text(encoding='utf-8')).items():
            replacements.setdefault(file, []).append(previous)
    variants, atlas_color_keys = {}, set()
    pixel_art = ROOT / 'data/pixelArt.json'
    original_looks = {}
    if pixel_art.exists():
        original_looks = json.loads(pixel_art.read_text(encoding='utf-8')).get('original', {})
        for file, original in original_looks.items():
            # GLB material dictionaries describe embedded art, not file aliases.
            if isinstance(original, str) and Path(file).suffix.lower() in IMAGE_SUFFIXES:
                variants['/assets/' + file] = '/assets/' + original
    rows, faults, retired = {}, [], []
    try:
        catalogue_consumers = catalogue_consumers if catalogue_consumers is not None else registered_consumers()
    except (OSError, subprocess.CalledProcessError, ValueError) as error:
        faults.append({'key': 'catalogue-model-consumers', 'error': str(error)})
        catalogue_consumers = {'models': {}, 'images': {}}
    def add(key, file, data, previous=None, roles=None, image=None, consumer=None):
        if file in DATA_IMAGE_ROLES:
            roles = set(roles or []) | DATA_IMAGE_ROLES[file]
        replaced = sorted({name for name in replacements.get(file, []) if name in old})
        if replaced:
            sources = ([previous] if previous else []) + [old[name] for name in replaced]
            previous = {**sources[0], 'key': key, 'file': file,
                        'refs': sorted({ref for source in sources for ref in source.get('refs', [])}),
                        'models': sorted({model for source in sources for model in source.get('models', [])}),
                        'slots': sorted({slot for source in sources for slot in source.get('slots', [])})}
            caps = [source['cap'] for source in sources if source.get('cap')]
            if caps:
                previous['cap'] = max(caps)
        if previous is None and variants.get(file) in old:
            previous = {**old[variants[file]], 'key': key, 'file': file}
        if key in rows:
            row = rows[key]
            row['slots'] = sorted(set(row['slots']) | set(roles or []))
            if consumer and consumer not in row['models']:
                row['models'].append(consumer)
            if roles is not None:
                record = previous or {'file': file, 'palette': row['maxColors']}
                row['maxColors'], _, row['kind'] = policy(record, set(row['slots']))
                row['issues'] = violations(row)
            return
        record = previous or {'key': key, 'file': file, 'refs': [], 'models': [], 'slots': sorted(roles or [])}
        limit, cap, kind = policy(record, roles)
        if cap is None and file.startswith('/assets/models/'):
            cap = 512 if any('/' + part + '/' in file for part in ['character', 'aircraft', 'tank', 'vehicle']) else 256
        try:
            info = inspect_picture(data)
        except Exception as error:
            faults.append({'key': key, 'error': str(error)})
            return
        row = {'key': key, 'file': file, 'image': image, 'refs': record.get('refs', []),
               'models': list(dict.fromkeys(record.get('models', []) + ([consumer] if consumer else []))), 'slots': sorted(roles or record.get('slots', [])),
               'kind': kind, 'maxColors': limit, 'maxSide': cap,
               'limitSource': 'catalogue-survey' if previous else 'folder-default-needs-consumers',
               'beforeBytes': record.get('bytes'), 'beforeWidth': record.get('w'), 'beforeHeight': record.get('h'),
               **info}
        if replaced:
            row['replaces'] = replaced
        if file in variants:
            row['variantOf'] = variants[file]
        row['issues'] = violations(row)
        rows[key] = row
    for key, previous in old.items():
        if previous.get('image') is not None:
            continue
        path = ROOT / previous['file'].lstrip('/')
        if not path.exists():
            retired.append(key)
            continue
        try:
            add(key, previous['file'], path.read_bytes(), previous)
        except OSError as error:
            faults.append({'key': key, 'error': str(error)})
    # Registered replacements remain covered even without a supplied game probe or a refreshed catalogue survey.
    for file in sorted(replacements.keys() - rows.keys()):
        path = (ROOT / file.lstrip('/')).resolve()
        if not file.startswith('/assets/') or not path.is_relative_to((ROOT / 'assets').resolve()) or path.suffix.lower() not in IMAGE_SUFFIXES:
            faults.append({'key': file, 'error': 'replacement must be an image under assets/'})
            continue
        try:
            add(file, file, path.read_bytes(), old.get(file))
        except OSError as error:
            faults.append({'key': file, 'error': str(error)})
    # Registered alternatives stay covered independently of captures. Their originals
    # remain separate rows: a catalogue comparison is not a retired resource.
    for file in sorted(variants.keys() - rows.keys()):
        path = (ROOT / file.lstrip('/')).resolve()
        if not path.is_relative_to((ROOT / 'assets').resolve()):
            faults.append({'key': file, 'error': 'variant must be an image under assets/'})
            continue
        try:
            add(file, file, path.read_bytes(), old.get(file))
        except OSError as error:
            faults.append({'key': file, 'error': str(error)})
    # Original material maps and optional liveries are real catalogue consumers,
    # even when a short game capture never selected that appearance.
    for file in sorted(catalogue_consumers.get('images', {}).keys() - rows.keys()):
        path = (ROOT / file.lstrip('/')).resolve()
        if not file.startswith('/assets/') or not path.is_relative_to((ROOT / 'assets').resolve()):
            faults.append({'key': file, 'error': 'registered map must be under assets/'})
            continue
        try:
            add(file, file, path.read_bytes(), old.get(file), {'map'})
        except OSError as error:
            faults.append({'key': file, 'error': str(error)})
    # All model maps are included: the survey is a baseline, not a filter hiding new resources.
    model_files = []
    def walk_error(error):
        faults.append({'key': str(error.filename), 'error': str(error)})
    for folder, _, files in os.walk(ROOT / 'assets/models', onerror=walk_error):
        model_files.extend(Path(folder) / name for name in files)
    for path in sorted(model_files):
        file = '/' + path.relative_to(ROOT).as_posix()
        if path.suffix.lower() in IMAGE_SUFFIXES:
            if file not in rows:
                # Art-source is included when the catalogue survey actually requested it.
                if 'art-source' in path.parts or path.name.lower() in {'preview.jpg', 'preview.png', 'thumbnail.png'}:
                    continue
                try:
                    roles = {'normal'} if re.search(r'(normal|roughness|metallic|heightmap)', path.name, re.I) else None
                    add(file, file, path.read_bytes(), old.get(file), roles)
                except OSError as error:
                    faults.append({'key': file, 'error': str(error)})
        elif path.suffix.lower() == '.glb':
            try:
                layout, binary = read_glb(path)
                roles = image_roles(layout)
                for material in layout.get('materials', []):
                    if len(material.get('extras', {}).get('atlasSources', {}).get('tiles', [])) < 2:
                        continue
                    texture = material.get('pbrMetallicRoughness', {}).get('baseColorTexture', {})
                    if 'index' not in texture:
                        continue
                    texture = layout['textures'][texture['index']]
                    index = texture.get('extensions', {}).get('EXT_texture_webp', {}).get('source', texture.get('source'))
                    if index is not None:
                        image_uri = layout['images'][index].get('uri', '')
                        atlas_color_keys.add('/'+(path.parent/unquote(image_uri)).resolve().relative_to(ROOT).as_posix()
                                             if image_uri and not image_uri.startswith('data:') else file+'#'+str(index))
                    comparison = original_looks.get(file.removeprefix('/assets/'), {})
                    if isinstance(comparison, dict) and isinstance(comparison.get(material.get('name')), str):
                        atlas_color_keys.add('/assets/'+comparison[material['name']])
                for index, image in enumerate(layout.get('images', [])):
                    key = file + '#' + str(index)
                    if 'bufferView' in image:
                        view = layout['bufferViews'][image['bufferView']]
                        offset = view.get('byteOffset', 0)
                        add(key, file, binary[offset:offset + view['byteLength']], old.get(key), roles.get(index), index)
                    elif image.get('uri', '').startswith('data:'):
                        add(key, file, base64.b64decode(image['uri'].split(',', 1)[1]), old.get(key), roles.get(index), index)
                    elif image.get('uri'):
                        external = (path.parent / unquote(image['uri'])).resolve()
                        external_file = '/' + external.relative_to(ROOT).as_posix()
                        add(external_file, external_file, external.read_bytes(), old.get(external_file), roles.get(index), consumer=file)
            except Exception as error:
                faults.append({'key': file, 'error': str(error)})
    # Only explicit material links count; a nearby picture is not evidence of use.
    for path in sorted(model_files):
        if path.suffix.lower() != '.fbx' or '/animations/' in path.as_posix():
            continue
        try:
            consumer = '/' + path.relative_to(ROOT).as_posix()
            for image, roles in fbx_picture_roles(path).items():
                if not image.is_relative_to((ROOT / 'assets').resolve()):
                    continue
                file = '/' + image.relative_to(ROOT).as_posix()
                file = next((target for target, sources in replacements.items() if file in sources), file)
                image = ROOT / file.lstrip('/')
                if image.is_file():
                    add(file, file, image.read_bytes(), old.get(file), roles, consumer=consumer)
        except Exception as error:
            faults.append({'key': '/' + path.relative_to(ROOT).as_posix(), 'error': str(error)})
    # A format replacement under assets/images is absent from the historical survey and the model-folder scan.
    # Include images actually requested by the supplied games, without guessing which unobserved source art is live.
    requested = {record['path'] for session in (game_capture or {}).get('games', []) for record in session['records']
                 if record['status'] == 200 and record['path'].startswith('/assets/images/')
                 and Path(record['path']).suffix.lower() in IMAGE_SUFFIXES}
    for file in sorted(requested - rows.keys()):
        path = (ROOT / file.lstrip('/')).resolve()
        if not path.is_relative_to((ROOT / 'assets/images').resolve()):
            faults.append({'key': file, 'error': 'image path escapes assets/images'})
            continue
        try:
            add(file, file, path.read_bytes(), old.get(file))
        except OSError as error:
            faults.append({'key': file, 'error': str(error)})
    surveyed_caps = {}
    for record in old.values():
        if record.get('cap'):
            for ref in record.get('refs', []):
                surveyed_caps[ref] = max(surveyed_caps.get(ref, 0), record['cap'])
    for row in rows.values():
        # A packed multi-material atlas is complex art; an old image index's ordinary 32-colour limit is stale.
        if row['key'] in atlas_color_keys and row['kind'] == 'color':
            row['maxColors'] = 64
            row['paletteSource'] = 'packed-material-atlas'
            row['issues'] = violations(row)
        owners = [catalogue_consumers.get('images', {}).get(row['file'])]
        owners.extend(catalogue_consumers.get('models', {}).get(file) for file in [row['file'], *row['models']])
        refs = set(row['refs'])
        caps = []
        for owner in filter(None, owners):
            refs.update(owner['refs'])
            if owner.get('cap'):
                caps.append(owner['cap'])
        if not any(owners):
            continue
        row['refs'] = sorted(refs)
        row['consumerSource'] = 'catalogue-model-registry'
        caps.extend(surveyed_caps[ref] for ref in refs if ref in surveyed_caps)
        if row['limitSource'] == 'folder-default-needs-consumers':
            if caps:
                row['maxSide'] = max(caps)
                row['limitSource'] = 'catalogue-model-registry'
            else:
                row['limitSource'] = 'catalogue-model-needs-scale'
            row['issues'] = violations(row)
    embedded_before = {key for key, row in old.items() if row.get('image') is not None}
    retired.extend(sorted(embedded_before - rows.keys()))
    ordered = sorted(rows.values(), key=lambda row: row['key'])
    return {'baseline': baseline.relative_to(ROOT).as_posix(),
            'notes': ['Superset of the catalogue: model folders include unrequested alternatives.',
                      'Method/quality are encoder settings and cannot be inferred from a WebP bitstream; codec is verified.',
                      'The survey and registered catalogue models supply consumers; folder neighbours do not prove a dependency.',
                      'Registered model limits use the survey or configured dimensions; later rescaling in games still needs verification.',
                      'A registered model without either bound keeps catalogue-model-needs-scale.',
                      'Missing baseline paths are retired candidates, not current catalogue failures.',
                      'File-image byte deltas are comparable only when the same image still occupies that GLB index.',
                      'RGBA memory is level zero only; mipmaps and renderer allocations are additional.'],
            'count': len(ordered), 'bytes': sum(row['bytes'] for row in ordered),
            'issues': sum(bool(row['issues']) for row in ordered), 'faults': faults,
            'retiredBaselineKeys': sorted(set(retired)),
            'confirmedReplacements': {name: row['key'] for row in ordered for name in row.get('replaces', [])},
            'images': ordered}


def attach_game_usage(result, capture):
    observed = {}
    games = capture['games']
    for session in games:
        for record in session['records']:
            if record['status'] == 200:
                observed.setdefault(record['path'], set()).add(session['id'])
    for row in result['images']:
        row['observedGames'] = sorted(observed.get(row['file'], set()))
    result['gameProbe'] = {'games': sorted({session['id'] for session in games}), 'sessions': len(games),
                           'observedImages': sum(bool(row['observedGames']) for row in result['images']),
                           'observedIssues': sum(bool(row['observedGames'] and row['issues']) for row in result['images'])}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--baseline', default='tmp/analiza-tekstura.html')
    parser.add_argument('--out', default='tmp/provera-tekstura')
    parser.add_argument('--compare', help='A preceding audit JSON with stable image indices, e.g. a texture-only batch')
    parser.add_argument('--game-requests', help='Captured game sessions; marks observed use without treating other files as unused')
    parser.add_argument('--replacements', action='append', default=[], help='JSON with files[{beforeFile,file}] for explicit format replacements')
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    capture = json.loads((ROOT / args.game_requests).read_text(encoding='utf-8')) if args.game_requests else None
    replacements = {}
    for name in args.replacements:
        for row in json.loads((ROOT / name).read_text(encoding='utf-8'))['files']:
            if row.get('beforeFile'):
                replacements.setdefault(row['file'], []).append(row['beforeFile'])
    result = audit((ROOT / args.baseline).resolve(), capture, replacements)
    if capture is not None:
        attach_game_usage(result, capture)
        result['gameProbe']['source'] = args.game_requests
    if args.compare:
        previous = json.loads((ROOT / args.compare).read_text(encoding='utf-8'))
        indexed = {row['key']: row for row in previous['images']}
        for row in result['images']:
            old = indexed.get(row['key'])
            if old is not None and old['slots'] == row['slots']:
                row['beforeBytes'] = old['bytes']
                row['beforeWidth'] = old['width']
                row['beforeHeight'] = old['height']
                row['beforeColors'] = old['colors']
                row['savedBytes'] = old['bytes'] - row['bytes']
        result['comparison'] = args.compare
    output = ROOT / args.out
    output.parent.mkdir(parents=True, exist_ok=True)
    output.with_suffix('.json').write_text(json.dumps(result, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    fields = ['key', 'kind', 'width', 'height', 'colors', 'alphaLevels', 'format', 'codec', 'bytes',
              'beforeBytes', 'beforeWidth', 'beforeHeight', 'beforeColors', 'savedBytes', 'decodedRGBABytes', 'maxSide', 'maxColors', 'limitSource', 'consumerSource', 'issues', 'refs', 'observedGames', 'variantOf']
    with output.with_suffix('.csv').open('w', encoding='utf-8-sig', newline='') as handle:
        writer = csv.DictWriter(handle, fields, extrasaction='ignore')
        writer.writeheader()
        for row in result['images']:
            writer.writerow({key: '; '.join(row[key]) if isinstance(row.get(key), list) else row.get(key) for key in fields})
    print(f'{result["count"]} images; {result["issues"]} need policy review; {len(result["faults"])} read faults')
    return int(bool(args.check and (result['issues'] or result['faults'])))


if __name__ == '__main__':
    raise SystemExit(main())
