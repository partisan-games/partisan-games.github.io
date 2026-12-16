"""Prepare the Horch 108 lowpoly mesh and bake its existing appearance.

python -B scripts/build-horch-lowpoly.py uncompressed-source.glb output.glb
Keeps the node rig and uses part-specific budgets for the cabin, hull and bonnet.
The source is kept for owner comparison; the caller compresses the result.
"""
import json
import runpy
import subprocess
import sys
from pathlib import Path

import numpy as np
import pymeshlab
from scipy.spatial import ConvexHull
from blender_tool import blender

source, output = map(Path, sys.argv[1:])
assert source.resolve() != output.resolve(), 'keep the comparison source'
output.parent.mkdir(parents=True, exist_ok=True)
geometry = output.parent / 'horch-geometry.json'
w = runpy.run_path(str(Path(__file__).with_name('glb-weld.py')))
skin, pieces = w['skin'], w['pieces']
g, b = skin.glb.read(source)
budgets = {'Tyre1': 576, 'metal1': 294, 'body_metal1': 605, 'lather1': 100, 'glass1': 48}
# Cabin upholstery, controls, engine internals and the concealed chassis detail.
# The exterior hull/floor, roof and all four wheel/steering nodes remain.
interior = {f'defaultMaterial.{number:03d}' for number in
            (6, 8, 15, 18, 20, 22, 23, 28, 39, 45, 54, 55)}


def tyre_surface(vertices, faces, moving):
    """Regular 16-sided tyre shells replace tessellated rubber tread geometry."""
    components = pieces.pieces(vertices, faces)
    positions, triangles = [], []
    segments = 16
    for component in np.unique(components):
        selected = faces[components == component]
        if len(selected) < 50:
            continue
        points = vertices[selected.ravel()]
        lo, hi = points.min(0), points.max(0)
        center = (lo + hi) / 2
        if moving:
            center[1:] = 0  # the retained wheel node defines the axle
        radius = np.percentile(np.linalg.norm(points[:, 1:] - center[1:], axis=1), 99)
        width = hi[0] - lo[0]
        start = len(positions)
        for x, r in ((lo[0], .66), (lo[0] + .15 * width, .985),
                     (hi[0] - .15 * width, .985), (hi[0], .66)):
            for angle in np.arange(segments) * 2 * np.pi / segments:
                positions.append([x, center[1] + radius * r * np.cos(angle),
                                   center[2] + radius * r * np.sin(angle)])
        for ring in range(3):
            for segment in range(segments):
                a = start + ring * segments + segment
                b = start + ring * segments + (segment + 1) % segments
                c, d = a + segments, b + segments
                triangles.extend([[a, b, c], [b, d, c]])
    return positions, triangles


def rim_surface(vertices, faces, side=None):
    """Closed rim disks retain the hub silhouette without inner axle hardware."""
    components = pieces.pieces(vertices, faces)
    positions, triangles = [], []
    segments = 12
    for component in np.unique(components):
        selected = faces[components == component]
        if len(selected) < 50:
            continue
        points = vertices[selected.ravel()]
        lo, hi = points.min(0), points.max(0)
        center = (lo + hi) / 2
        direction = side if side is not None else (1 if center[0] > 0 else -1)
        if side is not None:
            center[1:] = 0
        radius = np.percentile(np.linalg.norm(points[:, 1:] - center[1:], axis=1), 99)
        width = hi[0] - lo[0]
        outer, inner = (hi[0], lo[0]) if direction > 0 else (lo[0], hi[0])
        start = len(positions)
        for x, r in ((outer, .70), (outer + direction * width * .12, .32)):
            for angle in np.arange(segments) * 2 * np.pi / segments:
                positions.append([x, center[1] + radius * r * np.cos(angle),
                                   center[2] + radius * r * np.sin(angle)])
        tip = len(positions)
        positions.append([outer + direction * width * .20, *center[1:]])
        back = len(positions)
        positions.append([inner, *center[1:]])
        back_ring = len(positions)
        back_segments = 8
        for angle in np.arange(back_segments) * 2 * np.pi / back_segments:
            positions.append([inner, center[1] + radius * .70 * np.cos(angle),
                               center[2] + radius * .70 * np.sin(angle)])
        for segment in range(segments):
            a, b = start + segment, start + (segment + 1) % segments
            c, d = a + segments, b + segments
            added = [[a, b, c], [b, d, c], [c, d, tip]]
            triangles.extend(added if direction > 0 else [t[::-1] for t in added])
        for segment in range(back_segments):
            face = [back, back_ring + (segment + 1) % back_segments, back_ring + segment]
            triangles.append(face if direction > 0 else face[::-1])
    return positions, triangles


