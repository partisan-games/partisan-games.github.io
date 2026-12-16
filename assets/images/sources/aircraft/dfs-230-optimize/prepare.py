"""Build the DFS 230 comparison model from its preserved catalog original."""
import importlib.util
import copy
import io
import shutil
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
MODEL = ROOT / 'assets/models/aircraft/dfs-230'


def module(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    result = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(result)
    return result


def run(*command):
    subprocess.run([str(value) for value in command], cwd=ROOT, check=True)


def main():
    glb = module('glb', ROOT / 'scripts/glb-spec-gloss.py')
    weld = module('weld', ROOT / 'scripts/glb-weld.py')
    blender = module('blender_tool', ROOT / 'scripts/blender_tool.py').blender()
    with TemporaryDirectory() as temporary:
        work = Path(temporary)
        source = work / 'source.glb'
        shutil.copyfile(HERE / 'model-source.glb', source)
        run('node', ROOT / 'scripts/glb-draco.mjs', '--undo', source)
        data, binary = glb.read(source)
        node = next(node for node in data['nodes'] if node.get('name') == 'Object_4')
        primitive = data['meshes'][node['mesh']]['primitives'][0]
        material = data['materials'][primitive['material']]['pbrMetallicRoughness']
        texture = data['textures'][material['baseColorTexture']['index']]
        image_index = texture.get('source', texture.get('extensions', {}).get('EXT_texture_webp', {}).get('source'))
        view = data['bufferViews'][data['images'][image_index]['bufferView']]
        offset = view.get('byteOffset', 0)
        image = np.asarray(Image.open(io.BytesIO(binary[offset:offset + view['byteLength']])).convert('RGB'))
        uv = weld.skin.accessor(data, binary, primitive['attributes']['TEXCOORD_0'])
        xy = np.floor(uv * [image.shape[1], image.shape[0]]).astype(int)
        xy = np.clip(xy, [0, 0], [image.shape[1] - 1, image.shape[0] - 1])
        colors = image[xy[:, 1], xy[:, 0]] / 255.
        indices = weld.skin.accessor(data, binary, primitive['indices']).astype(int).reshape(-1, 3)
        assert np.ptp(colors[indices], axis=1).max() == 0, 'The palette must be constant on every face'
        linear = np.where(colors <= .04045, colors / 12.92, ((colors + .055) / 1.055) ** 2.4).astype(np.float32)
        binary, accessor = weld.pieces.appended(data, binary, linear.tobytes(),
            {'componentType': 5126, 'count': len(linear), 'type': 'VEC3'}, 34962)
        primitive['attributes']['COLOR_0'] = accessor
        del primitive['attributes']['TEXCOORD_0']
        del material['baseColorTexture']
        # Preserve the complete wheel components, including their hubs.
        positions = weld.skin.accessor(data, binary, primitive['attributes']['POSITION'])
        components = weld.pieces.pieces(positions, indices)
        wheels = np.zeros(len(indices), dtype=bool)
        for component in np.unique(components):
            faces = components == component
            points = positions[indices[faces].ravel()]
            if points[:, 1].max() < -.08 and np.abs(points[:, 0]).min() > .09:
                wheels |= faces
        assert wheels.any()
        wheel_primitive = copy.deepcopy(primitive)
        binary = weld.pieces.with_indices(data, binary, wheel_primitive, indices[wheels])
        binary = weld.pieces.with_indices(data, binary, primitive, indices[~wheels])
        wheel_mesh = len(data['meshes'])
        data['meshes'].append({'primitives': [wheel_primitive], 'name': 'DFS_wheels'})
        wheel_node = copy.deepcopy(node)
        wheel_node.update(name='DFS_wheels', mesh=wheel_mesh)
        node_index = data['nodes'].index(node)
        wheel_index = len(data['nodes'])
        data['nodes'].append(wheel_node)
        for parent in data['nodes'][:-1]:
            if node_index in parent.get('children', []):
                parent['children'].append(wheel_index)
        for scene in data['scenes']:
            if node_index in scene['nodes']:
                scene['nodes'].append(wheel_index)
        palette = work / 'palette.glb'
        glb.write(palette, data, binary)
        structure = work / 'structure.glb'
        run(blender, '-b', '--factory-startup', '-P', ROOT / 'scripts/glb-decimate.py', '--',
            palette, 2500, structure, '--only', 'Object_4', '--keep', 0,
            '--texels', .003, '--shading', 3, '--tolerance', .004)
        output = MODEL / 'light.glb'
        run(blender, '-b', '--factory-startup', '-P', ROOT / 'scripts/glb-decimate.py', '--',
            structure, 8000, output, '--only', 'Object_6,Object_7,Object_9,Object_11,Object_12,Object_13',
            '--keep', 0, '--texels', .015, '--shading', 1, '--tolerance', .002)
        run('node', HERE / 'finish.mjs', output)


if __name__ == '__main__':
    main()
