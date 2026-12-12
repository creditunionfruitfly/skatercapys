import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { film } from '../../tools/engine/film-replay.ts';

it('ships a silent fast-start 1080p AVC movie timed to the 60 Hz input edit', () => {
  const bytes = readFileSync('public/assets/art/films/intro.mp4');
  expect(bytes.length).toBeLessThan(25_000_000);
  const header = bytes.subarray(0, bytes.indexOf('mdat'));
  expect(header.indexOf('moov')).toBeGreaterThan(0);
  expect(header.includes('soun')).toBe(false);
  expect(header.includes('avcC')).toBe(true);
  const track = header.indexOf('tkhd');
  expect(track).toBeGreaterThan(0);
  expect(header.readUInt8(track + 4)).toBe(0);
  expect(header.readUInt32BE(track + 80) / 65536).toBe(1920);
  expect(header.readUInt32BE(track + 84) / 65536).toBe(1080);
  const frames = film.shots.reduce((count, shot) => count +
    (shot.frames.reduce((sum, block) => sum + block.ticks, 0) - shot.pre) / (shot.slow ? 1 : 2), 0);
  const clock = header.indexOf('mvhd');
  expect(header.readUInt8(clock + 4)).toBe(0);
  expect(header.readUInt32BE(clock + 20) / header.readUInt32BE(clock + 16)).toBeCloseTo(frames / 30, 2);
  expect(header.readUInt32BE(header.indexOf('stsz') + 12)).toBe(frames);
});
