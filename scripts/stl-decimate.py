"""Shrink a print STL before it becomes a GLB, with pymeshlab's quadric edge collapse, keeping its shape.

python -B scripts/stl-decimate.py source.stl out.stl TRIANGLES [SCALE]   (to about TRIANGLES)
python -B scripts/stl-decimate.py source.stl out.stl --error RMS [SCALE] (the fewest that keep the error within RMS)

RMS is the mean square distance of the source's surface from the result's, in the STL's units: renders of one piece of
a set fix it (the fewest triangles that still look as the source), and the search then holds the rest of the set to
it, each piece by a binary search, every attempt from the source. SCALE multiplies the result, as .045 turns a 1:45
print in millimetres into metres.
"""
import sys

import pymeshlab


def shrunk(source, triangles, repair=False):
    meshes = pymeshlab.MeshSet()
    meshes.load_new_mesh(source)
    # a print with non-manifold edges may not shrink at all, or fall apart at the first collapse with non-manifold
    # corners left in it (the BA-20 of Night Sky Miniatures); the repair deletes the faces on those edges, which opens
    # slits where two shells of a body meet (the Breguet 14's fuselage), so it is done only when shrinking fails
    if repair:
        meshes.meshing_repair_non_manifold_edges()
        meshes.meshing_repair_non_manifold_vertices()
    if triangles < meshes.current_mesh().face_number():
        meshes.meshing_decimation_quadric_edge_collapse(targetfacenum=triangles, preservenormal=True,
                                                        preservetopology=True, planarquadric=True, qualitythr=.5)
    if not repair and meshes.current_mesh().face_number() > 1.1 * triangles:
        return shrunk(source, triangles, repair=True)
    return meshes


def error(source, triangles):
    meshes = shrunk(source, triangles)
    meshes.load_new_mesh(source)
    return meshes.get_hausdorff_distance(sampledmesh=1, targetmesh=0, samplenum=300000)['RMS']


def fewest(source, limit):
    """Binary search: halve while the error holds, then the middle between the least good and the most bad count."""
    meshes = pymeshlab.MeshSet()
    meshes.load_new_mesh(source)
    good, bad = meshes.current_mesh().face_number(), 0
    while True:
        attempt = good // 2 if bad == 0 else (good + bad) // 2
        if error(source, attempt) <= limit:
            good = attempt
        else:
            bad = attempt
        if good - bad < .05 * good:
            return good


if __name__ == '__main__':
    source, target, *rest = sys.argv[1:]
    if rest[0] == '--error':
        triangles, rest = fewest(source, float(rest[1])), rest[2:]
    else:
        triangles, rest = int(rest[0]), rest[1:]
    scale = float(rest[0]) if rest else 1
    meshes = shrunk(source, triangles)
    meshes.compute_matrix_from_scaling_or_normalization(axisx=scale, axisy=scale, axisz=scale, uniformflag=True)
    meshes.save_current_mesh(target, binary=True)
    print('triangles', meshes.current_mesh().face_number())
