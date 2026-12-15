import { expect, it } from 'vitest';
import { loadLevel } from '../../tools/levels/pantanal.ts';
import { action, Actions } from '../../src/input/actions.ts';
import { rebind, settings } from '../../src/input/layouts.ts';
import { collisionWorld } from '../../src/physics/world.ts';
import { createSession } from '../../src/stages/session.ts';

const world = collisionWorld(await loadLevel());

function skate(classic = false) {
  const options = settings(new URLSearchParams(classic ? 'layout=classic' : ''));
  const { state: s, step, run } = createSession(world, 'pantanal', options, 'pantanal');
  const input = new Actions();
  input.layout = options.keys;
  let tick = 0;
  function frame() { step(input.read(++tick)); }
  function tap(key: string) {
    input.key(key, true);
    input.key(key, false);
  }
  function jetty(offset = 1.15) {
    s.position.set(0, .5, 20 + offset);
    s.yaw = 0;
    s.speed = 7;
    s.velocity.set(7, 2, 0);
    s.mode = 'air';
    s.grounded = false;
    s.upright = true;
  }
  return { s, frame, tap, jetty, input, run, options };
}

it.each(['KeyW', 'ArrowUp'])('catches an off-centre jetty approach with a short %s tap in either layout', key => {
  for (const classic of [false, true]) {
    const { s, frame, tap, jetty } = skate(classic);
    jetty();
    tap(key);
    for (let i = 0; i < 5 && !s.rail; i++) frame();
    expect(s).toMatchObject({ mode: 'grind', rail: 'rail_jetty' });
  }
});

it.each([-.5, -.3, -.1, .1, .3, .5])('catches a crossing before Up passes the rail at offset %f', offset => {
  const { s, frame, tap, jetty, run } = skate();
  jetty(offset);
  s.position.y = .6;
  s.yaw = -Math.sign(offset) * Math.PI / 2;
  s.velocity.set(0, -1, -Math.sign(offset) * 7);
  tap('ArrowUp');
  for (let i = 0; i < 5 && !s.rail; i++) frame();
  expect(s.rail).toBe('rail_jetty');
  expect(run.score.combo.map(entry => entry.id)).toEqual(['boardslide']);
});

it('honours explicit Classic rebindings over the W shortcut', () => {
  const { input, options } = skate(true);
  rebind(options.keys, 'KeyL', 'KeyP');
  expect(input.key('KeyW', true)).toBe(false);
  rebind(options.keys, 'Space', 'KeyW');
  input.key('KeyW', true);
  expect(input.read(1).pressed).toBe(action.ollie);
});

it.each(['behind', 'out of reach', 'slow', 'already held', 'expired'])('ignores an Up request when %s', scenario => {
  const { s, frame, tap, jetty, input } = skate();
  if (scenario === 'already held') {
    input.key('ArrowUp', true);
    frame();
  }
  jetty(scenario === 'out of reach' ? 1.4 : 1.15);
  if (scenario === 'slow') s.speed = 1;
  if (scenario === 'behind') s.yaw = .1;
  if (scenario !== 'already held') tap('ArrowUp');
  if (scenario === 'expired') {
    s.position.z = 24;
    s.position.y = 2;
    for (let i = 0; i < 18; i++) frame();
    expect(s.mode).toBe('air');
    jetty();
  }
  frame();
  expect(s.rail).toBe('');
});

it.each([false, true])('keeps the landing manual beside a rail (nose = %s)', nose => {
  const { s, frame, tap, jetty } = skate();
  jetty(.45);
  s.position.y = .41;
  s.velocity.y = -3;
  tap(nose ? 'ArrowDown' : 'ArrowUp');
  frame();
  frame();
  tap(nose ? 'ArrowUp' : 'ArrowDown');
  for (let i = 0; i < 14; i++) frame();
  expect(s).toMatchObject({ mode: 'manual', noseManual: nose, rail: '' });
});

it.each([
  { keys: ['ArrowUp'], mode: 'grind', trick: 'nosegrind' },
  { keys: ['ArrowUp', 'ArrowLeft'], mode: 'grind', trick: 'crooked', side: -1 },
  { keys: ['ArrowUp', 'ArrowRight'], mode: 'grind', trick: 'crooked', side: 1 },
  { keys: ['KeyW'], mode: 'lip', trick: 'rock-to-fakie' },
  { keys: ['ArrowUp', 'KeyW'], mode: 'lip', trick: 'nose-stall' },
  { keys: ['ArrowUp'], mode: 'lip', trick: 'nose-stall', stagger: true },
  { keys: ['KeyW'], mode: 'grind', trick: '50-50', descending: true },
  { keys: ['ArrowUp', 'KeyW'], mode: 'lip', trick: 'nose-stall', descending: true },
])('chooses $trick at the coping (descending = $descending)', ({ keys, mode, trick, descending, stagger, side }) => {
  const { s, frame, input, run } = skate();
  const spawn = world.scene.getObjectByName('spawn_halfpipe')!;
  s.position.copy(spawn.position);
  s.yaw = spawn.userData.yaw;
  input.key('ArrowUp', true);
  for (let i = 0; i < 205 && s.mode !== 'vert'; i++) {
    if (i === 137) input.key('KeyS', true);
    if (i === 161) { input.key('KeyS', false); input.key('ArrowUp', false); }
    frame();
  }
  expect(s.mode).toBe('vert');
  if (stagger) for (let i = 0; i < 6; i++) frame();
  if (descending) {
    for (let i = 0; i < 150 && (s.velocity.y >= 0 || s.position.y > 4.1); i++) frame();
    expect(s.mode).toBe('vert');
  }
  for (const key of keys) input.key(key, true);
  frame();
  if (stagger) { frame(); input.key('KeyW', true); frame(); }
  for (const key of keys) input.key(key, false);
  for (let i = 0; i < 4 && !s.rail; i++) frame();
  expect(s).toMatchObject({ mode, rail: 'coping_half_right' });
  if (side) expect(Math.sign(s.velocity.z)).toBe(side);
  expect(run.score.combo.map(entry => entry.id)).toEqual([trick]);
});
