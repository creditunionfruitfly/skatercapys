import { existsSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import stages from '../../data/stages.json' with { type: 'json' };

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const isText = (value: unknown) => typeof value === 'string' && value.trim().length > 0;

export function validateMusic(value: unknown, exists = existsSync, warn = console.warn): void {
  if (!isRecord(value) || !Array.isArray(value.tracks) || value.tracks.length !== 12) {
    throw new Error('Expected a tracks array with twelve songs.');
  }
  const ids = new Set<number>();
  for (const song of value.tracks) {
    if (!isRecord(song)) throw new Error('Expected a track object.');
    const { id } = song;
    if (typeof id !== 'number' || !Number.isInteger(id) || id < 1 || id > 12 || ids.has(id)) {
      throw new Error(`Track ids must be unique integers from 1 to 12. Found ${id}.`);
    }
    ids.add(id);
    const file = `${String(id).padStart(2, '0')}.mp3`;
    if (song.file !== file || !isText(song.title) || !isText(song.artist)) {
      throw new Error(`Track ${id} needs file "${file}", a title and an artist.`);
    }
    for (const key of ['explicit', 'enabled']) {
      if (key in song && typeof song[key] !== 'boolean') throw new Error(`${file} needs a boolean ${key}.`);
    }
    if (!exists(`audio/music/${file}`)) warn(`Warning: missing audio/music/${file}`);
  }
  for (const key of ['introMovieTrackId', 'titleScreenTrackId']) {
    const id = value[key];
    if (id !== 1) {
      throw new Error(`${key} must refer to Track 01.`);
    }
  }
}

const expected = {
  roll: 7, push: 6, pop: 20, grind: 10, balance: 6, flip: 8, bail: 13, spike: 5, ui: 12, ambience: 12, extra: 3,
};

export function validateEffects(value: unknown, exists = existsSync) {
  assert(isRecord(value) && value.version === 1 && Array.isArray(value.sounds), 'Missing v1 sounds array');
  const files = new Set<string>();
  const counts = new Map<string, number>();
  const loops = new Set<string>();
  let delivered = 0;
  for (const entry of value.sounds) {
    assert(isRecord(entry), 'Expected a sound record');
    const { stem, caption, loop, takes, status } = entry;
    assert(typeof stem === 'string' && /^sfx_[a-z]+(_[a-z0-9]+)+$/.test(stem) && !stem.endsWith('_loop'), 'Invalid stem');
    const group = stem.split('_')[1]!;
    assert(Object.hasOwn(expected, group), `Unknown group ${group}`);
    assert(typeof loop === 'boolean' && isText(caption), `Missing loop or caption for ${stem}`);
    assert(status === 'planned' || status === 'delivered', `Invalid status for ${stem}`);
    assert(typeof takes === 'number' && Number.isInteger(takes) && takes >= 1 && takes <= 99, `Invalid takes for ${stem}`);
    counts.set(group, (counts.get(group) ?? 0) + takes);
    if (loop) loops.add(stem);
    for (let i = 1; i <= takes; i++) {
      const file = `${stem}${loop ? '_loop' : ''}_${String(i).padStart(2,'0')}.wav`;
      assert(!files.has(file), `Duplicate sound ${file}`);
      files.add(file);
      if (status === 'delivered') {
        assert(exists(`audio/${group === 'ambience' ? 'ambience' : 'sfx'}/${file}`), `Missing ${file}`);
        delivered++;
      }
    }
  }
  for (const [group, n] of Object.entries(expected)) assert.equal(counts.get(group), n, `Expected ${n} ${group} takes`);
  for (const stage of stages.stages.slice(1)) assert(loops.has('sfx_ambience_'+stage.id.replaceAll('-', '_')), stage.name);
  for (const surface of ['concrete','wood','metal','stone_mosaic','tile','marble','asphalt']) {
    assert(loops.has('sfx_roll_wheels_'+surface), surface);
  }
  return { total: files.size, delivered };
}
