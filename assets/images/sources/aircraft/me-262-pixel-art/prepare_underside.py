"""Register the newly generated lower-coat painting and its fine panel detail."""
from pathlib import Path
from PIL import Image, ImageDraw
from scipy.ndimage import distance_transform_edt
import json
import numpy as np

HERE = Path(__file__).resolve().parent

def make_guide():
    layout = json.loads((HERE / 'underside-uv.json').read_text())
    image = Image.new('RGB', (1024, 1024), (96, 104, 106))
    pen = ImageDraw.Draw(image)
    for i in range(0, len(layout['indices']), 3):
        pen.polygon([tuple(v * 1024 for v in layout['uv'][j]) for j in layout['indices'][i:i + 3]],
                    fill=(188, 201, 203), outline=(127, 144, 149), width=1)
    image.save(HERE / 'underside-guide.png')

def prepare_underside():
    layout = json.loads((HERE / 'underside-uv.json').read_text())
    image = Image.open(HERE / 'underside-generated.png').convert('RGB').resize((1024, 1024), Image.Resampling.NEAREST)
    samples = np.array(image).reshape(512, 2, 512, 2, 3).transpose(0, 2, 1, 3, 4).reshape(512, 512, 4, 3)
    grid = np.empty((512, 512, 3), dtype='uint8')
    # The generated panel strokes are 1-2 pixels at 1024px. A 512px logical
    # grid retains those details; the coarser upper-coat grid would erase them.
    for y in range(512):
        for x in range(512):
            colours, counts = np.unique(samples[y, x], axis=0, return_counts=True)
            grid[y, x] = colours[counts.argmax()]
    used_image = Image.new('L', (512, 512))
    pen = ImageDraw.Draw(used_image)
    for i in range(0, len(layout['indices']), 3):
        pen.polygon([tuple(v * 512 for v in layout['uv'][j]) for j in layout['indices'][i:i + 3]], fill=255)
    used = np.array(used_image) > 0
    colour = grid.astype(int)
    coat = used & (colour[:, :, 2] > colour[:, :, 0] + 6) & (colour.min(axis=2) > 140)
    assert coat.sum() > used.sum() * .6
    delta = np.array([172, 188, 190]) - np.median(grid[coat], axis=0)
    blue = (colour[:, :, 2] > colour[:, :, 0] + 6) & (colour[:, :, 1] > colour[:, :, 0] + 5)
    grid[blue] = np.clip(grid[blue].astype(float) + delta, 0, 255).astype('uint8')
    # The guide describes surface edges, not black contour lines on the model.
    # Remove the generated perimeter stroke before extending the paint padding.
    inner_distance = distance_transform_edt(used)
    clean_coat = coat & (inner_distance > 3)
    _, nearest_coat = distance_transform_edt(~clean_coat, return_indices=True)
    perimeter = used & (inner_distance <= 3)
    grid[perimeter] = grid[nearest_coat[0][perimeter], nearest_coat[1][perimeter]]
    palette = Image.fromarray(grid[used][None]).quantize(16, dither=Image.Dither.NONE)
    result = np.array(Image.fromarray(grid).quantize(palette=palette, dither=Image.Dither.NONE).convert('RGB'))
    distance, nearest = distance_transform_edt(~used, return_indices=True)
    padding = ~used & (distance <= 5)
    result[padding] = result[nearest[0][padding], nearest[1][padding]]
    final = Image.fromarray(result)
    assert len(final.getcolors()) <= 16
    final.save(HERE / 'underside.webp', lossless=True, exact=True, method=6)
    used_image.save(HERE / 'underside-mask.png')
    return {'logicalGrid': [512, 512], 'colours': len(final.getcolors()),
            'newUVMaterial': 'material_6', 'newUVVertexCount': len(layout['uv']),
            'newTextureImage': 2, 'geometryAndExistingUVUnchanged': True,
            'upperImageAndMaterialUnchanged': True, 'additionalDrawCalls': 0}

if __name__ == '__main__':
    make_guide()
