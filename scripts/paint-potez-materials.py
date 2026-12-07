"""Assign materials to the Potez 25 tyres, fixed guns, propeller and wing tips.

blender -b --factory-startup -P scripts/paint-potez-materials.py -- assets/models/aircraft/potez-25/model.glb

The STL-derived wheels, fixed machine guns and wing tips are part of the Draco-compressed hull mesh. This assigns
materials to their existing surfaces; it does not add, remove, or move geometry. The rubber, gun and yellow palettes
match RUBBER, BLACK and POTEZ_25_YELLOW in scripts/paint-vehicles.py.
"""
import math
import os
import sys
from pathlib import Path

import bpy
from mathutils import Vector


RUBBER = (.12, .12, .11)  # sRGB; same as scripts/paint-vehicles.py
BLACK = (.06, .06, .06)  # sRGB; same as scripts/paint-vehicles.py
YELLOW = (.9, .74, .2)  # sRGB; the reference model's yellow wing tips
WHEEL_CENTRE_YZ = (-97.5, 15.3)
MIN_RADIUS, TREAD_RADIUS = 9.5, 11.5
MIN_AXLE_DISTANCE, MAX_AXLE_DISTANCE = 25, 41
GUN_X_CENTRE = 10.15
UPPER_TIP_START_X, LOWER_TIP_START_X = 230, 155


def linear(value):
    """Convert an sRGB channel to the linear value stored by glTF."""
    return value / 12.92 if value <= .04045 else ((value + .055) / 1.055) ** 2.4


def from_afar(value):
    """Lighten a paint slightly for the scale of this model."""
    return value + .07 * (1 - value)


def material_colour(material, colour):
    material.diffuse_color = (*colour, 1)
    material.use_nodes = True
    shader = material.node_tree.nodes.get('Principled BSDF')
    if shader is None:
        raise RuntimeError(f'{material.name} has no Principled BSDF node')
    shader.inputs['Base Color'].default_value = (*colour, 1)
    shader.inputs['Metallic'].default_value = 0
    shader.inputs['Roughness'].default_value = .85


