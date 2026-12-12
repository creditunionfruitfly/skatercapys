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
            board += V((-172*arc, 60*arc, -312*min(1, arc*2.4)))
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
    if abs(pitch) > 32:
        # Counterbalance a steep stall without disturbing the soles on the board.
        upper = {k: v for k, v in pose.items()
                 if k.startswith(('Spine', 'Chest', 'Neck', 'Head', 'Arm_', 'Forearm_'))}
        pose.update(transform(upper, turn(Z, -.72*pitch), center=pose['Hips'][0]))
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


def signature(name, t):
    """Author the six specials around an airborne center with matching grip contacts."""
    arc = sin(pi*t)
    q = ID
    center = V((0, 418, 0))
    body = riding(32+56*arc, 0, 23+arc*30)
    board = PIVOT
    if name == 'swoop-flip':
        body = tuck(arc, 1, -arc*12, 47*arc)
        offset(body, 'Head', rot=turn(Y, 33*sin(t*2*pi)) @ turn(Z, arc*11))
        return body, (board+V((0, 21*arc, 0)), turn(X, t*360))
    if name == 'yuzu-900':
        q = turn(Y, 900*t)
        body = riding(24+85*arc, 7*arc, 27-60*arc, 24*sin(2*pi*t))
        offset(body, 'Head', rot=turn(Y, 30*arc))
    elif name in ('frontflip', 'backflip'):
        sign = -1 if name == 'frontflip' else 1
        q = turn(Z, sign*360*t)
        body = riding(28+89*arc, 11*arc, 28-54*arc, -sign*18*arc)
        offset(body, 'Head', rot=turn(Z, sign*19*arc))
    elif name == 'hot-spring-darkslide':
        slide = min(1, t*4, (1-t)*4)
        tip = min(1, t*4)+max(0, t*4-3)
        q = turn(Y, 90*slide)
        body = transform(riding(29+31*slide, -8*slide, 21+26*arc, -20*slide), q)
        for side in ('L', 'R'):
            offset(body, 'Foot_'+side, (0, 131*abs(sin(pi*tip)), 0))
        return body, (board, q @ turn(X, 180*tip))
    elif name == 'lily-pad-hop':
        hop = abs(sin(t*2*pi))
        q = turn(Z, 18*sin(t*2*pi))
        center = PIVOT
        body = riding(79-50*hop, 0, 22+32*hop, 11*sin(t*2*pi))
        return transform(body, q, V((0, 193*hop, 0))), (board+V((0, 193*hop, 0)), q)
    return transform(body, q, center=center), (center+q @ (board-center), q)


def transitions(rig):
    for trick in TRICKS:
        name = trick['id']
        if trick['family'] == 'special':
            pair(rig, trick, [(f, *signature(name, f/18)) for f in range(19)])
        elif name in ('revert', 'spine-transfer', 'acid-drop', 'wallride', 'wallie'):
            length = 5 if name == 'revert' else 12
            keys = []
            mirrored = []
            for frame in range(length+1):
                t = frame/length
                arc = sin(pi*t)
                # Wallride mirrors by approach side in the runtime.
                yaw, pitch, bank = {
                    'revert': (180*t, 8*arc, 0), 'spine-transfer': (0, -33*sin(2*pi*t), arc*37),
                    'acid-drop': (0, -44*arc, 7*arc), 'wallride': (0, 4*arc, 67+arc*4),
                    'wallie': (0, arc*17, 67*(1-t)),
                }[name]
                pose = riding(35+43*arc, -bank*.45, 16+arc*24, -yaw*.15)
                rot = turn(Y, yaw) @ turn(Z, pitch) @ turn(X, bank)
                keys.append((frame, transform(pose, rot), (PIVOT, rot)))
                if name in ('wallride', 'wallie'):
                    opposite = turn(Z, pitch) @ turn(X, -bank)
                    posture = riding(35+43*arc, bank*.45, 16+arc*24)
                    mirrored.append((frame, transform(posture, opposite), (PIVOT, opposite)))
            pair(rig, trick, keys)
            if mirrored:
                pair(rig, trick, mirrored, '-right')
