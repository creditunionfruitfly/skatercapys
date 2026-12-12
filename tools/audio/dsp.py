"""Small deterministic offline instruments. Time is in seconds and pitch is in Hz."""
import hashlib
import wave
from pathlib import Path

import numpy as np

RATE = 48_000
ROOT = Path('audio/sfx/sources')


def samples(seconds):
    return round(seconds * RATE)


def time(seconds):
    return np.arange(samples(seconds)) / RATE


def rms(y):
    return max(np.sqrt(np.mean(np.square(y))), 1e-12)


def unit(y):
    return y / rms(y)


def oscillator(freq, phase=0.0):
    return np.sin(2 * np.pi * (np.cumsum(freq) / RATE + phase))


def contour(t, length, attack=.001, release=.025):
    rise = np.minimum(1, t / attack)
    fall = np.clip((length - t) / release, 0, 1)
    return np.sin(rise * (np.pi / 2)) ** 2 * np.sin(fall * (np.pi / 2)) ** 2


def ramp(freq, t):
    return np.interp(t, np.linspace(0, t[-1], len(freq)), freq)


def note(midi):
    return 440 * 2 ** ((midi - 69) / 12)


class Session:
    def __init__(self, filename, length, stereo=False):
        self.length = length
        self.t = time(length)
        self.rng = np.random.default_rng(int.from_bytes(hashlib.sha256(filename.encode()).digest()[:8]))
        self.uniform = self.rng.uniform
        self.channels = 2 if stereo else 1
        self.mix = np.zeros((len(self.t), self.channels))
        self.sources = set()

    def noise(self, seconds, low=140, high=4500, tilt=0.):
        """Filtered acoustic noise, with no zero-phase filter start-up at the edges."""
        n = samples(seconds)
        f = np.fft.rfftfreq(n, 1 / RATE)
        f[0] = 1
        shape = f ** tilt / np.sqrt((1 + (low / f) ** 8) * (1 + (f / high) ** 8))
        shape[0] = 0
        z = self.rng.normal(size=len(f)) + 1j * self.rng.normal(size=len(f))
        return unit(np.fft.irfft(z * shape, n))

    def place(self, start, y, gain=1., pan=0., echo=0.):
        i = samples(start)
        clip = y[max(0, -i):len(self.t) - i]
        if i >= len(self.t) or not len(clip):
            return
        i = max(0, i)
        if self.channels == 1:
            self.mix[i:i+len(clip), 0] += clip * gain
        else:
            self.mix[i:i+len(clip)] += (gain * clip[:, None]) * np.sqrt([1-pan, 1+pan])
        if echo:
            self.place(start + .099, y, gain * echo, -.55 * pan)
            self.place(start + .224, y, gain * echo * .45, .42 * pan)

    def breath(self, duration, low, high, attack=.008, release=.035, tilt=0.):
        t = time(duration)
        return self.noise(duration, low, high, tilt) * contour(t, duration, attack, release)

    def voice(self, duration, pitch, formants=(1., .35, .12), vibrato=0., attack=.009, release=.038):
        t = time(duration)
        f = ramp(pitch, t)
        if vibrato:
            f *= 1 + vibrato * np.sin(2 * np.pi * t * 12)
        phase = 2 * np.pi * np.cumsum(f) / RATE
        tone = sum(v * np.sin(i * phase) for i, v in enumerate(formants, 1))
        return contour(t, duration, attack, release) * tone

    def strike(self, kind, pitch=1., sustain=1.):
        """Impact noise excites a set of inharmonic bending modes."""
        modes, loss, bright = {
            'deck': ((175, 276, 447, 687, 981, 1220, 2149), .047, 6900),
            'ply': ((97, 193, 343, 483, 745, 1130), .076, 3400),
            'concrete': ((137, 332, 791, 1657, 2380), .026, 6300),
            'wheel': ((246, 354, 707, 1099, 2319), .025, 5300),
            'truck': ((519, 1098, 1951, 2586, 3214, 4817), .065, 9600),
            'steel': ((277, 641, 1236, 1843, 3051, 5120), .147, 8100),
            'chink': ((1814, 2830, 4310, 5739, 8231), .069, 13200),
            'shoe': ((110, 162, 373, 708), .029, 1800),
            'body': ((62, 86, 153, 206, 330), .067, 720),
            'drip': ((685, 1230, 1977), .021, 4900),
        }[kind]
        tau = loss * sustain
        d = tau * 5.8
        t = time(d)
        y = .85 * self.noise(d, bright * .075, bright, -.31) * np.exp(-t / min(.0085, tau * .2))
        for index, frequency in enumerate(modes):
            f = frequency * pitch * self.uniform(.98, 1.02)
            bend = -.34 if kind == 'drip' else .16 if kind in ('shoe', 'body') else .007
            age = t + bend * .013 * (1 - np.exp(-t / .013))
            level = self.uniform(.58, 1.15) / (1 + .24 * index)
            decay = np.exp(-t / (tau * self.uniform(.78, 1.2)) * (1 + index * .22))
            y += level * decay * np.sin(2 * np.pi * f * age + self.uniform(0, 1.1))
        return y * contour(t, d, .00016, .009)

    def bed(self, low, high, level, motion=.46, stereo=.65, tilt=-.35):
        """Slowly varying air, crowd wash or water with a stable mono center."""
        t = self.t
        depth = self.uniform(.12, .39)
        gain = level * (1 + motion * np.sin(t * depth * 2 * np.pi + self.uniform(0, 6.28)))
        self.place(0, gain * self.noise(self.length, low, high, tilt))
        if self.channels == 2:
            for side in (-1, 1):
                self.place(0, gain * self.noise(self.length, low, high, tilt), stereo, side)

    def organic(self, name, take=1, speed=1., trim=True):
        """Cut a dry take from an approved source. Do not put an edit in the master folder."""
        path = ROOT / (name + '.wav')
        if not path.exists():
            return None
        self.sources.add(path)
        with wave.open(str(path), 'rb') as stream:
            assert stream.getsampwidth() == 2, path
            data = np.frombuffer(stream.readframes(stream.getnframes()), '<i2')
            y = data.astype(float).reshape(-1, stream.getnchannels()).mean(axis=1) / 32768
            rate = stream.getframerate()
        edits = {
            'huff': ((.240, .815),),
            'grumble': ((2.13, 3.21), (2.79, 3.92)),
            'shake': ((.152, .76), (1.238, 1.86)),
            'whistle': ((.135, 1.08),),
            'bird': ((.174, .858), (1.009, 1.367)),
            'clatter': ((0, .72),),
            'grind': ((1.095, 1.396), (1.382, 1.88)),
            'chain': ((.75, 3.41),),
        }
        if name in edits:
            region = edits[name][(take - 1) % len(edits[name])]
            y = y[round(region[0] * rate):round(region[1] * rate)]
        elif trim:
            hop = round(rate * .01)
            blocks = y[:len(y)//hop*hop].reshape(-1, hop)
            env = np.sqrt(np.mean(blocks ** 2, axis=1))
            active = np.flatnonzero(env > np.max(env) * .036)
            assert len(active), path
            takes = [a for a in np.split(active, np.where(np.diff(active) > 13)[0] + 1) if len(a) >= 4]
            a = takes[(take - 1) % len(takes)] if takes else active
            y = y[max(0, a[0]-2)*hop:(a[-1]+6)*hop]
        y = np.interp(np.arange(0, len(y)-1, rate / RATE * speed), np.arange(len(y)), y)
        # Remove handling rumble below the low end of each source and fade
        # inside the cut. Keep more bass in Spike's grumble.
        f = np.fft.rfftfreq(len(y), 1 / RATE)
        cutoff = 62 if name == 'grumble' else 125
        eq = f ** 3 / np.sqrt(f ** 6 + cutoff ** 6)
        y = np.fft.irfft(np.fft.rfft(y) * eq, len(y))
        attack, release = (.064, .155) if name == 'grumble' else (.005, .022)
        return unit(y) * contour(np.arange(len(y)) / RATE, len(y) / RATE, attack, release)

    def finish(self, duration, loop):
        n = samples(duration)
        y = self.mix
        if loop:
            # Tail and head overlap at equal power. At the boundary both sides are
            # contiguous frames of the tail. Keep even very short contacts continuous.
            overlap = len(y) - n
            blend = np.linspace(0, np.pi / 2, overlap)[:, None]
            y[:overlap] = y[:overlap] * np.sin(blend) + y[n:] * np.cos(blend)
        y = y[:n]
        y -= y.mean(axis=0)
        if not loop:
            y *= contour(self.t[:n], duration, .00025, .032)[:, None]
        # Gentle saturation tames isolated hard contacts before individual levelling.
        y = np.tanh(y * (.18 / rms(y)))
        if loop:
            # Put the cut on a low-slope segment, preserving the original waveform.
            slope = np.abs(np.diff(y, axis=0)).max(axis=1)
            seam = int(np.argmin(slope + .02 * np.abs(y[:-1]).max(axis=1))) + 1
            y = np.roll(y, -seam, axis=0)
        return y
