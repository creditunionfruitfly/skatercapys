import catalog from '../../audio/sfx/catalog.json' with { type: 'json' };
import captions from '../../data/captions.json' with { type: 'json' };
import skater from '../../data/skater.json' with { type: 'json' };
import { assetUrl } from '../core/assets.ts';
import { createRng } from '../core/rng.ts';
import { prefs, type Bus } from '../save/preferences.ts';
import type { Player } from './music.ts';

export const sounds = catalog.sounds;
export type Effects = ReturnType<typeof effects>;
const bank = new Map(sounds.map(row => [row.stem.slice(4), row]));
type Voice = { source: AudioBufferSourceNode; gain: GainNode; group: string; pan?: PannerNode };
type Loop = { name: string; level: number; pitch: number; x: number; voice?: Voice; retryAfter?: number };

export function effects(music: Pick<Player, 'context' | 'bus'>) {
  const buffers = new Map<string,Promise<AudioBuffer>>();
  const loops = new Map<string,Loop>();
  const active = new Set<Voice>();
  const rng = createRng('foley');
  const last = new Map<string,number>();
  let epoch = 0, timeout = 0;
  const caption = document.createElement('div');
  const recent: string[] = [];
  caption.id = 'captions';
  caption.setAttribute('aria-live', 'polite');
  document.body.append(caption);

  function decode(path: string, ctx: AudioContext) {
    let buffer = buffers.get(path);
    if (!buffer) {
      buffer = fetch(assetUrl(path)).then(response => {
        if (!response.ok) throw new Error('Audio unavailable');
        return response.arrayBuffer();
      }).then(bytes => ctx.decodeAudioData(bytes)).catch(error => {
        buffers.delete(path);
        throw error;
      });
      buffers.set(path,buffer);
    }
    return buffer;
  }
  function stop(voice: Voice) {
    const now = voice.source.context.currentTime;
    voice.gain.gain.setTargetAtTime(0,now,.012);
    voice.source.stop(now+.06);
    active.delete(voice);
  }
  function position(voice: Voice, level: number, pitch: number, x: number) {
    const now = voice.source.context.currentTime;
    voice.source.playbackRate.setTargetAtTime(pitch, now, .035);
    voice.gain.gain.setTargetAtTime(level, now, .025);
    voice.pan?.positionX.setTargetAtTime(x, now, .04);
  }
  function clearCaptions() {
    clearTimeout(timeout);
    recent.length = 0;
    caption.textContent = '';
  }
  async function fire(name: string, level = 1, pitch = 1, x = 0, loop?: Loop, take?: number) {
    const row = bank.get(name);
    const ctx = music.context;
    if (!row || (take !== undefined && !row.files[take])) return;
    const generation = epoch;
    if (prefs.captions && !['ui_move','ui_select','ui_back'].includes(name) && (!loop || !recent.length)) {
      const text = captions[row.stem as keyof typeof captions];
      const line = text[document.documentElement.lang === 'pt-BR' ? 'pt-BR' : 'en'];
      // Keep paired gameplay events readable when a single tick fires several cues.
      const prior = recent.indexOf(line);
      if (prior >= 0) recent.splice(prior,1);
      recent.push(line);
      if (recent.length > 3) recent.shift();
      caption.textContent = recent.join(' ');
      clearTimeout(timeout);
      timeout = window.setTimeout(clearCaptions,1350);
    }
    if (!ctx) return;
    let index = take ?? rng.int(0, row.files.length - 1);
    if (take === undefined && last.get(name) === index) index = (index + 1) % row.files.length;
    last.set(name, index);
    const path = row.files[index]!;
    let buffer: AudioBuffer;
    try { buffer = await decode(path,ctx); } catch {
      // A loop is requested every tick. Back off on network errors.
      if (loop) loop.retryAfter = ctx.currentTime + 5;
      return;
    }
    if (generation !== epoch || (loop && ![...loops.values()].includes(loop))) return;
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    const voice: Voice = { source, gain, group:row.bus };
    source.buffer = buffer;
    source.loop = !!loop;
    source.connect(gain);
    const bus = music.bus(row.bus as Bus);
    if (row.bus === 'sfx' || row.bus === 'voice') {
      const pan = voice.pan = ctx.createPanner();
      pan.panningModel = matchMedia('(pointer:fine)').matches ? 'HRTF' : 'equalpower';
      pan.positionZ.value = -1;
      pan.positionX.value = x;
      gain.connect(pan).connect(bus);
      if (row.bus === 'voice') pitch *= skater.voicePitch;
    } else gain.connect(bus);
    if (loop) {
      loop.voice = voice;
      gain.gain.value = 0;
      position(voice,loop.level,loop.pitch,loop.x);
    } else {
      gain.gain.value = level;
      source.playbackRate.value = pitch;
      if (active.size >= 18) stop(active.values().next().value!);
      active.add(voice);
    }
    source.onended = () => {
      source.disconnect();
      gain.disconnect();
      voice.pan?.disconnect();
      active.delete(voice);
    };
    source.start();
  }
  function loop(key: string, name = '', level = 1, pitch = 1, x = 0) {
    if (!music.context) return;
    const prev = loops.get(key);
    if (prev && prev.name === name && (prev.retryAfter ?? Infinity) > music.context.currentTime) {
      if (prev.level === level && prev.pitch === pitch && prev.x === x) return;
      prev.level = level;
      prev.pitch = pitch;
      prev.x = x;
      if (prev.voice) position(prev.voice,level,pitch,x);
      return;
    }
    if (prev?.voice) stop(prev.voice);
    if (!name) { loops.delete(key); return; }
    const next = { name, level, pitch, x };
    loops.set(key,next);
    void fire(name,level,pitch,x,next);
  }
  function silence() {
    ++epoch;
    for (const key of loops.keys()) loop(key);
    for (const voice of active) if (voice.group !== 'ui') stop(voice);
    clearCaptions();
  }
  function prime() {
    const ctx = music.context;
    if (!ctx) return;
    for (const name of ['push_quad','push_upright','pop_ollie','pop_land_wood','roll_wheels_wood','ui_select','ui_move','ui_back']) {
      for (const path of bank.get(name)!.files) void decode(path,ctx).catch(() => {});
    }
  }
  return { fire, loop, silence, prime };
}
