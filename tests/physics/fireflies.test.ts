import { Scene } from 'three';
import { afterAll, expect, it } from 'vitest';
import { Actions, action } from '../../src/input/actions.ts';
import { settings } from '../../src/input/layouts.ts';
import { collisionWorld } from '../../src/physics/world.ts';
import { fireflyArt } from '../../src/stages/firefly-art.ts';
import { createFireflies } from '../../src/stages/fireflies.ts';
import { createSession } from '../../src/stages/session.ts';
import { loadLevel } from '../../tools/levels/pantanal.ts';
import golden from './fireflies-replay.json' with { type: 'json' };

const world = collisionWorld(await loadLevel());
const start = world.scene.getObjectByName(golden.start)!;
world.spawn.copy(start.position);
world.yaw = start.userData.yaw;
afterAll(() => world.bvh.geometry.dispose());

function play(layout = 'smart', taps = golden.ollieTaps, spin = false, wait = 0) {
  const options = settings(new URLSearchParams({ layout }));
  const ride = createSession(world,'pantanal',options,'pantanal',true,0,
    { mode:'free', deck:'default', speed:false, heats:[] });
  const jam = createFireflies();
  const keys = new Actions();
  keys.layout = options.keys;
  const landings = [];
  for (let tick = 1; tick <= 2700; tick++) {
    const frame = tick - wait;
    const push = frame >= golden.pushFrom;
    const jump = taps.includes(frame);
    if (layout === 'touch' || layout === 'gamepad') {
      keys[layout]((push ? action.push : 0) | (jump ? action.ollie : 0));
    } else {
      keys.key('ArrowUp',push);
      keys.key(options.classic ? 'Space' : 'KeyS',jump);
      keys.key('KeyA',spin && frame > 204 && frame <= 211);
    }
    ride.step(keys.read(tick));
    jam.step(ride.state);
    if (ride.state.landed) landings.push({
      tick, side:ride.state.transition?.dir, peak:Number(jam.peak.toFixed(6)),
      count:jam.count, missed:ride.state.missed, next:jam.side,
    });
    if (jam.done) break;
  }
  return { jam, landings, ride };
}

it.each(['smart','classic','touch','gamepad'])('banks three golden alternating airs on %s', layout => {
  const { jam, landings, ride } = play(layout);
  expect(landings).toEqual(golden.landings.map((l,i) => ({ ...l, count:i+1, missed:false, next:-l.side })));
  expect(jam.won).toBe(true);
  expect(jam.elapsed).toBe(795);
  expect(jam.remaining).toBe(32);
  expect(ride.progress.goals.size).toBe(0);
  expect(ride.progress.done).toBe(false);
  jam.step(ride.state);
  expect(jam.elapsed).toBe(795);
});

it('keeps a light after missing the height and ignores a higher air on the same wall', () => {
  const { jam, landings } = play('smart',[659,919,1179]);
  expect(landings.map(l=>l.count)).toEqual([1,1,1,2,3]);
  expect(landings[1]!.peak).toBeLessThan(5);
  expect(landings[2]!.peak).toBeGreaterThan(6);
  expect(jam.elapsed).toBe(1301);
  expect(jam.won).toBe(true);
});

it('discards a missed spin and allows the first light on the other wall', () => {
  const { jam, landings } = play('smart',[],true);
  expect(landings[0]).toMatchObject({ missed:true, count:0, next:0, tick:274 });
  expect(landings[1]).toMatchObject({ missed:false, count:1, side:-1, next:1 });
  expect(jam.count).toBe(1);
  expect(jam.won).toBe(false);
});

it.each([1905,1906])('counts the last landing through tick 2700 only, waiting %i ticks', wait => {
  const { jam, ride } = play('smart',golden.ollieTaps,false,wait);
  expect(jam.won).toBe(wait===1905);
  expect(jam.count).toBe(wait===1905 ? 3 : 2);
  expect(jam.remaining).toBe(0);
  expect(jam.elapsed).toBe(2700);
  ride.step({ held:action.push, pressed:0, released:0 });
  jam.step(ride.state);
  expect(jam.elapsed).toBe(2700);
  expect(jam.won).toBe(wait===1905);
});

it('resets both targets on restart and hides the inactive swarm with reduced motion', () => {
  const scene = new Scene();
  const draw = fireflyArt(scene,world);
  const {jam} = play('smart',[]);
  const visible = () => scene.children.filter(child=>child.visible).map(child=>child.name).sort();
  draw(jam,true);
  expect(visible()).toEqual(['fireflies_-1']);
  const retry = createFireflies();
  draw(retry,false);
  expect(visible()).toEqual(['fireflies_-1','fireflies_1']);
  expect([retry.count,retry.target,retry.remaining,retry.peak,retry.side]).toEqual([0,3,45,0,0]);
});
