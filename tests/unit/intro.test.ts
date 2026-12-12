import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { pantanal as film } from '../../tools/engine/film-replay.ts';

it.each([
  ['intro.mp4', 1920, 1080, 25_000_000],
  ['intro-720p.mp4', 1280, 720, 7_000_000],
] as const)('ships silent fast-start AVC %s timed to the 60 Hz input edit', (file, width, height, limit) => {
  const bytes = readFileSync('public/assets/art/films/' + file);
  expect(bytes.length).toBeLessThan(limit);
  const header = bytes.subarray(0, bytes.indexOf('mdat'));
  expect(header.indexOf('moov')).toBeGreaterThan(0);
  expect(header.includes('soun')).toBe(false);
  expect(header.includes('avcC')).toBe(true);
  const track = header.indexOf('tkhd');
  expect(track).toBeGreaterThan(0);
  expect(header.readUInt8(track + 4)).toBe(0);
  expect(header.readUInt32BE(track + 80) / 65536).toBe(width);
  expect(header.readUInt32BE(track + 84) / 65536).toBe(height);
  const frames = film.shots.reduce((count, shot) => count +
    (shot.frames.reduce((sum, block) => sum + block.ticks, 0) - shot.pre) / (shot.slow ? 1 : 2), 0);
  const clock = header.indexOf('mvhd');
  expect(header.readUInt8(clock + 4)).toBe(0);
  expect(header.readUInt32BE(clock + 20) / header.readUInt32BE(clock + 16)).toBeCloseTo(frames / 30, 2);
  expect(header.readUInt32BE(header.indexOf('stsz') + 12)).toBe(frames);
});
