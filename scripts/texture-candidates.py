"""Try bounded texture simplification, writing only smaller, verified lossless WebP candidates.

Default is a report only. --apply replaces existing WebP files and embedded GLB images;
other external formats are reported for explicit consumer wiring. No source image is enlarged.
"""
import argparse
import copy
import hashlib
import importlib.util
import io
import json
import struct
from collections import defaultdict
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

SPEC = importlib.util.spec_from_file_location('texture_audit', Path(__file__).with_name('texture-audit.py'))
AUDIT = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(AUDIT)
ROOT = Path(__file__).resolve().parents[1]


def encoded(image):
    output = io.BytesIO()
    image.save(output, 'WEBP', lossless=True, method=6, quality=100, exact=True)
    data = output.getvalue()
    with Image.open(io.BytesIO(data)) as decoded:
        if not np.array_equal(np.asarray(decoded.convert('RGBA')), np.asarray(image.convert('RGBA'))):
            raise ValueError('lossless pixel mismatch')
    return data


def error(reference, image):
    """Numerical guard only; this is not a claim of visual approval."""
    restored = image.convert('RGB').resize(reference.size, Image.Resampling.NEAREST)
    delta = np.abs(np.asarray(restored).astype(np.int16) - np.asarray(reference.convert('RGB')).astype(np.int16))
    visible = np.asarray(reference.convert('RGBA'))[..., 3] > 0
    values = delta[visible]
    return (float(values.mean()), float(np.percentile(values, 95))) if values.size else (0, 0)


