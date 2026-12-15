"""Refit the Panzer IV H belts to the wheels in its exported model.

Build a track-only GLB with Blender, compress it with glb-draco.mjs, then apply it to
each existing paint variant with --apply. Only the track geometry and pitch are replaced.
"""
import importlib.util
import math
import sys
from pathlib import Path


TRACKS = ('track-left', 'track-right')
DRACO = 'KHR_draco_mesh_compression'


def load_script(name):
    path = Path(__file__).with_name(f'{name}.py')
    spec = importlib.util.spec_from_file_location(name, path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def build(source, output):
    import bpy
    from mathutils import Matrix, Vector

    belts = load_script('glb-belts')
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(source))

    def points(obj):
        return [obj.matrix_world @ vertex.co for vertex in obj.data.vertices]

    ends = points(bpy.data.objects['Object_3'])
    rollers = points(bpy.data.objects['Object_4'])
    middle = bpy.data.objects[TRACKS[0]].matrix_world.translation.x
    height = max(point.z for point in ends)
    thickness = belts.THICK * height
    clearance = .035
    # The tread's inner face passes the teeth and is tangent to the running and return wheels.
    radius = thickness + clearance
    offsets = [(radius * math.cos(angle * math.tau / 24), radius * math.sin(angle * math.tau / 24))
               for angle in range(24)]
    profiles = {}
    for name in TRACKS:
        track = points(bpy.data.objects[name])
        lo, hi = min(p.x for p in track), max(p.x for p in track)
        wheel_points = [(p.y, p.z) for p in ends if lo <= p.x <= hi and (p.y < 135.55 or p.y > 152.05) and p.z < 5]
        wheel_points += [(p.y, p.z) for p in rollers if lo <= p.x <= hi]
        envelope = belts.convex(wheel_points)
        outline = belts.convex([(round(p.x + dy, 4), round(p.y + dz, 4)) for p in envelope for dy, dz in offsets])
        ring = belts.thinned(outline, .055)
        measured = min(belts.distance(ring, point) for point in envelope)
        if measured < thickness or not all(belts.inside(ring, point) for point in envelope):
            raise ValueError(f'{name}: a wheel crosses the inner face of its belt')
        profiles[name] = (ring, (middle - hi, middle - lo))
        print(f'{name}: {len(ring)} profile points, minimum clearance {measured - thickness:.3f}')

    for obj in list(bpy.context.scene.objects):
        bpy.data.objects.remove(obj, do_unlink=True)
    frame = Matrix.Translation(Vector((middle, 0, 0)))
    material = belts.belt_material()
    for name, (ring, across) in profiles.items():
        belts.band(name, frame, ring, across, belts.LINKS['panzer-iv-h'], material, height)
    bpy.ops.export_scene.gltf(filepath=str(output), export_format='GLB', export_yup=True, export_extras=True)


def apply(patch, source, output):
    glb = load_script('paint-vehicles')
    patch_gltf, patch_binary = glb.read_glb(patch.read_bytes())
    gltf, binary = glb.read_glb(source.read_bytes())
    binary = bytearray(binary)
    for name in TRACKS:
        node = next(node for node in gltf['nodes'] if node.get('name') == name)
        new_node = next(node for node in patch_gltf['nodes'] if node.get('name') == name)
        if any(node.get(key) != new_node.get(key) for key in ('translation', 'rotation', 'scale')):
            raise ValueError(f'{name}: track transforms differ')
        part, = gltf['meshes'][node['mesh']]['primitives']
        new_part, = patch_gltf['meshes'][new_node['mesh']]['primitives']
        if part['attributes'].keys() != new_part['attributes'].keys():
            raise ValueError(f'{name}: track vertex attributes differ')

        old_draco = part['extensions'][DRACO]
        new_draco = new_part['extensions'][DRACO]
        view = patch_gltf['bufferViews'][new_draco['bufferView']]
        offset = view.get('byteOffset', 0)
        binary.extend(b'\0' * (-len(binary) % 4))
        gltf['bufferViews'][old_draco['bufferView']] = {**view, 'byteOffset': len(binary)}
        binary.extend(patch_binary[offset:offset + view['byteLength']])
        old_draco['attributes'] = new_draco['attributes']
        for attribute, index in part['attributes'].items():
            gltf['accessors'][index] = patch_gltf['accessors'][new_part['attributes'][attribute]]
        gltf['accessors'][part['indices']] = patch_gltf['accessors'][new_part['indices']]
        node['extras']['linkPitch'] = new_node['extras']['linkPitch']
    gltf['buffers'][0]['byteLength'] = len(binary)
    glb.write_glb(output, gltf, bytes(binary))


if __name__ == '__main__':
    if '--' in sys.argv:
        build(*map(lambda arg: Path(arg).resolve(), sys.argv[sys.argv.index('--') + 1:]))
    elif len(sys.argv) == 5 and sys.argv[1] == '--apply':
        apply(*map(Path, sys.argv[2:]))
    else:
        sys.exit('Use Blender with -- input.glb tracks.glb, or Python with --apply tracks.glb input.glb output.glb.')
