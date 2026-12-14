"""Rebuild AB 41 lamp surfaces by adaptive point insertion, without edge collapse.

The measured lamp surfaces are graphs X(Y,Z). Start with their unchanged
boundary, then insert original interior points until position, UV and normal
interpolation meet limits. Check the intersections of old and new edges too.
All retained corners keep original attribute bytes. Images and nodes stay.

blender -b --factory-startup -P scripts/remesh-ab41-lamps.py -- decoded.glb out.glb report.json [DEPTH_ERROR]
Decode and compress only copies with scripts/glb-draco.mjs before/after.
"""
import copy
import hashlib
import json
import runpy
import sys
from pathlib import Path

import numpy as np
from mathutils import Vector
from mathutils.geometry import delaunay_2d_cdt

ROOT = Path(__file__).resolve().parents[1]
WELD = runpy.run_path(str(ROOT / 'scripts/glb-weld.py'))
SKIN, PIECES = WELD['skin'], WELD['pieces']


def edges_of(faces):
    edges = np.vstack((faces[:, [0, 1]], faces[:, [1, 2]], faces[:, [2, 0]]))
    return np.unique(np.sort(edges, axis=1), axis=0, return_counts=True)


def cross2(a, b):
    return a[..., 0] * b[..., 1] - a[..., 1] * b[..., 0]


class Triangulation:
    """Constrained triangulation preserves concave boundaries and holes."""
    def __init__(self, points, boundary, constraints):
        made = delaunay_2d_cdt([Vector(p) for p in points], constraints.tolist(), [], 0, 1e-9, True)
        if any(len(orig) != 1 for orig in made[3]):
            raise ValueError('triangulation changed a retained point')
        back = np.array([orig[0] for orig in made[3]])
        faces = back[np.asarray(made[2], dtype=int)]
        centres = points[faces].mean(axis=1)
        inside = np.zeros(len(centres), dtype=bool)
        for a, b in boundary:
            x0, y0 = points[a]
            x1, y1 = points[b]
            if y0 == y1:
                continue
            inside ^= ((y0 > centres[:, 1]) != (y1 > centres[:, 1])) & (centres[:, 0] < (x1 - x0) * (centres[:, 1] - y0) / (y1 - y0) + x0)
        self.simplices = faces[inside]
        triangles = points[self.simplices]
        self.origins = triangles[:, 2]
        self.inverse = np.linalg.inv(np.stack((triangles[:, 0] - self.origins, triangles[:, 1] - self.origins), axis=2))

    def weights(self, points):
        weights = np.einsum('tij,tpj->tpi', self.inverse, points[None] - self.origins[:, None])
        weights = np.concatenate((weights, 1 - weights.sum(axis=2, keepdims=True)), axis=2)
        valid = np.all(weights >= -1e-6, axis=2)
        if np.any(~valid.any(axis=0)):
            raise ValueError('outside unchanged patch boundary')
        cells = valid.argmax(axis=0)
        return cells, weights[cells, np.arange(len(points))]


def component_labels(topology, count):
    parent = list(range(count))
    def root(i):
        while parent[i] != i:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i
    for face in topology:
        for a, b in zip(face, face[1:]):
            parent[root(int(a))] = root(int(b))
    return np.array([root(i) for i in range(count)])


def interpolate(triangulation, selected, points, values):
    cells, weights = triangulation.weights(points)
    return np.einsum('ni,nij->nj', weights, values[selected[triangulation.simplices[cells]]])


def score(actual, predicted, depth_error):
    geometry = np.abs(actual[:, 0] - predicted[:, 0])
    # Raw normal-vector differences also bound the interpolated lighting field.
    normal = np.linalg.norm(actual[:, 1:4] - predicted[:, 1:4], axis=1)
    uv = np.max(np.abs(actual[:, 4:] - predicted[:, 4:]), axis=1)
    return np.maximum.reduce((geometry / depth_error, normal / .03, uv / .15)), (geometry, normal, uv)