def animated_candidates(source, data, row):
    """One palette across the animation; identical adjacent frames may share an encoded frame without changing its timeline."""
    if row['kind'] != 'color':
        return None, {'reason': 'animated-technical-image'}
    loop, background = source.info.get('loop', 0), source.info.get('background', (0, 0, 0, 0))
    frames, durations, visible = [], [], []
    for index in range(source.n_frames):
        source.seek(index)
        frame = source.convert('RGBA')
        frames.append(frame)
        durations.append(source.info.get('duration', 100))
        pixels = np.asarray(frame)
        visible.append(pixels[..., :3][pixels[..., 3] > 0])
    samples = np.concatenate(visible)
    if not len(samples):
        return None, {'reason': 'empty-animation'}
    reference = Image.fromarray(samples.reshape(1, -1, 3))
    best, details, attempts, passed = None, {}, 0, 0
    maximum = row.get('maxColors') or 32
    for count in sorted({maximum, min(maximum, 16)}, reverse=True):
        palette = reference.quantize(colors=count, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
        pictures, means, percentiles = [], [], []
        for frame in frames:
            picture = frame.convert('RGB').quantize(palette=palette, dither=Image.Dither.NONE).convert('RGBA')
            picture.putalpha(frame.getchannel('A'))
            mean, p95 = error(frame, picture)
            pictures.append(picture)
            means.append(mean)
            percentiles.append(p95)
        attempts += 1
        if max(means) > 10 or max(percentiles) > 32:
            continue
        output = io.BytesIO()
        pictures[0].save(output, 'WEBP', save_all=True, append_images=pictures[1:], duration=durations,
                         loop=loop, background=background, lossless=True, method=6, quality=100, exact=True)
        payload = output.getvalue()
        encoded_frames = []
        with Image.open(io.BytesIO(payload)) as decoded:
            if decoded.info.get('loop', 0) != loop:
                continue
            timestamp = 0
            for index in range(decoded.n_frames):
                decoded.seek(index)
                actual = np.asarray(decoded.convert('RGBA'))
                duration = decoded.info.get('duration', 100)
                encoded_frames.append((timestamp, timestamp + duration, actual))
                timestamp += duration
                if decoded.size != source.size:
                    raise ValueError('animation dimensions changed')
        if not encoded_frames or timestamp != sum(durations):
            continue
        frame_index, timestamp = 0, 0
        for picture, duration in zip(pictures, durations):
            expected, end = np.asarray(picture), timestamp + duration
            while timestamp < end:
                while encoded_frames[frame_index][1] <= timestamp:
                    frame_index += 1
                _, encoded_end, actual = encoded_frames[frame_index]
                mask = expected[..., 3] > 0
                if not np.array_equal(actual[..., 3], expected[..., 3]) or not np.array_equal(actual[..., :3][mask], expected[..., :3][mask]):
                    raise ValueError('animated lossless pixel mismatch')
                timestamp = min(end, encoded_end)
        passed += 1
        if len(payload) >= len(data) or best is not None and len(payload) >= len(best):
            continue
        best = payload
        details = {'method': 'animated-shared-palette', 'width': source.width, 'height': source.height,
                   'colors': count, 'frames': len(frames), 'encodedFrames': len(encoded_frames), 'duration': sum(durations), 'loop': loop,
                   'meanRGBError': round(max(means), 3), 'p95RGBError': max(percentiles), 'alpha': 'unchanged'}
    return best, {**details, 'attempts': attempts, 'passedGuards': passed,
                  'reason': 'smaller-candidate' if best else 'no-smaller-animation-within-guards'}


def candidates(data, row, technical_reduce=False, first_smaller=False):
    with Image.open(io.BytesIO(data)) as source:
        if getattr(source, 'is_animated', False):
            return animated_candidates(source, data, row)
        source = source.convert('RGBA')
    technical = row['kind'] != 'color' or '/heightmaps/' in row['file'] or row['file'] in AUDIT.DATA_IMAGE_ROLES
    cap = row.get('maxSide') or max(source.size)
    base_side = min(cap, max(source.size))
    sides = [base_side]
    scenery = any(part in row['file'] for part in ['/building/', '/nature/', '/props/', '/item/'])
    actor = any(part in row['file'] for part in ['/character/', '/aircraft/', '/tank/', '/vehicle/'])
    # A further reduction of technical data requires the explicit flag and stricter channel-error guards.
    floor = 128 if scenery else 256
    if (not technical or technical_reduce) and (scenery or actor) and base_side >= floor * 2:
        sides.append(base_side // 2)
    if first_smaller:
        sides.sort()
    best, details, attempts, passed = None, {}, 0, 0
    for side in sides:
        scale = side / max(source.size)
        size = tuple(max(1, round(value * scale)) for value in source.size)
        image = source if size == source.size else source.resize(size, Image.Resampling.NEAREST)
        rgb, alpha = image.convert('RGB'), image.getchannel('A')
        prepared = [('exact', image)]
        if not technical:
            maximum = row.get('maxColors') or 32
            palettes = sorted({maximum, min(maximum, 16), min(maximum, 8)} if scenery else {maximum, min(maximum, 16)}, reverse=True)
            variants = [('plain', rgb)]
            if scenery and min(size) >= 64:
                variants.append(('median3', rgb.filter(ImageFilter.MedianFilter(3))))
            for label, picture in variants:
                for count in palettes:
                    for method in ([Image.Quantize.MEDIANCUT] if first_smaller else
                                   [Image.Quantize.MEDIANCUT, Image.Quantize.MAXCOVERAGE, Image.Quantize.FASTOCTREE]):
                        quantized = picture.quantize(count, method=method, dither=Image.Dither.NONE).convert('RGB')
                        quantized.putalpha(alpha)
                        prepared.append((f'{label}-{count}-{method.name}', quantized))
                        if scenery and min(size) >= 64 and method == Image.Quantize.MEDIANCUT:
                            cleaned = quantized.convert('RGB').filter(ImageFilter.ModeFilter(3))
                            cleaned.putalpha(alpha)
                            prepared.append((f'{label}-{count}-mode3', cleaned))
        seen = set()
        for method, picture in prepared:
            fingerprint = hashlib.sha256(picture.tobytes()).digest()
            if fingerprint in seen:
                continue
            seen.add(fingerprint)
            attempts += 1
            if technical:
                # Exact channel preservation relative to the permitted nearest-neighbour reduction.
                mean, p95 = 0, 0
                if size != source.size:
                    mean, p95 = error(source, picture)
                    if mean > 3 or p95 > 12:
                        continue
            else:
                mean, p95 = error(source, picture)
                if mean > 10 or p95 > 32:
                    continue
                pixels = np.asarray(picture).astype(np.uint32)
                packed = (pixels[..., 0] << 16) | (pixels[..., 1] << 8) | pixels[..., 2]
                colors = len(np.unique(packed[pixels[..., 3] > 0]))
                if colors > (row.get('maxColors') or 32):
                    continue
            payload = encoded(picture)
            passed += 1
            if len(payload) >= len(data) or best is not None and len(payload) >= len(best):
                continue
            if not np.array_equal(np.asarray(picture.getchannel('A')), np.asarray(alpha)):
                raise ValueError('alpha changed')
            best = payload
            details = {'method': method, 'width': size[0], 'height': size[1],
                       'meanRGBError': round(mean, 3), 'p95RGBError': p95,
                       'alpha': 'unchanged' if size == source.size else 'nearest-source-samples'}
            if first_smaller:
                return best, {**details, 'attempts': attempts, 'passedGuards': passed, 'reason': 'smaller-candidate'}
    return best, {**details, 'attempts': attempts, 'passedGuards': passed,
                  'reason': 'smaller-candidate' if best else 'no-smaller-candidate-within-guards'}


def rewrite_glb(layout, binary, replacements):
    """Keep image indices, all other JSON, and every non-image bufferView byte intact."""
    result = copy.deepcopy(layout)
    views = result.get('bufferViews', [])
    image_views = {image['bufferView'] for image in result.get('images', []) if 'bufferView' in image}
    payloads = [binary[view.get('byteOffset', 0):view.get('byteOffset', 0) + view['byteLength']] for view in views]
    changed_views = {}
    changed_images = set()
    geometry_views = {accessor['bufferView'] for accessor in result.get('accessors', []) if 'bufferView' in accessor}
    for accessor in result.get('accessors', []):
        for entry in ['indices', 'values']:
            sparse = accessor.get('sparse', {}).get(entry, {})
            if 'bufferView' in sparse:
                geometry_views.add(sparse['bufferView'])
    for mesh in result.get('meshes', []):
        for primitive in mesh.get('primitives', []):
            draco = primitive.get('extensions', {}).get('KHR_draco_mesh_compression', {})
            if 'bufferView' in draco:
                geometry_views.add(draco['bufferView'])
    for index, payload in replacements.items():
        image = result['images'][index]
        if 'bufferView' not in image:
            raise ValueError('only embedded bufferView images can be rewritten')
        view = image['bufferView']
        if view in geometry_views:
            raise ValueError('image shares a geometry bufferView')
        if len(payload) >= len(payloads[view]):
            raise ValueError('replacement image must be smaller')
        if view in changed_views and changed_views[view] != payload:
            raise ValueError('conflicting replacements for shared image view')
        changed_views[view] = payload
        image['mimeType'] = 'image/webp'
        changed_images.add(index)
    for index, image in enumerate(result.get('images', [])):
        if image.get('bufferView') in changed_views:
            image['mimeType'] = 'image/webp'
            changed_images.add(index)
    payloads = [changed_views.get(index, payload) for index, payload in enumerate(payloads)]
    # Share identical image payloads in this GLB without touching accessors or texture samplers.
    packed, shared = bytearray(), {}
    for index, (view, payload) in enumerate(zip(views, payloads)):
        key = payload if index in image_views else None
        if key is not None and key in shared:
            view['byteOffset'], view['byteLength'] = shared[key]
            continue
        packed += b'\0' * (-len(packed) % 4)
        view['byteOffset'], view['byteLength'] = len(packed), len(payload)
        packed += payload
        if key is not None:
            shared[key] = (view['byteOffset'], view['byteLength'])
    for texture in result.get('textures', []):
        if texture.get('source') in changed_images:
            texture.setdefault('extensions', {})['EXT_texture_webp'] = {'source': texture.pop('source')}
    if changed_images:
        for field in ['extensionsUsed', 'extensionsRequired']:
            result[field] = sorted(set(result.get(field, [])) | {'EXT_texture_webp'})
    result['buffers'][0]['byteLength'] = len(packed)
    for index, (old, new) in enumerate(zip(layout['bufferViews'], views)):
        if index not in changed_views:
            previous = binary[old.get('byteOffset', 0):old.get('byteOffset', 0) + old['byteLength']]
            current = packed[new['byteOffset']:new['byteOffset'] + new['byteLength']]
            if previous != current:
                raise ValueError('unchanged bufferView was modified')
    text = json.dumps(result, separators=(',', ':'), ensure_ascii=False).encode('utf-8')
    text += b' ' * (-len(text) % 4)
    packed += b'\0' * (-len(packed) % 4)
    output = (struct.pack('<4sII', b'glTF', 2, 28 + len(text) + len(packed))
              + struct.pack('<I4s', len(text), b'JSON') + text
              + struct.pack('<I4s', len(packed), b'BIN\0') + packed)
    return output


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--audit', default='tmp/provera-tekstura.json')
    parser.add_argument('--report', default='tmp/texture-alternatives-result.json')
    parser.add_argument('--observed', action='store_true')
    parser.add_argument('--apply', action='store_true')
    parser.add_argument('--start', type=int, default=0)
    parser.add_argument('--count', type=int)
    parser.add_argument('--file', action='append', help='Restrict to an exact asset URL; repeatable')
    parser.add_argument('--format-candidates', help='Temporary folder for smaller external WebP candidates awaiting wiring')
    parser.add_argument('--technical-reduce', action='store_true', help='Try a further sampled resolution for data maps, with stricter error guards')
    parser.add_argument('--technical-only', action='store_true')
    parser.add_argument('--first-smaller', action='store_true', help='Try the smallest permitted side first and stop at the first smaller valid encoding')
    parser.add_argument('--resume', action='store_true', help='Continue the existing report without retrying completed files')
    args = parser.parse_args()
    audit = json.loads((ROOT / args.audit).read_text(encoding='utf-8'))
    groups = defaultdict(list)
    for row in audit['images']:
        if row['issues'] and (not args.observed or row.get('observedGames')) and (not args.technical_only or row['kind'] != 'color'):
            groups[row['file']].append(row)
    selected = [name for name in sorted(groups) if not args.file or name in args.file]
    selected = selected[args.start:None if args.count is None else args.start + args.count]
    report = {'scope': 'observed' if args.observed else 'all', 'files': [], 'faults': []}
    output = ROOT / args.report
    if args.resume and output.exists():
        report = json.loads(output.read_text(encoding='utf-8'))
        completed = {row['file'] for row in report['files']}
        selected = [name for name in selected if name not in completed]
    for name in selected:
        path = (ROOT / name.lstrip('/')).resolve()
        if not path.is_relative_to((ROOT / 'assets').resolve()):
            raise ValueError('path escapes assets')
        try:
            original = path.read_bytes()
            layout, binary = AUDIT.read_glb(path) if path.suffix == '.glb' else (None, None)
            live_roles = AUDIT.image_roles(layout) if layout is not None else {}
            replacements, outcomes = {}, []
            for row in groups[name]:
                if row.get('image') is not None:
                    if row['image'] >= len(layout.get('images', [])):
                        outcomes.append({'key': row['key'], 'reason': 'changed-since-audit'})
                        continue
                    image = layout['images'][row['image']]
                    if 'bufferView' not in image:
                        outcomes.append({'key': row['key'], 'reason': 'non-bufferView-image'})
                        continue
                    view = layout['bufferViews'][image['bufferView']]
                    offset = view.get('byteOffset', 0)
                    data = binary[offset:offset + view['byteLength']]
                else:
                    data = original
                if len(data) != row['bytes'] or (layout is not None and set(row['slots']) != live_roles.get(row['image'], set())):
                    outcomes.append({'key': row['key'], 'reason': 'changed-since-audit'})
                    continue
                candidate, detail = candidates(data, row, args.technical_reduce, args.first_smaller)
                outcomes.append({'key': row['key'], 'before': len(data),
                                 'candidate': len(candidate) if candidate else None, **detail})
                if candidate:
                    replacements[row.get('image')] = candidate
            rewritten = rewrite_glb(layout, binary, replacements) if layout else replacements.get(None)
            smaller = rewritten is not None and len(rewritten) < len(original)
            compatible = layout is not None or path.suffix.lower() == '.webp'
            changed = bool(args.apply and smaller and compatible)
            candidate_file = None
            if smaller and not compatible and args.format_candidates:
                folder = (ROOT / args.format_candidates).resolve()
                if not folder.is_relative_to((ROOT / 'tmp').resolve()):
                    raise ValueError('format candidates must be under tmp/')
                folder.mkdir(parents=True, exist_ok=True)
                target = folder / (hashlib.sha256(name.encode()).hexdigest()[:16] + '.webp')
                target.write_bytes(rewritten)
                candidate_file = target.relative_to(ROOT).as_posix()
            if changed:
                if path.read_bytes() != original:
                    raise ValueError('file changed concurrently; refusing replacement')
                temporary = path.with_name(path.name + '.new')
                if temporary.exists():
                    raise ValueError('temporary output already exists')
                temporary.write_bytes(rewritten)
                temporary.replace(path)
            report['files'].append({'file': name, 'before': len(original),
                                    'after': len(rewritten) if smaller else len(original),
                                    'applied': changed, 'needsFormatWiring': bool(smaller and not compatible),
                                    'candidateFile': candidate_file,
                                    'images': outcomes})
            print(f'{name}: {len(original)} -> {len(rewritten) if smaller else len(original)}; applied={changed}', flush=True)
        except Exception as exception:
            report['faults'].append({'file': name, 'error': str(exception)})
            print(f'{name}: ERROR {exception}', flush=True)
        output.write_text(json.dumps(report, indent=1) + '\n', encoding='utf-8', newline='\n')
    print('saved', sum(row['before'] - row['after'] for row in report['files'] if row['applied']), flush=True)
    return int(bool(report['faults']))


if __name__ == '__main__':
    raise SystemExit(main())
