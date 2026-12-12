import film from '../../art/films/testpark.json' with { type: 'json' };
import pantanal from '../../art/films/pantanal.json' with { type: 'json' };
import { createSession } from '../../src/stages/session.ts';
import { settings } from '../../src/input/layouts.ts';
import { createRng } from '../../src/core/rng.ts';
import { createRide } from '../../src/physics/ride.ts';
import type { World } from '../../src/physics/world.ts';
import { createRun } from '../../src/tricks/run.ts';

export { film, pantanal };
export type Shot = typeof film.shots[number];

/** Each take is an independent 60 Hz run. Warm-up advances both rig and physics before the first exposure. */
export function replayShot(world: World, shot: Shot) {
  // Both released films were timed before the halfpipe pump. Keep their original arc and cut points.
  world = { ...world, ramps: world.ramps.map(r => ({ ...r, halfpipe: false })) };
  const session = world.water && createSession(world, 'pantanal', settings(new URLSearchParams()),
    pantanal.seed, true, shot.meter);
  const ride = session?.ride ?? createRide(world);
  const streams = createRng(film.seed);
  const rng = streams.fork('simulation');
  const run = session?.run ?? createRun({ initialMeter: shot.meter });
  const s = ride.state;
  s.position.fromArray(shot.spawn);
  s.yaw = shot.yaw;
  s.speed = shot.speed;
  s.velocity.set(Math.cos(s.yaw) * s.speed, 0, Math.sin(s.yaw) * s.speed);
  s.upright = s.speed >= 2.8;
  s.pushes = s.upright ? 3 : 0;
  const inputs = shot.frames.flatMap(({ ticks, held }) => Array<number>(ticks).fill(held));
  const frames = (inputs.length - shot.pre) / (shot.slow ? 1 : 2);
  let t = 0;
  function tick() {
    const previous = inputs[t - 1] ?? 0;
    const held = inputs[t++];
    if (held === undefined) throw new RangeError(`End of shot: ${shot.name}`);
    const frame = { held, pressed: held & ~previous, released: previous & ~held };
    if (session) session.step(frame);
    else {
      ride.step(frame, rng);
      run.step(frame, s);
      s.boosted = run.score.boosted;
    }
    return frame;
  }
  return { ride, run, tick, length: inputs.length, frames };
}
