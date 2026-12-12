"""Blender Python 5.3, run from repository root. Model in game coordinates."""
import json
import math
from pathlib import Path
import bpy
from mathutils import Vector

rig = json.loads(Path('art/characters/rig/skeleton.json').read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
materials = {}


def point(x, y, z):
    return Vector((x, -z, y))


def color(hexcode):
    if hexcode not in materials:
        mat = bpy.data.materials.new(hexcode)
        mat.diffuse_color = [((int(hexcode[i:i+2], 16)/255 + .055)/1.055)**2.4 for i in (0, 2, 4)] + [1]
        mat.roughness = .8
        mat.use_nodes = True
        shader = mat.node_tree.nodes.get("Principled BSDF")
        shader.inputs["Base Color"].default_value = mat.diffuse_color
        shader.inputs["Roughness"].default_value = .8
        materials[hexcode] = mat
    return materials[hexcode]


def part(obj, paint):
    obj.data.materials.append(color(paint))
    parts.append(obj)


def box(center, size, paint):
    bpy.ops.mesh.primitive_cube_add(size=1, location=point(*center))
    obj = bpy.context.object
    obj.scale = abs(size[0]), abs(size[2]), abs(size[1])
    part(obj, paint)


def tube(a, b, r, paint):
    v = point(*b) - point(*a)
    bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=r, depth=v.length, location=point(*a)+v/2)
    obj = bpy.context.object
    obj.rotation_euler = v.to_track_quat('Z', 'Y').to_euler()
    part(obj, paint)


def finish(name):
    bpy.ops.object.select_all(action='DESELECT')
    for obj in parts:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    obj = bpy.context.object
    obj.name = name
    print(name, sum(len(face.vertices)-2 for face in obj.data.polygons), 'triangles')
    parts.clear()


parts = []
deck = rig['board']
box((0, deck['top']-.009, 0), (deck['length'], .018, deck['width']), 'B48F6B')
box((0, deck['top']-.003, 0), (deck['length']-.016, .008, deck['width']-.01), '2F2E2B')
for x in (.27, -.27):
    box((x, .061, 0), (.04, .06, .204), 'ABA8A5')
for x, _, z in deck['probes']:
    tube((x, .037, z-.021), (x, .037, z+.021), deck['wheelRadius'], 'BE564C')
finish('Board')

for pose, shape in rig['capsules'].items():
    low = pose == 'Quadruped'
    # The proxy tapers to allow room for shoes within the collision envelope.
    a, b = (Vector(shape[key]) for key in ('start', 'end'))
    a.y += .035 if low else .11
    b.y += .035 if low else .04
    length = (b-a).length
    axis = (b-a).normalized()
    center = (a+b)/2
    r = .226 if low else .26
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=r)
    obj = bpy.context.object
    for v in obj.data.vertices:
        v.co.z += length/2 if v.co.z >= 0 else -length/2
    obj.rotation_euler = point(*axis).to_track_quat('Z', 'Y').to_euler()
    obj.location = point(*center)
    for paint in ('2F2E2B', '4D463F', 'E7D8C0', 'C99A6A'):
        obj.data.materials.append(color(paint))
    for face in obj.data.polygons:
        h = face.center.z
        face.material_index = 0 if h < -.15 else 1 if h < .12 else 2 if h < .20 else 3
    parts.append(obj)
    # Forward marker and two balanced forearms make the turning direction legible.
    x, y = (.47, .43) if low else (.24, .88)
    box((x, y, 0), (.052, .06, .17), '4F3D35')
    for side in (-1, 1):
        if not low:
            tube((0, .71, side*.20), (.08, .645, side*.38), .047, '966747')
        box((x-.03, y+.072, side*.104), (.035, .043, .047), '2B211D')
    for bone, (x, y, z) in rig['contacts'][pose].items():
        if bone.startswith('Paw'):
            tube((x, y, z), (x-.042, .282, z), .044, '966747')
        else:
            tube((x, y+.066, z), (x*.59, .34, z*.63), .059, '2F2E2B')
            size = (.165, .022, .083) if low else (.093, .022, .175)
            box((x, y+.011, z), size, 'E7D8C0')
            box((x, y+.049, z), (size[0]-.008, .059, size[2]-.008), '2D2723')
    finish(pose)

out = 'public/assets/art/characters/capsule.glb'
bpy.ops.export_scene.gltf(filepath=str(Path(out).absolute()), export_format='GLB',
                          export_yup=True, export_animations=False)
