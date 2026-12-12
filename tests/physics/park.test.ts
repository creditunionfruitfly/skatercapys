import { readFileSync } from 'node:fs';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { expect, it } from 'vitest';
import { fixedLoop } from '../../src/core/loop.ts';
import { Actions } from '../../src/input/actions.ts';
import { collisionWorld } from '../../src/physics/world.ts';
import { createRide } from '../../src/physics/ride.ts';
import replay from './park-replay.json' with { type: 'json' };

const bytes = readFileSync('public/assets/art/stages/testpark/park.glb');
const { scene } = await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer, '');
const park = collisionWorld(scene);

function run(hz: number) {
  const ride = createRide(park);
  const input = new Actions();
  const trace: number[][] = [];
  const frames = replay.frames.flatMap(row => Array<string[]>(row.ticks).fill(row.buttons));
  const advance = fixedLoop(replay.seed, tick => {
    for (const key of input.keys) if (!frames[tick]!.includes(key)) input.key(key, false);
    for (const key of frames[tick]!) input.key(key, true);
    ride.step(input.read(tick));
    trace.push(ride.state.position.toArray());
  });
  for (let i = 0; i < hz * 3; i++) advance(1000 / hz);
  return trace;
}

it('repeats an authored run with an ollie and landing at different render rates', () => {
  const trace = run(60);
  expect(run(120)).toEqual(trace);
  const heights = trace.map(p => p[1]!);
  expect(heights.findIndex(y => y > 0.01)).toBe(replay.takeoff);
  expect(heights.findIndex((y, tick) => tick > replay.takeoff && y < 0.01)).toBe(replay.landing);
  expect(Math.abs(Math.max(...heights) - replay.peak)).toBeLessThan(0.05);
  expect(trace.at(-1)!.map(v => Number(v.toFixed(6)))).toEqual(replay.finish);
});

it('takes two substeps at 14 m/s and cannot cross a 5 cm rail', () => {
  const { step, state } = createRide(park);
  state.position.set(-8, 0, 4.2);
  state.speed = 14;
  state.yaw = Math.PI / 2;
  state.upright = true;
  let impact = 0;
  for (let tick = 0; tick < 10; tick++) {
    step({ held: 0, pressed: 0, released: 0 });
    if (!tick) expect(state.substeps).toBe(2);
    impact = Math.max(impact, state.impact);
    expect(state.position.z).toBeLessThan(5);
    expect(state.position.y).toBeGreaterThan(-1e-6);
  }
  expect(impact).toBeGreaterThan(10);
});

it.each([[0, 1], [24, 1.5625], [45, 1.5625]])('charges for %i ticks up to the velocity cap', (ticks, goal) => {
  const { step, state } = createRide(park);
  for (let i = 0; i < ticks; i++) step({ held: 16, pressed: 0, released: 0 });
  step({ held: 0, pressed: 0, released: 16 });
  expect(state.upright).toBe(true);
  let apex = 0;
  for (let i = 0; i < 60; i++) {
    step({ held: 0, pressed: 0, released: 0 });
    apex = Math.max(apex, state.position.y);
  }
  expect(Math.abs(apex / goal - 1)).toBeLessThan(0.05);
  expect(state.grounded).toBe(true);
});

it('pushes every 27 ticks, stands after sufficient speed and carves more slowly at speed', () => {
  const { step, state } = createRide(park);
  const push = () => step({ held: 1, pressed: 0, released: 0 });
  for (let i = 0; i < 54; i++) push();
  expect(state.pushes).toBe(2);
  expect(state.upright).toBe(false);
  push();
  expect(state.upright).toBe(true);
  step({ held: 8, pressed: 0, released: 0 });
  const slow = state.yaw;
  state.speed = 12;
  step({ held: 8, pressed: 0, released: 0 });
  expect(state.yaw - slow).toBeLessThan(slow);
  for (let i = 0; i < 240; i++) step({ held: 2, pressed: 0, released: 0 });
  expect(state.upright).toBe(false);
  expect(state.speed).toBe(0);
});
