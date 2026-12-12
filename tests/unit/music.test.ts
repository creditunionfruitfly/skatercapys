import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createMusic, tracks } from '../../src/audio/music.ts';
import { defaults, prefs } from '../../src/save/preferences.ts';
import { assetUrl } from '../../src/core/assets.ts';
import catalog from '../../audio/music/tracks.json' with { type: 'json' };

it('streams exactly the original bytes for the title and intro, including in runtime-only LFS checkouts', () => {
  expect(catalog.introMovieTrackId).toBe(1);
  expect(catalog.titleScreenTrackId).toBe(1);
  const path = 'audio/music/01.mp3';
  const source = readFileSync(path);
  const runtime = readFileSync(`public/assets/${path}`);
  const hash = (data: Buffer) => createHash('sha256').update(data).digest('hex');
  const pointer = /^version https:\/\/git-lfs.github.com\/spec\/v1\noid sha256:([0-9a-f]{64})\nsize (\d+)\n$/
    .exec(source.subarray(0, 200).toString());
  expect(hash(runtime)).toBe(pointer?.[1] ?? hash(source));
  expect(runtime.length).toBe(pointer ? Number(pointer[2]) : source.length);
});

function setup() {
  class Stream extends EventTarget {
    paused = true;
    src = '';
    currentTime = 0;
    play = vi.fn(async () => { this.paused = false; });
    pause() { this.paused = true; }
    load = vi.fn();
    removeAttribute() { this.src = ''; }
  }
  const gain = { value: 1 };
  const connect = vi.fn();
  const close = vi.fn();
  const resume = vi.fn(async () => {});
  const gestures = new EventTarget();
  let first = true;
  vi.stubGlobal('window', gestures);
  vi.stubGlobal('KeyboardEvent', class extends Event {});
  vi.stubGlobal('Element', class extends EventTarget {});
  vi.stubGlobal('Audio', Stream);
  vi.stubGlobal('AudioContext', class {
    createGain() {
      const node = { gain: first ? gain : { value: 1 }, connect };
      first = false;
      return node;
    }
    createMediaElementSource() { return { connect }; }
    resume = resume;
    close = close;
  });
  const music = createMusic(vi.fn());
  return { gain, music, gestures, close, connect, resume };
}

beforeEach(() => {
  Object.assign(prefs, { disabled: [], volumes: { ...defaults }, muted: false });
  const store = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => store.get(key) ?? '{"record":501}',
    setItem: (key: string, value: string) => store.set(key, value),
  });
});
afterEach(() => { vi.unstubAllGlobals(); });

it('waits for the first gesture, shares one music bus and respects pause and mute', () => {
  const { music, gestures, gain, connect, close, resume } = setup();
  expect(music.track.title).toBe('Sk8r Capys');
  expect(music.audio.preload).toBe('none');
  expect(music.audio.loop).toBe(false);
  expect(music.audio.src).toBe('');
  gestures.dispatchEvent(new Event('pointerdown'));
  gestures.dispatchEvent(new Event('click'));
  expect(music.audio.play).toHaveBeenCalledOnce();
  expect(resume).toHaveBeenCalledOnce();
  expect(music.playing).toBe(true);
  music.volume = 0.2;
  expect(gain.value).toBeCloseTo(0.2 * music.track.gain);
  music.muted = true;
  expect(gain.value).toBe(0);
  music.muted = false;
  expect(gain.value).toBeCloseTo(0.2 * music.track.gain);
  music.toggle();
  gestures.dispatchEvent(new Event('keydown'));
  expect(music.playing).toBe(false);
  music.toggle();
  expect(music.playing).toBe(true);
  expect(connect).toHaveBeenCalledTimes(2);
  music.dispose();
  expect(music.audio.src).toBe('');
  expect(close).toHaveBeenCalledOnce();
});

it('retries autoplay denial on the next interaction, and media failures on explicit play', async () => {
  const { music } = setup();
  const pause = vi.spyOn(music.audio, 'pause');
  vi.mocked(music.audio.play).mockRejectedValueOnce(new DOMException('', 'NotAllowedError'));
  music.interact();
  await vi.waitFor(() => expect(pause).toHaveBeenCalledOnce());
  music.interact();
  expect(music.playing).toBe(true);
  music.audio.dispatchEvent(new Event('error'));
  expect(music.failed).toBe(true);
  music.interact();
  expect(music.playing).toBe(false);
  music.play();
  expect(music.failed).toBe(false);
  expect(music.playing).toBe(true);
  music.dispose();
});

