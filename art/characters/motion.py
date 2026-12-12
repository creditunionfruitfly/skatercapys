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


def riding(dip=0, lean=0, spread=0, twist=0):
    """Bend the legs over planted shoes. Positive lean tips toward board right."""
    pose = {}
    pitch = turn(X, lean+dip*.14) @ turn(Y, twist)
    pivot = REST['Hips']
    shift = V((0, -dip, lean*2-dip*.32))
    pose['Hips'] = pivot+shift, turn(Y, twist*.35)
    for bone in ['Spine', 'Chest', 'Neck', 'Head']:
        p = pivot + shift + pitch @ (REST[bone]-pivot)
        pose[bone] = p, pitch if bone != 'Head' else turn(X, lean*.53) @ turn(Y, twist*.31)
    for s, side in [(-1, 'L'), (1, 'R')]:
        hip = pivot+shift+pose['Hips'][1] @ (REST['Thigh_'+side]-pivot)
        foot = REST['Foot_'+side]
        knee = V((-s*(168+dip*.35), 304-dip*.53, 38+dip*.50+lean*1.7))
        reach(pose, side, 'Thigh Shin Foot', [hip, knee, foot], ID)
        arm = 'Arm_'+side
        shoulder = pivot+shift+pitch @ (REST[arm]-pivot)
        pose[arm] = shoulder, pitch @ turn(Z, -s*spread)
        offset(pose, 'Forearm_'+side, rot=turn(X, -dip*.18))
    return pose


def blend(a, b, t):
    first, last = complete(a, PARENTS), complete(b, PARENTS)
    return {k: (first[k][0].lerp(last[k][0], t), first[k][1].slerp(last[k][1], t))
            for k in sorted(a.keys() | b.keys())}


def stances(rig):
    def clip(name, keys, speed=0):
        action(rig, 'spike.riding.'+name, keys, speed)
    rest, ready = riding(4, 0, 7), riding(20, 0, 16)
    clip('stance-idle', [(0, rest), (19, riding(13, -1, 9)), (43, rest)], 7)
    for direction, s in [('left', -1), ('right', 1)]:
        start = riding(28, s*15, 24, -9*s)
        clip('carve-'+direction, [(0, start), (14, riding(33, s*18, 31, -11*s)), (28, start)], 8)
    clip('crouch', [(0, rest), (7, riding(76, 0, 13)), (12, riding(108, 0, 4))])
    brake = riding(51, -13, 19, 9)
    clip('brake', [(0, brake), (9, riding(56, -15, 12, 11)), (18, brake)], 3)
    clip('switch', [(0, rest), (6, riding(45, 3, 25, -24)), (12, riding(12, 1, 17, -15))])
    nollie = riding(45, 1, 12, 17)
    offset(nollie, 'Chest', (38, -12, 0), turn(Z, -12))
    clip('nollie-stance', [(0, ready), (6, nollie), (14, nollie)])
    fakie = riding(16, -2, 13, -16)
    offset(fakie, 'Head', rot=turn(Y, -112))
    clip('fakie', [(0, fakie), (11, riding(20, -2, 22, -24)), (22, fakie)], 5)
    cycle = [(0, ready)]
    for frame, x, y, z in [(1, -175, 201, 85), (3, -123, 140, 220), (6, -163, 69, 190),
                           (7, -195, 69, 190), (8, -230, 69, 190), (9, -265, 69, 189),
                           (12, -230, 198, 144), (13, -196, 202, 81)]:
        pose = riding(54 if frame in (1, 12, 13) else 90, 8, 24, 18)
        reach(pose, 'R', 'Thigh Shin Foot', [(-114, 360, 31), (-140, 245 if y>100 else 209, 113), (x, y, z)],
              turn(Y, 88))
        cycle.append((frame, pose))
    clip('push', cycle+[(14, ready)], 6)
    # Tuck the pushing leg before pivoting the shoulders. Plant the front shoe by frame nine.
    low = quadruped()
    up = [(0, low)]
    for frame, t in [(3, .18), (6, .54), (9, .86)]:
        pose = blend(low, ready, t)
        for s, side in [(-1, 'L'), (1, 'R')]:
            offset(pose, 'Foot_'+side, (0, 31 if frame == 6 else 12, 0))
            offset(pose, 'Shin_'+side, (0, 23, 0))
            arm = pose['Arm_'+side][0]+V((-46*s, 0, 51*s))
            elbow = pose['Forearm_'+side][0]+V((-79*s, 33, 75*s))
            wrist, q = pose['Paw_'+side]
            reach(pose, side, 'Arm Forearm Paw', [arm, elbow, wrist+V((-101*s, 87*t, 88*s))], q)
        up.append((frame, pose))
    up.append((12, ready))
    action(rig, 'spike.quadruped.pop-up', up, 3)
    action(rig, 'spike.quadruped.sit-down', [(12-f, pose) for f, pose in reversed(up)])
    action(rig, 'spike.quadruped.pop-up-ollie', up[:3]+[(9, riding(42, 2, 34)), (12, riding(78, -3, 37))])


def export():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.render.fps = 30
    rig = armature()
    four_legs(rig)
    stances(rig)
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
