"""Separate existing tank wheel components, preserving world-space art and geometry.

source.glb output.glb kind; source must be uncompressed.
Only existing wheel faces move; stationary suspension and belt geometry stay.
"""
import copy
import importlib.util
import json
import sys
from pathlib import Path

import numpy as np

spec = importlib.util.spec_from_file_location('weld', Path(__file__).with_name('glb-weld.py'))
weld = importlib.util.module_from_spec(spec)
spec.loader.exec_module(weld)
skin, pieces = weld.skin, weld.pieces
wheel_spec = importlib.util.spec_from_file_location('wheel_art', Path(__file__).with_name('glb-tank-wheel-details.py'))
wheel_art = importlib.util.module_from_spec(wheel_spec)
wheel_spec.loader.exec_module(wheel_art)

# Measured source axes and existing wheel-only nodes. Suspension and inboard shafts are deliberately excluded.
PROFILES = {
    'su76': (0, -1, {'Object_8'}),
    'shermanv': (2, -1, {'Object_3'}),
    'ussherman': (0, -1, {'Object_2'}),
    'toldi': (2, -1, {'hull'}),
    'panzer35': (2, -1, {'Material2', 'Material2.001'}),
    'panzer4g': (0, -1, {'Object_9', 'Object_17', 'Object_29', 'Object_31'}),
    'panzer4h': (2, 1, {'Object_3', 'Object_4'}),
    'm13': (2, -1, {'Object_5'}),
    'l640': (0, -1, {'hull'}),
}
WHEEL_AXES = {
    'su76': [(-2.170, .490, .265), (2.225, .635, .268)]
        + [(x, .284, .265) for x in (-1.582, -.944, -.340, .300, .968, 1.643)]
        + [(x, y, .134) for x, y in ((-1.247, .657), (-.005, .698), (1.205, .720))],
    'shermanv': [(-2.654, .693, .288), (2.380, .746, .345)]
        + [(x, .320, .261) for x in (-1.915, -1.090, -.419, .406, 1.082, 1.907)]
        + [(x, .938, .125) for x in (-1.933, -.437, 1.064)],
    'ussherman': [(-303.013, 91.572, 35.923), (324.845, 82.495, 50.942)]
        + [(x, y, 29.338) for x, y in ((-212.721, 37.223), (-101.287, 36.521),
            (-32.997, 36.092), (78.437, 35.392), (147.661, 34.957), (259.093, 34.256))],
    'toldi': [(x, 3.760, 3.15) for x in (-10.101, -2.841, 4.537, 11.920)],
    'panzer35': [(-1602.566, 23.669, 13.745), (-1430.139, 34.435, 10.891)]
        + [(x, y, 3.60) for x, y in ((-1575.634, 37.133), (-1544.511, 37.916),
            (-1508.377, 38.705), (-1469.848, 39.545))],
    'panzer4g': [(-1.020, .215, .125), (.775, .275, .145)]
        + [(x, .103, .095) for x in (-.760, -.570, -.380, -.190, .005, .200, .390, .580)]
        + [(x, y, .052) for x, y in ((-.690, .340), (-.310, .360), (.080, .360), (.420, .350))],
    'panzer4h': [(-153.835, 3.165, 1.53), (-134.025, 2.900, 1.235)]
        + [(x, 1.408, 1.015) for x in (-151.455, -149.325, -147.215, -145.115,
            -143.005, -140.875, -138.785, -136.665)]
        + [(x, y, .555) for x, y in ((-150.165, 4.115), (-146.185, 4.115),
            (-142.035, 4.115), (-137.875, 3.865))],
    'm13': [(-.085730, .021830, .010260), (.072445, .027670, .015065)]
        + [(x, .009545, .00670) for x in (-.056633, -.041217, -.025012, -.009880,
            .004857, .020278, .036480, .051602)]
        + [(x, y, .00505) for x, y in ((-.056005, .030006), (-.003508, .032540), (.047725, .034974))],
    'l640': [(-43.210, 35.440, 4.72)]
        + [(x, 12.690, 10.47) for x in (-34.460, -6.520, 21.370, 49.320)],
}


