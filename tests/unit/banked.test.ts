import { expect, it } from 'vitest';
import { createRun, type Motion } from '../../src/tricks/run.ts';

const center = { x:0, y:0, z:0 };
const marker = { center, half:center };
const gap = { id:'goal', name:'Goal', ptBR:'Gol', points:500, start:marker, end:marker };
function session() {
  const run = createRun();
  const step = (mode: Motion['mode']) => run.step({ held:0, pressed:0, released:0 }, {
    mode, spin:0, approach:0, backwards:false, noseManual:false, wallie:false,
    transfer:false, acidDrop:false, reverted:false,
  });
  return { step, run };
}

it('joins a challenge awarded on touchdown to that same combo once, preserving bonuses', () => {
  const { step, run } = session();
  step('manual');
  step('grounded');
  const points = run.score.points;
  run.bonus(100);
  run.specialGap(gap);
  run.specialGap(gap);
  expect(run.score.points).toBe((points + gap.points) * 2 + 100);
  expect(run.banked?.map(e=>e.id)).toEqual(['manual','gap:goal']);
  expect(run.gap).toEqual(gap);
  expect(run.discovered.has(gap.id)).toBe(true);
  step('grounded');
  expect(run.banked).toBeUndefined();
});

it('banks grounded gaps immediately, keeps airborne gaps pending and loses them on a bail', () => {
  const { step, run } = session();
  step('grounded');
  run.specialGap(gap);
  expect(run.score.points).toBe(500);
  step('air');
  run.specialGap(gap);
  expect(run.score.combo).toHaveLength(1);
  step('bail');
  run.specialGap(gap);
  expect(run.banked).toBeUndefined();
  expect(run.score.points).toBe(500);
});
