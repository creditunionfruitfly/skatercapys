"""Wheels, deck, rider and rail contacts. Each take has a distinct seeded performance."""
import numpy as np
from dsp import oscillator, samples, unit


def wheels(s, surface):
    # Texture, slab spacing at 5 m/s, and the two resonances of the running surface.
    low, high, spacing, seam, base, overtone = {
        'concrete': (90, 2200, .51, .34, 138, 440),
        'wood': (72, 1500, .17, .47, 101, 294),
        'metal': (170, 4900, .37, .75, 274, 890),
        'stone_mosaic': (123, 3200, .073, .53, 179, 565),
        'tile': (177, 4000, .122, .64, 229, 970),
        'marble': (94, 2550, .66, .18, 142, 717),
        'asphalt': (79, 2800, .31, .10, 120, 350),
        'manual': (81, 1670, .5, .29, 175, 605),
        'rollaway': (84, 2040, .42, .51, 153, 475),
    }[surface]
    t = s.t
    # Slightly eccentric wheels beat at different rates. Bearing noise stays audible
    # between the joints of hard surfaces.
    n = 2 if surface == 'manual' else 4
    for i in range(n):
        phi = s.uniform(0, 6.28) + 2 * np.pi * t * s.uniform(24, 27.5)
        chatter = .77 + .21 * np.sin(phi) + .13 * np.sin(3 * phi + i)
        s.place(0, chatter * s.noise(s.length, low, high, -.7), .135)
        s.place(0, chatter * s.noise(s.length, .87 * base, 1.15 * base), .105)
    s.bed(overtone * .93, overtone * 1.06, .075, .3)
    if surface in ('metal', 'tile'):
        s.bed(1950, 3000, .049)
    if surface == 'asphalt':
        s.bed(690, 4200, .14)
    s.place(0, .045 * oscillator(394 + 6 * np.sin(17 * t)))
    # Seed the bearing layer from different stretches of the moving board. The
    # plank resonances and slower axle rhythm stay most prominent over timber.
    section = s.organic('wheels', speed=s.uniform(.92, 1.12), trim=False)
    at = samples(s.uniform(1.22, 2.09))
    s.place(0, unit(section[at:at+len(t)]), .49 if surface == 'wood' else .135)
    for pos in np.arange(.03, s.length, spacing):
        p = pos + s.uniform(-.08, .08) * spacing
        s.place(p, s.strike('wheel', s.uniform(.88, 1.1), .68), seam * s.uniform(.37, .76))
        if n == 4:
            s.place(p + .081, s.strike('wheel', s.uniform(.9, 1.1), .75), seam * .42)
        if surface in ('wood', 'metal'):
            s.place(p + .002, s.strike('ply' if surface == 'wood' else 'steel'), .11)
    if surface == 'rollaway':
        for t0 in np.arange(0, s.length, .29):
            s.place(t0, s.strike('truck', .83, .4), .12)


def slide(s, surface):
    low, high, freq, scrape = {
        'metal': (510, 8700, 1100, .30), 'concrete': (120, 5100, 325, .12),
        'marble': (390, 3980, 1840, .15), 'wood': (90, 2300, 217, .067),
        'cable': (350, 5600, 580, .46), 'wallride': (161, 2700, 720, .19),
        'belly_concrete': (68, 3600, 315, .04), 'belly_wood': (62, 1700, 231, .04),
    }[surface]
    t = s.t
    mod = .70 + .08 * np.sin(25 * t) + .14 * np.tanh(s.noise(s.length, 11, 31))
    s.place(0, mod * s.noise(s.length, low, high, -.5), .3)
    s.place(0, mod * s.noise(s.length, 90, low + 94), .22)
    s.place(0, mod * s.noise(s.length, freq * 1.6, freq * 1.75), .12)
    f = freq * (1 + .12 * np.sin(5.1 * t) + .03 * np.sin(32 * t) + .011 * s.noise(s.length, 50, 320))
    s.place(0, np.tanh(1.72 * oscillator(f)) * mod, scrape)
    if surface == 'metal':
        for at, speed in [(.08, 1.16), (.61, .89), (1.38, 1.05)]:
            s.place(at, s.organic('grind', 2, speed), .141)
    if surface == 'cable':
        s.place(0, .11 * np.sin(2 * np.pi * 96 * t) * (1 + .55 * np.sin(220 * t)))
    if surface.startswith('belly'):
        s.bed(110, 920, .21, .5)
    else:
        for at in s.rng.uniform(0, s.length, round(s.length * 39)):
            kind = 'chink' if surface in ('metal', 'cable') else 'deck'
            s.place(at, s.strike(kind, s.uniform(.61, 1.5), .25), s.uniform(.019, .18))


def splash(s, start=0., level=1.):
    s.place(start, s.strike('body', .9, 1.4), level * .71)
    s.place(start, s.breath(.62, 120, 3450, .025, .53), level * .43)
    s.place(start + .05, s.breath(.47, 1760, 11300, .057, .34), level * .20)
    for at in s.rng.uniform(.03, .74, 65):
        s.place(start + at, s.strike('drip', s.uniform(.26, 3.07), .75), level * s.uniform(.04, .19))


