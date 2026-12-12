"""Rest joints and absolute pose targets in game coordinates, in millimeters."""
from spike import HEAD, ID, LOOK, RIDE, STRANDS, Q, V, radians

REST = {
    'Root': V(), 'Board': V((0, 98, 0)), 'Truck_F': V((270, 37, 0)), 'Truck_B': V((-270, 37, 0)),
    'Hips': V((0, 460, 0)), 'Spine': V((0, 548, 8)), 'Chest': V((0, 667, 14)),
    'Neck': V((0, 746, 28)), 'Head': HEAD, 'Jaw': HEAD+LOOK @ V((91, -68, 0)),
    'BeltPin': V((-175, 452, 98)), 'PocketPin': V((-184, 437, -94))
}
for chain, points in STRANDS.items():
    for i, p in enumerate(points):
        REST[f'{chain}_{i+1}'] = HEAD + LOOK @ V(p)
for s, side in [(-1, 'L'), (1, 'R')]:
    REST['Ear_'+side] = HEAD + LOOK @ V((-50, 98, 121*s))
    REST['Lid_'+side] = HEAD + LOOK @ V((104, 30, 117*s))
    for name, p in zip(['Arm', 'Forearm', 'Paw', 'Thigh', 'Shin', 'Foot'],
                       [(12, 674, 177), (31, 564, 295), (65, 476, 338),
                        (-16, 438, 98), (38, 304, 168), (-20, 174, 190)]):
        REST[name+'_'+side] = RIDE @ V((p[0], p[1], s*p[2]))


def reach(pose, side, names, targets, tip):
    bones = [name+'_'+side for name in names.split()]
    for a, b, x, y in zip(bones, bones[1:], targets, targets[1:]):
        direction = REST[b] - REST[a]
        pose[a] = V(x), direction.rotation_difference(V(y)-V(x))
    pose[bones[-1]] = V(targets[-1]), tip


def push():
    down = Q((0, 0, 1), radians(-90)) @ RIDE.inverted()
    pose = {'Hips': (V((-178, 378, 0)), down), 'Spine': (V((-39, 383, 0)), down),
            'Chest': (V((93, 386, 0)), down), 'Neck': (V((175, 410, 0)), down),
            'Head': (V((295, 476, 0)), LOOK.inverted())}
    for s, side in [(-1, 'L'), (1, 'R')]:
        reach(pose, side, 'Arm Forearm Paw', [(114, 365, 119*s), (192, 263, 113*s),
                                             (253, 179, 66*s)], RIDE.inverted())
        knee = (-98, 270, -89) if s < 0 else (-315, 211, 181)
        shoe = (-210, 174, -61) if s < 0 else (-400, 69, 200)
        reach(pose, side, 'Thigh Shin Foot', [(-181, 358, 100*s), knee, shoe], RIDE.inverted())
    return pose


def complete(pose, parents):
    state = {}
    for name, parent in parents.items():
        if name in pose:
            state[name] = pose[name]
        elif parent is None:
            state[name] = V(), ID
        else:
            p, q = state[parent]
            state[name] = p + q @ (REST[name]-REST[parent]), q
    return state
