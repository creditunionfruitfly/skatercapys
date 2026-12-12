"""Paired skate actions, keyed in place at 30 fps in Blender."""
import json
from math import pi, sin
from pathlib import Path
from motion import X, Y, Z, V, ID, REST, turn, offset, reach, action, riding

TRICKS = json.loads(Path('data/tricks.json').read_text())['tricks']
PIVOT = REST['Board']


def pair(rig, trick, keys, suffix=''):
    """Splitting the channels keeps a single timing source for character and board."""
    body, deck = [], []
    for frame, pose, transform in keys:
        body.append((frame, pose))
        deck.append((frame, {'Board': transform}))
    action(rig, trick['spikeClip']+suffix, body)
    action(rig, trick['boardClip']+suffix, deck)


def transform(pose, rotation, delta=V(), center=PIVOT):
    return {bone: (center+delta+rotation @ (pos-center), rotation @ q)
            for bone, (pos, q) in pose.items()}


def tuck(depth=1, toe=0, roll=0, extension=0):
    """Lift each shoe away from the grip and draw both knees out over the edge."""
    pose = riding(35+depth*30, roll, 26+depth*22, -toe*10)
    for s, side in [(-1, 'L'), (1, 'R')]:
        ankle = REST['Foot_'+side]+V((-s*extension, (116+s*toe*24)*depth, s*toe*depth*57))
        knee = (-s*(177+depth*69), 289+48*depth, 60+59*depth)
        reach(pose, side, 'Thigh Shin Foot', [pose['Thigh_'+side][0], knee, ankle],
              turn(Z, -s*depth*8) @ turn(X, -toe*depth*14))
    return pose


def air(rig):
    def clip(name, keys):
        action(rig, 'spike.air.'+name, keys)
    for sign, direction in [(-1, 'left'), (1, 'right')]:
        for family, verb, axis in [('air', 'spin', Y), ('grind', 'lean', X)]:
            keys = []
            for frame, angle in [(0, 17), (7, 29), (14, 17)]:
                rot = turn(axis, angle*sign)
                keys.append((frame, {'Chest': (REST['Chest'], rot), 'Spine': (REST['Spine'], turn(axis, angle*sign*.4))}))
            action(rig, f'spike.{family}.{verb}-{direction}', keys, rotations=True)
        # The board stays beneath both soles throughout the pop.
        launch = turn(Z, sign*14)
        lift = transform(riding(91, 0, 24, -sign*12), launch, V((0, 34, 0)))
        lift['Board'] = PIVOT+V((0, 34, 0)), launch
        first, last = riding(79, 0, 14), riding(42, 0, 24)
        first['Board'] = last['Board'] = PIVOT, ID
        clip('ollie' if sign > 0 else 'nollie', [(0, first), (4, lift), (9, last)])
    clip('air-idle', [(0, riding(42, 0, 24)), (10, riding(47, -3, 25)), (20, riding(42, 0, 24))])
    for label, dip, lean in [('clean', 53, 2), ('heavy', 110, 8), ('sketchy', 78, -17)]:
        impact = riding(dip, lean, 6, lean*.6)
        rebound = riding(dip*.45, -lean*.68, 14)
        if label == 'sketchy':
            for bone, sign in [('Arm_L', 1), ('Arm_R', -1)]:
                offset(impact, bone, rot=turn(Z, sign*90))
                offset(rebound, bone, rot=turn(X, sign*82))
        if label == 'heavy':
            offset(impact, 'Head', (0, -24, 0), turn(Z, -18))
        clip('land-'+label, [(0, riding(42, 0, 24)), (3, impact), (6, rebound), (8, riding(8, 0, 9))])


def flip(rig, trick):
    label = trick['id']
    count = 3 if label.startswith('triple') else 2 if label.startswith('double') else 1
    toe = -1 if 'heel' in label else 1
    keys = []
    for f in range(13):
        t = f/12
        arc = sin(t*pi)
        # Commit the edge kick before the first full rotation and catch on the way down.
        body = tuck(arc, toe, toe*arc*5, arc*(20+count*8))
        alpha = 360*count*t
        board = PIVOT+V((0, 22*arc, 0))
        q = turn(X, toe*alpha)
        if 'varial' in label:
            q = turn(Y, -180*count*t) @ q
            offset(body, 'Head', rot=turn(Y, -13*arc))
        elif 'shove' in label:
            q = turn(Y, 180*count*t)
            offset(body, 'Arm_L', rot=turn(X, -38*arc))
        elif 'impossible' in label:
            q = turn(Z, -alpha)
            board += V((-150*arc, 34*arc, -225*arc))
            offset(body, 'Arm_R', rot=turn(X, 41*arc))
        keys.append((f, body, (board, q)))
    pair(rig, trick, keys)


