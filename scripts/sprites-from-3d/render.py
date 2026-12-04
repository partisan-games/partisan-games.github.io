"""Blender: a Mixamo soldier with a rifle between his hands, in a clip, rendered from the side with black lines.

Args after --: soldier.fbx picture.webp|- clip.fbx rifle.fbx out_prefix frames tall ground locomotion
A frame is 288x224, the soldier `tall` Blender units standing is 180 px, the ground at row 208, facing right.
"""
import bpy, sys, os, math
from mathutils import Vector

soldier, picture, clip, rifle_file, out, frames, tall, ground, locomotion = sys.argv[sys.argv.index('--') + 1:]
frames, tall, ground, locomotion = int(frames), float(tall), float(ground), locomotion == '1'
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def imported(path):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.fbx(filepath=path, automatic_bone_orientation=False)
    return [o for o in bpy.data.objects if o not in before]


body = imported(soldier)
arm = next(o for o in body if o.type == 'ARMATURE')
meshes = [o for o in body if o.type == 'MESH']
if picture != '-':
    image = bpy.data.images.load(picture)
    for o in meshes:
        for slot in o.material_slots:
            for node in slot.material.node_tree.nodes:
                if node.type == 'TEX_IMAGE':
                    node.image = image
for o in meshes:
    for slot in o.material_slots:
        bsdf = next((n for n in slot.material.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None)
        if bsdf:
            bsdf.inputs['Roughness'].default_value = .9
            bsdf.inputs['Specular IOR Level'].default_value = .1

anim = imported(clip)
source = next(o for o in anim if o.type == 'ARMATURE')
action = source.animation_data.action
start, end = map(int, action.frame_range)
# each bone takes the clip's bone's turn in the world, as three.js gives each bone the clip's turn whatever its rest
for b in arm.pose.bones:
    if b.name in source.pose.bones:
        c = b.constraints.new('COPY_ROTATION'); c.target = source; c.subtarget = b.name
        if b.name.endswith('Hips'):
            c = b.constraints.new('COPY_LOCATION'); c.target = source; c.subtarget = b.name
for o in anim:
    if o.type != 'ARMATURE':
        bpy.data.objects.remove(o)
bone = lambda name: next(b.name for b in arm.pose.bones if b.name.replace(':', '').endswith(name))

# the rifle: its grip between the right thumb and index, its barrel toward the left hand, upright
gun = imported(rifle_file)
gun_mesh = next(o for o in gun if o.type == 'MESH')
bpy.context.view_layer.update()
points = [gun_mesh.matrix_world @ v.co for v in gun_mesh.data.vertices]
lo = Vector([min(p[i] for p in points) for i in range(3)]); hi = Vector([max(p[i] for p in points) for i in range(3)])
size = hi - lo
order = sorted(range(3), key=lambda i: size[i])
barrel, height = order[2], order[1]
# the stock is the taller end; the grip is a fifth of the length from it, as weaponModels has it
def spread(near):
    end = [p for p in points if abs(p[barrel] - near) < size[barrel] * .15]
    return max(p[height] for p in end) - min(p[height] for p in end)
toward = 1 if spread(lo[barrel]) > spread(hi[barrel]) else -1
grip = (lo + hi) / 2
grip[barrel] = (lo if toward > 0 else hi)[barrel] + toward * .22 * size[barrel]
holder = bpy.data.objects.new('grip', None)
scene.collection.objects.link(holder)
for o in gun:
    if o.parent is None:
        o.parent = holder
        o.location -= grip
holder.scale = (1.04 / size[barrel],) * 3
for name, influence in (('RightHandThumb1', 1), ('RightHandIndex1', .5)):
    c = holder.constraints.new('COPY_LOCATION'); c.target = arm; c.subtarget = bone(name); c.influence = influence
track = holder.constraints.new('TRACK_TO'); track.target = arm; track.subtarget = bone('LeftHandIndex1')
track.track_axis = ('TRACK_' if toward > 0 else 'TRACK_NEGATIVE_') + 'XYZ'[barrel]
track.up_axis = 'UP_' + 'XYZ'[height]

# light and look
scene.render.engine = 'BLENDER_EEVEE_NEXT'
scene.render.film_transparent = True
world = bpy.data.worlds.new('w'); scene.world = world; world.use_nodes = True
world.node_tree.nodes['Background'].inputs[1].default_value = .6
sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); scene.collection.objects.link(sun)
sun.data.energy = 3.5; sun.rotation_euler = (math.radians(40), math.radians(-15), math.radians(-60))
scene.view_settings.view_transform = 'Standard'
scene.render.resolution_x, scene.render.resolution_y = 288, 224
# the black lines of the project's pixel art: outline, creases and the borders between parts
scene.render.use_freestyle = True
scene.render.filter_size = .5
scene.render.line_thickness_mode = 'ABSOLUTE'
scene.render.line_thickness = 1
fs = scene.view_layers[0].freestyle_settings
lineset = fs.linesets[0] if len(fs.linesets) else fs.linesets.new("lines")
if lineset.linestyle is None:
    lineset.linestyle = bpy.data.linestyles.new("ink")
lineset.select_silhouette = lineset.select_border = True
lineset.select_crease = False
lineset.select_external_contour = True
lineset.linestyle.color = (0, 0, 0)
lineset.linestyle.thickness = 1
scene.view_layers[0].freestyle_settings.crease_angle = math.radians(120)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); scene.collection.objects.link(cam); scene.camera = cam
cam.data.type = 'ORTHO'
ppu = 180 / tall
cam.data.ortho_scale = 288 / ppu
hips = bone('Hips')
scene.frame_set(start)
first = arm.matrix_world @ arm.pose.bones[hips].head
for i in range(frames):
    # a looping clip spreads its frames over its cycle; one that ends keeps its last pose as its last frame
    frame = start + round(i * (end - start) / (frames if locomotion else frames - 1))
    scene.frame_set(frame)
    h = arm.matrix_world @ arm.pose.bones[hips].head if locomotion else first
    cam.location = (h.x - 10, h.y, ground + (208 - 112) / ppu)
    cam.rotation_euler = (math.pi / 2, 0, -math.pi / 2)
    scene.render.filepath = f'{out}_{i}.png'
    bpy.ops.render.render(write_still=True)
