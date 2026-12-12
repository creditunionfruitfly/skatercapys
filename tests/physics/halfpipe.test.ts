import { expect, it } from 'vitest';
import { loadLevel } from '../../tools/levels/pantanal.ts';
import { action } from '../../src/input/actions.ts';
import { createRide } from '../../src/physics/ride.ts';
import { collisionWorld } from '../../src/physics/world.ts';

const world = collisionWorld(await loadLevel());
const spawn = world.scene.getObjectByName('spawn_halfpipe')!;

function run() {
  const { state: s, step } = createRide(world);
  s.position.copy(spawn.position);
  s.yaw = spawn.userData.yaw;
  let previous = 0;
  function frame(held = 0) {
    step({ held, pressed: held & ~previous, released: previous & ~held });
    previous = held;
    if (s.mode === 'bail' || s.respawned || s.splash) throw new Error('Interrupted halfpipe pass');
  }
  return { s, frame };
}

it.each([7, 8])('clears both 3 m copings at %i m/s and rolls out without extra speed', speed => {
  for (const side of [-1, 1]) {
    const { s, frame } = run();
    s.position.x = side * 7;
    s.yaw = side === 1 ? 0 : Math.PI;
    s.speed = speed;
    let apex = 0, takeoff = 0, touchdown = 0;
    for (let tick = 0; tick < 120; tick++) {
      frame();
      if (s.mode === 'vert') {
        takeoff ||= s.position.x;
        expect(s.speed).toBeGreaterThan(7);
      }
      if (s.landed) touchdown = s.position.x;
      apex = Math.max(apex,s.position.y);
    }
    expect(apex).toBeCloseTo(speed === 7 ? 3.824 : 4.241, 3);
    expect(side * takeoff).toBeGreaterThan(9.8);
    expect(touchdown).toBe(takeoff);
    expect(s.grounded).toBe(true);
    expect(s.velocity.x * side).toBeLessThan(-6);
    expect(s.speed).toBeLessThan(speed);
  }
});

it.each([
  // A standing start reaches the foot at tick 159. Hold Up throughout.
  { release: 148, hold: 24, apex: 5.336, air: 74 },
  { release: 148, hold: 1, apex: 5.021, air: 70 },
  { release: 172, hold: 24, apex: 5.336, air: 74 },
  { release: 191, hold: 24, apex: 4, air: 57 }, // already airborne
])('times the release at tick $release after $hold ticks of charge', ({release,hold,apex,air}) => {
  const { s, frame } = run();
  let peak = 0, ticks = 0;
  for (let i = 0; i < 285; ++i) {
    frame(action.push | (i >= release-hold && i < release ? action.ollie : 0));
    peak = Math.max(peak,s.position.y);
    if (s.mode === 'vert') ticks++;
  }
  expect(ticks).toBe(air);
  expect(peak).toBeCloseTo(apex,3);
  expect(s.velocity.x).toBeLessThan(-7);
  expect(s.charge).toBe(0);
});

it('holds a sustained back-and-forth line without banking pump energy', () => {
  const { s, frame } = run();
  let peak = 0, landings = 0;
  for (let tick = 0; tick < 2480; tick++) {
    frame(action.push);
    peak = Math.max(peak,s.position.y);
    if (s.landed) {
      expect(peak).toBeGreaterThan(3.95);
      expect(peak).toBeLessThan(4.25);
      expect(Math.sign(s.velocity.x)).toBe(++landings % 2 ? -1 : 1);
      peak = 0;
    }
  }
  expect(landings).toBe(11);
  expect(s.position.x).toBeCloseTo(0,3);
});

it('applies only one ollie per ascent and still rolls back on a slow approach', () => {
  for (const speed of [.1, 4, 7]) {
    const { s, frame } = run();
    s.position.x = 7;
    s.speed = speed;
    let peak = 0;
    for (let tick = 0; tick < 130; tick++) {
      frame(speed === 7 && tick < 18 && tick % 2 === 0 ? action.ollie : 0);
      peak = Math.max(peak,s.position.y);
      if (s.position.x < 7) break; // compare energy at the same point on the arc
    }
    expect(peak).toBeLessThan(speed === 7 ? 4.9 : .5);
    if (speed === 7) expect(peak).toBeGreaterThan(4.8);
    expect(s.position.x).toBeLessThan(7);
    expect(s.speed).toBeLessThan(speed);
  }
});
