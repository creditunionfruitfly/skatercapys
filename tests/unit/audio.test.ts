import { expect, it, vi } from 'vitest';
import music from '../../audio/music/tracks.json' with { type: 'json' };
import effects from '../../audio/sfx/manifest.json' with { type: 'json' };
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
  expect(validateEffects(effects).total).toBe(102);
  for (const bad of [{stem: '../x'}, {caption:''}, {takes:0}, {takes:2}, {loop:false}, {status:'unknown'}, {status:'delivered'}]) {
    const sounds = [{...effects.sounds[0], ...bad}, ...effects.sounds.slice(1)];
    expect(() => validateEffects({...effects, sounds}, () => false)).toThrow();
  }
});
