"""Short musical cues, vocal edits, wildlife and the original syncopated busker loop."""
import numpy as np
from dsp import contour, note, oscillator, time
from foley import splash


def pluck(s, key, duration=.43, bright=1):
    """A nylon pluck doubled by a glassy tine. Small detuning differentiates the decay."""
    t = time(duration)
    y = np.zeros_like(t)
    for n, level in enumerate([1, .44, .21, .16, .07, .04], 1):
        detune = 1 + n*n * .00018 * bright
        phase = 2 * np.pi * note(key) * detune * n * (t + .00012 * (1 - np.exp(-t/.013)))
        y += np.sin(phase) * level * np.exp(-t * (2.6 + .99 * n))
    y += .145 * bright * np.exp(-22 * t) * np.sin(2 * np.pi * note(key) * 3.74 * t)
    return y * contour(t, duration, .0015, .073)


# Related motifs share a D major palette. The letter is a single D for runtime transposition.
melodies = {
    'ui_move': (.08, [81]),
    'ui_select': (.068, [74, 81]),
    'ui_back': (.069, [74, 69]),
    'ui_letter': (.0, [74]),
    'ui_gap': (.076, [71, 78, 83]),
    'ui_goal': (.112, [66, 69, 74, 78, 81]),
    'ui_special': (.072, [62, 69, 76, 78, 81, 86]),
    'ui_score': (.051, [79, 83]),
    'ui_medal': (.13, [74, 73, 74, 78, 81, 85, 86]),
    'ui_unlock': (.083, [69, 78, 74, 81]),
    'pantanal_unbothered': (.104, [69, 66, 74, 83]),
}


def signal(s, name):
    if name == 'ui_tick':
        s.place(0, s.strike('chink', .61, .36), .4)
        s.place(0, s.strike('deck', 2.07, .36))
    elif name == 'ui_horn':
        for at, duration in [(0, .139), (.19, .53)]:
            for key in [51, 56, 63]:
                f = note(key)
                s.place(at, s.voice(duration, [f*.83, f, f, f, f*.947], (1., .58, .41, .19, .11), .008))
    else:
        step, keys = melodies[name]
        for i, key in enumerate(keys):
            length = min(.72, s.length - i * step)
            s.place(i * step, pluck(s, key, length), 1., echo=.14 if len(keys) > 2 else 0)
            if length > .5 and i + 1 == len(keys):
                s.place(i * step, pluck(s, key-12, length), .4)
        s.place(0, s.strike('deck', 2.12, .46), .21)


def animal(s, name, take):
    if name.startswith('voice_'):
        kind = name.removeprefix('voice_')
        pitch = {
            'huff': [1., 1.125, .914], 'chirp': [1., .94, 1.169], 'grumble': [1.235, 1.14],
            'whistle': [1., .87], 'shake': [1.04, 1.1],
        }[kind][take - 1]
        performance = s.organic(kind, take, pitch)
        assert performance is not None, 'Missing licensed vocal source ' + kind
        s.place(0, performance, .21)
        if kind == 'shake':
            for at in s.rng.uniform(.013, .53, 41):
                s.place(at, s.strike('drip', s.uniform(.73, 2.9), .59), s.uniform(.014, .082))
            s.place(0, s.breath(.548, 194, 5130, .063, .22, -.4), .062)
        elif kind == 'huff':
            s.place(0, s.breath(.312, 190, 1680, .047, .179, -.6), .027)
        elif kind == 'chirp' and take == 3:
            s.place(.47, s.organic('chirp', 2, 1.27), .154)
        elif kind == 'whistle' and take == 2:
            s.place(.47, s.organic('whistle', 1, 1.19), .155)
    elif name == 'pantanal_bird':
        s.place(0, s.organic('bird', take), .21)
    elif name == 'pantanal_caiman':
        s.place(0, s.organic('caiman', take, [1, .82][take-1]), .26)
        s.place(.133, s.breath(.32, 184, 5400, .032, .218, -.68), .035)
        s.place(.034, s.strike('deck', .62, .66), .14)
    elif name == 'pantanal_wings':
        field = s.organic('wings')
        if field is not None:
            s.place(0, field, .23)
        for i in range(5):
            at = .067*i
            s.place(at, s.breath(.078, 830, 8200, .038, .034, -.89), .096)
            s.place(at+.022, s.breath(.047, 220, 650, .023, .021), .155)
    elif name == 'pantanal_taxi':
        wake = s.organic('taxi', trim=False)
        if wake is not None:
            s.place(0, wake, .38)
        s.bed(135, 4490, .048, .33)
        for at in np.arange(-.22, s.length, .61):
            splash(s, at, .092)
            s.place(at+.24, s.breath(.37, 270, 6520, .13, .22, -.84), .041)
    else:
        raise ValueError(name)


def busker(s):
    """Original four-bar bossa. Sound the previous bar's tails beneath the first downbeat."""
    beat = 60/96
    chords = [(38, 54, 57, 61, 64), (35, 50, 54, 57, 61), (40, 55, 59, 62, 66), (33, 55, 59, 61, 64)]
    lead = [[69, 73, 66, 64], [66, 69, 73, 71], [67, 66, 62, 59], [61, 64, 71, 69]]
    for bar in range(-1, 5):
        at = bar * beat * 4
        bass, *chord = chords[bar % 4]
        for i, start in enumerate([0, 1.75, 2, 3.75]):
            s.place(at+start*beat, pluck(s, bass + (7 if i == 2 else 0), .84), .3 if i%2==0 else .12)
        for start in [.5, 1.5, 2.75, 3.5]:
            for j, key in enumerate(chord):
                s.place(at + start*beat + .009*j, pluck(s, key, .327, .42), .108, -.26)
        for j, key in enumerate(lead[bar % 4]):
            s.place(at + beat * [0, .74, 1.5, 2.52][j], pluck(s, key, .762), .286, .27, .12)
        for j in range(8):
            s.place(at + j*beat*.5, s.breath(.087, 4800, 11000, .02, .058), .014 if j % 2 else .034, .54)
        for j in [.5, 2., 3.5]:
            s.place(at + j*beat, s.strike('deck', 1.45, .67), .081, -.31)