def prepare(source, output, kind):
    g, binary = skin.glb.read(source)
    worlds = skin.worlds(g)
    assert kind in ('t3485', 'panzer3', 'panzer2', 't34low', 'sherman', 'panzer3detail', 'hotchkiss', 't3485zis', *PROFILES)
    profile = PROFILES.get(kind)
    along = profile[0] if profile else 0 if kind in ('panzer2', 't3485zis') else 2
    across = 2 if along == 0 else 0
    axle = [0, 0, -1] if along == 0 else [1, 0, 0]
    if profile:
        axle[across] = profile[1]
    belts = {}
    for ni, n in enumerate(g['nodes']):
        if n.get('name') not in ('track-left', 'track-right'):
            continue
        p = g['meshes'][n['mesh']]['primitives'][0]
        v = skin.accessor(g, binary, p['attributes']['POSITION'])
        world = (np.c_[v, np.ones(len(v))] @ worlds[ni].T)[:, :3]
        belts[n['name'].removeprefix('track-')] = (world[:, across].min()+world[:, across].max())/2
    assert len(belts) == 2
    selected = []
    groups = []
    for ni, node in enumerate(g['nodes']):
        if 'mesh' not in node or node.get('name', '').startswith(('wheel-', 'track-')):
            continue
        # A mesh can be instanced by another node; edits stay on this instance.
        if sum(n.get('mesh') == node['mesh'] for n in g['nodes']) > 1:
            g['meshes'].append(copy.deepcopy(g['meshes'][node['mesh']]))
            node['mesh'] = len(g['meshes'])-1
        for p in list(g['meshes'][node['mesh']]['primitives']):
            name = g['materials'][p['material']]['name']
            if kind == 't3485':
                eligible = name.startswith('wheel_metal_')
            elif kind == 'panzer3':
                eligible = name == 'WheelDetails'
            elif kind == 'panzer2':
                eligible = name in ('Material.003', 'WheelDetails')
            elif kind == 't34low':
                eligible = node.get('name') == 'Tracks_Material_0'
            elif kind == 'sherman':
                eligible = name in ('VT_Sherman_wheel3', 'VT_Sherman_wheel4')
            elif kind == 'hotchkiss':
                eligible = node.get('name') == 'running-gear'
            elif kind == 't3485zis':
                eligible = node.get('name') in {f'Object_{i}' for i in range(8, 35, 2)}
            elif profile:
                eligible = (node.get('name') in profile[2] if profile[2] is not None
                            else node.get('name', '').startswith('wheel'))
                if kind == 'toldi':
                    eligible = eligible and p is g['meshes'][node['mesh']]['primitives'][2]
            else:
                eligible = node.get('name') == 'Cube.010_Material.002_0'
            if not eligible:
                continue
            v = skin.accessor(g, binary, p['attributes']['POSITION'])
            faces = skin.accessor(g, binary, p['indices']).astype(int).reshape(-1, 3)
            world = (np.c_[v, np.ones(len(v))] @ worlds[ni].T)[:, :3]
            labels = pieces.pieces(v, faces)
            taken = np.zeros(len(faces), bool)
            for label in np.unique(labels):
                mine = labels == label
                points = world[np.unique(faces[mine])]
                lo, hi = points.min(0), points.max(0)
                spread = hi-lo
                if not profile and (min(spread[[along, 1]]) < 1e-4 or max(spread[[along, 1]])/min(spread[[along, 1]]) > 1.8):
                    continue
                center = (lo+hi)/2
                radius = spread[1]/2
                target = None
                if profile:
                    plane = points[:, [along, 1]]
                    target = min(WHEEL_AXES[kind], key=lambda axis: np.linalg.norm(plane.mean(0)-axis[:2])/axis[2])
                    if np.max(np.linalg.norm(plane-target[:2], axis=1)) > target[2]*1.07:
                        continue
                    center[[along, 1]], radius = target[:2], target[2]
                if kind == 'hotchkiss':
                    # Only the complete end-wheel assemblies; suspension, road wheels, inboard shafts and
                    # the horizontal spare wheel keep their original stationary geometry.
                    front = center[along] > 0
                    yz = np.array([1.786, .528]) if front else np.array([-1.774, .515])
                    if (abs(center[across]) < .65 or abs(center[along]) < 1.55 or
                            np.max(np.linalg.norm(points[:, [along, 1]]-yz, axis=1)) > .31):
                        continue
                    center[[along, 1]] = yz
                side = min(belts, key=lambda s: abs(center[across]-belts[s]))
                if kind == 'panzer3detail' and (hi[1] > .4 or lo[1] > -.1 or abs(center[across]-belts[side]) > .12):
                    continue
                same = next((group for group in groups if group['side'] == side and
                    np.linalg.norm((group['center']-center)[[along, 1]]) < radius*.15), None)
                if same is None:
                    same = {'center': center.copy(), 'side': side, 'radius': radius, 'pieces': []}
                    if target:
                        same['target'] = target
                    groups.append(same)
                same['pieces'].append((ni, p, faces[mine], world))
                taken |= mine
            selected.append((node, p, faces, taken))
    assert groups
    groups.sort(key=lambda item: (item['side'], item['center'][along]))
    for group in groups:
        entries = group['pieces']
        allpoints = np.concatenate([world[np.unique(faces)] for _, _, faces, world in entries])
        center = (allpoints.min(0)+allpoints.max(0))/2
        _, circle, radius = wheel_art.wheel_projection(allpoints, along)
        if 'target' in group:
            circle, radius = group['target'][:2], group['target'][2]
        center[[along, 1]] = circle
        group['radius'] = radius
        primitives = []
        for ni, p, faces, world in entries:
            part = copy.deepcopy(p)
            corners = faces.ravel()
            attributes = {}
            for name, index in p['attributes'].items():
                old = g['accessors'][index]
                meta = {k:v for k,v in old.items() if k not in ('bufferView', 'byteOffset', 'min', 'max')}
                meta['count'] = len(corners)
                if name == 'POSITION':
                    data = (world[corners]-center).astype(np.float32)
                    meta.update(componentType=5126, min=data.min(0).tolist(), max=data.max(0).tolist())
                elif name == 'NORMAL':
                    data = skin.accessor(g, binary, index)[corners] @ np.linalg.inv(worlds[ni][:3,:3])
                    data /= np.maximum(np.linalg.norm(data, axis=1, keepdims=True), 1e-20)
                    data = data.astype(np.float32)
                    meta.update(componentType=5126)
                    meta.pop('normalized', None)
                else:
                    data = weld.raw(g, binary, index)[corners]
                binary, attributes[name] = pieces.appended(g, binary, data.tobytes(), meta, 34962)
            part['attributes'] = attributes
            binary, part['indices'] = pieces.appended(g, binary, np.arange(len(corners), dtype=np.uint16).tobytes(),
                {'componentType':5123, 'count':len(corners), 'type':'SCALAR'}, 34963)
            primitives.append(part)
        mi = len(g['meshes'])
        g['meshes'].append({'name':'RollingWheel', 'primitives':primitives})
        number = sum(1 for n in g['nodes'] if n.get('extras', {}).get('trackSide') == group['side'])+1
        node = {'name':f"wheel-road-{number}-{group['side']}", 'mesh':mi, 'translation':center.tolist(),
                'extras':{'moves':1, 'radius':float(group['radius']), 'axle':axle, 'trackSide':group['side']}}
        g['nodes'].append(node)
        g['scenes'][g.get('scene',0)]['nodes'].append(len(g['nodes'])-1)
    for node, p, faces, chosen in selected:
        if not chosen.any():
            continue
        if chosen.all():
            g['meshes'][node['mesh']]['primitives'].remove(p)
        else:
            binary = pieces.with_indices(g, binary, p, faces[~chosen])
    for node in g['nodes']:
        if 'mesh' in node and not g['meshes'][node['mesh']]['primitives']:
            del node['mesh']
    g.setdefault('asset', {}).setdefault('extras', {})['rollingWheels'] = {
        'kind':kind, 'count':len(groups), 'method':'existing wheel components separated; UV and stationary suspension preserved'}
    skin.glb.write(output, g, weld.compacted(g, binary))
    print(kind, len(groups), 'rolling wheels; no added triangles or changed texture images')


if __name__ == '__main__':
    prepare(Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3])
