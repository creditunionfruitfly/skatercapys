/** FFMPEG=/path/to/ffmpeg node tools/audio/import-music.ts */
import { strict as assert } from 'node:assert';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, createReadStream, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { parse } from 'yaml';
import catalog from '../../audio/music/tracks.json' with { type: 'json' };
import { validateMusic } from './validate.ts';

validateMusic(catalog, undefined, message => { throw new Error(message); });
const target = -16;
const output = 'public/assets/audio/music';
mkdirSync(output, { recursive: true });

async function measure(track: (typeof catalog.tracks)[number]) {
  const path = 'audio/music/' + track.file;
  const license = parse(readFileSync(path + '.prov.yaml', 'utf8')).license;
  assert.equal(license, 'owner-licensed', path);
  const hash = createHash('sha256');
  for await (const bytes of createReadStream(path)) hash.update(bytes);
  // The decoder streams to a null sink. Only loudness statistics reach the importer.
  const scan = spawnSync(process.env.FFMPEG ?? 'ffmpeg', [
    '-nostdin', '-nostats', '-hide_banner', '-xerror', '-i', path, '-map', '0:a:0',
    '-af', 'ebur128=peak=true:framelog=verbose', '-progress', 'pipe:1', '-f', 'null', '-',
  ], { encoding: 'utf8' });
  if (scan.error) throw scan.error;
  assert.equal(scan.status, 0, 'Could not scan ' + path + '. Fetch the full source with Git LFS.');
  const seconds = Number([...scan.stdout.matchAll(/^out_time_us=(\d+)/gm)].at(-1)?.[1]) / 1e6;
  const report = scan.stderr.slice(scan.stderr.lastIndexOf('Summary:'));
  const lufs = Number(/\bI:\s*(-?[\d.]+) LUFS/.exec(report)?.[1]);
  const peakDbtp = Number(/Peak:\s*(-?[\d.]+) dB/.exec(report)?.[1]);
  assert(seconds > 0 && Number.isFinite(lufs) && Number.isFinite(peakDbtp), 'Incomplete R128 statistics for ' + path);
  const gain = Number((10 ** (Math.min(target - lufs, -1 - peakDbtp) / 20)).toFixed(6));
  return { ...track, path, url: 'pool/' + hash.digest('hex') + '.mp3', seconds, lufs, peakDbtp, gain };
}

// Validate every master before publishing any part of the playlist.
const tracks = [];
for (const track of catalog.tracks) tracks.push(await measure(track));
for (const { file, path, id } of tracks) {
  copyFileSync(path, output + '/' + file);
  const intro = id === 1 ? ' for the title screen and intro' : '';
  const credit = readFileSync(path + '.prov.yaml', 'utf8').trimEnd();
  writeFileSync(output + '/' + file + '.prov.yaml', credit + '\nnotes: Byte-for-byte runtime copy of ' + path + intro + '.\n');
}
writeFileSync('audio/music/tracks.built.json', JSON.stringify({ ...catalog, target, tracks }, null, 2) + '\n');
console.table(tracks.map(({file, seconds, lufs, peakDbtp, gain}) => ({file, seconds, lufs, peakDbtp, gain})));
