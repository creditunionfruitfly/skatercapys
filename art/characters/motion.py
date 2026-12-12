"""In-place Blender actions at 30 fps. Run python -B art/characters/motion.py."""
import bpy
import json
import struct
from spike import Q, V, ID, radians, RIDE
from rig import OUT, PARENTS, armature
from stance import REST, complete, push, reach

SPEED = {}
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)


def turn(axis, angle):
    return Q(axis, radians(angle))


def offset(pose, bone, xyz=(0, 0, 0), rot=ID):
    p, q = complete(pose, PARENTS)[bone]
    pose[bone] = p+V(xyz), rot @ q


def action(rig, name, keys, speed=0, only=None):
    """Store parent-relative channels. Board, accessories and body stay independent."""
    act = bpy.data.actions.new(name)
    act.use_fake_user = True
    SPEED[name] = speed
    rig.animation_data_create().action = act
    old = {}
    for frame, pose in keys:
        state = complete(pose, PARENTS)
        for bone in only or sorted(set().union(*(p for _, p in keys))):
            p, q = state[bone]
            parent = PARENTS[bone]
            origin, basis = state[parent]
            joint = rig.pose.bones[bone]
            relative = basis.inverted() @ q
            if bone in old:
                relative.make_compatible(old[bone])
            old[bone] = relative
            joint.location = (basis.inverted() @ (p-origin) - (REST[bone]-REST[parent]))/1000
            joint.rotation_quaternion = relative
            joint.keyframe_insert('location', frame=frame)
            joint.keyframe_insert('rotation_quaternion', frame=frame)
    rig.animation_data.action = None


def quadruped(leg=(-244, 174, 57), knee=(-145, 275, 101), nod=0, lean=0):
    pose = push()
    reach(pose, 'R', 'Thigh Shin Foot', [(-181, 358, 100), knee, leg], RIDE.inverted())
    offset(pose, 'Head', (0, nod, 0), turn(Z, nod*.35) @ turn(Y, -lean*.6))
    offset(pose, 'Chest', (0, nod*.42, lean*.45), turn(X, lean*.45))
    offset(pose, 'Hips', (0, nod*.23, lean*.25))
    return pose


def four_legs(rig):
    def clip(name, keys, speed=0):
        action(rig, 'spike.quadruped.'+name, keys, speed)
    calm = quadruped()
    chew = quadruped(nod=-6)
    offset(chew, 'Jaw', (0, -6, 0), turn(Z, -4))
    flick = quadruped(nod=6)
    offset(flick, 'Ear_R', rot=turn(X, 17))
    clip('idle', [(0, calm), (15, chew), (23, calm), (32, chew), (46, flick), (52, calm), (72, calm)])
    clip('coast', [(0, calm), (11, quadruped(nod=-4)), (23, calm)], 4)
    for side, lean in [('left', -27), ('right', 27)]:
        pose = quadruped(nod=-12, lean=lean)
        clip('turn-'+side, [(0, pose), (12, quadruped(nod=-5, lean=lean)), (24, pose)], 4)
    plant = quadruped((-200, 69, 196), (-140, 213, 173), -11)
    sweep = quadruped((-311, 69, 196), (-204, 211, 184), -16)
    lift = quadruped((-370, 130, 189), (-278, 252, 162), 8)
    recover = quadruped((-237, 171, 193), (-134, 254, 146), 6)
    clip('push', [(0, plant), (3, sweep), (6, push()), (9, lift), (12, recover), (14, plant)], 2)
    clip('brake', [(0, sweep), (8, quadruped((-300, 69, 196), (-200, 211, 184), -8)), (16, sweep)], 1)


def export():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.render.fps = 30
    rig = armature()
    four_legs(rig)
    out = OUT/'motion.glb'
    bpy.ops.export_scene.gltf(filepath=str(out.absolute()), export_format='GLB',
                              export_yup=True, export_force_sampling=False,
                              export_animations=True, export_optimize_animation_size=False)
    # Blender doesn't write custom action properties to animation extras.
    data = out.read_bytes()
    size = struct.unpack_from('<I', data, 12)[0]
    gltf = json.loads(data[20:20+size])
    tail = data[20+size:]
    assert set(SPEED) == {clip['name'] for clip in gltf['animations']}
    for clip in gltf['animations']:
        clip['extras'] = {'authoredSpeed': SPEED[clip['name']]}
    raw = json.dumps(gltf, separators=(',', ':')).encode()
    raw += b' ' * (-len(raw) % 4)
    out.write_bytes(data[:8] + struct.pack('<II4s', 20+len(raw)+len(tail), len(raw), b'JSON') + raw + tail)


if __name__ == '__main__':
    export()
