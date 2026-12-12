"""Regenerate the PCM library from the catalog. Requires Python, NumPy and FFmpeg."""
import hashlib
import io
import json
import os
import re
import subprocess
import wave
from pathlib import Path

import numpy as np

import cues
from dsp import RATE, Session
import foley
import places


def duration(name):
    fixed = {
        'spike_chain': 2.32, 'bail_splash': 1.36, 'bail_clatter': .91, 'bail_thud': .53,
        'bail_rollaway': 1.74, 'balance_lip': .5, 'balance_scrape': .369,
        'balance_manual': 1.69, 'balance_wallride': 1.76, 'balance_wallie': .369,
        'voice_huff': .622, 'voice_chirp': .927, 'voice_grumble': 1.034,
        'voice_shake': .63, 'voice_whistle': 1.31, 'pantanal_bird': .73,
        'pantanal_caiman': .5, 'pantanal_wings': .948, 'pantanal_taxi': 3.66,
        'pantanal_unbothered': .946, 'extra_bossa': 10, 'extra_crowd': 9.6, 'extra_applause': 2.29,
        'ui_move': .089, 'ui_select': .21, 'ui_back': .224, 'ui_letter': .52, 'ui_gap': .64,
        'ui_goal': 1.29, 'ui_special': 1.073, 'ui_score': .26, 'ui_tick': .113, 'ui_horn': .824,
        'ui_medal': 1.56, 'ui_unlock': .99, 'grind_end': .476, 'grind_start': .536,
    }
    if name in fixed:
        return fixed[name]
    return {'roll': 1.92, 'push': .319, 'pop': .422, 'grind': 1.86, 'flip': .273,
            'bail': 1.61, 'spike': .318, 'ambience': 9.6}[name.split('_')[0]]


def measure(y, loop):
    # Include a full seam in the loudness scan. Pad so short clicks have a
    # complete 400 ms measurement window even when a clip is shorter.
    if loop:
        y = np.concatenate((y, y[:RATE//2]))
    scan = subprocess.run([os.environ.get('FFMPEG','ffmpeg'), '-hide_banner', '-nostats',
        '-nostdin', '-f', 'f32le', '-ac', str(y.shape[1]), '-ar', str(RATE), '-i', 'pipe:0',
        '-af', 'apad=pad_dur=0.5,ebur128=peak=true:framelog=info', '-f', 'null', '-'],
        input=y.astype('<f4').tobytes(), capture_output=True, check=True).stderr.decode()
    momentary = max(float(v) for v in re.findall(r'\bM:\s*(-?[\d.]+)', scan))
    peak = float(re.search(r'\bPeak:\s*(-?[\d.]+) dB', scan).group(1))
    return momentary, peak


def publish(session, path, pcm, result):
    streams = sorted(map(str,session.sources))
    credit = 'Original modal synthesis and acoustic modelling'
    if streams:
        credit = 'Original mix using ' + ', '.join(streams)
    out = io.BytesIO()
    with wave.open(out, 'wb') as wav:
        wav.setnchannels(session.channels)
        wav.setframerate(RATE)
        wav.setsampwidth(2)
        wav.writeframes(pcm.tobytes())
    content = out.getvalue()
    result['sha256'] = hashlib.sha256(content).hexdigest()
    result['layers'] = streams
    for copy in [path, 'public/assets/' + path]:
        target = Path(copy)
        target.parent.mkdir(exist_ok=True, parents=True)
        target.write_bytes(content)
        data = dict(source=credit if path == copy else path, tool='tools/audio/render.py',
                    date='2026-12-12', license='elevenlabs-paid' if streams else 'original',
                    author_role='sound', settings='48000 Hz PCM16, measured offline with FFmpeg EBU R128',
                    notes='Seeded by filename. Detailed measurements and dependencies in audio/sfx/analysis.json.')
        Path(copy + '.prov.yaml').write_text(''.join(f'{k}: {json.dumps(v)}\n' for k,v in data.items()))


def render(row, path, take):
    name = row['stem'].removeprefix('sfx_')
    loop = row['loop']
    seconds = duration(name)
    session = Session(path, seconds + (.4 if loop else 0), row['bus'] == 'ambience' or name == 'extra_applause')
    if name.startswith('ui_') or name == 'pantanal_unbothered':
        cues.signal(session, name)
    elif name == 'extra_bossa':
        cues.busker(session)
    elif name == 'extra_applause':
        places.applause(session)
    elif name.startswith(('voice_', 'pantanal_')):
        cues.animal(session, name, take)
    elif name.startswith(('ambience_', 'extra_')):
        places.stage(session, name.split('_', 1)[1])
    else:
        foley.perform(session, name, take)
    y = session.finish(seconds, loop)
    m, p = measure(y, loop)
    level = -25.5 if row['bus'] == 'ambience' else -23.5 if loop else -22 if row['bus'] == 'ui' else -21.2
    gain = 10 ** (min(level - m, -2.0 - p) / 20)
    pcm = np.round(y * gain * 32768).astype('<i2')
    m, p = measure(pcm.astype(float) / 32768, loop)
    assert -45 < m <= -20 and p <= -1, (path, m, p)
    result = dict(seconds=seconds, channels=session.channels, peakDbtp=p, maxMomentaryLufs=m)
    publish(session, path, pcm, result)
    print(f'{path}: {m} LUFS, {p} dBTP', flush=True)
    return result


if __name__ == '__main__':
    effects = Path('audio/sfx')
    items = json.loads((effects / 'catalog.json').read_text())['sounds']
    analysis = {path: render(item, path, index) for item in items for index,path in enumerate(item['files'], 1)}
    assert len(analysis) == len({v['sha256'] for v in analysis.values()})
    (effects / 'analysis.json').write_text(json.dumps(analysis,indent=2) + '\n')
    layers = {}
    for source in sorted((effects / 'sources').glob('*.wav')):
        with wave.open(str(source), 'rb') as wav:
            assert (wav.getsampwidth(), wav.getframerate(), wav.getnchannels()) == (2, RATE, 2)
            layers[str(source)] = dict(sha256=hashlib.sha256(source.read_bytes()).hexdigest(),
                                       bytes=source.stat().st_size, frames=wav.getnframes())
    (effects / 'layers.json').write_text(json.dumps(layers,indent=2) + '\n')
    manifest = effects / 'manifest.json'
    manifest.write_text(manifest.read_text().replace('"status":"planned"', '"status":"delivered"'))
