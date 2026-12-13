import { expect, it } from 'vitest';
import { button } from '../../src/input/layouts.ts';
import { createRun, type Motion } from '../../src/tricks/run.ts';
import { bank, bail, emptyScore, extend, idle, link } from '../../src/tricks/score.ts';

const motion: Motion = {
  mode: 'air', spin: 0, approach: 0, backwards: false, noseManual: false,
  wallie: false, transfer: false, acidDrop: false, reverted: false,
};

it('banks spin and repetitions, latches boost until bail, and loses only pending points', () => {
  const base = emptyScore();
  let score = base;
  for (let i = 0; i < 6; ++i) score = link(score, 'kickflip');
  expect(base.combo).toHaveLength(0);
  expect(score.combo.map(move => move.points)).toEqual([100,75,50,25,10,10]);
  score = extend(score, 0, false, 2);
  expect(bank(score)).toMatchObject({points: 2820, meter: 28.2});
  for (let i = 0; i < 5; ++i) score = link(score, 'swoop-flip');
  score = bank(score);
  const points = score.points;
  expect(score).toMatchObject({meter: 100, boosted: true});
  for (let i = 0; i < 60; ++i) score = idle(score);
  expect(score).toMatchObject({meter: 97, boosted: true});
  expect(bail(link(score, 'impossible'))).toMatchObject({points, boosted: false, meter: 0, combo: []});
});

it.each([['indy',250], ['5-0',175], ['blunt-stall',225], ['manual',100]] as const)(
  'adds exactly one second of %s', (id, total) => {
    let score = link(emptyScore(), id);
    for (let i = 0; i < 60; ++i) score = extend(score, 0, true, 0);
    expect(score.subtotal).toBe(total);
  },
);

it('replays buffered 360 double kickflip → 50-50 → manual twice', () => {
  function replay() {
    const run = createRun();
    let last = 0;
    const step = (held: number, mode: Motion['mode'], spin = 0) => {
      run.step({ held, pressed: held & ~last, released: last & ~held }, {...motion, mode, spin});
      last = held;
    };
    for (let t = 0; t < 40; t++) step(t === 0 || t === 12 ? button.trick : 0, 'air', (t+1)*9);
    for (let t = 0; t < 60; t++) step(t === 0 ? button.trick : 0, 'grind');
    for (let t = 0; t < 60; t++) step(0, 'manual');
    step(0, 'grounded');
    return run.score;
  }
  expect(replay()).toEqual(replay());
  expect(replay()).toMatchObject({points: 1950, meter: 19.5});
});

it('counts a late W once and lets the player switch to another grind', () => {
  const run = createRun();
  const { push, brake, trick } = button;
  let last = 0;
  for (const held of [push, push | trick, 0, brake | trick]) {
    run.step({ held, pressed: held & ~last, released: last & ~held }, { ...motion, mode: 'grind' });
    last = held;
  }
  expect(run.score.combo.map(x => x.id)).toEqual(['nosegrind', '5-0']);
});

it('gives buffered rail contact priority over the initial Smart tap', () => {
  const run = createRun();
  for (let tick = 0; tick < 9; tick++) {
    const held = tick ? 0 : button.trick;
    run.step({held, pressed: held, released: tick === 1 ? button.trick : 0},
      {...motion, mode: tick === 8 ? 'grind' : 'air'});
  }
  expect(run.score.combo.map(x => x.id)).toEqual(['50-50']);
});

it.each([[8, 0, 'disaster'], [8, button.push, 'nose-stall'], [9, 0, 'rock-to-fakie']] as const)(
  'resolves a buffered lip chord at offset %i with current arrows %i as %s', (delay, arrows, expected) => {
    const run = createRun();
    const tap = button.grind | button.left;
    run.step({held:tap, pressed:tap, released:0}, motion);
    for (let t = 1; t < delay; t++) run.step({held:0, pressed:0, released:t === 1 ? tap : 0}, motion);
    run.step({held:arrows, pressed:arrows, released:0}, {...motion,mode:'lip'});
    expect(run.active?.id).toBe(expected);
  },
);

it('counts each spin threshold once when the player reverses rotation', () => {
  const run = createRun();
  const empty = {pressed:0, released:0, held:0};
  run.step({...empty, pressed:button.flip, released:button.flip},motion);
  for (const spin of [180,168,180,192,360]) run.step(empty, {...motion,spin});
  run.step(empty, {...motion,mode:'grounded'});
  expect(run.score.points).toBe(300);
});
