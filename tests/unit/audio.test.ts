import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import music from '../../audio/music/tracks.json' with { type: 'json' };
import effects from '../../audio/sfx/manifest.json' with { type: 'json' };
import captions from '../../data/captions.json' with { type: 'json' };
import { checkCaptions, checkSongs, checkWave, sourceIdentity } from '../../tools/audio/quality.ts';
import { validateEffects, validateMusic } from '../../tools/audio/validate.ts';

it('requires two references to Track 01', () => {
  for (const key of ['introMovieTrackId', 'titleScreenTrackId']) {
    for (const id of [undefined, null, 2, '1']) {
      expect(() => validateMusic({ ...music, [key]: id })).toThrow(/Track 01/);
    }
  }
});

it('checks song fields and warns only for missing recordings, accepting LFS pointers', () => {
  const warn = vi.fn();
  validateMusic(music, path => path !== 'audio/music/09.mp3', warn);
  expect(warn).toHaveBeenCalledExactlyOnceWith('Warning: missing audio/music/09.mp3');
  for (const bad of [{id: 2}, {id: 0}, {id: 1.5}, {artist: ''}, {title: '  '}, {file: '1.mp3'}, {explicit: 0}, {enabled: 'yes'}]) {
    expect(() => validateMusic({...music, tracks: [{...music.tracks[0], ...bad}, ...music.tracks.slice(1)]})).toThrow();
  }
  for (const bad of [null, [], {}, {tracks: music.tracks.slice(1)}]) expect(() => validateMusic(bad)).toThrow();
});

it('requires captions, valid stems, positive counts, loop flags and delivered files', () => {
  expect(validateEffects(effects)).toEqual({total:102, delivered:102});
  for (const bad of [{stem: '../x'}, {caption:''}, {takes:0}, {takes:2}, {loop:false}, {status:'unknown'}]) {
    const sounds = [{...effects.sounds[0], ...bad}, ...effects.sounds.slice(1)];
    expect(() => validateEffects({...effects, sounds}, () => true)).toThrow();
  }
  expect(() => validateEffects(effects, () => false)).toThrow(/Missing sfx_roll/);
});

it('checks all 12 master copies, measured gains and content-addressed URLs', () => {
  checkSongs();
  const path = 'public/assets/audio/music/01.mp3';
  const bytes = readFileSync(path);
  const { hash } = sourceIdentity(bytes);
  const pointer = Buffer.from(`version https://git-lfs.github.com/spec/v1\noid sha256:${hash}\nsize ${bytes.length}\n`);
  expect(sourceIdentity(pointer)).toEqual(sourceIdentity(bytes));
  expect(sourceIdentity(Buffer.concat([pointer, Buffer.of(1)]))).not.toEqual(sourceIdentity(bytes));
});

it('requires both languages, including the additional wetland and vocal cues', () => {
  checkCaptions(captions);
  for (const id of ['sfx_pantanal_caiman','sfx_voice_shake','sfx_ui_goal'] as const) {
    expect(() => checkCaptions({ ...captions, [id]: { ...captions[id], 'pt-BR':'[]' } })).toThrow();
  }
});

it('finds seam clicks, silent loops, wrong rates and excessive loudness from the actual waveform', () => {
  const file = 'public/assets/audio/sfx/sfx_roll_wheels_wood_loop_01.wav';
  const wav = readFileSync(file);
  expect(checkWave(wav, true, file).loudness).toBeLessThanOrEqual(-20);
  const click = Buffer.from(wav);
  click.writeInt16LE(14000, 44);
  expect(() => checkWave(click,true,file)).toThrow(/discontinuity/);
  const wrong = Buffer.from(wav);
  wrong.writeUInt32LE(8000, 24);
  expect(() => checkWave(wrong,true,file)).toThrow(/PCM/);
  const silent = Buffer.from(wav).fill(0,44);
  expect(() => checkWave(silent,true,file)).toThrow(/drops out/);
  const loud = Buffer.from(wav);
  for (let i = 44; i < loud.length; i += 2) loud.writeInt16LE(Math.round(20000*Math.sin(.07*i)),i);
  expect(() => checkWave(loud,false,file)).toThrow(/loudness/);
});