def perform(s, name, take):
    u = s.uniform
    p = u(.86, 1.16)
    def hit(at, kind, level=1., pitch=1., sustain=1.):
        s.place(at, s.strike(kind, pitch * p, sustain), level)

    if name.startswith('roll_wheels_'):
        wheels(s, name.removeprefix('roll_wheels_'))
    elif name in ('balance_manual', 'bail_rollaway'):
        wheels(s, name.split('_')[1])
    elif name.startswith('grind_slide_'):
        slide(s, name.removeprefix('grind_slide_'))
    elif name.startswith('bail_slide_'):
        slide(s, 'belly_' + name.split('_')[-1])
    elif name == 'balance_wallride':
        slide(s, 'wallride')
    elif name == 'spike_chain':
        s.place(0, s.organic('chain'), .24)
        for beat in np.arange(.05, s.length, .234):
            for _ in range(s.rng.integers(3, 9)):
                hit(beat + u(0, .096), 'chink', u(.11, .38), u(.54, 1.67), u(.38, .75))
    elif name.startswith('push_'):
        quad = name == 'push_quad'
        for pos in ([0, u(.068, .12)] if quad else [0]):
            hit(pos, 'shoe', .45, 1.46 if quad else .82)
            s.place(pos, s.breath(.156, 176, 4900, .021, .12, -.31), .34)
            s.place(pos + .048, s.breath(.17, 425, 6970, .051, .10), .14 if quad else .23)
        if not quad:
            s.place(.057, s.voice(.105, [640*p, 520*p, 900*p], vibrato=.075), .092)
    elif name in ('pop_ollie', 'pop_nollie', 'balance_wallie'):
        pitch = 1.27 if name == 'pop_nollie' else 1.
        hit(0, 'wheel', .37, 1.29, .58)
        hit(.006, 'concrete', .53, pitch)
        hit(u(.009, .016), 'deck', 1.21, pitch, 1.36)
        s.place(0, s.organic('pop', take, p * pitch), .55)
        hit(.023, 'truck', .135, .78)
        s.place(.024, s.breath(.117, 450, 4700, .013, .093, -.51), .21)
        if name == 'balance_wallie':
            s.place(.037, s.breath(.23, 157, 3490, .03, .16, -.71), .19)
            hit(.085, 'deck', .14)
    elif name.startswith('pop_land_') or name == 'pop_heavy':
        heavy = name == 'pop_heavy'
        surface = {'metal':'steel', 'concrete':'concrete', 'wood':'ply', 'heavy':'body'}[name.split('_')[-1]]
        for at in [0, u(.014, .032)]:
            hit(at, 'wheel', .56, u(.72, 1.05))
            hit(at + .0019, surface, .64, u(.83, 1.14), 1.33)
            hit(at + .004, 'deck', .48, .82)
        hit(.054, 'truck', .12, .76, .79)
        if heavy:
            hit(.018, 'body', 1.31, .75, 1.56)
            hit(.092, 'wheel', .41)
            s.place(.023, s.breath(.297, 129, 2110, .016, .225), .24)
    elif name in ('pop_scrub', 'spike_shoe'):
        shoe = name == 'spike_shoe'
        h = 1.58 if shoe else 1
        s.place(0, s.breath(.28, 250, 6400, .023, .15, -.68), .24)
        for at, dur in [(0, u(.098,.155)), (.154, u(.06,.114))]:
            tone = s.voice(dur, np.array([437, 693, 642, 770, 360]) * p * h, vibrato=.085)
            s.place(at, np.tanh(2.4 * tone), .24)
    elif name.startswith('grind_') or name == 'balance_lip':
        attack = name != 'grind_end'
        hit(0, 'truck', .92 if attack else .59)
        hit(.004, 'steel', .65, .93)
        hit(u(.011, .024), 'deck', .45)
        hit(.047, 'truck', .31)
        s.place(0, s.organic('grind', 1 if attack else 2, p), .43)
        if name == 'balance_lip':
            hit(.085, 'wheel', .53)
            hit(.112, 'ply', .34)
        s.place(.033, s.breath(.14, 440, 7300, .009, .11), .14)
    elif name == 'balance_scrape':
        s.place(0, s.breath(.32, 94, 4090, .017, .127, -.68), .25)
        for at in np.arange(.01, .26, .014):
            hit(at, 'deck', u(.06, .23), u(.76, 1.29), .22)
    elif name == 'flip_flick':
        s.place(0, s.breath(.16, 690, 7000, .023, .128), .24)
        s.place(.025, s.breath(.196, 130, 780, .042, .14), .17)
        hit(.008, 'deck', .38, 1.35, .52)
    elif name == 'flip_catch':
        hit(.002, 'shoe', .71)
        hit(u(.005, .017), 'deck', .87, 1.08)
        hit(.035, 'truck', .10)
    elif name == 'flip_grab':
        s.place(.003, s.breath(.177, 240, 5200, .025, .124, -.48), .217)
        hit(.056, 'shoe', .31, 1.76)
        hit(.063, 'deck', .31, .92, .44)
    elif name == 'bail_thud':
        hit(.001, 'body', 1.2, .82, 1.29)
        hit(.023, 'shoe', .49)
        hit(.046, 'ply', .21, .64)
        s.place(.014, s.breath(.285, 85, 2800, .012, .235, -.51), .194)
    elif name == 'bail_clatter':
        scale = u(.83, 1.13)
        s.place(0, s.organic('clatter', take, 1 / scale), .38)
        for i, at in enumerate([0, .033, .241, .397, .508, .579, .626]):
            hit(at * scale, 'deck', .76 ** i, u(.75, 1.22))
            hit(at * scale + u(.006, .024), 'truck', .34 * .78 ** i, u(.89, 1.29))
    elif name == 'bail_splash':
        splash(s)
        field = s.organic('splash', take, p)
        if field is not None:
            s.place(0, field, .44)
    elif name == 'spike_swoop':
        for i in range(4):
            s.place(u(.001,.072), s.breath(u(.12,.192), 660+i*368, 9320, .047, .093, -.8), .175)
        s.place(.026, s.breath(.23, 93, 523, .09, .124), .176)
    else:
        raise ValueError(name)
