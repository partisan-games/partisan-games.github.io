"""Turn the pictures that FBX and OBJ models name into WebP beside them, and point MTL files at the WebP.

Usage: python scripts/model-textures-webp.py [model folder ...]   (default: every folder under assets/models)

A photo goes lossy at quality 90, lower only as far as needed so a JPEG of its own low quality does not grow; a picture
of 256 colours or fewer, as pixel art, stays lossless. The original is removed. An FBX keeps the names it was exported
with: the loader asks for the WebP of each (core3d/loaders.js).
"""
import re
import sys
from pathlib import Path
from PIL import Image

models = Path(__file__).resolve().parent.parent / 'assets' / 'models'
pictures = ('.jpg', '.jpeg', '.png', '.tga')


def named(picture):
    """Whether a model file in the picture's folder, or in the folder above as for `textures/`, names it."""
    name = picture.name.encode()
    files = [*picture.parent.iterdir(), *(picture.parent.parent.iterdir() if picture.parent.name == 'textures' else [])]
    return any(name in model.read_bytes() for model in files if model.suffix.lower() in ('.fbx', '.mtl'))


def to_webp(source, target):
    image = Image.open(source)
    image.load()
    alpha = image.mode in ('RGBA', 'LA', 'PA') or (image.mode == 'P' and 'transparency' in image.info)
    image = image.convert('RGBA' if alpha else 'RGB')
    if alpha and image.getchannel('A').getextrema()[0] == 255:
        image = image.convert('RGB')
    if image.getcolors(maxcolors=256) is not None:
        image.save(target, 'WEBP', lossless=True, exact=True, method=6)
        return 'lossless'
    for quality in (90, 85, 80, 75):
        image.save(target, 'WEBP', quality=quality, method=6)
        if target.stat().st_size <= source.stat().st_size:
            break
    return f'q{quality}'


def point_mtl(picture):
    for mtl in picture.parent.glob('*.mtl'):
        text = mtl.read_text(encoding='utf-8', errors='surrogateescape')
        pointed = re.sub(rf'(?m)^(\s*map_\w+.*?){re.escape(picture.name)}\s*$', rf'\g<1>{picture.stem}.webp', text)
        if pointed != text:
            mtl.write_text(pointed, encoding='utf-8', errors='surrogateescape', newline='')


folders = [Path(f).resolve() for f in sys.argv[1:]] or [models]
before = after = 0
for folder in folders:
    for picture in sorted(p for p in folder.rglob('*') if p.suffix.lower() in pictures and named(p)):
        target = picture.with_suffix('.webp')
        if target.exists():
            print('skipped, WebP already there:', picture)
            continue
        kind = to_webp(picture, target)
        size, webp = picture.stat().st_size, target.stat().st_size
        before, after = before + size, after + webp
        print(f'{size // 1024:6d} -> {webp // 1024:5d} KB {kind} {picture.relative_to(models)}')
        point_mtl(picture)
        picture.unlink()
print(f'total {before / 1048576:.1f} MB -> {after / 1048576:.1f} MB')