def bonnet_shell(vertices, faces):
    """Closed envelopes on either side of the cowl/bonnet recess keep its step."""
    cut = 6.3
    edge_indices = np.concatenate([faces[:, [0, 1]], faces[:, [1, 2]], faces[:, [2, 0]]])
    edges = vertices[edge_indices]
    crossing = (edges[:, 0, 2] < cut) != (edges[:, 1, 2] < cut)
    edges = edges[crossing]
    t = (cut - edges[:, 0, 2]) / (edges[:, 1, 2] - edges[:, 0, 2])
    section = edges[:, 0] + t[:, None] * (edges[:, 1] - edges[:, 0])
    positions, triangles = [], []
    for mask in (vertices[:, 2] <= cut, vertices[:, 2] >= cut):
        points = np.unique(np.concatenate([vertices[mask], section]).round(6), axis=0)
        hull = ConvexHull(points)
        start = len(positions)
        positions.extend(points.tolist())
        for face, equation in zip(hull.simplices, hull.equations):
            p = points[face]
            if np.all(np.abs(p[:, 2] - cut) < .00001):
                continue  # shared internal cap
            if np.dot(np.cross(p[1] - p[0], p[2] - p[0]), equation[:3]) < 0:
                face = face[::-1]
            triangles.append((face + start).tolist())
    return np.array(positions), np.array(triangles)


def attached_box(vertices, name):
    """Retain the full sheet faces and their overlap with the outer body."""
    lo, hi = vertices.min(0).copy(), vertices.max(0).copy()
    if name in ('defaultMaterial.007', 'defaultMaterial.019'):
        if lo[0] > 0:
            lo[0] = 4.10
        else:
            hi[0] = -4.10
    elif name == 'defaultMaterial.001':
        lo[2] = 13.25
        hi[1] = 3.90
    positions = np.array([[x, y, z] for x in (lo[0], hi[0])
                          for y in (lo[1], hi[1]) for z in (lo[2], hi[2])])
    hull = ConvexHull(positions)
    faces = []
    for face, equation in zip(hull.simplices, hull.equations):
        p = positions[face]
        if np.dot(np.cross(p[1] - p[0], p[2] - p[0]), equation[:3]) < 0:
            face = face[::-1]
        faces.append(face.tolist())
    return positions.tolist(), faces


def original_step(vertices, faces):
    """Keep the thin rounded tread and its separate narrow mounting bracket."""
    labels = pieces.pieces(vertices, faces)
    positions, triangles = [], []
    for component in np.unique(labels):
        selected = faces[labels == component]
        used, indices = np.unique(selected, return_inverse=True)
        points = vertices[used].copy()
        bracket = np.ptp(points[:, 1]) > .5
        if not bracket:
            # Keep the actual rounded plan outline, rather than collapsing the
            # whole thin solid into a few skewed triangles.
            outline = np.unique(points[:, [0, 2]].round(6), axis=0)
            outline = outline[ConvexHull(outline).vertices]
            while len(outline) > 9:
                previous, following = np.roll(outline, 1, axis=0), np.roll(outline, -1, axis=0)
                a, b = outline - previous, following - outline
                cost = np.abs(a[:, 0] * b[:, 1] - a[:, 1] * b[:, 0])
                for axis in range(2):
                    cost[np.argmin(outline[:, axis])] = np.inf
                    cost[np.argmax(outline[:, axis])] = np.inf
                outline = np.delete(outline, np.argmin(cost), axis=0)
            plate = np.array([[x, y, z] for y in (points[:, 1].min(), points[:, 1].max())
                              for x, z in outline])
            hull = ConvexHull(plate)
            offset = len(positions)
            positions.extend(plate.tolist())
            for face, equation in zip(hull.simplices, hull.equations):
                p = plate[face]
                if np.dot(np.cross(p[1] - p[0], p[2] - p[0]), equation[:3]) < 0:
                    face = face[::-1]
                triangles.append((face + offset).tolist())
            continue
        if bracket:
            # Extend only the original mounting end, not the horizontal tread.
            points[points[:, 1] > 3.6, 1] = 4.05
        points, inverse = np.unique(points.round(6), axis=0, return_inverse=True)
        mesh_set = pymeshlab.MeshSet()
        mesh_set.add_mesh(pymeshlab.Mesh(vertex_matrix=points,
                                         face_matrix=inverse.reshape(-1)[indices.reshape(-1, 3)]))
        mesh_set.meshing_decimation_quadric_edge_collapse(
            targetfacenum=12 if bracket else 20, qualitythr=.3, preservenormal=True,
            preserveboundary=True, preservetopology=True, planarquadric=True,
            planarweight=.01, autoclean=True)
        small = mesh_set.current_mesh()
        offset = len(positions)
        positions.extend(small.vertex_matrix().tolist())
        triangles.extend((small.face_matrix() + offset).tolist())
    return positions, triangles
totals = {}
for node in g['nodes']:
    if 'mesh' not in node or node.get('name') in interior:
        continue
    for p in g['meshes'][node['mesh']]['primitives']:
        m = p['material']
        totals[m] = totals.get(m, 0) + g['accessors'][p['indices']]['count'] // 3
