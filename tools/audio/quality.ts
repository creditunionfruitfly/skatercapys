import { strict as assert } from 'node:assert';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { parse } from 'yaml';
import soundtrack from '../../audio/music/tracks.json' with { type: 'json' };
import built from '../../audio/music/tracks.built.json' with { type: 'json' };
import inventory from '../../audio/sfx/manifest.json' with { type: 'json' };
import catalog from '../../audio/sfx/catalog.json' with { type: 'json' };
import analysis from '../../audio/sfx/analysis.json' with { type: 'json' };
import layers from '../../audio/sfx/layers.json' with { type: 'json' };
import captions from '../../data/captions.json' with { type: 'json' };
import { validateEffects, validateMusic } from './validate.ts';

const sha256 = (data: Buffer) => createHash('sha256').update(data).digest('hex');
const asset = (file: string) => 'public/assets/' + file;

/** Production CI fetches only public/assets, leaving source masters as LFS pointers. */
export function sourceIdentity(bytes: Buffer) {
  const ref = /^version https:\/\/git-lfs.github.com\/spec\/v1\noid sha256:([0-9a-f]{64})\nsize (\d+)\n$/
    .exec(bytes.subarray(0, 200).toString());
  return ref ? { hash: ref[1]!, size: Number(ref[2]) } : { hash: sha256(bytes), size: bytes.length };
}

function checkCopy(path: string, runtime: Buffer, license: string) {
  const { hash, size } = sourceIdentity(readFileSync(path));
  assert.equal(runtime.length, size, path);
  assert.equal(sha256(runtime), hash, path);
  for (const file of [path, asset(path)]) {
    assert.equal(parse(readFileSync(file + '.prov.yaml', 'utf8')).license, license, file);
  }
  return hash;
}

export function checkSongs() {
  validateMusic(soundtrack);
  validateMusic(built);
  assert.equal(built.target, -16);
  for (const row of built.tracks) {
    const { seconds, lufs, peakDbtp, path, url, gain, ...meta } = row;
    assert.deepEqual(meta, soundtrack.tracks.find(track => track.id === row.id));
    assert.equal(path, 'audio/music/' + row.file);
    assert(seconds > 0 && Number.isFinite(seconds), path);
    const runtime = readFileSync(asset(path));
    assert(runtime.length > 1024 && (runtime.toString('ascii',0,3) === 'ID3' ||
      runtime[0] === 0xff && (runtime[1]! & 0xe0) === 0xe0), path);
    const hash = checkCopy(path, runtime, 'owner-licensed');
    assert.equal(url, 'pool/' + hash + '.mp3');
    assert.equal(gain, Number((10 ** (Math.min(built.target - lufs, -1 - peakDbtp) / 20)).toFixed(6)));
  }
}

const rate = 48000;
const span = rate * .4;

/** Two 48 kHz ITU-R BS.1770 K-weighting sections. A sliding energy window
 * checks every possible 400 ms interval, including across the loop join. */
function channel() {
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0, z1 = 0, z2 = 0;
  return (x: number) => {
    const y = 1.53512485958697*x - 2.69169618940638*x1 + 1.19839281085285*x2 +
      1.69065929318241*y1 - .73248077421585*y2;
    const z = y - 2*y1 + y2 + 1.99004745483398*z1 - .99007225036621*z2;
    x2 = x1; x1 = x; y2 = y1; y1 = y; z2 = z1; z1 = z;
    return z*z;
  };
}

export function checkWave(wav: Buffer, loop: boolean, path: string) {
  const channels = wav.readUInt16LE(22);
  const frames = (wav.length - 44) / (2 * channels);
  assert(wav.toString('ascii',0,4) === 'RIFF' && wav.toString('ascii',8,16) === 'WAVEfmt ' &&
    wav.toString('ascii',36,40) === 'data' && wav.readUInt32LE(4) === wav.length - 8 &&
    wav.readUInt32LE(40) === wav.length - 44, 'Invalid WAV: ' + path);
  assert((channels === 1 || channels === 2) && wav.readUInt16LE(20) === 1 &&
    wav.readUInt32LE(24) === rate && wav.readUInt16LE(34) === 16 &&
    Number.isInteger(frames) && frames > (loop ? rate : rate/20), 'Invalid PCM: ' + path);
  const window = new Float64Array(span);
  let level = 0, max = 0, peak = 0, power = 0, mono = 0, head = 0, tail = 0;
  const left = channel(), right = channel();
  for (let i = 0; i < frames + span; i++) {
    const offset = 44 + i % frames * channels * 2;
    const a = i < frames || loop ? wav.readInt16LE(offset) / 32768 : 0;
    const b = channels === 2 && (i < frames || loop) ? wav.readInt16LE(offset+2) / 32768 : 0;
    if (i < frames) {
      const energy = a*a + b*b;
      power += energy;
      mono += (a+b)*(a+b)/channels;
      if (i < rate*.05) head += energy;
      if (i >= frames-rate*.05) tail += energy;
      peak = Math.max(peak, Math.abs(a), Math.abs(b));
    }
    const p = left(a) + (channels === 2 ? right(b) : 0);
    level += p - window[i % span]!;
    window[i % span] = p;
    max = Math.max(max, level);
  }
  if (loop) {
    for (let ch = 0; ch < channels; ch++) {
      const start = wav.readInt16LE(44 + ch*2);
      const end = wav.readInt16LE(wav.length - (channels-ch)*2);
      assert(Math.abs(start-end) <= 64, 'Loop discontinuity: ' + path);
    }
    assert(Math.min(head,tail) > .002 * power * (rate*.05)/frames, 'Loop drops out: ' + path);
  }
  const loudness = -.691 + 10 * Math.log10(max / span);
  assert(loudness > -45 && loudness <= -20, 'Maximum momentary loudness: ' + path + ' ' + loudness);
  assert(peak <= 10 ** (-1/20), 'Sample peak: ' + path);
  assert(mono > .25*power, 'Mono cancellation: ' + path);
  return { channels, seconds: frames/rate, loudness };
}