def intersections(points, old_edges, new_edges, values):
    """All overlay vertices give the exact maxima of piecewise linear drift."""
    out_points, out_values, owners = [], [], []
    q = points[new_edges[:, 0]]
    s = points[new_edges[:, 1]] - q
    for a, b in old_edges:
        p, r = points[a], points[b] - points[a]
        denominator = cross2(r, s)
        valid = np.abs(denominator) > 1e-12
        safe = np.where(valid, denominator, 1)
        t, u = cross2(q - p, s) / safe, cross2(q - p, r) / safe
        hit = valid & (t > 1e-7) & (t < 1 - 1e-7) & (u > 1e-7) & (u < 1 - 1e-7)
        for amount in t[hit]:
            out_points.append(p + r * amount)
            out_values.append(values[a] * (1 - amount) + values[b] * amount)
            owners.append((a, b))
    return np.asarray(out_points), np.asarray(out_values), np.asarray(owners)


def remesh(positions, faces, normals, uv, size, depth_error):
    # Duplicate attribute rows at a seam must stay separate. These small lamp
    # islands have continuous fields, checked before their coincident rows merge.
    places, first, inverse = np.unique(positions, axis=0, return_index=True, return_inverse=True)
    inverse = inverse.ravel()
    topo = inverse[faces]
    values = np.c_[positions[:, 0], normals, uv * size]
    if np.max(np.abs(values - values[first][inverse])) > .001:
        return faces, {'kept': 'attribute seam'}
    values = values[first]
    points = places[:, 1:]
    all_edges, counts = edges_of(topo)
    boundary = all_edges[counts == 1]
    if np.any(counts > 2) or not len(boundary):
        return faces, {'kept': 'nonmanifold or closed patch'}
    selected = set(boundary.ravel().tolist())
    # Preserve extrema as well as every contour corner.
    selected.update(np.argmin(places, axis=0).tolist())
    selected.update(np.argmax(places, axis=0).tolist())
    border_set = {tuple(edge) for edge in boundary}
    pinned = set(border_set)
    projected = cross2(points[topo[:, 1]] - points[topo[:, 0]], points[topo[:, 2]] - points[topo[:, 0]])
    if np.any(projected > 1e-7) and np.any(projected < -1e-7):
        return faces, {'kept': 'folded projection'}
    original_area = float(abs(projected.sum()) / 2)
    for iteration in range(len(places) + len(all_edges) + 1):
        kept = np.array(sorted(selected))
        try:
            lookup = {int(old): i for i, old in enumerate(kept)}
            border = np.array([[lookup[int(a)], lookup[int(b)]] for a, b in boundary])
            constraints = np.array([[lookup[int(a)], lookup[int(b)]] for a, b in sorted(pinned)])
            triangulation = Triangulation(points[kept], border, constraints)
            predicted = interpolate(triangulation, kept, points, values)
        except (ValueError, np.linalg.LinAlgError):
            return faces, {'kept': 'invalid projected boundary'}
        errors, metrics = score(values, predicted, depth_error)
        worst = int(np.argmax(errors))
        if errors[worst] > 1:
            if worst in selected:
                return faces, {'kept': 'unresolved duplicate projected point'}
            selected.add(worst)
            continue
        candidate = kept[triangulation.simplices]
        edges, uses = edges_of(candidate)
        if {tuple(edge) for edge in edges[uses == 1]} != border_set:
            return faces, {'kept': 'boundary constraint'}
        if len(candidate) >= len(faces):
            return faces, {'kept': 'no saving'}
        # The old and new meshes are linear over each overlay cell. Its extrema
        # occur at old/new corners or their edge intersections, not between them.
        overlay_points, actual, owners = intersections(points, all_edges, edges, values)
        if len(overlay_points):
            predicted_overlay = interpolate(triangulation, kept, overlay_points, values)
            overlay_errors, overlay_metrics = score(actual, predicted_overlay, depth_error)
            worst = int(np.argmax(overlay_errors))
            if overlay_errors[worst] > 1:
                more = set(owners[worst].tolist()) - selected
                if not more:
                    edge = tuple(sorted(owners[worst].tolist()))
                    if edge in pinned:
                        return faces, {'kept': 'interpolation fold across pinned edge'}
                    pinned.add(edge)
                selected.update(more)
                continue
            metrics = [np.r_[a, b] for a, b in zip(metrics, overlay_metrics)]
        new_projected = cross2(points[candidate[:, 1]] - points[candidate[:, 0]], points[candidate[:, 2]] - points[candidate[:, 0]])
        assert abs(float(abs(new_projected.sum()) / 2) - original_area) < max(1e-7, original_area * 1e-7)
        if projected.sum() < 0:
            candidate = candidate[:, [0, 2, 1]]
        return first[candidate], {'before': len(faces), 'after': len(candidate), 'boundaryVertices': len(set(boundary.ravel())),
                                 'maxDepthErrorModelUnits': float(metrics[0].max()),
                                 'maxNormalVectorError': float(metrics[1].max()), 'maxUvTexelError': float(metrics[2].max())}
    return faces, {'kept': 'insertion limit'}


