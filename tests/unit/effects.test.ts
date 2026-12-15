import { afterEach, expect, it, vi } from 'vitest';
import { effects } from '../../src/audio/effects.ts';
import { prefs } from '../../src/save/preferences.ts';
import skater from '../../data/skater.json' with { type: 'json' };

function scene(fine = true) {
  vi.useFakeTimers();
  prefs.captions = true;
  const caption = { textContent: '', setAttribute: vi.fn() };
  const download = vi.fn(async (url: string) => ({ url, ok:true, arrayBuffer:async () => new ArrayBuffer(8) }));
  vi.stubGlobal('window',globalThis);
  vi.stubGlobal('fetch',download);
  vi.stubGlobal('matchMedia',() => ({ matches:fine }));
  vi.stubGlobal('document',{
    body:{ append:vi.fn() }, documentElement:{ lang:'en' }, createElement:() => caption,
  });
  const param = () => ({ value:0, setTargetAtTime:vi.fn() });
  const node = () => ({ connect:vi.fn((to:unknown) => to), disconnect:vi.fn() });
  const bus = vi.fn(() => node() as unknown as GainNode);
  const time = { currentTime:0 };
  const context = {
    get currentTime() { return time.currentTime; },
    decodeAudioData:vi.fn(async () => ({})),
    createBufferSource:vi.fn(() => ({
      ...node(), context:time, start:vi.fn(), stop:vi.fn(), playbackRate:param(), loop:false,
    })),
    createGain:vi.fn(() => ({ ...node(), gain:param() })),
    createPanner:vi.fn(() => ({ ...node(), positionX:param(), positionZ:param(), panningModel:'' })),
  };
  const player = { context:context as unknown as AudioContext | undefined, bus };
  const fx = effects(player);
  return { fx, context, download, bus, caption, time, player };
}

afterEach(() => {
  prefs.captions = false;
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('routes gameplay, Spike, menu and ambience to their own buses and pans world sources', async () => {
  const { fx, bus, context } = scene();
  await fx.fire('voice_huff',.6,1.15,-.4);
  await fx.fire('push_quad');
  await fx.fire('ui_select');
  fx.loop('environment','ambience_pantanal');
  await vi.advanceTimersByTimeAsync(0);
  expect(bus.mock.calls).toEqual([['voice'],['sfx'],['ui'],['ambience']]);
  expect(context.createPanner).toHaveBeenCalledTimes(2);
  const pan = context.createPanner.mock.results[0]!.value;
  expect(pan.panningModel).toBe('HRTF');
  expect(pan.positionX.value).toBe(-.4);
  expect(pan.positionZ.value).toBe(-1);
  const sources = context.createBufferSource.mock.results.map(r => r.value);
  expect(sources[0].playbackRate.value).toBeCloseTo(1.15 * skater.voicePitch);
  expect(sources[3].loop).toBe(true);
  fx.silence();
  for (const i of [0,1,3]) expect(sources[i].stop).toHaveBeenCalledOnce();
  expect(sources[2].stop).not.toHaveBeenCalled();
});

it('keeps only the latest surface across async decodes, updates the same loop and honors silence', async () => {
  const { fx, context } = scene(false);
  fx.loop('contact','roll_wheels_concrete');
  fx.loop('contact','roll_wheels_wood');
  fx.loop('contact','roll_wheels_wood',.8,1.2,.3);
  await vi.advanceTimersByTimeAsync(0);
  expect(context.createBufferSource).toHaveBeenCalledOnce();
  const source = context.createBufferSource.mock.results[0]!.value;
  expect(source.playbackRate.setTargetAtTime).toHaveBeenCalledWith(1.2,0,.035);
  const pan = context.createPanner.mock.results[0]!.value;
  expect(pan.panningModel).toBe('equalpower');
  expect(pan.positionX.setTargetAtTime).toHaveBeenCalledWith(.3,0,.04);
  fx.loop('contact','roll_wheels_wood',.2,.9,-.1);
  expect(source.playbackRate.setTargetAtTime).toHaveBeenLastCalledWith(.9,0,.035);
  fx.loop('contact','roll_wheels_metal');
  const shot = fx.fire('bail_clatter');
  fx.silence();
  await shot;
  expect(context.createBufferSource).toHaveBeenCalledOnce();
  expect(source.stop).toHaveBeenCalledOnce();
});

it('retries failed requests without polling a broken loop on every tick or decoding twice', async () => {
  const { fx, context, download, time } = scene();
  download.mockRejectedValueOnce(new Error('offline'));
  fx.loop('contact','roll_wheels_wood');
  await vi.advanceTimersByTimeAsync(0);
  for (let i = 0; i < 60; ++i) fx.loop('contact','roll_wheels_wood',i/60);
  expect(download).toHaveBeenCalledOnce();
  time.currentTime = 6;
  fx.loop('contact','roll_wheels_wood');
  await vi.advanceTimersByTimeAsync(0);
  expect(context.createBufferSource).toHaveBeenCalledOnce();
  context.decodeAudioData.mockRejectedValueOnce(new Error('bad data'));
  await fx.fire('ui_back');
  await Promise.all([fx.fire('ui_back'),fx.fire('ui_back')]);
  expect(download).toHaveBeenCalledTimes(4);
  expect(context.createBufferSource).toHaveBeenCalledTimes(3);
  fx.prime();
  const calls = download.mock.calls.length;
  fx.prime();
  await fx.fire('ui_back');
  expect(download).toHaveBeenCalledTimes(calls);
  expect(download.mock.calls.every(([file]) => file.endsWith('.wav'))).toBe(true);
});

it('shows localized paired cues even without WebAudio and clears them on pause or expiry', async () => {
  const { fx, caption, player } = scene();
  expect(caption.setAttribute).toHaveBeenCalledWith('aria-live','polite');
  await fx.fire('ui_move');
  expect(caption.textContent).toBe('');
  await fx.fire('pantanal_caiman');
  await fx.fire('pantanal_bird');
  fx.loop('wake','pantanal_taxi');
  expect(caption.textContent).toBe('[Caiman snaps] [Bird chirps]');
  fx.silence();
  expect(caption.textContent).toBe('');
  document.documentElement.lang = 'pt-BR';
  player.context = undefined;
  await fx.fire('voice_grumble');
  expect(caption.textContent).toBe('[Spike resmunga]');
  await vi.advanceTimersByTimeAsync(1400);
  expect(caption.textContent).toBe('');
  prefs.captions = false;
  await fx.fire('voice_whistle');
  expect(caption.textContent).toBe('');
});

it.each([
  ['en', '[Board pops]', '[Nose pops]', '[Hard landing]'],
  ['pt-BR', '[Estalo do skate]', '[Estalo do bico do skate]', '[Pouso pesado]'],
] as const)('captions the halfpipe launch and return in %s without an audio context', async (lang,ollie,nollie,landing) => {
  const { fx, caption, player } = scene();
  player.context = undefined;
  document.documentElement.lang = lang;
  await fx.fire('pop_ollie');
  expect(caption.textContent).toBe(ollie);
  await vi.advanceTimersByTimeAsync(1600);
  await fx.fire('pop_heavy');
  expect(caption.textContent).toBe(landing);
  fx.silence();
  await fx.fire('pop_nollie');
  expect(caption.textContent).toBe(nollie);
});
