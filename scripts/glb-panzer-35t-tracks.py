"""Reunite the Panzer 35(t)'s moving lower runs and the original upper runs.

Build a track-only GLB in Blender from the decoded model. Bake and compress the
donor, then use --apply to replace the belts and remove the old upper runs.
"""

import importlib.util
import sys
from pathlib import Path
from tempfile import TemporaryDirectory


UPPER_RUNS = 'Material2.004'
TRACKS = ('track-left', 'track-right')


def load_script(name):
    spec = importlib.util.spec_from_file_location(name, Path(__file__).with_name(f'{name}.py'))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def build(source, donor):
    import bpy

    belts = load_script('glb-belts')
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(source))

    def world_points(node):
        return [node.matrix_world @ vertex.co for vertex in node.data.vertices]

    upper = world_points(bpy.data.objects[UPPER_RUNS])
    profiles = []
    for name in TRACKS:
        old = bpy.data.objects[name]
        frame = old.matrix_world.copy()
        local = frame.inverted()
        lower = [local @ point for point in world_points(old)]
        lo, hi = min(point.x for point in lower), max(point.x for point in lower)
        upper_side = [point for world in upper if lo - .02 <= (point := local @ world).x <= hi + .02]
        assert upper_side and max(point.z for point in upper_side) > max(point.z for point in lower) + 10
        # Give the restored top run a little clearance beneath the painted fender lip.
        outline = [(round(point.y, 3), round(point.z - min(.30, max(0, (point.z - 31) * .06)), 3))
                   for point in lower + upper_side]
        ring = belts.rounded(belts.thinned(belts.convex(outline), .24), 8)
        profiles.append((name, frame, ring, (-hi, -lo)))

    for obj in list(bpy.context.scene.objects):
        bpy.data.objects.remove(obj, do_unlink=True)
    material = belts.belt_material()
    for name, frame, ring, across in profiles:
        belts.band(name, frame, ring, across, belts.LINKS['panzer-35t'], material, 100)
    bpy.ops.export_scene.gltf(filepath=str(donor), export_format='GLB', export_yup=True, export_extras=True)


def apply(donor, source, output):
    patch = load_script('glb-panzer-iv-h-tracks')
    parts = load_script('glb-without-parts')
    weld = load_script('glb-weld')
    original, _ = parts.glb.read(source)
    repaired, donor_binary = parts.glb.read(donor)
    for name in TRACKS:
        old = next(node for node in original['nodes'] if node.get('name') == name)
        new = next(node for node in repaired['nodes'] if node.get('name') == name)
        for key in ('translation', 'rotation'):
            assert max(abs(a - b) for a, b in zip(old[key], new[key], strict=True)) < 1e-5
            new[key] = old[key]
    with TemporaryDirectory(dir=output.parent) as staging:
        aligned = Path(staging) / 'aligned.glb'
        parts.glb.write(aligned, repaired, donor_binary)
        patch.apply(aligned, source, output)
    gltf, binary = parts.glb.read(output)
    parts.without(gltf, {UPPER_RUNS})
    parts.drop_unused(gltf)
    parts.glb.write(output, gltf, weld.compacted(gltf, binary))


if __name__ == '__main__':
    if '--' in sys.argv:
        build(*map(lambda path: Path(path).resolve(), sys.argv[sys.argv.index('--') + 1:]))
    elif len(sys.argv) == 5 and sys.argv[1] == '--apply':
        apply(*map(Path, sys.argv[2:]))
    else:
        sys.exit('Use Blender with -- input.glb donor.glb, or Python with --apply donor.glb input.glb output.glb.')
