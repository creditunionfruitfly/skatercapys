import { expect, it } from 'vitest';
import { Actions } from '../../src/input/actions.ts';
import { button, classicKeys } from '../../src/input/layouts.ts';
import { createRun, type Motion } from '../../src/tricks/run.ts';
import table from '../../data/tricks.json' with { type: 'json' };

const air: Motion = {
  mode: 'air', spin: 0, backwards: false, approach: 0, noseManual: false, wallie: false,
  transfer: false, acidDrop: false, reverted: false,
};
const directions: Record<string, string> = {
  d: 'ArrowDown', u: 'ArrowUp', l: 'ArrowLeft', r: 'ArrowRight',
};
const sequences: Record<string, string> = {
  kickflip: '', heelflip: 'l', 'varial-kickflip': 'r', impossible: 'u', 'pop-shove-it': 'd',
  melon: 'l', indy: 'r', nosegrab: 'u', tailgrab: 'd',
  '50-50': '', '5-0': 'd', nosegrind: 'u', crooked: 'ul', feeble: 'dl', smith: 'dr', boardslide: '', lipslide: '',
  'rock-to-fakie': '', 'axle-stall': 'd', 'nose-stall': 'u', disaster: 'l', 'blunt-stall': 'r',
  manual: 'ud', 'nose-manual': 'du', 'yuzu-900': 'lr', 'swoop-flip': 'rl', 'hot-spring-darkslide': 'ud',
  'lily-pad-hop': 'du', frontflip: 'uu', backflip: 'dd',
};

/** A 60 Hz keyboard trace plus the contacts supplied to the resolver by physics. */
function replay(id: string, family: string, classic: boolean) {
  const input = new Actions();
  if (classic) input.layout = classicKeys;
  const run = createRun({initialMeter: family === 'special' ? 100 : 0});
  const pressed = new Set<string>();
  let tick = 0;
  function frame(keys: string[], state: Partial<Motion> = {}) {
    for (const key of pressed) if (!keys.includes(key)) { input.key(key, false); pressed.delete(key); }
    for (const key of keys) if (!pressed.has(key)) {
      expect(input.key(key, true), key).toBe(true);
      pressed.add(key);
    }
    run.step(input.read(tick++), { ...air, ...state });
  }

  const dir = [...(sequences[id.replace(/^(double|triple)-/, '')] ?? '')].map(k => directions[k]!);
  const ollie = classic ? 'Space' : 'KeyS';
  const flip = classic ? 'KeyJ' : 'KeyW';
  const grab = classic ? 'KeyK' : 'KeyW';
  const grind = classic ? 'KeyL' : 'KeyW';
  if (family === 'flip') {
    const count = id.startsWith('double-') ? 2 : id.startsWith('triple-') ? 3 : 1;
    for (let i = 0; i < count; i++) { frame([...dir, flip]); frame(dir); }
    for (let i = 0; i < 10; i++) frame([]);
  } else if (family === 'grab') {
    for (let i = 0; i < 16; i++) frame([...dir,grab]);
  } else if (family === 'grind' || family === 'lip') {
    const backwards = id === 'lipslide';
    frame([...dir,grind], { mode: family, backwards, approach: backwards || id === 'boardslide' ? 61 : 0 });
  } else if (family === 'manual') {
    frame([dir[0]!]);
    frame([dir[1]!], {mode:'manual', noseManual: id === 'nose-manual'});
  } else if (family === 'wall') {
    frame([grind], { mode:'wallride' });
    if (id === 'wallie') frame([ollie], {wallie:true});
  } else if (family === 'transition') {
    frame([], {mode:'vert'});
    if (id === 'revert') frame([classic ? 'KeyE' : ollie], {mode:'grounded',reverted:true});
    else frame([ollie], {transfer: id === 'spine-transfer', acidDrop: id === 'acid-drop'});
  } else if (family === 'special') {
    const mode = id === 'hot-spring-darkslide' ? 'grind' : id === 'lily-pad-hop' ? 'manual' : 'air';
    for (const key of dir) { frame([key], {mode}); frame([], {mode}); }
    frame([mode === 'grind' ? grind : id === 'yuzu-900' ? grab : flip], {mode});
  }
  const active = run.active;
  const entry = run.score.combo.at(-1);
  const expected = run.score.subtotal * run.score.combo.length;
  for (let i = 0; i < 10; i++) frame([], {mode:'grounded'});
  expect(run.score.points).toBe(expected);
  return { active, entry, score: run.score.points };
}

for (const row of table.tricks) {
  it(`performs and banks ${row.id} with the seeded clip pair in both layouts`, () => {
    for (const classic of [false, true]) {
      const outcome = replay(row.id, row.family, classic);
      expect(outcome).toEqual(replay(row.id, row.family, classic));
      expect(outcome.active).toMatchObject({ id: row.id, spikeClip: row.spikeClip, boardClip: row.boardClip });
      expect(outcome.entry?.points).toBeGreaterThanOrEqual(row.basePoints);
      expect(outcome.score).toBeGreaterThanOrEqual(row.basePoints);
    }
  });
}

it('moves through both grab transitions and ends locks on departure', () => {
  const run = createRun();
  function tick(mode: Motion['mode'], held = 0, pressed = 0) {
    run.step({held,pressed,released:0}, {...air, mode});
    return run.active?.phase;
  }
  expect(tick('air', button.grab, button.grab)).toBe('enter');
  for (let i = 0; i < 9; i++) tick('air',button.grab);
  expect(tick('air',button.grab)).toBe('loop');
  expect(tick('air')).toBe('exit');
  for (let i = 0; i < 9; i++) tick('air');
  expect(tick('air')).toBeUndefined();
  for (const mode of ['grind','lip','manual','wallride'] as const) {
    tick(mode);
    for (let i = 0; i < 9; i++) tick(mode);
    expect(tick(mode)).toBe('loop');
    expect(tick('air')).toBeUndefined();
  }
});

it('holds a full meter for the nine buffered ticks after banking and disables undercharged specials', () => {
  const run = createRun({initialMeter: 99});
  const empty = {held:0,pressed:0,released:0};
  const flat: Motion = {...air,mode:'grounded'};
  run.step({...empty,pressed:button.flip,released:button.flip},air);
  run.step(empty,flat);
  for (let n = 0; n < 9; n++) run.step(empty,flat);
  expect(run.score.meter).toBe(100);
  run.step(empty,flat);
  expect(run.score.meter).toBe(99.95);
  for (const pressed of [button.left, button.right, button.grab]) run.step({...empty, pressed, held:pressed},air);
  expect(run.active?.id).toBe('indy');
  expect(run.score.boosted).toBe(true);
});
