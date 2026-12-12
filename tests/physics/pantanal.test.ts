import { expect, it } from 'vitest';
import { loadLevel, checkPantanal } from '../../tools/levels/pantanal.ts';
import { collisionWorld } from '../../src/physics/world.ts';
import { settings } from '../../src/input/layouts.ts';
import { createSession } from '../../src/stages/session.ts';
import routes from './pantanal-replay.json' with { type: 'json' };

const park = await loadLevel();
const world = collisionWorld(park);

function replay({spawn,trace}: typeof routes[number]) {
  const options = settings(new URLSearchParams(trace.some(f => f[1]! & 4096) ? 'layout=classic' : ''));
  const {state,run,step} = createSession(world, 'pantanal', options, 'pantanal');
  const origin = park.getObjectByName('spawn_'+spawn)!;
  state.position.copy(origin.position);
  state.yaw = origin.userData.yaw;
  const flags: string[] = [], history: number[][] = [];
  const modes = new Set<string>(), tricks = new Set<string>(), rails = new Set<string>();
  let previous = 0, tick = 0;
  for (const segment of trace) {
    const [duration = 0, held = 0] = segment;
    for (let i = 0; i < duration; i++) {
      const events = step({ held, pressed: held & ~previous, released: previous & ~held });
      previous = held;
      if (events.tick !== ++tick) throw new Error('Missing simulation tick');
      if (state.mode === 'bail' && state.bailTicks === 0) flags.push('bail');
      if (events.splash) flags.push('splash');
      if (events.taxi) flags.push(events.taxi);
      if (events.taxi === 'complete') expect(run.score.points).toBe(500);
      if (state.respawned) {
        flags.push('respawn');
        expect(state).toMatchObject({ mode:'bail', recoveryPhase:'shake', upright:false, speed:0, pushes:0 });
        expect(run.score).toMatchObject({ points:0, combo:[], meter:0 });
      }
      modes.add(state.mode);
      if (run.active) tricks.add(run.active.id);
      if (state.rail) rails.add(state.rail);
      if (state.rail === 'rail_alley' || (spawn === 'airboat' && Math.abs(state.pitch) > .1)) expect(state.surface).toBe('metal');
      history.push(state.position.toArray());
    }
  }
  if (flags.includes('respawn')) expect(state).toMatchObject({mode:'grounded', upright:false, speed:0});
  return { history, flags, modes:[...modes], tricks:[...tricks], rails:[...rails],
    gaps:[...run.discovered], points:run.score.points };
}

it('validates the production geometry and covers all six gaps using only physical inputs', () => {
  expect(checkPantanal(park).gaps).toBe(6);
  expect(new Set(routes.flatMap(r => r.gaps)).size).toBe(6);
});

for (const route of routes) {
  it('replays ' + [route.spawn, ...route.gaps, ...route.flags, ...route.tricks].join(' '), () => {
    const result = replay(route);
    expect(replay(route)).toEqual(result);
    const { position, ...expected } = route;
    expect({ ...result, spawn:route.spawn, trace:route.trace }).toMatchObject(expected);
    position.forEach((n,i) => expect(result.history.at(-1)![i]).toBeCloseTo(n, 8));
  });
}

it('keeps mid-channel water clear of the caiman boarding trigger', () => {
  const { state, step } = createSession(world, 'pantanal', settings(new URLSearchParams()), 'pantanal');
  state.position.set(-16, 0, 9);
  state.speed = 7;
  step({ held:32, pressed:32, released:0 });
  expect(state.mode).toBe('grounded');
  expect(state.rail).toBe('');
});
