"""Pack the new camouflage in the Panzer I's current UV layout, as the pictures of its camouflage look; its hull colour is in the look's data."""

import importlib.util
import io
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import distance_transform_edt


HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
MODEL = ROOT / 'assets/models/tank/panzer-i-lowpoly'


def webp(image):
    stream = io.BytesIO()
    image.save(stream, 'WEBP', lossless=True, exact=True, method=6)
    return stream.getvalue()


def replace_images(gltf, binary, replacements):
    """Repack buffers while copying the original Draco and unrelated images byte for byte."""
    views = {gltf['images'][index]['bufferView']: webp(image) for index, image in replacements.items()}
    output = bytearray()
    for index, view in enumerate(gltf['bufferViews']):
        offset = view.get('byteOffset', 0)
        data = views.get(index, binary[offset:offset + view['byteLength']])
        output.extend(b'\0' * (-len(output) % 4))
        view.update(byteOffset=len(output), byteLength=len(data))
        output.extend(data)
    gltf['buffers'][0]['byteLength'] = len(output)
    return bytes(output)


def picture(gltf, binary, index):
    view = gltf['bufferViews'][gltf['images'][index]['bufferView']]
    offset = view.get('byteOffset', 0)
    return Image.open(io.BytesIO(binary[offset:offset + view['byteLength']]))


def armor():
    art = Image.open(HERE / 'generated.png').convert('RGB').resize((256, 256), Image.Resampling.NEAREST)
    rgb = np.asarray(art).astype(np.int16)
    # Extend the painted islands across small registration gaps, retaining the colors of the new drawing.
    paint = (rgb[:, :, 0] > 74) & (rgb[:, :, 0] - rgb[:, :, 2] > 25)
    nearest = distance_transform_edt(~paint, return_distances=False, return_indices=True)
    return Image.fromarray(rgb[tuple(nearest)].astype(np.uint8))


def track_mask():
    mask = Image.open(HERE.parent / 'panzer-i-pixel/track-uv-mask.png').convert('L')
    # The side island continues onto the painted fenders below the belt in UV space.
    # Retain only the running gear outline from the original side drawing.
    draw = ImageDraw.Draw(mask)
    draw.rectangle((0, 132, 164, 211), fill=0)
    draw.polygon([(2, 161), (37, 141), (137, 141), (153, 159), (153, 177),
                  (142, 185), (130, 193), (100, 198), (41, 199), (17, 195), (2, 187)],
                 fill=255)
    return mask


def main():
    spec = importlib.util.spec_from_file_location('glb', ROOT / 'scripts/glb-spec-gloss.py')
    glb = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(glb)
    gltf, binary = glb.read(MODEL / 'model.glb')
    atlas = armor()
    mask = track_mask()
    atlas = atlas.quantize(colors=56, dither=Image.Dither.NONE).convert('RGB')
    tracks = Image.open(HERE / 'tracks-generated.png').convert('RGB').resize(atlas.size, Image.Resampling.NEAREST)
    tracks = tracks.quantize(colors=40, dither=Image.Dither.NONE).convert('RGB')
    atlas.paste(tracks, mask=mask)
    cross = Image.open(ROOT / 'assets/images/markings/cross.webp').convert('RGBA')
    cross = cross.resize((12, 14), Image.Resampling.NEAREST)
    for x, y in [(222, 103), (82, 220)]:
        atlas.paste(cross, (x - 6, y - 7), cross)
    hatches = {}
    for index in (0, 1):
        light = np.asarray(picture(gltf, binary, index).convert('L'), dtype=np.int16)
        base = np.array([157, 129, 85]) if index == 0 else np.array([105, 108, 69])
        hatches[index] = Image.fromarray(np.clip(base + (light - np.median(light))[:, :, None], 0, 255).astype(np.uint8))
    for name, image in (('camo', atlas), ('camo-1', hatches[0]), ('camo-2', hatches[1])):
        (MODEL / f'{name}.webp').write_bytes(webp(image))


if __name__ == '__main__':
    main()