export function checkCaptions(rows: Record<string, { en: string; 'pt-BR': string }>) {
  assert.deepEqual(Object.keys(rows).sort(), catalog.sounds.map(row => row.stem).sort());
  for (const [stem, pair] of Object.entries(rows)) {
    for (const locale of ['en', 'pt-BR'] as const) {
      assert(typeof pair[locale] === 'string' && /^\[\S[^\]\n]*\]$/.test(pair[locale]), stem + ' ' + locale);
    }
  }
}

export function checkEffects() {
  const { total, delivered } = validateEffects(inventory);
  assert.equal(delivered, total);
  checkCaptions(captions);
  const extra = new Map(Object.entries({
    voice_huff:3, voice_chirp:3, voice_grumble:2, voice_whistle:2, voice_shake:2,
    pantanal_caiman:2, pantanal_bird:2, pantanal_wings:1, pantanal_taxi:1, pantanal_unbothered:1,
  }).map(([key, count]) => ['sfx_' + key, count] as const));
  const sources = new Set<string>(), hashes = new Set<string>();
  const paths = new Set(catalog.sounds.flatMap(row => row.files));
  assert.deepEqual([...paths].sort(), Object.keys(analysis).sort());
  let maxLufs = -Infinity, maxPeak = -Infinity, loops = 0;
  for (const row of catalog.sounds) {
    const { stem, files, loop, takes, bus } = row;
    const original = inventory.sounds.find(r => r.stem === stem);
    const group = stem.split('_')[1];
    const folder = group === 'ambience' ? 'ambience' : 'sfx';
    assert.equal(loop, original?.loop ?? (stem === 'sfx_pantanal_taxi'), stem);
    assert.equal(takes, original?.takes ?? extra.get(stem), stem);
    assert.equal(files.length, takes);
    const expectedBus = group === 'voice' ? 'voice'
      : group === 'ui' || stem === 'sfx_pantanal_unbothered' ? 'ui'
      : group === 'ambience' || stem === 'sfx_extra_crowd' || stem === 'sfx_extra_bossa' ? 'ambience' : 'sfx';
    assert.equal(bus, expectedBus, stem);
    if (original) assert.equal(captions[stem as keyof typeof captions].en, original.caption);
    for (const [i, path] of files.entries()) {
      assert.equal(path, 'audio/' + folder + '/' + stem + (loop ? '_loop_' : '_') + String(i+1).padStart(2,'0') + '.wav');
      const report = analysis[path as keyof typeof analysis];
      const runtime = readFileSync(asset(path));
      const hash = checkCopy(path, runtime, report.layers.length ? 'elevenlabs-paid' : 'original');
      assert.equal(report.sha256, hash, 'Re-measure ' + path);
      assert(!hashes.has(hash), 'Duplicate PCM take ' + path);
      hashes.add(hash);
      for (const master of report.layers) sources.add(master);
      const measured = checkWave(runtime, loop, path);
      assert.equal(measured.channels, report.channels, path);
      assert.equal(measured.seconds, report.seconds, path);
      assert(report.maxMomentaryLufs <= -20 && Math.abs(report.maxMomentaryLufs - measured.loudness) < 1, path);
      assert(Number.isFinite(report.peakDbtp) && report.peakDbtp <= -1, path);
      maxLufs = Math.max(maxLufs, measured.loudness);
      maxPeak = Math.max(maxPeak, report.peakDbtp);
      if (loop) loops++;
    }
  }
  assert.equal(hashes.size, total + [...extra.values()].reduce((a,b) => a+b));
  const masters = 'audio/sfx/sources/';
  assert.deepEqual([...sources].sort(), readdirSync(masters).filter(f => f.endsWith('.wav')).map(f => masters+f).sort());
  assert.deepEqual([...sources].sort(), Object.keys(layers).sort());
  for (const source of sources) {
    const meta = parse(readFileSync(source + '.prov.yaml','utf8'));
    assert.equal(meta.license, 'elevenlabs-paid');
    assert(meta.prompt.trim() && meta.settings.trim(), source);
    const layer = layers[source as keyof typeof layers];
    assert(layer.frames > 0 && layer.bytes >= layer.frames * 4 + 44, source);
    assert.deepEqual(sourceIdentity(readFileSync(source)), { hash:layer.sha256, size:layer.bytes });
  }
  return { total, files:hashes.size, loops, maxLufs, maxPeak, masters:sources.size };
}
