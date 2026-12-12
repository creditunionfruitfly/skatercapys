// S00-7 extends these metadata checks to the effects inventory.
import { existsSync, readFileSync } from 'node:fs';

const music = 'audio/music/tracks.json';
const effects = 'audio/sfx/manifest.json';
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const isText = (value: unknown) => typeof value === 'string' && value.trim().length > 0;

function validateMusic(value: unknown): void {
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
    if (!existsSync(`audio/music/${file}`)) console.warn(`Warning: missing audio/music/${file}`);
  }
  for (const key of ['introMovieTrackId', 'titleScreenTrackId']) {
    const id = value[key];
    if (key in value && (typeof id !== 'number' || !ids.has(id))) {
      throw new Error(`${key} must refer to a track id.`);
    }
  }
}

for (const file of [music, effects]) {
  if (file === effects && !existsSync(file)) {
    console.log(`${file} is due in S00-7.`);
    continue;
  }
  try {
    const data: unknown = JSON.parse(readFileSync(file, 'utf8'));
    if (file === music) validateMusic(data);
    console.log(`${file} OK`);
  } catch (error) {
    console.error(`${file}: ${(error as Error).message}`);
    process.exitCode = 1;
  }
}
