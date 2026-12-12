import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { afterEach, expect, it, vi } from 'vitest';
import { createMusic } from '../../src/audio/music.ts';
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
    play = vi.fn(async () => { this.paused = false; });
    pause() { this.paused = true; }
    load() {}
    removeAttribute() { this.src = ''; }
  }
  const gain = { value: 1 };
  const connect = vi.fn();
  const close = vi.fn();
  const resume = vi.fn(async () => {});
  const gestures = new EventTarget();
  vi.stubGlobal('window', gestures);
  vi.stubGlobal('KeyboardEvent', class extends Event {});
  vi.stubGlobal('Element', class extends EventTarget {});
  vi.stubGlobal('Audio', Stream);
  vi.stubGlobal('AudioContext', class {
    createGain() { return { gain, connect }; }
    createMediaElementSource() { return { connect }; }
    resume = resume;
    close = close;
  });
  const music = createMusic(vi.fn());
  return { gain, music, gestures, close, connect, resume };
}

afterEach(() => { vi.unstubAllGlobals(); });

it('waits for the first gesture, shares one music bus and respects pause and mute', () => {
  const { music, gestures, gain, connect, close, resume } = setup();
  expect(music.track.title).toBe('Sk8r Capys');
  expect(music.audio.preload).toBe('none');
  expect(music.audio.loop).toBe(true);
  expect(music.audio.src).toBe('');
  gestures.dispatchEvent(new Event('pointerdown'));
  gestures.dispatchEvent(new Event('click'));
  expect(music.audio.play).toHaveBeenCalledOnce();
  expect(resume).toHaveBeenCalledOnce();
  expect(music.playing).toBe(true);
  music.volume = 0.2;
  expect(gain.value).toBe(0.2);
  music.muted = true;
  expect(gain.value).toBe(0);
  music.muted = false;
  expect(gain.value).toBe(0.2);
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