def paint(path):
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)
    bpy.ops.import_scene.gltf(filepath=str(path))

    hull = next((obj for obj in bpy.context.scene.objects if obj.type == 'MESH' and obj.name == 'hull'), None)
    if hull is None:
        raise RuntimeError(f'{path} has no hull mesh')

    materials = {material.name: material for material in hull.data.materials}
    paint_material = materials.get('paint')
    if paint_material is None:
        raise RuntimeError(f'{path} has no paint material')
    tyre_material = materials.get('tyre') or bpy.data.materials.new('tyre')
    rubber = tuple(linear(channel) for channel in RUBBER)
    material_colour(tyre_material, rubber)
    gun_material = materials.get('gun') or bpy.data.materials.new('gun')
    black = tuple(linear(channel) for channel in BLACK)
    material_colour(gun_material, black)
    tip_material = materials.get('wingtip') or bpy.data.materials.new('wingtip')
    yellow = tuple(linear(from_afar(channel)) for channel in YELLOW)
    material_colour(tip_material, yellow)

    hull.data.materials.clear()
    hull.data.materials.append(paint_material)
    hull.data.materials.append(tyre_material)
    hull.data.materials.append(gun_material)
    hull.data.materials.append(tip_material)
    counts = {-1: 0, 1: 0}
    tips = {-1: {'upper': 0, 'lower': 0}, 1: {'upper': 0, 'lower': 0}}
    centre_y, centre_z = WHEEL_CENTRE_YZ

    for face in hull.data.polygons:
        face.material_index = 0
        points = [hull.matrix_world @ hull.data.vertices[index].co for index in face.vertices]
        radii = [math.hypot(point.y - centre_y, point.z - centre_z) for point in points]
        axle_distances = [abs(point.x) for point in points]
        if (min(radii) > MIN_RADIUS and max(radii) > TREAD_RADIUS and
                min(axle_distances) > MIN_AXLE_DISTANCE and max(axle_distances) < MAX_AXLE_DISTANCE):
            face.material_index = 1
            counts[1 if sum(point.x for point in points) > 0 else -1] += 1
        side = 1 if sum(point.x for point in points) > 0 else -1
        upper_tip = (min(abs(point.x) for point in points) > UPPER_TIP_START_X and
                     all(118 < point.z < 141 and -135 < point.y < -35 for point in points))
        lower_tip = (min(abs(point.x) for point in points) > LOWER_TIP_START_X and
                     all(43 < point.z < 60 and -135 < point.y < -35 for point in points))
        if upper_tip or lower_tip:
            face.material_index = 3
            tips[side]['upper' if upper_tip else 'lower'] += 1

    if min(counts.values()) < 100:
        raise RuntimeError(f'Expected both wheel tyres; matched {counts}')
    if any(tips[side][wing] < 5 for side in (-1, 1) for wing in ('upper', 'lower')):
        raise RuntimeError(f'Expected yellow tips on all four wing ends; matched {tips}')

    # These two small, disconnected assemblies sit above the forward fuselage. Match the existing mesh components
    # rather than a broad box so neighbouring cooling louvres and fittings stay in the airframe colour.
    adjacency = [[] for _ in hull.data.vertices]
    for edge in hull.data.edges:
        left, right = edge.vertices
        adjacency[left].append(right)
        adjacency[right].append(left)
    component_of = [-1] * len(adjacency)
    components = []
    for start in range(len(adjacency)):
        if component_of[start] != -1:
            continue
        component = len(components)
        component_of[start] = component
        stack, vertices = [start], []
        while stack:
            index = stack.pop()
            vertices.append(index)
            for neighbour in adjacency[index]:
                if component_of[neighbour] == -1:
                    component_of[neighbour] = component
                    stack.append(neighbour)
        points = [hull.matrix_world @ hull.data.vertices[index].co for index in vertices]
        bounds = [(min(point[axis] for point in points), max(point[axis] for point in points)) for axis in range(3)]
        components.append((bounds, component))

    gun_components = set()
    for bounds, component in components:
        sizes = [high - low for low, high in bounds]
        centres = [(low + high) / 2 for low, high in bounds]
        if (abs(abs(centres[0]) - GUN_X_CENTRE) < 1.2 and -153 < centres[1] < -137 and 94 < centres[2] < 100
                and sizes[0] < 4 and sizes[1] < 16 and sizes[2] < 4):
            gun_components.add(component)

    gun_counts = {-1: 0, 1: 0}
    for face in hull.data.polygons:
        component = component_of[face.vertices[0]]
        if component in gun_components:
            face.material_index = 2
            centre_x = sum((hull.matrix_world @ hull.data.vertices[index].co).x for index in face.vertices)
            gun_counts[1 if centre_x > 0 else -1] += 1

    if min(gun_counts.values()) < 5:
        raise RuntimeError(f'Expected both fixed machine guns; matched {gun_counts}')

    propeller = next((obj for obj in bpy.context.scene.objects if obj.type == 'MESH' and obj.name == 'Propeller_1'), None)
    if propeller is None:
        raise RuntimeError(f'{path} has no Propeller_1 mesh')
    propeller_material = bpy.data.materials.get('propeller') or bpy.data.materials.new('propeller')
    material_colour(propeller_material, black)
    propeller.data.materials.clear()
    propeller.data.materials.append(propeller_material)

    temporary = path.with_name(f'{path.stem}.working.glb')
    try:
        bpy.ops.export_scene.gltf(
            filepath=str(temporary),
            export_format='GLB',
            export_draco_mesh_compression_enable=True,
            export_draco_position_quantization=16,
            export_draco_normal_quantization=12,
            export_draco_color_quantization=10,
            export_draco_generic_quantization=16,
        )
        os.replace(temporary, path)
    finally:
        temporary.unlink(missing_ok=True)

    print(f'{path}: rubber tyres {counts}; fixed machine guns {gun_counts}; yellow wing tips {tips}')


arguments = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
if len(arguments) != 1:
    raise SystemExit('pass the Potez GLB path after --')
paint(Path(arguments[0]).resolve())
