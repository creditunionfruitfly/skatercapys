"""Stereo environmental loops. Positionable individual wildlife is mixed separately at runtime."""
import numpy as np
import wave
from dsp import ROOT, RATE, oscillator, unit, note
from cues import pluck


def water(s):
    s.bed(92, 3360, .071, .61, tilt=-.45)
    s.bed(3780, 10300, .031, .38)
    for _ in range(108):
        at = s.uniform(0, s.length)
        s.place(at, s.strike('drip', s.uniform(.26, 1.96), .8), s.uniform(.015,.083), s.uniform(-.9,.9))


def insects(s):
    for f in (3410, 3780, 4970, 6240):
        at = s.uniform(0, .7)
        pulse = (.5 + .5*np.sin(s.t * s.uniform(19,45))) ** 3
        depth = .52 + .42 * np.sin(s.t * s.uniform(.48,1.9) + s.uniform(0,6.28))
        s.place(at, pulse * depth * oscillator(f + 35 * np.sin(s.t * 92)), .037, s.uniform(-.94,.94))


def field(s, name):
    file = ROOT / (name + '.wav')
    if not file.exists():
        return
    s.sources.add(file)
    with wave.open(str(file), 'rb') as stream:
        assert stream.getsampwidth() == 2 and stream.getnchannels() == 2 and stream.getframerate() == RATE
        audio = np.frombuffer(stream.readframes(stream.getnframes()), '<i2').astype(float).reshape(-1, 2)
    assert len(audio) >= len(s.t), file
    s.mix += .39 * unit(audio[:len(s.t)])


def crowd(s):
    for _ in range(138):
        f = s.uniform(89, 334)
        y = s.voice(s.uniform(.15,.78), [f, f*1.24, f*.85], (.35, 1., .77, .4, .32, .22), .037, .07, .13)
        s.place(s.uniform(-.3,s.length), y, s.uniform(.006,.032), s.uniform(-.96,.96), .39)
    s.bed(181, 1955, .071)
    s.bed(1100, 4460, .034, .35)


def applause(s):
    field_take = s.organic('applause', trim=False)
    if field_take is not None:
        s.place(0, field_take, .32)
    for _ in range(408):
        at = s.uniform(0, s.length)
        envelope = min(1., (s.length-at) * 1.33, at * 9)
        clap = s.breath(.079, s.uniform(330, 820), s.uniform(2360,7400), .001, .075)
        s.place(at, clap * envelope, s.uniform(.024, .15), s.uniform(-.95,.95), .19)


def stage(s, name):
    t = s.t
    u = s.uniform
    if name == 'pantanal':
        insects(s)
        water(s)
        for at, speed, side in [(1.7, .83, -.56), (6.2, 1.13, .67), (7.4, .92, -.25)]:
            s.place(at, s.organic('bird', 2, speed), .043, side, .2)
    elif name == 'sao_paulo':
        crowd(s)
        for at in [1.38, 1.62, 1.87]:
            s.place(at, s.strike('steel', 1.46, 2.), .26, -.37, .32)
        s.place(5.65, s.voice(.54, [1630,2050,2130,1830], vibrato=.022), .098, .69, .32)
    elif name == 'copacabana':
        crowd(s)
        for i in range(4):
            s.place(2.45*i, s.breath(3.16, 85, 4370, 1.17, 1.97, -.74), .174, u(-.7,.7))
        s.place(5.33, s.voice(.22, [1700,1970,2070], vibrato=.02), .132, -.4)
    elif name == 'morro':
        s.bed(108, 3250, .13, .74)
        for at in [1.55, 5.45, 8.66]:
            for n in range(5):
                s.place(at+.054*n, s.breath(.071, 420, 7744, .017, .035), .067, .61)
        for i, key in enumerate([57,62,64,69,67,62,59,57]):
            s.place(.6*i, pluck(s, key), .029, -.34, .33)
        for at in [3.55,4.03]:
            s.place(at,s.voice(.195,[144,258,204,118],(.2, .7, 1, .63, .17)),.112,-.77,.31)
    elif name == 'itaipu':
        s.bed(49, 2190, .246, .112, tilt=-.83)
        s.bed(839, 6220, .077)
        for f, side in [(59.87, -.44), (60.1, .44)]:
            s.place(0, np.sin(t * 2*np.pi*f) + .66*np.sin(t*4*np.pi*f), .143, side)
    elif name == 'capivarao':
        crowd(s)
        for i in range(17):
            s.place(i*.6, s.strike('body', .92 if i%2 else 1.32, 2), .19 if i%2 else .29, -.43, .29)
            s.place(i*.6+.309, s.strike('ply', 1.53), .029, .59)
    elif name == 'rio_airport':
        crowd(s)
        for i, key in enumerate([76, 73, 69]):
            s.place(1.45 + i*.325, pluck(s, key, .885), .157, .32, .32)
        for i in range(15):
            s.place(5.02 + .137*i, s.strike('wheel', 1.67, .9), .159, .62-i*.087, .18)
    elif name == 'neon_lounge':
        crowd(s)
        for at, key, pan in [(1.21,78,-.63), (4.37,71,.34), (7.5,86,-.17)]:
            for i, interval in enumerate([0,4,7,12,7,12]):
                s.place(at + i*.087, pluck(s,key+interval,.59),.126,pan,.37)
    elif name == 'sugarloaf':
        s.bed(210, 4500, .112, .76)
        s.bed(93, 360, .143, .3)
        s.place(0, oscillator(123+2*np.sin(2*t)), .095)
        for i in range(12):
            s.place(.81*i, s.strike('steel',.53,1.12), .073, -.81+i*.135, .46)
    elif name == 'amazon':
        insects(s)
        s.bed(173, 3700, .112, .31)
        for at, f, side in [(1.8,103,-.47),(2.45,76,.63),(6.63,93,-.19)]:
            howl = s.voice(1.59, [f*.83,f*1.07,f,f*.64],(1.,.72,.46,.36,.28,.18), .041,.38,.72)
            s.place(at, howl, .132, side, .36)
    elif name == 'brasilia':
        water(s)
        for i in range(6):
            pan = (-1)**i
            s.place(i*1.71, s.breath(2.4, 130, 1770, .78, 1.52, -.54), .117, pan * .55, .52)
            s.place(i*1.71, s.voice(2.37,[138,127,108,103],attack=.68,release=1.42),.059,pan*.29,.44)
    elif name == 'onsen':
        water(s)
        s.bed(1830, 10100, .075, .63)
        for at in [1.28, 3.43, 7.46]:
            s.place(at, s.breath(1.87, 620, 4200, .23, 1.4), .121, u(-.82,.82))
    elif name == 'crowd':
        crowd(s)
    else:
        raise ValueError(name)
    field(s, name)
