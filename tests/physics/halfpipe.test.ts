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
    for (let tick = 0; tick < 154; tick++) {
      frame();
      if (s.mode === 'vert') {
        takeoff ||= s.position.x;
        expect(s.speed).toBeGreaterThan(7);
      }
      if (s.landed) touchdown = s.position.x;
      apex = Math.max(apex,s.position.y);
    }
    expect(apex).toBeCloseTo(speed === 7 ? 6.824 : 7.241, 3);
    expect(side * takeoff).toBeGreaterThan(9.8);
    expect(touchdown).toBe(takeoff);
    expect(s.grounded).toBe(true);
    expect(s.velocity.x * side).toBeLessThan(-6);
    expect(s.speed).toBeLessThan(speed);
  }
});

it.each([
  // A standing start reaches the foot at tick 159. Hold Up throughout.
  { release: 148, hold: 24, apex: 10.125, air: 115 },
  { release: 148, hold: 1, apex: 9.042, air: 107 },
  { release: 172, hold: 24, apex: 10.125, air: 115 },
  { release: 191, hold: 24, apex: 7, air: 90 }, // already airborne
])('times the release at tick $release after $hold ticks of charge', ({release,hold,apex,air}) => {
  const { s, frame } = run();
  let peak = 0, ticks = 0;
  for (let i = 0; i < 334; ++i) {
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
  for (let tick = 0; tick < 2833; tick++) {
    frame(action.push);
    peak = Math.max(peak,s.position.y);
    if (s.landed) {
      expect(peak).toBeGreaterThan(6.95);
      expect(peak).toBeLessThan(7.25);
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
    for (let tick = 0; tick < 167; tick++) {
      frame(speed === 7 && tick < 18 && tick % 2 === 0 ? action.ollie : 0);
      peak = Math.max(peak,s.position.y);
      if (s.position.x < 7) break; // compare energy at the same point on the arc
    }
    expect(peak).toBeLessThan(speed === 7 ? 8.9 : .5);
    if (speed === 7) expect(peak).toBeGreaterThan(8.8);
    expect(s.position.x).toBeLessThan(7);
    expect(s.speed).toBeLessThan(speed);
  }
});

it.each([-1,1])('carves along wall %i while spinning a 900 and lands back on the curve', wall => {
  for (const turn of [-1,1]) {
    const { s, frame } = run();
    s.position.x = wall * 7;
    s.yaw = wall > 0 ? 0 : Math.PI;
    s.speed = 7;
    let air = 0, spin = 0, bank = 0;
    for (let tick = 0; tick < 154; tick++) {
      const steer = turn > 0 ? action.right : action.left;
      frame(s.mode === 'vert' ? steer | (air++ < 75 ? action.spinRight : 0) : 0);
      bank = Math.max(bank, turn * s.roll * 180 / Math.PI);
      if (s.landed) spin = s.spin;
    }
    expect(spin).toBe(900);
    expect(bank).toBeCloseTo(9,1);
    expect(s.roll).toBe(0);
    expect((s.position.z - spawn.position.z) * wall * turn).toBeCloseTo(3.053, 3);
    expect(s.velocity.x * wall).toBeLessThan(-6);
    expect(s.velocity.z).toBeCloseTo(0, 10);
  }
});

it('keeps the board over the ramp and limits a capped-speed ascent to one pop', () => {
  const pass = (presses: number) => {
    const { s, frame } = run();
    s.position.set(7, 0, -8.1);
    s.speed = 14;
    s.upright = true;
    let peak = 0;
    for (let i = 0; i < 180; i++) {
      frame(s.mode === 'vert' ? action.right : i < presses * 2 && i % 2 === 0 ? action.ollie : 0);
      peak = Math.max(peak, s.position.y);
    }
    expect(s.position.z).toBe(-8);
    expect(s.velocity.x).toBeLessThan(-13);
    expect(s.speed).toBeLessThan(14);
    return peak;
  };
  const single = pass(1);
  expect(single).toBeGreaterThan(pass(0) + 2);
  expect(pass(6)).toBe(single);
});

// Compare the same approach relative to each authored bowl, including the
// new terrace and basin locations. Measure rollout at the first flat tick.
it.each([
  {id:'morro', release:136, peak:6.494, ticks:84, speed:5.863},
  {id:'itaipu', release:148, peak:6.523, ticks:83, speed:5.945},
])('gets air and a controlled rollout from $id halfpipe spawn', async ({id,release,peak,ticks,speed}) => {
  const park = collisionWorld(await loadLevel('public/assets/art/stages/'+id+'/park.glb'));
  const start = park.scene.getObjectByName('spawn_halfpipe')!;
  const toe = park.ramps.find(r => r.dir===1 && r.halfpipe)!;
  for (const charged of [false,true]) {
    const {state:s,step} = createRide(park);
    s.position.copy(start.position);
    s.yaw = start.userData.yaw;
    let previous = 0, top = 0, air = 0;
    for (let i=0; i<350; ++i) {
      const held = action.push | (charged && i>=release-24 && i<release ? action.ollie : 0);
      step({held, pressed:held & ~previous, released:previous & ~held});
      previous = held;
      if (s.mode === 'bail' || s.respawned) throw new Error('Interrupted rollout');
      top = Math.max(top,s.position.y);
      if (s.mode === 'vert') air++;
      if (s.velocity.x < 0 && s.position.x < toe.x) break;
    }
    expect(top).toBeCloseTo(peak + (charged ? 3.125 : 0),3);
    expect(air).toBe(ticks + (charged ? 26 : 0));
    expect(s.velocity.x).toBeCloseTo(-speed,3);
    expect(s.grounded).toBe(true);
  }
  park.bvh.geometry.dispose();
});