it('streams each enabled track once per shuffle and announces once per song across pauses', () => {
  const { music, gain } = setup();
  const announced = vi.fn();
  music.audio.addEventListener('nowplaying', announced);
  const ids = tracks.map(t => t.id);
  music.interact();
  let last = 0;
  for (let cycle = 0; cycle < 3; ++cycle) {
    const heard = new Set<number>();
    for (let i = 0; i < ids.length; ++i) {
      expect(music.track.id).not.toBe(last);
      expect(music.audio.src).toBe(assetUrl(music.track.path));
      expect(gain.value).toBeCloseTo(defaults.music * music.track.gain);
      music.audio.dispatchEvent(new Event('playing'));
      music.pause();
      music.play();
      music.audio.dispatchEvent(new Event('playing'));
      heard.add(last = music.track.id);
      music.audio.dispatchEvent(new Event('ended'));
    }
    expect(heard).toEqual(new Set(ids));
    expect(announced).toHaveBeenCalledTimes((cycle + 1) * ids.length);
  }
  music.dispose();
});

it('skips disabled history, switches off the last song and respects a deliberate pause', () => {
  const { music } = setup();
  music.play();
  music.select(4);
  music.select(8);
  music.setEnabled(4,false);
  music.select(4);
  expect(music.track.id).toBe(8);
  music.previous();
  expect(music.track.id).toBe(1);
  music.setEnabled(1,false);
  expect(music.track.id).not.toBe(1);
  expect(music.playing).toBe(true);
  music.pause();
  music.setEnabled(music.track.id,false);
  music.interact();
  expect(music.playing).toBe(false);
  for (const { id } of tracks) music.setEnabled(id,false);
  expect(music.next()).toBe(false);
  music.previous();
  music.play();
  expect(music.playing).toBe(false);
  music.setEnabled(4,true);
  expect(music.track.id).toBe(4);
  expect(music.playing).toBe(false);
  music.play();
  music.audio.currentTime = 120;
  music.audio.dispatchEvent(new Event('ended'));
  expect(music.track.id).toBe(4);
  expect(music.audio.currentTime).toBe(0);
  expect(music.playing).toBe(true);
  music.dispose();
});

it('persists playlist, mute and gain across reloads without overwriting unrelated save data', async () => {
  const { music } = setup();
  const write = vi.spyOn(localStorage, 'setItem');
  music.setEnabled(1,false);
  music.setEnabled(3,false);
  music.setEnabled(3,true);
  music.setEnabled(400,false);
  music.volume = .27;
  music.muted = true;
  const [key, data] = write.mock.calls.at(-1)!;
  expect(key).toMatch(/^skatercapys-/);
  expect(JSON.parse(data)).toMatchObject({ record:501, settings:{ disabled:[1], muted:true, volumes:{music:.27} } });
  music.dispose();
  vi.resetModules();
  const restored = (await import('../../src/audio/music.ts')).createMusic(vi.fn());
  expect(restored.enabled(1)).toBe(false);
  expect(restored.track.id).toBe(2);
  expect(restored.volume).toBeCloseTo(.27);
  expect(restored.muted).toBe(true);
  const intro = vi.fn(() => true);
  vi.stubGlobal('document', { getElementById: intro });
  restored.interact();
  expect(restored.playing).toBe(false);
  expect(restored.context).toBeDefined();
  intro.mockReturnValue(false);
  restored.interact();
  expect(restored.playing).toBe(true);
  expect(restored.bus('music').gain.value).toBe(0);
  for (const bus of ['ui','sfx','voice','ambience'] as const) {
    expect(restored.bus(bus).gain.value).toBe(defaults[bus]);
    expect(restored.bus(bus)).toBe(restored.bus(bus));
  }
  restored.dispose();
});

it('tries every available song at most once on failed auto-advance, then waits for explicit retry', () => {
  const { music } = setup();
  music.setEnabled(3,false);
  music.play();
  music.audio.dispatchEvent(new Event('ended'));
  const tried = new Set<number>();
  for (let i = 0; i < tracks.length && music.playing; ++i) {
    expect(tried.has(music.track.id)).toBe(false);
    tried.add(music.track.id);
    music.audio.dispatchEvent(new Event('error'));
  }
  expect(tried).toEqual(new Set(tracks.filter(t => t.id !== 3).map(t => t.id)));
  expect(music.failed).toBe(true);
  music.interact();
  expect(music.playing).toBe(false);
  const reloads = vi.mocked(music.audio.load).mock.calls.length;
  music.select(music.track.id);
  expect(music.audio.load).toHaveBeenCalledTimes(reloads + 1);
  expect(music.failed).toBe(false);
  expect(music.playing).toBe(true);
  music.dispose();
});

it('ignores a superseded play request even if the replacement track has not started', async () => {
  const { music } = setup();
  let reject!: (error: Error) => void;
  vi.mocked(music.audio.play).mockReturnValueOnce(new Promise<void>((_, fail) => { reject = fail; }));
  music.play();
  music.setEnabled(1,false);
  const replacement = music.track.id;
  reject(new DOMException('', 'AbortError'));
  await new Promise(resolve => setTimeout(resolve,0));
  expect(music.failed).toBe(false);
  expect(music.track.id).toBe(replacement);
  expect(music.playing).toBe(false);
  music.dispose();
  music.interact();
  expect(music.audio.play).toHaveBeenCalledOnce();
});