out = []
for ni, n in enumerate(g['nodes']):
    if 'mesh' not in n:
        continue
    for p in g['meshes'][n['mesh']]['primitives']:
        if n.get('name') in interior:
            out.append({'node': ni, 'material': p['material'], 'positions': [], 'faces': []})
            continue
        v = skin.accessor(g, b, p['attributes']['POSITION'])
        f = skin.accessor(g, b, p['indices']).astype(int).reshape(-1, 3)
        m = p['material']
        name = g['materials'][m]['name']
        target = max(8, round(len(f) * budgets[name] / totals[m]))
        target = {'defaultMaterial.025': 96, 'defaultMaterial.029': 64,
                  'defaultMaterial.036': 80, 'defaultMaterial.041': 50,
                  'defaultMaterial.017': 60, 'defaultMaterial.005': 80,
                  'defaultMaterial.032': 125, 'defaultMaterial.033': 95,
                  'defaultMaterial.035': 95, 'defaultMaterial.014': 60,
                  'defaultMaterial.030': 60, 'defaultMaterial.024': 80,
                  'defaultMaterial.004': 32, 'defaultMaterial.003': 18,
                  'defaultMaterial.037': 30, 'defaultMaterial.046': 30,
                  'defaultMaterial.053': 24}.get(n['name'], target)
        if n['name'] in {f'defaultMaterial.{i:03d}' for i in (10, 21, 26, 42)}:
            positions, faces = original_step(v, f)
            out.append({'node': ni, 'material': m, 'positions': positions, 'faces': faces})
            print(n['name'], 'original tread and bracket', len(faces), flush=True)
            continue
        if n['name'] in {f'defaultMaterial.{i:03d}' for i in (1, 7, 19)}:
            positions, faces = attached_box(v, n['name'])
            out.append({'node': ni, 'material': m, 'positions': positions, 'faces': faces})
            continue
        # Every window pane is kept whole, including its curved rear corners.
        if n['name'] == 'defaultMaterial.027':
            out.append({'node': ni, 'material': m, 'positions': v.tolist(),
                        'faces': f.tolist(), 'opaque': True})
            continue
        if name == 'Tyre1':
            positions, faces = tyre_surface(v, f, n['name'].startswith('wheel-'))
            out.append({'node': ni, 'material': m, 'positions': positions, 'faces': faces})
            continue
        if name == 'metal1' and (n['name'].startswith('wheel-') or n['name'] == 'defaultMaterial.012'):
            if n['name'].startswith('wheel-'):
                rubber = next(p for p in g['meshes'][n['mesh']]['primitives'] if p['material'] == 0)
                side = 1 if n['name'].endswith('left') else -1
            else:
                rubber_node = next(node for node in g['nodes'] if node.get('name') == 'defaultMaterial')
                rubber = g['meshes'][rubber_node['mesh']]['primitives'][0]
                side = None
            rv = skin.accessor(g, b, rubber['attributes']['POSITION'])
            rf = skin.accessor(g, b, rubber['indices']).astype(int).reshape(-1, 3)
            positions, faces = rim_surface(rv, rf, side)
            out.append({'node': ni, 'material': m, 'positions': positions, 'faces': faces})
            continue
        if len(f) <= 30:
            target = len(f)
        c = pieces.pieces(v, f)
        if len(np.unique(c)) > 20:
            a = np.linalg.norm(np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]), axis=1) / 2
            threshold = .008 if n['name'] == 'defaultMaterial.028' else .002
            keep = [x for x in np.unique(c) if a[c == x].sum() >= a.sum() * threshold]
            f = f[np.isin(c, keep)]
        v, inv = np.unique(v.round(6), axis=0, return_inverse=True)
        f = inv.reshape(-1)[f]
        if n['name'] == 'defaultMaterial.032':
            v, f = bonnet_shell(v, f)
        ms = pymeshlab.MeshSet()
        ms.add_mesh(pymeshlab.Mesh(vertex_matrix=v, face_matrix=f))
        ms.meshing_remove_duplicate_faces()
        ms.meshing_remove_unreferenced_vertices()
        ms.meshing_decimation_quadric_edge_collapse(targetfacenum=target, qualitythr=.3,
            preservenormal=name in ('body_metal1', 'glass1', 'lather1'),
            preserveboundary=n['name'] in ('defaultMaterial.032', 'defaultMaterial.037', 'defaultMaterial.046'),
            preservetopology=False,
            planarquadric=True, planarweight=.01, autoclean=True)
        mesh = ms.current_mesh()
        out.append({'node': ni, 'material': m, 'positions': mesh.vertex_matrix().tolist(), 'faces': mesh.face_matrix().tolist()})
        print(n['name'], len(f), '->', mesh.face_number())
geometry.write_text(json.dumps(out))
print('TOTAL', sum(len(r['faces']) for r in out))


assert sum(len(r['faces']) for r in out) <= 2500
subprocess.run([blender(), '-b', '--factory-startup', '-P', str(Path(__file__).with_name('bake-horch-lowpoly.py')), '--', str(source), str(output), str(geometry)], check=True)
assert output.exists()