def picture(gltf, binary, index):
    view = gltf['bufferViews'][gltf['images'][index]['bufferView']]
    start = view.get('byteOffset', 0)
    return binary[start:start + view['byteLength']]


def image_size(data):
    assert data[:4] == b'RIFF' and data[8:12] == b'WEBP'
    start = 12
    while start < len(data):
        name = data[start:start + 4]
        length = int.from_bytes(data[start + 4:start + 8], 'little')
        chunk = data[start + 8:start + 8 + length]
        if name == b'VP8L':
            value = int.from_bytes(chunk[1:5], 'little')
            return (value & 0x3fff) + 1, ((value >> 14) & 0x3fff) + 1
        if name == b'VP8X':
            return int.from_bytes(chunk[4:7], 'little') + 1, int.from_bytes(chunk[7:10], 'little') + 1
        if name == b'VP8 ':
            return int.from_bytes(chunk[6:8], 'little') & 0x3fff, int.from_bytes(chunk[8:10], 'little') & 0x3fff
        start += 8 + length + length % 2
    raise ValueError('missing WebP dimensions')


def main():
    args = sys.argv[sys.argv.index('--') + 1:]
    source, output, report_path = map(Path, args[:3])
    depth_error = float(args[3]) if len(args) > 3 else .06
    assert source.resolve() != output.resolve()
    gltf, binary = SKIN.glb.read(source)
    original = copy.deepcopy(gltf)
    image_hashes = [hashlib.sha256(picture(gltf, binary, i)).hexdigest() for i in range(len(gltf['images']))]
    reports = []
    before = sum(gltf['accessors'][p['indices']]['count'] // 3 for m in gltf['meshes'] for p in m['primitives'])
    assert before == 12127 and len(gltf['materials']) == 98, 'not the measured AB 41 layout without the antenna'
    assert gltf['accessors'][gltf['meshes'][37]['primitives'][0]['indices']]['count'] == 521 * 3
    assert gltf['accessors'][gltf['meshes'][89]['primitives'][0]['indices']]['count'] == 920 * 3
    # Measured original lamp covers and front headlamp lenses/housings.
    for mesh_index in (37, 39, 89, 90):
        primitive = gltf['meshes'][mesh_index]['primitives'][0]
        assert set(primitive['attributes']) == {'POSITION', 'NORMAL', 'TEXCOORD_0'}
        positions = SKIN.accessor(gltf, binary, primitive['attributes']['POSITION'])
        normals = SKIN.accessor(gltf, binary, primitive['attributes']['NORMAL'])
        uv = SKIN.accessor(gltf, binary, primitive['attributes']['TEXCOORD_0'])
        faces = SKIN.accessor(gltf, binary, primitive['indices']).astype(int).reshape(-1, 3)
        texture = gltf['textures'][gltf['materials'][primitive['material']]['pbrMetallicRoughness']['baseColorTexture']['index']]
        image = texture.get('source', texture.get('extensions', {}).get('EXT_texture_webp', {}).get('source'))
        size = np.array(image_size(picture(gltf, binary, image)))
        _, vertex = np.unique(np.c_[positions, normals, uv], axis=0, return_inverse=True)
        topo = vertex.ravel()[faces]
        count = int(topo.max()) + 1
        labels = component_labels(topo, count)
        new_faces = []
        for component in sorted(set(labels[topo[:, 0]])):
            old_faces = faces[labels[topo[:, 0]] == component]
            projected = cross2(positions[old_faces[:, 1], 1:] - positions[old_faces[:, 0], 1:], positions[old_faces[:, 2], 1:] - positions[old_faces[:, 0], 1:])
            vertical = np.abs(projected) < 1e-7
            new_faces.extend(old_faces[vertical].tolist())
            old_faces = old_faces[~vertical]
            used, inverse = np.unique(old_faces, return_inverse=True)
            if not len(old_faces):
                continue
            made, report = remesh(positions[used], inverse.reshape(-1, 3), normals[used], uv[used], size, depth_error)
            new_faces.extend(used[made].tolist())
            report.update(mesh=mesh_index, component=int(component), before=len(old_faces), after=len(made))
            reports.append(report)
            print(json.dumps(report), flush=True)
        result = np.asarray(new_faces)
        small = len(positions) < 65535
        binary, primitive['indices'] = PIECES.appended(gltf, binary, result.astype(np.uint16 if small else np.uint32).tobytes(),
            {'componentType': 5123 if small else 5125, 'count': result.size, 'type': 'SCALAR'}, 34963)
    after = sum(gltf['accessors'][p['indices']]['count'] // 3 for m in gltf['meshes'] for p in m['primitives'])
    assert gltf['nodes'] == original['nodes'] and gltf['materials'] == original['materials']
    binary = WELD['welded'](gltf, binary)
    binary = WELD['compacted'](gltf, binary)
    assert image_hashes == [hashlib.sha256(picture(gltf, binary, i)).hexdigest() for i in range(len(gltf['images']))]
    old_gltf, old_binary = SKIN.glb.read(source)
    for mesh_index in range(len(gltf['meshes'])):
        if mesh_index in (37, 89):
            continue
        old = old_gltf['meshes'][mesh_index]['primitives'][0]
        new = gltf['meshes'][mesh_index]['primitives'][0]
        a, _ = WELD['drawn'](old_gltf, old_binary, old)
        b, _ = WELD['drawn'](gltf, binary, new)
        # Some preserved islands are emitted in component order. Compare whole
        # triangles as byte strings, allowing only the triangle list to reorder.
        a = a.reshape(len(a) // 3, -1).copy()
        b = b.reshape(len(b) // 3, -1).copy()
        assert np.array_equal(np.sort(a.view(np.dtype((np.void, a.shape[1]))).ravel()),
                              np.sort(b.view(np.dtype((np.void, b.shape[1]))).ravel())), mesh_index
    SKIN.glb.write(output, gltf, binary)
    report = {'method': 'Adaptive point-insertion remeshing of measured X(Y,Z) lamp patches; no edge collapse or Decimate modifier.',
              'sourceSha256': hashlib.sha256(source.read_bytes()).hexdigest(), 'outputSha256': hashlib.sha256(output.read_bytes()).hexdigest(),
              'before': before, 'after': after, 'saved': before - after, 'savedPercent': (before - after) / before * 100,
              'limits': {'depthModelUnits': depth_error, 'normalVector': .03, 'uvTexels': .15},
              'unchanged': 'All contour vertices, other mesh triangles, nodes, materials and 97 image payloads. Retained attributes copied byte for byte.',
              'patches': reports}
    report_path.write_text(json.dumps(report, indent=2) + '\n', encoding='utf-8')
    print(json.dumps({k: v for k, v in report.items() if k != 'patches'}))


if __name__ == '__main__':
    main()
