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


def action(rig, name, keys, speed=0, only=None, rotations=False):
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
            if not rotations:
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


def slide():
    pose = quadruped()
    for bone, y in [('Hips', 143), ('Spine', 139), ('Chest', 145), ('Neck', 169), ('Head', 173)]:
        p, q = pose[bone]
        pose[bone] = V((p.x, y, 0)), q
    offset(pose, 'Head', rot=turn(Z, -12) @ turn(Y, -19))
    for s, side in [(-1, 'L'), (1, 'R')]:
        reach(pose, side, 'Thigh Shin Foot', [(-165, 140, 97*s), (-303, 109, 129*s),
              (-431, 84, 169*s)], turn(Z, -15) @ turn(Y, -84))
        reach(pose, side, 'Arm Forearm Paw', [(105, 132, 133*s), (213, 62, 221*s),
              (311, 34, 229*s)], turn(Z, 85) @ RIDE.inverted())
    return pose


def falls(rig):
    flat = slide()
    for name, roll, pitch, yaw in [('forward-faceplant', 0, -40, 12), ('backward-slam', 9, 65, 60),
                                    ('side-fall', 54, -4, -15), ('rail-straddle', -31, -17, 25),
                                    ('water-splash', -48, -27, -36), ('piranha-nibble', 20, 33, -49)]:
        start = riding(23, 0, 21)
        spin = turn(X, roll) @ turn(Y, yaw) @ turn(Z, pitch)
        thrown = riding(55, 0, 62)
        for k, (p, q) in thrown.items():
            thrown[k] = REST['Hips']+V((0, 116, 0))+spin @ (p-REST['Hips']), spin @ q
        down = blend(thrown, flat, .69)
        action(rig, 'spike.bail.'+name, [(0, start), (4, thrown), (8, down), (11, flat)])
    impact = flat.copy()
    offset(impact, 'Head', (0, 11, 0), turn(Y, -8))
    offset(impact, 'Foot_R', (13, 41, 0), turn(Z, 6))
    action(rig, 'spike.bail.slide', [(0, flat), (6, impact), (12, flat)], 4)
    stand = quadruped()
    recover = stand.copy()
    for bone in recover:
        offset(recover, bone, (0, -105, 0))
    shake = [(0, flat)]
    for frame, degrees in [(4, -24), (7, 31), (10, -34), (13, 28), (16, -15), (18, 0)]:
        pose = recover.copy()
        offset(pose, 'Head', (0, abs(degrees)*.45, 0), turn(X, degrees) @ turn(Y, degrees*.6))
        offset(pose, 'Chest', rot=turn(X, degrees*.32))
        shake.append((frame, pose))
    action(rig, 'spike.recovery.shake-off', shake)
    hop = blend(recover, stand, .8)
    for bone in hop:
        offset(hop, bone, (0, 106, 0))
    action(rig, 'spike.recovery.remount', [(0, recover), (6, hop), (11, stand), (14, stand)])


def gestures(rig):
    def overlay(name, bone, keys):
        poses = [(f, {bone: (REST[bone], rotation)}) for f, rotation in keys]
        action(rig, 'spike.recovery.'+name, poses, rotations=True)
    overlay('head-flick', 'Head', [(0, ID), (3, turn(Z, -17)), (6, turn(Y, -34) @ turn(Z, 29)),
                                    (10, turn(Y, 8)), (15, ID)])
    overlay('idle-hair-swoop', 'Head', [(0, ID), (8, turn(X, 16)), (14, turn(X, -8)), (23, ID)])
    overlay('ear-flick', 'Ear_R', [(0, ID), (2, turn(X, 29)), (5, turn(X, -10)), (8, ID)])
    # Retract both corneas behind the brow. The eye highlight shares each lid's skin.
    blink = {}
    for frame, depth in [(0, 0), (3, 32), (6, 32), (10, 0)]:
        blink[frame] = {'Lid_'+side: (REST['Lid_'+side]+V((-depth, 0, -depth*s)), ID)
                        for s, side in [(-1, 'L'), (1, 'R')]}
    action(rig, 'spike.recovery.blink', list(blink.items()))
    ready = riding()
    action(rig, 'spike.recovery.celebrate', [(0, ready), (7, riding(61)), (15, riding(0, 0, 118)),
                                             (22, riding(12, -3, 111)), (31, ready)])
    action(rig, 'spike.recovery.taunt', [(0, ready), (9, riding(13, 18, 50, 26)),
                                        (17, riding(18, -11, 67, -18)), (29, ready)])


def export():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.render.fps = 30
    rig = armature()
    four_legs(rig)
    stances(rig)
    falls(rig)
    gestures(rig)
    from trick_motion import air, holds, transitions
    air(rig)
    holds(rig)
    transitions(rig)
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
    from motion import export as render
    render()
