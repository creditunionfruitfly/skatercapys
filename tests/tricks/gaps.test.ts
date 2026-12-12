import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import stages from '../../data/stages.json' with { type: 'json' };
import { readGaps } from '../../src/stages/gaps.ts';
import { createRun, type Motion } from '../../src/tricks/run.ts';

const bytes = readFileSync('public/assets/art/stages/testpark/park.glb');
const { scene } = await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer, '');
const gaps = readGaps(scene, stages.stages[0]!.gaps!);

function line(z = 0) {
  const run = createRun({gaps});
  const frame = {held: 0, pressed: 0, released: 0};
  const tick = (x: number, mode: Motion['mode'] = 'manual') => {
    run.step(frame, {
      position: {x,y:0,z}, mode, spin: 0, approach: 0, backwards: false, noseManual: false,
      wallie: false, transfer: false, acidDrop: false, reverted: false,
    });
  };
  return { run, tick };
}

it('replays the marked stripe gap, credits the combo and preserves the gap for pause', () => {
  const { run, tick } = line();
  for (const x of [0, .9, 1.1, 2, 3.9, 4, 4.1, 5]) tick(x);
  expect(run.gap?.name).toBe('Over the Stripes');
  expect(run.score.combo.map(move => move.id)).toEqual(['manual','gap:stripe']);
  tick(6,'grounded');
  expect(run.score.points).toBe((50 + 6 + 150) * 2);
  expect([...run.discovered]).toEqual(['stripe']);
});

it('sweeps both markers at speed, resets on reversal and can repeat the crossing', () => {
  const { run, tick } = line(5);
  for (const x of [-2,-14,-12,-2,-2,-14,-12,-2]) tick(x);
  expect(run.score.combo.filter(move => move.id === 'gap:rail').map(move => move.points)).toEqual([350,350]);
  expect(run.discovered.size).toBe(1);
});

it('cancels a gap on reversal, bail, or banking before the second marker', () => {
  for (const mode of ['manual','grounded','bail'] as const) {
    const { run, tick } = line();
    tick(0);
    tick(2);
    tick(mode === 'manual' ? 1.6 : 3, mode);
    tick(5);
    expect(run.discovered.size).toBe(0);
  }
});