def contact(label, sway):
    """Return a skater, deck and rail lock sharing the same pivot."""
    # Nose pitch, rail angle, edge cant, crouch, counter-rotation, contact X.
    pitch, yaw, edge, dip, twist, anchor = {
        '50-50': (0, 0, 0, 37, 0, 0), '5-0': (13, 0, 0, 48, -9, -270),
        'nosegrind': (-13, 0, 0, 44, 17, 270), 'crooked': (-11, -28, 7, 55, 26, 270),
        'feeble': (-9, 23, -12, 51, -24, -270), 'smith': (-8, -23, 13, 49, 22, -270),
        'boardslide': (0, 90, 2, 51, -36, 0), 'lipslide': (0, -90, -3, 54, 38, 0),
        'rock-to-fakie': (-7, 0, -4, 68, 9, 0), 'axle-stall': (0, 90, 0, 35, -28, 0),
        'nose-stall': (-39, 0, 0, 71, -8, 270), 'disaster': (9, 180, 1, 65, 15, 0),
        'blunt-stall': (66, 0, -5, 85, -23, -270),
        'manual': (14, 0, 0, 31, -12, -270), 'nose-manual': (-14, 0, 0, 34, 11, 270),
    }[label]
    pose = riding(dip+sway*3, edge*.35, 33+sway*4, twist)
    offset(pose, 'Head', rot=turn(Y, -yaw*.56))
    q = turn(Y, yaw) @ turn(X, edge) @ turn(Z, pitch+sway*1.2)
    center = V((anchor, 37, 0))
    shift = center - q @ center
    return transform(pose, q, shift), (PIVOT+shift, q)


def grab(label, sway):
    front = label in ('nosegrab', 'melon')
    side = 'L' if front else 'R'
    s = 1 if front else -1
    x, z, pitch, roll = {
        'nosegrab': (382, 0, 19, 3), 'tailgrab': (-386, 0, -21, -2),
        'melon': (33, -119, -7, -18), 'indy': (-36, 119, 6, 17),
    }[label]
    pose = riding(118, roll*.85, 55+sway*8, -12*s)
    q = turn(X, roll) @ turn(Z, pitch+sway)
    lift = V((0, 90, 0))
    for a, leg in [(-1, 'L'), (1, 'R')]:
        shoe = PIVOT+lift+q @ (REST['Foot_'+leg]-PIVOT)
        reach(pose, leg, 'Thigh Shin Foot', [pose['Thigh_'+leg][0], (-a*229, 328, 128), shoe], q)
    target = PIVOT+lift+q @ V((x, 0, z))
    shoulder = pose['Arm_'+side][0]
    paw = target+V((0, 112 if abs(x)>300 else 81, 0))
    elbow = shoulder.lerp(paw, .52)+V((s*52, 4, 28))
    reach(pose, side, 'Arm Forearm Paw', [shoulder, elbow, paw], turn(Y, s*32))
    offset(pose, 'Head', rot=turn(Z, -13) @ turn(Y, (1-s)*-32))
    return pose, (PIVOT+lift, q)


def holds(rig):
    neutral = riding(26, 0, 14)
    for trick in TRICKS:
        family = trick['family']
        if family == 'flip':
            flip(rig, trick)
        elif family in ('grind', 'lip', 'grab', 'manual'):
            pose = grab if family == 'grab' else contact
            main = pose(trick['id'], 0)
            pair(rig, trick, [(0, *main), (7, *pose(trick['id'], 1)),
                              (15, *pose(trick['id'], -1)), (22, *main)])
            if family != 'manual':
                incoming = [(0, neutral, (PIVOT, ID)), (5, *main)]
                pair(rig, trick, incoming, '-enter')
                if family == 'grab':
                    pair(rig, trick, [(0, *main), (5, neutral, (PIVOT, ID))], '-exit')
