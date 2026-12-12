"""Build both weighted LODs with Blender 5.3.1. Run python -B art/characters/rig.py."""
import json
from pathlib import Path
import bpy
import spike
from spike import V, build, game
from stance import REST

PARENTS = json.loads(Path('art/characters/rig/skeleton.json').read_text())['parents']
OUT = Path('public/assets/art/characters')


def armature():
    assert REST.keys() == PARENTS.keys()
    data = bpy.data.armatures.new('Spike')
    rig = bpy.data.objects.new('Spike', data)
    bpy.context.scene.collection.objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode='EDIT')
    for name, parent in PARENTS.items():
        b = data.edit_bones.new(name)
        b.head = game(REST[name])
        b.tail = b.head + V((0, 0, .03))
        b.roll = 0
        if parent:
            b.parent = data.edit_bones[parent]
    bpy.ops.object.mode_set(mode='OBJECT')
    return rig


def export(lod):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    spike.low = bool(lod)
    rig = armature()
    parts = build()
    for part in parts:
        part.parent = rig
        part.modifiers.new('Skin', 'ARMATURE').object = rig
        for v in part.data.vertices:
            assert abs(sum(g.weight for g in v.groups)-1) < 1e-5
            assert all(part.vertex_groups[g.group].name in PARENTS for g in v.groups)
        if part.name == 'Hair_EmoSwoop_SM':
            flutter = part.data.attributes.new('_FLUTTER', 'FLOAT', 'POINT')
            for v in part.data.vertices:
                label = part.vertex_groups[v.groups[0].group].name
                flutter.data[v.index].value = {'3': .4, '4': 1}.get(label[-1], 0)
    total = sum(len(p.vertices)-2 for part in parts for p in part.data.polygons)
    print('LOD', lod, total, 'triangles')
    bpy.ops.export_scene.gltf(filepath=str((OUT/f'spike_lod{lod}.glb').absolute()),
                              export_format='GLB', export_yup=True, export_animations=False,
                              export_attributes=True, export_vertex_color='ACTIVE',
                              export_meshopt_compression_enable=True)


if __name__ == '__main__':
    export(0)
    export(1)
